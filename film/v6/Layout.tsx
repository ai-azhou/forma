import { type CSSProperties as CSS, type ReactNode } from 'react'
import { layer, sans, Mark } from '../../src/Layout'
import { coast, sat, range, hash, smooth } from '../../src/motion'
import { Effect, type Layer } from '../../src/fx/Sequence'
import type { Rig3D } from '../../src/fx/types'
export { type CSS, layer, sans, Mark, coast, sat, range, hash, smooth }
export const paper = '#f5f5f2',
  white = '#fafafa',
  ink = '#101013',
  blue = '#183df4',
  orange = '#ff5027',
  mist = '#c3c9d8'
export const abs = (left: number, top: number): CSS => ({ position: 'absolute', left, top })
export const mid = (x = 960, y = 540): CSS => ({ ...abs(x, y), transform: 'translate(-50%,-50%)' })
export const font = (size: number, weight = 375, spacing = -0.065): CSS => ({
  fontFamily: sans,
  fontSize: size,
  lineHeight: 1.07,
  letterSpacing: spacing + 'em',
  fontWeight: weight,
  fontKerning: 'normal',
  whiteSpace: 'pre',
})
export const ease = (s: number, d: number = 1) => {
  let x = sat(s / d)
  return (0.95 * (1 - Math.exp(-5.85 * x))) / (1 - Math.exp(-5.85)) + 0.05 * x
}
export const move = (t: number, a: number, b: number, d = 1) => a + (b - a) * ease(t, d)
export const shot = (a: number, b: number, d: number): [number, number][] => [
  [0, a],
  [d * 0.24, a + (b - a) * 0.68],
  [d * 0.61, a + (b - a) * 0.938],
  [d, b],
]
export const img = (url: string, style: CSS = {}) => (
  <img src={url} style={{ ...layer, width: '100%', height: '100%', objectFit: 'cover', ...style }} />
)
export const wash = (background: string, opacity = 1) => <div style={{ ...layer, background, opacity }} />
export function Slide({
  t,
  style,
  children,
  d = 1.2,
  by = 87,
}: {
  t: number
  style?: CSS
  children: ReactNode
  d?: number
  by?: number
}) {
  const k = ease(t, d)
  return (
    <div
      style={{
        ...style,
        translate: '0 ' + by * (1 - k) + 'px',
        filter: k < 0.97 ? 'blur(' + 8 * (1 - k) + 'px)' : undefined,
        opacity: Math.min(1, k * 2.3),
      }}
    >
      {children}
    </div>
  )
}
export function Legend({
  t,
  title,
  series,
  fg = white,
}: {
  t: number
  title: string
  series?: string
  fg?: string
}) {
  return (
    <div style={{ ...layer, color: fg, opacity: 0.94 }}>
      <div
        style={{
          ...abs(90, 976),
          display: 'flex',
          alignItems: 'center',
          gap: 26,
          translate: -47 * (1 - ease(t, 1.9)) + 2 * t + 'px 0',
          ...font(34, 395, -0.028),
        }}
      >
        <Mark size={38} />
        {title}
      </div>
      {series && (
        <div style={{ position: 'absolute', right: 92, top: 981, ...font(30, 365, -0.02) }}>{series}</div>
      )}
    </div>
  )
}
export function Fx({
  id,
  t,
  item = {},
  style,
  w = 1920,
  h = 1080,
  res = 1,
  d = 90,
  rig,
}: {
  id: string
  t: number
  item?: Partial<Layer>
  style?: CSS
  w?: number
  h?: number
  res?: number
  d?: number
  rig?: Rig3D
}) {
  const zoom = Math.min(w, h) / 1080
  const lens = rig
    ? {
        studio: 'soft' as const,
        fps: 50,
        shutter: 144,
        ease: 'coast' as const,
        samples: 4 as const,
        power: 0.97,
        bloom: 0.2,
        grain: 0.012,
        ...rig,
      }
    : undefined
  const opt: Layer = {
    id,
    duration: d,
    ink: white,
    color: '#b0bdff',
    weight: 375,
    ease: 'coast',
    design: { preset: 'light-sans', face: 'sans', weight: 375, tracking: -0.044, radius: 12 },
    rig: lens,
    ...item,
  }
  return (
    <div data-film-fx={id} style={{ ...abs(0, 0), width: w, height: h, ...style }}>
      <div
        style={{
          ...abs(0, 0),
          width: w / zoom,
          height: h / zoom,
          transformOrigin: '0 0',
          transform: 'scale(' + zoom + ')',
        }}
      >
        <Effect
          key={id}
          item={opt}
          t={Math.min(d - 1e-7, Math.max(0, t))}
          width={Math.round(w * res)}
          height={Math.round(h * res)}
        />
      </div>
    </div>
  )
}
export const track = (x: number, y: number): [number, number, number][] => [[0, x, y]]
export const posters = Array.from(
  { length: 18 },
  (_, i) => new URL(`./assets/p${i}.jpg`, import.meta.url).href,
)
export const wordStyle = (u: number, size = 312, weight = 355): CSS => ({
  ...mid(),
  ...font(size, weight, -0.069),
  transform: 'translate(-50%,-50%) scale(' + (1.055 - 0.055 * u) + ')',
})
