import type { ReactNode } from 'react'
import { accent, glass, mono, row, sans, serif, Mark } from './Layout.js'
import { out, range, sat, smooth, spring } from './motion.js'
import { KineticType } from './Type.js'

export function LowerThird({
  t,
  title,
  subtitle,
  color = accent,
  icon,
}: {
  t: number
  title: string
  subtitle?: string
  color?: string
  icon?: ReactNode
}) {
  const k = out(t, 0, 0.62),
    pop = spring(t, 0.04, 0.65)
  return (
    <div
      style={{
        ...row,
        ...glass,
        borderRadius: 36,
        padding: '22px 44px 22px 23px',
        gap: 26,
        opacity: smooth(t, 0, 0.17),
        transform: `translateY(${(1 - pop) * 26}px)`,
        clipPath: `inset(-40px ${(1 - k) * 105 - 5}% -40px -40px round 36px)`,
      }}
    >
      <div
        style={{
          ...row,
          justifyContent: 'center',
          width: 96,
          height: 96,
          borderRadius: 24,
          background: `radial-gradient(ellipse at 16% 0%,#ffffff80,transparent 65%),linear-gradient(145deg,${color},${color}99)`,
          boxShadow: 'inset 0 2px 3px #fff7,0 6px 22px #0003',
          transform: `scale(${pop})`,
        }}
      >
        {icon ?? <Mark size={70} />}
      </div>
      <div>
        <KineticType text={title} size={46} t={t - 0.1} weight={630} delay={0.024} />
        {subtitle && (
          <div
            style={{
              color: '#dfdfe9',
              lineHeight: 1.32,
              fontSize: 25,
              fontWeight: 450,
              opacity: out(t, 0.21, 0.66),
              letterSpacing: '.015em',
            }}
          >
            {subtitle}
          </div>
        )}
      </div>
    </div>
  )
}
export function Chapter({
  t,
  index = '01',
  title,
  subtitle,
  color = accent,
}: {
  t: number
  index?: string
  title: string
  subtitle?: string
  color?: string
}) {
  const line = out(t, 0.08, 0.72)
  return (
    <div style={{ ...row, gap: 38, color: 'white', textShadow: '0 5px 24px #0003' }}>
      <i
        style={{
          fontSize: 143,
          letterSpacing: '-.05em',
          fontFamily: serif,
          opacity: line,
          transform: `translateY(${(line - 1) * 36}px)`,
        }}
      >
        {index}
      </i>
      <span
        style={{ width: 5, height: 139, background: color, transform: `skewX(-14deg) scaleY(${line})` }}
      />
      <div>
        {subtitle && (
          <div style={{ font: '500 23px ' + mono, letterSpacing: '.115em', marginBottom: 6, opacity: line }}>
            {subtitle}
          </div>
        )}
        <KineticType mode="fold" t={t - 0.17} text={title} size={77} weight={620} />
      </div>
    </div>
  )
}
export function Callout({
  t,
  title,
  subtitle,
  color = accent,
  dx = 212,
  dy = -148,
  dark = false,
}: {
  t: number
  title: string
  subtitle?: string
  color?: string
  dx?: number
  dy?: number
  dark?: boolean
}) {
  const l = out(t, 0.11, 0.63),
    enter = out(t, 0.3, 0.7)
  const k = spring(t, 0, 0.48),
    sign = dx < 0 ? -1 : 1
  const ink = dark ? '#101115' : 'white',
    cycle = ((t + 1) % 1.35) / 1.35
  const bend = Math.min(Math.abs(dx) * 0.8, Math.abs(dy))
  return (
    <div
      style={{
        position: 'relative',
        width: 0,
        height: 0,
        color: ink,
        fontFamily: sans,
        filter: dark ? 'none' : 'drop-shadow(0 2px 5px #0005)',
      }}
    >
      <svg width={1} height={1} overflow="visible" style={{ display: 'block' }}>
        <path
          d={`M0 0 L${bend * sign} ${dy} H${dx}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.1}
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset={1 - l}
        />
        <circle r={17 * k} fill={color} stroke="white" strokeWidth={4 * k} />
        <circle r={k * (20 + cycle * 25)} fill="none" strokeWidth={2.5} stroke={color} opacity={1 - cycle} />
        <circle cx={dx} cy={dy} r={4 * enter} fill={ink} />
      </svg>
      <div
        style={{
          position: 'absolute',
          top: dy,
          left: dx + sign * 21,
          opacity: enter,
          textAlign: dx < 0 ? 'right' : 'left',
          lineHeight: 1.3,
          width: 'max-content',
          transform: `translate(${dx < 0 ? -100 : 0}%, -50%) translateX(${sign * (1 - enter) * 17}px)`,
        }}
      >
        <div style={{ fontSize: 43, letterSpacing: '-.035em', fontWeight: 640 }}>{title}</div>
        {subtitle && (
          <div
            style={{ fontSize: 21, fontFamily: mono, letterSpacing: '.055em', opacity: 0.76, marginTop: 8 }}
          >
            {subtitle}
          </div>
        )}
      </div>
    </div>
  )
}
export function FocusBox({
  t,
  width = 465,
  height = 206,
  color = accent,
  label = '',
  radius = 26,
}: {
  t: number
  width?: number
  height?: number
  color?: string
  label?: string
  radius?: number
}) {
  const k = spring(t, 0, 0.6)
  const len = Math.min(60, width * 0.42, height * 0.42)
  const r = Math.min(len, radius)
  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        color,
        transform: `scale(${1 + (1 - k) * 0.39})`,
        opacity: out(t, 0, 0.22),
      }}
    >
      <svg width={width} height={height} overflow="visible">
        {[1, -1].map((x) =>
          [1, -1].map((y) => (
            <path
              key={x + '-' + y}
              transform={`translate(${x === 1 ? 0 : width},${y === 1 ? 0 : height}) scale(${x},${y})`}
              d={`M0 ${len} V${r} Q0 0 ${r} 0 H${len}`}
              fill="none"
              stroke="currentColor"
              strokeWidth={7}
              strokeLinecap="round"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset={1 - sat(k)}
            />
          )),
        )}
      </svg>
      {label && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            marginTop: 17,
            left: '50%',
            transform: 'translateX(-50%)',
            font: '550 24px ' + mono,
            letterSpacing: '.04em',
          }}
        >
          {label}
        </div>
      )}
    </div>
  )
}
export function Marker({
  t,
  width = 340,
  color = accent,
  mode = 'underline',
}: {
  t: number
  width?: number
  color?: string
  mode?: 'underline' | 'circle' | 'arrow'
}) {
  const path =
    mode === 'circle'
      ? 'M330 9 C 271 -53 -30 -1 10 93 C42 173 432 127 409 38 C 397 -9 228 -15 171 4'
      : mode === 'arrow'
        ? 'M4 114 Q72 -58 389 52 M327 5 Q353 31 402 53 Q362 68 319 108'
        : 'M0 24 C98 12 269 -4 418 10 C299 7 207 24 116 40'
  return (
    <svg
      width={width}
      height={width * (mode === 'underline' ? 0.1 : 0.32)}
      viewBox={mode === 'underline' ? '0 0 420 42' : '0 0 420 134'}
      fill="none"
      style={{ overflow: 'visible' }}
    >
      <path
        d={path}
        stroke={color}
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength="1"
        strokeDasharray="1"
        strokeDashoffset={1 - out(t, 0, 0.72)}
      />
    </svg>
  )
}
export function Pointer({
  t = 1,
  press = -1,
  color = accent,
  label = '',
  angle = 0,
}: {
  t?: number
  press?: number
  color?: string
  label?: string
  angle?: number
}) {
  const since = t - press,
    hit = press >= 0 ? out(since, 0, 0.08) * (1 - out(since, 0.08, 0.33)) : 0
  const ripple = out(since, 0, 0.54)
  return (
    <div
      style={{
        width: 0,
        height: 0,
        transform: `rotate(${angle}deg) scale(${out(t, 0, 0.2) * (1 - 0.22 * hit)})`,
      }}
    >
      {press >= 0 && (
        <span
          style={{
            position: 'absolute',
            left: -59,
            top: -59,
            borderRadius: '100%',
            width: 112,
            height: 112,
            border: '3px solid ' + color,
            transform: `scale(${ripple})`,
            opacity: 1 - ripple,
          }}
        />
      )}
      <svg
        width={66}
        height={72}
        viewBox="0 0 68 76"
        style={{ display: 'block', filter: 'drop-shadow(1px 4px 6px #0005)' }}
      >
        <path
          d="M5 9 Q3 2 11 6 L60 36 Q66 41 58 43 L38 46 Q35 47 34 51 L27 69 Q24 76 21 68Z"
          fill={color}
          stroke="white"
          strokeWidth="4.4"
        />
      </svg>
      {label && (
        <div
          style={{
            position: 'absolute',
            left: 48,
            top: 61,
            font: '600 29px ' + sans,
            background: color,
            padding: '13px 25px 16px',
            color: 'white',
            borderRadius: '6px 30px 30px',
            boxShadow: '0 6px 14px #0002',
          }}
        >
          {label}
        </div>
      )}
    </div>
  )
}
/** samples contains a normalized amplitude per bar, or use the deterministic synth pattern. */
export function Waveform({
  t,
  width = 810,
  height = 188,
  bars = 72,
  samples,
  color = accent,
  progress,
  ink = '#fff',
}: {
  t: number
  width?: number
  height?: number
  bars?: number
  samples?: readonly number[]
  color?: string
  progress?: number
  ink?: string
}) {
  const n = samples?.length ?? bars,
    dx = width / n
  return (
    <svg width={width} height={height} style={{ display: 'block', overflow: 'visible' }}>
      {range(n).map((i) => {
        const x = (i + 0.5) / n
        const osc = Math.abs(
          0.48 * Math.sin(i * 0.25 - 6 * t) +
            0.25 * Math.cos(i * 0.07 + 5 * t) +
            0.26 * Math.sin(1.87 * i + 11 * t),
        )
        const wave = samples?.[i] ?? osc * Math.sin(Math.PI * x) ** 0.65
        const h = Math.max(dx * 0.48, sat(wave) * height * out(t, 0.17 * x, 0.6 + 0.17 * x))
        const c = progress === undefined || x <= progress ? color : ink
        return (
          <rect
            key={i}
            x={i * dx + 0.2 * dx}
            y={(height - h) / 2}
            width={dx * 0.6}
            height={h}
            rx={dx * 0.3}
            fill={c}
            opacity={progress !== undefined && x > progress ? 0.42 : 1}
          />
        )
      })}
    </svg>
  )
}
export function SwitchPill({
  labels,
  index,
  width = 448,
  height = 86,
  color = 'white',
}: {
  labels: readonly string[]
  index: number
  width?: number
  height?: number
  color?: string
}) {
  const step = (width - 16) / labels.length
  return (
    <div
      style={{
        ...row,
        ...glass,
        position: 'relative',
        width,
        height,
        borderRadius: height,
        boxSizing: 'border-box',
        padding: 8,
      }}
    >
      <span
        style={{
          width: step,
          position: 'absolute',
          height: height - 16,
          borderRadius: height,
          background: color,
          boxShadow: 'inset 0 3px 6px #fff9,0 2px 11px #0004',
          transform: `translateX(${step * index}px)`,
        }}
      />
      {labels.map((l, i) => (
        <span
          key={i}
          style={{
            position: 'relative',
            width: step,
            fontFamily: sans,
            textAlign: 'center',
            fontSize: 0.36 * height,
            color: Math.abs(i - index) < 0.5 ? '#121216' : '#f1f1f1',
            fontWeight: 570,
            letterSpacing: '-.025em',
          }}
        >
          {l}
        </span>
      ))}
    </div>
  )
}
