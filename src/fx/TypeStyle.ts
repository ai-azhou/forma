import type { CSSProperties } from 'react'
import { sans } from '../Layout.js'
import { sat } from '../motion.js'
import type { Layer } from './types.js'

/** Explicit, inherited light sans preset. Older recipes never opt in implicitly. */
export const lightSans = (d: Layer) => d.design?.preset === 'light-sans'
export const lightWeight = (d: Layer) => Math.max(330, Math.min(485, d.weight ?? d.design?.weight ?? 375))
export const tracking = (d: Layer, fallback = -0.043) => d.design?.tracking ?? fallback
export const typeset = (d: Layer, fallback = -0.043): CSSProperties => ({
  fontFamily: sans,
  fontWeight: lightWeight(d),
  letterSpacing: tracking(d, fallback) + 'em',
  fontKerning: 'normal',
  fontSynthesis: 'none',
})
/** A short-lived velocity peak and a long deceleration with no hard endpoint. */
export const glide = (x: number) => {
  const a = sat(x)
  return a * a * (10 + a * (-20 + a * (15 - 4 * a)))
}
