import { type CSSProperties, useId } from 'react'
import { registerShot } from '../../src/fx/Extensions'
import { Surface } from '../../src/WebGL'
import { face } from '../../src/fx/Rig'
import { optical } from './Prism'
import type { Frame } from '../../src/fx/types'
import { mono, serif, sans, layer, row, Mark } from '../../src/Layout'
import { hash, out, smooth, range, ease } from '../../src/motion'
import { fit } from '../../src/fx/Titles'
import { cine } from '../../src/fx/Container'

function Prism(f: Frame) {
  return (
    <div style={{ width: f.w, height: f.h, position: 'relative' }}>
      <Surface
        width={f.width}
        height={f.height}
        t={f.t}
        exposure={f.data.intensity ?? 1}
        fragment={optical}
        zoom={f.h > f.w ? 0.57 : 1}
        color={f.color}
        roll={0}
      />
    </div>
  )
}
const middle = { ...row, justifyContent: 'center' }
function Headline({ t, text, detail, ink, color, w, data }: Frame) {
  const d = data.design,
    size = data.size ?? fit(text, 175, w * 0.84),
    a = Array.from(text)
  const left = data.amount === 1
  const spacing = d?.tracking ?? -0.053
  return (
    <div
      style={{
        position: 'relative',
        textAlign: left ? 'left' : 'center',
        fontFamily: face(d),
        color: ink,
        filter: 'drop-shadow(0 7px 24px #0006)',
        textShadow: data.intensity ? '0 4px 16px #000c, 0 1px 55px #000e' : undefined,
      }}
    >
      {detail && (
        <div
          style={{
            ...row,
            gap: 22,
            justifyContent: left ? 'flex-start' : 'center',
            font: '480 ' + Math.min(size * 0.32, 29) + 'px ' + mono,
            letterSpacing: '.105em',
            marginBottom: size * 0.24,
            opacity: out(t, 0.05, 0.61),
            transform: 'translateY(' + (1 - out(t, 0.05, 0.61)) * 12 + 'px)',
          }}
        >
          <span style={{ width: 55, height: 3, background: color }} />
          {detail}
        </div>
      )}
      <div
        style={{
          position: 'relative',
          fontSize: size,
          fontWeight: data.weight ?? d?.weight ?? 565,
          lineHeight: 1.21,
          letterSpacing: spacing + 'em',
          whiteSpace: 'pre',
        }}
      >
        {a.map((s, i) => {
          const j = Math.min(0.48, (0.38 * i) / a.length),
            k = out(t, j, 0.79 + j)
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                transform: `translateY(${(1 - k) * 0.43}em) scale(${1 + 0.12 * (1 - k)})`,
                opacity: k,
                filter: k < 0.999 ? `blur(${(1 - k) * 0.115}em)` : undefined,
                color: data.values?.includes(i) ? color : ink,
              }}
            >
              {s}
            </span>
          )
        })}
      </div>
    </div>
  )
}
function Session({ t, progress, data, ink, color }: Frame) {
  const names = data.items ?? ['起点', '切掉停顿', '跟随放大', '高亮关键词', '加图解', '音乐压低', '转成竖版']

  const k = out(t, 0, 1)
  return (
    <div
      style={{
        width: 2360,
        height: 1020,
        position: 'relative',
        transformStyle: 'preserve-3d',
        color: ink,
        fontFamily: mono,
      }}
    >
      {range(91).map((i) => (
        <span
          key={i}
          style={{
            ...layer,
            left: i * 26,
            height: i % 10 ? 9 : 22,
            width: 2,
            background: '#7f8998',
            opacity: 0.73,
          }}
        >
          {i % 10 === 0 && (
            <span style={{ position: 'absolute', top: 33, fontSize: 23, opacity: 0.67 }}>
              00　{String(i / 10).padStart(2, '0')}
            </span>
          )}
        </span>
      ))}
      {names.map((s, i) => {
        const z = out(t, i * 0.089, 0.71 + i * 0.089)
        return (
          <div
            key={i}
            style={{
              ...row,
              top: 95 + i * 125,
              height: 112,
              width: 2300,
              position: 'absolute',
              gap: 14,
              transform: `translate3d(${(1 - z) * 348 + (i % 2) * 65}px,0,${i * 18}px)`,
              opacity: z,
            }}
          >
            {range(7).map((j) => {
              const a = hash(i * 45 + j),
                c = a < 0.31 ? '#637ea9' : a < 0.59 ? '#7da798' : a < 0.83 ? '#c39868' : color
              return (
                <div
                  key={j}
                  style={{
                    position: 'relative',
                    overflow: 'hidden',
                    height: '100%',
                    borderRadius: 10,
                    border: '1px solid ' + c + 'e8',
                    flex: 0.43 + a * 1.9,
                    background: 'linear-gradient(105deg,' + c + '5c,' + c + '25)',
                    boxShadow: '0 12px 32px #0006',
                  }}
                >
                  <div style={{ padding: '14px 20px', fontSize: 30, letterSpacing: '-.03em', color: ink }}>
                    {j % 3 === i % 3 ? s : (i % 2 ? 'V' : 'A') + '0' + (i + 1) + '　/　0' + (j + 1)}
                  </div>
                  <div style={{ ...row, ...layer, bottom: 14, top: 61, gap: 4, paddingLeft: 12 }}>
                    {range(75).map((m) => (
                      <i
                        key={m}
                        style={{
                          background: c,
                          opacity: 0.79,
                          width: 3,
                          flexShrink: 0,
                          height: 3 + 32 * hash(m + 1 + i * j),
                        }}
                      />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )
      })}
      <div
        style={{
          ...layer,
          width: 7,
          height: 1080,
          background: color,
          opacity: k,
          boxShadow: '0 0 30px ' + color,
          transform: `translateX(${(progress * 0.44 + 0.27) * 2300}px) translateZ(164px)`,
        }}
      />
    </div>
  )
}
function Ray({ t, data, color, ink, text, detail }: Frame) {
  const key = useId()
  const n = data.amount ?? 1.5,
    deg = data.values?.[0] ?? 45,
    deg2 = (Math.asin(Math.sin((Math.PI * deg) / 180) / n) * 180) / Math.PI
  const axis = (angle: number, r: number) => [
    Math.sin((angle * Math.PI) / 180) * r,
    Math.cos((angle * Math.PI) / 180) * r,
  ]
  const top = axis(deg, 578),
    lower = axis(deg2, 526),
    k = out(t, 0.06, 0.83),
    j = out(t, 0.64, 1.55)
  const arc = (a: number, r: number) => 'M0 ' + r + ' A ' + r + ' ' + r + ' 0 0 0 ' + axis(a, r).join(' ')
  const f = face(data.design)
  return (
    <svg
      width="1540"
      height="966"
      viewBox="-770 -483 1540 966"
      style={{ display: 'block', overflow: 'visible', fontFamily: f }}
    >
      <defs>
        <linearGradient id={key} x2="0" y2="1">
          <stop stopColor={color} stopOpacity=".23" />
          <stop offset="1" stopColor={color} stopOpacity=".02" />
        </linearGradient>
      </defs>
      <rect x="-760" y="0" width="1520" height="480" fill={'url(#' + key + ')'} rx="8" />
      <path d="M-760 0H760" stroke={ink} strokeWidth="2" opacity=".63" />
      <path d="M0 -427V427" stroke={ink} strokeWidth="2" opacity=".48" strokeDasharray="8 12" />
      <path
        d={'M' + -top[0] + ' ' + -top[1] + 'L0 0L' + lower.join(' ')}
        pathLength="2"
        stroke={color}
        strokeWidth="8"
        strokeDasharray={k + j + ' 3'}
        strokeLinecap="round"
        fill="none"
        style={{ filter: 'drop-shadow(0 0 13px ' + color + '97)' }}
      />
      <circle r={12} fill={ink} opacity={k} />
      {[deg, deg2].map((a, i) => (
        <g key={i} opacity={i ? j : k}>
          <path d={arc(a, 160)} transform={i ? '' : 'rotate(180)'} fill="none" stroke={ink} strokeWidth="3" />
          <text
            x={i ? 91 : -116}
            y={i ? 355 : -230}
            fontSize={57}
            letterSpacing={-2}
            textAnchor="middle"
            fill={ink}
          >
            {i ? a.toFixed(1) : a}°
          </text>
          <text
            x={i ? -698 : 680}
            y={i ? 102 : -79}
            textAnchor={i ? 'start' : 'end'}
            fontSize={42}
            fill={ink}
          >
            {i ? detail || '玻璃' : text || '空气'}
          </text>
          <text
            x={i ? -698 : 680}
            y={i ? 159 : -28}
            textAnchor={i ? 'start' : 'end'}
            fontSize={30}
            opacity=".6"
            fill={ink}
            fontFamily={mono}
          >
            {i ? 'n = ' + n.toFixed(2) : 'n = 1.00'}
          </text>
        </g>
      ))}
    </svg>
  )
}
function Split({ t, progress, data, w, h }: Frame) {
  const imgs = data.images ?? cine
  const n = imgs.length
  const k = out(t, 0, 0.74),
    p = smooth(progress, 0.64, 1)
  return (
    <div style={{ width: w, height: h, ...middle, gap: 10, overflow: 'hidden' }}>
      {imgs.map((img, i) => {
        const a = out(t, i * 0.06, 0.74 + i * 0.06)
        const zoom = 0.9 + 0.17 * a
        return (
          <div
            key={i}
            style={{
              width: w / n - 9,
              height: h * 0.82,
              position: 'relative',
              overflow: 'hidden',
              transform: `translateY(${(1 - a) * h * (i % 2 ? -1 : 1)}px)`,
              opacity: k,
            }}
          >
            <img
              alt=""
              src={img}
              style={{
                ...layer,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: 'scale(' + (zoom + p * 0.35) + ')',
              }}
            />
          </div>
        )
      })}
    </div>
  )
}
function Sigil({ t, text, detail, ink, color, data }: Frame) {
  const k = out(t, 0, 0.74)
  return (
    <div style={{ position: 'relative', opacity: k }}>
      <div style={{ ...row, gap: 39, transform: 'scale(' + (0.89 + 0.11 * k) + ')', color: ink }}>
        <Mark size={254} progress={k} color={color} />
        <div style={{ font: '585 263px/1.16 ' + sans, letterSpacing: '-.083em' }}>{text || 'Forma'}</div>
        <span
          style={{
            font: 'italic 400 144px ' + serif,
            alignSelf: 'flex-start',
            marginTop: 15,
            marginLeft: 15,
            opacity: out(t, 0.28, 0.97),
          }}
        >
          {detail || '03'}
        </span>
      </div>
      {data.items && (
        <div
          style={{
            font: '28px ' + mono,
            position: 'absolute',
            top: '117%',
            letterSpacing: '.16em',
            color: ink,
            textAlign: 'center',
            width: '100%',
            opacity: out(t, 0.48, 1.14),
          }}
        >
          {data.items[0]}
        </div>
      )}
    </div>
  )
}
registerShot('x:prism', Prism)
registerShot('x:session', Session)
registerShot('x:headline', Headline)
registerShot('x:ray', Ray)
registerShot('x:split', Split)
registerShot('x:sigil', Sigil)

function Edition(f: Frame) {
  const { w, h, ink, color, data, t, text, detail } = f
  const d = data.design ?? {},
    portrait = h > w,
    print = d.face === 'serif',
    tech = d.face === 'mono'
  const w0 = portrait ? 1080 : Math.min(w, 2560),
    h0 = portrait ? 1920 : 1080
  const labels = data.items ?? ['光为什么', '会转弯？']
  const px = portrait ? 150 : Math.min(177, w0 * 0.08)
  const k = out(t, 0, 0.69)
  const art: CSSProperties = {
    position: 'absolute',
    left: portrait ? '50%' : '73%',
    top: portrait ? '66%' : '50%',
    transform: 'translate(-50%,-50%) scale(' + (portrait ? 0.59 : w0 / 2990) + ')',
  }
  const grid = tech
    ? `linear-gradient(${ink}11 1px,transparent 1px),linear-gradient(90deg,${ink}11 1px,transparent 1px)`
    : undefined
  return (
    <div
      style={{
        width: w,
        height: h,
        position: 'relative',
        overflow: 'hidden',
        color: ink,
        background: d.background ?? '#08090c',
      }}
    >
      <div
        style={{
          ...layer,
          background: tech
            ? grid
            : print
              ? 'radial-gradient(#49361e1e .8px,transparent 1px)'
              : 'radial-gradient(ellipse at 70% 60%,#29304b73,transparent 62%)',
          backgroundSize: tech ? '60px 60px' : print ? '4px 4px' : '100%',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: w0,
          height: h0,
          transform: 'translate(-50%,-50%)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: '7%',
            right: '7%',
            top: '8%',
            font: '32px ' + mono,
            letterSpacing: '.09em',
            borderTop: print ? '4px solid ' + ink : 'none',
            paddingTop: 21,
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ color }}>
            {tech ? '[ OPTICS / 01 ]' : print ? 'Vol.  01    /    Optics' : 'LIGHT    /    01'}
          </span>
          <span>{detail || 'REFRACTION'}</span>
        </div>
        <div
          style={{
            position: 'absolute',
            left: '7%',
            top: portrait ? '17%' : '25%',
            transform: 'translateY(' + 40 * (1 - k) + 'px)',
            opacity: k,
          }}
        >
          {labels.map((s, i) => (
            <div
              key={i}
              style={{
                fontFamily: print ? '"Songti SC", Songti, serif' : tech ? mono : sans,
                fontSize: fit(s, px, portrait ? 936 : w0 * 0.392),
                fontWeight: print ? 610 : tech ? 520 : 740,
                letterSpacing: (d.tracking ?? -0.04) + 'em',
                lineHeight: 1.16,
                color: i ? color : ink,
              }}
            >
              {s}
            </div>
          ))}
          <div style={{ font: print ? 'italic 75px ' + serif : '48px ' + mono, marginTop: 43 }}>
            n₁ sin θ₁ = n₂ sin θ₂
          </div>
        </div>
        <div style={art}>
          <Ray {...f} text="空气" detail="玻璃" t={t + 0.32} />
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: '7%',
            left: '7%',
            right: '7%',
            borderTop: '2px solid ' + ink + '52',
            paddingTop: 27,
            font: '32px ' + face(d),
            letterSpacing: '.02em',
          }}
        >
          {text || '从空气斜射入玻璃，光线偏向法线。'}
        </div>
      </div>
    </div>
  )
}
function Wall(f: Frame) {
  const { w, h, progress: q, t } = f
  const zoom = 1.9 - 1.07 * ease(q, 0, 0.93)
  return (
    <div style={{ width: w, height: h, position: 'relative', perspective: 2330, overflow: 'hidden' }}>
      <div
        style={{
          ...layer,
          transform: `scale(${zoom}) rotateX(${14 * (1 - q)}deg) rotateZ(${(1 - q) * -11}deg)`,
        }}
      >
        {range(45).map((i) => {
          const x = (i % 9) - 4,
            y = Math.floor(i / 9) - 2
          return (
            <img
              key={i}
              alt=""
              src={cine[(i * 11 + Math.floor(i / 9) * 3) % cine.length]}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: 496,
                height: 283,
                borderRadius: 13,
                objectFit: 'cover',
                opacity: 0.26 + 0.71 * smooth(q, 0.09, 0.75),
                transform: `translate(-50%,-50%) translate(${x * 522 + 121 * Math.sin(0.65 * t + y)}px,${y * 309}px)`,
              }}
            />
          )
        })}
      </div>
      <div style={{ ...layer, background: 'radial-gradient(ellipse,#000e 2%,#0008 44%,#0005)' }} />
    </div>
  )
}
registerShot('x:edition', Edition)
registerShot('x:wall', Wall)
