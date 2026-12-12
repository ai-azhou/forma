import { lightSans, typeset, glide } from './TypeStyle.js'
import type { CSSProperties } from 'react'
import { mono, layer, row } from '../Layout.js'
import { range, smooth, out } from '../motion.js'
import { Sequence } from './Sequence.js'
import { plates } from './plates.js'
import type { Frame } from './types.js'

export const cine = [
  new URL('../plates/cine144.jpg', import.meta.url).href,
  new URL('../plates/cine145.jpg', import.meta.url).href,
  new URL('../plates/cine146.jpg', import.meta.url).href,
  new URL('../plates/cine147.jpg', import.meta.url).href,
  new URL('../plates/cine148.jpg', import.meta.url).href,
  new URL('../plates/cine149.jpg', import.meta.url).href,
  ...plates,
]
const lift = '0 32px 94px #0007,0 9px 18px #0004'
const frame: CSSProperties = { position: 'relative', overflow: 'hidden', boxShadow: lift }
export function Container(f: Frame) {
  const {
    id,
    data,
    t,
    text,
    progress,
    color,
    ink,
    w,
    h,
    pointer: [mx, my],
  } = f
  const light = lightSans(data),
    coast = data.ease === 'coast'
  const images = data.images ?? cine
  const phase = light ? (t * (data.design?.motion ?? 1)) / f.duration : progress
  const enter = (a: number, b: number) =>
    coast ? 1 : light ? glide((phase - a * 0.32) / (b * 0.58)) : out(t, a, b)
  const portrait = h > w,
    rad = data.design?.radius ?? (light ? 0 : 26)
  const k = enter(0, 0.86),
    rx = data.pointer ? my : light ? 0.093 * Math.cos(t * 0.87) : 0.19 * Math.cos(t * 1.2),
    ry = data.pointer ? mx : light ? 0.145 * Math.sin(t * 0.92 - 1.6) : 0.24 * Math.sin(t * 1.05 - 1.6)
  function panel(
    i: number,
    width: number,
    height: number,
    style: CSSProperties = {},
    imageStyle: CSSProperties = {},
  ) {
    const inner = data.layers?.filter((l) => (l.slot ?? 0) === i)
    const unit = Math.min(1, Math.max(0.5, (f.width / w) * 1.28))
    const source = images[i % images.length]
    const show = !!inner?.length
    return (
      <div key={i} style={{ ...frame, ...(light ? { boxShadow: 'none' } : {}), width, height, ...style }}>
        {(!show || data.images) && (
          <img
            draggable={false}
            src={source}
            alt=""
            style={{ ...layer, width: '100%', height: '100%', objectFit: 'cover', ...imageStyle }}
          />
        )}
        {show && (
          <div style={{ ...layer, transform: 'scale(' + 1 / unit + ')', transformOrigin: '0 0' }}>
            <Sequence
              recipe={{
                layers: inner,
                duration: f.duration,
                alpha: true,
                camera: data.camera,
                design: data.design,
              }}
              width={Math.round(width * unit)}
              height={Math.round(height * unit)}
              t={progress * f.duration}
            />
          </div>
        )}
        <div
          style={{
            ...layer,
            borderRadius: 'inherit',
            boxShadow: light ? 'none' : 'inset 0 0 0 1px #ffffff2a',
            pointerEvents: 'none',
          }}
        />
      </div>
    )
  }
  if (id === 'workstation') {
    const [a, b] = data.box ?? [Math.min(w * 0.79, 1496), portrait ? 865 : 777]
    if (light)
      return (
        <div
          style={{
            position: 'relative',
            boxShadow: '0 26px 74px #0003',
            borderRadius: rad,
            overflow: 'hidden',
            opacity: k,
            transform: `perspective(2900px) rotateX(${rx * 17}deg) rotateY(${ry * 27}deg) translateY(${(1 - k) * 110}px)`,
          }}
        >
          {text && text !== 'Workspace' && (
            <div
              style={{
                ...typeset(data, -0.02),
                background: data.design?.surface ?? '#19191b',
                color: ink,
                fontSize: 24,
                padding: '18px 29px',
              }}
            >
              {text}
            </div>
          )}
          {panel(0, a, b)}
        </div>
      )
    return (
      <div
        style={{
          position: 'relative',
          transform: `perspective(2430px) rotateX(${rx * 26 + (1 - k) * 17}deg) rotateY(${ry * 38}deg) translateY(${(1 - k) * 307}px)`,
          opacity: k,
          filter: 'drop-shadow(0 51px 70px #0007)',
        }}
      >
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            borderRadius: rad,
            padding: 6,
            background:
              'linear-gradient(115deg,#bfc6d3aa,#252831b5 24%,#565866bb 57%,#24272faa 76%,#adb3c19c)',
            boxShadow: '0 2px 0 #858896,0 4px 0 #272933,0 7px 0 #101116,inset 0 1px 1px #fff9',
          }}
        >
          <div
            style={{
              ...row,
              padding: '0 30px',
              height: 71,
              background: data.design?.surface ?? '#1d1e22',
              borderRadius: Math.max(0, rad - 5) + 'px ' + Math.max(0, rad - 5) + 'px 0 0',
              gap: 12,
            }}
          >
            {range(3).map((i) => (
              <i
                key={i}
                style={{
                  width: 14,
                  height: 14,
                  background: i === 0 ? color : ink,
                  opacity: 1 - 0.3 * i,
                  borderRadius: 20,
                }}
              />
            ))}
            <span
              style={{
                position: 'absolute',
                left: '50%',
                transform: 'translateX(-50%)',
                color: ink,
                opacity: 0.86,
                font: '24px ' + mono,
              }}
            >
              {text}
            </span>
          </div>
          {panel(0, a, b, {
            boxShadow: 'none',
            borderRadius: '0 0 ' + Math.max(0, rad - 4) + 'px ' + Math.max(0, rad - 4) + 'px',
          })}
          <div
            style={{
              ...layer,
              background: `linear-gradient(118deg,transparent 12%,#fff1 ${43 + ry * 74}%,transparent 68%)`,
            }}
          />
        </div>
      </div>
    )
  }
  if (id === 'handset') {
    const [a, b] = data.box ?? (portrait ? [667, 1412] : [403, 858])
    const rad = a * 0.154
    return (
      <div
        style={{
          position: 'relative',
          width: a + 34,
          height: b + 34,
          opacity: k,
          transformStyle: 'preserve-3d',
          transform: `perspective(2100px) rotateX(${rx * 39}deg) rotateY(${ry * 123 + (1 - k) * 69}deg) rotateZ(${ry * 23}deg) scale(${0.69 + 0.31 * k})`,
        }}
      >
        {range(16).map((i) => (
          <div
            key={i}
            style={{
              ...layer,
              borderRadius: rad + 18,
              transform: `translateZ(${i * 2 - 32}px)`,
              background:
                'linear-gradient(132deg,#262930,#c1c4c8 16%,#434247 27%,#2e3034 57%,#dddfdf 81%,#292a30)',
              boxShadow: i === 0 ? lift : undefined,
            }}
          />
        ))}
        <div
          style={{
            ...layer,
            background: 'linear-gradient(141deg,#777,#191b20 9%,#08090d 56%,#fff 99%)',
            padding: 17,
            borderRadius: rad + 18,
            boxShadow: 'inset 0 0 0 3px #9c9fa5,inset 0 0 0 6px #14151c',
          }}
        >
          {panel(0, a, b, { borderRadius: rad, background: '#09090e', boxShadow: 'none' })}
          <div
            style={{
              ...layer,
              borderRadius: 'inherit',
              background: `linear-gradient(${120 + ry * 119}deg,#fff3,transparent 37%,transparent 64%,#fff1)`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 34,
              left: '37%',
              width: '26%',
              height: a * 0.077,
              background: '#060709',
              borderRadius: 33,
              boxShadow: 'inset 0 0 0 1px #fff1',
            }}
          >
            <i
              style={{
                position: 'absolute',
                top: '22%',
                right: '9%',
                borderRadius: 99,
                height: '55%',
                aspectRatio: '1',
                background: 'radial-gradient(circle at 40% 28%,#7996c9,#202430 35%,#111)',
              }}
            />
          </div>
          <i
            style={{
              position: 'absolute',
              bottom: 32,
              left: '37%',
              width: '26%',
              height: 5,
              background: 'white',
              borderRadius: 20,
            }}
          />
        </div>
      </div>
    )
  }
  if (id === 'duet') {
    const [a, b] = data.box ?? (portrait ? [930, 1130] : [1480, 826])
    const r = portrait ? 321 : 357
    return (
      <div style={{ position: 'relative', opacity: k, transform: 'scale(' + (0.85 + 0.15 * k) + ')' }}>
        {panel(0, a, b, { borderRadius: rad })}
        {panel(1, r, r, {
          position: 'absolute',
          right: portrait ? -22 : -75,
          bottom: portrait ? -132 : -61,
          borderRadius: '50%',
          outline: light ? 'none' : '6px solid ' + color,
          transform: 'scale(' + enter(0.22, 0.97) * (light ? 1 : 0.98 + 0.026 * Math.sin(4 * t)) + ')',
          background: '#111',
          boxShadow: '0 25px 50px #0009,0 0 0 18px #10101044',
        })}
      </div>
    )
  }
  if (id === 'triptych') {
    const f = data.box ?? (portrait ? [869, 468] : [507, 833])
    return (
      <div style={{ ...row, gap: 24, flexDirection: portrait ? 'column' : 'row' }}>
        {range(3).map((i) => {
          const u = enter(i * 0.117, 0.92 + i * 0.117)
          return panel(
            i,
            f[0],
            f[1],
            {
              borderRadius: rad,
              opacity: u,
              transform: light
                ? `translateY(${(1 - u) * 93 + Math.sin(t * 0.81 + i * 1.32) * 11}px)`
                : `translateY(${(1 - u) * 442 + (i === 1 ? -31 : 20)}px)`,
            },
            {
              transform: light
                ? `scale(${1.055 + 0.042 * Math.sin(t * 0.74 + i)})`
                : `scale(${1.08 + 0.061 * Math.sin(t * 1.2 + i)})`,
            },
          )
        })}
      </div>
    )
  }
  if (id === 'planes') {
    const [a, b] = data.box ?? [935, 564],
      n = 3
    const split = coast
      ? 0.85 + 0.12 * Math.sin(phase * 2.24)
      : light
        ? 1 - Math.exp(-phase * 4.12)
        : smooth(progress, 0, 0.31) * (1 - smooth(progress, 0.74, 1))
    return (
      <div
        style={{
          position: 'relative',
          width: a,
          height: b,
          perspective: 2720,
          transform: portrait ? 'scale(.69) rotate(-38deg)' : 'none',
        }}
      >
        <div
          style={{
            ...layer,
            transformStyle: 'preserve-3d',
            transform: light
              ? `rotateX(${-7 - 6 * split + rx * 14}deg) rotateY(${10 + 31 * split + ry * 39}deg)rotateZ(-2deg)`
              : `rotateX(${-9 - 10 * split}deg) rotateY(${9 + 35 * split + ry * 24}deg) rotateZ(-3deg)`,
          }}
        >
          {range(n).map((i) => {
            const z = (i - 1) * (3 + 492 * split)
            return (
              <div
                key={i}
                style={{
                  ...layer,
                  transform: `translate3d(${(i - 1) * 113 * split}px,0,${z}px)`,
                  borderRadius: rad,
                  background: light ? 'transparent' : '#bcc8f50e',
                  boxShadow: light ? '0 15px 55px #0002' : '0 2px 5px #c4daff5a,inset 1px 1px 2px #fff9',
                }}
              >
                {panel(i, a, b, {
                  borderRadius: rad,
                  opacity: i === 0 ? 1 : light ? 0.97 : 0.81,
                  outline: light ? 'none' : '2px solid #ffffff46',
                })}
                <span
                  style={{
                    position: 'absolute',
                    top: -64,
                    left: 10,
                    ...(light ? { ...typeset(data, -0.02), fontSize: 30 } : { font: '30px ' + mono }),
                    color: ink,
                    opacity: split,
                  }}
                >
                  {data.items?.[i] ?? (light ? '' : ['01  Background', '02  Image', '03  Type'][i])}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    )
  }
  if (id === 'flywall') {
    return (
      <div style={{ width: w, height: h, perspective: 1580, transformStyle: 'preserve-3d' }}>
        {range(12).map((i) => {
          const a = (Math.floor(i / 2) * 0.1666667 + t * 0.198) % 1,
            side = i % 2 ? 1 : -1
          const d = -4720 + 5840 * a
          return panel(i, 1250, 724, {
            position: 'absolute',
            borderRadius: rad,
            left: '50%',
            top: '50%',
            opacity: smooth(a, 0, 0.21) * (1 - smooth(a, 0.85, 1)),
            transform: `translate(-50%,-50%) translate3d(${side * (893 + ry * 120)}px,${95 * Math.sin(t * 1.95 + i)}px,${d}px) rotateY(${side * -47}deg) rotateZ(${rx * 24}deg)`,
          })
        })}
      </div>
    )
  }
  if (id === 'portal') {
    const r = Math.min(w, h) * 0.769 * (0.66 + 0.34 * k)
    if (light) {
      const [a, b] = data.box ?? [r, r]
      return panel(
        0,
        a,
        b,
        { opacity: k, borderRadius: '50%' },
        {
          transform: `scale(${1.1 + (1 - k) * 0.16 + 0.063 * Math.cos(t * 0.8)}) translate(${ry * 10}%,${-rx * 10}%)`,
        },
      )
    }
    return (
      <div style={{ position: 'relative', opacity: k }}>
        {panel(
          0,
          r,
          r,
          { borderRadius: '50%' },
          { transform: 'scale(' + (1.46 - k * 0.42 + 0.04 * Math.sin(t * 2)) + ')' },
        )}
        {[0, 1].map((n) => (
          <div
            key={n}
            style={{
              ...layer,
              inset: -19 - 27 * n,
              border: '1px solid ' + color + '66',
              borderRadius: '50%',
              transform: 'rotate(' + (n ? -23 : 31) * t + 'deg)',
              background: n
                ? 'repeating-conic-gradient(' + color + '88 0 .3deg,transparent .3deg 3deg)'
                : undefined,
              maskImage: n ? 'radial-gradient(circle closest-side, transparent 97%, #000 97%)' : undefined,
            }}
          >
            <i
              style={{
                position: 'absolute',
                left: '50%',
                top: -6,
                width: 12,
                height: 12,
                borderRadius: '50%',
                background: color,
                boxShadow: '0 0 17px ' + color,
              }}
            />
          </div>
        ))}
      </div>
    )
  }
  if (id === 'louvers') {
    const [a, b] = data.box ?? (portrait ? [911, 1250] : [1584, 839])
    return (
      <div style={{ width: a, height: b, ...row, perspective: 2210 }}>
        {range(12).map((i) => {
          const u =
            180 *
            (light
              ? smooth(phase, i * 0.029, 0.681 + i * 0.029)
              : smooth(progress, 0.09 + i * 0.029, 0.6 + i * 0.029))
          return (
            <div
              key={i}
              style={{
                position: 'relative',
                width: a / 12,
                height: b,
                overflow: 'hidden',
                transform: `rotateY(${u > 90 ? u - 180 : u}deg)`,
                filter: `brightness(${1 - (light ? 0.32 : 0.55) * Math.sin((u * Math.PI) / 180)})`,
              }}
            >
              {panel(u > 90 ? 1 : 0, a, b, { position: 'absolute', left: (-a * i) / 12, boxShadow: 'none' })}
            </div>
          )
        })}
      </div>
    )
  }
  if (light) {
    const roll = t * 0.43,
      first = Math.floor(roll)
    const unit = portrait ? 615 : 786
    return (
      <div
        style={{
          position: 'relative',
          width: w,
          height: unit * 0.66,
          transform: `rotate(${-3 + rx * 7}deg)`,
        }}
      >
        {range(7).map((i) => {
          const j = first + i
          return (
            <div key={j} style={{ position: 'absolute', left: w / 2 + (j - 3.5 - roll) * unit, top: 0 }}>
              {panel(j, unit - 14, unit * 0.66, { borderRadius: rad })}
              {text && text !== 'FRAME STUDIES' && (
                <div style={{ ...typeset(data, -0.015), color: ink, fontSize: 27, marginTop: 19 }}>
                  {text}
                </div>
              )}
            </div>
          )
        })}
      </div>
    )
  }
  const shift = (t * 0.49) % 1
  return (
    <div
      style={{
        position: 'relative',
        width: w,
        height: 788,
        transform: `rotate(${-6 + rx * 10}deg) scale(${portrait ? 0.74 : 1})`,
      }}
    >
      {range(6).map((i) => {
        const j = i + Math.floor(t * 0.49)
        return (
          <div
            key={j}
            style={{
              position: 'absolute',
              width: 920,
              height: 754,
              left: w / 2 + (i - 2.5 - shift) * 920,
              top: 0,
              background: '#191714',
              boxShadow: '0 1px #ffffff55,0 -1px #ffffff55',
            }}
          >
            {[21, 690].map((y) => (
              <div key={y} style={{ ...row, top: y, position: 'absolute', gap: 24, left: 8 }}>
                {range(16).map((n) => (
                  <i key={n} style={{ height: 39, width: 33.5, borderRadius: 7, background: '#b8b3a8' }} />
                ))}
              </div>
            ))}
            {panel(j, 895, 544, { position: 'absolute', left: 10, top: 116, boxShadow: 'none' })}
            <div style={{ position: 'absolute', top: 73, left: 14, color, font: '25px ' + mono }}>
              {String(j + 1).padStart(3, '0')}　　 {text}　　　 ►
            </div>
          </div>
        )
      })}
    </div>
  )
}
