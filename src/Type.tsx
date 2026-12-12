import { type CSSProperties } from 'react'
import { accent, glass, mono, row, sans, serif } from './Layout.js'
import { hash, mix, out, range, sat, smooth, spring, ramp } from './motion.js'

export interface TextProps {
  text: string
  t: number
  size?: number
  color?: string
  weight?: number
  style?: CSSProperties
  delay?: number
}
/** A grapheme is animated as a unit, even when composed of several code points. */
export function glyphs(text: string): string[] {
  return typeof Intl.Segmenter === 'function'
    ? [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].map((k) => k.segment)
    : Array.from(text)
}
export function KineticType({
  text,
  t,
  size = 152,
  color = 'white',
  weight = 580,
  mode = 'lift',
  delay = 0.045,
  style,
}: TextProps & { mode?: 'lift' | 'focus' | 'decode' | 'fold' | 'echo' }) {
  const chars = glyphs(text),
    h = 1.28 * size
  const enter = mode === 'focus' ? 0.65 : 0.52
  return (
    <span
      aria-label={text}
      style={{
        display: 'inline-flex',
        height: h,
        fontFamily: sans,
        fontSize: size,
        fontWeight: weight,
        letterSpacing: /[\u3400-\u9fff]/.test(text) ? '-.038em' : '-.065em',
        lineHeight: 1.18,
        whiteSpace: 'pre',
        color,
        perspective: 1100,
        ...style,
      }}
    >
      {chars.map((g, i) => {
        const local = t - i * delay,
          k = 1 - out(local, 0, enter)
        const blur = mode === 'focus' ? k * size * 0.24 : 0
        const decode = mode === 'decode' && local < 0.23 && g !== ' '
        const isLift = mode === 'lift'
        return (
          <span
            key={i}
            style={{
              position: 'relative',
              display: 'inline-block',
              overflow: isLift ? 'hidden' : 'visible',
              paddingInline: '.12em',
              marginInline: '-.12em',
            }}
          >
            <span
              style={{
                display: 'inline-block',
                opacity: smooth(local, 0, 0.18),
                filter: blur > 0.2 ? 'blur(' + blur + 'px)' : undefined,
                transform:
                  mode === 'fold'
                    ? `perspective(600px) rotateX(${k * -104}deg) translateY(${k * size * 0.38}px)`
                    : mode === 'focus'
                      ? `translateY(${k * size * 0.2}px) scale(${1 + 0.2 * k})`
                      : isLift
                        ? `translateY(${k * h}px)`
                        : mode === 'echo'
                          ? `scale(${0.68 + 0.32 * spring(local)})`
                          : 'none',
                transformOrigin: '50% 85%',
              }}
            >
              {mode === 'echo' &&
                [1, 2, 3, 4].map((j) => (
                  <span
                    key={j}
                    style={{
                      position: 'absolute',
                      opacity: (1 - j * 0.18) * (0.2 + 0.7 * k),
                      transform: `translate(${(k + 0.14) * size * j * 0.32}px,${-(k + 0.14) * size * j * 0.42}px)`,
                      color: 'transparent',
                      WebkitTextStroke: '1.4px ' + color,
                    }}
                  >
                    {g}
                  </span>
                ))}
              <span style={{ visibility: decode ? 'hidden' : 'visible' }}>{g}</span>
              {decode && (
                <span
                  style={{
                    position: 'absolute',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    fontFamily: mono,
                    fontWeight: 400,
                    fontSize: '.84em',
                    top: '.11em',
                  }}
                >
                  {'X#{%*&+=?<>/01'[Math.floor(hash(Math.floor(local * 27) + i * 17) * 14)]}
                </span>
              )}
            </span>
          </span>
        )
      })}
    </span>
  )
}
export interface CaptionProps {
  t: number
  words: readonly string[]
  /** Start time of each word, relative to this cue. */
  starts?: readonly number[]
  duration?: number
  color?: string
  size?: number
  ink?: string
  panel?: boolean
}
export function Caption({
  t,
  words,
  starts,
  duration = 3,
  color = accent,
  ink = 'white',
  size = 60,
  panel = true,
}: CaptionProps) {
  const time = (i: number) => starts?.[i] ?? (i * duration) / words.length
  const idx = words.reduce((n, _, i) => (t >= time(i) ? i : n), -1)
  const entry = out(t, 0, 0.36)
  return (
    <div
      style={{
        ...row,
        ...(panel ? glass : {}),
        padding: '.21em .35em .24em',
        gap: '.09em',
        borderRadius: '.48em',
        fontFamily: sans,
        fontWeight: 680,
        fontSize: size,
        color: ink,
        opacity: entry,
        transform: `translateY(${(1 - entry) * 24}px)`,
      }}
    >
      {words.map((word, i) => {
        const a = spring(t, time(i), 0.37)
        const b = i === words.length - 1 ? 0 : out(t, time(i + 1), time(i + 1) + 0.19)
        return (
          <span
            key={i}
            style={{
              position: 'relative',
              lineHeight: 1.45,
              letterSpacing: '-.035em',
              padding: '0 .12em',
              transform: `translateY(${(b - a) * 0.045}em)`,
            }}
          >
            <span
              style={{
                position: 'absolute',
                inset: 0,
                background: color,
                borderRadius: '.23em',
                opacity: sat(a - b),
                transform: `scale(${0.64 + 0.36 * a - 0.2 * b}) rotate(${(1 - a) * -6}deg)`,
              }}
            />
            <span
              style={{
                position: 'relative',
                opacity: i > idx ? 0.55 : 1,
                textShadow: panel ? 'none' : '0 3px 10px #0005',
              }}
            >
              {word}
            </span>
          </span>
        )
      })}
    </div>
  )
}
export function Punch({
  text,
  t,
  size = 132,
  color = accent,
  weight = 800,
  style,
  ink = '#fff',
}: TextProps & { ink?: string }) {
  const k = out(t, 0, 0.32),
    p = spring(t, 0, 0.48)
  return (
    <div
      style={{
        position: 'relative',
        opacity: k,
        color: ink,
        fontFamily: sans,
        fontWeight: weight,
        fontSize: size,
        letterSpacing: '-.055em',
        lineHeight: 1.22,
        padding: '.07em .2em .13em',
        transform: `scale(${0.69 + 0.31 * p}) rotate(${-3 - (1 - p) * 9}deg)`,
        ...style,
      }}
    >
      <span
        style={{
          position: 'absolute',
          inset: 0,
          transform: `skewX(-7deg) scaleX(${k})`,
          transformOrigin: '0 50%',
          background: color,
          borderRadius: '.12em',
          boxShadow: '0 12px 38px #0002',
        }}
      />
      <span style={{ position: 'relative' }}>{text}</span>
      <svg
        style={{
          position: 'absolute',
          top: '-33%',
          right: '-23%',
          height: '72%',
          width: '.98em',
          overflow: 'visible',
        }}
        viewBox="0 0 100 100"
      >
        {[-34, 0, 34].map((angle, i) => (
          <path
            key={i}
            d="M10 90 L70 30"
            transform={'rotate(' + angle + ' 10 90)'}
            pathLength="1"
            stroke={color}
            strokeWidth={10 - i}
            strokeLinecap="round"
            strokeDasharray=".53 2"
            strokeDashoffset={0.55 - out(t, 0.1 + i * 0.035, 0.41 + i * 0.035)}
          />
        ))}
      </svg>
    </div>
  )
}
export interface CounterProps {
  t: number
  value: number
  from?: number
  digits?: number
  decimals?: number
  unit?: string
  size?: number
  duration?: number
  color?: string
  ink?: string
}
export function Counter({
  t,
  value,
  from = 0,
  digits = 1,
  decimals = 0,
  unit = '',
  size = 200,
  duration = 1.5,
  color = accent,
  ink = 'white',
}: CounterProps) {
  const d = Math.max(0, Math.min(5, Math.floor(decimals))),
    pow = 10 ** d
  const start = Math.abs(Math.round(from * pow)),
    end = Math.abs(Math.round(value * pow))
  const cols = Math.max(digits + d, d + 1, String(end).length, String(start).length)
  const pos = out(t, 0, duration)
  const current = mix(start, end, pos)
  const num = (i: number) => Math.floor(current / 10 ** i)
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'baseline',
        fontWeight: 540,
        fontSize: size,
        fontFamily: sans,
        color: ink,
        letterSpacing: '-.075em',
        lineHeight: 1,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {value < 0 ? '−' : ''}
      {range(cols).map((j) => {
        const i = cols - 1 - j
        const s = 10 ** i
        const k = smooth(current - num(i) * s, s - 1, s)
        return (
          <span key={j} style={{ display: 'flex' }}>
            {d > 0 && i === d - 1 && '.'}
            <span
              style={{
                height: '1em',
                overflow: 'hidden',
                maskImage: 'linear-gradient(transparent,black 10%,black 90%,transparent)',
              }}
            >
              <span
                style={{ display: 'flex', flexDirection: 'column', transform: 'translateY(' + -k + 'em)' }}
              >
                <span>{num(i) % 10}</span>
                <span>{(num(i) + 1) % 10}</span>
              </span>
            </span>
          </span>
        )
      })}
      {unit && (
        <em
          style={{
            fontSize: '.43em',
            fontFamily: serif,
            fontWeight: 400,
            marginLeft: '.18em',
            letterSpacing: '-.03em',
            color,
            opacity: ramp(t, 0, 0.3),
          }}
        >
          {unit}
        </em>
      )}
    </div>
  )
}
