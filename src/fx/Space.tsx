import { useRef, useLayoutEffect } from 'react'
import { land } from './land.js'
import type { Frame } from './types.js'
import { hash, range, sat } from '../motion.js'
import { mono } from '../Layout.js'
const τ = Math.PI * 2,
  { cos, sin } = Math
type XYZ = [number, number, number]
function turn(x: number, y: number, z: number, u: number, v: number): XYZ {
  const dx = x * cos(u) - z * sin(u),
    dz = x * sin(u) + z * cos(u)
  return [dx, y * cos(v) - dz * sin(v), y * sin(v) + dz * cos(v)]
}
const earth = land.flatMap((line, i) =>
  [...line].flatMap((j, k) => {
    const v = ((i * 1.15 - 89.8) * τ) / 360
    return j === '0' ? [] : [[(k / line.length) * τ - Math.PI, sin(v), cos(v)] as XYZ]
  }),
)
export function Space(f: Frame) {
  const { id, t, width, height, w, h, pointer, color, data } = f
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const c = ref.current!.getContext('2d')!
    c.setTransform(width / w, 0, 0, height / h, width / 2, height / 2)
    c.clearRect(-w / 2, -h / 2, w, h)
    const rot = t * 0.41 + pointer[0] * 2.4,
      tilt = pointer[1] * 0.72
    c.fillStyle = color
    if (id === 'wavecube') {
      const pts: { p: XYZ; s: number }[] = []
      const n = 15
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++)
          for (let k = 0; k < n; k++) {
            let x = i - 7,
              y = j - 7,
              z = k - 7
            const ds = Math.max(Math.abs(x), Math.abs(y), Math.abs(z))
            if (ds < 5) continue
            const b = sin(0.46 * x + 0.34 * y + 0.5 * z - t * 2.17)
            const s = 0.3 + 0.67 * sat((b + 0.92) * 0.74 + (0.5 - hash(i + j * 33 + k * 664)) * 0.2)
            const d = 1 + 0.135 * b
            pts.push({ p: turn(x * d, y * d, z * d, rot, -0.29 + tilt), s })
          }
      const cube = range(8).map((i) =>
        turn((i & 1) - 0.5, ((i >> 1) & 1) - 0.5, (i >> 2) - 0.5, rot, -0.29 + tilt),
      )
      const faces = [
        [0, 1, 3, 2],
        [4, 6, 7, 5],
        [0, 2, 6, 4],
        [1, 5, 7, 3],
        [0, 4, 5, 1],
        [2, 3, 7, 6],
      ]
        .map((corners) => {
          const [nx, ny, nz] = corners.reduce<XYZ>(
            (a, i) => [a[0] + cube[i][0], a[1] + cube[i][1], a[2] + cube[i][2]],
            [0, 0, 0],
          )
          return { corners, nz, light: 0.085 + sat(0.34 + 0.39 * nz - 0.51 * nx - 0.46 * ny) }
        })
        .filter((a) => a.nz > 0)
      c.lineWidth = 1.5
      for (const {
        p: [x, y, z],
        s,
      } of pts.sort((a, b) => a.p[2] - b.p[2])) {
        const k = 39 * (1 + z * 0.013)
        for (const { corners, light } of faces) {
          c.beginPath()
          for (const i of corners) c.lineTo(k * (x + cube[i][0] * s), k * (y + cube[i][1] * s))
          c.closePath()
          c.fillStyle = color
          c.fill()
          c.fillStyle = 'rgba(0,14,30,' + sat(1 - light * (0.61 + 0.023 * z) * (0.38 + 0.55 * s)) + ')'
          c.fill()
          c.strokeStyle = 'rgba(140,235,255,' + light * 0.21 + ')'
          c.stroke()
        }
      }
    } else if (id === 'globe') {
      c.beginPath()
      c.arc(0, 0, 386, 0, τ)
      c.fillStyle = '#040609'
      c.fill()
      const a = rot * 0.64 + 0.17
      const grd = c.createRadialGradient(-223, -327, 5, 10, 0, 436)
      grd.addColorStop(0, '#49556477')
      grd.addColorStop(0.78, '#00000700')
      grd.addColorStop(1, '#8daaf621')
      c.fillStyle = grd
      c.fill()
      c.strokeStyle = color + '3a'
      c.stroke()
      c.fillStyle = color
      for (const [u, y, r] of earth) {
        const [dx, dy, dz] = turn(r * sin(u - a), -y, r * cos(u - a), 0, -0.26 + tilt)
        if (dz < 0) continue
        c.globalAlpha = 0.27 + 0.65 * sat(0.52 - 0.55 * dy - 0.45 * dx)
        c.beginPath()
        c.ellipse(dx * 385, dy * 385, 1.1 + 1.68 * dz, 2.36, 0, 0, τ)
        c.fill()
      }
    } else if (id === 'glyph') {
      c.textAlign = 'center'
      const alphabet = data.text || '0123456789#()+/><!ABCDEF'
      for (let i = 0; i < 4200; i++) {
        const a = i * 2.39996 + rot,
          b = (2 * i) / 4200 - 1,
          r = Math.sqrt(1 - b * b)
        const [x, y, z] = turn(cos(a) * r, b, sin(a) * r, 0, 0.42 + tilt)
        if (z < 0) continue
        c.globalAlpha = (0.16 + 0.84 * sat(0.9 - y - x)) * (0.42 + 0.58 * hash(i))
        c.font = '500 ' + (10 + 8 * z) + 'px ' + mono
        c.fillText(alphabet[Math.floor(hash(i + Math.floor(t * 4)) * alphabet.length)], x * 384, y * 384)
      }
    } else if (id === 'winding') {
      const points = range(308).map((i) => {
        const b = (i / 307) * Math.PI,
          a = b * 10 + rot * 2.4
        return turn(cos(a) * sin(b), cos(b), sin(a) * sin(b), 0, 0.19 + tilt)
      })
      c.rotate(-0.3)
      for (const [i, [x, y, z]] of points.entries()) {
        const bright = i % 37 === 0
        c.fillStyle = bright ? color : '#f8faff'
        c.globalAlpha = 0.21 + 0.79 * sat(0.5 + 0.56 * z)
        c.beginPath()
        c.arc(390 * x, 390 * y, (bright ? 7 : 4) * (1 + z * 0.45), 0, τ)
        c.fill()
      }
    }
  }, [f])
  return <canvas ref={ref} width={width} height={height} style={{ width: w, height: h, display: 'block' }} />
}
