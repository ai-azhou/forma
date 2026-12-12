import type { CSSProperties, ReactNode } from 'react'
import { smooth, type Point } from './motion.js'

export const sans =
  '"Geist Variable", Geist, "Helvetica Neue", Arial, "MiSans", "PingFang SC", "Microsoft YaHei", sans-serif'
export const mono = '"Geist Mono Variable", "Geist Mono", Menlo, Consolas, monospace'
export const serif = '"Instrument Serif", "Times New Roman", serif'
export const accent = '#ff6132'
export const layer: CSSProperties = { position: 'absolute', inset: 0 }
export const row: CSSProperties = { display: 'flex', alignItems: 'center' }
export const glass: CSSProperties = {
  background: 'linear-gradient(118deg,rgba(47,49,57,.92),rgba(15,16,21,.89) 68%,rgba(31,32,39,.92))',
  color: 'white',
  boxShadow:
    'inset 0 1.4px 1.5px #ffffff73, inset 0 0 0 1.4px #ffffff30,inset 0 -2px 4px #ffffff0e, 0 12px 40px #04061229,0 2px 6px #04061224',
  backdropFilter: 'blur(25px) saturate(130%)',
}
export function Stage({
  width = 1920,
  height = 1080,
  children,
  background = 'transparent',
}: {
  width?: number
  height?: number
  children: ReactNode
  background?: string
}) {
  const scale = Math.min(width, height) / 1080
  return (
    <div style={{ width, height, overflow: 'hidden', position: 'relative', background }}>
      <div
        style={{
          ...layer,
          width: width / scale,
          height: height / scale,
          transformOrigin: '0 0',
          transform: 'scale(' + scale + ')',
          color: '#fafafa',
          fontFamily: sans,
          lineHeight: 1,
          letterSpacing: 'normal',
          isolation: 'isolate',
        }}
      >
        {children}
      </div>
    </div>
  )
}
/** Position inside a Stage. at is normalized, anchor is a fraction of the child box. */
export function Place({
  at = [0.5, 0.5],
  anchor = [0.5, 0.5],
  scale = 1,
  angle = 0,
  style,
  children,
}: {
  at?: Point
  anchor?: Point
  scale?: number
  angle?: number
  style?: CSSProperties
  children: ReactNode
}) {
  return (
    <div
      style={{
        position: 'absolute',
        left: at[0] * 100 + '%',
        top: at[1] * 100 + '%',
        width: 'max-content',
        whiteSpace: 'pre',
        transformOrigin: anchor[0] * 100 + '% ' + anchor[1] * 100 + '%',
        transform: `translate(${-anchor[0] * 100}%,${-anchor[1] * 100}%) rotate(${angle}deg) scale(${scale})`,
        ...style,
      }}
    >
      {children}
    </div>
  )
}
/** Local time in seconds. Play, scrub and render the same tree. */
export function Cue({
  time,
  start = 0,
  duration = 4,
  fade = 0.25,
  children,
}: {
  time: number
  start?: number
  duration?: number
  fade?: number
  children: (t: number) => ReactNode
}) {
  const t = time - start
  if (t < 0 || t >= duration) return null
  return (
    <div style={{ ...layer, opacity: fade > 0 ? 1 - smooth(t, duration - fade, duration) : 1 }}>
      {children(t)}
    </div>
  )
}

export function Mark({
  size = 80,
  color = 'currentColor',
  progress = 1,
}: {
  size?: number
  color?: string
  progress?: number
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill={color} aria-hidden>
      {[0, 1, 2].map((i) => (
        <g
          key={i}
          transform={`translate(${i * 24 - 24},0) rotate(24 50 50)`}
          opacity={smooth(progress, i * 0.12, 0.66 + i * 0.12)}
        >
          <path
            transform={`translate(0 ${(1 - smooth(progress, i * 0.12, 0.72 + i * 0.12)) * 37})`}
            d="M41 31 Q41 12 60 8 L60 69 Q60 88 41 92 Z"
          />
        </g>
      ))}
    </svg>
  )
}
