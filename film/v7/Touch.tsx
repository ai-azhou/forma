import { Chapter, useFrame, cjk } from './Layout'
import {
  abs,
  mid,
  white,
  paper,
  ink,
  blue,
  Mark,
  range,
  font,
  Fx,
  Legend,
  wash,
  move,
  ease,
  coast,
  track,
  posters,
  img,
} from './Layout'
import { positionAt, type PositionKey } from '../../src/Timeline'
const spline: PositionKey[] = range(74).map((j) => {
  const time = j * 0.02
  const v = (time - 0.34) / 1.02
  const x = v < 0 ? 0.083 + v * 1.95 : 0.083 + 0.793 * coast(v)
  return [time, x, 0.49 + 0.171 * Math.cos(x * 8.3 + 0.78)]
})
export function Touch({ t }: { t: number }) {
  const { tall, zh } = useFrame()
  const cuts = [0, 1.25, 2.23, 3.1, 4, 5, 5.94, 6.88, 8]
  const i = cuts.filter((v) => v <= t + 1e-6).length - 1
  const s = t - cuts[i],
    d = cuts[i + 1] - cuts[i]
  const u = ease(s, d + 0.04),
    k = coast(s, 0, d + 0.08)
  const [tipX, tipY] = positionAt(s + 0.34, spline, undefined, 'coast')
  const dark = [true, false, false, false, true, true, true, true][i]
  const fg = dark ? white : ink
  const x = tall ? 0.22 + 0.526 * k : 0.142 + 0.612 * k,
    y = 0.5 + 0.11 * Math.cos(6.2 * k)
  const accent = '#c8c2ff'
  const names = [
    'Haptic Ring',
    'Rocker',
    'Peel',
    'Liquid Dots',
    'Ribbon',
    'Tracking Box',
    'Loupe',
    'Cursor Zoom',
  ]
  return (
    <>
      {wash(
        [
          'radial-gradient(ellipse at 76% 55%,#1d1b28,#0a0a0d 55%)',
          'linear-gradient(24deg,#cacbd1,#f8f8f9)',
          paper,
          '#f3f2ef',
          ink,
          ink,
          ink,
          ink,
        ][i],
      )}
      {i === 0 ? (
        <>
          <Fx
            id="haptic"
            t={s + 0.04}
            d={d + 0.05}
            item={{
              x: tall ? 0.5 : 0.759,
              y: tall ? 0.58 : 0.496,
              text: '',
              detail: '%',
              color: accent,
              scale: tall ? 2.02 - 0.397 * u : 1.98 - 0.775 * u,
              weight: 353,
            }}
          />
          <div
            style={{
              ...abs(tall ? 78 : 93, tall ? 210 : 328),

              translate: move(s, 147, 0, d + 0.08) + 'px 0',
            }}
          >
            <Chapter name="Touch" align="left" size={tall ? 166 : 228} />
          </div>
        </>
      ) : i === 1 ? (
        <Fx
          id="rocker"
          t={s}
          d={d}
          item={{
            text: zh ? '亮色' : 'Light',
            detail: zh ? '暗色' : 'Dark',
            pointer: track(0.027 + 0.938 * k, 0.41),
            color: '#b0a4ff',
            design: { preset: 'light-sans', face: 'sans', weight: 375, radius: 79 },
            scale: tall ? 1.68 - 0.47 * u : 2.05 - 0.623 * u,
            rotation: move(s, -0.24, 0.027, d + 0.05),
          }}
        />
      ) : i === 2 ? (
        <>
          <div
            style={{
              ...mid(tall ? 540 : 960, tall ? 960 : 540),
              ...font(tall ? 258 : 418, 350, -0.083),
              color: '#c5c6ce',
            }}
          >
            Motion
          </div>
          <Fx
            id="peel"
            t={1.27 - 1.12 * k}
            d={2}
            item={{
              text: 'Forma',
              color: blue,
              scale: 1.39 - 0.467 * u,
              x: 0.5 + 0.163 * u,
              y: 0.47 + 0.046 * k,
              rotation: 0.11 - 0.24 * k,
            }}
          />
        </>
      ) : i === 3 ? (
        <>
          <Fx
            id="liquid-dots"
            t={0.57 + 0.73 * k + 0.41 * s}
            item={{ ink: blue, color: blue, scale: 2.34 - 0.72 * u }}
          />
          <div
            style={{
              ...mid(tall ? 540 : 960, tall ? 960 : 540),
              ...font(tall ? 260 : 301, 349, -0.077),
              mixBlendMode: 'difference',
              color: 'white',
            }}
          >
            Forma
          </div>
        </>
      ) : i === 4 ? (
        <>
          <div
            style={{
              ...mid(tall ? 540 : 960, tall ? 960 : 540),

              transform: 'translate(-50%,-50%) scale(' + move(s, 1.37, 0.99, d + 0.07) + ')',
            }}
          >
            <Chapter name="Pointers" size={tall ? 165 : 230} />
          </div>
          <Fx id="ribbon" t={s + 0.34} item={{ color: blue, ink: accent, pointer: spline }} />
          <Fx
            id="pointer"
            t={s + 0.825}
            d={2.4}
            item={{ text: '', color: '#7774ff', x: tipX - 0.002, y: tipY - 0.005, scale: 1.48 - 0.28 * k }}
          />
        </>
      ) : i === 5 ? (
        <>
          <div style={{ ...mid((tall ? 1080 : 1920) * x, (tall ? 1920 : 1080) * y) }}>
            <Mark size={304} />
          </div>
          <Fx
            id="pursuit"
            t={s + 0.13}
            d={1.42}
            item={{ pointer: track(x, y), box: [354, 289], text: 'Forma', color: '#bbb7ff' }}
          />
        </>
      ) : i === 6 ? (
        <>
          {img(posters[2])}
          <Fx
            id="spotlight"
            t={s + 0.22}
            d={d + 0.26}
            item={{ size: 302, color: accent, pointer: track(0.26 + 0.392 * k, 0.597 - 0.149 * k) }}
          />
          <Fx
            id="loupe"
            t={s + 0.13}
            d={d + 0.16}
            item={{
              images: [posters[2]],
              size: 290,
              amount: 1.84,
              color: '#e2e6ff',
              pointer: track(0.26 + 0.392 * k, 0.597 - 0.149 * k),
            }}
          />
        </>
      ) : (
        <Fx
          id="cursor-zoom"
          t={0.12 + 0.56 * k}
          d={1}
          item={{
            images: [posters[2]],
            amount: 2.13,
            color: accent,
            pointer: track(0.638 - 0.15 * k, 0.48 + 0.075 * k),
          }}
        />
      )}
      {i >= 6 && wash('linear-gradient(0deg,#0a0a0c99,transparent 22%)')}
      <Legend title={names[i]} t={s} fg={fg} series={i < 4 ? 'Touch' : 'Pointers'} />
    </>
  )
}
