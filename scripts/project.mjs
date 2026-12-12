import { readFile } from 'node:fs/promises'
import { assertOutputs, writeAtomic } from './guards.mjs'
import path from 'node:path'
import { styles } from '../lib/index.js'
import { plan, checkProject } from './recipes.mjs'
import { captions, toSrt, wordCues, editCue, captionLayer } from './captions.mjs'
import { analyze, retime, probe } from './trim.mjs'
import { splitPasses } from './passes.mjs'
import { inputs, produce, files, renderProfile } from './produce.mjs'

const json = (x) => JSON.stringify(x, null, 2) + '\n'
function orient(layer, vertical, look) {
  const { portrait, looks, ...src } = layer
  if (looks && !Object.hasOwn(looks, look)) throw Error('No layer override for look ' + look)
  const base = { ...src, ...looks?.[look] }
  const l = vertical ? { ...base, ...portrait } : base
  if (l.layers) l.layers = l.layers.map((x) => orient(x, vertical, look))
  return l
}

export async function compileProject(spec, only) {
  checkProject(spec)
  if (new Set(spec.variants.map((v) => v.name.toLowerCase())).size !== spec.variants.length)
    throw Error('Duplicate variant name')
  const selected = spec.variants.filter((v) => !only || only === v.name)
  if (!selected.length) throw Error('Unknown variant ' + only)
  const take = spec.take ? analyze(spec.take) : undefined
  const srt = spec.srt ? captions(await readFile(spec.srt, 'utf8')).layers : []
  const words =
    typeof spec.wordTimings === 'string'
      ? JSON.parse(await readFile(spec.wordTimings, 'utf8'))
      : spec.wordTimings
  const cues = spec.wordTimings ? wordCues(words, srt) : srt
  if (take && spec.wordTimings && words.at(-1).end > take.original + 1e-6)
    throw Error('wordTimings exceed source')
  if (spec.take?.anchor && !Object.hasOwn(spec.anchors ?? {}, spec.take.anchor))
    throw Error('Unknown take anchor')
  const anchors =
    spec.anchors &&
    Object.fromEntries(
      Object.entries(spec.anchors).map(([key, a]) => [
        key,
        { ...(take ? { sourceSize: [take.recipe.width, take.recipe.height] } : {}), ...a },
      ]),
    )
  const map = (t) => (take ? retime(t, take.recipe.layers) : t)
  const edited = cues.map((c) => editCue(c, map)).filter(Boolean)
  const timing = spec.wordTimings ? 'wordTimings' : srt.length ? 'estimated' : undefined
  const work = []
  for (const {
    name,
    style,
    look = style,
    design: overrides,
    width,
    height,
    fps = 30,
    alpha = false,
    outputs = spec.outputs,
  } of selected) {
    const design = { ...styles[style], ...spec.design, ...overrides }
    const vertical = height > width
    const settings = { design, width, height, fps, alpha }
    if (spec.quality) settings.quality = spec.quality
    if (anchors) {
      settings.anchors = anchors
      if (take) settings.timeMap = take.recipe.layers.map((l) => [l.start, l.sourceStart])
    }
    if (spec.camera) settings.camera = spec.camera
    if (spec.light) settings.light = spec.light
    const projected = spec.shots?.map(({ seconds, layers }) => ({
      seconds,
      layers: layers.map((l) => orient(l, vertical, look)),
    }))
    const visuals = projected ? plan({ ...settings, shots: projected }) : undefined
    const duration =
      take?.recipe.duration ?? visuals?.duration ?? Math.max(...cues.map((l) => l.start + l.duration))
    if (!Number.isFinite(duration)) throw Error('No timeline')
    if (visuals && visuals.duration > duration + 1e-6) throw Error('Shots exceed the trimmed take')
    const plate =
      !alpha && take
        ? take.recipe.layers.map((l) => (spec.take?.anchor ? { ...l, anchor: spec.take.anchor } : l))
        : []
    const layers = [...plate, ...(visuals?.layers ?? [])]
    const tracks = [
      ...(!alpha && take ? (take.recipe.tracks ?? []) : []),
      ...(!alpha ? (spec.tracks ?? []) : []),
    ]
    const mapped = []
    for (const cue of edited) {
      const { start, duration: len } = cue
      if (len < 1 / fps) continue
      if (start + len > duration + 1e-6) throw Error('Subtitles exceed timeline')
      for (const rule of spec.rules ?? []) {
        if (!cue.text.includes(rule.contains)) continue
        const layer = orient(rule.layer, vertical, look)
        if (layer.text === '$cue') layer.text = cue.text
        const resolved = plan({ ...settings, shots: [{ seconds: len, layers: [layer] }] }).layers[0]
        layers.push({ ...resolved, start: +(start + resolved.start).toFixed(6) })
      }
      if (spec.subtitles !== false) {
        const opt = orient(spec.subtitles ?? {}, vertical)
        mapped.push(
          captionLayer(cue, {
            y: vertical ? 0.758 : 0.852,
            id: 'karaoke',
            color: design.accent ?? '#ffd578',
            fadeOut: Math.min(0.115, len * 0.11),
            ...opt,
          }),
        )
      }
    }
    const r = {
      ...settings,
      duration,
      layers: [...layers, ...mapped],
      ...(tracks.length ? { tracks } : {}),
    }
    for (const result of splitPasses(r, outputs, mapped.length)) {
      await inputs(result.recipe)
      const target = result.pass ? name + '-' + result.pass : name
      if (work.some((w) => w.name === target)) throw Error('Duplicate pass name ' + target)
      work.push({ name: target, style, look, ...result, ...(timing ? { timing } : {}) })
    }
  }
  return { work, take }
}

export function verifyMovie(file, recipe) {
  const streams = probe(file).streams,
    v = streams.find((s) => s.codec_type === 'video'),
    a = streams.find((s) => s.codec_type === 'audio')
  const { fps = 60, width = 1920, height = 1080, alpha, duration } = recipe
  if (
    v.width !== width ||
    v.height !== height ||
    v.r_frame_rate !== fps + '/1' ||
    Number(v.nb_frames) !== Math.round(duration * fps)
  )
    throw Error('Video mismatch ' + file)
  if (alpha && !v.pix_fmt.startsWith('yuva')) throw Error('Missing alpha ' + file)
  if (
    recipe.tracks?.length &&
    (!a || a.channels !== 2 || +a.sample_rate !== 48000 || Math.abs(a.duration - duration) > 0.07)
  )
    throw Error('Audio mismatch ' + file)
  return streams
}
export async function project(
  spec,
  { out = 'output/Project', only, jobs, lossless, quality, codec, 'plan-only': dry },
  source,
) {
  const { work, take } = await compileProject(spec, only)
  const dir = path.resolve(out),
    join = (f) => path.join(dir, f)
  const dest = only ? 'manifest-' + only + '.json' : 'manifest.json'
  const used = [
    source,
    spec.srt,
    typeof spec.wordTimings === 'string' && spec.wordTimings,
    spec.take?.file,
    ...work.flatMap((x) => files(x.recipe)),
  ]
  const outputs = [
    dest,
    ...(take ? ['edit.json'] : []),
    ...work.flatMap((w) => [
      w.name + '.json',
      ...(w.cues ? [w.name + '.srt'] : []),
      w.name + renderProfile(w.recipe, { quality, codec }).ext,
    ]),
  ]
  await assertOutputs(outputs.map(join), used)
  const manifest = { source, planned: !!dry, variants: [] }
  if (take) {
    manifest.take = {
      duration: take.original,
      removed: take.cut,
      segments: take.recipe.layers.length,
      edit: 'edit.json',
    }
    await writeAtomic(join('edit.json'), json(take))
  }
  for (const { name, style, look, recipe: r, cues, pass, timing } of work) {
    if (quality) r.quality = quality
    const profile = renderProfile(r, { quality, codec })
    const recipe = name + '.json',
      file = name + profile.ext
    await writeAtomic(join(recipe), json(r))
    const receipt = {
      name,
      style,
      look,
      recipe,
      cues,
      layers: r.layers.length,
      seconds: r.duration,
      pass,
      timing,
      quality: profile.quality,
      codec: profile.codec,
    }
    if (cues) {
      receipt.subtitles = name + '.srt'
      await writeAtomic(join(receipt.subtitles), toSrt(r.layers.slice(-cues)))
    }
    if (!dry) {
      const streams = await produce(r, join(file), {
        jobs,
        lossless,
        quality,
        codec,
        verify: (temp) => verifyMovie(temp, r),
      })
      Object.assign(receipt, { file, streams })
    }
    manifest.variants.push(receipt)
  }
  await writeAtomic(join(dest), json(manifest))
  console.log(json(manifest))
}
