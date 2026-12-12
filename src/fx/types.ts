import type { CSSProperties } from 'react'
import type { Point } from '../motion.js'
import type { PositionKey } from '../Timeline.js'
export type MotionEase = 'smooth' | 'linear' | 'continuous' | 'coast'
export type Quality = 'preview' | 'master'
export type LayerRole = 'plate' | 'overlay'
export type OutputPass = 'composite' | 'clean' | 'overlay'
export interface SourceAnchor {
  /** Absolute seconds and coordinates in the original, uncropped source. */
  path: PositionKey[]
  sourceSize?: [number, number]
  zoom?: MotionValue
  ease?: MotionEase
}
export type AnchorMap = Record<string, SourceAnchor>
export interface WordTiming {
  text: string
  start: number
  end: number
}
export interface AnchorProjection {
  point: Point
  left: number
  top: number
  width: number
  height: number
  zoom: number
}
export type Rig3D = Partial<
  Record<
    | 'azimuth'
    | 'elevation'
    | 'dolly'
    | 'bank'
    | 'fov'
    | 'focus'
    | 'iris'
    | 'aimX'
    | 'aimY'
    | 'aimZ'
    | 'sweep'
    | 'key'
    | 'fill'
    | 'rim'
    | 'power'
    | 'paper'
    | 'spin'
    | 'drive'
    | 'split'
    | 'bloom'
    | 'grain'
    | 'pitch',
    MotionValue
  >
> & {
  ease?: MotionEase
  studio?: 'classic' | 'soft'
  shutter?: number
  samples?: 1 | 4 | 8
  atlas?: [number, number]
  take?: [number, number]
  fps?: number
}
export interface Layer {
  ease?: MotionEase
  role?: LayerRole
  anchor?: string
  rig?: Rig3D
  view?: 'set' | 'camera'
  svgPath?: string
  finish?: 'chrome' | 'ceramic' | 'glass'
  layers?: Layer[]
  camera?: Camera
  light?: Lighting
  depth?: MotionValue
  matte?: Matte
  design?: Design
  box?: [number, number]
  slot?: number
  wave?: string
  waveStart?: number
  bars?: number[]

  id: string
  start?: number
  duration?: number
  text?: string
  detail?: string
  color?: string
  ink?: string
  zoom?: [number, number][]
  turn?: [number, number][]
  x?: number
  y?: number
  scale?: number
  rotation?: number
  speed?: number
  opacity?: number
  offset?: number
  fadeIn?: number
  fadeOut?: number
  blend?: CSSProperties['mixBlendMode']
  path?: PositionKey[]
  pointer?: PositionKey[]
  intensity?: number
  seed?: number
  transparent?: boolean
  size?: number
  sourceStart?: number
  weight?: number
  items?: string[]
  values?: number[]
  images?: string[]
  starts?: number[]
  ends?: number[]
  captionStyle?: 'editorial'
  amount?: number
  dx?: number
  dy?: number
  mode?: 'lift' | 'focus' | 'fold' | 'decode' | 'echo'
  stroke?: 'circle' | 'arrow' | 'underline'
}
export interface Recipe {
  anchors?: AnchorMap
  /** Start of each retained segment as [edit seconds, source seconds]. */
  timeMap?: Keys
  quality?: Quality
  camera?: Camera
  light?: Lighting
  design?: Design
  tracks?: AudioTrack[]
  duration: number
  width?: number
  height?: number
  fps?: number
  background?: string
  alpha?: boolean
  audio?: string
  audioStart?: number
  layers: Layer[]
}
export interface Frame {
  framing?: AnchorProjection
  id: string
  t: number
  progress: number
  duration: number
  w: number
  h: number
  width: number
  height: number
  color: string
  ink: string
  text: string
  detail: string
  pointer: Point
  data: Layer
}

export type Keys = [number, number][]
export type MotionValue = number | Keys
export interface Camera {
  pan?: PositionKey[]
  zoom?: MotionValue
  focus?: MotionValue
  aperture?: number
  pitch?: MotionValue
  yaw?: MotionValue
  roll?: MotionValue
  lens?: number
  shake?: number
  ease?: 'smooth' | 'linear' | 'out' | 'cinematic' | 'continuous' | 'coast'
}
export interface Lighting {
  color?: string
  path?: PositionKey[]
  power?: MotionValue
  ambient?: number
  height?: number
  gloss?: number
  shadow?: number
}
export interface Matte {
  shape: 'iris' | 'horizontal' | 'vertical' | 'diagonal' | 'round' | 'letterbox'
  open?: MotionValue
  radius?: number
  feather?: number
}
export interface Design {
  preset?: 'light-sans' | 'default'
  face?: 'sans' | 'serif' | 'mono'
  accent?: string
  ink?: string
  background?: string
  surface?: string
  radius?: number
  weight?: number
  tracking?: number
  motion?: number
}
export interface AudioTrack {
  file: string
  role?: 'voice' | 'score' | 'fx'
  start?: number
  offset?: number
  duration?: number
  gain?: number
  fadeIn?: number
  fadeOut?: number
  pan?: number
  duck?: boolean
}
