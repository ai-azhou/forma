import { type CSSProperties } from 'react'
import { glyphs } from '../Type.js'
import { row, layer, sans } from '../Layout.js'
import { sat, smooth } from '../motion.js'
import { glide, lightWeight, tracking, typeset } from './TypeStyle.js'
import type { Frame } from './types.js'

const effects = new Set([
  'pressure',
  'outline',
  'hinge',
  'flipboard',
  'iridium',
  'mirror-type',
  'arc-type',
  'focus-words',
])
export const hasDisplayType = (id: string) => effects.has(id)

/** Static underlying advances keep variable font and moving face changes from reflowing the word. */
export function DisplayType({ frame: f, px, uid }: { frame: Frame; px: number; uid: string }) {
  const { id, data, text, ink, color, w, duration, pointer } = f
  const t = f.t * (data.design?.motion ?? 1)
  const phase = Math.max(0, t / Math.max(0.01, duration))
  const p = data.pointer ? sat(pointer[0] + 0.5) : 0.5 - 0.5 * Math.cos(t * 1.39)
  const chars = glyphs(text)
  const main: CSSProperties = {
    ...typeset(data),
    color: ink,
    fontSize: px,
    lineHeight: 1.19,
    position: 'relative',
    whiteSpace: 'pre',
  }
  const weight = lightWeight(data)
  if (id === 'outline') {
    const amount = glide(phase / 0.81)
    const span = px * 5.8
    return (
      <svg width={w} height={px * 1.6} style={{ display: 'block', overflow: 'visible' }}>
        <text
          x="50%"
          y="71%"
          textAnchor="middle"
          fontFamily={sans}
          fontWeight={weight}
          fontSize={px}
          letterSpacing={tracking(data) * px}
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={Math.max(1, px * 0.0063)}
          strokeDasharray={span}
          strokeDashoffset={span * (1 - amount)}
          strokeOpacity={1 - 0.95 * smooth(phase, 0.4, 0.94)}
          fill={ink}
          fillOpacity={smooth(phase, 0.32, 0.86)}
        >
          {text}
        </text>
      </svg>
    )
  }
  if (id === 'arc-type') {
    // A single line pinned at its optical centre. The baseline itself travels.
    const amp = 0.095 * w,
      period = w * 1.38
    const curve = Array.from({ length: 137 }, (_, i) => {
      const x = w * (i / 68 - 0.5)
      const y = 360 + amp * Math.sin(((x - w * 0.5) / period) * 2 * Math.PI - t * 1.51)
      return (i ? 'L' : 'M') + x + ' ' + y
    }).join(' ')
    return (
      <svg width={w} height={640} style={{ display: 'block', overflow: 'visible' }}>
        <defs>
          <path id={uid} d={curve} />
        </defs>
        <text
          fill={ink}
          fontFamily={sans}
          fontWeight={weight}
          fontSize={px}
          letterSpacing={tracking(data) * px}
          textAnchor="middle"
        >
          <textPath href={'#' + uid} startOffset="50%">
            {text}
          </textPath>
        </text>
      </svg>
    )
  }
  if (id === 'mirror-type' || id === 'iridium') {
    const metal = id === 'iridium'
    const at = data.pointer ? p : 0.5 - 0.5 * Math.cos(t * 1.62 + 0.53)
    const gradient = metal
      ? 'linear-gradient(117deg,' +
        ink +
        ' 2%,#8792a3 18%,#e9eff8 30%,#fff 34%,#758090 41%,#384256 45%,' +
        color +
        ' 49%,#d2dbe6 55%,#fff 64%,#acb6c0 70%,#5f6979 78%,' +
        ink +
        ' 96%)'
      : 'linear-gradient(110deg,' +
        ink +
        ' 8%,' +
        color +
        ' 33%,' +
        ink +
        ' 51%,' +
        color +
        ' 73%,' +
        ink +
        ' 95%)'
    return (
      <div
        style={{
          ...main,
          backgroundImage: gradient,
          backgroundSize: '255% 100%',
          backgroundPosition: 8 + at * 84 + '% 50%',
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          color: 'transparent',
          WebkitTextStroke: metal ? '.002em #ecf3ff59' : 'none',
          filter: metal ? 'drop-shadow(0 .006em .005em #18243b60)' : 'none',
        }}
      >
        {text}
      </div>
    )
  }
  if (id === 'focus-words') {
    const spaced = /\s/u.test(text)
    const words = spaced ? text.trim().split(/\s+/u) : chars
    const stops = words.map((_, i) => data.starts?.[i] ?? (duration * i) / words.length)
    return (
      <div style={{ ...main, ...row, gap: spaced ? '.215em' : 0 }}>
        {words.map((word, i) => {
          const start = stops[i],
            end = stops[i + 1] ?? duration
          const k =
            (i === 0 ? 1 : smooth(t, start - 0.17, start + 0.14)) *
            (i === words.length - 1 ? 1 : 1 - smooth(t, end - 0.17, end + 0.14))
          return (
            <span
              key={i}
              style={{
                opacity: 0.33 + 0.67 * k,
                filter: 'blur(' + 0.042 * px * (1 - k) + 'px)',
                transform: 'translateY(' + (1 - k) * 0.032 + 'em)',
                color: 'color-mix(in srgb, ' + ink + ' ' + 100 * k + '%, ' + color + ')',
              }}
            >
              {word}
            </span>
          )
        })}
      </div>
    )
  }
  if (id === 'flipboard') {
    const from = glyphs(data.detail ?? '')
    const card = data.design?.surface
    const letters = chars.length || 1
    const size = data.size ?? Math.min(216, (0.83 * w) / letters)
    return (
      <div style={{ ...main, ...row, gap: card ? '.045em' : '0', fontSize: size, perspective: 1500 }}>
        {chars.map((ch, i) => {
          const start = (0.34 * i) / letters
          const k = glide((phase - start) / 0.56)
          const prev = from[i] ?? ch
          const tile: CSSProperties = {
            ...layer,
            display: 'grid',
            placeItems: 'center',
            backfaceVisibility: 'hidden',
          }
          return (
            <div
              key={i}
              style={{
                position: 'relative',
                height: '1.24em',
                minWidth: card ? '.85em' : '.15em',
                borderRadius: data.design?.radius ?? 0,
                background: card,
                overflow: 'hidden',
              }}
            >
              <span style={{ visibility: 'hidden', paddingInline: card ? '.094em' : '.015em' }}>{ch}</span>
              <span
                style={{
                  ...tile,
                  opacity: (from.length ? 1 : 0.24) * (1 - smooth(k, 0.32, 0.53)),
                  transform: 'translateY(' + -52 * k + '%) rotateX(' + k * 94 + 'deg)',
                  transformOrigin: '50% 100%',
                }}
              >
                {prev}
              </span>
              <span
                style={{
                  ...tile,
                  opacity: smooth(k, 0.23, 0.62),
                  transform: 'translateY(' + (1 - k) * 47 + '%) rotateX(' + -94 * (1 - k) + 'deg)',
                  transformOrigin: '50% 0%',
                }}
              >
                {ch}
              </span>
            </div>
          )
        })}
      </div>
    )
  }
  return (
    <div style={{ ...main, ...row, perspective: 1600 }}>
      {chars.map((ch, i) => {
        const q = (i + 0.5) / chars.length
        const power = Math.exp(-(((q - p) / 0.2) ** 2))
        const v = glide((phase - (0.32 * i) / chars.length) / 0.61)
        const style: CSSProperties =
          id === 'pressure'
            ? {
                position: 'absolute',
                left: '50%',
                top: 0,
                transform: 'translateX(-50%) scaleY(' + (1 + 0.054 * power) + ')',
                fontWeight: Math.min(485, Math.max(330, weight - 42) + 146 * power),
                color: 'color-mix(in srgb, ' + color + ' ' + power * 100 + '%, ' + ink + ')',
              }
            : {
                display: 'inline-block',
                opacity: smooth(v, 0, 0.66),
                transformOrigin: '50% 90%',
                transform:
                  'perspective(6em) translateY(' +
                  (1 - v) * 0.4 +
                  'em) rotateX(' +
                  (1 - v) * -79 +
                  'deg) rotateY(' +
                  (1 - v) * -13 +
                  'deg)',
                filter: 'blur(' + (1 - v) * px * 0.031 + 'px)',
              }
        return (
          <span key={i} style={{ position: 'relative' }}>
            {id === 'pressure' && <span style={{ visibility: 'hidden' }}>{ch}</span>}
            <span style={style}>{ch}</span>
          </span>
        )
      })}
    </div>
  )
}
