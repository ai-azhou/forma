import type { ComponentType } from 'react'
import type { Frame } from './types.js'

/** Registered components run in the trusted project. A recipe can only select their string names. */
const shots = new Map<string, ComponentType<Frame>>()
export function registerShot(name: string, component: ComponentType<Frame>) {
  if (!/^x:[a-z][a-z0-9-]*$/.test(name)) throw Error('Custom shot must start with x:')
  shots.set(name, component)
}
export const customShot = (name: string) => shots.get(name)
