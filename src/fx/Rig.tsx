import { useId, type ReactNode, type CSSProperties } from 'react'
import { layer, mono, sans, serif } from '../Layout.js'
import { positionAt } from '../Timeline.js'
import { sample, sampleContinuous, sampleCoast, ease, smooth, out, ramp, sat } from '../motion.js'
import type { Camera, Lighting, Matte, Design, MotionValue } from './types.js'

export const styles: Record<string, Design> = {
  nocturne: {
    accent: '#ff7637',
    ink: '#fffbef',
    background: '#07090e',
    surface: '#16191f',
    face: 'sans',
    radius: 27,
    tracking: -0.052,
    weight: 595,
    motion: 1,
  },
  folio: {
    accent: '#ad3720',
    ink: '#241e16',
    background: '#eee9df',
    surface: '#fffcf3',
    face: 'serif',
    radius: 3,
    tracking: -0.024,
    weight: 450,
    motion: 0.78,
  },
  relay: {
    accent: '#c4ff4e',
    ink: '#eff7ff',
    background: '#101823',
    surface: '#202e3b',
    face: 'mono',
    radius: 8,
    tracking: -0.046,
    weight: 530,
    motion: 1.28,
  },
}
export const face = (d?: Design) =>
  d?.face === 'serif' ? serif + ', "Songti SC",serif' : d?.face === 'mono' ? mono : sans
const curves = { smooth, linear: ramp, out, cinematic: ease }
export function value(n: MotionValue | undefined, t: number, fallback = 0, curve: Camera['ease'] = 'smooth') {
  if (!Array.isArray(n)) return n ?? fallback
  if (curve === 'coast') return sampleCoast(t, n)
  return curve === 'continuous' ? sampleContinuous(t, n) : sample(t, n, curves[curve])
}
export function cameraStyle(
  c: Camera | undefined,
  t: number,
  z: number,
  w: number,
  h: number,
): CSSProperties {
  if (!c && z === 0) return {}
  const { pan, lens = 2050, shake = 0, aperture = 0, ease: curve = 'smooth' } = c ?? {}
  const v = (a?: MotionValue, d = 0) => value(a, t, d, curve)
  const [x, y] = positionAt(
    t,
    pan,
    [0.5, 0.5],
    curve === 'linear' || curve === 'continuous' || curve === 'coast' ? curve : 'smooth',
  )
  const a = shake * (Math.sin(t * 43) + 0.34 * Math.sin(t * 76.2)),
    b = shake * (Math.cos(t * 37) + 0.42 * Math.sin(t * 56))
  const dist = Math.max(60, lens - z)
  const blur = Math.min(55, (aperture * Math.abs(z - v(c?.focus))) / dist)
  return {
    transform: `perspective(${lens}px) translate3d(${a}px,${b}px,${lens - dist}px) rotateZ(${v(c?.roll)}deg) rotateX(${v(c?.pitch)}deg) rotateY(${v(c?.yaw)}deg) scale(${v(c?.zoom, 1)}) translate(${(0.5 - x) * w}px,${(0.5 - y) * h}px)`,
    transformOrigin: '50% 50%',
    filter: blur > 0.06 ? 'blur(' + blur + 'px)' : undefined,
  }
}
export function matteStyle(m: Matte | undefined, t: number): CSSProperties {
  if (!m) return {}
  const a = sat(value(m.open, t, 1)),
    k = (1 - a) * 50
  if (m.shape === 'iris')
    return m.feather
      ? {
          maskImage: `radial-gradient(ellipse farthest-corner,#000 ${Math.max(0, a * 100 - m.feather)}%,transparent ${a * 100}%)`,
        }
      : { clipPath: 'circle(' + a * 71 + '%)' }
  if (m.shape === 'diagonal') return { clipPath: `polygon(0 0,${a * 128}% 0,${a * 128 - 28}% 100%,0 100%)` }
  if (m.shape === 'horizontal') return { clipPath: `inset(0 ${100 * (1 - a)}% 0 0)` }
  if (m.shape === 'vertical') return { clipPath: `inset(0 0 ${100 * (1 - a)}% 0)` }
  if (m.shape === 'letterbox') return { clipPath: `inset(${k}% 0)` }
  return { clipPath: `inset(${k}% round ${m.radius ?? 38}px)` }
}
export function Illuminate({
  light: l,
  t,
  w,
  h,
  children,
}: {
  light?: Lighting
  t: number
  w: number
  h: number
  children: ReactNode
}) {
  const id = 'lit' + useId().replace(/\W/g, '')
  if (!l) return children
  const [x, y] = positionAt(t, l.path, [0.25, 0.16])
  const z = l.height ?? 520,
    shadow = l.shadow ?? 0,
    power = value(l.power, t, 1)
  const color = l.color ?? '#ffffff'
  return (
    <div
      style={{
        ...layer,
        filter: shadow
          ? `drop-shadow(${shadow * (0.5 - x)}px ${shadow * (0.5 - y)}px ${shadow * 0.75}px #0009)`
          : undefined,
      }}
    >
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <defs>
          <filter
            id={id}
            x="0"
            y="0"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
            primitiveUnits="userSpaceOnUse"
          >
            <feDiffuseLighting
              in="SourceAlpha"
              lightingColor={color}
              surfaceScale={5}
              diffuseConstant={power}
              result="lamps"
            >
              <fePointLight x={x * w} y={y * h} z={z} />
            </feDiffuseLighting>
            <feComposite
              in="SourceGraphic"
              in2="lamps"
              operator="arithmetic"
              k1={1}
              k2={l.ambient ?? 0.44}
              result="diffuse"
            />
            <feSpecularLighting
              in="SourceAlpha"
              lightingColor={color}
              surfaceScale={9}
              specularConstant={l.gloss ?? 0.18}
              specularExponent={32}
              result="highlight"
            >
              <fePointLight x={x * w} y={y * h} z={z} />
            </feSpecularLighting>
            <feComposite in="diffuse" in2="highlight" operator="arithmetic" k2="1" k3="1" result="lit" />
            <feComposite in="lit" in2="SourceAlpha" operator="in" />
          </filter>
        </defs>
      </svg>
      <div style={{ ...layer, filter: `url(#${id})` }}>{children}</div>
    </div>
  )
}
