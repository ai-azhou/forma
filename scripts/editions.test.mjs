import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync, existsSync } from 'node:fs'
import { validate, entries } from './recipes.mjs'
import { inputs } from './produce.mjs'
import { recipe, modes } from '../film/v7/cut.mjs'
const read = (p) => JSON.parse(readFileSync(p, 'utf8'))
test('all three launch editions cover 3000 consecutive frames on the same source clock', async () => {
  for (const mode of modes) {
    const r = validate(recipe(mode))
    assert.deepEqual(r, read('examples/v7/Launch-' + mode + '.json'))
    await inputs(r)
    assert.deepEqual([r.width, r.height], mode === 'Wide' ? [3840, 2160] : [2160, 3840])
    assert.deepEqual([r.fps, r.duration], [50, 60])
    let head = 0
    for (const s of r.layers) {
      assert.equal(s.detail, mode.endsWith('EN') ? 'en' : 'zh')
      assert.equal(s.start, s.offset)
      assert.equal(s.start * r.fps, head)
      head += s.duration * r.fps
    }
    assert.equal(head, 3000)
  }
})
test('wide and tall layouts contain each registered component once', () => {
  const ids = entries.map((e) => e.id).sort()
  assert.equal(ids.length, 189)
  assert.equal(entries.filter((e) => e.alpha).length, 127)
  for (const [file, w, h] of [
    ['film/v6/atlas.json', 15, 13],
    ['film/v7/vertical.json', 9, 23],
  ]) {
    const grid = read(file)
    assert.deepEqual([grid.columns, grid.rows, grid.cells.length], [w, h, w * h])
    assert.deepEqual(grid.cells.filter(Boolean).sort(), ids)
  }
})
test('index has a readable poster and clip per component', () => {
  for (const e of entries) {
    assert(existsSync(e.preview), e.preview)
    assert(existsSync(e.poster), e.poster)
  }
})
