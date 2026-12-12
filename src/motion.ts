export const sat = (x: number) => Math.max(0, Math.min(1, x))
export const ramp = (x: number, a = 0, b = 1) => sat((x - a) / (b - a))
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const smooth = (x: number, a = 0, b = 1) => {
  const u = ramp(x, a, b)
  return u * u * (3 - 2 * u)
}
export const ease = (x: number, a = 0, b = 1) => {
  const u = ramp(x, a, b)
  return u < 0.5 ? 8 * u ** 4 : 1 - 8 * (1 - u) ** 4
}
export const out = (x: number, a = 0, b = 1) => 1 - (1 - ramp(x, a, b)) ** 4
export const spring = (x: number, delay = 0, duration = 0.65) => {
  const u = Math.max(0, (x - delay) / duration)
  return 1 - Math.exp(-7.2 * u) * (Math.cos(10 * u) + 0.72 * Math.sin(10 * u))
}
export function sample(t: number, keys: readonly (readonly [number, number])[], curve = smooth) {
  if (t <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i++) {
    const [s, a] = keys[i - 1],
      [e, b] = keys[i]
    if (t <= e) return mix(a, b, curve(t, s, e))
  }
  return keys[keys.length - 1][1]
}
export const range = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i)
export const hash = (i: number) => {
  const n = Math.sin(i * 384.93 + 123.34) * 29381.37
  return n - Math.floor(n)
}
export type Point = readonly [number, number]
export const rgb = (color: string) => {
  const s = color.replace('#', '')
  const hex = s.length === 3 ? [...s].map((k) => k + k).join('') : s
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
}

type Knots = readonly (readonly [number, number])[]
// Shape-preserving cubic Hermite. Each interior knot has one velocity shared
// by its two adjacent segments, including on an unevenly spaced time axis.
function tangent(keys: Knots, i: number, coast: boolean) {
  if (i === 0 || i === keys.length - 1) {
    if (!coast || keys.length < 2) return 0
    const j = i === 0 ? 1 : i - 1
    const dt = keys[j][0] - keys[i][0]
    return dt === 0 ? 0 : ((keys[j][1] - keys[i][1]) / dt) * (i === 0 ? 2.84 : 0.055)
  }
  const [t0, a] = keys[i - 1],
    [t1, b] = keys[i],
    [t2, c] = keys[i + 1]
  const h0 = t1 - t0,
    h1 = t2 - t1
  const v0 = (b - a) / h0,
    v1 = (c - b) / h1
  if (h0 <= 0 || h1 <= 0 || v0 * v1 <= 0) return 0
  const w0 = 2 * h1 + h0,
    w1 = 2 * h0 + h1
  return (w0 + w1) / (w0 / v0 + w1 / v1)
}

function through(t: number, keys: Knots, coast: boolean) {
  if (!keys.length) throw new RangeError('A motion track needs at least one key')
  if (t <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i++) {
    const [s, a] = keys[i - 1],
      [e, b] = keys[i]
    if (t > e) continue
    if (t === e) return b
    const dt = e - s,
      u = (t - s) / dt
    const v = (1 - u) * tangent(keys, i - 1, coast) - u * tangent(keys, i, coast)
    return mix(a, b, smooth(u)) + dt * u * (1 - u) * v
  }
  return keys[keys.length - 1][1]
}

/** Pass through interior keys at speed, with rest at both boundaries. */
export const sampleContinuous = (t: number, keys: Knots) => through(t, keys, false)

/** Enter in motion, cross the last key with a small residual velocity.
 * Holds and reversals stay stationary. The track clamps outside its keys.
 * Place the last key at or beyond the cut to keep moving into the edit. */
export const sampleCoast = (t: number, keys: Knots) => through(t, keys, true)
export function coast(t: number, a = 0, b = 1) {
  const u = ramp(t, a, b)
  return smooth(u) + u * (1 - u) * ((1 - u) * 2.84 - u * 0.055)
}
