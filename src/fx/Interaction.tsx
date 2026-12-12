import { lightSans, typeset, glide } from './TypeStyle.js'
import { type CSSProperties, useId } from 'react'
import { Place, row, mono, glass, layer } from '../Layout.js'
import { ease, hash, out, range, sat, smooth, spring } from '../motion.js'
import { Pointer, FocusBox } from '../Overlay.js'
import { objects } from './objects.js'
import { Surface } from '../WebGL.js'
import { positionAt } from '../Timeline.js'
import type { Frame } from './types.js'
import { fit } from './Titles.js'
const middle = { ...row, justifyContent: 'center' }
const τ = Math.PI * 2
export function Interaction(f: Frame) {
  const { t, id, w, h, color, ink, data, pointer, text, detail } = f
  const nonce = 'k' + useId().replace(/[^\w]/g, '')
  const enter = out(t, 0, 0.46),
    u = (t + 0.22) % 2.35
  const [mx, my] = pointer,
    cycle = (Math.sin(t * 2 - 1.44) + 1) * 0.5
  const base: CSSProperties = {
    ...glass,
    ...middle,
    position: 'relative',
    fontSize: 45,
    fontWeight: 590,
    letterSpacing: '-.03em',
    borderRadius: 34,
    opacity: enter,
    transform: 'scale(' + (0.86 + 0.14 * spring(t)) + ')',
  }
  if (id === 'assistant')
    return (
      <div
        style={{
          ...base,
          width: 942,
          height: 148,
          borderRadius: 99,
          background: 'linear-gradient(#24252a,#0a0a0b)',
          boxShadow: 'inset 0 2px 3px #fff3,0 18px 40px #000a,inset 0 -6px 8px #0009',
          gap: 22,
          padding: 15,
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 138,
            height: 138,
            borderRadius: '50%',
            boxShadow: '0 0 44px ' + color + '5a',
          }}
        >
          <Surface
            fragment={objects.plasma}
            width={Math.max(320, Math.ceil(144 * (data.scale ?? 1)))}
            height={Math.max(320, Math.ceil(144 * (data.scale ?? 1)))}
            zoom={1.34}
            t={t}
            color={color}
            background="transparent"
          />
        </div>
        <div style={{ width: 666, fontWeight: 420, fontSize: fit(text, 38, 628), color: '#ddd' }}>
          {Array.from(text)
            .slice(0, Math.floor(t * 10))
            .join('')}
          <span style={{ color, opacity: Math.sin(t * 12) > 0 ? 1 : 0.2 }}>│</span>
        </div>
        <div
          style={{
            ...middle,
            width: 91,
            height: 91,
            borderRadius: '100%',
            background: t > 1.4 ? 'white' : '#ffffff11',
            color: t > 1.4 ? 'black' : '#aaa',
          }}
        >
          ↑
        </div>
      </div>
    )
  if (id === 'effort') {
    const p = data.pointer ? sat(mx + 0.5) : 0.08 + 0.66 * ease(t, 0.24, 1.38) + 0.17 * ease(t, 1.62, 2.6)
    return (
      <div
        style={{
          ...base,
          width: 704,
          padding: '47px 48px 44px',
          flexDirection: 'column',
          alignItems: 'stretch',
          gap: 35,
          background: 'linear-gradient(141deg,#7371888a,#39334860)',
          borderRadius: 56,
        }}
      >
        <div style={{ ...row, fontSize: 39, gap: 18 }}>
          <span style={{ opacity: 0.58 }}>{text}</span>
          {detail}
          <span style={{ marginLeft: 'auto', font: '29px ' + mono }}>{Math.round(p * 100)}%</span>
        </div>
        <div
          style={{
            ...row,
            height: 73,
            padding: '0 30px',
            borderRadius: 99,
            justifyContent: 'space-between',
            background: `linear-gradient(90deg,${color} 0%,#fff0c8 ${p * 100}%,#10093261 ${p * 100 + 0.5}%)`,
            position: 'relative',
            boxShadow: 'inset 0 3px 7px #10092466,0 1px 2px #fff5',
          }}
        >
          {range(11).map((i) => (
            <i key={i} style={{ height: 10, width: 10, borderRadius: 12, background: '#ffffff90' }} />
          ))}
          <div
            style={{
              position: 'absolute',
              width: 96,
              height: 66,
              borderRadius: 77,
              background: '#fffcff',
              boxShadow: '0 4px 18px #34214070',
              left: p * 608,
            }}
          />
        </div>
        <div
          style={{ ...row, justifyContent: 'space-between', fontSize: 24, fontWeight: 460, opacity: 0.85 }}
        >
          <span>Faster</span>
          <span>Smarter</span>
        </div>
      </div>
    )
  }
  if (id === 'keys')
    return (
      <div
        style={{
          ...row,
          gap: 12,
          transform: 'perspective(1360px) rotateX(16deg) rotateZ(-8deg) rotateY(10deg)',
        }}
      >
        {(data.items ?? ['⇧', '⌘', 'K']).map((item, i) => {
          const p = spring(u, 0.32 + i * 0.21, 0.34) * (1 - smooth(u, 1.61, 1.98))
          return (
            <div
              key={i}
              style={{
                ...middle,
                position: 'relative',
                borderRadius: 47,
                background: `radial-gradient(ellipse at ${50 + mx * 110}% 100%, ${color}${p > 0.2 ? 'a8' : '44'}, transparent 80%),linear-gradient(130deg,#113253,#041028 65%)`,
                fontSize: 95,
                color: '#eefaff',
                width: 260,
                height: 260,
                transform: `translateY(${18 * p}px)`,
                boxShadow: `inset 0 0 0 3px #ffffff30,inset 0 0 ${20 + 55 * p}px ${color}99,0 ${24 - 18 * p}px 0 #061731,0 13px ${29 + 61 * p}px ${color}a0`,
              }}
            >
              {item}
              <span style={{ position: 'absolute', top: 25, right: 31, font: '19px ' + mono, opacity: 0.61 }}>
                0{i + 1}
              </span>
            </div>
          )
        })}
      </div>
    )
  if (id === 'electric' || id === 'laser') {
    const beam = id === 'laser',
      hw = 402,
      hh = 137,
      bend = 40
    const shape = (j: number) =>
      range(481)
        .map((i) => {
          const a = (τ * i) / 480,
            ca = Math.cos(a),
            sa = Math.sin(a),
            f = 1 / Math.max(Math.abs(ca), Math.abs(sa))
          const r =
            bend +
            5 * Math.sin(17 * a + t * 6) +
            4 * Math.sin(33 * a + t * 7) +
            hash(i + j * 83 + Math.floor(t * 24)) * 6
          return [(hw - bend) * ca * f + r * ca, (hh - bend) * sa * f + r * sa].join(',')
        })
        .join(' ')
    return (
      <div
        style={{
          ...base,
          width: hw * 2,
          height: hh * 2,
          fontSize: fit(text, 74, 746),
          boxShadow: beam
            ? 'inset 0 4px 1px #fff9,inset 0 24px 86px ' + color + '77,0 -10px 88px ' + color + '92'
            : glass.boxShadow,
        }}
      >
        {beam ? (
          <div
            style={{
              position: 'absolute',
              bottom: '100%',
              left: 50 + mx * 78 + '%',
              height: 810,
              width: 14,
              transform: 'translateX(-50%)',
              background: 'white',
              boxShadow: `0 0 12px 6px white,0 0 39px 22px ${color},0 0 169px 63px ${color}77`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: -396,
                bottom: -6,
                width: 804,
                height: 384,
                background: `radial-gradient(ellipse ${38 + 10 * cycle}% 60% at center bottom,#fff 0%,${color}cb 16%,transparent 88%)`,
              }}
            />
          </div>
        ) : (
          <svg
            width="804"
            height="274"
            viewBox="-402 -137 804 274"
            style={{ ...layer, overflow: 'visible', filter: 'drop-shadow(0 0 8px ' + color + ')' }}
          >
            {range(4).map((i) => (
              <polyline
                key={i}
                fill="none"
                stroke={i === 0 ? ink : color}
                strokeWidth={[2.2, 3, 9, 19][i]}
                opacity={[1, 0.75, 0.23, 0.09][i]}
                points={shape(i)}
              />
            ))}
          </svg>
        )}
        {text}
      </div>
    )
  }
  if (id === 'target') {
    const a = smooth(u, 0.27, 0.64) * (1 - smooth(u, 1.6, 2.22))
    const x = mx * 940 * (1 - a),
      y = -my * 780 * (1 - a)
    return (
      <div
        style={{
          ...middle,
          width: 424,
          height: 155,
          background: ink,
          color: '#141418',
          borderRadius: 76,
          fontSize: 54,
          fontWeight: 620,
          letterSpacing: '-.045em',
          position: 'relative',
          transform: 'scale(' + (1 - 0.063 * Math.exp(-(((u - 1.28) / 0.078) ** 2))) + ')',
        }}
      >
        {text} ↗
        <Place at={[0.5 + x / 424, 0.5 + y / 155]} scale={0.66}>
          <FocusBox t={2} width={87 + 675 * a} height={87 + 286 * a} color={color} radius={23} />
        </Place>
        <Place at={[0.75 + x / 420, 0.63 + y / 155]} scale={1.17}>
          <Pointer t={u} press={1.28} color="#16161e" />
        </Place>
      </div>
    )
  }
  if (id === 'sparks' || id === 'heart') {
    const like = id === 'heart',
      s = like ? u - 0.64 : (t + 0.18) % 0.86
    const p = out(s, 0, 0.7)
    return (
      <div style={{ ...middle, position: 'relative' }}>
        {like && (
          <div style={{ ...base, width: 316, height: 147, gap: 25, borderRadius: 53 }}>
            <svg
              width={85}
              height={80}
              viewBox="0 0 100 90"
              style={{ transform: 'scale(' + (1 + 0.5 * Math.sin(sat(s / 0.46) * Math.PI)) + ')' }}
            >
              <path
                d="M50 86 L11 46 C-20 6 25 -14 50 14 C76 -14 121 6 89 46Z"
                fill={s >= 0 ? color : '#9e9ea6'}
              />
            </svg>
            <span style={{ fontSize: 57, fontVariantNumeric: 'tabular-nums' }}>
              {(data.amount ?? 128) + Number(s >= 0)}
            </span>
          </div>
        )}
        <svg
          width="800"
          height="800"
          viewBox="-400 -400 800 800"
          style={{ position: 'absolute', overflow: 'visible', marginLeft: like ? -198 : 0 }}
        >
          {range(17).map((i) => {
            const r = p * (170 + 138 * hash(i))
            return (
              <path
                key={i}
                transform={'rotate(' + (i * 360) / 17 + ')'}
                d={`M0 ${r} v${(1 - p) * 93 + 9}`}
                strokeLinecap="round"
                strokeWidth={9 * (1 - p) + 1}
                stroke={i % 3 ? color : ink}
                opacity={smooth(s, 0, 0.05) * (1 - smooth(s, 0.15, 0.59))}
              />
            )
          })}
          {!like && <circle r={p * 219} fill="none" stroke={color} opacity={1 - p} strokeWidth={5} />}
        </svg>
      </div>
    )
  }
  if (id === 'dock') {
    const labels = data.items ?? ['⌘', '✳', '☀', 'F', '◎', '↗', '♪']
    return (
      <div style={{ ...base, gap: 13, padding: 22, borderRadius: 54, alignItems: 'flex-end' }}>
        {labels.map((s, i) => {
          const z = Math.exp(-(((i - (mx + 0.5) * (labels.length - 1)) / 0.83) ** 2)),
            d = 112 + 79 * z
          return (
            <div
              key={i}
              style={{
                ...middle,
                width: d,
                height: d,
                marginTop: 112 - d,
                background: `linear-gradient(143deg,#ffffff66,transparent 62%),${[color, '#ff6236', '#17be77', '#322bd1', '#de457c', '#313137', '#7924fb'][i % 7]}`,
                fontSize: d * 0.52,
                fontWeight: 600,
                borderRadius: d * 0.26,
                boxShadow: 'inset 0 3px 3px #fff6,0 13px 26px #0005',
                transform: `translateY(${-23 * z}px)`,
              }}
            >
              {s}
            </div>
          )
        })}
      </div>
    )
  }
  if (id === 'folder') {
    const q = spring(t, 0.26, 0.92) * (1 - smooth(t, 3.1, 3.68))
    return (
      <div
        style={{
          width: 529,
          height: 342,
          borderRadius: 40,
          background: color,
          position: 'relative',
          boxShadow: '0 20px 50px #0003',
        }}
      >
        <div
          style={{
            position: 'absolute',
            bottom: '94%',
            width: 245,
            height: 75,
            borderRadius: '36px 54px 0 0',
            background: color,
          }}
        />
        {(data.items ?? ['01  /  Audio', '02  /  Stills', '03  /  Footage']).map((s, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: 12,
              left: 41,
              width: 390,
              height: 244,
              padding: '25px 27px',
              background: ['#d7d9e1', '#fff', '#efefec'][i % 3],
              fontSize: 28,
              borderRadius: 18,
              color: '#101015',
              boxShadow: '0 2px 15px #0003',
              transform: `translate(${(i - 1) * 111 * q}px,${-(140 - 38 * i) * q}px) rotate(${(i - 1) * 13 * q}deg)`,
            }}
          >
            {s}
          </div>
        ))}
        <div
          style={{
            ...layer,
            ...middle,
            top: 44,
            color: '#fff',
            background: 'linear-gradient(125deg,#ffffff7a,transparent 70%),' + color,
            borderRadius: 37,
            boxShadow: 'inset 0 2px 3px #fff8',
            fontSize: 53,
            fontWeight: 600,
            transformOrigin: 'bottom center',
            transform: 'perspective(800px) rotateX(' + -32 * q + 'deg)',
          }}
        >
          {text}
        </div>
      </div>
    )
  }
  if (id === 'haptic' && lightSans(data)) {
    const v = glide((t * (data.design?.motion ?? 1)) / f.duration)
    const count = data.amount ?? 100
    const n = 144
    const label = text || String(Math.round(count * v))
    return (
      <div style={{ ...middle, ...typeset(data), position: 'relative', width: 628, height: 628, color: ink }}>
        <svg style={{ ...layer }} viewBox="-314 -314 628 628" width={628} height={628}>
          {range(n).map((i) => {
            const delta = i - v * n
            const near = Math.exp(-((delta / 6) ** 2))
            return (
              <line
                key={i}
                transform={`rotate(${(i * 360) / n})`}
                x1={0}
                x2={0}
                y1={-273 - 11 * near}
                y2={-239 + 28 * near}
                stroke={color}
                strokeWidth={3.35}
                strokeLinecap="round"
                strokeOpacity={0.15 + 0.85 * smooth(-delta, -0.7, 0.62)}
              />
            )
          })}
        </svg>
        <span style={{ fontSize: fit(label, 117, 348), fontVariantNumeric: 'tabular-nums' }}>{label}</span>
        {(detail || !text) && (
          <span style={{ ...typeset(data, -0.021), fontSize: 42, marginLeft: 7, opacity: 0.82 }}>
            {detail || '%'}
          </span>
        )}
      </div>
    )
  }
  if (id === 'haptic') {
    const v = smooth(t, 0, 2.61)
    return (
      <div style={{ ...middle, position: 'relative', width: 536, height: 536 }}>
        <svg width="534" height="534" viewBox="-267 -267 534 534" style={{ position: 'absolute' }}>
          {range(96).map((i) => {
            const z = 59 * Math.exp(-(((i - v * 96) / 3.6) ** 2))
            return (
              <line
                key={i}
                transform={`rotate(${i * 3.75})`}
                x1={0}
                x2={0}
                y1={-216 - z * 0.3}
                y2={-185 + z * 0.55}
                stroke={color}
                strokeOpacity={i / 96 < v ? 1 : 0.16}
                strokeWidth={6}
                strokeLinecap="round"
              />
            )
          })}
        </svg>
        <span
          style={{
            fontSize: 99,
            fontVariantNumeric: 'tabular-nums',
            letterSpacing: '-.07em',
            fontWeight: 520,
          }}
        >
          {Math.round(v * (data.amount ?? 100))}
          <small style={{ fontSize: 41 }}>%</small>
        </span>
      </div>
    )
  }
  if (id === 'scan')
    return (
      <div style={{ position: 'relative' }}>
        <FocusBox t={t} width={367} height={367} radius={49} color={t > 1.6 ? color : ink} />
        <svg
          width={367}
          height={367}
          viewBox="0 0 360 360"
          strokeWidth={13}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          style={{ ...layer, overflow: 'visible' }}
        >
          <path
            d="M97 114v31M263 114v31M184 115v85h-22M119 236Q180 296 244 236"
            opacity={1 - smooth(t, 1.38, 1.66)}
            stroke={ink}
          />
          <path
            d="M86 176l68 68 126-135"
            stroke={color}
            pathLength="1"
            strokeDasharray={1}
            strokeDashoffset={1 - out(t, 1.61, 2.12)}
          />
          <path
            d="M-18 0H378"
            stroke={color}
            strokeWidth={6}
            transform={'translate(0 ' + (180 - 168 * Math.cos(t * 5)) + ')'}
            opacity={1 - smooth(t, 1.38, 1.62)}
            style={{ filter: 'drop-shadow(0 0 20px ' + color + ')' }}
          />
        </svg>
      </div>
    )
  if (id === 'command')
    return (
      <div
        style={{
          ...base,
          display: 'block',
          width: 948,
          height: 286,
          padding: 48,
          fontFamily: mono,
          letterSpacing: 0,
          fontWeight: 460,
        }}
      >
        <div style={{ ...row, gap: 15, marginBottom: 62 }}>
          {['#ff685d', '#ffc35d', '#23d082'].map((c) => (
            <b key={c} style={{ background: c, width: 24, height: 24, borderRadius: 28 }} />
          ))}
        </div>
        <div style={{ fontSize: fit(text, 44, 822) }}>
          <span style={{ color }}>❯ </span>
          {text.slice(0, Math.floor(t * 13))}
          {Math.sin(t * 16) > 0 ? '▍' : ''}
        </div>
        <div style={{ fontSize: 38, marginTop: 29, color, opacity: smooth(t, 1.56, 1.91) }}>✓ {detail}</div>
      </div>
    )
  if (id === 'crosshair')
    return (
      <div style={{ width: w, height: h, position: 'relative', color }}>
        <div style={{ ...layer, left: (mx + 0.5) * w, width: 1, background: color, opacity: 0.9 }} />
        <div style={{ ...layer, top: (0.5 - my) * h, height: 1, background: color }} />
        <Place at={[0.5 + mx, 0.5 - my]}>
          <div style={{ width: 67, height: 67, border: '3px solid ' + color, borderRadius: 99 }} />
        </Place>
        <Place at={[0.5 + mx, 0.5 - my + 0.076]}>
          <span style={{ font: '23px ' + mono, background: '#101015', padding: 9 }}>
            {Math.round(w * (mx + 0.5))} × {Math.round(h * (0.5 - my))}
          </span>
        </Place>
      </div>
    )
  const gel = id === 'liquid-dots'
  const path = (u: number) => {
    const p = positionAt(
      u,
      data.pointer,
      [0.5 + 0.31 * Math.sin(u * 2.48), 0.5 + 0.19 * Math.sin(u * 3.7)],
      data.ease,
    )
    return [(p[0] - 0.5) * w, (p[1] - 0.5) * h]
  }
  return (
    <svg
      width={w}
      height={h}
      viewBox={[-w / 2, -h / 2, w, h].join(' ')}
      style={{ display: 'block', overflow: 'visible' }}
    >
      {gel ? (
        <>
          <defs>
            <filter id={nonce} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="26" />
              <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
            </filter>
          </defs>
          <g filter={'url(#' + nonce + ')'}>
            {range(14).map((i) => (
              <circle
                key={i}
                cx={Math.sin(t * 1.34 + i * 1.51) * (124 + 17 * i)}
                cy={Math.cos(t * 1.89 + i * 0.56) * 187}
                r={39 + 63 * hash(i)}
                fill={i % 2 ? color : ink}
              />
            ))}
          </g>
        </>
      ) : (
        range(11).map((j) => (
          <polyline
            key={j}
            stroke={j % 2 ? color : ink}
            strokeOpacity={1 - 0.047 * j}
            strokeWidth={9 - j * 0.64}
            strokeLinecap="round"
            fill="none"
            points={range(95)
              .map((i) => {
                const [x, y] = path(t - 0.0053 * i - 0.012 * j)
                return [x, y + Math.sin(i * 0.043) * j * 8].join(',')
              })
              .join(' ')}
          />
        ))
      )}
    </svg>
  )
}
