import { glide, lightSans, lightWeight, tracking } from './TypeStyle.js'
import { useId, type ReactNode } from 'react'
import { out, sat, smooth, spring, range, hash, mix } from '../motion.js'
import { sans, mono } from '../Layout.js'
import type { Frame } from './types.js'

const pt = (x: number, y: number, r: number, theta: number) => [
  x + r * Math.sin(theta),
  y - r * Math.cos(theta),
]
const fmt = (v: number) => String(+v.toFixed(2))
const tau = 2 * Math.PI
export function Data(f: Frame) {
  const { t, ink, color, id, text, detail, data, w } = f
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const light = lightSans(data),
    phase = (t * (data.design?.motion ?? 1)) / f.duration
  const progress = light ? glide(phase) : out(t, 0, 1.9)
  // Explicit amount=0 requests discrete counters on bar and ratio charts.
  const countLabel = (v: number) => (light && data.amount === 0 ? String(Math.round(v)) : fmt(v))
  const phaseTrace = (p: number) => 1 - (1 - sat(p)) ** 1.65
  const heading = light && ['Completion', 'Storage', 'Share', 'Watch time'].includes(text) ? '' : text
  const unit =
    light && ((id === 'trace' && detail === 'h') || (id === 'ratio' && detail === 'GB')) ? '' : detail
  const shade = (i: number, n: number) =>
    i === 0 ? color : `color-mix(in srgb, ${color} ${Math.round(65 * (1 - i / n))}%, ${ink})`
  const frame = (children: ReactNode) => (
    <svg
      viewBox="0 0 1400 800"
      width={Math.min(w * 0.93, 1400)}
      style={{ display: 'block', overflow: 'visible', fontFamily: sans }}
      fill={ink}
    >
      <defs>
        <linearGradient id={uid} x2="0" y2="1">
          <stop stopColor={color} stopOpacity={light ? 0.19 : 0.48} />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
        <filter id={uid + 'b'} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <pattern
          id={uid + 's'}
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(32)"
        >
          <path stroke={ink} strokeWidth="4" d="M0 0v10" />
        </pattern>
      </defs>
      <g
        opacity={light ? 1 : out(t, 0, 0.32)}
        transform={light ? undefined : `translate(0,${35 * (1 - out(t, 0, 0.65))})`}
      >
        {children}
      </g>
    </svg>
  )
  const glow = 'url(#' + uid + 'b)'
  const title = (
    x: number,
    y: number,
    s: string,
    size = 40,
    anchor: 'start' | 'middle' | 'end' = 'start',
    c = ink,
    face = sans,
  ) => (
    <text
      x={x}
      y={y}
      fill={c}
      fontFamily={light ? sans : face}
      fontWeight={light ? lightWeight(data) : 510}
      fontSize={size}
      textAnchor={anchor}
      letterSpacing={
        light ? size * tracking(data, size < 56 ? -0.015 : -0.045) : face === mono ? 0 : -size * 0.04
      }
    >
      {s}
    </text>
  )
  const coords = (arr: number[][]) => arr.map((a) => a.join(',')).join(' ')
  if (id === 'trace') {
    const a = data.values ?? [16, 28, 25, 42, 58, 35, 41, 38, 80, 64, 69, 49, 55, 86, 91, 117, 105, 152]
    const min = Math.min(...a, 0),
      max = Math.max(...a, min + 1)
    const xy = a.map((v, i) => [105 + (1160 * i) / (a.length - 1), 660 - (405 * (v - min)) / (max - min)])
    const d = xy.reduce((s, [x, y], i) => {
      if (!i) return 'M' + x + ' ' + y
      const [u, v] = xy[i - 1],
        m = (u + x) / 2
      return s + ' C' + m + ' ' + v + ' ' + m + ' ' + y + ' ' + x + ' ' + y
    }, '')
    const z = (a.length - 1) * (light ? phaseTrace(phase) : smooth(t, 0, 1.95)),
      j = Math.min(a.length - 2, Math.floor(z)),
      k = z - j,
      p = smooth(k)
    const [x, y] = [mix(xy[j][0], xy[j + 1][0], k * (1.5 - 1.5 * k + k * k)), mix(xy[j][1], xy[j + 1][1], p)]
    return frame(
      <>
        {title(105, 91, heading, light ? 45 : 33)}
        {title(98, 201, fmt(mix(a[j], a[j + 1], p)) + ' ' + unit, 99)}
        {!light &&
          range(5).map((i) => (
            <g key={i}>
              <path
                d={'M105 ' + (660 - 101.25 * i) + 'h1160'}
                fill="none"
                stroke={ink}
                opacity=".24"
                strokeDasharray="3 8"
              />
              {title(1345, 669 - 101.25 * i, fmt(mix(min, max, i / 4)), 21, 'end', ink, mono)}
            </g>
          ))}
        <clipPath id={uid + 'c'}>
          <rect width={x} height={750} />
        </clipPath>
        <g clipPath={`url(#${uid}c)`}>
          <path d={d + ' V660 H105 Z'} fill={'url(#' + uid + ')'} />
          <path d={d} stroke={color} strokeWidth="4.5" fill="none" />
        </g>
        {!light && (
          <path d={'M' + x + ' ' + y + ' V660'} stroke={color} strokeWidth="2" strokeDasharray="6 6" />
        )}
        <circle cx={x} cy={y} r={light ? 22 : 21 + 6 * Math.sin(t * 5)} fill={color} opacity=".22" />
        <circle cx={x} cy={y} r="10" fill={light ? color : '#111'} stroke={color} strokeWidth="5" />
        {(data.items ?? (light ? [] : ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'])).map((s, i, b) => (
          <g key={i}>
            {title(
              106 + (1160 * i) / Math.max(1, b.length - 1),
              716,
              s,
              light ? 29 : 23,
              'middle',
              ink,
              mono,
            )}
          </g>
        ))}
      </>,
    )
  }
  if (id === 'rank') {
    const a = data.values ?? [93, 72, 65, 41, 24],
      items = data.items ?? (light ? [] : ['Studio', 'Mobile', 'Web', 'TV', 'Other']),
      max = Math.max(...a, 0.001),
      step = 575 / a.length
    return frame(
      <>
        {title(66, 111, heading, 70)}
        {!light && <path stroke={ink} opacity=".4" d="M70 156h1260" />}
        {a.map((v, i) => {
          const n = light ? glide((phase - (0.21 * i) / a.length) / 0.79) : out(t, i * 0.1, i * 0.1 + 1.26),
            x = ((850 * v) / max) * n
          return (
            <g
              key={i}
              transform={'translate(70 ' + (170 + (i + 0.5) * step) + ')'}
              opacity={light ? smooth(n, 0, 0.09) : out(t, i * 0.1, 0.39 + i * 0.1)}
            >
              {title(
                0,
                11,
                items[i] ?? String(i + 1),
                Math.min(
                  36,
                  step * 0.48,
                  light ? 213 / Math.max(1, (items[i] ?? '').length * 0.83) : Infinity,
                ),
              )}
              <rect
                x={235}
                y={-step * (light ? 0.129 : 0.26)}
                width="850"
                height={step * (light ? 0.258 : 0.52)}
                fill={ink}
                opacity=".07"
              />
              <rect
                x={235}
                y={-step * (light ? 0.129 : 0.26)}
                width={x}
                height={step * (light ? 0.258 : 0.52)}
                fill={i === 0 ? color : light ? ink : 'url(#' + uid + 's)'}
                opacity={light ? (i ? 0.57 : 1) : 1 - 0.07 * i}
              />
              {title(1260, 12, countLabel(n * v) + unit, light ? 40 : 35, 'end', i === 0 ? color : ink, mono)}
            </g>
          )
        })}
      </>,
    )
  }
  if (id === 'ratio') {
    const a = data.values ?? [28, 19, 11, 6],
      items = data.items ?? (light ? [] : ['Video', 'Audio', 'Photos', 'Other'])
    const sum = a.reduce((a, b) => a + b, 0) || 1,
      step = Math.min(97, 540 / a.length),
      colors = light
        ? a.map((_, i) => shade(i, a.length))
        : [color, '#78bcf8', '#ffb59b', '#e6ff96', '#fafafa', '#ff7979', '#ffa4d9', '#c4eacf']
    let acc = 0
    return frame(
      <>
        {!light &&
          range(120).map((i) => (
            <path
              key={i}
              transform={`rotate(${i * 3},425,400)`}
              d="M425 46v10"
              stroke={ink}
              opacity=".42"
              strokeWidth="2"
            />
          ))}
        {a.map((v, i) => {
          const arc = (v / sum) * 360,
            start = acc
          acc += arc
          const length = arc * sat((progress * 360 - start) / Math.max(arc, 0.01))
          return (
            <g key={i}>
              <circle
                cx="425"
                cy="400"
                r="279"
                pathLength={360}
                stroke={colors[i]}
                fill="none"
                strokeWidth={light ? 42 : 91}
                transform={'rotate(' + (start - 90) + ' 425 400)'}
                strokeDasharray={Math.max(0, length - Math.min(2, arc * 0.13)) + ' 360'}
              />
              <g
                transform={`translate(855 ${400 + step * (i - (a.length - 1) / 2)})`}
                opacity={
                  light
                    ? smooth(phase, (0.25 * i) / a.length, (0.25 * i) / a.length + 0.33)
                    : out(t, i * 0.1, i * 0.1 + 0.55)
                }
              >
                <circle r="10" fill={colors[i]} />
                {title(40, 11, items[i] ?? String(i + 1), 36)}
                {title(430, 11, fmt(v) + ' ' + unit, 33, 'end', ink, mono)}
              </g>
            </g>
          )
        })}
        {title(425, 369, heading, 37, 'middle')}
        {title(
          425,
          475,
          countLabel(sum * progress),
          light ? Math.min(119, 715 / Math.max(1, countLabel(sum * progress).length)) : 119,
          'middle',
        )}
        {title(425, 531, unit, 28, 'middle', color, mono)}
      </>,
    )
  }
  if (id === 'nodes') {
    const a = data.items ?? ['Depth', 'Motion', 'Texture', 'Light']
    const node = (x: number, y: number, label: string, delay: number, active = false) => (
      <g transform={`translate(${x} ${y}) scale(${spring(t, delay, 0.84)})`}>
        <rect
          x="-124"
          y="-48"
          width="248"
          height="96"
          rx="25"
          fill={active ? color : '#141521'}
          stroke={active ? color : '#454550'}
          strokeWidth="2"
        />
        {title(0, 11, label, 33, 'middle', active ? '#0c1119' : ink)}
      </g>
    )
    return frame(
      <>
        {a.map((s, i) => {
          const y = 400 + (i - (a.length - 1) / 2) * Math.min(166, 708 / a.length)
          return (
            <g key={i}>
              {[0, 1].map((k) => {
                const path = k
                  ? 'M824 ' + y + ' C1028 ' + y + ' 910 400 1086 400'
                  : 'M314 400 C500 400 372 ' + y + ' 576 ' + y
                const travel = (t * 0.75 + 1 - k * 0.4 + hash(i)) % 1
                return (
                  <g
                    key={k}
                    fill="none"
                    strokeLinecap="round"
                    stroke={color}
                    opacity={smooth(t, 0.1 + i * 0.06, 0.68 + i * 0.06)}
                  >
                    <path d={path} opacity=".38" strokeWidth="2" />
                    {[11, 4].map((r) => (
                      <path
                        d={path}
                        strokeWidth={r}
                        filter={r > 4 ? glow : undefined}
                        key={r}
                        pathLength="1"
                        strokeDasharray=".15 1.4"
                        strokeDashoffset={0.15 - 1.15 * travel}
                      />
                    ))}
                  </g>
                )
              })}
              {node(700, y, s, 0.15 + i * 0.06)}
            </g>
          )
        })}
        {node(190, 400, text, 0, true)}
        {node(1210, 400, detail, 0.42, true)}
      </>,
    )
  }
  if (id === 'spectrum') {
    const a = data.values
    return frame(
      <>
        {range(196).map((i) => {
          const v = (i / 196) * tau,
            theta = v + t * 0.26,
            amp =
              a?.[Math.floor((i / 196) * a.length)] ??
              0.5 +
                0.28 * Math.sin(13 * v + t * 3) +
                0.15 * Math.sin(5 * v - t * 4) +
                0.19 * Math.sin(t * 7 + hash(i) * tau)
          const h = 39 + 168 * sat(amp) * (0.8 + 0.2 * Math.cos(4 * v + t * 6))
          return (
            <path
              key={i}
              d={'M0 -187v-' + h * out(t, hash(i) * 0.53, 1.16 + hash(i) * 0.38)}
              transform={`translate(700 400) rotate(${(theta / tau) * 360})`}
              stroke={i % 7 ? color : ink}
              strokeWidth="4.7"
              strokeLinecap="round"
              opacity={0.64 + 0.35 * Math.sin(v * 3 - t * 3)}
            />
          )
        })}
        {title(700, 422, text, 61, 'middle')}
      </>,
    )
  }
  if (id === 'steps') {
    const a = data.items ?? ['选材', '分镜', '动效', '合成', '交付']
    const current = Math.min(1, f.progress * 1.4) * (a.length - 1)
    return frame(
      <>
        <path d="M130 400H1270" stroke={ink} strokeWidth="2" opacity=".3" />
        <path d={'M130 400h' + (1140 * current) / (a.length - 1)} stroke={color} strokeWidth="3" />
        {a.map((s, i) => {
          const active = smooth(current, i - 0.65, i),
            k = Math.exp(-(((current - i) * 2.6) ** 2))
          return (
            <g
              key={i}
              transform={`translate(${130 + (i * 1140) / (a.length - 1)},400)`}
              opacity={out(t, i * 0.08, i * 0.08 + 0.46)}
            >
              <circle r={16 + k * 24} fill={color} opacity={0.17 * k} />
              <circle r="14" stroke={active ? color : ink} strokeWidth="4" fill="#121218" />
              <circle r={8 * active} fill={color} />
              {title(0, -76, '0' + (i + 1), 36 + 28 * k, 'middle', active ? color : ink, mono)}
              {title(0, 115, s, 47, 'middle')}
            </g>
          )
        })}
      </>,
    )
  }
  if (id === 'matrix') {
    const amount = data.amount ?? 76,
      count = Math.round(amount * progress)
    return frame(
      <>
        {range(100).map((i) => (
          <g key={i} transform={`translate(${100 + (i % 10) * 67} ${99 + Math.floor(i / 10) * 67})`}>
            <rect
              x="-27"
              y="-27"
              width="54"
              height="54"
              rx={light ? (data.design?.radius ?? 27) : 14}
              fill={ink}
              opacity=".12"
            />
            <rect
              x="-27"
              y="-27"
              width="54"
              height="54"
              rx={light ? (data.design?.radius ?? 27) : 14}
              fill={color}
              opacity={light ? smooth(amount * progress - i) : sat(count - i)}
              transform={light ? undefined : `scale(${1 + 0.2 * Math.exp(-Math.abs(count - i) * 0.6)})`}
            />
          </g>
        ))}
        {title(846, 319, heading, light ? 50 : 40)}
        {title(834, 497, count + '%', 176)}
      </>,
    )
  }
  if (id === 'scope') {
    const a = data.values ?? [89, 98, 62, 96, 76, 88],
      names = data.items ?? ['Detail', 'Speed', 'Depth', 'Timing', 'Range', 'Scale']
    const ring = (r: number) => a.map((_, i) => pt(700, 400, 280 * r, (tau * i) / a.length))
    const points = ring(1).map(([x, y], i) => {
      const k = (out(t, i * 0.065, 1.3 + i * 0.065) * a[i]) / 100
      return [mix(700, x, k), mix(400, y, k)]
    })
    return frame(
      <>
        {range(5).map((i) => (
          <polygon
            key={i}
            fill="none"
            points={coords(ring(0.2 * (i + 1)))}
            stroke={ink}
            opacity=".29"
            strokeDasharray={i === 4 ? '' : '4 5'}
          />
        ))}
        {ring(1).map(([x, y], i) => {
          const [u, v] = ring(1.26)[i]
          return (
            <g key={i}>
              <path d={`M700 400L${x} ${y}`} stroke={ink} opacity=".22" />
              {title(
                u,
                v + 11,
                names[i] ?? String(i + 1),
                31,
                Math.abs(x - 700) < 1 ? 'middle' : x < 700 ? 'end' : 'start',
              )}
            </g>
          )
        })}
        <polygon points={coords(points)} stroke={color} strokeWidth={4} fill={'url(#' + uid + ')'} />
        {points.map(([x, y], i) => (
          <circle fill={color} key={i} cx={x} cy={y} r="9" />
        ))}
      </>,
    )
  }
  const value = (data.amount ?? 84) * progress
  return frame(
    <>
      {range(101).map((i) => {
        const k = i <= value
        return (
          <g key={i} transform={`translate(700 450) rotate(${-123 + i * 2.46})`}>
            <path
              d={'M0 -380v' + (i % 10 === 0 ? 74 : 41)}
              strokeWidth={i % 10 === 0 ? 7 : 4}
              stroke={k ? color : ink}
              opacity={k ? 1 : 0.3}
            />
            {i % 10 === 0 && (
              <g transform={`translate(0 -264) rotate(${123 - i * 2.46})`}>
                {title(0, 9, String(i), 25, 'middle', k ? color : ink, mono)}
              </g>
            )}
          </g>
        )
      })}
      <g transform={`translate(700 450) rotate(${-123 + value * 2.46})`}>
        <path d="M-10 -387L10 -387L0 -414Z" fill={ink} />
        <path d="M0 -363V-292" stroke={ink} strokeWidth="4" />
      </g>
      {title(700, 511, String(Math.round(value)), 198, 'middle')}
      {title(700, 587, detail, 45, 'middle', color, mono)}
      {title(700, 742, text, 40, 'middle')}
    </>,
  )
}
