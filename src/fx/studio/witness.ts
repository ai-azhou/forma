import * as T from 'three'
import { Bench, mesh, band, box, group, rad } from './bench.js'
import { range } from '../../motion.js'
import { lens } from './lens.js'
import type { Frame } from '../types.js'

/** A second perspective camera observes the actual taking camera's position and quaternion. */
export function witness(b: Bench, f: Frame) {
  const floor = group(b.scene)
  const matte = b.mat('#222228', 0.34),
    edge = b.mat('#7a818b', 0.4),
    inset = b.mat('#0d0f17', 0.32)
  const lamp = new T.MeshBasicMaterial({ color: 0xffffff })
  const accent = new T.MeshBasicMaterial({ color: 0xff4a2b })
  const rig = group(b.scene)
  const stage = group(floor)
  const platform = mesh(stage, new T.CylinderGeometry(1.52, 1.55, 0.115, 160), matte)
  platform.position.y = -1.197
  mesh(stage, band(1.39, 1.43, 0, 0.018), lamp, 0, -1.132).rotation.x = -Math.PI / 2
  mesh(stage, band(1.5, 1.54, 0, 0.028), edge, 0, -1.221).rotation.x = -Math.PI / 2
  const rails = group(floor)
  for (const [i, r] of [1, 0.969, 1.034].entries()) {
    const track = new T.TorusGeometry(r, i === 0 ? 0.0025 : 0.004, 8, 220)
    mesh(rails, track, i === 0 ? lamp : edge).rotation.x = Math.PI / 2
  }
  const ticks = new T.InstancedMesh(box(0.003, 0.003, 0.029, 0.001, 1), edge, 120)
  const knot = new T.Object3D()
  range(120).forEach((i) => {
    knot.rotation.y = (i * Math.PI) / 60
    knot.position.set(Math.sin(knot.rotation.y), 0, Math.cos(knot.rotation.y))
    knot.scale.z = i % 5 === 0 ? 1.84 : 1
    knot.updateMatrix()
    ticks.setMatrixAt(i, knot.matrix)
  })
  rails.add(ticks)
  const eye = group(rig),
    head = group(eye)
  lens(b, { ...f, text: 'FORMA', color: '#656aff' }, head)
  head.rotation.y = Math.PI
  head.scale.setScalar(0.29)
  head.position.z = -0.12
  mesh(eye, box(0.92, 0.73, 0.72, 0.109), matte, 0, 0, 0.432)
  mesh(eye, box(0.87, 0.67, 0.061, 0.044), edge, 0, 0, 0.762)
  mesh(eye, box(0.84, 0.63, 0.05, 0.025), inset, 0, 0, 0.792)
  mesh(eye, box(0.714, 0.478, 0.042, 0.014), b.mat('#423ab6', 0.21, 0, 1.04), 0, 0, 0.81)
  mesh(eye, box(0.228, 0.044, 0.052, 0.017), accent, 0, 0.365, 0.63)
  mesh(eye, box(0.22, 0.16, 0.416, 0.031), matte, 0, 0.4, 0.416)
  for (const i of range(12)) mesh(eye, box(0.012, 0.38, 0.017, 0.004, 1), edge, -0.464, 0, 0.233 + i * 0.03)
  const dolly = mesh(rig, box(0.92, 0.137, 0.702, 0.057), matte)
  const stem = mesh(rig, new T.CylinderGeometry(0.072, 0.082, 1, 28), edge)
  const stop = mesh(rig, box(0.76, 0.036, 0.036, 0.012), accent)
  const spots = group(floor)
  for (const [i, a] of [-1.28, 1.47, 3.35].entries()) {
    const flag = group(spots)
    flag.position.set(2.86 * Math.sin(a), i === 2 ? 1.86 : 0.91, 2.86 * Math.cos(a))
    flag.lookAt(0, 0, 0)
    flag.rotateZ((i % 2 ? 20 : 5) * rad)
    mesh(flag, box(0.42, 1.89, 0.081, 0.034), matte)
    mesh(flag, box(0.379, 1.814, 0.021, 0.01), lamp, 0, 0, 0.043)
    for (let j = 0; j < 3; j++) mesh(flag, box(0.322, 0.067, 0.011, 0.006), edge, 0, 0.12 * j, -0.043)
  }
  const grid = new T.GridHelper(70, 140, 0x282937, 0x1a1c2d)
  grid.position.y = -1.321
  floor.add(grid)
  b.scene.add(b.observer)
  b.useObserver = true
  b.ticks.push((_t, q, _drive, _split, frame) => {
    const camera = b.camera
    const r = Math.sqrt(camera.position.x ** 2 + camera.position.z ** 2)
    const { x, y, z } = camera.position
    const tracking = Math.atan2(x, z)
    rails.position.y = -1.218
    rails.scale.setScalar(r)
    eye.position.copy(camera.position)
    eye.quaternion.copy(camera.quaternion)
    dolly.position.set(x, -1.116, z)
    dolly.rotation.y = tracking
    stop.position.set(x, -1.029, z)
    stop.rotation.y = tracking
    stem.scale.y = y + 1.021
    stem.position.set(x, (y - 1.021) / 2, z)
    spots.rotation.y = b.env.sweep.value * 0.16 - 0.315
    const e = b.observer
    e.aspect = frame.width / frame.height
    e.fov = 34
    e.position.setFromSphericalCoords(
      13.4 + 1.2 * Math.sin(q * 3.14),
      (49 + 20 * q) * rad,
      (-21 + 32 * q) * rad,
    )
    e.lookAt(0, -0.2, 0)
    e.rotateZ((1 - q) * 0.095)
    e.setViewOffset(frame.width, frame.height, 0.155 * frame.width, 0, frame.width, frame.height)
    e.updateProjectionMatrix()
    b.final.uniforms.focus.value = e.position.length()
    b.final.uniforms.iris.value = 0.26
  })
}
