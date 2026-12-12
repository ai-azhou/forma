import { lightSans, typeset, glide } from './TypeStyle.js'
import { useId, useLayoutEffect, useRef } from 'react'
import { mono, glass, layer, row } from '../Layout.js'
import { plates } from './plates.js'
import { glyphs } from '../Type.js'
import { ease, out, spring, sat, smooth, range, hash } from '../motion.js'
import { fit } from './Titles.js'
import type { Frame } from './types.js'
const middle = { ...row, justifyContent: 'center' }
export function Micro({
  id,
  t,
  progress,
  color,
  ink,
  data,
  pointer: [mx, my],
  text,
  detail,
  duration,
}: Frame) {
  const uid = 'micro' + useId().replace(/\W/g, '')
  const intro = out(t, 0, 0.39)
  if (id === 'thinking' || id === 'checklist') {
    const ai = id === 'thinking'
    const steps =
      data.items ??
      (ai
        ? ['Reading the brief', 'Choosing a composition', 'Lighting the scene', 'Rendering frames']
        : ['整理素材', '确定节奏', '输出视频'])
    const u = progress * 1.3 * steps.length
    return (
      <div
        style={{
          position: 'relative',
          width: 808,
          fontSize: 48,
          fontWeight: 455,
          letterSpacing: '-.025em',
          color: ink,
          opacity: intro,
        }}
      >
        {ai && (
          <div style={{ ...row, gap: 25, marginBottom: 35, fontWeight: 560 }}>
            <span style={{ transform: 'rotate(' + t * 96 + 'deg)', color }}>✳</span>
            <span
              style={{
                backgroundImage: `linear-gradient(110deg,${ink}80 36%,${ink} 48%,${ink}80 58%)`,
                backgroundSize: '290% 100%',
                backgroundPosition: ((t * 0.53) % 1) * -157 + '% 0',
                backgroundClip: 'text',
                color: 'transparent',
              }}
            >
              {u >= steps.length ? 'Done' : text + '…'}
            </span>
            <span style={{ font: '34px ' + mono, opacity: 0.54 }}>
              {Math.min(t, (data.duration ?? 4) / 1.3).toFixed(1)}s
            </span>
          </div>
        )}
        {steps.map((s, i) => {
          const k = smooth(u, i + 0.73, i + 1),
            active = u >= i && u < i + 1,
            h = ai ? 42 : 71,
            check = spring((u - i - 0.7) * 0.91)
          return (
            <div
              key={i}
              style={{
                ...row,
                margin: '26px 0',
                marginLeft: ai ? 63 : 100,
                gap: 26,
                opacity: ai ? out(u, i, i + 0.31) : 1,
                transform: ai ? 'translateY(' + 22 * (1 - out(u, i, i + 0.31)) + 'px)' : 'none',
              }}
            >
              <div
                style={{
                  ...middle,
                  width: h,
                  height: h,
                  border: ai ? 'none' : '3px solid ' + ink + '66',
                  borderRadius: 18,
                  background: ai
                    ? 'transparent'
                    : color +
                      Math.round(255 * k)
                        .toString(16)
                        .padStart(2, '0'),
                  transform: 'scale(' + (1 + 0.17 * Math.sin(k * Math.PI)) + ')',
                }}
              >
                {active && ai ? (
                  <i
                    style={{
                      background: color,
                      width: 12,
                      height: 12,
                      borderRadius: 10,
                      boxShadow: '0 0 ' + (21 + 12 * Math.sin(t * 17)) + 'px 6px ' + color,
                    }}
                  />
                ) : (
                  <svg
                    width={h * 0.8}
                    height={h * 0.8}
                    viewBox="0 0 50 50"
                    style={{ transform: 'scale(' + check + ')' }}
                  >
                    <path
                      d="M8 27L20 38L42 12"
                      stroke={ai ? color : '#111116'}
                      fill="none"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      pathLength="1"
                      strokeDasharray={k + ' 2'}
                    />
                  </svg>
                )}
              </div>
              <span
                style={{
                  fontSize: fit(s, ai ? 39 : 58, 609),
                  lineHeight: 1.24,
                  position: 'relative',
                  opacity: 1 - 0.51 * k,
                }}
              >
                {s}
                {!ai && (
                  <i style={{ ...layer, height: 4, top: '50%', background: ink, width: k * 100 + '%' }} />
                )}
              </span>
            </div>
          )
        })}
      </div>
    )
  }
  if (id === 'slots') {
    const chars = glyphs(text)
    return (
      <div style={{ ...row, gap: 15, transform: 'scale(' + Math.min(1, 7 / chars.length) + ')' }}>
        {chars.map((c, i) => {
          const u = t - 0.15 - i * 0.184,
            k = out(u, 0, 0.25),
            hit = Math.sin(k * Math.PI),
            focus = u < 0 && u > -0.184
          return (
            <div
              key={i}
              style={{
                ...middle,
                background: '#24252a',
                borderRadius: 30,
                width: 143,
                height: 179,
                font: '530 86px ' + mono,
                transform: 'scale(' + (1 - 0.084 * hit) + ')',
                boxShadow:
                  'inset 0 1px 0 #fff2,0 0 0 4px ' +
                  (focus ? color : '#ffffff09') +
                  ',0 0 ' +
                  hit * 47 +
                  'px ' +
                  color +
                  '44',
                color: ink,
              }}
            >
              <span
                style={{
                  opacity: k,
                  filter: 'blur(' + (1 - k) * 13 + 'px)',
                  transform: 'translateY(' + (1 - spring(u, 0, 0.38)) * -36 + 'px)',
                }}
              >
                {c}
              </span>
              {focus && <span style={{ position: 'absolute', height: 84, width: 5, background: color }} />}
            </div>
          )
        })}
      </div>
    )
  }
  if (id === 'liquid-level') {
    const percent = (data.amount ?? 66) * out(t, 0, 1.58)
    const line = 660 - 6.6 * percent,
      k = t * 6.4
    const d = `M0 ${line} Q95 ${line + Math.sin(k) * (9 + 80 * Math.exp(-1.1 * t))} 172 ${line} T344 ${line} V680 H0 Z`
    return (
      <svg
        width={344}
        height={660}
        viewBox="0 0 344 660"
        style={{ display: 'block', filter: 'drop-shadow(0 19px 31px #0005)' }}
      >
        <defs>
          <clipPath id={uid}>
            <rect width="344" height="660" rx="83" />
          </clipPath>
          <clipPath id={uid + 's'}>
            <path d={d} />
          </clipPath>
        </defs>
        <g clipPath={'url(#' + uid + ')'}>
          <rect width="344" height="660" fill="#252528" />
          {range(9).map((i) => (
            <path
              key={i}
              d={`M344 ${66 + i * 66}h-${i % 2 === 0 ? 52 : 28}`}
              stroke="#777"
              opacity=".5"
              strokeWidth="3"
            />
          ))}
          {[false, true].map((on) => (
            <g key={String(on)} clipPath={on ? 'url(#' + uid + 's)' : undefined}>
              {on && <rect width="344" height="660" fill={color} />}
              <text
                x="172"
                y={Math.min(591, line + 91)}
                fontSize="54"
                textAnchor="middle"
                fontWeight="585"
                fill={on ? '#1a1b1e' : ink}
              >
                {Math.round(percent)}%
              </text>
            </g>
          ))}
        </g>
      </svg>
    )
  }
  if (id === 'refine') {
    const sharp = progress > 0.83,
      u = ease(progress, 0.13, 0.87),
      src = data.images?.[0] ?? plates[15],
      size = Math.round(13 + 120 * u)
    return (
      <div
        style={{
          ...glass,
          width: 900,
          height: 647,
          borderRadius: 49,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Mosaic src={src} size={size} />
        <img
          src={src}
          alt=""
          style={{
            ...layer,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: smooth(progress, 0.49, 0.83),
          }}
        />
        <div
          style={{
            ...layer,
            top: ((t * 0.79) % 1) * 135 - 19 + '%',
            height: 5,
            opacity: sharp ? 0 : 1,
            background: 'linear-gradient(90deg,transparent,#fffd,transparent)',
            boxShadow: '0 0 45px #fff',
          }}
        />
        <div
          style={{
            ...row,
            gap: 12,
            position: 'absolute',
            bottom: 29,
            left: 29,
            padding: '19px 28px',
            fontSize: 30,
            borderRadius: 80,
            background: '#0b0b0cdf',
            color: ink,
          }}
        >
          <span style={{ color, transform: 'rotate(' + (sharp ? 0 : t * 180) + 'deg)' }}>
            {sharp ? '✓' : '✳'}
          </span>
          {sharp ? 'Ready' : u > 0.35 ? detail : text}
        </div>
      </div>
    )
  }
  if (id === 'ticket') {
    const k = ease(progress, 0.37, 0.64)
    const mask = 'radial-gradient(circle at 0% 50%, transparent 11px, black 12px) 0 0/100% 39px repeat-y'
    return (
      <div
        style={{
          ...row,
          perspective: 1480,
          transform: `rotate(${-7 + 4 * Math.sin(t * 1.41)}deg) scale(${0.84 + 0.16 * spring(t)})`,
          opacity: intro,
          filter: 'drop-shadow(0 33px 55px #0008)',
        }}
      >
        {[0, 1].map((i) => (
          <div
            key={i}
            style={{
              width: i ? 337 : 711,
              height: 468,
              background: i ? '#272729' : '#242427',
              color: ink,
              borderRadius: i ? '0 34px 34px 0' : '34px 0 0 34px',
              mask: i ? mask : mask.replace('0% 50%', '100% 50%'),
              transformOrigin: i ? '0% 0' : '100% 100%',
              transform: i
                ? `translate3d(${71 * k}px,${91 * k}px,${100 * k}px) rotateZ(${11 * k}deg) rotateY(${-62 * Math.sin(k * 3.14)}deg)`
                : `translate3d(${-51 * k}px,${-33 * k}px,0) rotateZ(${-4 * k}deg)`,
              boxSizing: 'border-box',
              position: 'relative',
              padding: 35,
            }}
          >
            {!i ? (
              <>
                <img
                  alt=""
                  src={data.images?.[0] ?? plates[17]}
                  style={{ width: 635, height: 313, objectFit: 'cover', borderRadius: 16 }}
                />
                <div style={{ marginTop: 30, fontSize: fit(text, 40, 616), fontWeight: 510 }}>{text}</div>
              </>
            ) : (
              <>
                <div style={{ font: '30px ' + mono }}>{detail}</div>
                <div style={{ marginTop: 30, color, fontSize: 73, fontWeight: 610, letterSpacing: '-.07em' }}>
                  № {String(data.amount ?? 14).padStart(2, '0')}
                </div>
                <div style={{ ...row, marginTop: 114 }}>
                  {range(64).map((j) => (
                    <i
                      key={j}
                      style={{ height: 118, marginRight: 3, flex: hash(j) * 5 + 0.3, background: ink }}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    )
  }
  if (id === 'peel') {
    const quiet = lightSans(data)
    const a = quiet
        ? 0.016 + 0.363 * (0.5 - 0.5 * Math.cos(t * 1.85))
        : 0.07 + 0.54 * (0.5 + 0.5 * Math.sin(t * 2.28 - 1.94)),
      r = 325,
      x = (1 - a) * r * 2
    const common = {
      position: 'absolute',
      width: r * 2,
      height: r * 2,
      borderRadius: '50%',
      boxSizing: 'border-box',
    } as const
    return (
      <div
        style={{
          position: 'relative',
          width: r * 2,
          height: r * 2,
          transform: quiet ? 'rotate(-15deg)' : 'rotate(-27deg)',
          filter: 'drop-shadow(0 18px 36px #0007)',
        }}
      >
        <div
          style={{
            ...common,
            ...middle,
            background: color,
            border: quiet ? 'none' : '22px solid white',
            color: ink,
            clipPath: `inset(0 ${a * 100}% 0 0)`,
          }}
        >
          <b
            style={
              quiet
                ? { ...typeset(data), fontSize: fit(text, 157, 508), transform: 'rotate(15deg)' }
                : { fontSize: fit(text, 159, 544), letterSpacing: '-.071em', transform: 'rotate(18deg)' }
            }
          >
            {text}
          </b>
          <div
            style={{ ...layer, background: `linear-gradient(90deg,transparent ${x - 74}px,#0007 ${x}px)` }}
          />
        </div>
        <div
          style={{
            ...common,
            transformOrigin: x + 'px 50%',
            transform: 'scaleX(-1)',
            clipPath: `inset(0 0 0 ${100 - a * 100}%)`,
            background: `linear-gradient(90deg,#ccc ${x}px,#fff ${x + 52}px,#c3c4d3 ${x + 176}px,#768097)`,
          }}
        />
      </div>
    )
  }
  if (id === 'glow-mark') {
    const bg = `linear-gradient(${111 + 15 * my}deg,#161322,#6777a7 11%,${color} 19%,#feffff 28%,#fff 33%,#ffc395 42%,#39273b 50%,#12132a 67%,${color} 72%,#ffffff 82%,#e1e9ff 86%,#070810)`
    return (
      <div
        style={{
          width: 710,
          height: 710,
          position: 'relative',
          transform: 'rotate(' + (mx * 18 - 5) + 'deg)',
        }}
      >
        {range(4).map((i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              width: 316,
              height: 316,
              left: (i % 2) * 372,
              top: Math.floor(i / 2) * 372,
              borderRadius: i === 0 || i === 3 ? '74% 0' : '0 74%',
              backgroundImage: bg,
              backgroundSize: '300% 270%',
              backgroundPosition: 50 + 50 * Math.cos(t * 1.78 + i * 1.2) + '% 50%',
              boxShadow: 'inset 1px 1px 9px #ffffffe8, inset 0 -6px 17px #ffffff29,0 0 40px ' + color + '44',
              filter: 'drop-shadow(0 0 51px ' + color + '42)',
            }}
          />
        ))}
      </div>
    )
  }
  if (id === 'rocker' && lightSans(data)) {
    const u = data.pointer ? sat(mx + 0.5) : glide(t / duration)
    const left = text === 'DAY' ? '' : text,
      right = detail === 'NIGHT' ? '' : detail
    const rad = data.design?.radius ?? 92
    const size = Math.min(fit(left, 83, 338), fit(right, 83, 338))
    return (
      <div style={{ width: 960, height: 525, position: 'relative', perspective: 2200 }}>
        <div
          style={{
            position: 'absolute',
            inset: '91px 33px',
            transformStyle: 'preserve-3d',
            transform: `rotateX(${23 + my * 4}deg) rotateZ(-12deg) rotateY(${-8 + 16 * u}deg)`,
          }}
        >
          {range(15).map((i) => (
            <div
              key={i}
              style={{
                ...layer,
                borderRadius: rad,
                transform: `translateZ(${(i - 15) * 2.6}px)`,
                boxShadow: i === 0 ? '0 55px 99px #0005' : undefined,
                background: 'linear-gradient(108deg,#666970,#d4d5d6 26%,#85878d 58%,#b5b8bf 93%,#49494c)',
              }}
            />
          ))}
          <div
            style={{
              ...layer,
              ...row,
              borderRadius: rad,
              background: data.design?.surface ?? 'linear-gradient(126deg,#3c3d42,#17181c 68%,#24252a)',
              boxShadow: 'inset 0 2px 4px #fff6,inset 0 -2px 3px #ffffff26',
              overflow: 'hidden',
            }}
          >
            {[left, right].map((label, i) => {
              const k = i ? u : 1 - u
              return (
                <div
                  key={i}
                  style={{
                    ...typeset(data),
                    ...middle,
                    position: 'relative',
                    width: '50%',
                    height: '100%',
                    boxSizing: 'border-box',
                    borderLeft: i ? '1px solid #8885' : 'none',
                    fontSize: size,
                    color: ink,
                  }}
                >
                  <div
                    style={{
                      ...layer,
                      opacity: k * 0.18,
                      background: `radial-gradient(ellipse at 50% 90%,${color},transparent 76%)`,
                    }}
                  />
                  <span style={{ opacity: 0.5 + 0.5 * k }}>{label}</span>
                  <i
                    style={{
                      position: 'absolute',
                      bottom: label ? '17%' : '48%',
                      width: 64,
                      height: 6,
                      borderRadius: 9,
                      opacity: 0.15 + 0.85 * k,
                      background: color,
                      boxShadow: '0 0 28px ' + color + '99',
                    }}
                  />
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }
  const press = data.pointer ? sat(mx + 0.5) : 0.5 + 0.5 * Math.cos(2.52 * t)
  const light = 1 - press
  return (
    <div style={{ width: 1080, height: 780, position: 'relative', perspective: 2300 }}>
      <div
        style={{
          width: 867,
          height: 350,
          position: 'absolute',
          left: '50%',
          top: '50%',
          transformStyle: 'preserve-3d',
          transform: `translate(-50%,-50%) rotateX(54deg) rotateZ(-40deg) rotateY(${11 * (1 - press * 2)}deg)`,
        }}
      >
        <div
          style={{
            ...layer,
            left: 334,
            right: -480,
            top: -331,
            bottom: -336,
            transform: 'translateZ(-69px)',
            opacity: light,
            background: 'radial-gradient(ellipse, ' + color + ' 0%, ' + color + '66 35%,transparent 68%)',
            maskImage: 'radial-gradient(black 3px,transparent 4px)',
            maskSize: '19px 19px',
          }}
        />
        {range(17).map((i) => (
          <div
            key={i}
            style={{
              ...layer,
              borderRadius: 140,
              transform: `translateZ(${(i - 16) * 3}px)`,
              background: `linear-gradient(106deg,#aca69d,#fffefa 32%,#d0c8bd 63%,${light > 0.5 ? color : '#aaa'} 114%)`,
              boxShadow: i === 0 ? '0 84px 114px #0006' : undefined,
            }}
          />
        ))}
        <div
          style={{
            ...layer,
            borderRadius: 140,
            backgroundImage:
              'radial-gradient(#c1b7ac 1.4px,transparent 1.6px),linear-gradient(120deg,#fffdfa,#f2e9db)',
            backgroundSize: '11px 11px,100% 100%',
            boxShadow: 'inset 0 0 4px 5px #fff, 0 0 4px 2px #fef3dd',
            color: '#413a36',
          }}
        >
          <div style={{ position: 'absolute', left: '50%', height: 350, width: 2, background: '#0001' }} />
          <div
            style={{
              ...middle,
              position: 'absolute',
              width: '50%',
              height: '100%',
              font: '540 37px ' + mono,
              letterSpacing: 6,
            }}
          >
            {light > 0.5 ? text : detail}
          </div>
          <div
            style={{
              ...middle,
              position: 'absolute',
              right: 0,
              width: '50%',
              height: '100%',
              borderRadius: 140,
              background: 'radial-gradient(' + color + '90,transparent 75%)',
              opacity: 0.45 + light * 0.55,
              boxShadow: light > 0.5 ? '12px 0 79px ' + color : 'none',
            }}
          >
            <svg
              width="240"
              height="240"
              viewBox="-120 -120 240 240"
              style={{ transform: 'rotate(' + t * 16 + 'deg)' }}
            >
              {range(12).map((i) => (
                <path
                  key={i}
                  transform={'rotate(' + i * 30 + ')'}
                  d={i % 3 ? 'M0 80v26' : 'M-5 78v43 M5 78v43'}
                  stroke="#39322a"
                  strokeWidth="4"
                  strokeDasharray={i % 3 ? '2 8' : 'none'}
                  strokeLinecap="round"
                />
              ))}
              {range(121).map((i) => {
                const x = (i % 11) - 5,
                  y = Math.floor(i / 11) - 5
                return x * x + y * y <= 26 ? (
                  <circle key={i} cx={x * 11} cy={y * 11} r={4.2} fill="#39322a" />
                ) : null
              })}
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}
function Mosaic({ src, size }: { src: string; size: number }) {
  const canvas = useRef<HTMLCanvasElement>(null),
    img = useRef<HTMLImageElement>(null)
  useLayoutEffect(() => {
    const el = img.current!
    const draw = () => {
      const w = el.naturalWidth,
        h = el.naturalHeight
      if (!w || !h) return
      const c = canvas.current!,
        scale = Math.max(c.width / w, c.height / h)
      c.getContext('2d')!.drawImage(
        el,
        (c.width - w * scale) / 2,
        (c.height - h * scale) / 2,
        w * scale,
        h * scale,
      )
    }
    el.addEventListener('load', draw)
    draw()
    return () => el.removeEventListener('load', draw)
  })
  return (
    <>
      <img src={src} alt="" style={{ display: 'none' }} ref={img} />
      <canvas
        width={size}
        height={Math.round(size * 0.719)}
        ref={canvas}
        style={{ ...layer, width: '100%', height: '100%', imageRendering: 'pixelated' }}
      />
    </>
  )
}
