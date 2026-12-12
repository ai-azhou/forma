import { lightSans, typeset, glide } from './TypeStyle.js'
import type { CSSProperties } from 'react'
import { layer, Mark, mono, Place, row } from '../Layout.js'
import { ease, hash, out, range, sat, smooth, spring } from '../motion.js'
import { positionAt } from '../Timeline.js'
import { plates } from './plates.js'
import { fit } from './Titles.js'
import type { Frame } from './types.js'

const tau = Math.PI * 2
const paper: CSSProperties = {
  boxShadow: '0 20px 65px #0004,0 4px 14px #0002',
  borderRadius: 30,
  overflow: 'hidden',
}
export function Gallery(f: Frame) {
  const {
    t,
    id,
    data,
    text,
    detail,
    pointer: [mx, my],
    w,
    h,
    color,
  } = f
  const light = lightSans(data),
    coast = data.ease === 'coast'
  const radius = data.design?.radius ?? 0
  const begin = (delay: number, end: number) =>
    coast ? 1 : light ? glide((t / f.duration - delay * 0.33) / (end * 0.69)) : out(t, delay, end)
  const list = data.images?.length ? data.images : plates
  function image(i: number, style?: CSSProperties) {
    return (
      <img
        draggable={false}
        alt=""
        src={list[((i % list.length) + list.length) % list.length]}
        style={{ ...layer, objectFit: 'cover', display: 'block', width: '100%', height: '100%', ...style }}
      />
    )
  }
  const pic = (i: number, style: CSSProperties = {}, imgStyle?: CSSProperties) => (
    <div
      key={i}
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        ...paper,
        ...style,
        ...(light ? { borderRadius: radius, boxShadow: '0 17px 38px #0002', border: 'none' } : {}),
      }}
    >
      {image(i, imgStyle)}
      <div
        style={{ ...layer, borderRadius: 'inherit', boxShadow: light ? 'none' : 'inset 0 0 0 1px #fff3' }}
      />
    </div>
  )
  const space: CSSProperties = {
    position: 'relative',
    width: w,
    height: h,
    perspective: 1490,
    transformStyle: 'preserve-3d',
  }
  const enter = begin(0, 0.69)
  if (id === 'compare') {
    const x = 0.5 + mx
    if (light) {
      return (
        <div style={{ position: 'relative', overflow: 'hidden', borderRadius: radius, width: w, height: h }}>
          {image(0, { filter: (data.images?.length ?? 0) > 1 ? 'none' : 'grayscale(1)' })}
          {image(data.images?.length === 1 ? 0 : 1, { clipPath: `inset(0 0 0 ${x * 100}%)` })}
          <i style={{ ...layer, left: x * 100 + '%', width: 2.5, background: color }} />
          {[text === '原图' ? '' : text, detail === '处理后' ? '' : detail].map(
            (v, i) =>
              v && (
                <span
                  key={i}
                  style={{
                    ...typeset(data, -0.016),
                    fontSize: 36,
                    color: f.ink,
                    position: 'absolute',
                    bottom: 43,
                    left: i ? 'auto' : 47,
                    right: i ? 47 : 'auto',
                    opacity: sat((i ? 1 - x : x) * 5 - 1),
                  }}
                >
                  {v}
                </span>
              ),
          )}
        </div>
      )
    }
    return (
      <div style={{ ...paper, width: w * 0.78, height: Math.min(0.49 * w, 790), position: 'relative' }}>
        {image(0, { filter: (data.images?.length ?? 0) > 1 ? 'none' : 'grayscale(1)' })}
        {image(data.images?.length === 1 ? 0 : 1, { clipPath: `inset(0 0 0 ${100 * x}%)` })}
        {[text, detail].map((s, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: i ? 'auto' : 40,
              right: i ? 40 : 'auto',
              bottom: 38,
              fontSize: 29,
              borderRadius: 40,
              padding: '14px 28px',
              background: '#0c0d139e',
              backdropFilter: 'blur(16px)',
              opacity: sat((i ? 1 - x : x) * 6 - 1),
            }}
          >
            {s}
          </div>
        ))}
        <div style={{ ...layer, left: x * 100 + '%', width: 4, background: color }}>
          <Place>
            <div
              style={{
                ...row,
                justifyContent: 'center',
                letterSpacing: 4,
                fontSize: 40,
                width: 91,
                height: 91,
                background: color,
                borderRadius: 99,
                boxShadow: '0 6px 17px #12131844',
                color: '#10111a',
              }}
            >
              ‹ ›
            </div>
          </Place>
        </div>
      </div>
    )
  }
  if (id === 'pass' || id === 'foil') {
    const pass = id === 'pass'
    const angle =
      light || coast ? mx * 9 : pass ? 22 * Math.exp(-t * 0.9) * Math.cos(5.5 * t) + mx * 10 : mx * 11
    return (
      <div style={{ ...space }}>
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            marginLeft: -285,
            marginTop: -352,
            width: 570,
            height: 744,
            transformOrigin: '50% -32%',
            transform: `rotateZ(${angle}deg) translateY(${((light || coast ? begin(0, 0.83) : spring(t, 0, 1.3)) - 1) * 946}px) rotateY(${mx * (pass ? 36 : 62)}deg) rotateX(${my * 39}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          {pass && (
            <>
              <div
                style={{
                  position: 'absolute',
                  top: -1200,
                  left: 238,
                  width: 94,
                  height: 1154,
                  background: 'repeating-linear-gradient(#101218,#1b1d22 4px,#17181d 6px)',
                  boxShadow: 'inset 0 0 0 3px #ffffff15',
                  display: 'flex',
                  alignItems: 'center',
                  flexDirection: 'column-reverse',
                  gap: 65,
                  paddingBottom: 33,
                }}
              >
                {!light && range(8).map((i) => <Mark key={i} size={60} />)}
              </div>
              <div
                style={{
                  position: 'absolute',
                  left: 212,
                  top: -83,
                  width: 146,
                  height: 65,
                  borderRadius: 9,
                  background: 'linear-gradient(130deg,#555967,#eaeaf0,#9da0af,#393a3c,#eaf0ff)',
                }}
              />
            </>
          )}
          <div
            style={{
              ...paper,
              ...layer,
              background: pass ? '#eeeef0' : '#aba2bd',
              padding: 18,
              ...(light ? { borderRadius: radius, background: data.design?.surface ?? '#e7e8ed' } : {}),
            }}
          >
            <div
              style={{
                ...layer,
                inset: pass ? '121px 28px 152px' : '12px',
                overflow: 'hidden',
                borderRadius: light ? Math.max(0, radius - 12) : pass ? 13 : 25,
                background: '#171821',
              }}
            >
              {image(pass ? 0 : 5)}
            </div>
            <div
              style={{
                ...layer,
                background: pass
                  ? `linear-gradient(${128 + mx * 110}deg,transparent,#ffffff6b 40%,transparent 63%)`
                  : `repeating-linear-gradient(${127 + my * 39}deg,#78ebff44 0%,#feeb7759 7%,#b983fe85 14%,#78ebff44 21%),radial-gradient(circle at ${(mx + 0.5) * 100}% ${(my + 0.5) * 100}%,white,transparent 49%)`,
                mixBlendMode: pass ? 'normal' : 'color-dodge',
              }}
            />
            {!pass && (
              <div
                style={{
                  ...layer,
                  background:
                    'repeating-radial-gradient(ellipse at 41% 87%,#ffffff55,transparent 2px,transparent 6px)',
                  mixBlendMode: 'overlay',
                }}
              />
            )}
            {!light && (
              <div
                style={{
                  ...row,
                  ...layer,
                  bottom: 'auto',
                  justifyContent: 'space-between',
                  padding: '34px 32px',
                  color: pass ? '#16171a' : 'white',
                  font: '24px ' + mono,
                }}
              >
                <Mark size={57} />
                <span>F–01</span>
              </div>
            )}
            <div
              style={{
                ...layer,
                top: 'auto',
                padding: '0 36px 39px',
                color: pass ? '#16171a' : 'white',
                fontSize: fit(text, 73, 490),
                fontWeight: 595,
                letterSpacing: '-.061em',
                ...(light ? typeset(data) : {}),
              }}
            >
              {light && text === (pass ? 'Forma' : 'Spectral') ? '' : text}
              {light ? (
                detail &&
                detail !== (pass ? 'CREATOR' : 'LIMITED SERIES') && (
                  <div style={{ ...typeset(data, -0.01), fontSize: 24, marginTop: 11 }}>{detail}</div>
                )
              ) : (
                <div style={{ font: '19px ' + mono, letterSpacing: '.12em', marginTop: 10 }}>{detail}</div>
              )}
            </div>
          </div>
          {pass && (
            <div
              style={{
                position: 'absolute',
                width: 52,
                height: 120,
                top: -58,
                left: 259,
                borderRadius: 52,
                boxSizing: 'border-box',
                border: '11px solid #9699a6',
                boxShadow: 'inset 2px 5px 8px #0009,1px 4px 6px #0007',
              }}
            />
          )}
        </div>
      </div>
    )
  }
  if (id === 'accordion') {
    const expand = (mx + 0.5) * 5
    return (
      <div style={{ ...row, gap: 14, width: w * 0.902, height: 674 }}>
        {range(6).map((i) => {
          const k = Math.exp(-(((i - expand) / 0.61) ** 2))
          return (
            <div
              key={i}
              style={{
                ...paper,
                position: 'relative',
                height: '100%',
                flex: 0.38 + k * 2.24,
                borderRadius: light ? radius : 32,
                transform: `translateY(${(1 - begin(i * 0.045, 0.66 + i * 0.045)) * 272}px)`,
                opacity: begin(i * 0.045, 0.66 + i * 0.045),
              }}
            >
              {image(i, {
                filter: `grayscale(${1 - k}) brightness(${0.63 + 0.36 * k})`,
                transform: `scale(${1 + 0.22 * (1 - k)})`,
              })}
            </div>
          )
        })}
      </div>
    )
  }
  if (id === 'orbit-deck')
    return (
      <div style={space}>
        {range(18).map((i) => {
          const a = (i * tau) / 18 - t * 1.04,
            z = 0.55 + 0.45 * Math.cos(a),
            size = 35 + 186 * z * z
          return pic(i, {
            width: size,
            height: size * 1.19,
            borderRadius: 0.078 * size,
            transform: `translate(-50%,-50%) translate3d(${360 * Math.cos(a)}px,${355 * Math.sin(a)}px,${z * 96}px) rotate(${Math.sin(a) * 5}deg)`,
          })
        })}
      </div>
    )
  if (id === 'spiral')
    return (
      <div style={space}>
        {range(29).map((i) => {
          const n = ((i + t * 2.13) % 29) - 14,
            a = n * 0.716 + t * 1.4
          return pic(i, {
            width: 342,
            height: 240,
            borderRadius: 7,
            opacity: sat(8 - Math.abs(n) * 0.63),
            transform: `translate(-50%,-50%) translate3d(${Math.sin(a) * 492}px,${n * 79}px,${Math.cos(a) * 486 - 156}px) rotateY(${a}rad)`,
          })
        })}
      </div>
    )
  if (id === 'fan')
    return (
      <div style={space}>
        {range(5).map((i) => {
          const n = i - 2,
            p = light || coast ? begin(i * 0.049, 0.89) : spring(t, i * 0.049, 0.89),
            s = n - mx * 1.3
          return pic(i, {
            width: 468,
            height: 601,
            borderRadius: 24,
            border: '9px solid #f4f4f3',
            transform: `translate(-50%,-50%) translate3d(${n * w * 0.153 * p}px,${s * s * 27 - 39 + 514 * (1 - p)}px,${-80 * Math.abs(s)}px) rotate(${s * 11 * p}deg)`,
          })
        })}
      </div>
    )
  if (id === 'mosaic')
    return (
      <div style={{ ...space, transform: 'scale(' + (1.38 + 0.14 * Math.cos(0.79 * t)) + ') rotate(-8deg)' }}>
        {range(45).map((i) => {
          const x = (i % 9) - 4,
            y = Math.floor(i / 9) - 2
          return pic(i, {
            width: 259,
            height: 292,
            borderRadius: 12,
            transform: `translate(-50%,-50%) translate3d(${x * 273 + 90 * Math.cos(t * 0.6)}px,${y * 306 + 116 * Math.sin(t + x)}px,${-110 + 76 * Math.cos(i + t) + 180 * Math.exp(-((x - mx * 4) ** 2 + (y + my * 2) ** 2))}px)`,
          })
        })}
      </div>
    )
  if (id === 'tunnel')
    return (
      <div style={space}>
        {range(40).map((i) => {
          const u = (Math.floor(i / 8) * 0.2 + t * 0.198) % 1,
            n = i % 8,
            a = (n * tau) / 8 + t * 0.27
          return pic(i, {
            width: 383,
            height: 380,
            borderRadius: 8,
            opacity: smooth(u, 0, 0.24) * (1 - smooth(u, 0.861, 0.985)),
            transform: `translate(-50%,-50%) translate3d(${Math.cos(a) * 602}px,${Math.sin(a) * 577}px,${-4100 + u * 5520}px) rotateZ(${a}rad) rotateY(-49deg)`,
          })
        })}
      </div>
    )
  if (id === 'depth-deck')
    return (
      <div style={space}>
        {range(9).map((i) => {
          const n = ((((i + 9.5 - t * 0.91) % 9) + 9) % 9) - 1.5
          return pic(i, {
            width: 713,
            height: 703,
            borderRadius: 35,
            opacity: sat(n + 1.51) * sat(6.5 - n),
            filter: `blur(${Math.max(0, n * 2.6)}px)`,
            transform: `translate(-50%,-50%) translate3d(${n * 446}px,${-21 * n}px,${-442 * n}px) rotateY(-24deg)`,
          })
        })}
      </div>
    )
  if (id === 'swap')
    return (
      <div style={space}>
        {range(5).map((i) => {
          const q = t / 1.47,
            idx = (((i - Math.floor(q)) % 5) + 5) % 5,
            u = ease(q % 1, 0.31, 0.92)
          const d = idx === 0 ? 4 * u : idx - u,
            b = idx === 0 ? Math.sin(u * Math.PI) : 0
          return pic(i, {
            width: 850,
            height: 526,
            border: '1px solid #fff5',
            transform: `translate(-50%,-50%) translate3d(${(d - 2) * 107}px,${(2 - d) * 94 + 541 * b}px,${-188 * d}px) rotateY(-14deg) rotateX(6deg) rotateZ(4deg)`,
          })
        })}
      </div>
    )
  return (
    <div style={space}>
      {range(9).map((i) => {
        const u = (t + 0.8) * 7.2 - i,
          v = (t + 0.8) * 7.2 - Math.floor(u) - i,
          age = i + v,
          a = Math.floor(u) / 7.2
        const p = positionAt(a - 0.8, data.pointer, [
          0.5 + 0.31 * Math.cos(a * 1.9),
          0.5 + 0.21 * Math.sin(a * 3),
        ])
        return pic(Math.floor(u), {
          width: 285,
          height: 340,
          opacity: (1 - age / 9) * enter,
          transform: `translate(-50%,-50%) translate3d(${(p[0] - 0.5) * w}px,${(p[1] - 0.5) * h + age * 11}px,${-age * 48}px) rotate(${28 * hash(Math.floor(u)) - 14}deg)`,
        })
      })}
    </div>
  )
}
