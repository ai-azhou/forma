import { display } from './screen.js'
import { witness } from './witness.js'
import { filament, drape, vault } from './field.js'
import { click, helix, crystal, slats } from './forms.js'
import { useLayoutEffect, useRef } from 'react'
import { Bench } from './bench.js'
import { lens, signature } from './lens.js'
import type { Frame } from '../types.js'
const pending = new Set<Promise<void>>()
export const ready3D = () => Promise.all(pending)
export function Studio({ f, alpha = false }: { f: Frame; alpha?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const stage = useRef<Bench | null>(null)
  const { id, width, height, text, detail, color } = f
  useLayoutEffect(() => {
    const b = (stage.current = new Bench(canvas.current!, f, alpha))
    if (id === 'footage') display(b, f)
    else if (id === 'lens-stack') lens(b, f)
    else if (id === 'studio-key') click(b, f)
    else if (id === 'lamella') helix(b, f)
    else if (id === 'arc-glass') crystal(b, f)
    else if (id === 'micro-slats') slats(b, f)
    else if (id === 'filament') filament(b)
    else if (id === 'vault') vault(b, f)
    else if (id === 'drape') drape(b, f)
    else signature(b, f)
    if (f.data.view === 'set') witness(b, f)
    return () => {
      b.dispose()
      stage.current = null
    }
  }, [
    id,
    width,
    height,
    alpha,
    text,
    detail,
    color,
    f.data.rig?.studio,
    f.data.rig?.samples,
    f.data.rig?.shutter,
    f.data.rig?.atlas?.[0],
    f.data.rig?.atlas?.[1],
    f.data.view,
    f.data.finish,
    f.data.svgPath,
    f.data.box?.[0],
    f.data.box?.[1],
  ])
  useLayoutEffect(() => {
    let active = true
    const b = stage.current!
    const feed = id === 'vault' || id === 'footage'
    b.draw(f, feed)
    if (feed) {
      const task = b.ready.then(() => {
        if (active) b.draw(f)
      })
      pending.add(task)
      task.then(
        () => pending.delete(task),
        () => pending.delete(task),
      )
    }
    return () => {
      active = false
    }
  })
  return (
    <canvas
      width={width}
      height={height}
      ref={canvas}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    />
  )
}
