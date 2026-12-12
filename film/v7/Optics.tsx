import {
  useFrame,
  Chapter,
  abs,
  mid,
  layer,
  white,
  paper,
  ink,
  wash,
  Mark,
  font,
  coast,
  move,
  ease,
  shot,
  Legend,
  Slide,
  Fx,
} from './Layout'

export function Origin({ t }: { t: number }) {
  const { tall } = useFrame()
  const a = t < 1.58,
    b = t < 2.36,
    c = t < 3.05
  const u = t - (a ? 0 : b ? 1.58 : c ? 2.36 : 3.05)
  if (a || b)
    return (
      <>
        <Fx
          id="alloy-mark"
          key={a ? 'metal' : 'glass'}
          t={u}
          d={a ? 1.58 : 0.78}
          res={1.38}
          item={{ finish: a ? 'chrome' : 'glass', color: a ? '#e4e6ff' : '#7c70ff' }}
          rig={{
            paper: a ? 0.013 : 0.97,
            azimuth: a ? shot(-55, -9, 1.6) : shot(-9, 14, 0.8),
            elevation: a ? shot(28, 4, 1.6) : shot(4, -6, 0.8),
            bank: a ? shot(28, 0, 1.6) : 0,
            dolly: a ? shot(1.04, 4.15, 1.61) : shot(4.15, 4.76, 0.8),
            split: a ? shot(0.43, 0, 1.62) : 0,
            focus: a ? shot(-0.55, -0.18, 1.65) : -0.13,
            iris: a ? 0.77 : 0.36,
            sweep: a ? shot(-1.63, 1.58, 1.64) : shot(0.21, 1.86, 0.82),
            rim: 1.25,
            key: a ? shot(0.15, 1.12, 1.58) : 1.07,
            fill: 0.5,
            power: a ? 1.06 : 0.92,
          }}
        />
        {a && wash('#050509', 0.85 * (1 - ease(t, 0.95)))}
      </>
    )
  if (c)
    return (
      <>
        <Fx
          id="drape"
          t={2.44 + u * 0.6}
          item={{ color: '#7753ed', rig: { grain: 0.061, drive: 0.66, sweep: 0.69, split: 0.2 } }}
        />
        <div
          style={{
            ...mid(tall ? 540 : 960, tall ? 960 : 540),
            scale: 1,
            transform: 'translate(-50%,-50%) scale(' + move(u, 1.19, 0.91, 0.73) + ')',
          }}
        >
          <Mark size={614} />
        </div>
      </>
    )
  return (
    <>
      {wash(paper)}
      <div
        style={{
          ...mid(tall ? 540 : 960, tall ? 960 : 540),
          display: 'flex',
          alignItems: 'center',
          gap: 34,
          color: ink,
          transform:
            'translate(-50%,-50%) scale(' +
            (tall ? move(u, 0.85, 0.668, 1.15) : move(u, 1.32, 0.97, 1.15)) +
            ')',
        }}
      >
        <Mark size={335} />
        <div style={{ ...font(365, 388, -0.076), marginTop: -25 }}>Forma</div>
      </div>
    </>
  )
}
export function Camera({ t }: { t: number }) {
  const { tall } = useFrame()
  if (t < 1.5)
    return (
      <>
        <Fx
          id="lens-stack"
          t={t}
          d={1.5}
          item={{
            x: tall ? 0.52 : 0.785,
            y: tall ? 0.587 : 0.515,
            text: 'FORMA     •     MOTION',
            detail: 'F   /   1.4        50 mm',
            color: '#859fff',
          }}
          res={1.23}
          rig={{
            azimuth: shot(-76, -34, 1.55),
            dolly: shot(2.03, tall ? 4.08 : 3.68, 1.54),
            focus: shot(-0.91, -0.57, 1.54),
            elevation: shot(19, 9, 1.54),
            bank: shot(24, 5, 1.54),
            iris: 0.98,
            drive: shot(0.15, 0.83, 1.55),
            split: shot(0.34, 0.05, 1.54),
            sweep: shot(-1, 1.51, 1.67),
            power: 1.09,
            rim: 1.36,
          }}
        />
        {wash(
          tall
            ? 'linear-gradient(180deg,#08080b99,transparent 43%)'
            : 'linear-gradient(90deg,#08080beb,transparent 66%)',
        )}
        <Slide t={t + 0.085} d={1.72} by={216} style={{ ...abs(tall ? 78 : 102, tall ? 188 : 334) }}>
          <Chapter name="Camera" align="left" size={tall ? 163 : 231} />
        </Slide>
        {!tall && wash('linear-gradient(0deg,#06060a85,transparent 22%)')}
        <Legend t={t} title="Lens Stack" series="Orbit   /   Focus" />
      </>
    )
  const s = t - 1.5
  return (
    <>
      <Fx
        id="alloy-mark"
        t={s}
        d={1.5}
        res={1.36}
        item={{ color: '#2543ff', x: tall ? 0.5 : 0.457 }}
        rig={{
          dolly: shot(1.88, tall ? 5.46 : 3.67, 1.56),
          elevation: shot(17, 26, 1.55),
          azimuth: shot(-62, -40, 1.56),
          bank: shot(-38, -17, 1.55),
          sweep: shot(-1.7, 1.12, 1.55),
          split: shot(0.14, 1.05, 1.55),
          paper: 0.99,
          iris: 1.33,
          focus: shot(-0.58, 0.25, 1.58),
          fill: 0.73,
          rim: 1.4,
          power: 0.99,
        }}
      />
      <Fx
        id="luma-dust"
        t={s + 1}
        item={{ intensity: 0.4, color: '#fffaff' }}
        style={{ mixBlendMode: 'screen' }}
      />
      {wash('linear-gradient(0deg,#f4f4f6bb,transparent 20%)')}
      <Legend t={s} fg={ink} title="Depth of Field" series="Rack focus" />
    </>
  )
}
export function Light({ t }: { t: number }) {
  const { tall } = useFrame()
  const u = coast(t, 0, 4),
    k = ease(t, 3.9)
  if (t >= 3.48)
    return (
      <>
        <Fx
          id="iris-drive"
          t={1.7 + 0.79 * (t - 3.48)}
          item={{ color: '#9b93ff', scale: move(t - 3.48, 1, 2.19, 0.58) }}
        />
        <div style={{ ...mid(tall ? 540 : 960, tall ? 960 : 540) }}>
          <Mark size={149 - 31 * ease(t - 3.48, 0.62)} />
        </div>
      </>
    )
  return (
    <>
      <Fx
        id="alloy-mark"
        t={t}
        d={3.48}
        res={1.38}
        item={{ x: tall ? 0.522 : 0.677, y: tall ? 0.574 : 0.507, color: '#8482ff' }}
        rig={{
          azimuth: shot(-32, 8, 3.61),
          elevation: shot(13, -5, 3.6),
          dolly: shot(2.16, tall ? 4.15 : 3.44, 3.65),
          bank: shot(-19, 3, 3.6),
          split: shot(0.47, 0, 3.64),
          focus: -0.135,
          iris: 0.78,
          paper: 0,
          key: [
            [0, 0.02],
            [1, 0.12],
            [1.53, 1.25],
            [3.55, 0.82],
          ],
          fill: [
            [0, 0.025],
            [1.53, 0.095],
            [2.3, 0.87],
            [3.55, 0.71],
          ],
          rim: shot(0.51, 1.44, 3.68),
          sweep: [
            [0, -1.48],
            [1.12, -0.57],
            [2.72, 1.51],
            [3.55, 1.9],
          ],
          power: [
            [0, 0.27],
            [0.73, 0.64],
            [2.35, 1.07],
            [3.55, 0.87],
          ],
        }}
      />
      <Fx
        id="gobo"
        t={0.7 + t * 0.4}
        item={{ color: '#aab1ff', intensity: 0.28 }}
        style={{ mixBlendMode: 'soft-light', opacity: 0.38 }}
      />
      <Fx
        id="streak"
        t={t * 0.66 + 0.26}
        item={{ x: 0.72, y: 0.35, color: '#aba1ff', intensity: 0.58 }}
        style={{ mixBlendMode: 'screen', opacity: 0.44 }}
      />
      <div
        style={{
          ...abs(tall ? 78 : 105, (tall ? 180 : 331) + 115 * (1 - k)),
          ...font(274, 321, -0.078),
          backgroundImage:
            'linear-gradient(116deg,#eef0ff 0%,#55555e ' +
            (24 + u * 39) +
            '%,#f9faff ' +
            (63 + u * 27) +
            '%)',
          backgroundClip: 'text',
          color: 'transparent',
        }}
      >
        <Chapter name="Light" align="left" size={tall ? 163 : 231} />
      </div>
      <Legend
        t={t}
        title={t < 1 ? 'Rim light' : t < 1.88 ? 'Key light' : t < 2.57 ? 'Fill light' : 'Soft studio'}
        series="Three lights   /   One mark"
      />
    </>
  )
}
const plates = ['silk', 'grainfield', 'ferro', 'opal', 'beams', 'silk']
const colors = ['#8985ea', '#ff4f21', '#919ec2', '#99d8ff', '#d1d6ee', '#3b4dea']
const names = ['Silk', 'Grain Gradient', 'Ferrofluid', 'Opal', 'Silver Beams', 'Chromatic Lens']
export function Backdrops({ t }: { t: number }) {
  const { tall } = useFrame()
  const stamps = [0, 1, 1.84, 2.6, 3.38, 4.1, 5]
  const i = stamps.filter((v) => t >= v).length - 1,
    s = t - stamps[i],
    v = ease(s, stamps[i + 1] - stamps[i] + 0.06)
  const fg = i === 3 ? ink : white
  return (
    <>
      <Fx
        id={plates[i]}
        t={1.7 + v * 0.41 + s * 0.36 + i * 0.86}
        res={i === 2 ? 1 : 1.26}
        item={{
          color: colors[i],
          scale: 1.56 - 0.34 * v,
          rotation: i * 0.52,
          seed: 0.13,
          intensity: i === 5 ? 0.35 : 0.88,
        }}
      />
      {i === 5 && (
        <Fx
          id="lens"
          t={1.8 + s * 0.39}
          item={{ scale: 0.99 + 0.28 * v, transparent: true, color: '#8981fa' }}
        />
      )}
      {i !== 3 && wash('linear-gradient(0deg,#06060a55,transparent 37%)')}
      <div style={{ ...layer, color: fg, transform: 'scale(' + move(t, 1.205, 0.98, 5.22) + ')' }}>
        {t < 1 ? (
          <div style={mid(tall ? 540 : 960, tall ? 960 : 540)}>
            <Chapter name="Backgrounds" size={tall ? 162 : 211} />
          </div>
        ) : (
          <div
            style={{
              ...mid(tall ? 540 : 960, tall ? 960 : 540),
              display: 'flex',
              alignItems: 'center',
              gap: 24,
            }}
          >
            <Mark size={tall ? 173 : 201} />
            <div style={font(tall ? 192 : 225, 369, -0.074)}>Forma</div>
          </div>
        )}
      </div>
      <Legend t={t} fg={fg} title={names[i]} series="Backgrounds" />
    </>
  )
}
