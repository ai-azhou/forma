import type { ReactNode } from 'react'
import {
  Stage,
  Place,
  Mark,
  Fold,
  LightField,
  Particles,
  Pointer,
  Callout,
  Chapter,
  LowerThird,
  FocusBox,
  Marker,
  Caption,
  KineticType,
  Counter,
  SwitchPill,
  Punch,
  Filmstrip,
  accent,
  row,
  layer,
  serif,
  mono,
  ease,
  mix,
  out,
  range,
  ramp,
  sample,
  smooth,
  spring,
} from '../src'
import { studies } from './Studies'

const images = import.meta.glob('./stills/*.jpg', { eager: true, import: 'default' }) as Record<
  string,
  string
>
export const stills = Object.values(images)
export const length = 32
export const cuts = [
  [0, '点亮'],
  [1.5, 'Forma'],
  [4, '重音'],
  [6, '材质'],
  [10, '流银'],
  [12, '帧率'],
  [14, '节拍'],
  [16, '花字'],
  [18, '流光'],
  [20, '粒子'],
  [24, '画廊'],
  [27, '快切'],
  [28, '落版'],
] as const
const ink = '#101116',
  paper = '#f3f3f0',
  cobalt = '#203df5'
type Shot = { t: number; width: number; height: number }
const fill = (background: string, opacity = 1) => <div style={{ ...layer, background, opacity }} />
function Center({
  children,
  y = 0.5,
  x = 0.5,
  k = 1,
  a = 1,
}: {
  children: ReactNode
  y?: number
  x?: number
  k?: number
  a?: number
}) {
  return (
    <Place at={[x, y]} scale={k} style={{ opacity: a }}>
      {children}
    </Place>
  )
}
function Label({
  children,
  spacing = '.12em',
  color = 'inherit',
}: {
  children: ReactNode
  spacing?: string
  color?: string
}) {
  return <div style={{ font: '470 25px ' + mono, letterSpacing: spacing, color }}>{children}</div>
}
function Intro({ t, ...res }: Shot) {
  const hit = out(t, 1, 1.27),
    q = ease(t, 1.06, 1.59)
  const pos = out(t, 0.23, 0.98)
  return (
    <>
      <LightField
        {...res}
        t={t}
        mode="pulse"
        exposure={0.16 + smooth(t, 0, 0.6) * 0.46 + hit * (3.1 - 2.7 * q)}
        zoom={0.36 + 0.46 * t + 0.38 * hit + 11 * q * q}
        color="#FF5520"
      />
      <Center a={1 - smooth(t, 1, 1.2)}>
        <FocusBox t={t - 0.04} width={104} height={104} color="#ffffff99" radius={10} />
      </Center>
      <Center
        x={0.73 - 0.22 * pos}
        y={0.73 - 0.2 * pos - 0.035 * Math.sin(pos * Math.PI)}
        a={1 - smooth(t, 1.07, 1.29)}
        k={1.1}
      >
        <Pointer t={t - 0.28} press={0.72} color="#ff5625" />
      </Center>
      {fill('white', smooth(t, 1.378, 1.53))}
    </>
  )
}
function Reveal({ t, ...res }: Shot) {
  const k = 1 - out(t, 0, 1.38),
    turn = ease(t, 1.97, 2.69)
  return (
    <>
      <Fold
        {...res}
        t={t * 0.86 + 0.36}
        zoom={0.64 + 2.6 * k + 0.024 * t + turn * 2.6}
        center={[0.309 + 0.33 * k + 0.16 * turn, 0.5 - 0.16 * k]}
        roll={-0.6 + 0.29 * t + k - 0.45 * turn}
        yaw={0.4 + k * 0.46}
        pitch={0.42 + 0.1 * t}
        ribs={0.45}
      />
      <Place
        at={[0.485, 0.478]}
        anchor={[0, 0.5]}
        style={{ opacity: 1 - turn, transformOrigin: 'left center' }}
        scale={1 - turn * 0.26}
      >
        <KineticType t={t - 0.48} mode="focus" text="Forma" size={245} weight={550} delay={0.068} />
        <div
          style={{
            position: 'absolute',
            right: -41,
            top: 54,
            fontSize: 47,
            fontWeight: 420,
            opacity: out(t, 1.02, 1.35),
          }}
        >
          ✳
        </div>
        <div style={{ marginTop: -19, marginLeft: 13, opacity: out(t, 0.97, 1.5) }}>
          <Label color="#b4b5c3" spacing=".175em">
            MOTION FOR REACT
          </Label>
        </div>
      </Place>
      {fill('white', 1 - out(t, 0, 0.32))}
    </>
  )
}
function Words({ t }: Shot) {
  const a = ease(t, 0.42, 0.97),
    slide = ease(t, 1.63, 2.1)
  const x = 0.5 - 0.235 * a
  return (
    <>
      {fill(paper)}
      <div style={{ ...layer, transform: `translateX(${-2180 * slide}px) scale(${1 + 0.02 * t})` }}>
        <Center x={x} k={1.17 - 0.17 * a}>
          <KineticType text="每句话" t={t + 0.07} size={193} weight={760} delay={0.066} color={ink} />
        </Center>
        <Center x={0.519 + 0.29 * (1 - a)}>
          <KineticType
            text="都有"
            t={t - 0.63}
            size={193}
            weight={760}
            delay={0.09}
            mode="fold"
            color={ink}
          />
        </Center>
        <Center x={0.752} y={0.48}>
          <Punch t={t - 0.94} text="重音" size={194} color="#ff4b17" />
        </Center>
        <Center x={x} y={0.627}>
          <Marker width={471} color={ink} t={t - 0.19} />
        </Center>
      </div>
    </>
  )
}
function Form({ t, ...res }: Shot) {
  const change = smooth(t, 3.92, 4.38)
  const a = 1 - out(t, -0.13, 0.92),
    end = ease(t, 5.43, 6.21)
  const drift = smooth(t, 4, 5.29)
  const center = 0.496 + 0.81 * a - 0.166 * drift + 0.16 * end
  const switchY = 0.862 + 0.24 * (1 - out(t, 1.7, 2.33)) + 0.25 * smooth(t, 4.07, 4.54)
  const cursor = out(t, 2.62, 3.94)
  const title = smooth(t, 4.17, 4.43) * (1 - smooth(t, 5.47, 5.86))
  const k = 0.685 + 0.017 * Math.sin(t * 1.9) + 0.094 * drift + 2.4 * end
  return (
    <>
      {fill(paper)}
      {fill('radial-gradient(ellipse at 35% 50%,#191e32, #05060a 65%)', change)}
      <Center x={center} y={0.795} a={1 - change}>
        <div
          style={{
            height: 40,
            width: 497,
            borderRadius: '50%',
            background: '#1d205940',
            filter: 'blur(24px)',
          }}
        />
      </Center>
      <Fold
        {...res}
        background="transparent"
        t={t * 0.86}
        metal={change}
        color={change > 0.91 ? '#ff6731' : cobalt}
        zoom={k}
        center={[center, 0.439 - 0.019 * Math.sin(t * 1.27) + drift * 0.057]}
        yaw={0.41 + 0.25 * Math.cos(t * 0.86) + drift * 0.47}
        roll={0.13 + 1.8 * a + t * 0.38 + change * 0.73 + end}
        pitch={0.45 - 0.27 * Math.sin(t) + 0.13 * end}
        ribs={0.75}
      />
      <Center
        x={center - 0.112 + 0.007 * Math.cos(t * 3)}
        y={0.392 + 0.042 * Math.sin(t * 1.55)}
        a={1 - smooth(t, 2.74, 3.12)}
      >
        <Callout
          dx={-252}
          dy={-139}
          dark
          t={t - 0.59}
          title="柔光缎面"
          subtitle="SATIN FINISH"
          color={accent}
        />
      </Center>
      <Center
        x={center + 0.107 + 0.011 * Math.cos(t * 2.64)}
        y={0.5 + 0.045 * Math.cos(t * 1.84)}
        a={1 - smooth(t, 2.86, 3.21)}
      >
        <Callout dx={224} dy={118} dark t={t - 1.01} title="钴蓝" subtitle="#203DF5" color={cobalt} />
      </Center>
      <Center
        y={switchY}
        a={out(t, 1.7, 2.18) * (1 - smooth(t, 4.15, 4.45))}
        k={1.05 - 0.06 * out(t, 3.94, 4.02) + 0.06 * out(t, 4.02, 4.23)}
      >
        <SwitchPill labels={['缎面', '流银']} index={spring(t, 3.97, 0.5)} height={91} width={413} />
      </Center>
      <Center
        x={0.808 - 0.249 * cursor}
        y={0.64 + 0.226 * cursor - 0.026 * Math.sin(cursor * Math.PI)}
        k={1.1}
        a={1 - smooth(t, 4.06, 4.46)}
      >
        <Pointer t={t - 2.75} press={1.22} color="#181920" />
      </Center>
      <Place at={[0.594, 0.49]} anchor={[0, 0.5]} style={{ opacity: title }}>
        <LowerThird
          t={t - 4.18}
          title="流银"
          subtitle="Liquid chrome"
          icon={<Mark size={72} />}
          color="#525974"
        />
      </Place>
      <Center x={center + 0.078} y={0.38 + 0.037 * Math.sin(t * 2)} a={title}>
        <Callout t={t - 4.53} title="色散" subtitle="DISPERSION" dx={250} dy={-130} color="#ffc4a9" />
      </Center>
    </>
  )
}
function Frames({ t, ...res }: Shot) {
  const k = ease(t, 1.58, 2.16),
    progress = ramp(t, 2.03, 3.83)
  const count = out(t, 0.04, 1.34)
  return (
    <>
      <LightField
        {...res}
        mode="pulse"
        t={t}
        center={[0.192 + count * 0.616, 0.697 - 0.262 * k]}
        zoom={1.15}
        color={accent}
        exposure={0.16 - 0.1 * k}
      />
      <Center x={0.485} y={0.438 - 0.48 * k} a={1 - k} k={0.93 + 0.06 * t}>
        <Counter t={t - 0.04} digits={2} duration={1.3} value={60} size={394} unit="fps" />
      </Center>
      <Center y={0.697 - 0.262 * k} a={out(t, 0, 0.47)}>
        <div
          style={{
            position: 'relative',
            width: 1690,
            height: 300,
            maskImage: 'linear-gradient(to right,transparent,black 9%,black 91%,transparent)',
          }}
        >
          <div style={{ ...layer, top: '50%', height: 1, background: '#ffffff5a', opacity: 1 - k }} />
          {range(133).map((i) => {
            const pos = i / 132,
              stride = i % 10 === 6
            const value = Math.abs(
              0.47 * Math.sin(i * 0.26 - 6 * t) +
                0.29 * Math.cos(i * 0.11 + 3 * t) +
                0.23 * Math.sin(i * 1.87 + 9 * t),
            )
            const x = mix(0.15 + count * 0.7, progress, k)
            const h = mix(
              stride ? 66 : i % 5 === 1 ? 37 : 18,
              7 + 295 * value * Math.sin(Math.PI * pos) ** 0.8,
              k,
            )
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  top: 150 - h / 2,
                  left: pos * 1690,
                  width: (stride ? 3 : 2) + k * 4,
                  height: h,
                  borderRadius: 6,
                  background: pos <= x ? accent : '#ebecf5',
                  opacity: pos <= x ? 1 : 0.38,
                }}
              />
            )
          })}
          <div
            style={{
              position: 'absolute',
              left: (0.15 + count * 0.7) * 1690,
              top: 81,
              height: 138,
              width: 4,
              background: accent,
              boxShadow: '0 0 27px 5px #ff5b24aa',
              opacity: 1 - k,
            }}
          >
            <div
              style={{
                background: accent,
                width: 21,
                height: 21,
                marginLeft: -8.5,
                transform: 'rotate(45deg)',
              }}
            />
          </div>
        </div>
      </Center>
      <Center y={0.703} k={1.18} a={1 - smooth(t, 3.8, 4)}>
        <Caption
          t={t - 1.97}
          words={['跟着', '节拍', '逐字', '点亮']}
          starts={[0, 0.5, 1, 1.5]}
          size={85}
          panel={false}
        />
      </Center>
    </>
  )
}
function Burst({ t }: Shot) {
  const index = Math.min(3, Math.floor(t * 2))
  const bg = [paper, ink, cobalt, paper][index],
    fg = [ink, '#aaf8cd', '#fff', ink][index]
  const time = t - index * 0.5
  return (
    <>
      {fill(bg)}
      <Center k={mix(0.98, 1.09, time * 2)}>
        <KineticType
          text={['拆分', '解码', '回响', '聚焦'][index]}
          mode={(['lift', 'decode', 'echo', 'focus'] as const)[index]}
          t={time * 1.8 + 0.07}
          delay={0.095}
          size={309}
          weight={770}
          color={fg}
        />
      </Center>
      {index === 3 && (
        <Center y={0.488}>
          <FocusBox width={810} height={418} color={accent} t={time * 1.8} radius={31} />
        </Center>
      )}
    </>
  )
}
function Air({ t, ...res }: Shot) {
  const pull = ease(t, 1.38, 2.18)
  return (
    <>
      <LightField
        {...res}
        t={4.01 + 0.93 * t}
        zoom={0.93 + 0.1 * t + 1.65 * pull}
        color="#ff6724"
        roll={-0.04 - 0.09 * t + pull * 0.68}
        exposure={1.53}
        center={[0.5, 0.633 - 0.1 * t]}
      />
      <Center y={0.477} k={0.87 + 0.09 * t + pull}>
        <div style={{ opacity: 1 - smooth(t, 1.51, 1.95), textShadow: '0 6px 68px #5d405440' }}>
          <KineticType
            text="Flow"
            mode="focus"
            t={t + 0.05}
            size={364}
            weight={400}
            delay={0.097}
            style={{ fontFamily: serif, fontStyle: 'italic', letterSpacing: '-.046em' }}
          />
        </div>
      </Center>
    </>
  )
}
function Stars({ t, ...res }: Shot) {
  const form = smooth(t, 1.09, 1.65)
  const zoom = 0.84 + t * 0.06
  const end = smooth(t, 3.44, 4.13)
  return (
    <>
      {t < 1.5 ? (
        <Particles
          {...res}
          mode="tide"
          t={t * 1.43 + 1.7}
          yaw={t * 0.39}
          exposure={1.15}
          zoom={1.04 + t * 0.27}
          color="#ff9152"
          pitch={0.125 - Math.sin(t * 1.5) * 0.26}
          scatter={form * 0.42}
          roll={-0.32 + t * 0.36}
        />
      ) : (
        <Particles
          {...res}
          mode="knot"
          t={t + 0.4}
          zoom={0.73 + end * 0.21}
          yaw={0.53 - 0.25 * t}
          pitch={0.43}
          scatter={1.14 * (1 - out(t, 1.5, 2.54))}
          roll={0.77 + t * 0.3}
          color="#ffb380"
          center={[0.696 - 0.196 * end, 0.5]}
        />
      )}
      <div
        style={{
          ...layer,
          background: 'linear-gradient(90deg,#02030bf5,transparent 70%)',
          opacity: smooth(t, 1.5, 2) * (1 - end),
        }}
      />
      <Place at={[0.102, 0.5]} anchor={[0, 0.5]} scale={zoom} style={{ opacity: 1 - end }}>
        <Chapter t={t - 1.73} index="03" title="粒子潮汐" subtitle="PARTICLE TIDE" color="#ff9961" />
      </Place>
    </>
  )
}

export function Poster({ id }: { id: string }) {
  const i = studies.indexOf(id as (typeof studies)[number])
  const white = [3, 4, 9].includes(i)
  return (
    <div style={{ ...layer, overflow: 'hidden', color: white ? '#111216' : 'white' }}>
      <img
        alt=""
        src={images['./stills/' + id + '.jpg']}
        style={{ ...layer, width: '100%', height: '100%', objectFit: 'cover' }}
      />
      <div
        style={{
          ...row,
          position: 'absolute',
          top: 34,
          left: 35,
          right: 35,
          justifyContent: 'space-between',
        }}
      >
        <Mark size={58} />
        <Label spacing=".04em">F / {String(i + 1).padStart(2, '0')}</Label>
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 48,
          left: 39,
          fontSize: 112,
          fontWeight: 540,
          letterSpacing: '-.065em',
        }}
      >
        {i % 2 === 1 ? (
          <i style={{ fontFamily: serif, fontWeight: 400 }}>
            {['', 'Afterglow', '', 'Cobalt', '', 'Stardust', '', 'Solar', '', 'Coral'][i]}
          </i>
        ) : (
          ['Alloy', '', 'Silk', '', 'Satin', '', 'Iris', '', 'Orbit'][i]
        )}
      </div>
    </div>
  )
}
export function Gallery({ t }: { t: number }) {
  const index = sample(
    t,
    [
      [0, 1],
      [0.54, 1],
      [1.05, 2],
      [1.4, 2.1],
      [1.93, 3],
      [2.05, 3],
      [2.55, 4],
      [3, 4.05],
    ],
    ease,
  )
  const inK = 1 - out(t, 0, 0.78),
    end = ease(t, 2.48, 3.03)
  return (
    <>
      {fill('#e9e9e8')}
      <div
        style={{
          ...layer,
          transform: `rotate(${-5 * (1 - inK) + 9 * end}deg) scale(${0.86 + 2.28 * inK + 2.31 * end})`,
        }}
      >
        <Filmstrip
          items={['petal', 'halo', 'cobalt', 'tone', 'alloy', 'silk', 'coral'].map((id) => (
            <Poster key={id} id={id} />
          ))}
          index={index}
          width={752}
          height={940}
          depth={290}
          turn={39}
          spacing={825}
        />
      </div>
    </>
  )
}
function Rush({ t, ...res }: Shot) {
  const i = Math.floor(t * 4)
  const local = t - i * 0.25
  return i === 1 ? (
    <LightField {...res} t={t + 4} color="#3effdf" roll={0.3} zoom={1.3 + t} />
  ) : i === 2 ? (
    <Particles
      {...res}
      mode="knot"
      t={t + 1.3}
      roll={t}
      pitch={0.74}
      zoom={2.4 - local * 2.5}
      color="#ff8157"
    />
  ) : (
    <Fold
      {...res}
      t={t + 1}
      yaw={1.1 - t * 0.5}
      pitch={t}
      zoom={2.85 - local * 3}
      roll={0.87 + t * 0.3}
      metal={i === 0 ? 0 : 1}
      color={cobalt}
      background={i === 0 ? 'paper' : 'ink'}
    />
  )
}
function End({ t, ...res }: Shot) {
  const exit = ease(t, 1.05, 1.87)
  const lock = ease(t, 1.46, 2.06)
  return (
    <>
      {fill('#05060a')}
      <div style={{ ...layer, opacity: 1 - smooth(t, 1.27, 1.79), filter: `blur(${exit * 16}px)` }}>
        <Fold
          {...res}
          t={t * 0.72}
          zoom={0.85 - 0.08 * t + 1.24 * (1 - out(t, 0, 0.71)) - 0.54 * exit}
          center={[0.5 - 0.173 * exit, 0.5 - 0.018 * exit]}
          roll={-0.33 + t * 0.61 + exit}
          pitch={0.43}
          yaw={0.14 + 0.11 * t}
          ribs={0.61}
        />
      </div>
      <Center x={0.5 - 0.179 * lock} y={0.477} a={out(t, 1.48, 1.89)} k={0.82 + 0.18 * spring(t, 1.54, 0.59)}>
        <Mark progress={ramp(t, 1.45, 1.99)} size={200} />
      </Center>
      <Place at={[0.399, 0.479]} anchor={[0, 0.5]}>
        <KineticType text="Forma" mode="focus" size={207} weight={560} t={t - 1.59} delay={0.068} />
      </Place>
      <Center y={0.647} a={out(t, 2.12, 2.73)}>
        <div
          style={{
            ...row,
            gap: 20,
            fontSize: 30,
            color: '#b0b3bf',
            letterSpacing: '.075em',
            fontWeight: 480,
          }}
        >
          React 动效组件库
        </div>
      </Center>
      {fill('black', smooth(t, 3.67, 4.04))}
    </>
  )
}
const scenes = [Intro, Reveal, Words, Form, Form, Frames, Frames, Burst, Air, Stars, Gallery, Rush, End]
export function Launch({ t, width = 1920, height = 1080 }: Shot) {
  const index = cuts.reduce<number>((k, [s], i) => (t >= s ? i : k), 0)
  const Scene = scenes[index],
    start = cuts[index === 4 || index === 6 ? index - 1 : index][0]
  return (
    <Stage width={width} height={height} background="#040408">
      <Scene t={t - start} width={width} height={height} />
    </Stage>
  )
}
