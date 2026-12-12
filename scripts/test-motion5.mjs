import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sample, sampleContinuous } from '../lib/motion.js'
import { positionAt } from '../lib/Timeline.js'
import { value } from '../lib/fx/Rig.js'
import { clock, mv, shutterOffsets } from '../lib/fx/studio/clock.js'
const close = (a, b, tol = 1e-7) => assert.ok(Math.abs(a - b) < tol, String(a) + ' vs ' + String(b))

test('camera, pan, and rig preserve velocity at an unevenly-spaced passing key', () => {
  const keys = [
    [0, 1.07],
    [0.87, 1.48],
    [2.31, 3.44],
    [2.55, 3.2],
  ]
  const path = keys.map(([t, x]) => [t, x, 2 - x])
  const h = 1e-6
  for (const read of [
    (t) => sampleContinuous(t, keys),
    (t) => value(keys, t, 0, 'continuous'),
    (t) => mv(keys, t, 0, 'continuous'),
    (t) => positionAt(t, path, [0, 0], 'continuous')[0],
  ]) {
    const before = (read(0.87) - read(0.87 - h)) / h
    const after = (read(0.87 + h) - read(0.87)) / h
    close(before, after, 1e-5)
    assert(before > 0.01)
    close(read(2.31), 3.44)
    close((read(2.31 + h) - read(2.31)) / h, 0, 0.0001)
  }
  // Existing recipes keep the old local easing.
  close(mv(keys, 0.87 - h, 1), sample(0.87 - h, keys))
  close((sample(0.87, keys) - sample(0.87 - h, keys)) / h, 0, 0.0001)
})
test('interpolation clamps, respects holds and never overshoots a segment', () => {
  const keys = [
    [0, -4],
    [0.01, 2],
    [2, 3],
    [2.5, 3],
    [2.63, -1],
    [3, -5],
  ]
  close(sampleContinuous(-1, keys), -4)
  close(sampleContinuous(4, keys), -5)
  close(sampleContinuous(2.1, keys), 3)
  close(sampleContinuous(99, [[0.2, 16]]), 16)
  for (let i = 1; i < keys.length; i++) {
    const [a, x] = keys[i - 1],
      [b, y] = keys[i]
    for (let j = 0; j <= 99; j++) {
      const val = sampleContinuous(a + ((b - a) * j) / 100, keys)
      assert(val >= Math.min(x, y) - 1e-9 && val <= Math.max(x, y) + 1e-9)
    }
  }
})
test('a 22.42s cut retains object phase, aperture time and camera clock across views', () => {
  const input = (local, inpoint, duration) => ({
    duration,
    t: local * 1.23 + 0.2,
    progress: local / duration,
    data: { speed: 1.23, offset: 0.2, rig: { take: [inpoint, 8], fps: 60 } },
  })
  for (const dt of shutterOffsets({ samples: 8, shutter: 180, fps: 60 })) {
    const first = clock(input(2.42, 4, 2.42), dt)
    const second = clock(input(0, 6.42, 1.58), dt)
    const whole = clock(input(6.42, 0, 8), dt)
    for (const k of ['time', 't', 'q', 'frame']) {
      close(first[k], second[k])
      close(whole[k], second[k])
    }
    assert(second.q > 0.8)
  }
})
test('shutter is stateless, symmetric, entirely inside the take, and optional', () => {
  assert.deepEqual(shutterOffsets(), [0])
  assert.deepEqual(shutterOffsets({ samples: 4, shutter: 0 }), [0])
  for (const n of [4, 8]) {
    const evalAt = () => shutterOffsets({ samples: n, shutter: 144, fps: 60 })
    const times = evalAt()
    assert.equal(times.length, n)
    close(
      times.reduce((s, t) => s + t, 0),
      0,
    )
    for (const dt of times) {
      assert(Math.abs(dt) < 0.2 / 60)
      const first = clock({ duration: 1, t: 0, progress: 0, data: {} }, dt)
      assert(first.time >= 0)
    }
    assert.deepEqual(times, evalAt())
  }
})
