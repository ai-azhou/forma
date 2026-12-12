import { browserSession } from './browser.mjs'
import { assertOutputs, encodeAtomic } from './guards.mjs'
import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { parseArgs } from 'node:util'

const { values: args } = parseArgs({
  options: {
    data: { type: 'string' },
    id: { type: 'string' },
    config: { type: 'string' },
    width: { type: 'string' },
    height: { type: 'string' },
    fps: { type: 'string' },
    seconds: { type: 'string' },
    out: { type: 'string' },
    start: { type: 'string' },
    silent: { type: 'boolean' },
    lossless: { type: 'boolean' },
    jobs: { type: 'string' },
    opaque: { type: 'boolean' },
    alpha: { type: 'boolean' },
    batch: { type: 'boolean' },
    scenes: { type: 'boolean' },
  },
})
const config = args.data
  ? JSON.parse(Buffer.from(args.data, 'base64url').toString('utf8'))
  : args.config
    ? JSON.parse(await readFile(args.config, 'utf8'))
    : {}
let session
const jobs = Math.max(1, Math.min(6, Math.floor(Number(args.jobs)) || 3))
const overlays = [
  'lower',
  'note',
  'focus',
  'marker',
  'pointer',
  'caption',
  'punch',
  'type',
  'number',
  'chapter',
  'wave',
  'switch',
]
async function render(id) {
  const launch = id === 'launch',
    alpha = args.alpha || (!args.opaque && overlays.includes(id))
  if (!launch && ![...overlays, 'alloy', 'satin', 'pulse', 'field', 'tide', 'orbit'].includes(id))
    throw Error('Unknown preset ' + id)
  const vertical = config.vertical && !launch
  const ratio = vertical ? 9 / 16 : 16 / 9
  const w = Number(
    args.width ||
      (args.height ? Math.round(Number(args.height) * ratio) : launch ? 2560 : vertical ? 1080 : 1920),
  )
  const h = Number(args.height || Math.round(w / ratio))
  const fps = Number(args.fps || 60),
    duration = Number(args.seconds || config.duration || (launch ? 32 : 4)),
    start = Number(args.start || 0)
  if (
    ![fps, w, h].every((n) => Number.isInteger(n) && n > 0) ||
    w % 2 ||
    h % 2 ||
    duration <= 0 ||
    !Number.isFinite(duration) ||
    !Number.isFinite(start)
  )
    throw Error('Use positive fps, duration and even integer dimensions.')
  if (launch && w / h !== 16 / 9) throw Error('The launch film is composed in 16:9.')
  const audio = launch && !args.silent
  const track = 'film/score.wav'
  if (audio && !existsSync(track))
    throw Error('Missing film/score.wav. Run .venv/bin/python scripts/score.py or use --silent')
  const custom = args.config || args.data
  const name = launch ? 'Forma-Launch' : custom ? id + '-' + Date.now() : id
  const out =
    args.out ??
    'output/' +
      (custom ? 'Custom/' : alpha ? 'Alpha/' : launch ? '' : 'B-Roll/') +
      name +
      (alpha ? '.mov' : '.mp4')
  await assertOutputs([out], [args.config, audio && track])
  session ??= await browserSession()
  const opts = launch
    ? {}
    : { id, ...(alpha ? { alpha: '1' } : {}), config: JSON.stringify({ ...config, id, duration }) }
  const tabs = await Promise.all(Array.from({ length: jobs }, () => session.open(w, h, opts, alpha)))
  const frames = Math.round(fps * duration)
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
    : [
        '-vf',
        'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
        '-c:v',
        'libx264',
        '-threads',
        '10',
        '-preset',
        'fast',
        '-crf',
        '15',
      ]
  const encoder = [
    '-loglevel',
    'error',
    '-f',
    'image2pipe',
    '-framerate',
    String(fps),
    '-vcodec',
    alpha || args.lossless ? 'png' : 'mjpeg',
    '-i',
    'pipe:0',
    ...(audio
      ? ['-ss', String(start), '-i', track, '-c:a', 'aac', '-b:a', '320k', '-t', String(duration)]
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
  const time = Date.now()
  console.log(out, w + '×' + h, fps + 'fps', frames + ' frames')
  async function* images() {
    for (let i = 0; i < frames; i += jobs) {
      const chunk = await Promise.all(
        tabs.slice(0, frames - i).map((tab, j) => tab.grab(start + (i + j) / fps, undefined, args.lossless)),
      )
      yield* chunk
      if (i % fps < jobs) console.log(id, i + '/' + frames, ((Date.now() - time) / 1000).toFixed(1) + 's')
    }
  }
  try {
    await encodeAtomic(out, encoder, images())
  } finally {
    await Promise.all(tabs.map((tab) => tab.close()))
  }
  console.log('Saved ' + out)
}
try {
  if (args.batch || args.scenes) {
    if (args.out) throw Error('Omit --out when rendering the batch')
    for (const id of args.scenes ? ['alloy', 'satin', 'field', 'pulse', 'tide', 'orbit'] : overlays)
      await render(id)
  } else await render(args.id || config.id || 'launch')
} finally {
  await session?.close()
}
