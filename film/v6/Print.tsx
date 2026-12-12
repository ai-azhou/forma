import { registerShot } from '../../src/fx/Extensions'
import type { Frame } from '../../src/fx/types'
import { abs, mid, white, paper, ink, orange, blue, Mark, range, font, Fx } from './Layout'
/** Landscape and portrait editions of one identity. These images are inputs to the texture, transition and container passes. */
export function Print(f: Frame) {
  const n = Math.round(f.t) % 18
  const col = [
    blue,
    '#ef401d',
    ink,
    '#a7abed',
    paper,
    '#cbda68',
    '#e0e4f2',
    ink,
    '#fad2c7',
    orange,
    blue,
    paper,
    blue,
    paper,
    orange,
    ink,
    paper,
    blue,
  ][n]
  const dark = [4, 5, 6, 8, 11].includes(n)
  const fg = dark ? ink : white
  const badge = (
    <div style={{ ...abs(90, 81), display: 'flex', alignItems: 'center', gap: 14 }}>
      <Mark size={80} />
      <div style={{ ...font(84, 422, -0.073), marginTop: -4 }}>Forma</div>
    </div>
  )
  const motif = (w: number, x = 960, y = 540) => (
    <div style={{ ...mid(x, y) }}>
      <Mark size={w} />
    </div>
  )
  const name = (s: string, w: number, x = 960, y = 540) => (
    <div style={{ ...mid(x, y), ...font(w, 366, -0.083) }}>{s}</div>
  )
  return (
    <div
      style={{
        position: 'relative',
        width: 1920,
        height: 1080,
        overflow: 'hidden',
        background: col,
        color: fg,
      }}
    >
      {n === 12 ? (
        <>
          <Fx
            id="drape"
            t={3.4}
            res={1.3}
            item={{ color: '#3441fd', rig: { grain: 0.044, drive: 0.63, sweep: 0.76 } }}
          />
          {motif(455)}
        </>
      ) : n === 13 ? (
        <>
          <Fx id="grainfield" t={1.5} res={1.3} item={{ color: '#ff3f0a', scale: 1.32 }} />
          {name('Forma', 191)}
        </>
      ) : n === 14 ? (
        <>
          <Fx id="opal" t={3.6} res={1.3} item={{ color: '#98c7ff', scale: 1.75 }} />
          <div style={{ color: ink }}>{name('Aa', 431)}</div>
        </>
      ) : n === 15 ? (
        <>
          <Fx
            id="alloy-mark"
            t={2.2}
            res={1.3}
            item={{ color: '#6f79d7' }}
            rig={{
              dolly: 6.7,
              elevation: 16,
              bank: -8,
              azimuth: -20,
              paper: 0.012,
              sweep: 1.22,
              split: 0.07,
            }}
          />
        </>
      ) : n === 16 ? (
        <>
          <div style={{ color: ink }}>
            {range(24).map((i) => (
              <div
                key={i}
                style={{
                  ...mid(960, 540),
                  width: 542 - i * 17,
                  height: 569 - i * 18,
                  border: '3px solid',
                  borderRadius: '46% 54% 38% 62%',
                  transform: 'translate(-50%,-50%) rotate(' + i * 8 + 'deg)',
                }}
              />
            ))}
            {motif(113)}
          </div>
        </>
      ) : n === 17 ? (
        <>
          <Fx id="silk" t={2.12} res={1.3} item={{ color: '#8c77ff' }} />
          {name('Flow', 228)}
        </>
      ) : n === 0 ? (
        <>
          <Fx
            id="drape"
            t={3.4}
            res={1.52}
            item={{ color: '#3441fd', rig: { grain: 0.044, drive: 0.63, sweep: 0.76 } }}
          />
          {motif(763)}
        </>
      ) : n === 1 ? (
        <>
          <Fx id="grainfield" t={1.5} res={1.52} item={{ color: '#ff3f0a', scale: 1.32 }} />
          {name('Forma', 533)}
        </>
      ) : n === 2 ? (
        <>
          <Fx
            id="alloy-mark"
            t={1.21}
            res={1.52}
            item={{ color: '#6980d9' }}
            rig={{
              dolly: 2.98,
              elevation: 11,
              azimuth: -28,
              bank: -8,
              paper: 0.005,
              sweep: 1.44,
              split: 0.44,
              rim: 1.29,
              focus: -0.15,
              iris: 0.51,
            }}
          />
          {badge}
        </>
      ) : n === 3 ? (
        <>
          <Fx id="opal" t={3.6} res={1.52} item={{ color: '#98c7ff', scale: 1.75 }} />
          <div style={{ color: ink }}>{name('Motion', 511)}</div>
        </>
      ) : n === 4 ? (
        <>
          <div style={{ color: blue }}>
            {range(12).map((i) => (
              <div key={i} style={{ opacity: Math.pow(1 - i / 14, 1.36) }}>
                {motif(721, 1480 - 96 * i, 525)}
              </div>
            ))}
          </div>
          {badge}
        </>
      ) : n === 5 ? (
        <>
          {range(22).map((i) => (
            <div
              key={i}
              style={{
                ...mid(960, 540),
                width: 870 - i * 28,
                height: 870 - i * 29,
                border: '5px solid',
                borderRadius: '46% 54% 38% 62%',
                transform: 'translate(-50%,-50%) rotate(' + i * 8 + 'deg)',
              }}
            />
          ))}
          {motif(214)}
          {badge}
        </>
      ) : n === 6 ? (
        <>
          <Fx
            id="lens-stack"
            t={2.31}
            res={1.52}
            item={{ x: 0.69, text: 'FORMA     /     OPTICS', detail: 'F 1.4', color: '#747cc8' }}
            rig={{
              dolly: 3.11,
              elevation: 12,
              azimuth: -38,
              bank: -15,
              paper: 0.99,
              sweep: 0.9,
              split: 0.04,
            }}
          />
          {name('Optics', 222, 392, 544)}
        </>
      ) : n === 7 ? (
        <>
          <Fx id="silk" t={2.12} res={1.52} item={{ color: '#958eff' }} />
          {name('Flow', 466)}
        </>
      ) : n === 8 ? (
        <>
          <div style={{ color: '#d63518' }}>{name('Aa', 826)}</div>
          {badge}
        </>
      ) : n === 9 ? (
        <>
          <div style={{ color: ink }}>{motif(1365, 1256, 594)}</div>
          {badge}
        </>
      ) : n === 10 ? (
        <>
          {range(14).map((i) => (
            <div
              key={i}
              style={{
                ...mid(960, 472 + i * i * 1.9),
                ...font(568, 354, -0.08),
                WebkitTextStroke: '2px white',
                color: i ? 'transparent' : white,
                opacity: 1 - i / 15,
              }}
            >
              Forma
            </div>
          ))}
        </>
      ) : (
        <>
          <Fx
            id="alloy-mark"
            t={2.3}
            res={1.52}
            item={{ finish: 'glass', color: '#9770ff' }}
            rig={{ dolly: 3.8, elevation: 16, bank: 7, azimuth: -26, paper: 1, sweep: 0.47, split: 0.32 }}
          />
          {badge}
        </>
      )}
    </div>
  )
}
registerShot('x:print-six', Print)
