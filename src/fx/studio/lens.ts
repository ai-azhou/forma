import * as T from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { Bench, band, mesh, lathe, group, paint, rad } from './bench.js'
import type { Frame } from '../types.js'
import { range } from '../../motion.js'
function engraved(text: string, detail: string) {
  return paint(2048, 2048, (c) => {
    c.translate(1024, 1024)
    function arc(s: string, a: number, width: number, spacing: number) {
      c.font = '500 ' + width + 'px "Geist Mono Variable",Menlo,sans-serif'
      c.textBaseline = 'middle'
      c.textAlign = 'center'
      Array.from(s).forEach((k, i) => {
        c.save()
        c.rotate(a + (i - (s.length - 1) * 0.5) * spacing)
        c.fillText(k, 0, -865)
        c.restore()
      })
    }
    arc(text, 0, 69, 0.069)
    arc(detail, Math.PI, 53, 0.054)
    for (const i of range(180)) {
      c.save()
      c.rotate((2 * Math.PI * i) / 180)
      const long = i % 5 === 0
      c.fillStyle = i % 15 === 0 ? '#fff' : '#aaa'
      c.fillRect(-1.6, -995, long ? 4 : 2.5, long ? 51 : 22)
      c.restore()
    }
    c.fillStyle = 'white'
    for (let i = 0; i < 3; i++) {
      c.save()
      c.translate(867 + (i - 1) * 25, 0)
      c.rotate(-0.42)
      c.fillRect(-9, -41, 18, 82)
      c.restore()
    }
    c.beginPath()
    c.arc(-867, 0, 14, 0, 6.283)
    c.fill()
  })
}
export function lens(b: Bench, f: Frame, r = b.root) {
  const iron = b.mat('#3c3e42', 0.37, 1),
    dark = b.mat('#17171a', 0.49, 1),
    metal = b.mat('#a5a6ab', 0.24, 1),
    black = b.mat('#101013', 0.35),
    silver = b.mat('#dbe1ec', 0.062, 0)
  const blue = b.mat(f.color, 0.13, 0, 0.11)
  const stages = range(8).map(() => group(r))
  mesh(stages[0], band(0.025, 0.83, -0.735, 0.22, 0.017), dark)
  mesh(stages[0], band(0.707, 0.804, -0.757, 0.03), metal)
  mesh(stages[0], band(0.802, 0.86, -0.59, 0.124), iron)
  mesh(stages[1], band(0.04, 0.94, -0.49, 0.36, 0.027), iron)
  mesh(stages[1], band(0.872, 0.948, -0.452, 0.026), blue)
  mesh(stages[1], band(0.86, 0.951, -0.392, 0.172), b.mat('#4a4c50', 0.41, 2))
  mesh(stages[1], band(0.9, 0.966, -0.172, 0.026), silver)
  mesh(stages[2], band(0.61, 0.964, -0.126, 0.678, 0.026), black)
  // Deep cut focusing grip with narrow satin lands.
  mesh(stages[2], band(0.85, 0.996, -0.109, 0.448, 0.02), dark)
  mesh(stages[2], band(0.969, 1.004, -0.078, 0.367, 0.01), b.mat('#646568', 0.33, 2))
  for (const i of range(5)) mesh(stages[2], band(0.926, 1.006, 0.29 + i * 0.009, 0.006, 0.001), iron)
  mesh(stages[3], band(0.63, 0.998, 0.354, 0.21, 0.011), iron)
  mesh(stages[3], band(0.927, 1, 0.469, 0.016, 0.002), silver)
  mesh(stages[3], band(0.92, 1, 0.511, 0.012, 0.002), blue)
  mesh(stages[3], band(0.72, 0.991, 0.574, 0.092, 0.018), dark)
  mesh(stages[3], band(0.946, 0.989, 0.645, 0.025, 0.005), metal)
  const bevel = b.mat(
    '#272830',
    0.33,
    4,
    0,
    engraved(f.text || 'FORMA   /   CINE', f.detail || '1 : 1.4     50 mm     Ø 82'),
  )
  const face = mesh(stages[4], new T.RingGeometry(0.705, 0.946, 256), bevel, 0, 0, 0.669)
  face.renderOrder = 3
  mesh(stages[4], band(0.693, 0.722, 0.609, 0.062, 0.005), black)
  mesh(stages[4], band(0.687, 0.696, 0.61, 0.054, 0.002), metal)
  for (const i of range(9)) {
    let radius = 0.688 - 0.016 * i
    mesh(stages[4], band(radius - 0.025, radius, 0.55, 0.103 - 0.009 * i, 0.002), i % 2 ? dark : black)
  }
  mesh(stages[5], band(0.46, 0.565, 0.483, 0.083, 0.009), black)
  mesh(stages[5], band(0.518, 0.537, 0.545, 0.017, 0.002), b.mat('#665b55', 0.1))
  const lens = mesh(
    stages[6],
    lathe(
      range(53).map((i) => {
        const a = 0.553 * (1 - i / 52)
        return [a, 0.617 - a * a * 0.321]
      }),
      256,
    ),
    b.mat('#000000', 0, 9),
  )
  lens.material.side = T.DoubleSide
  mesh(stages[7], band(0.516, 0.537, 0.534, 0.012, 0.001), iron)
  if (r !== b.root) return
  b.config = {
    dolly: [
      [0, 4.4],
      [2, 4.9],
      [4, 4.12],
    ],
    focus: -0.592,
    iris: 0.56,
    azimuth: [
      [0, -41],
      [2, 2],
      [4, 28],
    ],
    elevation: [
      [0, 19],
      [4, -12],
    ],
    drive: [
      [0, 0.18],
      [1, 0.72],
      [1.2, 0.21],
      [2.5, 1],
      [4, 0.57],
    ],
    split: [
      [0, 0],
      [1.4, 0.41],
      [3.2, 0],
    ],
  }
  b.ticks.push((t, _q, drive, split) => {
    stages.forEach((g, i) => (g.position.z = (i - 3.1) * split * 0.38))
    stages[2].rotation.z = t * 0.34 + drive
    stages[4].rotation.z = -0.125 + drive * 0.163
  })
}
// Only accept SVG path data. No documents, external references or executable markup.
function imprint(b: Bench, d: string, finishes: T.Material[]) {
  if (d.length > 30000 || !/^[Mm][MmZzLlHhVvCcSsQqTtAa0-9.,eE+\s-]+[Zz]$/.test(d))
    throw Error('Expected closed SVG path data')
  const src = new SVGLoader().parse(
    '<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="' + d + '"/></svg>',
  )
  const profiles = src.paths.flatMap((path) => SVGLoader.createShapes(path))
  const bounds = new T.Box2().setFromPoints(profiles.flatMap((p) => p.getPoints(28)))
  const center = bounds.getCenter(new T.Vector2()),
    extent = bounds.getSize(new T.Vector2())
  if (!profiles.length || !(extent.x > 0 && extent.y > 0) || !Number.isFinite(extent.x + extent.y))
    throw Error('SVG path needs a closed, filled area')
  const unit = 1.94 / Math.max(extent.x, extent.y)
  const pieces = profiles.map((p) => {
    const part = group(b.root)
    const layers = [
      [0.194, 0.019, 0.148],
      [0.024, 0.012, 0],
      [0.132, 0.016, -0.118],
    ]
    layers.forEach(([depth, bevel, z], i) => {
      const solid = new T.ExtrudeGeometry(p, {
        curveSegments: 20,
        steps: 1,
        depth: depth / unit,
        bevelThickness: bevel / unit,
        bevelSize: bevel / unit,
        bevelSegments: 7,
      })
      solid
        .translate(-center.x, -center.y, -depth / (2 * unit))
        .scale(unit, unit, unit)
        .rotateX(Math.PI)
      mesh(part, solid, finishes[i], 0, 0, z)
    })
    return part
  })
  b.ticks.push((_t, _q, _d, split) =>
    pieces.forEach((g, i) => {
      const k = pieces.length === 1 ? 0 : (i / (pieces.length - 1) - 0.5) * 2
      g.position.set(k * split * 0.22, -k * split * 0.11, k * split * 0.4)
      g.rotation.y = k * split * 0.37
      g.children[0].position.z = 0.148 + split * 0.21
      g.children[2].position.z = -0.118 - split * 0.23
    }),
  )
}
export function signature(b: Bench, f: Frame) {
  b.config = {
    azimuth: [
      [0, -65],
      [2.7, 5],
      [4, 1],
    ],
    elevation: [
      [0, 23],
      [3, -6],
    ],
    dolly: [
      [0, 2],
      [2.7, 4.83],
      [4, 4.61],
    ],
    split: [
      [0, 1],
      [2.54, 0],
    ],
    iris: 1.29,
    focus: -0.15,
  }
  const polished =
      f.data.finish === 'ceramic'
        ? b.mat(f.color, 0.24, 10)
        : f.data.finish === 'glass'
          ? b.mat(f.color, 0.09, 6)
          : b.mat('#9d9da5', 0.12, 1),
    side = b.mat('#393b42', 0.31, 1),
    coat = b.mat(f.color, 0.09, 0, 0.25)
  if (f.data.svgPath) return imprint(b, f.data.svgPath, [polished, coat, side])
  const root = b.root,
    pieces = range(3).map(() => group(root))
  const profile = new T.Shape()
  profile.moveTo(-0.177, 0.345)
  profile.quadraticCurveTo(-0.177, 0.705, 0.177, 0.79)
  profile.lineTo(0.177, -0.345)
  profile.quadraticCurveTo(0.177, -0.705, -0.177, -0.79)
  profile.lineTo(-0.177, 0.345)
  function die(depth: number, bevel: number) {
    const geo = new T.ExtrudeGeometry(profile, {
      curveSegments: 40,
      depth,
      bevelSegments: 10,
      steps: 1,
      bevelSize: bevel,
      bevelThickness: bevel,
    })
    geo.translate(0, 0, -depth * 0.5)
    return geo
  }
  const front = die(0.209, 0.025),
    shim = die(0.018, 0.016),
    back = die(0.146, 0.022)
  pieces.forEach((p, i) => {
    mesh(p, front, polished, 0, 0, 0.157)
    mesh(p, shim, coat)
    mesh(p, back, side, 0, 0, -0.131)
    p.rotation.z = -24 * rad
    p.position.x = (i - 1) * 0.472
  })
  b.ticks.push((_t, _q, _d, s) =>
    pieces.forEach((p, i) => {
      p.position.z = (i - 1) * 0.56 * s
      p.position.x = (i - 1) * (0.51 + 0.073 * s)
      p.position.y = (1 - i) * s * 0.34
      p.children[0].position.z = 0.157 + 0.131 * s
      p.children[2].position.z = -0.131 - 0.101 * s
      p.rotation.y = s * 0.46
    }),
  )
}
