import { ramp, sample, sampleContinuous, sampleCoast } from '../../motion.js'
import type { Frame, MotionValue, Rig3D } from '../types.js'

export type Channel = Exclude<
  keyof Rig3D,
  'take' | 'studio' | 'ease' | 'shutter' | 'samples' | 'fps' | 'atlas'
>

export function mv(
  value: MotionValue | undefined,
  t: number,
  fallback: number,
  mode: Rig3D['ease'] = 'smooth',
) {
  if (!Array.isArray(value)) return value ?? fallback
  if (mode === 'coast') return sampleCoast(t, value)
  if (mode === 'continuous') return sampleContinuous(t, value)
  return sample(t, value, mode === 'linear' ? ramp : undefined)
}

/** The advance affects keyframes, procedural animation, and normalized actions together.
 * The model may run at a different speed, without changing the camera's key times. */
export function clock(f: Pick<Frame, 'duration' | 'progress' | 'data' | 't'>, delta = 0) {
  const { speed = 1, rig } = f.data
  const local = f.progress * f.duration
  const duration = rig?.take?.[1] ?? f.duration
  const start = rig?.take?.[0] ?? 0
  const time = Math.min(duration, Math.max(0, start + local + delta))
  const t = f.t + (time - local) * speed
  const q = !rig?.take && delta === 0 ? f.progress : time / duration
  return { time, t, q, frame: Math.round((start + local) * (rig?.fps ?? 60)) }
}

/** Midpoints of equal shutter slices. The render for each frame is stateless. */
export function shutterOffsets(rig?: Rig3D) {
  const n = rig?.samples ?? 1,
    angle = rig?.shutter ?? 144
  if (n === 1 || !(angle > 0)) return [0]
  const exposure = Math.min(angle, 360) / (360 * (rig?.fps ?? 60))
  return Array.from({ length: n }, (_, i) => ((i + 0.5) / n - 0.5) * exposure)
}
