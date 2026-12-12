import { type CSSProperties } from 'react'
import { layer, row, mono, sans, serif, Mark } from '../../src/Layout'
import { Studio } from '../../src/fx/studio/Studio'
import { mv, rad } from '../../src/fx/studio/bench'
import { registerShot } from '../../src/fx/Extensions'
import { smooth, range, ease, out, sat } from '../../src/motion'
import type { Frame, Layer } from '../../src/fx/types'
const middle: CSSProperties = { ...row, justifyContent: 'center' }
const center = { position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)' } as const
const glass: CSSProperties = {
  background: 'linear-gradient(113deg,#191823c9 0%,#211e2ae6 47%,#121018d9 100%)',
  border: '1.5px solid #ffffff33',
  boxShadow:
    '0 63px 134px -25px #03010dc9,0 9px 41px #0003,inset 0 .8px .6px #ffffff54,inset 0 -2px 6px #0006',
  backdropFilter: 'blur(62px) saturate(124%)',
}
const frame = (f: Frame, d: Layer, w = f.width, h = f.height): Frame => ({
  ...f,
  id: d.id,
  w: (w * 1080) / Math.min(w, h),
  h: (h * 1080) / Math.min(w, h),
  width: w,
  height: h,
  color: d.color ?? f.color,
  text: d.text ?? f.text,
  data: { ...d, duration: f.duration },
})
function MarkType({ t, text, ink, data }: Frame) {
  const k = out(t, 0.07, 0.94)
  return (
    <div
      style={{
        position: 'relative',
        opacity: k,
        color: ink,
        fontFamily: sans,
        fontSize: data.size ?? 250,
        letterSpacing: '-.082em',
        fontWeight: 564,
        transform: 'translateX(' + (1 - k) * -150 + 'px)',
        filter: k < 0.998 ? 'blur(' + (1 - k) * 31 + 'px)' : undefined,
      }}
    >
      {text || 'Forma'}
      {data.detail && (
        <span style={{ fontWeight: 380, letterSpacing: '-.076em', marginLeft: 42 }}>{data.detail}</span>
      )}
    </div>
  )
}
function Direction(f: Frame) {
  const { t, w, h, text } = f
  const message = text || '环绕拍摄，三种质感，横竖版都要。'
  const n = Math.floor(sat((t - 0.36) / 1.76) * message.length)
  const click = smooth(t, 2.76, 2.86) - smooth(t, 2.86, 3.04)
  const go = ease(t, 2.88, 3.44),
    in0 = out(t, 0, 0.58)
  const p = out(t, 0.14, 1.1)
  const width = 1594
  return (
    <div style={{ position: 'relative', width: w, height: h, perspective: 2820 }}>
      <div
        style={{
          ...center,
          transform:
            'translate(-50%,-50%) rotateX(' +
            11 * (1 - p) +
            'deg) rotateY(' +
            (-15 * (1 - p) + go * 19) +
            'deg) scale(' +
            (1.01 + 0.067 * t + go * 1.14) +
            ')',
        }}
      >
        <div
          style={{
            ...glass,
            position: 'relative',
            padding: 22,
            width,
            height: 206,
            borderRadius: 154,
            opacity: in0 * (1 - go),
            ...row,
            transform: 'translateY(' + 102 * (1 - in0) + 'px)',
          }}
        >
          <div
            style={{
              ...middle,
              width: 163,
              height: 163,
              borderRadius: '50%',
              border: '1px solid #fff3',
              background: 'linear-gradient(172deg,#3d3c48,#08080a)',
              boxShadow: 'inset 0 4px 18px #9986f85e,0 5px 12px #0006',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <Studio
              alpha
              f={frame(
                f,
                {
                  id: 'arc-glass',
                  color: '#bfa6ff',
                  rig: {
                    paper: 0.27,
                    power: 0.54,
                    azimuth: [
                      [0, 40],
                      [3.6, -57],
                    ],
                    dolly: 4.1,
                    spin: 48,
                  },
                },
                394,
                394,
              )}
            />
          </div>
          <div
            style={{ color: '#fbfaff', font: '485 63px ' + sans, letterSpacing: '-.034em', paddingLeft: 40 }}
          >
            {message.slice(0, n)}
            <span
              style={{
                verticalAlign: '-.11em',
                display: 'inline-block',
                width: 4,
                height: 68,
                marginLeft: 5,
                background: '#b7a6ff',
                opacity: t < 2.66 ? 0.92 : 0,
              }}
            />
          </div>
          <div
            style={{
              ...middle,
              marginLeft: 'auto',
              marginRight: 21,
              width: 128,
              height: 128,
              background: 'white',
              borderRadius: '100%',
              opacity: 0.41 + 0.59 * smooth(t, 1.86, 2.06),
              transform: 'scale(' + (1 - 0.13 * click) + ')',
            }}
          >
            <svg
              width="65"
              height="65"
              viewBox="0 0 72 72"
              fill="none"
              stroke="#131318"
              strokeWidth="6.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M36 64V9M11 34L36 9L61 34" />
            </svg>
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 58,
            bottom: '123%',
            ...row,
            gap: 17,
            font: '530 42px ' + sans,
            letterSpacing: '-.048em',
            opacity: in0 * (1 - go),
          }}
        >
          <Mark size={57} color="#fff" /> Forma Agent
        </div>
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - go }}>
          <svg
            width="85"
            height="90"
            viewBox="0 0 85 90"
            style={{
              position: 'absolute',
              left: width - 93 + out(2.79 - t, 0, 0.92) * 265,
              top: 112 + out(2.78 - t, 0, 0.97) * 519,
              filter: 'drop-shadow(1px 6px 6px #0009)',
              transform: 'scale(' + (1 - 0.31 * click) + ')',
            }}
          >
            <path
              d="M8 4l61 45-27 3-10 29Z"
              stroke="#fff"
              strokeWidth="5"
              strokeLinejoin="round"
              fill="#15141b"
            />
          </svg>
        </div>
      </div>
    </div>
  )
}
function counter(t: number) {
  return [0, Math.floor(t), Math.floor((t % 1) * 60)].map((q) => String(q).padStart(2, '0')).join(' : ')
}
function Finder(f: Frame) {
  const t = f.t,
    d = f.data.rig
  const width = 910,
    height = 555
  const lens = (18 * (height / width)) / Math.tan(mv(d?.fov, t, 34) * rad * 0.5)

  const k = out(t, 0.12, 0.84)
  const az = mv(d?.azimuth, t, 0)
  const monitor = frame(f, { id: 'arc-glass', finish: f.data.finish, rig: d }, 1280, 780)
  return (
    <div style={{ width: f.w, height: f.h, position: 'relative' }}>
      <div
        style={{
          position: 'absolute',
          left: '75.8%',
          top: '50%',
          width,
          height: height + 106,
          transform:
            'translate(-50%,-50%) perspective(2050px) rotateY(' +
            (-22 + 12 * k + Math.sin(t) * 3) +
            'deg) scale(' +
            (0.78 + 0.22 * k) +
            ')',
          opacity: k,
          borderRadius: 40,
          padding: 14,
          ...glass,
        }}
      >
        <div style={{ position: 'relative', height, borderRadius: 29, overflow: 'hidden' }}>
          <Studio f={monitor} />
          <div style={{ ...layer, inset: 31 }}>
            {range(4).map((i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: i % 2 ? 'auto' : 0,
                  right: i % 2 ? 0 : 'auto',
                  top: i >= 2 ? 'auto' : 0,
                  bottom: i >= 2 ? 0 : 'auto',
                  width: 35,
                  height: 35,
                  borderTop: '2px solid #ffffffa6',
                  borderLeft: '2px solid #ffffffa6',
                  transform: 'rotate(' + [0, 90, 270, 180][i] + 'deg)',
                }}
              />
            ))}
            <div
              style={{
                ...row,
                position: 'absolute',
                left: 28,
                top: 19,
                font: '24px ' + mono,
                letterSpacing: '-.03em',
                gap: 14,
              }}
            >
              <i
                style={{
                  width: 16,
                  height: 16,
                  background: '#ff4830',
                  boxShadow: '0 0 19px #ff2800',
                  borderRadius: 24,
                }}
              />
              REC
            </div>
            <div style={{ position: 'absolute', bottom: 15, right: 19, font: '25px ' + mono }}>
              {counter(t)}
            </div>
          </div>
        </div>
        <div
          style={{
            ...row,
            padding: '0 31px',
            height: 99,
            justifyContent: 'space-between',
            font: '495 28px ' + mono,
          }}
        >
          <span>{lens.toFixed(0)} mm</span>
          <span>60 fps</span>
          <span>{Math.abs(az).toFixed(1)}°</span>
          <span style={{ ...row, gap: 16 }}>
            {range(15).map((i) => (
              <i
                key={i}
                style={{
                  width: 3,
                  background: i === 7 ? '#ff5425' : '#fff9',
                  height: i === 7 ? 38 : i % 4 === 3 ? 24 : 12,
                }}
              />
            ))}
          </span>
        </div>
      </div>
    </div>
  )
}
function Palette(f: Frame) {
  const { w, h, t, data, detail, ink, text, width, height } = f
  const tall = h > w,
    short = Math.min(w, h),
    time = data.offset ?? 0
  const k = out(t - time, 0, 0.78)
  const mode = data.finish ?? 'glass'
  const paper = mode === 'chrome',
    ember = mode === 'ceramic'
  const label = text || (paper ? 'Alloy' : ember ? 'Ember' : 'Opal')
  const subject = frame(f, { id: 'arc-glass', finish: mode, rig: data.rig }, width, height)
  return (
    <div
      style={{
        width: w,
        height: h,
        position: 'relative',
        overflow: 'hidden',
        background: paper
          ? 'radial-gradient(ellipse at 53% 68%,#ffffff,#e2e3e6 68%,#d9dadf)'
          : ember
            ? 'radial-gradient(ellipse at 48% 44%,#ffcd84,#f36e23 66%,#d8380c)'
            : 'radial-gradient(ellipse at 51% 53%,#49337e,#15102c 52%,#080612 92%)',
        fontFamily: sans,
        color: ink,
      }}
    >
      {paper && (
        <div
          style={{
            ...center,
            top: tall ? '78%' : '89%',
            width: 1190,
            height: 136,
            background: 'radial-gradient(ellipse,#10102256,transparent 65%)',
            opacity: 0.94,
          }}
        />
      )}
      <div
        style={{
          ...center,
          fontWeight: ember ? 785 : paper ? 604 : 440,
          fontSize: tall ? short * 0.373 : Math.min(w * 0.344, h * 0.825),
          letterSpacing: ember ? '-.086em' : paper ? '-.088em' : '-.045em',
          fontFamily: !paper && !ember ? serif : sans,
          fontStyle: !paper && !ember ? 'italic' : 'normal',
          top: tall ? '30%' : '45%',
          lineHeight: 1.05,
          transform: 'translate(-50%,-50%) scale(' + (1 + 0.11 * (1 - k)) + ')',
          opacity: 0.08 + 0.92 * k,
        }}
      >
        {label}
      </div>
      <div
        style={{
          ...layer,
          top: tall ? '10%' : '4%',
          bottom: tall ? '-10%' : '-4%',
          filter: 'drop-shadow(0 27px 40px ' + (paper ? '#10102151' : '#00000051') + ')',
        }}
      >
        <Studio alpha f={subject} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: '5%',
          top: '7%',
          ...row,
          gap: 15,
          font: '520 34px ' + sans,
          letterSpacing: '-.046em',
        }}
      >
        <Mark size={48} color={ink} />
        Forma
      </div>
      <div style={{ position: 'absolute', right: '5%', top: '8%', font: '28px ' + mono }}>
        {detail || '01 / 03'}
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: '7%',
          left: '5%',
          font: '450 32px ' + mono,
          letterSpacing: '.01em',
        }}
      >
        {data.items?.[0] ?? 'STUDIO EDITION'}
      </div>
      <div style={{ position: 'absolute', bottom: '7%', right: '5%', ...row, gap: 8 }}>
        {(paper
          ? ['#3d3f46', '#8f8f94', '#f7f7f7']
          : ember
            ? ['#c2290a', '#fa4d04', '#ffd0a5']
            : ['#8fa9ff', '#c59cf9', '#f4ebff']
        ).map((c) => (
          <i
            key={c}
            style={{
              width: 33,
              height: 33,
              borderRadius: '50%',
              background: c,
              border: '1px solid ' + ink + '40',
            }}
          />
        ))}
      </div>
    </div>
  )
}
registerShot('x:logotype', MarkType)
registerShot('x:direction', Direction)
registerShot('x:finder', Finder)
registerShot('x:palette', Palette)
