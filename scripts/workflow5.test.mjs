import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, mkdir, readdir, readFile, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { projectAnchor, sourceTimeAt, Sequence } from '../lib/index.js'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { compileProject } from './project.mjs'
import { editCue, wordCues, captionLayer } from './captions.mjs'
import { retime } from './trim.mjs'
import { validate } from './recipes.mjs'
import { renderProfile } from './produce.mjs'
import { videoWindows } from './media-windows.mjs'

const anchor = {
  sourceSize: [1920, 1080],
  path: [
    [0, 0.07, 0.85],
    [1, 0.42, 0.52],
    [2, 0.91, 0.3],
  ],
  zoom: [
    [0, 1],
    [2, 1.7],
  ],
}
const anchors = { mark: anchor }
const variants = [{ name: 'wide', style: 'nocturne', width: 1920, height: 1080, fps: 24 }]
test('shared framing maps one source point for the plate, cursor and label in three crops', () => {
  for (const [w, h] of [
    [1920, 1080],
    [1080, 1920],
    [2560, 1080],
  ]) {
    for (const [t, x, y] of anchor.path) {
      const p = projectAnchor(anchor, t, w, h)
      assert(Math.abs(p.point[0] * w - (p.left + p.width * x)) < 1e-6)
      assert(Math.abs(p.point[1] * h - (p.top + p.height * y)) < 1e-6)
      assert(p.point.every((c) => c >= 0 && c <= 1))
      assert(p.left <= 0 && p.top <= 0 && p.width + p.left >= w - 1e-6 && p.height + p.top >= h - 1e-6)
    }
  }
  const recipe = {
    duration: 2,
    anchors,
    layers: [
      { id: 'footage', anchor: 'mark', images: ['plate.jpg'] },
      { id: 'label', anchor: 'mark', text: 'Here' },
    ],
  }
  const html = (t) => renderToStaticMarkup(createElement(Sequence, { recipe, width: 1080, height: 1920, t }))
  const first = html(1)
  html(0.1)
  assert.equal(first, html(1))
  assert.match(first, /plate.jpg/)
  assert.doesNotMatch(first, /NaN|Infinity/)
})
test('trim discontinuities select the incoming frame and retime words individually', () => {
  const layers = [
    { start: 0, duration: 1, sourceStart: 0 },
    { start: 1, duration: 2, sourceStart: 2 },
  ]
  const timeline = layers.map((l) => [l.start, l.sourceStart])
  assert.equal(sourceTimeAt(0.99, timeline), 0.99)
  assert.equal(sourceTimeAt(1, timeline), 2)
  assert.equal(sourceTimeAt(1.42, timeline), 2.42)
  const tokens = [
    { text: '确认', start: 0.25, end: 0.55 },
    { text: '跳过', start: 1.3, end: 1.52 },
    { text: '提交', start: 2.41, end: 2.9 },
  ]
  const cue = wordCues(tokens, [{ start: 0.15, duration: 2.85, text: '确认 跳过 提交' }])[0]
  const edit = editCue(cue, (t) => retime(t, layers))
  assert.deepEqual(edit.items, ['确认', '提交'])
  assert.deepEqual(edit.starts, [0.1, 1.26])
  assert.deepEqual(edit.ends, [0.4, 1.75])
  assert.equal(edit.text, '确认提交')
  assert.throws(() => wordCues(tokens, [{ start: 0, duration: 3, text: '内容不一致' }]), /differs/)
  assert.throws(() => wordCues([...tokens].reverse()), /overlapping/)
  assert.throws(() => wordCues([{ start: 2, end: 2, text: 'A' }]))
  const one = editCue(wordCues(tokens.slice(0, 1))[0], (t) => t)
  assert.deepEqual(captionLayer(one, { id: 'karaoke' }).items, ['确认'])
  assert.equal(captionLayer(one, { id: 'caption' }).starts.length, 2)
})
test('split passes align after silence trimming and use real word timing with no audio in the overlay', async () => {
  const spec = {
    variants,
    anchors,
    take: { file: 'examples/v3/Take.mp4', trim: true, anchor: 'mark' },
    outputs: ['composite', 'clean', 'overlay'],
    wordTimings: [
      { text: '可见', start: 3.23, end: 3.48 },
      { text: '注释', start: 3.55, end: 4.01 },
    ],
    rules: [{ contains: '注释', layer: { id: 'pursuit', anchor: 'mark', role: 'overlay', text: '步骤' } }],
  }
  const original = structuredClone(spec)
  const { work, take } = await compileProject(spec)
  assert.deepEqual(spec, original)
  const [full, clean, overlay] = work.map((w) => w.recipe)
  assert.deepEqual(
    work.map((w) => w.name),
    ['wide-composite', 'wide-clean', 'wide-overlay'],
  )
  assert.deepEqual(full.layers, [...clean.layers, ...overlay.layers])
  assert.deepEqual(full.tracks, clean.tracks)
  assert(overlay.alpha && !overlay.tracks)
  assert.equal(clean.layers.length, take.recipe.layers.length)
  assert(clean.layers.every((l) => l.anchor === 'mark' && l.role === 'plate'))
  assert.deepEqual(
    overlay.layers.map((l) => l.id),
    ['pursuit', 'karaoke'],
  )
  assert.deepEqual(overlay.layers.at(-1).starts, [0, 0.32])
  assert.deepEqual(overlay.layers.at(-1).ends, [0.25, 0.78])
  assert.deepEqual(clean.timeMap, overlay.timeMap)
  assert(Math.abs(sourceTimeAt(overlay.layers[0].start, overlay.timeMap) - 3.23) < 1e-6)
  assert.equal(overlay.duration, full.duration)
})
test('outputs are optional and do not silently put opaque effects in transparent tracks', async () => {
  const spec = { variants, shots: [{ seconds: 2, layers: [{ id: 'drape' }, { id: 'note' }] }] }
  assert.equal((await compileProject(spec)).work[0].name, 'wide')
  const split = await compileProject({ ...spec, outputs: ['clean', 'overlay'] })
  assert.deepEqual(
    split.work.map((w) => w.recipe.layers[0].id),
    ['drape', 'note'],
  )
  await assert.rejects(
    compileProject({
      ...spec,
      outputs: ['overlay'],
      shots: [{ seconds: 2, layers: [{ id: 'drape', role: 'overlay' }] }],
    }),
  )
  await assert.rejects(compileProject({ ...spec, outputs: ['clean', 'clean'] }))
  await assert.rejects(
    compileProject({ ...spec, outputs: ['overlay'], variants: [{ ...variants[0], alpha: true }] }),
  )
})
test('Handoff trims picture, audio, source coordinates and word timings to the same nonzero in point', async () => {
  const spec = JSON.parse(await readFile('examples/v7/Timing.project.json', 'utf8'))
  const { work, take } = await compileProject(spec)
  const { in: head, out: tail } = spec.take
  assert.deepEqual(take.selection, [head, tail])
  const [full, clean, overlay] = work.map((w) => w.recipe)
  for (const r of [full, clean, overlay]) {
    assert.deepEqual(r.timeMap, [[0, head]])
    assert.equal(r.duration, +(tail - head).toFixed(6))
    assert.deepEqual(r.anchors.eyes.sourceSize, [1280, 720])
  }
  assert.equal(clean.layers[0].sourceStart, head)
  assert.equal(clean.tracks[0].offset, head)
  assert.equal(clean.tracks[0].duration, clean.duration)
  assert.equal(clean.tracks[0].start, 0)
  const subtitle = overlay.layers.at(-1)
  assert.equal(subtitle.captionStyle, 'editorial')
  const restored = subtitle.items.map((text, i) => ({
    text,
    start: +(head + subtitle.start + subtitle.starts[i]).toFixed(6),
    end: +(head + subtitle.start + subtitle.ends[i]).toFixed(6),
  }))
  assert.deepEqual(restored, spec.wordTimings)
  await assert.rejects(compileProject({ ...spec, take: { ...spec.take, out: head } }), /Invalid take/)
})
test('bad source references, unordered keys, shutter and take bounds fail before encoding', () => {
  const layer = {
    id: 'alloy-mark',
    ease: 'continuous',
    rig: { ease: 'continuous', studio: 'soft', samples: 4, shutter: 135, take: [2, 4] },
  }
  const run = (l, a = anchors) => validate({ anchors: a, layers: [l], duration: 2 })
  run(layer)
  for (const invalid of [
    { samples: 2 },
    { shutter: 361 },
    { take: [2, 3] },
    {
      dolly: [
        [1, 3],
        [0.5, 2],
      ],
    },
  ])
    assert.throws(() => run({ ...layer, rig: invalid }))
  assert.throws(() => run({ id: 'note', anchor: 'unknown' }))
  assert.throws(() => run({ id: 'note', anchor: 'mark', path: [[0, 0, 0]] }))
  assert.throws(() =>
    run(
      { id: 'note', anchor: 'mark' },
      {
        mark: {
          path: [
            [1, 0.3, 0.2],
            [0, 0.4, 0.5],
          ],
        },
      },
    ),
  )
  assert.throws(() => run({ id: 'note', anchor: 'mark' }, { mark: { path: [[0, 1.1, 0.3]] } }))
  assert.throws(() => run({ id: 'karaoke', items: ['一'], starts: [0.2], ends: [0.1] }))
})
test('profiles preserve MP4 defaults and force PNG capture for master and HQ', () => {
  assert.equal(renderProfile({}).ext, '.mp4')
  assert.equal(renderProfile({ quality: 'master' }).lossless, true)
  assert.equal(renderProfile({ quality: 'master' }, { quality: 'preview' }).lossless, false)
  assert.equal(renderProfile({}, { codec: 'prores' }).hq, true)
  assert.equal(renderProfile({ alpha: true }, { codec: 'prores' }).codec, 'prores4444')
  assert.equal(renderProfile({}, { codec: 'prores', at: 0 }).ext, '.png')
  assert.throws(() => renderProfile({}, { quality: 'unknown' }))
})
test('master video window retains exact source pixels and releases previous frames after a seek', async () => {
  const base = '.work/workflow5'
  await mkdir(base, { recursive: true })
  const dir = await mkdtemp(join(base, 'test-'))
  const file = 'examples/v3/Take.mp4'
  try {
    const cache = videoWindows({ addFile: (_, f) => f }, file, dir, { from: 0, to: 6 }, 30, true)
    for (const index of [0, 96, 99, 95]) {
      cache.request(index / 30)
      await cache.retire()
      await cache.prepare()
      const p = cache.get(index / 30)
      const rgba = execFileSync(
        'ffmpeg',
        ['-v', 'error', '-i', p, '-frames:v', '1', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'],
        { maxBuffer: 2e6 },
      )
      const gold = execFileSync(
        'ffmpeg',
        [
          '-v',
          'error',
          '-ss',
          String(index / 30),
          '-i',
          file,
          '-frames:v',
          '1',
          '-pix_fmt',
          'rgb24',
          '-f',
          'rawvideo',
          '-',
        ],
        { maxBuffer: 2e6 },
      )
      assert(rgba.equals(gold), 'Decoded frame mismatch at ' + index)
      assert.equal((await readFile(p)).subarray(1, 4).toString(), 'PNG')
      assert((await readdir(dir, { recursive: true })).filter((f) => f.endsWith('.png')).length <= 96)
    }
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
