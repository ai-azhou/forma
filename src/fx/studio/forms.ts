import * as T from 'three'
import { Bench, mesh, band, box, paint, group } from './bench.js'
import type { Frame } from '../types.js'
import { range } from '../../motion.js'

export function click(b: Bench, f: Frame) {
  const body = b.root
  const silver = b.mat('#858991', 0.36, 7),
    black = b.mat('#131419', 0.42, 0),
    gray = b.mat('#464850', 0.33, 2)
  const stroke = b.mat('#c7ccd8', 0.21),
    eyebrow = b.mat('#6a6c72', 0.25, 1),
    light = b.mat(f.color, 0.1, 0, 1.33)
  mesh(body, box(8.6, 3.25, 0.64, 0.3, 8), black, 0, 0, -0.46)
  mesh(body, band(0.04, 1.05, -0.16, 0.051, 0.008), eyebrow)
  mesh(body, band(0.02, 1.029, -0.11, 0.05, 0.018), b.mat('#07070b', 0.28))
  mesh(body, band(0.737, 0.941, -0.095, 0.124, 0.023), silver)
  mesh(body, band(0.774, 0.924, 0.021, 0.008, 0.002), stroke)
  const cap = group(body)
  mesh(cap, band(0.002, 0.808, -0.17, 0.36, 0.048), gray)
  mesh(cap, band(0.004, 0.789, 0.141, 0.098, 0.036), silver)
  mesh(cap, band(0.65, 0.728, 0.227, 0.021, 0.007), black)
  mesh(cap, band(0.65, 0.709, 0.237, 0.014, 0.002), light)
  const printed = paint(1024, 1024, (c) => {
    c.font = '560 216px "Geist Variable",sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(f.text, 528, 545, 740)
  })
  mesh(cap, new T.CylinderGeometry(0.635, 0.635, 0.054, 192).rotateX(Math.PI / 2), black, 0, 0, 0.246)
  mesh(cap, new T.CircleGeometry(0.631, 192), b.mat('#222229', 0.22, 4, 0, printed), 0, 0, 0.274)
  mesh(cap, new T.CircleGeometry(0.039, 64), light, 0, 0.194, 0.275)
  mesh(
    body,
    new T.RingGeometry(1.088, 1.313, 256),
    b.mat(
      '#101014',
      0.2,
      4,
      0,
      paint(1536, 1536, (c) => {
        c.translate(768, 768)
        for (const i of range(180)) {
          c.save()
          c.rotate((i * Math.PI) / 90)
          const l = i % 5 ? 21 : 56
          c.fillRect(-1.33, 646, 3, l)
          c.restore()
        }
      }),
    ),
    0,
    0,
    -0.136,
  )
  const mic = b.mat('#06070a', 0.14)
  const port = new T.CircleGeometry(0.021, 18)
  for (let i = 0; i < 18; i++)
    for (let j = 0; j < 4; j++) {
      mesh(body, port, mic, -1.91 - i * 0.087, (j - 1.5) * 0.078, -0.138)
    }
  for (let i = 0; i < 6; i++) {
    const x = 1.66 + i * 0.105
    mesh(body, box(0.05, 0.28, 0.045, 0.013, 2), i < 2 ? light : gray, x, 0, -0.132)
  }
  b.config = {
    azimuth: [
      [0, -36],
      [4, 23],
    ],
    elevation: [
      [0, -46],
      [3.1, -16],
    ],
    bank: -21,
    iris: 1.46,
    focus: -0.245,
    dolly: [
      [0, 2.64],
      [2, 3.85],
      [4, 3.18],
    ],
    drive: [
      [0, 0],
      [0.9, 0],
      [1.08, 1],
      [1.4, 0.69],
      [1.7, 0.98],
      [2.3, 1],
      [2.61, 0.002],
      [4, 0],
    ],
  }
  b.ticks.push((_t, _q, drive) => {
    cap.position.z = -0.141 * drive
    light.uniforms.emission.value = 0.38 + drive * 2.34
  })
}

export function helix(b: Bench, f: Frame) {
  const n = 117
  const geo = box(0.021, 0.79, 0.316, 0.0104, 3)
  const skin = b.mat(f.color, 0.16, 3)
  const leaves = new T.InstancedMesh(geo, skin, n)
  leaves.frustumCulled = false
  b.root.add(leaves)
  const temp = new T.Object3D(),
    y = new T.Vector3(0, 1, 0),
    z = new T.Vector3(0, 0, 1)
  b.config = {
    dolly: [
      [0, 2.2],
      [2.1, 4.68],
      [4, 4.3],
    ],
    azimuth: [
      [0, 43],
      [2, 14],
      [4, -28],
    ],
    elevation: [
      [0, -18],
      [3.2, 14],
      [4, 9],
    ],
    bank: [
      [0, 54],
      [4, -42],
    ],
    focus: -0.19,
    iris: 0.44,
    power: 0.66,
    bloom: 0.19,
    sweep: [
      [0, 0.41],
      [4, 4.11],
    ],
  }
  b.ticks.push((t, _q, drive, split) => {
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI * 2) / n
      const d = 0.78 + 0.12 * Math.sin(a * 3 + t * 1.94) * drive
      temp.position.set(
        Math.sin(a) * d,
        Math.cos(a) * d,
        drive * 0.13 * Math.cos(a * 3 + t * 1.94) + split * 0.24 * Math.sin(a * 2 + t),
      )
      temp.quaternion.setFromAxisAngle(z, -a)
      temp.rotateX(a * 1.5 + t * 1.88 + drive * 1.05)
      temp.rotateOnAxis(y, 0.08 + split * 0.32)
      temp.scale.set(1, 1 + 0.27 * split, 0.78 + 0.15 * drive)
      temp.updateMatrix()
      leaves.setMatrixAt(i, temp.matrix)
    }
    leaves.instanceMatrix.needsUpdate = true
  })
}

export function crystal(b: Bench, f: Frame) {
  class Knot extends T.Curve<T.Vector3> {
    constructor() {
      super()
    }
    getPoint(t: number, target = new T.Vector3()) {
      const a = 2 * Math.PI * t
      return target.set(
        0.307 * (Math.sin(a) + 2 * Math.sin(2 * a)),
        0.307 * (Math.cos(a) - 2 * Math.cos(2 * a)),
        0.302 * Math.sin(3 * a),
      )
    }
  }
  const shape = new T.TubeGeometry(new Knot(), 432, 0.198, 54, true)
  const skin =
    f.data.finish === 'chrome'
      ? b.mat('#9899a0', 0.071, 0)
      : f.data.finish === 'ceramic'
        ? b.mat(f.color, 0.5, 10)
        : b.mat(f.color, 0.06, 6)
  const loop = mesh(b.root, shape, skin)
  b.config = {
    dolly: [
      [0, 3.95],
      [2.2, 4.8],
      [4, 3.74],
    ],
    azimuth: [
      [0, 55],
      [2.5, -15],
      [4, -54],
    ],
    elevation: [
      [0, -18],
      [4, 19],
    ],
    spin: [
      [0, -51],
      [4, 66],
    ],
    paper: 1,
    iris: 0.35,
    power: 0.45,
    bloom: 0.11,
  }
  b.ticks.push((t, _q, d) => {
    loop.rotation.set(0.14 * Math.cos(t), t * 0.28, 0.62 * d)
    loop.position.y = 0.027 * Math.sin(t * 2)
  })
}

export function slats(b: Bench, f: Frame) {
  const nx = 126,
    ny = 36,
    n = nx * ny
  const plate = new T.InstancedMesh(box(0.034, 0.067, 0.012, 0.0058, 1), b.mat('#373741', 0.46, 8), n)
  b.root.add(plate)
  plate.frustumCulled = false
  const tex = paint(nx * 5, ny * 5, (c) => {
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    c.font = (f.data.weight ?? 650) + ' 117px "Geist Variable",sans-serif'
    c.translate(nx * 2.5, ny * 2.5 + 4)
    c.scale(1.77, 1)
    c.fillText(f.text, 0, 0, nx * 2.48)
  })
  const cv = tex.image as HTMLCanvasElement
  const pix = cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data
  const message = range(n).map(
    (i) => pix[4 * ((2 + (ny - 1 - Math.floor(i / nx)) * 5) * cv.width + 2 + (i % nx) * 5)] / 255,
  )
  tex.dispose()
  const temp = new T.Object3D(),
    color = new T.Color()
  b.config = {
    dolly: [
      [0, 1.94],
      [2.43, 4.05],
      [4, 4.15],
    ],
    azimuth: [
      [0, -52],
      [2.2, 0],
    ],
    elevation: [
      [0, -12],
      [2.3, 0],
    ],
    drive: [
      [0, 0],
      [0.58, 0],
      [2.5, 1],
      [3.5, 1],
      [4, 0],
    ],
    focus: 0,
    iris: 1.52,
  }
  b.ticks.push((t, _q, drive) => {
    for (let i = 0; i < n; i++) {
      const x = i % nx,
        y = Math.floor(i / nx)
      const pos = (x + 0.46 * y) / (nx + 0.46 * ny),
        step = Math.max(0, Math.min(1, (drive - pos * 0.57) / 0.43))
      const wave = Math.sin(x * 0.09 + y * 0.16 - 3.71 * t + 0.87 * Math.cos(0.077 * x + 2 * t))
      const angle = 0.8 * wave * (1 - step) + Math.PI * step
      temp.position.set(
        (x - (nx - 1) * 0.5) * 0.038,
        (y - (ny - 1) * 0.5) * 0.071,
        0.13 * wave * (1 - step) + 0.08 * message[i] * step,
      )
      temp.rotation.set(angle, 0, 0)
      temp.updateMatrix()
      plate.setMatrixAt(i, temp.matrix)
      color.setRGB(message[i] * step, 0.5 + 0.5 * wave, step)
      plate.setColorAt(i, color)
    }
    plate.instanceMatrix.needsUpdate = true
    plate.instanceColor!.needsUpdate = true
  })
}
