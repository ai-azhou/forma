import { Chapter, useFrame, cjk } from './Layout'
import { abs, white, paper, ink, wash, font, coast, move, ease, Legend, Fx, track, posters } from './Layout'
const frame = (...ids: number[]) => ids.map((x) => posters[x])
const covers = frame(13, 16, 12, 15, 14, 17)
export function Collection({ t }: { t: number }) {
  const { tall, zh } = useFrame()
  const cuts = [0, 1.34, 2.34, 3.5, 4.5, 5.52, 6.43, 7.26, 8.15, 9]
  const i = cuts.filter((v) => t >= v).length - 1
  const s = t - cuts[i],
    d = cuts[i + 1] - cuts[i],
    u = ease(s, d + 0.07),
    k = coast(s, 0, d + 0.06)
  const fg = [ink, ink, white, white, white, ink, ink, ink, white][i]
  const names = [
    'Portal',
    'Triptych',
    'Planes',
    'Louvers',
    'Proof Sheet',
    'Depth Deck',
    'Fan',
    'Holographic Foil',
    'Mosaic',
  ]
  const pointer = track(0.07 + 0.862 * k, 0.7 - 0.35 * u)
  return (
    <>
      {wash(
        [
          paper,
          paper,
          'radial-gradient(ellipse at 65% 32%,#31313a,#0b0b10)',
          ink,
          ink,
          '#e7e7e7',
          paper,
          'radial-gradient(ellipse at 56% 0%,#ffffff,#c7c8cf)',
          ink,
        ][i],
      )}
      {i === 0 ? (
        <>
          <Fx
            id="portal"
            t={s}
            d={d}
            item={{
              images: frame(tall ? 12 : 0),
              x: tall ? 0.5 : 0.5 + 0.247 * u,
              y: tall ? 0.57 : 0.495,
              box: [917, 917],
              scale: 2.49 - 1.77 * u,
              pointer,
            }}
          />
          <div
            style={{
              ...abs(tall ? 76 : 90, tall ? 210 : 347),

              color: ink,
              clipPath: 'inset(0 ' + 100 * Math.max(0, 1 - 1.35 * u) + '% 0 0)',
              translate: move(s, -120, 0, d + 0.05) + 'px 0',
            }}
          >
            <Chapter name="Containers" align="left" size={tall ? 156 : 216} />
          </div>
        </>
      ) : i === 1 ? (
        <Fx
          id="triptych"
          t={s}
          d={d}
          item={{
            images: tall ? frame(1, 0, 5) : frame(13, 12, 16),
            box: tall ? [774, 435] : [529, 771],
            scale: 1.82 - 0.83 * u,
            x: 0.575 - 0.075 * u,
            y: 0.473,
            pointer,
          }}
        />
      ) : i === 2 ? (
        <Fx
          id="planes"
          t={s}
          d={d}
          item={{
            images: frame(1, 0, 5),
            box: [853, 480],
            pointer: track(0.18 + 0.62 * k, 0.012 + 0.62 * k),
            x: 0.424 + 0.042 * k,
            y: 0.472,
            scale: tall ? 1.22 - 0.317 * u : 1.37 - 0.312 * u,
          }}
        />
      ) : i === 3 ? (
        <Fx
          id="louvers"
          t={0.42 * k + (0.58 * s) / d}
          d={1}
          item={{
            images: tall ? frame(16, 12) : frame(5, 10),
            box: tall ? [799, 1215] : [1424, 801],
            scale: 1.12 - 0.12 * u,
            y: 0.473,
          }}
        />
      ) : i === 4 ? (
        <Fx
          id="proof-sheet"
          t={0.51 + s * 0.41 + 3.63 * u}
          d={8}
          item={{
            images: frame(1, 2, 8, 10, 0, 11, 5, 7),
            text: '',
            scale: tall ? 1.92 - 0.61 * u : 1.65 - 0.442 * u,
            pointer,
          }}
        />
      ) : i === 5 ? (
        <Fx
          id="depth-deck"
          t={0.82 + 1.98 * u + 0.39 * s}
          d={5}
          item={{ images: covers, scale: tall ? 1.07 - 0.285 * k : 1.16 - 0.248 * k, y: 0.472 }}
        />
      ) : i === 6 ? (
        <Fx
          id="fan"
          t={s}
          d={d}
          item={{
            images: covers,
            scale: tall ? 1.16 - 0.39 * u : 1.64 - 0.675 * u,
            pointer: track(0.07 + 0.78 * u, 0.44),
            y: 0.464,
          }}
        />
      ) : i === 7 ? (
        <Fx
          id="foil"
          t={s}
          d={d}
          item={{
            images: frame(12),
            text: '',
            detail: '',
            pointer: track(0.06 + 0.782 * k, 0.35 + 0.27 * k),
            scale: tall ? 1.69 - 0.32 * u : 1.44 - 0.296 * u,
            y: 0.45,
            design: { preset: 'light-sans', face: 'sans', weight: 375, radius: 32 },
          }}
        />
      ) : (
        <Fx
          id="mosaic"
          t={1.35 + 0.62 * k + s * 0.38}
          d={5}
          item={{
            images: frame(13, 17, 14, 12, 15, 16, 13, 15, 12, 16, 17, 12, 14),
            pointer,
            scale: tall ? 2.36 - 1.06 * u : 2.85 - 1.62 * u,
          }}
        />
      )}
      {i === 8 && wash('linear-gradient(0deg,#05050af8,transparent 33%)')}
      <Legend title={names[i]} t={s} fg={fg} series="Containers" />
    </>
  )
}
