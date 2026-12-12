import { lightSans, typeset, glide } from './TypeStyle.js'
import { useId, type CSSProperties } from 'react'
import { layer, mono, row, sans, serif, glass } from '../Layout.js'
import { parseCaption } from '../Clip.js'
import { smooth, out, spring, range, ramp, hash, sat } from '../motion.js'
import { plates } from './plates.js'
import { fit } from './Titles.js'
import type { Frame } from './types.js'
const center = { ...row, justifyContent: 'center' }
export function Annotation(f: Frame) {
  const {
    id,
    w,
    h,
    t,
    data,
    color,
    ink,
    progress,
    text,
    detail,
    pointer: [mx, my],
  } = f
  const uid = 'ax' + useId().replace(/\W/g, '')
  const light = lightSans(data)
  const visible = light ? glide(t / (f.duration * 0.31)) : out(t, 0, 0.38),
    c: CSSProperties = { position: 'relative', color: ink, opacity: visible }
  if (id === 'spotlight') {
    const r = (data.size ?? 201) * (0.83 + 0.17 * spring(t, 0.02, 0.53))
    const x = w * (mx + 0.5),
      y = h * (0.5 - my)
    return (
      <svg width={w} height={h} style={{ display: 'block', opacity: visible }}>
        <defs>
          <mask id={uid}>
            <rect width={w} height={h} fill="white" />
            <circle cx={x} cy={y} r={r} fill="black" />
          </mask>
        </defs>
        <rect width={w} height={h} fill="#020308" fillOpacity=".72" mask={'url(#' + uid + ')'} />
        <circle
          cx={x}
          cy={y}
          r={r + 4}
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeDasharray={2 * Math.PI * r * out(t, 0, 0.73) + ' 10000'}
          transform={`rotate(-91 ${x} ${y})`}
        />
        <circle
          cx={x}
          cy={y}
          r={r + 17 + 9 * Math.sin(4 * t)}
          fill="none"
          stroke={color}
          strokeWidth="2"
          opacity=".21"
        />
      </svg>
    )
  }
  if (id === 'loupe') {
    const x = w * (0.5 + mx),
      y = h * (0.5 - my),
      r = data.size ?? 202,
      k = data.amount ?? 2.4
    const img = data.images?.[0] ?? plates[0]
    return (
      <div style={{ width: w, height: h, position: 'relative' }}>
        <div
          style={{
            ...c,
            position: 'absolute',
            left: x - r,
            top: y - r,
            width: 2 * r,
            height: 2 * r,
            overflow: 'hidden',
            borderRadius: '100%',
            boxShadow: light
              ? '0 13px 65px #0003,0 0 0 2px ' + color
              : '0 14px 75px #0006,0 2px 4px #000c,0 0 0 5px ' + color + ',0 0 0 16px #ffffff47',
            transform: 'scale(' + (light ? 0.92 + 0.08 * glide(progress / 0.51) : spring(t, 0, 0.64)) + ')',
          }}
        >
          <img
            alt=""
            src={img}
            style={{
              position: 'absolute',
              left: r - k * (x - (f.framing?.left ?? 0)),
              top: r - k * (y - (f.framing?.top ?? 0)),
              width: (f.framing?.width ?? w) * k,
              height: (f.framing?.height ?? h) * k,
              objectFit: 'cover',
            }}
          />
          <div
            style={{
              ...layer,
              borderRadius: '100%',
              boxShadow: 'inset 0 0 25px #03051066',
              background: 'linear-gradient(135deg,#ffffff5a,transparent 38%)',
            }}
          />
          {!light && (
            <div style={{ ...layer, top: 'auto', bottom: 21, textAlign: 'center' }}>
              <span
                style={{ background: '#111a', font: '25px ' + mono, borderRadius: 23, padding: '3px 16px' }}
              >
                {k}×
              </span>
            </div>
          )}
        </div>
      </div>
    )
  }
  if (id === 'snippet') {
    const lines = data.items ?? [
        'const fps = 60',
        'const t = frame / fps',
        'const alpha = ease(t, 0, 1)',
        'return draw(t, alpha)',
      ],
      active = Math.min(lines.length - 1, progress * 1.27 * lines.length)
    const size = Math.min(
      41,
      1010 / (0.63 * Math.max(...lines.map((l) => l.length))),
      567 / lines.length / 1.6,
    )
    const gap = size * 1.89
    return (
      <div
        style={{
          ...c,
          ...glass,
          width: 1240,
          borderRadius: 40,
          padding: '38px 0 49px',
          overflow: 'hidden',
          fontFamily: mono,
          transform: 'scale(' + (0.92 + 0.08 * spring(t)) + ')',
        }}
      >
        <div
          style={{
            ...row,
            gap: 16,
            padding: '0 52px 34px',
            borderBottom: '1px solid #fff3',
            fontSize: 29,
            color: '#bdc0d1',
          }}
        >
          {['#fb746d', '#ffd56b', '#81ee9c'].map((b) => (
            <i key={b} style={{ width: 17, height: 17, borderRadius: 20, background: b }} />
          ))}
          <span style={{ marginLeft: 23 }}>{text}</span>
        </div>
        <div style={{ position: 'relative', marginTop: 37 }}>
          <div
            style={{
              ...layer,
              top: gap * (Math.floor(active) + smooth(active % 1, 0.73, 1)),
              height: gap,
              background: 'linear-gradient(90deg,' + color + '29,transparent)',
              borderLeft: '5px solid ' + color,
            }}
          />
          {lines.map((s, i) => (
            <div
              key={i}
              style={{
                ...row,
                height: gap,
                fontSize: size,
                opacity:
                  out(t, i * 0.085, 0.48 + i * 0.085) *
                  (0.54 + 0.46 * sat(1 - Math.abs(Math.floor(active) - i))),
              }}
            >
              <span style={{ opacity: 0.41, width: 113, textAlign: 'center', fontSize: size * 0.79 }}>
                {i + 1}
              </span>
              <span>
                {s
                  .split(
                    /(\b(?:const|let|var|function|return|import|export|def|from|if|else|await|async|for|class|true|false|null)\b|\b\d+(?:\.\d+)?\b|'[^']*'|"[^"]*"|\/\/.*$)/g,
                  )
                  .map((v, j) => (
                    <span
                      key={j}
                      style={{
                        color:
                          j % 2
                            ? /^\d/.test(v)
                              ? '#ffbf88'
                              : /^['"]/.test(v)
                                ? color
                                : v.startsWith('//')
                                  ? '#8891a2'
                                  : '#c0aeff'
                            : ink,
                      }}
                    >
                      {v}
                    </span>
                  ))}
              </span>
            </div>
          ))}
        </div>
      </div>
    )
  }
  if (light && id === 'quote')
    return (
      <div
        style={{
          ...c,
          ...typeset(data),
          width: 1250,
          textAlign: 'center',
          transform: 'translateY(' + (1 - glide(progress)) * 24 + 'px)',
        }}
      >
        <div
          style={{
            fontSize: fit(text, 113, 2450),
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
            lineHeight: 1.22,
          }}
        >
          {text}
        </div>
        {detail && detail !== '导演手记' && (
          <div style={{ ...typeset(data, -0.02), fontSize: 41, color, marginTop: 42 }}>{detail}</div>
        )}
      </div>
    )
  if (id === 'quote') {
    return (
      <div style={{ ...c, width: 1270, transform: 'translateY(' + (1 - out(t, 0, 0.91)) * 96 + 'px)' }}>
        <div style={{ font: '280px/.7 ' + serif, color, height: 123 }}>“</div>
        <div
          style={{
            fontFamily: sans,
            fontSize: fit(text, 111, 2310),
            letterSpacing: '-.045em',
            lineHeight: 1.28,
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
            fontWeight: 600,
            clipPath: `inset(0 ${100 * (1 - out(t, 0.02, 1.61))}% 0 0)`,
          }}
        >
          {text}
        </div>
        <div style={{ ...row, gap: 26, marginTop: 51, fontSize: 38, opacity: out(t, 0.58, 1.25) }}>
          <i style={{ height: 3, width: 101 * out(t, 0.41, 1.28), background: color }} />
          {detail}
        </div>
      </div>
    )
  }
  if (id === 'karaoke') {
    const words = data.items ?? parseCaption(text),
      times = data.starts ?? words.map((_, i) => (i * f.duration) / words.length)
    const size = data.size ?? fit(words.join(' '), 127, 0.82 * w)
    const editorial = light || data.captionStyle === 'editorial'
    const eastAsian = /[\p{Script=Han}\p{Script=Katakana}\p{Script=Hiragana}]/u.test(text)
    return (
      <div
        style={{
          ...row,
          gap: editorial ? (eastAsian ? '0' : '.235em') : '.18em',
          ...(!editorial && data.design?.surface
            ? {
                background: data.design.surface + 'ed',
                padding: '.12em .27em .095em',
                borderRadius: data.design.radius ?? 20,
                boxShadow: 'inset 0 0 0 1px ' + ink + '25',
              }
            : {}),
          fontSize: size,
          lineHeight: 1.28,
          fontWeight: data.weight ?? 800,
          letterSpacing: editorial ? (eastAsian ? '.036em' : '-.011em') : '-.036em',
          filter: editorial
            ? 'drop-shadow(0 1px 3px #000c) drop-shadow(0 2px 11px #0009)'
            : 'drop-shadow(0 5px 4px #0009)',
          ...(light ? { ...typeset(data, eastAsian ? 0 : -0.031), filter: 'none' } : {}),
        }}
      >
        {words.map((s, i) => {
          const u = ramp(progress * f.duration, times[i], data.ends?.[i] ?? times[i + 1] ?? f.duration)
          return (
            <span
              key={i}
              style={{
                color: ink,
                position: 'relative',
                transform: editorial
                  ? undefined
                  : 'translateY(' + -size * 0.114 * Math.sin(Math.PI * u) + 'px)',
              }}
            >
              <span style={{ opacity: editorial ? 0.88 : 0.65 }}>{s}</span>
              <span style={{ ...layer, color, clipPath: `inset(0 ${100 * (1 - u)}% 0 0)` }}>{s}</span>
            </span>
          )
        })}
      </div>
    )
  }
  if (id === 'measure') {
    const dx = data.dx ?? 720,
      dy = data.dy ?? 0,
      n = Math.hypot(dx, dy),
      l = n * out(t, 0, 0.94)
    return (
      <div style={{ ...c, width: n, height: 2, transform: `rotate(${Math.atan2(dy, dx)}rad)` }}>
        <svg
          width={n}
          height={240}
          style={{ position: 'absolute', top: -120, overflow: 'visible' }}
          fill="none"
          stroke={color}
        >
          <path d={`M0 62v116 M0 120H${l} M${l} 62v116`} strokeWidth={3} />
          {range(Math.floor(n / 24)).map((i) => (
            <path
              key={i}
              d={`M${i * 24} 120v${i % 5 === 0 ? 22 : 12}`}
              opacity={i * 24 < l ? 0.72 : 0}
              strokeWidth="2"
            />
          ))}
          <path d={`M0 120l27 -11v22Z M${l} 120l-27 -11v22Z`} fill={color} />
        </svg>
        <div
          style={{
            ...center,
            position: 'absolute',
            left: l / 2,
            top: -51,
            background: color,
            color: '#0b0d15',
            font: '510 34px ' + mono,
            padding: '9px 18px',
            borderRadius: 12,
            transform: 'translate(-50%,-50%)',
            opacity: out(t, 0.29, 0.63),
          }}
        >
          {text}
        </div>
      </div>
    )
  }
  if (id === 'thread') {
    const lines = data.items ?? ['这段要加一点光。', '哪一种？', '日出前的那种。']
    return (
      <div style={{ position: 'relative', width: 923 }}>
        {lines.map((s, i) => {
          const start = i * 0.56,
            j = t - start,
            k = spring(j, 0, 0.76)
          return (
            <div
              key={i}
              style={{
                display: 'flex',
                justifyContent: i % 2 ? 'flex-end' : 'flex-start',
                paddingTop: 19,
                opacity: out(j, 0, 0.38),
                transformOrigin: (i % 2 ? '100%' : '0%') + ' 100%',
                transform: `translateY(${(1 - k) * 86}px) scale(${0.7 + 0.3 * k})`,
              }}
            >
              <span
                style={{
                  background: i % 2 ? color : '#29292e',
                  color: ink,
                  fontSize: fit(s, 52, 751),
                  fontWeight: 505,
                  ...(light ? typeset(data) : {}),
                  letterSpacing: '-.02em',
                  lineHeight: 1.34,
                  borderRadius: i % 2 ? '55px 55px 8px 55px' : '55px 55px 55px 8px',
                  padding: '21px 39px',
                  boxShadow: 'inset 0 1px 2px #fff2,0 9px 24px #0002',
                }}
              >
                {s}
              </span>
            </div>
          )
        })}
      </div>
    )
  }
  if (id === 'torn') {
    const pts = range(86).flatMap((i) => [(i * 100) / 85 + '% ' + hash(i) * 8 + '%'])
    const d =
      'polygon(' +
      [...pts, ...range(86).map((i) => 100 - (i * 100) / 85 + '% ' + (94 + hash(i + 99) * 6) + '%')].join(
        ',',
      ) +
      ')'
    return (
      <div
        style={{
          ...c,
          transform: `rotate(${-4 + 2 * (1 - spring(t))}deg) scale(${0.86 + 0.14 * spring(t)})`,
          filter: 'drop-shadow(1px 15px 24px #0006)',
          clipPath: `inset(-50% ${100 * (1 - out(t, 0, 0.58))}% -50% -25%)`,
        }}
      >
        <div
          style={{
            position: 'relative',
            background: '#f4f1e8',
            padding: '62px 91px',
            clipPath: d,
            color: '#111216',
            fontSize: data.size ?? fit(text, 143, 1260),
            fontWeight: 875,
            ...(light ? typeset(data) : {}),
            letterSpacing: '-.055em',
            lineHeight: 1.22,
          }}
        >
          <i
            style={{
              position: 'absolute',
              background: color,
              top: '43%',
              height: '34%',
              left: '5%',
              width: 90 * out(t, 0.32, 1.14) + '%',
              transform: 'rotate(-1.3deg)',
            }}
          />
          <span style={{ position: 'relative' }}>{text}</span>
          <div
            style={{
              ...layer,
              backgroundImage: 'radial-gradient(#49381d56 .8px,transparent 1.5px)',
              backgroundSize: '4px 4px',
              opacity: 0.33,
            }}
          />
        </div>
      </div>
    )
  }
  const names = data.items ?? ['Intro', 'A-Roll', 'Detail', 'Outro']
  const a = data.values ?? names.map((_, i) => 0.6 + hash(i) * 1.58)
  const sum = a.reduce((u, v) => u + v, 0),
    p = progress * 1370
  return (
    <div style={{ ...c, width: 1370, paddingTop: 48 }}>
      {range(81).map((i) => (
        <i
          key={i}
          style={{
            position: 'absolute',
            left: (i / 80) * 1370,
            top: 0,
            height: i % 8 ? 9 : 21,
            background: ink,
            width: 2,
            opacity: 0.52,
          }}
        />
      ))}
      <div style={{ ...row, gap: 6 }}>
        {a.map((v, i) => (
          <div
            key={i}
            style={{
              position: 'relative',
              minWidth: 0,
              flex: v,
              borderRadius: 13,
              height: 187,
              overflow: 'hidden',
              outline: '1px solid #fff4',
              opacity: out(t, i * 0.06, 0.31 + i * 0.06),
            }}
          >
            <img
              src={(data.images ?? plates)[i % (data.images ?? plates).length]}
              alt=""
              style={{ ...layer, width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <div
              style={{
                ...layer,
                top: 'auto',
                ...(light ? { ...typeset(data), fontSize: 30 } : { font: '30px ' + mono }),
                padding: '16px 19px',
                color: ink,
                background: '#090711b6',
              }}
            >
              {names[i] ?? i + 1}
            </div>
          </div>
        ))}
      </div>
      <div
        style={{
          ...row,
          gap: 2,
          marginTop: 10,
          padding: '7px 12px',
          height: 83,
          background: color + '35',
          borderRadius: 12,
        }}
      >
        {range(265).map((i) => (
          <i
            key={i}
            style={{
              flex: 1,
              height: 6 + hash(i) * 65 * (0.56 + 0.44 * Math.sin(0.063 * i)),
              background: i / 265 < progress ? ink : color,
            }}
          />
        ))}
      </div>
      <div
        style={{
          position: 'absolute',
          left: p,
          top: -35,
          width: 3,
          height: 398,
          background: '#ff572e',
          boxShadow: '0 0 12px #000b',
        }}
      >
        <span
          style={{
            position: 'absolute',
            transform: 'translate(-50%,-100%)',
            background: '#ff572e',
            color: 'white',
            ...(light ? { ...typeset(data), fontSize: 25 } : { font: '25px ' + mono }),
            padding: '7px 15px',
            borderRadius: 9,
          }}
        >
          {(progress * sum).toFixed(2)} s
        </span>
      </div>
    </div>
  )
}
