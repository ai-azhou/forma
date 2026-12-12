import { captions } from './captions.mjs'
import { parseArgs } from 'node:util'
import { entries, indexCatalog, plan, validate, search } from './recipes.mjs'
import { produce, files, inputs, renderProfile } from './produce.mjs'
import { assertOutputs, writeAtomic } from './guards.mjs'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
const options = Object.fromEntries(
  'id ids group out width height fps seconds at jobs limit text detail color only threshold pad min-pause device quality codec'
    .split(' ')
    .map((key) => [key, { type: 'string' }]),
)
for (const k of ['alpha', 'lossless', 'opaque', 'plan-only', 'cursor']) options[k] = { type: 'boolean' }
const json = (x) => JSON.stringify(x, null, 2) + '\n'
async function run() {
  const {
    values: a,
    positionals: [cmd, ...rest],
  } = parseArgs({ options, allowPositionals: true })
  const [file] = rest
  const emit = async (doc, sources) => {
    if (a.out) {
      if (!a.out.endsWith('.json')) throw Error('Expected .json output')
      await assertOutputs([a.out], sources)
      await writeAtomic(a.out, json(doc))
    } else process.stdout.write(json(doc))
  }
  if (cmd === 'record') return (await import('./record.mjs')).record(a)
  if (cmd === 'project')
    return (await import('./project.mjs')).project(JSON.parse(await readFile(file, 'utf8')), a, file)
  if (cmd === 'trim') {
    if (!a.out?.endsWith('.json')) throw Error('Choose a new .json path')
    await assertOutputs([a.out], [file])
    const { analyze } = await import('./trim.mjs')
    const result = analyze({
      file,
      trim: true,
      threshold: Number(a.threshold ?? -38),
      pad: Number(a.pad ?? 0.12),
      minPause: Number(a['min-pause'] ?? 0.44),
    })
    await emit(result.recipe, [file])
    console.log(
      json({
        out: a.out,
        original: result.original,
        removed: result.cut,
        kept: result.recipe.duration,
        segments: result.recipe.layers.length,
      }),
    )
    return
  }
  if (cmd === 'index') return indexCatalog()
  if (cmd === 'captions') return emit(captions(await readFile(file, 'utf8'), a), [file])
  if (cmd === 'search' || cmd === 'list')
    return emit(
      search(rest.join(' '), a)
        .slice(0, Number(a.limit ?? (cmd === 'list' ? entries.length : 10)))
        .map(({ id, group, name, alpha, keywords }) => ({ id, group, name, alpha, keywords })),
    )
  if (cmd === 'show') {
    const result = entries.find((x) => x.id === (a.id ?? file))
    if (!result) throw Error('Unknown effect')
    return emit(result)
  }
  if (!['validate', 'render', 'plan', 'still', 'batch'].includes(cmd))
    return emit({
      commands: [
        'list',
        'record --device 1:0 --seconds 30 --out take.mp4 [--plan-only] [--cursor]',
        'project brief.project.json --out output/Delivery [--plan-only] [--only name] [--quality master] [--codec prores]',
        'trim take.mp4 --out output/edit.json [--threshold=-38 --min-pause 0.44 --pad 0.12]',
        'search <关键词> [--group type] [--alpha]',
        'show <id>',
        'plan brief.json [--out recipe.json]',
        'validate recipe.json',
        'captions file.srt --id karaoke --out recipe.json',
        'still recipe.json --at 1.25 --out frame.png',
        'render recipe.json --out film.mp4 [--quality preview|master]',
        'render recipe.json --quality master --codec prores --out master.mov',
        'render --id foil --alpha --out foil.mov',
        'batch --ids lens,foldball --alpha --out output/my-set',
        'index',
      ],
    })
  if (a.opaque && a.alpha) throw Error('Choose one output format')
  const doc = file ? JSON.parse(await readFile(file, 'utf8')) : undefined
  if (cmd === 'plan') {
    const recipe = plan(doc)
    return emit(recipe, [file, ...files(recipe)])
  }
  if (cmd === 'validate') {
    validate(doc)
    await inputs(doc)
    return emit(
      {
        valid: true,
        seconds: doc.duration,
        frames: Math.round(doc.duration * (doc.fps ?? 60)),
        layers: doc.layers.length,
      },
      [file, ...files(doc)],
    )
  }
  if (cmd === 'batch' && (file || (!a.ids && !a.group))) throw Error('Use --ids or --group for batch')
  if (cmd !== 'batch' && Boolean(file) === Boolean(a.id)) throw Error('Choose a recipe or --id')
  const ids = cmd === 'batch' ? (a.ids ? a.ids.split(',') : search('', a).map((e) => e.id)) : [a.id]
  if (!ids.length) throw Error('No effects matched')
  const work = ids.map((id) => {
    const settings = {}
    for (const key of ['text', 'detail', 'color']) if (a[key] !== undefined) settings[key] = a[key]
    const r = doc ?? { duration: Number(a.seconds ?? 4), layers: [{ id, ...settings }] }
    if (doc && (a.seconds || Object.keys(settings).length))
      throw Error('Edit the duration/text in the input recipe')
    for (const key of ['width', 'height', 'fps']) if (a[key] !== undefined) r[key] = Number(a[key])
    if (a.alpha || a.opaque) r.alpha = !!a.alpha
    validate(r)
    const still = cmd === 'still',
      ext = renderProfile(r, { quality: a.quality, codec: a.codec, at: still ? 0 : undefined }).ext
    const name = (id ?? path.parse(file).name) + ext
    const out =
      cmd === 'batch' ? path.join(a.out ?? 'output/Batch', name) : (a.out ?? path.join('output/Custom', name))
    return { r, out, at: still ? Number(a.at ?? Math.min(1.25, r.duration * 0.5)) : undefined }
  })
  await assertOutputs(
    work.map(({ out }) => out),
    [file, ...work.flatMap(({ r }) => files(r))],
  )
  for (const { r, out, at } of work) {
    await produce(r, out, { at, jobs: a.jobs, lossless: a.lossless, quality: a.quality, codec: a.codec })
    console.log(
      JSON.stringify({ out, frames: at === undefined ? Math.round((r.fps ?? 60) * r.duration) : 1 }),
    )
  }
}
run().catch((e) => {
  console.error(JSON.stringify({ error: e.message }))
  process.exitCode = 1
})
