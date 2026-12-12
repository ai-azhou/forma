import { white, ink, blue, paper, wash, Fx, Legend, range, coast, ease } from './Layout'
/** All displayed figures are real quantities, including the camera response plot. */
const labels = ['Inflect', 'Token Stream', 'Motion Curve', 'Bar Chart', 'Matrix', 'Ratio', 'Equation']
const curve = range(65).map((i) => +(100 * ease(i, 64)).toFixed(2))
export function Information({ t }: { t: number }) {
  const cuts = [0, 0.95, 1.87, 3, 3.8, 4.49, 5.2, 6]
  const i = cuts.filter((v) => t + 1e-6 >= v).length - 1
  const d = cuts[i + 1] - cuts[i],
    s = t - cuts[i],
    u = ease(s, d + 0.06),
    k = coast(s, 0, d + 0.05)
  const fg = [white, ink, white, ink, white, ink, white][i]
  const accent = '#a9a5ff'
  const style = { ink: fg, weight: 360, scale: 1.266 - 0.124 * u, y: 0.482 }
  const a = 0.075 + 0.922 * ((s / d) * 0.62 + 0.38 * k)
  return (
    <>
      {wash(
        [ink, paper, 'radial-gradient(ellipse at bottom,#222137,#08080e 77%)', paper, blue, paper, ink][i],
      )}
      {i === 0 ? (
        <Fx
          id="inflect"
          t={s + 0.135}
          d={d + 0.16}
          item={{ ...style, text: 'Information', detail: '', amount: 0, size: 237, color: accent }}
        />
      ) : i === 1 ? (
        <Fx
          id="token-stream"
          t={a}
          d={1}
          item={{ ...style, items: ['Forma', 'in', 'motion.'], scale: 1.45 - 0.15 * u, color: blue }}
        />
      ) : i === 2 ? (
        <Fx
          id="trace"
          t={a}
          d={1}
          item={{
            ...style,
            text: 'Camera travel',
            detail: '%',
            color: accent,
            items: ['0 s', '', '', '', '1 s'],
            values: curve,
          }}
        />
      ) : i === 3 ? (
        <Fx
          id="rank"
          t={a}
          d={1}
          item={{
            ...style,
            text: 'Components',
            amount: 0,
            detail: '',
            items: ['Backgrounds', 'Typography', 'Interactions', 'Gallery'],
            values: [24, 18, 16, 12],
            color: blue,
          }}
        />
      ) : i === 4 ? (
        <Fx
          id="matrix"
          t={a}
          d={1}
          item={{
            ...style,
            color: white,
            amount: 67,
            text: 'Alpha support',
            design: { preset: 'light-sans', face: 'sans', weight: 375, tracking: -0.05, radius: 27 },
          }}
        />
      ) : i === 5 ? (
        <Fx
          id="ratio"
          t={a}
          d={1}
          item={{
            ...style,
            text: 'Components',
            amount: 0,
            items: ['Alpha', 'Opaque'],
            detail: '',
            values: [127, 62],
            color: blue,
          }}
        />
      ) : (
        <Fx
          id="equation"
          t={a}
          d={1}
          item={{
            ...style,
            text: '',
            items: ['127  +  62', '189'],
            color: white,
            scale: 1.72 - 0.31 * u + 0.22 * k,
          }}
        />
      )}
      <Legend t={s} fg={fg} title={labels[i]} series="Information" />
    </>
  )
}
