import { createContext, useContext } from 'react'
import { anchorLayer, sourceTimeAt, projectAnchor } from './Anchors.js'
import type { AnchorMap, AnchorProjection } from './types.js'
import { Studio } from './studio/Studio.js'
import { customShot } from './Extensions.js'
import { cinema } from './Cinema.js'
import { cameraStyle, matteStyle, value, Illuminate, face } from './Rig.js'
import { Container } from './Container.js'
import { Explain } from './Explain.js'
import { Editorial } from './Editorial.js'
import { Annotation } from './Annotation.js'
import { Micro } from './Micro.js'
import { Clip, type ClipId } from '../Clip.js'
import { Data } from './Data.js'
import { Process } from './Process.js'
import { Gallery } from './Gallery.js'
import { Interaction } from './Interaction.js'
import { base, setup, fields, end } from './fields.js'
import { objects } from './objects.js'
import { Surface } from '../WebGL.js'
import { Stage, Place, layer, Mark, mono, sans } from '../Layout.js'
import { catalog } from './catalog.js'
import { Space } from './Space.js'
import { Titles } from './Titles.js'
import { positionAt } from '../Timeline.js'
import { smooth, type Point } from '../motion.js'
import type { Recipe, Layer, Frame } from './types.js'
export type { Recipe, Layer, Frame }
export function Effect({
  item,
  t,
  width = 1920,
  height = 1080,
  transparent = false,
  framing,
}: {
  item: Layer
  t: number
  width?: number
  height?: number
  transparent?: boolean
  framing?: AnchorProjection
}) {
  if (t < 0 || t >= (item.duration ?? 4)) return null
  const stamp = t + (item.rig?.take?.[0] ?? 0)
  const ease = item.ease ?? item.rig?.ease
  if (framing) item = anchorLayer(item, framing)
  if (item.zoom?.length || item.turn?.length)
    item = {
      ...item,
      ...(item.zoom?.length ? { scale: value(item.zoom, stamp, 1, ease) } : {}),
      ...(item.turn?.length ? { rotation: value(item.turn, stamp, 0, ease) } : {}),
    }
  if (item.id === 'label' || item.id === 'mark')
    return (
      <Place
        at={positionAt(stamp, item.path, [item.x ?? 0.5, item.y ?? 0.5], ease)}
        scale={item.scale}
        angle={((item.rotation ?? 0) * 180) / Math.PI}
      >
        {item.id === 'mark' ? (
          <Mark
            size={item.size ?? 140}
            color={item.color}
            progress={smooth(t * (item.speed ?? 1), 0, 0.56)}
          />
        ) : (
          <div
            style={{
              fontFamily: item.design?.face ? face(item.design) : (item.size ?? 32) > 72 ? sans : mono,
              fontSize: item.size ?? 32,
              fontWeight: item.weight ?? item.design?.weight ?? 510,
              letterSpacing:
                item.design?.tracking !== undefined
                  ? item.design.tracking + 'em'
                  : (item.size ?? 32) > 72
                    ? '-.062em'
                    : '.065em',
              color: item.ink ?? '#fafafa',
            }}
          >
            {item.text}
          </div>
        )}
      </Place>
    )
  if (item.id === 'footage' && framing) {
    const { width: w, height: h, left, top } = framing
    return (
      <div style={{ ...layer, overflow: 'hidden' }}>
        <img
          alt=""
          src={item.images?.[0]}
          style={{ position: 'absolute', width: w, height: h, left, top, objectFit: 'cover' }}
        />
      </div>
    )
  }
  if (item.id === 'footage' && !item.rig)
    return (
      <Place
        at={positionAt(stamp, item.path, [item.x ?? 0.5, item.y ?? 0.5], ease)}
        scale={item.scale}
        angle={((item.rotation ?? 0) * 180) / Math.PI}
      >
        <img
          alt=""
          src={item.images?.[0]}
          style={{
            display: 'block',
            objectFit: 'cover',
            width: (1080 * width) / Math.min(width, height),
            height: (1080 * height) / Math.min(width, height),
          }}
        />
      </Place>
    )
  if (item.id === 'stack')
    return (
      <Place
        at={positionAt(stamp, item.path, [item.x ?? 0.5, item.y ?? 0.5], ease)}
        scale={item.scale}
        angle={((item.rotation ?? 0) * 180) / Math.PI}
      >
        <div
          style={{
            position: 'relative',
            width: (1080 * width) / Math.min(width, height),
            height: (1080 * height) / Math.min(width, height),
          }}
        >
          <Layers
            recipe={{
              duration: item.duration ?? 4,
              layers: item.layers ?? [],
              camera: item.camera,
              design: item.design,
              alpha: transparent,
            }}
            t={t}
            width={width}
            height={height}
          />
        </div>
      </Place>
    )
  const extension = customShot(item.id)
  const screen = item.id === 'footage' && item.rig
  const def =
    (screen
      ? { group: 'studio' as const, defaults: {} as Layer, alpha: true }
      : catalog.find((d) => d.id === item.id)) ??
    (extension ? { group: 'type', defaults: {} as Layer } : undefined)
  if (!def) throw Error('Unknown effect ' + item.id)
  const data = { ...def.defaults, ...item },
    {
      id,
      duration = 4,
      text = '',
      detail = '',
      color = '#ff6633',
      ink = '#fafafa',
      rotation = 0,
      scale = 1,
    } = data
  const u = t * (data.speed ?? 1) + (data.offset ?? 0),
    progress = t / duration
  const pointer = positionAt(
    stamp,
    data.pointer,
    [0.5 + 0.41 * Math.sin(u * 1.74 - 1.22), 0.5 + 0.24 * Math.cos(u * 1.63)],
    ease,
  )
  const pos = positionAt(stamp, data.path, [data.x ?? 0.5, data.y ?? 0.5], ease)
  const power = data.pointer
    ? 1
    : def.group === 'space'
      ? 0.21
      : ['loupe', 'spotlight'].includes(id)
        ? 0.61
        : 1
  const m: Point = [(pointer[0] - 0.5) * power, (0.5 - pointer[1]) * power]
  const w = (1080 * width) / Math.min(width, height),
    h = (1080 * height) / Math.min(width, height)
  const f: Frame = {
    framing,
    id,
    t: u,
    progress,
    duration,
    width,
    height,
    w,
    h,
    pointer: m,
    text,
    detail,
    color,
    ink,
    data,
  }
  if (def.group === 'studio')
    return (
      <Studio
        f={{ ...f, data: { ...f.data, x: pos[0], y: pos[1] } }}
        alpha={def.alpha && (data.transparent ?? transparent)}
      />
    )
  if (def.group === 'classic')
    return (
      <div
        style={{
          ...layer,
          width,
          height,
          transformOrigin: '0 0',
          transform: 'scale(' + 1080 / Math.min(width, height) + ')',
        }}
      >
        <Clip
          config={{
            ...item,
            ...(item.path && item.ease ? { path: undefined, x: pos[0], y: pos[1] } : {}),
            id: id as ClipId,
            vertical: height > width,
          }}
          t={t + (item.offset ?? 0)}
          width={width}
          height={height}
        />
      </div>
    )
  if (def.group === 'cinema')
    return (
      <Surface
        width={width}
        height={height}
        t={u}
        color={color}
        phase={data.seed ?? 0}
        center={pos}
        fragment={cinema[id as keyof typeof cinema]}
        yaw={data.pointer ? m[0] : 0}
        pitch={data.pointer ? m[1] : 0}
        zoom={scale}
        exposure={data.intensity ?? 1}
        roll={rotation}
        background={def.alpha ? 'transparent' : 'ink'}
      />
    )
  const field = fields[id as keyof typeof fields],
    obj = objects[id as keyof typeof objects]
  const clear = data.transparent ?? transparent
  if (field || obj)
    return (
      <Surface
        {...{ width, height, color }}
        t={u}
        phase={data.seed ?? 0}
        center={pos}
        fragment={obj ?? base + setup + field + end}
        yaw={m[0]}
        pitch={m[1]}
        exposure={data.intensity ?? 1}
        zoom={scale * (obj || ['orb', 'rings', 'radar'].includes(id) ? Math.min(1, width / height) : 1)}
        roll={rotation}
        background={clear ? 'transparent' : 'ink'}
      />
    )
  const space = def.group === 'space'
  const Component = {
    stage: Container,
    intelligence: Explain,
    editorial: Editorial,
    annotation: Annotation,
    micro: Micro,
    data: Data,
    space: Space,
    texture: Process,
    wipe: Process,
    gallery: Gallery,
    interaction: Interaction,
    type: Titles,
    field: Titles,
  }[def.group]
  const Shot = extension ?? Component
  const child = <Shot {...f} />
  const paper = id === 'wavecube'
  return (
    <>
      {space && !clear && <div style={{ ...layer, background: paper ? '#f3f3f3' : '#020307' }} />}
      <Place
        at={pos}
        scale={
          scale *
          (def.group === 'intelligence' ||
          (def.group === 'editorial' && !['redact', 'cursor-zoom', 'pursuit'].includes(id))
            ? Math.min(w / 1650, 1)
            : 1) *
          (def.group === 'annotation' && !['spotlight', 'loupe', 'karaoke'].includes(id)
            ? Math.min(w / 1580, 1)
            : 1) *
          (w === 1080 && ['interaction', 'micro'].includes(def.group) && !['crosshair', 'ribbon'].includes(id)
            ? 0.81
            : 1)
        }
        angle={(rotation * 180) / Math.PI}
      >
        {child}
      </Place>
    </>
  )
}

const SourceClock = createContext<{ t: number; anchors?: AnchorMap; fps: number } | null>(null)
type SequenceProps = { recipe: Recipe; t: number; width?: number; height?: number }
export function Layers({
  recipe,
  t,
  width = recipe.width ?? 1920,
  height = recipe.height ?? 1080,
}: SequenceProps) {
  const w = (1080 * width) / Math.min(width, height),
    h = (1080 * height) / Math.min(width, height)
  const inherited = useContext(SourceClock)
  const clock = {
    t: recipe.anchors || !inherited ? sourceTimeAt(t, recipe.timeMap) : inherited.t,
    anchors: recipe.anchors ?? inherited?.anchors,
    fps: recipe.fps ?? inherited?.fps ?? 60,
  }
  return (
    <SourceClock.Provider value={clock}>
      {recipe.layers.map((source, i) => {
        const start = source.start ?? 0,
          u = t - start,
          duration = source.duration ?? recipe.duration - start
        if (u < -1e-8 || u >= duration - 1e-8) return null
        const design = source.design || recipe.design ? { ...recipe.design, ...source.design } : undefined
        const d = design
          ? {
              ...(design.accent ? { color: design.accent } : {}),
              ...(design.ink ? { ink: design.ink } : {}),
              ...source,
              design,
            }
          : source
        const a =
          (d.opacity ?? 1) *
          (d.fadeIn ? smooth(u, 0, d.fadeIn) : 1) *
          (d.fadeOut ? smooth(duration - u, 0, d.fadeOut) : 1)
        const camera = d.layers ? undefined : d.camera
        const anchor = d.anchor ? clock.anchors?.[d.anchor] : undefined
        if (d.anchor && !anchor) throw Error('Unknown source anchor ' + d.anchor)
        return (
          <div
            key={i + d.id}
            style={{
              ...layer,
              opacity: a,
              mixBlendMode: d.blend,
              ...cameraStyle(recipe.camera, t, value(d.depth, u), w, h),
            }}
          >
            <div style={{ ...layer, ...cameraStyle(camera, u, 0, w, h), ...matteStyle(d.matte, u) }}>
              <Illuminate light={d.light} t={u} w={w} h={h}>
                <Effect
                  item={{
                    ...d,
                    duration,
                    ...(d.rig && !d.rig.fps ? { rig: { ...d.rig, fps: clock.fps } } : {}),
                  }}
                  framing={anchor ? projectAnchor(anchor, clock.t, w, h) : undefined}
                  t={Math.max(0, u)}
                  width={width}
                  height={height}
                  transparent={recipe.alpha || d.role === 'overlay'}
                />
              </Illuminate>
            </div>
          </div>
        )
      })}
    </SourceClock.Provider>
  )
}
export function Sequence({
  recipe,
  t,
  width = recipe.width ?? 1920,
  height = recipe.height ?? 1080,
}: SequenceProps) {
  const w = (1080 * width) / Math.min(width, height),
    h = (1080 * height) / Math.min(width, height)
  return (
    <Stage
      width={width}
      height={height}
      background={
        recipe.background ?? (recipe.alpha ? 'transparent' : (recipe.design?.background ?? '#0c0b11'))
      }
    >
      <Illuminate light={recipe.light} t={t} w={w} h={h}>
        <Layers {...{ recipe, t, width, height }} />
      </Illuminate>
    </Stage>
  )
}
