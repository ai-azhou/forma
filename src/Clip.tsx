import type { ReactNode } from 'react'
import { Stage, Place, Cue, accent } from './Layout.js'
import { positionAt, WordCaptions, type PositionKey } from './Timeline.js'
import { KineticType, Punch, Counter, glyphs } from './Type.js'
import { LowerThird, Chapter, Callout, FocusBox, Marker, Pointer, Waveform, SwitchPill } from './Overlay.js'
import { Fold, Particles, LightField } from './WebGL.js'
import { ramp, smooth, spring, type Point } from './motion.js'

export const overlayIds = [
  'lower',
  'note',
  'focus',
  'marker',
  'pointer',
  'caption',
  'punch',
  'type',
  'number',
  'chapter',
  'wave',
  'switch',
] as const
export const sceneIds = ['alloy', 'satin', 'field', 'pulse', 'tide', 'orbit'] as const
export type ClipId = (typeof overlayIds)[number] | (typeof sceneIds)[number]
export interface ClipConfig {
  id: ClipId
  text: string
  detail: string
  color: string
  ink: string
  duration: number
  scale: number
  x: number
  y: number
  vertical: boolean
  speed: number
  /** Captions use seconds, one per space-delimited group. */
  starts?: number[]
  path?: PositionKey[]
  mode: 'lift' | 'focus' | 'fold' | 'decode' | 'echo'
  stroke: 'circle' | 'underline' | 'arrow'
  /** Horizontal and vertical displacement of the end of the callout leader. */
  dx: number
  dy: number
  /** Angle offset, in radians. */
  rotation: number
}

export function isOverlay(id: ClipId): boolean {
  return (overlayIds as readonly string[]).includes(id)
}
export function preset(id: ClipId, vertical = false): ClipConfig {
  const base: ClipConfig = {
    id,
    vertical,
    text: '',
    detail: '',
    color: accent,
    ink: '#ffffff',
    duration: 4,
    scale: 1,
    speed: 1,
    x: 0.5,
    y: 0.5,
    mode: 'focus',
    stroke: 'circle',
    dx: 195,
    dy: -141,
    rotation: 0,
  }
  const options: Record<ClipId, Partial<ClipConfig>> = {
    lower: { text: 'Forma', detail: '视频创作者', x: vertical ? 0.14 : 0.083, y: 0.78, scale: 1.08 },
    note: {
      text: '注意这里',
      detail: 'FOCUS',
      x: vertical ? 0.24 : 0.37,
      y: 0.53,
      scale: vertical ? 0.91 : 1.09,
    },
    focus: { text: '重点', scale: 1.1 },
    marker: { scale: 1.26 },
    pointer: { text: '看这里', x: 0.45, y: 0.453, scale: 1.17 },
    caption: { text: '让 每句话 都有 重音', y: 0.817, scale: 1.12 },
    punch: { text: '关键一步', color: '#ff511c', scale: vertical ? 0.84 : 1, y: 0.64 },
    type: { text: '进入心流', color: '#ffffff', scale: 1.1 },
    number: { text: '60', detail: 'fps', scale: 1.2 },
    chapter: { text: '光的形状', detail: 'LIGHT STUDIES', scale: 1.08 },
    wave: { y: 0.75 },
    switch: { text: '原片', detail: '调色', color: '#ffffff' },
    alloy: { color: '#ff6035' },
    satin: { color: '#203df5' },
    field: { color: '#ff6a27' },
    pulse: { color: '#ff693d' },
    tide: { color: '#f7a673' },
    orbit: { color: '#ffad7a' },
  }
  return { ...base, ...options[id] }
}
export function parseCaption(text: string) {
  const a = text.trim().split(/\s+/u).filter(Boolean)
  return a.length > 1 ? a : glyphs(text.trim())
}
export type ClipProps = {
  config: Pick<ClipConfig, 'id'> & Partial<ClipConfig>
  t: number
  width?: number
  height?: number
  children?: ReactNode
  transparent?: boolean
}
/** Entire video frame. For an overlay, children may be a still, a video or another clip. */
export function Clip({ config, t, width, height, children, transparent = false }: ClipProps) {
  const c = { ...preset(config.id, config.vertical), ...config }
  const w = width ?? (c.vertical ? 1080 : 1920),
    h = height ?? (c.vertical ? 1920 : 1080)
  const v = h > w
  const { id, color, ink, text, detail, rotation, scale } = c
  const center = positionAt(t, c.path, [c.x, c.y]),
    local = t * c.speed
  const scene = { t: local, center, width: w, height: h, color }
  const zoom = scale * Math.min(1, w / h)
  const n = Number(text)
  const words = parseCaption(text)
  const length = c.duration * c.speed
  function content() {
    switch (id) {
      case 'alloy':
      case 'satin':
        return (
          <Fold
            {...scene}
            zoom={0.86 * zoom}
            yaw={0.24 + 0.34 * Math.sin(local * 0.66 + rotation)}
            roll={0.41 * local + rotation}
            pitch={0.42 + 0.12 * Math.cos(local * 0.56)}
            metal={id === 'alloy' ? 1 : 0}
            ribs={0.55}
            background={transparent ? 'transparent' : id === 'satin' ? 'paper' : 'ink'}
          />
        )
      case 'field':
        return (
          <LightField
            {...scene}
            t={local + 3.65}
            zoom={scale * (v ? 0.73 : 1)}
            roll={rotation + (v ? 0.91 : -0.04)}
            exposure={1.44}
          />
        )
      case 'pulse':
        return (
          <LightField
            {...scene}
            mode="pulse"
            roll={rotation}
            zoom={scale * (v ? 0.72 : 1)}
            exposure={0.74 + 0.52 * Math.sin(local * 3.6)}
          />
        )
      case 'tide':
        return (
          <Particles
            {...scene}
            zoom={scale}
            yaw={local * 0.16}
            pitch={0.15 * Math.sin(local * 1.2)}
            roll={(v ? 0.72 : -0.26) + rotation}
          />
        )
      case 'orbit':
        return (
          <Particles
            {...scene}
            zoom={0.76 * zoom}
            mode="knot"
            pitch={0.48}
            yaw={0.24 * local}
            roll={0.31 * local + rotation}
            scatter={0.48 * (1 - smooth(local, 0, 1.1))}
          />
        )
      case 'lower':
        return <LowerThird t={local} color={color} title={text} subtitle={detail} />
      case 'note':
        return (
          <Callout
            t={local}
            color={color}
            title={text}
            subtitle={detail}
            dx={c.dx}
            dy={c.dy}
            dark={ink === '#101116'}
          />
        )
      case 'focus':
        return <FocusBox t={local} color={color} label={text} />
      case 'marker':
        return <Marker t={local} color={color} mode={c.stroke} />
      case 'pointer':
        return <Pointer t={local} color={color} label={text} press={Math.min(length * 0.48, 1.22)} />
      case 'caption':
        return (
          <WordCaptions
            t={t}
            words={words.map((text, i) => ({
              text,
              start: c.starts?.[i] ?? (i * (c.duration - 0.3)) / words.length,
            }))}
            maxWidth={(v ? 940 : 1640) / Math.max(1, scale)}
            color={color}
            size={65}
          />
        )
      case 'punch':
        return <Punch t={local} text={text} color={color} ink={ink} />
      case 'type':
        return (
          <KineticType
            t={local}
            text={text}
            color={color}
            mode={c.mode}
            weight={670}
            delay={Math.min(0.085, (0.5 * length) / Math.max(1, glyphs(text).length))}
          />
        )
      case 'number':
        return (
          <Counter
            t={local}
            color={color}
            ink={ink}
            value={Number.isFinite(n) ? n : 0}
            decimals={Math.min(4, text.split('.')[1]?.length || 0)}
            unit={detail}
            duration={Math.min(1.5, length * 0.6)}
            digits={2}
          />
        )
      case 'chapter':
        return <Chapter t={local} title={text} subtitle={detail} color={color} />
      case 'wave':
        return <Waveform t={local} color={color} progress={ramp(local, 0, length)} />
      case 'switch':
        return <SwitchPill index={spring(local, length * 0.34, 0.59)} color={color} labels={[text, detail]} />
    }
  }
  const pos: Point =
    id === 'pointer'
      ? [center[0] + 0.11 * (1 - smooth(local, 0, 0.81)), center[1] + 0.095 * (1 - smooth(local, 0, 0.81))]
      : center
  return (
    <Stage width={w} height={h}>
      {children}
      {isOverlay(id) ? (
        <Cue time={t} duration={c.duration} fade={0.29}>
          {() => (
            <Place
              at={pos}
              scale={scale}
              anchor={id === 'lower' ? [0, 0.5] : [0.5, 0.5]}
              angle={(rotation * 180) / Math.PI}
            >
              {content()}
            </Place>
          )}
        </Cue>
      ) : (
        content()
      )}
    </Stage>
  )
}
