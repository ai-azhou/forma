import { Chapter, useFrame, cjk } from './Layout'
import {
  mid,
  white,
  paper,
  ink,
  blue,
  font,
  Fx,
  Legend,
  wash,
  move,
  ease,
  coast,
  shot,
  track,
  posters,
} from './Layout'
export function Type({ t }: { t: number }) {
  const { tall, zh } = useFrame()
  const seq = [0, 0.9, 1.54, 2.18, 3, 3.76, 4.85, 5.5, 6]
  const i = seq.filter((v) => v <= t + 1e-6).length - 1
  const s = t - seq[i],
    d = seq[i + 1] - seq[i],
    q = ease(s, d + 0.08),
    k = coast(s, 0, d + 0.08)
  const title = [
    'Outline',
    'Pressure',
    'Hinge',
    'Iridium',
    'Flipboard',
    'Micro Slats',
    'Arc Type',
    'Word Focus',
  ][i]
  const fg = [white, ink, white, white, ink, white, white, ink][i]
  const light = { ink: fg, weight: 355 }
  return (
    <>
      {wash(
        [
          ink,
          paper,
          blue,
          'radial-gradient(ellipse at 25% 160%,#342e53,#09090c 69%)',
          paper,
          ink,
          '#171922',
          paper,
        ][i],
      )}
      {i === 0 ? (
        <Fx
          id="outline"
          t={s + 0.084}
          d={1.06}
          item={{
            ...light,
            color: '#ced4ff',
            size: zh ? (tall ? 188 : 254) : tall ? 147 : 271,
            text: zh ? '动态排版' : 'Typography',
            scale: 1.16 - 0.16 * q,
            y: 0.476,
          }}
        />
      ) : i === 1 ? (
        <Fx
          id="pressure"
          t={s}
          d={d}
          item={{
            ...light,
            color: blue,
            text: zh ? '动态排版' : 'Typography',
            size: zh ? (tall ? 188 : 254) : tall ? 147 : 271,
            y: 0.486,
            scale: 1 - 0.056 * k,
            pointer: track(0.02 + 0.937 * k, 0.5),
          }}
        />
      ) : i === 2 ? (
        <Fx
          id="hinge"
          t={s + 0.066}
          d={d + 0.09}
          item={{ ...light, text: 'Forma', size: tall ? 290 : 417, scale: 1.17 - 0.17 * q }}
        />
      ) : i === 3 ? (
        <>
          <Fx
            id="iridium"
            t={s}
            d={d}
            item={{
              ...light,
              text: 'Forma',
              size: tall ? 290 : 417,
              y: tall ? 0.456 : 0.411,
              scale: 1 - 0.041 * k,
              pointer: track(k, 0.5),
              color: '#888dfd',
            }}
          />
          <Fx
            id="mirror-type"
            t={s}
            d={d}
            style={{
              transform: tall ? 'translateY(85px) scaleY(-.69)' : 'translateY(122px) scaleY(-.69)',
              opacity: 0.56,
              filter: 'blur(4px)',
              maskImage: 'linear-gradient(0deg,black 0%,transparent 50%)',
            }}
            item={{
              ...light,
              text: 'Forma',
              size: tall ? 290 : 417,
              y: tall ? 0.456 : 0.411,
              scale: 1 - 0.041 * k,
              pointer: track(k, 0.5),
              color: '#9994ec',
            }}
          />
        </>
      ) : i === 4 ? (
        <Fx
          id="flipboard"
          t={s + 0.042}
          d={d + 0.08}
          item={{
            ...light,
            text: 'Motion',
            detail: 'Forma∙',
            color: blue,
            size: tall ? 171 : 284,
            scale: 1.08 - 0.105 * q,
            design: {
              preset: 'light-sans',
              face: 'sans',
              weight: 375,
              tracking: -0.052,
              surface: '#e2e3e1',
              radius: 20,
            },
          }}
        />
      ) : i === 5 ? (
        <Fx
          id="micro-slats"
          t={s}
          d={d}
          res={1.28}
          item={{ color: '#e6edff', text: 'Motion', weight: 412 }}
          rig={{
            drive: [
              [0, 0.05],
              [d * 0.62, 0.9],
              [d, 1],
            ],
            azimuth: shot(-39, 1, d + 0.08),
            elevation: shot(-17, 0, d + 0.083),
            dolly: shot(tall ? 2.87 : 1.91, tall ? 8.68 : 4.83, d + 0.09),
            sweep: shot(-1.02, 0.98, d + 0.07),
            focus: 0,
            iris: 0.57,
            power: 1.14,
          }}
        />
      ) : i === 6 ? (
        <>
          {[0, 1, 2].map((j) => (
            <Fx
              key={j}
              id="arc-type"
              t={1.7 + 0.45 * k + s * 0.68 + j * 0.18}
              item={{
                ...light,
                weight: 347,
                text: 'Forma Motion',
                size: tall ? 139 : 233,
                y: tall ? 0.395 + 0.112 * j : 0.306 + 0.205 * j,
                ink: j === 1 ? white : '#6e7997',
              }}
            />
          ))}
        </>
      ) : (
        <Fx
          id="focus-words"
          t={s}
          d={d}
          item={{
            ...light,
            text: 'Forma Motion',
            starts: [0, 0.23],
            size: tall ? 147 : 237,
            color: '#4245e6',
            scale: 1.11 - q * 0.12,
          }}
        />
      )}
      {i < 2 && zh && (
        <div
          style={{
            ...mid(tall ? 540 : 960, tall ? 1117 : 731),
            ...font(tall ? 40 : 51, 365, -0.033),
            color: fg,
            opacity: 0.72,
            translate: '0 ' + 38 * (1 - q) + 'px',
          }}
        >
          Typography
        </div>
      )}
      <Legend t={s} fg={fg} title={title} series="Typography" />
    </>
  )
}
export function Surfaces({ t }: { t: number }) {
  const { tall, zh } = useFrame()
  const stamps = [0, 0.85, 1.38, 1.94, 2.5, 3.33, 4.16, 5]
  const i = stamps.filter((v) => t >= v).length - 1
  const s = t - stamps[i],
    d = stamps[i + 1] - stamps[i]
  const q = coast(s, 0, d + 0.025),
    texture = i < 4
  const id = ['fluted', 'etch', 'riso', 'dots', 'shutter', 'frost', 'liquify'][i]
  const fg = white
  const progress = (0.48 * s) / d + 0.52 * q
  const plate = tall ? [12, 12, 12, 12, 15, 13, 14, 12] : [0, 0, 0, 0, 2, 1, 3, 0]
  const color = ['#bad1ff', '#1031a4', '#e33214', '#b2a7ff', white, '#dbdfff', white][i]
  return (
    <>
      <Fx
        id={id}
        t={texture ? 1.31 + t * 0.52 + q * 0.29 : progress}
        res={1.55}
        d={texture ? 6 : 1}
        item={{
          images: [posters[plate[i]], posters[plate[i + 1]]],
          color,
          pointer: track(0.11 + q * 0.71, 0.365),
          scale: texture ? 1.15 - 0.142 * ease(t, 2.7) : 1.041 + 0.049 * (1 - q),
        }}
      />
      {i === 0 && (
        <>
          {wash('#080818', 0.61)}
          <div
            style={{
              ...mid(tall ? 540 : 960, tall ? 960 : 540),
              translate: move(s, 155, -12, d + 0.09) + 'px 0',
            }}
          >
            <Chapter name="Textures" size={tall ? 187 : 254} />
          </div>
        </>
      )}
      {i === 4 && (
        <>
          {wash('#080812', 0.66)}
          <div
            style={{
              ...mid(tall ? 540 : 960, tall ? 960 : 540),

              translate: '0 ' + move(s, 123, -12, d + 0.09) + 'px',
            }}
          >
            <Chapter name="Transitions" size={tall ? 187 : 254} />
          </div>
        </>
      )}
      {fg === white && wash('linear-gradient(0deg,#050510cb,transparent 22%)')}
      <Legend
        t={s}
        fg={fg}
        title={['Fluted Glass', 'Etching', 'Risograph', 'Halftone', 'Shutter', 'Frost', 'Liquify'][i]}
        series={texture ? 'Textures' : 'Transitions'}
      />
    </>
  )
}
