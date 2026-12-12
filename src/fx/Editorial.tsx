import { lightSans, typeset, glide } from './TypeStyle.js'
import type { CSSProperties } from 'react'
import { row, mono, layer } from '../Layout.js'
import { hash, range, sat, out, smooth, mix } from '../motion.js'
import { fit } from './Titles.js'
import { face } from './Rig.js'
import { Process } from './Process.js'
import { cine } from './Container.js'
import { land } from './land.js'
import type { Frame } from './types.js'
const map = land
  .map((line, i) =>
    i % 2 === 0 || i < 22
      ? ''
      : [...line]
          .map((k, j) =>
            k === '0' ? '' : `M${((j / line.length) * 1490).toFixed(1)} ${((158 - i) * 4.75).toFixed(2)}h.2`,
          )
          .join(''),
  )
  .join('')
const micro: CSSProperties = { font: '430 27px ' + mono, letterSpacing: '.055em' }
export function Editorial(f: Frame) {
  const {
    w,
    h,
    id,
    progress: q,
    data,
    ink,
    color,
    text,
    detail,
    t,
    pointer: [mx, my],
  } = f
  const design = data.design,
    font = face(design),
    u = t * (design?.motion ?? 1),
    rad = design?.radius ?? 18
  const center: CSSProperties = { position: 'relative', width: 1440, color: ink, fontFamily: font }
  if (id === 'redact') return <Process {...f} data={{ ...data, images: data.images ?? [cine[4]] }} />
  if (id === 'cursor-zoom') {
    const x = 0.5 + mx,
      y = 0.5 - my
    const amount = smooth(q, 0.11, 0.32) * (1 - smooth(q, 0.68, 0.93))
    const k = f.framing ? 1 : 1 + ((data.amount ?? 2.34) - 1) * amount
    const px = mx * w,
      py = -my * h
    const a = 1 - smooth(q, 0.19, 0.38) * 0.74 * (1 - smooth(q, 0.61, 0.88))
    const clampShift = (d: number, s: number) => Math.sign(d) * Math.min(Math.abs(d), s * (k - 1) * 0.5)
    const sx = clampShift(px * (a - k), w),
      sy = clampShift(py * (a - k), h)
    const click = sat((q - 0.329) * 4.6)
    return (
      <div style={{ width: w, height: h, overflow: 'hidden', position: 'relative' }}>
        <img
          alt=""
          src={data.images?.[0] ?? cine[4]}
          style={{
            ...layer,
            objectFit: 'cover',
            ...(f.framing
              ? { left: f.framing.left, top: f.framing.top, width: f.framing.width, height: f.framing.height }
              : { width: w, height: h, transform: `translate(${sx}px,${sy}px) scale(${k})` }),
          }}
        />
        <svg
          width="304"
          height="304"
          viewBox="-152 -152 304 304"
          style={{
            position: 'absolute',
            left: x * w + px * (k - 1) + sx - 152,
            top: y * h + py * (k - 1) + sy - 152,
            filter: 'drop-shadow(0 4px 8px #0008)',
          }}
        >
          <circle
            r={18 + 136 * out(click)}
            fill="none"
            stroke={color}
            strokeWidth={6}
            opacity={Math.sin(click * Math.PI)}
          />
          <path
            d="M0 0L54 39L30 43L19 66Z"
            fill="#fff"
            stroke="#181818"
            strokeWidth={4}
            strokeLinejoin="round"
            transform={'scale(' + (1 - 0.25 * Math.sin(Math.min(click * 4, 1) * Math.PI)) + ')'}
          />
        </svg>
      </div>
    )
  }
  if (id === 'pursuit') {
    const [a, b] = data.box ?? [417, 240],
      k = out(u, 0, 0.59)
    const x = mx * w,
      y = -my * h
    return (
      <div style={{ ...center, height: 800, transform: `translate(${x}px,${y}px)`, opacity: k }}>
        <div
          style={{
            position: 'absolute',
            left: 720 - a / 2,
            top: 400 - b / 2,
            width: a,
            height: b,
            transform: 'scale(' + (1 + 0.29 * (1 - k)) + ')',
          }}
        >
          <div style={{ ...layer, border: '2px solid ' + color + '5f', background: color + '0d' }} />
          <div
            style={{
              position: 'absolute',
              bottom: '106%',
              font: '500 24px ' + mono,
              left: 0,
              color: '#101112',
              background: color,
              padding: '9px 15px',
            }}
          >
            {text}
          </div>
          {range(4).map((i) => (
            <i
              key={i}
              style={{
                position: 'absolute',
                left: i % 2 === 0 ? -1 : a - 34,
                top: i < 2 ? -1 : b - 34,
                width: 28,
                height: 28,
                borderLeft: '6px solid ' + color,
                borderTop: '6px solid ' + color,
                transform: `scale(${i % 2 === 0 ? 1 : -1},${i < 2 ? 1 : -1})`,
              }}
            />
          ))}
          <svg width={a} height={b}>
            <path d={`M${a / 2 - 17} ${b / 2}h34M${a / 2} ${b / 2 - 17}v34`} stroke={color} strokeWidth="2" />
          </svg>
        </div>
      </div>
    )
  }
  if (id === 'inflect' && lightSans(data)) {
    const chars = Array.from(text)
    const stage = u / f.duration
    const emphasis = data.amount ?? -1
    return (
      <div style={{ ...center, ...typeset(data), width: 'max-content', textAlign: 'center' }}>
        <div style={{ fontSize: data.size ?? fit(text, 202, 1440), lineHeight: 1.23 }}>
          {chars.map((s, i) => {
            const k = glide((stage - (0.37 * i) / chars.length) / 0.51)
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  opacity: k,
                  transform: `translateY(${(1 - k) * 0.38}em)`,
                  filter: 'blur(' + (1 - k) * 0.039 + 'em)',
                  color: i === emphasis ? color : ink,
                }}
              >
                {s}
              </span>
            )
          })}
        </div>
        {detail && detail !== 'EMPHASIS' && (
          <div
            style={{
              ...typeset(data, -0.022),
              marginTop: 24,
              fontSize: 43,
              opacity: 0.73 * glide((stage - 0.17) / 0.57),
            }}
          >
            {detail}
          </div>
        )}
      </div>
    )
  }
  if (id === 'inflect') {
    const rise = out(u, 0, 0.68),
      arr = Array.from(text)
    return (
      <div style={{ ...center, textAlign: 'center', width: 'max-content', opacity: out(u, 0, 0.21) }}>
        <div
          style={{
            overflow: 'hidden',
            fontSize: data.size ?? fit(text, 198, 1430),
            fontWeight: data.weight ?? design?.weight ?? 780,
            letterSpacing: (design?.tracking ?? -0.047) + 'em',
            lineHeight: 1.22,
          }}
        >
          {arr.map((s, i) => {
            const k = out(u, i * 0.048, 0.53 + i * 0.048)
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  transform: `translateY(${(1 - k) * 111}%) skewX(${(1 - k) * 19}deg)`,
                  color: i === (data.amount ?? 1) ? color : ink,
                  filter: `blur(${10 * (1 - k)}px)`,
                }}
              >
                {s}
              </span>
            )
          })}
        </div>
        <div style={{ ...row, marginTop: 20, gap: 27, justifyContent: 'center', opacity: rise }}>
          {[0, 1, 2].map((i) =>
            i === 1 ? (
              <span
                key={i}
                style={{ ...micro, fontSize: 38, letterSpacing: 0.23 + 0.36 * (1 - rise) + 'em' }}
              >
                {detail}
              </span>
            ) : (
              <i key={i} style={{ width: 213 * rise, height: 3, background: color }} />
            ),
          )}
        </div>
      </div>
    )
  }
  if (id === 'progress-line') {
    const labels = data.items ?? ['Intro', 'Research', 'Production', 'Review']
    const starts = data.starts ?? labels.map((_, i) => (i / labels.length) * f.duration)
    return (
      <div style={{ ...center, ...row, gap: 15, width: 1510 }}>
        {labels.map((s, i) => {
          const len = (starts[i + 1] ?? f.duration) - starts[i],
            p = sat((q * f.duration - starts[i]) / len)
          return (
            <div
              key={i}
              style={{
                flex: len,
                position: 'relative',
                height: 101,
                fontSize: fit(s, 31, (1280 * len) / f.duration),
                overflow: 'hidden',
                opacity: out(u, i * 0.12, 0.41 + i * 0.12),
              }}
            >
              <div style={{ opacity: p > 0 ? 1 : 0.54 }}>{s}</div>
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: 64,
                  height: 9,
                  background: ink + '3a',
                  borderRadius: rad,
                }}
              >
                <div
                  style={{
                    width: p * 100 + '%',
                    height: 9,
                    borderRadius: rad,
                    background: color,
                    boxShadow: '0 0 21px ' + color + '70',
                  }}
                />
              </div>
            </div>
          )
        })}
      </div>
    )
  }
  if (id === 'locator') {
    const a = data.values ?? [121.57, 25.03, -0.13, 51.5]
    const [x, y, r, s] = a.map((v, i) =>
      i % 2 ? 750.5 - ((v + 89.8) * 4.75) / 1.15 : ((v + 180) * 1490) / 360,
    )
    const h = Math.max(32, Math.min(s, y) - Math.abs(r - x) * 0.38),
      k = smooth(q, 0, 0.81),
      arc = `M${x} ${y}Q${(x + r) / 2} ${h} ${r} ${s}`
    return (
      <svg width="1490" height="775" style={{ display: 'block', overflow: 'visible' }}>
        <path d={map} stroke={ink} opacity=".48" strokeWidth={4} strokeLinecap="round" />
        <path d={arc} fill="none" stroke={color} strokeWidth={3} pathLength={1} strokeDasharray={k + ' 2'} />
        <circle
          cx={mix(x, r, k)}
          cy={mix(mix(y, h, k), mix(h, s, k), k)}
          r={10}
          fill={ink}
          style={{ filter: 'drop-shadow(0 0 16px ' + color + ')' }}
        />
        {[
          [x, y],
          [r, s],
        ].map(([a, b], i) => (
          <g key={i} transform={`translate(${a} ${b})`} opacity={i === 1 ? 0.55 + 0.45 * k : 1}>
            <circle r={10} fill={color} stroke={ink} strokeWidth={3} />
            <circle r={14 + 49 * (t % 1)} stroke={color} strokeWidth={3} opacity={1 - (t % 1)} fill="none" />
            <text
              y={64}
              fill={ink}
              textAnchor="middle"
              fontSize={38}
              fontFamily={font}
              fontWeight="550"
              stroke="#090909"
              strokeWidth="5"
              paintOrder="stroke"
            >
              {i === 0 ? text : detail}
            </text>
          </g>
        ))}
      </svg>
    )
  }
  if (id === 'end-roll') {
    const items = data.items ?? [
      'DIRECTION    Forma',
      'DESIGN    Studio',
      'MOTION    Code',
      'SOUND    Original score',
      'TECHNOLOGY    React',
    ]
    const y = 618 - q * (items.length * 138 + 820)
    return (
      <div
        style={{
          ...center,
          overflow: 'hidden',
          height: 896,
          maskImage: 'linear-gradient(transparent,#000 21%,#000 79%,transparent)',
        }}
      >
        <div style={{ transform: `translateY(${y}px)` }}>
          <div style={{ ...micro, color, paddingBottom: 54 }}>{text}</div>
          {items.map((s, i) => {
            const [role, ...name] = s.split(/\s{2,}/)
            return (
              <div
                key={i}
                style={{
                  ...row,
                  borderTop: '1px solid ' + ink + '55',
                  justifyContent: 'space-between',
                  height: 138,
                }}
              >
                <span style={micro}>{role}</span>
                <span style={{ fontSize: fit(name.join(' '), 70, 905), letterSpacing: '-.054em' }}>
                  {name.join(' ')}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    )
  }
  const bars =
    data.bars ??
    data.values ??
    range(268).map(
      (i) =>
        0.069 +
        (0.29 + 0.56 * hash(i)) * (0.6 + 0.39 * Math.cos(i * 0.214)) * (i > 93 && i < 169 ? 0.029 : 1),
    )
  const fold = id === 'jumpcut',
    count = bars.length
  const silence = data.starts ?? [0.35 * f.duration, 0.63 * f.duration]
  const [left, right] = silence.map((a) => a / f.duration),
    k = fold ? smooth(q, 0.41, 0.78) : 0
  const sx = (v: number) =>
    ((v - k * Math.max(0, Math.min(v - left, right - left))) * 1440) / (1 - k * (right - left))
  const at = q * f.duration
  const px = sx(q)
  return (
    <div style={{ ...center, opacity: out(u, 0, 0.22) }}>
      <div style={{ ...row, ...micro, justifyContent: 'space-between', paddingBottom: 39 }}>
        <span style={{ color }}>{fold ? (k > 0.7 ? 'CUT' : 'PAUSE') : text}</span>
        <span>
          {fold
            ? '−' + (k * (silence[1] - silence[0])).toFixed(2) + ' s'
            : String(Math.floor(at / 60)).padStart(2, '0') + '  /  ' + (at % 60).toFixed(2).padStart(5, '0')}
        </span>
      </div>
      <svg
        width="1440"
        height="359"
        viewBox="0 -180 1440 360"
        style={{ display: 'block', overflow: 'visible' }}
      >
        {range(61).map((i) => (
          <path key={i} d={`M${24 * i} -178v${i % 5 ? 7 : 17}`} stroke={ink} opacity=".38" strokeWidth={2} />
        ))}
        {fold && (
          <rect x={sx(left)} y="-163" width={sx(right) - sx(left)} height="326" fill={color} opacity=".22" />
        )}
        {bars.map((v, i) => {
          const pos = i / count,
            x = sx(pos),
            del = fold && pos >= left && pos < right
          const height = Math.max(2, v * 135) * out(u, (i / count) * 0.43, 0.51 + (i / count) * 0.43)
          return (
            <path
              key={i}
              d={`M${x} ${-height}v${height * 2}`}
              stroke={fold ? (del ? color : ink) : x < px ? color : ink}
              strokeLinecap="round"
              strokeWidth={Math.max(1.9, 883 / count)}
              opacity={del ? 1 - k : 1}
            />
          )
        })}
        {(fold ? [sx(left), sx(right)] : [px]).map((x, i) => (
          <g transform={'translate(' + x + ' 0)'} key={i}>
            <path d="M0 -172V178" stroke={color} strokeWidth={3} />
            <path d="M-12 -175h24l-12 18Z" fill={color} />
          </g>
        ))}
      </svg>
    </div>
  )
}
