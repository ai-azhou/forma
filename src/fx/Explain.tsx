import { lightSans, typeset, glide } from './TypeStyle.js'
import type { CSSProperties } from 'react'
import type { Frame } from './types.js'
import { mono, serif, row, layer } from '../Layout.js'
import { hash, range, sat, out, smooth } from '../motion.js'
import { face } from './Rig.js'
import { fit } from './Titles.js'

const centered = { ...row, justifyContent: 'center' }
const fix = (n: number) => Number(n.toFixed(2)).toLocaleString('en-US')
export function Explain({ id, t, text, detail, ink, color, data, progress, duration }: Frame) {
  const design = data.design,
    surface = design?.surface ?? '#151820',
    line = ink + '32',
    rad = design?.radius ?? 24
  const font = face(design)
  const p = t * (design?.motion ?? 1),
    pop = out(p, 0, 0.45)
  const board: CSSProperties = {
    fontFamily: font,
    color: ink,
    width: 1350,
    position: 'relative',
    opacity: pop,
    transform: 'translateY(' + (1 - pop) * 26 + 'px)',
  }
  const micro: CSSProperties = { font: '480 27px ' + mono, letterSpacing: '.04em' }
  const card: CSSProperties = {
    background: surface,
    borderRadius: rad,
    boxShadow: '0 17px 62px #0002,inset 0 0 0 1.5px ' + line,
  }
  if (lightSans(data) && id === 'token-stream') {
    const parts = data.items ?? text.match(/[a-zA-Z]+|[0-9]+|[^\s]/gu) ?? [text]
    const size = fit(parts.join('  '), 152, 1410)
    const phase = (p / duration) * parts.length
    return (
      <div style={{ ...centered, ...typeset(data), fontSize: size, gap: '.185em', lineHeight: 1.18 }}>
        {parts.map((s, i) => {
          const active = Math.exp(-(((phase - i - 0.5) / 0.86) ** 2))
          const show = glide((phase - i + 0.38) / 1.14)
          return (
            <div
              key={i}
              style={{
                position: 'relative',
                opacity: 0.31 + 0.69 * show,
                transform: `translateY(${(1 - show) * 0.15 - active * 0.055}em)`,
                color: `color-mix(in srgb, ${color} ${100 * active}%, ${ink})`,
                filter: `blur(${(1 - show) * 0.03}em)`,
              }}
            >
              {s}
              {data.values?.[i] !== undefined && (
                <span
                  style={{
                    ...typeset(data, -0.012),
                    position: 'absolute',
                    textAlign: 'center',
                    left: 0,
                    top: '130%',
                    width: '100%',
                    color: ink,
                    fontSize: Math.min(31, size * 0.36),
                    opacity: show * 0.7,
                  }}
                >
                  {data.values[i]}
                </span>
              )}
            </div>
          )
        })}
      </div>
    )
  }
  if (lightSans(data) && id === 'equation') {
    const lines = data.items ?? [text]
    const raw = sat(p / duration) * lines.length
    const lineSize = Math.min(...lines.map((s) => fit(s, 173, 1420)))
    const row = Math.min(lines.length - 1, Math.floor(raw))
    const cursor = row + smooth(raw - row, 0.49, 1) * (row + 1 < lines.length ? 1 : 0)
    return (
      <div style={{ ...typeset(data, -0.042), textAlign: 'center', color: ink }}>
        {text && text !== 'Frame rate' && data.items && (
          <div style={{ fontSize: 39, opacity: 0.7, marginBottom: 37 }}>{text}</div>
        )}
        <div style={{ position: 'relative', height: lineSize * 1.53, width: 1450 }}>
          {lines.map((s, i) => {
            const delta = i - cursor
            return (
              <div
                key={i}
                style={{
                  ...layer,
                  ...centered,
                  opacity: 1 - smooth(Math.abs(delta), 0, 0.87),
                  fontSize: lineSize,
                  color: i === lines.length - 1 ? color : ink,
                  filter: 'blur(' + Math.abs(delta) * 0.038 + 'em)',
                  transform: `translateY(${delta * 0.59}em)`,
                }}
              >
                {s}
              </div>
            )
          })}
        </div>
      </div>
    )
  }
  if (id === 'token-stream') {
    const a = data.items ?? text.match(/[a-zA-Z]+|[0-9]+|[^\s]/gu) ?? [text]
    const n = progress * 1.54 * a.length
    const size = fit(a.join('   '), 92, 1400)
    return (
      <div style={board}>
        <div
          style={{
            ...row,
            ...micro,
            justifyContent: 'space-between',
            borderBottom: '2px solid ' + line,
            paddingBottom: 31,
          }}
        >
          <span>INPUT　/　01</span>
          <span style={{ color }}>
            {Math.min(a.length, Math.floor(n))} / {a.length}
          </span>
        </div>
        <div style={{ ...centered, gap: 15, height: 318 }}>
          {a.map((s, i) => {
            const c = [color, '#ffb277', '#c49dff', '#76ddcf'][i % 4],
              k = smooth(n, i, i + 1)
            return (
              <div
                key={i}
                style={{
                  position: 'relative',
                  background: k > 0.5 ? c + '24' : undefined,
                  borderRadius: rad * 0.61,
                  boxShadow: k > 0.5 ? 'inset 0 0 0 1px ' + c + '5c' : undefined,
                  padding: '.27em .25em',
                  fontSize: size,
                  letterSpacing: '-.038em',
                  opacity: 0.4 + k * 0.6,
                  transform: `translateY(${-17 * Math.sin(k * Math.PI)}px)`,
                }}
              >
                {s}
                <span
                  style={{
                    ...micro,
                    position: 'absolute',
                    fontSize: 23,
                    top: '122%',
                    left: 0,
                    width: '100%',
                    textAlign: 'center',
                    color: c,
                    opacity: k,
                  }}
                >
                  {data.values?.[i] ?? 'T' + String(i + 1).padStart(2, '0')}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    )
  }
  if (id === 'retrieval') {
    const docs = data.items ?? ['光学原理', '折射率', '透镜设计', '阴影', '渲染管线', '运动曲线']
    const scores = data.values ?? docs.map((_, i) => [0.96, 0.89, 0.78, 0.51, 0.39, 0.16][i] ?? 0.08)
    const k = smooth(p, 0.18, 1.58)
    return (
      <div style={{ ...board, width: 1500, ...row, gap: 84 }}>
        <svg width={794} height={794} viewBox="-400 -400 800 800" style={{ overflow: 'visible' }}>
          {range(6).map((i) => (
            <circle key={i} r={60 + i * 60} stroke={ink} opacity=".19" strokeDasharray="4 6" fill="none" />
          ))}
          <path d="M-375 0H375M0 -375V375" stroke={line} />
          {range(660).map((i) => {
            const a = hash(i) * 6.28,
              d = 42 + 338 * Math.sqrt(hash(i + 632)),
              offset = t * 0.038
            const x = d * Math.cos(a + offset),
              y = d * Math.sin(a + offset)
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={1 + hash(i + 92) * 2.5}
                fill={ink}
                opacity={0.18 + 0.37 * hash(i)}
              />
            )
          })}
          <circle
            r={70 + ((t * 0.46) % 1) * 290}
            stroke={color}
            opacity={0.67 * (1 - ((t * 0.46) % 1))}
            fill="none"
          />
          {scores.map((v, i) => {
            const a = i * 2.39 - 0.63,
              d = (1 - k) * 323 + k * (60 + (1 - v) * 292)
            const x = d * Math.cos(a),
              y = d * Math.sin(a)
            return (
              <g key={i}>
                <path
                  d={'M0 0L' + x + ' ' + y}
                  stroke={color}
                  opacity={v * k * 0.8}
                  strokeWidth={2}
                  strokeDasharray="4 3"
                />
                <circle cx={x} cy={y} r="17" fill={color} opacity=".2" />
                <circle cx={x} cy={y} r={9} fill={color} />
              </g>
            )
          })}
          <rect x="-12" y="-12" width="24" height="24" fill={ink} transform="rotate(45)" />
        </svg>
        <div style={{ flex: 1 }}>
          <div style={{ ...micro, color, marginBottom: 23 }}>QUERY</div>
          <div style={{ fontSize: fit(text, 76, 579), fontWeight: 540, marginBottom: 40 }}>{text}</div>
          {docs.map((s, i) => (
            <div
              key={i}
              style={{
                ...row,
                justifyContent: 'space-between',
                padding: '23px 0',
                borderTop: '1px solid ' + line,
                opacity: out(p, i * 0.084, 0.6 + i * 0.084) * (0.43 + 0.57 * scores[i]),
              }}
            >
              <span style={{ fontSize: fit(s, 36, 393) }}>{s}</span>
              <span style={{ ...micro, color }}>{(k * scores[i]).toFixed(2)}</span>
            </div>
          ))}
        </div>
      </div>
    )
  }
  if (id === 'attention') {
    const labels = data.items ?? ['The', 'lens', 'bends', 'the', 'light']
    const n = labels.length,
      z = 573 / n,
      idx = Math.min(n - 1, Math.floor(progress * n * 1.27))
    return (
      <div style={{ ...board, width: 996, height: 824 }}>
        <div style={{ position: 'absolute', top: 144, left: 228 }}>
          {labels.map((s, i) => (
            <div key={i} style={{ position: 'absolute', top: z * i, left: 0 }}>
              <span
                style={{
                  position: 'absolute',
                  right: 29,
                  top: z * 0.32,
                  fontSize: Math.min(38, z * 0.38),
                  color: idx === i ? color : ink,
                }}
              >
                {s}
              </span>
              <span
                style={{
                  position: 'absolute',
                  left: i * z,
                  top: -71 - z * i,
                  width: z,
                  textAlign: 'center',
                  fontSize: fit(s, 32, z),
                }}
              >
                {s}
              </span>
              {labels.map((_, j) => {
                const q =
                  data.values?.[i * n + j] ??
                  (j <= i
                    ? hash(i * n + j + 0.412) /
                      range(i + 1).reduce((acc, k) => acc + hash(i * n + k + 0.412), 0)
                    : 0)
                const a = out(p, 0.056 * (i + j), 0.7 + 0.056 * (i + j))
                return (
                  <div
                    key={j}
                    style={{
                      position: 'absolute',
                      width: z - 8,
                      height: z - 8,
                      left: z * j,
                      borderRadius: rad * 0.46,
                      background: surface,
                      ...centered,
                      opacity: a,
                    }}
                  >
                    <div
                      style={{
                        ...layer,
                        borderRadius: 'inherit',
                        background: color,
                        opacity: q * (i === idx ? 1 : 0.72),
                      }}
                    />
                    <span
                      style={{
                        ...micro,
                        fontSize: Math.min(z * 0.25, 26),
                        position: 'relative',
                        color: q > 0.64 ? '#101018' : ink,
                        opacity: q > 0.001 ? 0.93 : 0.18,
                      }}
                    >
                      {q.toFixed(2)}
                    </span>
                  </div>
                )
              })}
            </div>
          ))}
          <div
            style={{
              position: 'absolute',
              top: -6 + (idx + smooth((progress * n * 1.27) % 1, 0.63, 1) * Number(idx < n - 1)) * z,
              left: -7,
              width: z * n + 3,
              height: z + 2,
              borderRadius: rad * 0.58,
              border: '2px solid ' + color,
            }}
          />
        </div>
      </div>
    )
  }
  if (id === 'branch') {
    const a = data.items ?? ['分镜', '光影', '声音', '输出'],
      s = a.length
    return (
      <div style={{ ...board, width: 1490, height: 777 }}>
        <svg width={1490} height={777} style={{ ...layer, overflow: 'visible' }} fill="none">
          {a.map((_, i) => {
            const x = 338,
              y = 384 + (i - (s - 1) / 2) * Math.min(181, 695 / s)
            const d = `M${x},384 C 570,384 449,${y} 724,${y} H932`
            const u = (p * 0.76 + 1 - i * 0.09) % 1
            return (
              <g key={i} opacity={out(p, 0.09 * i, 0.58 + i * 0.09)}>
                <path d={d} stroke={line} strokeWidth="3" />
                <path
                  d={d}
                  stroke={color}
                  pathLength={1}
                  strokeDasharray=".17 2"
                  strokeDashoffset={0.16 - u * 1.23}
                  strokeLinecap="round"
                  strokeWidth="5"
                  style={{ filter: 'drop-shadow(0 0 11px ' + color + ')' }}
                />
                <circle cx={743} cy={y} r="7" fill={color} />
              </g>
            )
          })}
        </svg>
        <div
          style={{
            ...centered,
            position: 'absolute',
            left: 0,
            top: 296,
            width: 338,
            height: 176,
            background: color,
            borderRadius: rad,
            color: '#101015',
            fontWeight: 610,
            fontSize: fit(text, 72, 287),
            letterSpacing: '-.052em',
          }}
        >
          {text}
        </div>
        {a.map((s0, i) => (
          <div
            key={i}
            style={{
              ...row,
              position: 'absolute',
              left: 930,
              top: 384 + (i - (s - 1) / 2) * Math.min(181, 695 / s) - 63,
              height: 126,
              gap: 48,
              borderBottom: '1px solid ' + line,
              width: 523,
              opacity: out(p, 0.23 + i * 0.13, 0.72 + i * 0.13),
              transform: 'translateX(' + (1 - out(p, 0.22 + i * 0.13, 0.97 + i * 0.13)) * 94 + 'px)',
            }}
          >
            <span style={{ ...micro, color }}>0{i + 1}</span>
            <span style={{ fontSize: fit(s0, 58, 403), letterSpacing: '-.04em' }}>{s0}</span>
          </div>
        ))}
      </div>
    )
  }
  if (id === 'patch') {
    const a = data.items ?? [
      ' const timeline = {',
      '-  fps: 24,',
      '+  fps: 60,',
      '+  alpha: true,',
      '   duration: 4',
      ' }',
    ]
    return (
      <div style={{ ...card, ...board, padding: '46px 0 60px', fontFamily: mono, overflow: 'hidden' }}>
        <div
          style={{
            ...row,
            padding: '0 59px 36px',
            fontSize: 36,
            borderBottom: '1px solid ' + line,
            marginBottom: 26,
          }}
        >
          {text}
          <span style={{ ...micro, marginLeft: 'auto', color }}>
            +{a.filter((s) => s.startsWith('+')).length}　
            <span style={{ color: '#fa746c' }}>−{a.filter((s) => s.startsWith('-')).length}</span>
          </span>
        </div>
        {a.map((line, i) => {
          const del = line[0] === '-',
            add = line[0] === '+',
            c = add ? color : del ? '#ff746d' : ink,
            u = out(p, i * 0.116, 0.48 + i * 0.116)
          return (
            <div
              key={i}
              style={{
                ...row,
                gap: 32,
                position: 'relative',
                fontSize: fit(line, 47, 1020),
                height: Math.min(92, 584 / a.length),
                opacity: u,
                color: c,
              }}
            >
              {(del || add) && (
                <div
                  style={{
                    ...layer,
                    background: c + '17',
                    borderLeft: '4px solid ' + c,
                    clipPath: `inset(0 ${(1 - u) * 100}% 0 0)`,
                  }}
                />
              )}
              <span style={{ ...micro, opacity: 0.61, marginLeft: 61 }}>
                {String(i + 1).padStart(2, '0')}
              </span>
              <span
                style={{
                  transform: 'translateX(' + (1 - u) * 50 + 'px)',
                  whiteSpace: 'pre',
                  textDecoration: del && u > 0.92 ? 'line-through' : 'none',
                }}
              >
                {line}
              </span>
            </div>
          )
        })}
      </div>
    )
  }
  if (id === 'context') {
    const a = data.items ?? ['System', 'Documents', 'History', 'Reply'],
      b = data.values ?? [2100, 8900, 3370, 1300]
    const count = b.reduce((x, y) => x + y, 0),
      max = data.amount ?? Math.max(24000, count)
    const k = out(p, 0, 2.01),
      v = count * k
    let acc = 0
    return (
      <div style={board}>
        <div style={{ ...row, alignItems: 'baseline', gap: 27 }}>
          <span style={{ fontSize: fit(text, 52, 615), letterSpacing: '-.04em' }}>{text}</span>
          <span style={{ ...micro, marginLeft: 'auto' }}>
            {fix(Math.round(v))} / {fix(max)} {detail}
          </span>
        </div>
        <div
          style={{
            fontSize: 188,
            fontVariantNumeric: 'tabular-nums',
            letterSpacing: '-.076em',
            fontWeight: 540,
            marginTop: 35,
          }}
        >
          {((v * 100) / max).toFixed(1)}
          <span style={{ color }}>%</span>
        </div>
        <div style={{ display: 'flex', gap: 4, marginTop: 46 }}>
          {range(121).map((i) => {
            const n = ((i + 0.5) / 121) * max
            let part = 0,
              acc = 0
            for (const value of b) {
              acc += value
              if (acc >= n) break
              part++
            }
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: 114,
                  borderRadius: 7,
                  background: v >= n ? color : line,
                  opacity: v >= n ? 1 - 0.79 * (part / a.length) : 0.57,
                }}
              />
            )
          })}
        </div>
        <div style={{ ...row, marginTop: 39, justifyContent: 'space-between' }}>
          {a.map((s, i) => {
            const val = sat((v - acc) / Math.max(1, b[i])) * b[i]
            acc += b[i]
            return (
              <div key={i} style={{ ...micro, fontSize: 25 }}>
                <i
                  style={{
                    display: 'inline-block',
                    width: 13,
                    height: 13,
                    borderRadius: 3,
                    marginRight: 13,
                    background: color,
                    opacity: 1 - (0.79 * i) / a.length,
                  }}
                />
                {s}　{fix(Math.round(val))}
              </div>
            )
          })}
        </div>
      </div>
    )
  }
  if (id === 'citation') {
    const lines = data.items ?? ['将画面绑定到时间线，', '同一帧就能再次被准确定位。']
    return (
      <div
        style={{
          ...board,
          width: 1390,
          padding: '68px 72px 73px',
          boxSizing: 'border-box',
          borderTop: '3px solid ' + color,
          borderBottom: '1px solid ' + line,
        }}
      >
        <div style={{ ...micro, marginBottom: 61, opacity: 0.73 }}>
          [ {String(data.amount ?? 1).padStart(2, '0')} ]　 {detail}
        </div>
        <div
          style={{
            fontFamily: design ? font : serif + ', "Songti SC",serif',
            fontSize: fit(text, 95, 1210),
            position: 'relative',
            width: 'max-content',
            fontWeight: 550,
            lineHeight: 1.4,
          }}
        >
          <span
            style={{
              ...layer,
              background: color,
              top: '64%',
              bottom: '9%',
              opacity: 0.41,
              transform: 'rotate(-1deg)',
              width: 100 * out(p, 0.24, 1.71) + '%',
            }}
          />
          <span style={{ position: 'relative' }}>{text}</span>
        </div>
        {lines.map((s, i) => (
          <div
            key={i}
            style={{
              fontSize: fit(s, 49, 1190),
              lineHeight: 1.58,
              marginTop: i ? 0 : 39,
              opacity: 0.8 * out(p, 0.47 + i * 0.14, 1.18 + i * 0.14),
            }}
          >
            {s}
          </div>
        ))}
      </div>
    )
  }
  if (id === 'benchmark') {
    const a = data.items ?? ['Model A', 'Model B', 'Model C', 'Model D'],
      b = data.values ?? [41, 7, 63, 18, 73, 9, 90, 6]
    const m = data.amount ?? Math.max(...a.map((_, i) => b[2 * i] + b[2 * i + 1])) * 1.09
    return (
      <div style={board}>
        <div
          style={{
            ...row,
            justifyContent: 'space-between',
            height: 121,
            borderBottom: '1px solid ' + line,
            fontSize: 69,
            fontWeight: 530,
            letterSpacing: '-.044em',
          }}
        >
          {text}
          <span style={{ ...micro }}>{detail}</span>
        </div>
        {a.map((s, i) => {
          const u = out(p, i * 0.11, 1.32 + i * 0.11),
            x = (b[i * 2] / m) * u * 801,
            err = ((b[i * 2 + 1] * 801) / m) * u
          return (
            <div
              key={i}
              style={{
                ...row,
                height: Math.min(134, 594 / a.length),
                borderBottom: '1px solid ' + line,
                justifyContent: 'space-between',
                fontSize: fit(s, 43, 263),
              }}
            >
              <span style={{ width: 266 }}>{s}</span>
              <div style={{ position: 'relative', width: 801, background: line, height: 2 }}>
                <div
                  style={{
                    position: 'absolute',
                    left: x - err,
                    width: err * 2,
                    height: 6,
                    background: color,
                    top: -2,
                  }}
                >
                  {[-1, 1].map((j) => (
                    <i
                      key={j}
                      style={{
                        position: 'absolute',
                        left: j === 1 ? '100%' : 0,
                        top: -11,
                        height: 29,
                        width: 3,
                        background: color,
                      }}
                    />
                  ))}
                </div>
                <i
                  style={{
                    position: 'absolute',
                    left: x - 15,
                    width: 30,
                    height: 30,
                    top: -14,
                    borderRadius: 99,
                    background: ink,
                    boxShadow: '0 0 0 11px ' + color + '24',
                  }}
                />
              </div>
              <span style={{ ...micro, width: 183, textAlign: 'right' }}>
                {fix(+(u * b[2 * i]).toFixed(1))} ±{b[2 * i + 1]}
              </span>
            </div>
          )
        })}
      </div>
    )
  }
  const a = data.items ?? ['t = frame / fps', 't = 144 / 60', 't = 2.4 s']
  const raw = progress * a.length,
    n = Math.min(a.length - 1, Math.floor(raw)),
    u = out(raw % 1, 0, 0.42)
  return (
    <div style={{ ...board, textAlign: 'center' }}>
      <div style={{ ...micro, opacity: 0.76, marginBottom: 53 }}>{text}</div>
      <div style={{ height: 250, overflow: 'hidden', position: 'relative' }}>
        {a.map((s, i) => (
          <div
            key={i}
            style={{
              ...layer,
              ...centered,
              fontFamily: design ? font : serif,
              fontSize: fit(s, 176, 1460),
              letterSpacing: '-.033em',
              filter: 'blur(' + Math.abs(i - n + 1 - u) * 8 + 'px)',
              transform: `translateY(${(i - n + 1 - u) * 100}%)`,
              color: i === a.length - 1 ? color : ink,
            }}
          >
            {s}
          </div>
        ))}
      </div>
      <div style={{ ...centered, gap: 16, marginTop: 45 }}>
        {a.map((_, i) => (
          <i key={i} style={{ width: 86, height: 5, borderRadius: 8, background: line }}>
            <i style={{ display: 'block', background: color, height: 5, width: 100 * sat(raw - i) + '%' }} />
          </i>
        ))}
      </div>
    </div>
  )
}
