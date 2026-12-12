import { signal, mixdown } from './sound.mjs'
import { browserSession } from './browser.mjs'
import { assertOutputs, encodeAtomic, writeAtomic } from './guards.mjs'
import * as motion from '../lib/index.js'
import { videoWindows } from './media-windows.mjs'
import { rm, mkdtemp, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { randomUUID } from 'node:crypto'

const video = /\.(mp4|mov|m4v|webm|mkv)$/i
// Linked media shares the source clock after trimming. Explicit local in-points
// still win (including clips emitted by the trim analyser).
const linked = (l, r) => l.anchor && l.sourceStart === undefined && r.timeMap?.length
const photo = /\.(jpe?g|png|avif|webp|bmp)$/i
function visit(layers, length, cb) {
  for (const l of layers) {
    const d = l.duration ?? length - (l.start ?? 0)
    cb(l, d)
    if (l.layers) visit(l.layers, d, cb)
  }
}
export function files(r) {
  const a = [r.audio, ...(r.tracks ?? []).map((t) => t.file)]
  visit(r.layers, r.duration, (l) => a.push(...(l.images ?? []), l.wave))
  return a.filter(Boolean)
}
export async function inputs(recipe) {
  const media = new Map()
  visit(recipe.layers, recipe.duration, (l, d) => {
    for (const img of l.images ?? []) {
      if (!photo.test(img) && !video.test(img)) throw Error('Unsupported asset ' + img)
      const last = linked(l, recipe)
        ? motion.sourceTimeAt(recipe.duration, recipe.timeMap) * (l.speed ?? 1)
        : (l.sourceStart ?? 0) + d * (l.speed ?? 1)
      media.set(img, {
        from: Math.min(l.sourceStart ?? 0, media.get(img)?.from ?? Infinity),
        to: Math.max(last, media.get(img)?.to ?? 0),
      })
    }
  })
  for (const file of new Set(files(recipe)))
    if (!(await stat(file)).isFile()) throw Error('Expected a local file ' + file)
  return media
}
async function resolveMedia(session, r, scratch, master) {
  const media = new Map()
  const streams = []
  for (const [name, span] of await inputs(r)) {
    if (!video.test(name)) {
      const url = session.addFile(randomUUID() + path.extname(name), path.resolve(name))
      media.set(name, { get: () => url })
    } else {
      const cache = videoWindows(session, name, scratch, span, r.fps ?? 60, master)
      streams.push(cache)
      media.set(name, cache)
    }
  }
  visit(r.layers, r.duration, (l, d) => {
    if (l.wave) l.bars = signal(l.wave, l.waveStart ?? 0, d)
  })
  function at(layers, t, length, request, editTime = t) {
    return layers.map((l) => {
      const elapsed = t - (l.start ?? 0),
        duration = l.duration ?? length - (l.start ?? 0)
      if (elapsed < -1e-8 || elapsed >= duration - 1e-8) return l
      const u = linked(l, r)
        ? motion.sourceTimeAt(editTime, r.timeMap) * (l.speed ?? 1)
        : (l.sourceStart ?? 0) + Math.max(0, elapsed) * (l.speed ?? 1)
      const node = { ...l }
      if (l.layers) node.layers = at(l.layers, elapsed, duration, request, editTime)
      if (l.images)
        node.images = l.images.map((name) => {
          const source = media.get(name)
          if (request) return source.request?.(u)
          return source.get(u)
        })
      return node
    })
  }
  return {
    frameAt: (t) => (media.size ? { ...r, layers: at(r.layers, t, r.duration, false) } : r),
    async prepare(times) {
      if (!streams.length) return
      for (const t of times) at(r.layers, t, r.duration, true)
      await Promise.all(streams.map((s) => s.retire()))
      for (const s of streams) await s.prepare()
    },
  }
}

export function renderProfile(r, opts = {}) {
  const quality = opts.quality ?? r.quality ?? 'preview'
  if (!['preview', 'master'].includes(quality)) throw Error('Use --quality preview or master')
  const codec = opts.codec ?? 'h264'
  if (!['h264', 'prores'].includes(codec)) throw Error('Use --codec h264 or prores')
  const hq = codec === 'prores' && !r.alpha
  const ext = opts.at !== undefined ? '.png' : r.alpha || hq ? '.mov' : '.mp4'
  return {
    ext,
    hq,
    quality,
    codec: r.alpha ? 'prores4444' : codec,
    lossless: !!opts.lossless || quality === 'master' || hq,
  }
}
export async function encode({
  tabs,
  recipe: r,
  out,
  at,
  lossless: exact = false,
  quality: requested,
  codec,
  hardware = false,
  prepare,
  log = true,
  preview,
  verify,
  frameAt = () => r,
}) {
  const fps = r.fps ?? 60,
    n = Math.round(fps * r.duration),
    alpha = r.alpha ?? false
  const { ext, hq, lossless } = renderProfile(r, { at, quality: requested, codec, lossless: exact })
  if (!out.toLowerCase().endsWith(ext)) throw Error('Output must end with ' + ext)
  await assertOutputs(preview ? [out, preview.file] : [out], files(r))
  if (at !== undefined) {
    if (!Number.isFinite(at) || at < 0 || at >= r.duration) throw Error('Select a time inside the recipe')
    await prepare?.([at])
    await writeAtomic(out, await tabs[0].grab(at, frameAt(at), true))
    return
  }
  const vt = hq && process.platform === 'darwin' && process.env.FORMA_PRORES_HW === '1'
  const fast = hardware && process.platform === 'darwin' && !hq && !alpha
  const quality = alpha
    ? [
        '-vf',
        'scale=out_color_matrix=bt709:out_range=tv,format=yuva444p10le',
        '-c:v',
        'prores_ks',
        '-profile:v',
        '4',
        '-alpha_bits',
        '16',
        '-vendor',
        'apl0',
        '-threads',
        '8',
      ]
    : vt
      ? [
          '-vf',
          'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=p210le',
          '-c:v',
          'prores_videotoolbox',
          '-profile:v',
          'hq',
          '-threads',
          '3',
        ]
      : hq
        ? [
            '-vf',
            'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv422p10le',
            '-c:v',
            'prores_ks',
            '-profile:v',
            '3',
            '-vendor',
            'apl0',
            '-threads',
            '8',
          ]
        : fast
          ? [
              '-vf',
              'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=nv12',
              '-c:v',
              'h264_videotoolbox',
              '-profile:v',
              'high',
              '-b:v',
              '85M',
              '-maxrate',
              '135M',
              '-g',
              '100',
              '-bf',
              '0',
            ]
          : [
              '-vf',
              'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
              '-c:v',
              'libx264',
              '-threads',
              '8',
              '-preset',
              'fast',
              '-crf',
              '15',
            ]
  const args = [
    '-loglevel',
    'error',
    '-f',
    'image2pipe',
    '-framerate',
    String(fps),
    ...(vt || fast ? ['-threads', '3', '-filter_threads', '3'] : []),
    '-vcodec',
    alpha || lossless ? 'png' : 'mjpeg',
    '-i',
    'pipe:0',
    ...(r.audio
      ? [
          '-ss',
          String(r.audioStart ?? 0),
          '-i',
          path.resolve(r.audio),
          '-map',
          '0:v:0',
          '-map',
          '1:a:0',
          ...(hq
            ? [
                '-af',
                'aresample=48000,apad=whole_len=' +
                  Math.round((48000 * n) / fps) +
                  ',atrim=end_sample=' +
                  Math.round((48000 * n) / fps),
                '-c:a',
                'pcm_s24le',
                '-ar',
                '48000',
              ]
            : ['-c:a', 'aac', '-b:a', '320k']),
          '-t',
          String(n / fps),
        ]
      : ['-an']),
    ...quality,
    '-color_primaries',
    'bt709',
    '-color_trc',
    'bt709',
    '-colorspace',
    'bt709',
    '-movflags',
    '+faststart',
  ]
  async function* frames() {
    for (let i = 0; i < n; i += tabs.length) {
      await prepare?.(tabs.slice(0, n - i).map((_, j) => (i + j) / fps))
      const chunk = await Promise.all(
        tabs.slice(0, n - i).map((tab, j) => {
          const t = (i + j) / fps
          return tab.grab(t, frameAt(t), lossless)
        }),
      )
      for (const [j, bytes] of chunk.entries()) {
        yield bytes
        if (preview && i + j === preview.frame) await writeAtomic(preview.file, bytes)
      }
      if (log && i % (fps * 2) < tabs.length) console.error(out, i + '/' + n)
    }
  }
  return encodeAtomic(out, args, frames(), verify)
}
export async function produce(recipe, out, opts = {}) {
  await assertOutputs(opts.preview ? [out, opts.preview.file] : [out], files(recipe))
  const profile = renderProfile(recipe, opts)
  recipe = structuredClone(recipe)
  const scratch = await mkdtemp(path.join(tmpdir(), 'forma-'))
  let session
  try {
    session = await browserSession(opts.observe)
    const media = await resolveMedia(session, recipe, scratch, profile.quality === 'master' || profile.hq)
    if (opts.at === undefined && recipe.tracks?.length) {
      recipe.audio = path.join(scratch, 'mix.wav')
      mixdown(recipe.tracks, recipe.duration, recipe.audio)
    }
    const count = opts.at !== undefined ? 1 : Number(opts.jobs ?? 3)
    if (!Number.isInteger(count) || count < 1 || count > 8) throw Error('Use 1–8 jobs')
    const tabs = await Promise.all(
      Array.from({ length: count }, () =>
        session.open(recipe.width ?? 1920, recipe.height ?? 1080, { engine: '1' }, recipe.alpha),
      ),
    )
    return await encode({ ...opts, tabs, recipe, out, ...media })
  } finally {
    try {
      await session?.close()
    } finally {
      await rm(scratch, { recursive: true, force: true })
    }
  }
}
