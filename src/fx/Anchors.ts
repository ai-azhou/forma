import type { SourceAnchor, Keys, AnchorProjection, Layer } from './types.js'
import { positionAt } from '../Timeline.js'
import { value } from './Rig.js'

/** Inverse of the trim map. At a cut use the incoming frame, never interpolate across discarded time. */
export function sourceTimeAt(t: number, timeMap?: Keys) {
  if (!timeMap?.length) return t
  let low = 0,
    high = timeMap.length
  while (low + 1 < high) {
    const mid = (low + high) >> 1
    if (timeMap[mid][0] <= t + 1e-8) low = mid
    else high = mid
  }
  return timeMap[low][1] + Math.max(0, t - timeMap[low][0])
}

/** One cover transform for both the image and the point on it. The image
 * follows the target where cropping permits, and clamps before revealing margins.
 * Width and height may be in design units or pixels. */
export function projectAnchor(a: SourceAnchor, t: number, w: number, h: number): AnchorProjection {
  const [sw, sh] = a.sourceSize ?? [w, h]
  const ease = a.ease ?? 'continuous'
  const [u, v] = positionAt(t, a.path, undefined, ease)
  const zoom = Math.max(1, value(a.zoom, t, 1, ease))
  const scale = Math.max(w / sw, h / sh) * zoom
  const width = sw * scale,
    height = sh * scale
  const left = Math.min(0, Math.max(w - width, w * 0.5 - width * u))
  const top = Math.min(0, Math.max(h - height, h * 0.5 - height * v))
  return { left, top, width, height, zoom, point: [(left + width * u) / w, (top + height * v) / h] }
}

export function anchorLayer(layer: Layer, framing: AnchorProjection): Layer {
  const [x, y] = framing.point
  if (layer.id === 'footage') return layer
  if (
    ['pursuit', 'cursor-zoom', 'spotlight', 'loupe', 'target', 'crosshair', 'sparks'].includes(layer.id) ||
    layer.id.startsWith('x:')
  )
    return { ...layer, pointer: [[0, x, y]] }
  return { ...layer, x, y }
}
