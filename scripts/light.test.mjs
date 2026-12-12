import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Sequence } from '../lib/index.js'
import { validate } from './recipes.mjs'

const preset = { preset: 'light-sans', face: 'sans', weight: 375 }
const frames = ['a.jpg', 'b.jpg', 'c.jpg']
function draw(layer, t = 1.21, design = preset, width = 1920, height = 1080) {
  const recipe = validate({ duration: 3, ...(design ? { design } : {}), layers: [layer] })
  const markup = renderToStaticMarkup(createElement(Sequence, { recipe, t, width, height }))
  assert.doesNotMatch(markup, /NaN|Infinity|undefined/, layer.id)
  return markup
}
const copy = (html) => html.replace(/<[^>]*>/g, '')

test('the light preset is explicit, independent of weight, inherited and overridable', () => {
  const target = { id: 'inflect', text: 'Focus' }
  for (const style of [
    null,
    { face: 'sans' },
    { weight: 375 },
    { face: 'serif', weight: 375 },
    { face: 'sans', weight: 375 },
  ]) {
    assert.match(copy(draw(target, 1, style)), /EMPHASIS/)
  }
  assert.equal(copy(draw(target)), 'Focus')
  assert.equal(copy(draw({ ...target, design: { tracking: -0.02 } })), 'Focus')
  assert.equal(copy(draw({ ...target, design: preset }, 1, null)), 'Focus')
  assert.match(copy(draw({ ...target, design: { preset: 'default' } })), /EMPHASIS/)
  assert.match(draw({ ...target, design: { weight: 406 } }), /font-weight:406/)
  assert.match(draw({ ...target, weight: 780 }), /font-weight:485/)
  assert.match(draw({ ...target, weight: 230 }), /font-weight:330/)
})

test('presentation labels are optional, and custom copy remains visible', () => {
  const cases = [
    [{ id: 'inflect', text: 'Motion', detail: 'Move' }, /EMPHASIS/, 'MotionMove'],
    [{ id: 'rocker', text: 'Soft', detail: 'Hard' }, /DAY|NIGHT/, 'SoftHard'],
    [{ id: 'workstation', text: 'Layer', images: frames }, /Workspace/, 'Layer'],
    [{ id: 'proof-sheet', text: 'Print', images: frames }, /FRAME STUDIES/, 'Print'],
    [{ id: 'compare', text: 'Film', detail: 'Log', images: frames }, /原图|处理后/, 'FilmLog'],
    [{ id: 'pass', text: 'Aisle', detail: 'Studio', images: frames }, /Forma|CREATOR|F–01/, 'AisleStudio'],
    [
      { id: 'foil', text: 'Silver', detail: 'Studio', images: frames },
      /Spectral|LIMITED SERIES|F–01/,
      'SilverStudio',
    ],
  ]
  for (const [layer, automatic, chosen] of cases) {
    const bare = { id: layer.id, ...(layer.images ? { images: frames } : {}) }
    assert.match(copy(draw(bare, 1, null)), automatic, layer.id)
    assert.doesNotMatch(copy(draw(bare)), automatic, layer.id)
    assert(copy(draw(layer)).includes(chosen), layer.id)
  }
})

test('nested typography inherits the design but neither parent strings nor slot labels', () => {
  const base = {
    id: 'planes',
    ease: 'coast',
    layers: [
      { id: 'inflect', slot: 0, text: 'Stage' },
      { id: 'equation', slot: 1, items: ['x + y', 'z'] },
      { id: 'token-stream', slot: 2, items: ['form', 'light'] },
    ],
  }
  assert.equal(copy(draw(base)), 'Stagex + yzformlight')
  assert.equal(copy(draw({ ...base, items: ['A', 'B', 'C'] })), 'StageAx + yzBformlightC')
  assert.match(copy(draw(base, 1, null)), /Background/)
  assert.doesNotMatch(copy(draw({ id: 'token-stream', items: ['a', 'b'] })), /INPUT|T01/)
  assert.equal(copy(draw({ id: 'token-stream', items: ['a', 'b'], values: [18, 23] })), 'a18b23')
})

test('coast reveals the first frame without flattening the motion or child clocks', () => {
  for (const id of ['triptych', 'portal', 'handset', 'workstation', 'duet', 'accordion']) {
    const layer = {
      id,
      images: frames,
      ...(id === 'duet'
        ? {
            zoom: [
              [0, 1],
              [2, 1.12],
            ],
          }
        : {}),
    }
    const first = draw({ ...layer, ease: 'coast' }, 0)
    assert.notEqual(first, draw(layer, 0), id)
    assert.notEqual(first, draw({ ...layer, ease: 'coast' }, 1.1), id)
  }
  const split = {
    id: 'triptych',
    ease: 'coast',
    box: [340, 210],
    layers: [
      { id: 'label', text: 'A', slot: 0 },
      { id: 'label', text: 'B', slot: 1, start: 0.5 },
      { id: 'label', text: 'C', slot: 2 },
    ],
  }
  assert.equal(copy(draw(split, 0)), 'AC')
  assert.equal(copy(draw(split, 0.6)), 'ABC')
  assert.match(draw(split), /width:340px;height:210px/)
})

test('title scenes seek deterministically, support both aspect ratios and stay light', () => {
  for (const id of [
    'pressure',
    'outline',
    'iridium',
    'hinge',
    'flipboard',
    'mirror-type',
    'arc-type',
    'focus-words',
  ]) {
    const layer = { id, text: 'Light Studio', weight: 393, size: 147 }
    for (const [w, h] of [
      [1920, 1080],
      [1080, 1920],
    ]) {
      const render = (t) => draw(layer, t, preset, w, h)
      const m = render(1.53)
      assert.match(m, /Geist Variable/, id)
      assert.doesNotMatch(m, /Instrument Serif|Geist Mono|font-weight[:="]+[5-9]\d\d/, id)
      assert.notEqual(m, render(0.52), id)
      assert.equal(m, render(1.53), id)
    }
  }
  assert.equal(copy(draw({ id: 'arc-type', text: 'Glide' })), 'Glide')
  assert.match(copy(draw({ id: 'flipboard', text: 'B', detail: 'A' })), /A/)
  assert.doesNotThrow(() => draw({ id: 'focus-words', text: 'A B', starts: [0, 1.4] }))
  assert.doesNotThrow(() => draw({ id: 'focus-words', text: '流动', starts: [0, 1.4] }))
  assert.throws(() => draw({ id: 'focus-words', text: 'A B', starts: [0] }))
  const words = (starts) => draw({ id: 'focus-words', text: 'A B', starts }, 1)
  assert.notEqual(words([0, 0.5]), words([0, 1.7]))
  assert.equal(words([0, 0.5]), words([0, 0.6]))
  assert.match(draw({ id: 'flipboard', text: 'A', design: { surface: '#441122' } }), /background:#441122/)
  assert.equal(copy(draw({ id: 'peel', text: 'Fresh' })), 'Fresh')
  assert.match(draw({ id: 'peel', text: 'Fresh' }), /font-weight:375/)
})

test('chart content comes from this layer, with no sample headers, dates or legends', () => {
  for (const id of ['trace', 'rank', 'ratio']) {
    const layer = { id, items: ['East', 'West'], values: [13, 24] }
    const bare = copy(draw(layer))
    assert.doesNotMatch(bare, /MON|TUE|Watch time|Storage|Share|Studio|Video|GB/)
    assert.match(bare, /East.*West/)
    assert.match(copy(draw({ ...layer, text: 'Readings', detail: 'mm' })), /Readings/)
    assert.match(copy(draw({ ...layer, text: 'Readings', detail: 'mm' })), /mm/)
  }
  assert.equal(copy(draw({ id: 'matrix', amount: 78 }, 2.99)), '78%')
  assert.equal(copy(draw({ id: 'haptic', amount: 82 }, 2.99)), '82%')
  assert.equal(copy(draw({ id: 'haptic', text: '24', detail: 'fps' })), '24fps')
})

test('louvers and proof sheets advance their artwork even without an entrance', () => {
  const wipe = { id: 'louvers', ease: 'coast', images: frames.slice(0, 2) }
  assert.match(draw(wipe, 0), /src="a.jpg"/)
  assert.match(draw(wipe, 2.97), /src="b.jpg"/)
  assert.doesNotMatch(draw(wipe, 2.97), /src="a.jpg"/)
  const film = { id: 'proof-sheet', ease: 'coast', images: frames }
  assert.notEqual(draw(film, 0.5), draw(film, 1.2))
  const p = { id: 'portal', box: [432, 396], ease: 'coast', images: frames }
  assert.match(draw(p, 0), /width:432px;height:396px/)
  assert.doesNotMatch(draw(p), /repeating-conic-gradient/)
})

test('discrete charts display whole counts while moving', () => {
  for (const id of ['ratio', 'rank']) {
    const layer = { id, amount: 0, items: ['a', 'b'], values: [127, 62] }
    assert.doesNotMatch(copy(draw(layer, 0.84)), /\d+\.\d+/)
  }
})
