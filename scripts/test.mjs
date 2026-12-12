import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement as el } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  Clip,
  preset,
  overlayIds,
  sceneIds,
  positionAt,
  glyphs,
  pages,
  WordCaptions,
  sat,
  spring,
  sample,
  smooth,
  out,
  ease,
} from '../lib/index.js'

test('motion curves have exact end stops and seek consistently', () => {
  for (const curve of [smooth, out, ease]) {
    assert.equal(curve(-1), 0)
    assert.equal(curve(2), 1)
    for (let i = 0; i < 30; i++) assert.ok(curve(i / 30) <= curve((i + 1) / 30))
  }
  assert.ok(Math.abs(spring(1.3) - 1) < 0.001)
  assert.equal(
    sample(0.25, [
      [0, 3],
      [0.5, 5],
    ]),
    4,
  )
})
test('keyframes interpolate and clamp in both directions', () => {
  const path = [
    [0, 0.1, 0.25],
    [2, 0.5, 0.75],
    [6, 0.75, 0.125],
  ]
  assert.deepEqual(positionAt(-1, path), [0.1, 0.25])
  assert.ok(Math.abs(positionAt(1, path)[0] - 0.3) < 1e-6)
  assert.deepEqual(positionAt(6.2, path), [0.75, 0.125])
  assert.deepEqual(positionAt(0.9, []), [0.5, 0.5])
})
test('caption paging keeps graphemes, word groups and timestamps', () => {
  assert.equal(glyphs('画面🧑‍💻').length, 3)
  const words = ['故事', '从', '这里', '开始'].map((text, start) => ({ text, start }))
  const blocks = pages(words, 4)
  assert.deepEqual(
    blocks.flatMap((b) => b.words),
    words.map((w) => w.text),
  )
  assert.deepEqual(
    blocks.flatMap((b) => b.starts),
    [0, 1, 2, 3],
  )
  const markup = renderToStaticMarkup(el(WordCaptions, { words, t: 3.2, size: 60, maxWidth: 270 }))
  assert.ok(markup.includes('开始') && !markup.includes('故事'))
})
test('18 presets render stably in landscape and portrait', () => {
  const ids = [...overlayIds, ...sceneIds]
  assert.equal(new Set(ids).size, 18)
  for (const id of ids)
    for (const v of [true, false]) {
      const c = preset(id, v)
      const markup = (t) => renderToStaticMarkup(el(Clip, { config: c, t }))
      const a = markup(1.27)
      markup(0.2)
      assert.equal(a, markup(1.27))
      assert.doesNotMatch(a, /NaN|Infinity|undefined/)
      assert.ok(a.includes(v ? 'height:1920px' : 'height:1080px'))
    }
})

import { Sequence, catalog } from '../lib/index.js'
import { validate, plan, entries, search } from './recipes.mjs'
import { captions } from './captions.mjs'
import { readFileSync } from 'node:fs'
const fixture = (name) => JSON.parse(readFileSync('examples/' + name + '.json', 'utf8'))
test('every catalog recipe has a unique id, valid metadata and deterministic markup', () => {
  assert.equal(new Set(catalog.map((e) => e.id)).size, 189)
  assert.equal(entries.length, 189)
  assert.equal(entries.filter((e) => e.alpha).length, 127)
  assert.equal(entries.filter((e) => e.reference).length, 108)
  assert.equal(entries.filter((e) => e.group === 'classic').length, 18)
  for (const { id, example } of entries) {
    validate(example)
    for (const [width, height] of [
      [1920, 1080],
      [1080, 1920],
    ]) {
      const render = (t) => renderToStaticMarkup(el(Sequence, { width, height, t, recipe: example }))
      const target = render(example.duration * 0.37)
      render(0.09)
      assert.equal(target, render(example.duration * 0.37), id)
      assert.doesNotMatch(target, /NaN|Infinity|undefined/, id)
    }
  }
})
test('directing by phrase, group, explicit id, and local frame times', () => {
  const brief = fixture('director.brief')
  assert.deepEqual(plan(brief), fixture('director'))
  assert.equal(search('翻转 公布', { group: 'type' })[0].id, 'flipboard')
  assert.equal(search('要一个玻璃推杆的效果', { alpha: true })[0].id, 'effort')
  assert.equal(search('烟晶方块', { group: 'space' })[0].id, 'crystal')
  assert.equal(search('没有这个功能ABCDEFG').length, 0)
  const cut = plan({
    shots: [
      { seconds: 2, layers: [{ id: 'pillar' }] },
      { seconds: 2.5, layers: [{ query: '追踪聚光', start: 0.5 }] },
    ],
  })
  assert.equal(cut.duration, 4.5)
  assert.deepEqual(cut.layers.at(-1), { id: 'spotlight', start: 2.5, duration: 2 })
  assert.throws(() => plan({ shots: [{ seconds: 1, layers: [{ query: 'qazwsxedc' }] }] }))
  assert.throws(() => plan({ shots: [{ seconds: 1, layers: [{ id: 'lens', duration: 2 }] }] }))
})
test('invalid shot lists fail before video encoding', () => {
  for (const l of [
    { id: 'constructor' },
    { id: 'quote', duraton: 1 },
    { id: 'caption', starts: [0, 0.1] },
    { id: 'type', mode: 'typo' },
    { id: 'torn', color: '#ab' },
    { id: 'trace', values: [20] },
    { id: 'steps', items: ['one'] },
    { id: 'rank', items: ['A', 'B'], values: [1] },
    { id: 'nodes', start: 2 },
    { id: 'pressure', zoom: [[1, 0]] },
    {
      id: 'globe',
      pointer: [
        [1, 0.2, 0.2],
        [0.9, 0.3, 0.3],
      ],
    },
    { id: 'loupe', amount: 0 },
    { id: 'curtain', images: ['1.jpg'] },
    { id: 'footage' },
  ])
    assert.throws(() => validate({ duration: 2, layers: [l] }), undefined, JSON.stringify(l))
  assert.throws(() => validate({ duration: 2, alpha: true, layers: [{ id: 'pillar' }] }))
  assert.throws(() => validate({ duration: 2, width: 981, layers: [{ id: 'lens' }] }))
  for (const f of ['Volume-02', 'director', 'media', 'short']) validate(fixture(f))
})
test('SRT conversion preserves cue times and computes editable word offsets', () => {
  const srt = readFileSync('examples/short.srt', 'utf8')
  assert.deepEqual(captions(srt.replaceAll('\n', '\r\n'), { width: 1080, height: 1920 }), fixture('short'))
  const cue = captions('00:00:01,250 --> 00:00:03,350\nA BC').layers[0]
  assert.equal(cue.start, 1.25)
  assert.equal(cue.duration, 2.1)
  assert.deepEqual(cue.starts, [0, 0.7])
  assert.throws(() => captions('00:00:00,000 --> 00:00:00,000\nx'))
})

import { styles, cameraStyle, matteStyle } from '../lib/index.js'
import { compileProject } from './project.mjs'
import { keepSegments, retime } from './trim.mjs'
import { captureArgs } from './record.mjs'
import { toSrt } from './captions.mjs'
import { signal } from './sound.mjs'
test('original additions are distinct, with no utilities or film-specific shots in the count', () => {
  const v = entries.slice(144, 180)
  for (const group of ['cinema', 'stage', 'editorial', 'intelligence'])
    assert.equal(v.filter((e) => e.group === group).length, 9)
  assert.equal(v.filter((e) => e.alpha).length, 28)
  assert(v.every((e) => !e.reference && e.controls && e.usage && !e.id.startsWith('x:')))
  for (const name of ['Launch', 'Depth']) validate(fixture('v3/' + name))
})
test('depth focus and matte can be sampled in either direction', () => {
  const c = {
    lens: 1900,
    aperture: 48,
    focus: [
      [0, -200],
      [1, 300],
    ],
    yaw: [
      [0, 0],
      [1, 30],
    ],
    zoom: 1.2,
    shake: 0.5,
  }
  const view = (t) => cameraStyle(c, t, 300, 1920, 1080)
  const one = view(1)
  assert.equal(one.filter, undefined)
  assert.match(view(0).filter, /blur/)
  assert.deepEqual(one, view(1))
  assert.equal(
    matteStyle(
      {
        shape: 'letterbox',
        open: [
          [0, 0],
          [1, 1],
        ],
      },
      0,
    ).clipPath,
    'inset(50% 0)',
  )
  const r = {
    duration: 3,
    design: styles.folio,
    layers: [
      {
        id: 'stack',
        camera: c,
        layers: [
          { id: 'handset', start: 1, layers: [{ slot: 0, id: 'label', text: '子时间线', start: 0.5 }] },
        ],
      },
    ],
  }
  validate(r)
  const draw = (t) => renderToStaticMarkup(el(Sequence, { t, recipe: r }))
  assert.doesNotMatch(draw(1.43), /子时间线/)
  assert.match(draw(1.6), /子时间线/)
})
test('reject invalid rig, slot, waveform, audio and data inputs', () => {
  for (const l of [
    { id: 'stack' },
    { id: 'patch', layers: [{ id: 'branch' }] },
    { id: 'handset', layers: [{ id: 'branch', slot: 1 }] },
    {
      id: 'branch',
      camera: {
        yaw: [
          [1, 0],
          [0.2, 1],
        ],
      },
    },
    { id: 'attention', items: ['one', 'two'], values: [1, 2] },
    { id: 'context', amount: 40 },
    {
      id: 'label',
      text: 'ok',
      light: {
        path: [
          [0, 0, 0],
          [0, 1, 0],
        ],
      },
    },
    { id: 'jumpcut', starts: [0.4, 2] },
    { id: 'locator', values: [0, 91, 0, 0] },
    { id: 'verbatim', bars: [1], wave: 'file' },
    { id: 'x:ray', amount: 0 },
    { id: 'x:unknown' },
    { id: 'progress-line', items: ['a', 'b'], starts: [0] },
  ])
    assert.throws(() => validate({ duration: 2, layers: [l] }))
  assert.throws(() =>
    validate({ duration: 1, layers: [{ id: 'branch' }], tracks: [{ file: 'a', start: 1 }] }),
  )
})
test('compile three designs and both layouts from one source', async () => {
  const spec = fixture('v3/Lesson.project')
  const { work } = await compileProject(spec)
  assert.equal(work.length, 6)
  assert.equal(work[1].recipe.layers[2].x, 0.5)
  assert.equal(work[0].recipe.layers[1].id, 'luma-dust')
  assert.equal(work[2].recipe.design.face, 'serif')
  assert.equal(work[5].recipe.design.face, 'mono')
  assert.equal((await compileProject(spec, 'folio-wide')).work.length, 1)
  await assert.rejects(compileProject({ ...spec, variants: [spec.variants[0], spec.variants[0]] }))
  await assert.rejects(compileProject({ ...spec, variants: [{ ...spec.variants[0], name: '../oops' }] }))
})
test('trim retained audio, map source subtitles, select cue layers and emit transparent sidecar', async () => {
  assert.deepEqual(
    keepSegments(
      6,
      [
        [0, 0.75],
        [2, 3],
        [5, 6],
      ],
      0.125,
    ),
    [
      [0.625, 2.125],
      [2.875, 5.125],
    ],
  )
  assert.throws(() => keepSegments(3, [[0, 3]]))
  const { work, take } = await compileProject(fixture('v3/Take.project'))
  const r = work[0].recipe,
    overlay = work[1].recipe
  assert.equal(take.recipe.layers.length, 3)
  assert(take.cut > 1.48 && take.cut < 1.78)
  assert.equal(work[0].cues, 3)
  assert.equal(r.tracks.length, 4)
  assert(!overlay.tracks && !overlay.layers.some((l) => l.id === 'footage'))
  assert.equal(r.layers.at(-1).start, retime(5.145, take.recipe.layers))
  assert.equal(r.layers.at(-4).id, 'luma-dust')
  const subs = captions(toSrt(r.layers.slice(-3)))
  assert(Math.abs(subs.layers[1].start - r.layers.at(-2).start) < 0.001)
  const audio = signal('examples/v3/Take.mp4', 0, 6, 120)
  assert(audio[45] < 0.01 && Math.max(...audio) === 1)
})
test('device capture requires explicit devices, duration and a new output path', () => {
  const args = captureArgs({ device: '1:0', out: 'video.mp4', seconds: 4 })
  assert.equal(args[0], '-n')
  assert(args.includes('avfoundation'))
  assert.throws(() => captureArgs({ out: 'a.mp4', seconds: 1 }))
  assert.throws(() => captureArgs({ device: '0:0', out: 'a.mp4' }))
})
test('3D rigs and local display feeds enforce controls and reject invalid camera moves', () => {
  const studio = entries.filter((e) => e.group === 'studio')
  assert.equal(studio.length, 9)
  assert.equal(studio.filter((e) => e.alpha).length, 6)
  for (const file of ['Launch', 'Camera', 'Display', 'Identity']) validate(fixture('v4/' + file))
  const check = (layer) => validate({ duration: 1, layers: [layer] })
  check({
    id: 'arc-glass',
    rig: {
      dolly: [
        [0, 2],
        [1, 4],
      ],
      iris: 2,
    },
    view: 'set',
  })
  check({ id: 'footage', images: ['local.mp4'], rig: {}, view: 'camera', box: [16, 9] })
  for (const layer of [
    { id: 'lens-stack', rig: { dolly: 0 } },
    { id: 'arc-glass', rig: { fov: 176 } },
    {
      id: 'studio-key',
      rig: {
        focus: [
          [1, 0],
          [0, 2],
        ],
      },
    },
    { id: 'lens-stack', rig: { fakeControl: 1 } },
    { id: 'arc-glass', view: 'set', transparent: true },
    { id: 'drape', view: 'set' },
    { id: 'pillar', rig: { spin: 2 } },
    { id: 'filament', finish: 'glass' },
    { id: 'footage', rig: {} },
  ])
    assert.throws(() => check(layer), JSON.stringify(layer))
})
test('one campaign compiles three finishes at two aspect ratios without mutating its source', async () => {
  const spec = fixture('v4/Campaign.project'),
    original = structuredClone(spec)
  const { work } = await compileProject(spec)
  assert.equal(work.length, 6)
  assert.deepEqual(
    work.map((w) => w.recipe.layers[0].finish),
    ['chrome', 'chrome', 'ceramic', 'ceramic', 'glass', 'glass'],
  )
  assert.deepEqual(
    work.map((w) => w.recipe.width),
    [1920, 1080, 1920, 1080, 1920, 1080],
  )
  assert.deepEqual(spec, original)
  spec.variants[0].look = 'unknown'
  await assert.rejects(compileProject(spec), /No layer override/)
})
test('custom machined marks only accept SVG path data', () => {
  const layer = { id: 'alloy-mark', svgPath: 'M0 0L50 10 L10 50Z', finish: 'chrome' }
  const recipe = (l) => validate({ duration: 1, layers: [l] })
  recipe(layer)
  assert.throws(() => recipe({ ...layer, id: 'arc-glass' }))
  assert.throws(() => recipe({ ...layer, svgPath: '<svg><path/></svg>' }))
  assert.throws(() => recipe({ ...layer, svgPath: 'M0 0 L10 10' }))
})
