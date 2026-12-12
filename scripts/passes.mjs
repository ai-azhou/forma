import { entries, validate } from './recipes.mjs'
const alpha = new Set(entries.filter((e) => e.alpha).map((e) => e.id))

function roleOf(layer) {
  if (layer.role) return layer.role
  if (layer.id === 'stack') return layer.layers.every((l) => roleOf(l) === 'overlay') ? 'overlay' : 'plate'
  return alpha.has(layer.id) || ['label', 'mark'].includes(layer.id) || layer.transparent
    ? 'overlay'
    : 'plate'
}

// Enforce a single compositing boundary. With explicit passes the composite
// always draws plates first and transparent graphics last, in author order.
export function splitPasses(recipe, outputs, cues) {
  if (!outputs) return [{ recipe: validate(recipe), cues }]
  if (recipe.alpha) throw Error('Choose either alpha or outputs on this variant')
  const plate = [],
    overlay = []
  for (const layer of recipe.layers) {
    const role = roleOf(layer)
    const check = (children) => {
      for (const child of children ?? []) {
        if (child.role && child.role !== role)
          throw Error('Separate track roles at top level, outside ' + layer.id)
        check(child.layers)
      }
    }
    check(layer.layers)
    if (role === 'overlay' && layer.blend && layer.blend !== 'normal')
      throw Error('Overlay tracks need normal blend mode')
    ;(role === 'plate' ? plate : overlay).push({ ...layer, role })
  }
  const { tracks, audio, audioStart, background, ...visual } = recipe
  const alphaPass = { ...visual, alpha: true, layers: overlay }
  if (overlay.length) validate(alphaPass)
  return outputs.map((pass) => {
    const layers = pass === 'clean' ? plate : pass === 'overlay' ? overlay : plate.concat(overlay)
    if (!layers.length) throw Error('Empty ' + pass + ' pass. Check layer roles.')
    const result = pass === 'overlay' ? alphaPass : { ...recipe, alpha: false, layers }
    return { pass, recipe: validate(result), cues: pass === 'clean' ? 0 : cues }
  })
}
