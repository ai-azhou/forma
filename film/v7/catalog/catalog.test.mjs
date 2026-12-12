import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { base, chapters, items, features, dimensions, clipFor } from './pages.mjs'
import { validate } from '../../../scripts/recipes.mjs'
import { compileProject } from '../../../scripts/project.mjs'
import { inputs } from '../../../scripts/produce.mjs'
function example(id) {
  const dir = base + 'Recipes/'
  const spec = JSON.parse(readFileSync(dir + id + '.json'))
  assert(existsSync(resolve(dir, spec.$schema)), id + ' schema path')
  return spec
}
test('all 189 source IDs and 15 framework examples occupy exactly one six-second chapter slot', () => {
  assert.equal(new Set(items.map((e) => e.description)).size, 204)
  assert.equal(new Set(items.map((e) => e.id)).size, 204)
  assert.equal(chapters.length, 68)
  assert.equal(chapters[63].start, 378)
  assert.equal(chapters.at(-1).end, 408)
  assert.deepEqual(
    chapters.flatMap((c) => c.ids),
    items.map((e) => e.id),
  )
  for (const [i, p] of chapters.entries()) {
    assert.equal(p.page, i + 1)
    assert.equal(p.start, i * 6)
    assert.equal(p.end - p.start, 6)
    assert.equal(p.ids.length, 3)
    assert(p.items.every((e) => e.name && e.description && e.group))
  }
  for (const e of items.slice(0, 189)) assert(existsSync(clipFor(e)), e.id)
})
test('every preview rectangle is 16:9 with chroma-aligned coordinates and no overlaps', () => {
  for (const { w, h, pw, ph, x, y, dx, dy } of Object.values(dimensions)) {
    assert.equal(pw * 9, ph * 16)
    assert([w, h, pw, ph, x, y, dx, dy].every((n) => n % 2 === 0 && n >= 0))
    assert(x + dx * 2 + pw <= w)
    assert(y + dy * 2 + ph <= h)
    assert(dx >= pw || dy >= ph)
  }
})
test('all fifteen framework recipes validate, including their local media', async () => {
  for (const feature of features) {
    const recipe = validate(example(feature.id))
    await inputs(recipe)
    assert.equal(recipe.duration, 3)
    assert.equal(recipe.fps, 24)
  }
})
test('project examples produce real words, alternate looks, reframing and separated passes', async () => {
  const work = async (name) =>
    (await compileProject(example(name + '.project'))).work.map((row) => row.recipe)
  const [words] = await work('word-timing')
  assert.deepEqual(words.layers[0].starts, [0, 0.38, 1.3, 2.02])
  assert.deepEqual(words.layers[0].ends, [0.37, 1.15, 1.99, 3])
  const colors = await work('design')
  assert.equal(new Set(colors.map((c) => c.design.background)).size, 3)
  const [wide, tall] = await work('variants')
  assert(wide.width > wide.height && tall.width < tall.height)
  assert.notEqual(wide.layers.at(-1).x, tall.layers.at(-1).x)
  const [plate, overlay] = await work('alpha')
  assert(!plate.alpha && overlay.alpha)
  assert(plate.layers.every((l) => l.role === 'plate'))
  assert(overlay.layers.every((l) => l.role === 'overlay'))
})
