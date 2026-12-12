import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group, PerspectiveCamera } from 'three'
import { coast, sampleCoast, sampleContinuous } from '../lib/motion.js'
import { positionAt } from '../lib/Timeline.js'
import { Bench, uniforms } from '../lib/fx/studio/bench.js'
import { mv, shutterOffsets } from '../lib/fx/studio/clock.js'
import { value } from '../lib/fx/Rig.js'
import { validate } from './recipes.mjs'

const close = (a, b, e = 1e-8) => assert.ok(Math.abs(a - b) < e, a + ' vs ' + b)
const h = 1e-6

test('coast shares the same clock for scalar, pan, layer and studio tracks', () => {
  const keys = [
    [0, 0],
    [1, 1],
  ]
  for (let j = 0; j <= 100; j++) {
    const t = j / 100
    for (const v of [
      sampleCoast(t, keys),
      mv(keys, t, 1, 'coast'),
      value(keys, t, 0, 'coast'),
      positionAt(
        t,
        [
          [0, 0, 1],
          [1, 1, 0],
        ],
        undefined,
        'coast',
      )[0],
    ])
      close(v, coast(t))
  }
  close(coast(h) / h, 2.84, 1e-5)
  close((1 - coast(1 - h)) / h, 0.055, 1e-5)
  assert(coast(0.5) > 0.84)
  assert(coast(0.98) < 1)
  assert.equal(sampleCoast(1.2, keys), 1)
  assert.equal(sampleCoast(-3, keys), 0)
  close(sampleContinuous(0.5, keys), 0.5)
})

test('coast passes through intermediate keys without overshooting, including holds and reversals', () => {
  const keys = [
    [0, 0],
    [0.24, 0.68],
    [0.61, 0.938],
    [1, 1],
    [1.7, 1],
    [2, 0.25],
    [2.02, 0.249],
    [3, -1],
  ]
  for (let i = 0; i < keys.length - 1; i++) {
    const [s, a] = keys[i],
      [e, b] = keys[i + 1]
    for (let j = 0; j <= 100; j++) {
      const v = sampleCoast(s + ((e - s) * j) / 100, keys)
      assert(v >= Math.min(a, b) - 1e-9 && v <= Math.max(a, b) + 1e-9)
    }
    if (i > 0) {
      const before = (a - sampleCoast(s - h, keys)) / h
      const after = (sampleCoast(s + h, keys) - a) / h
      close(before, after, 1e-4)
    }
  }
  assert.equal(sampleCoast(0.3, [[0, 9]]), 9)
  assert.equal(sampleCoast(1.6, keys), 1)
})

// Exercise Three's actual camera and uniform updates, with no WebGL canvas or GPU.
function readLights(rig, local, delta = 0) {
  const bench = {
    config: {},
    camera: new PerspectiveCamera(),
    env: uniforms(),
    root: new Group(),
    ticks: [],
    soft: true,
    final: { uniforms: { focus: {}, iris: {}, bloom: {}, grain: {} } },
  }
  Bench.prototype.pose.call(
    bench,
    {
      data: { rig },
      t: local,
      duration: 1,
      progress: local,
      width: 1920,
      height: 1080,
      color: '#b0b8ff',
    },
    delta,
  )
  return bench.env.stops.value.toArray()
}
test('independent lights default to unity, use the take clock, and follow shutter offsets', () => {
  assert.deepEqual(readLights({ studio: 'soft' }, 0.32), [1, 1, 1])
  assert.deepEqual(readLights({ key: 0, rim: 1.71 }, 0.5), [0, 1, 1.71])
  const rig = {
    key: [
      [0, 0.1],
      [2, 1.2],
    ],
    fill: [
      [0, 0.82],
      [2, 0.12],
    ],
    rim: 1.46,
    ease: 'coast',
    samples: 4,
    fps: 50,
  }
  let previous = 0
  for (const dt of shutterOffsets(rig)) {
    const a = readLights({ ...rig, take: [0, 2] }, 1, dt)
    const b = readLights({ ...rig, take: [1, 2] }, 0, dt)
    assert.deepEqual(a, b)
    assert(a[0] > previous)
    previous = a[0]
    close(a[0], sampleCoast(1 + dt, rig.key))
    close(a[1], sampleCoast(1 + dt, rig.fill))
    close(a[2], 1.46)
  }
})

const check = (layer) => validate({ duration: 2, fps: 50, camera: { ease: 'coast' }, layers: [layer] })
test('light gains are nonnegative, and atlas dimensions are bounded integers for vault only', () => {
  const lamp = (field, v) =>
    check({ id: 'alloy-mark', ease: 'coast', rig: { studio: 'soft', ease: 'coast', [field]: v } })
  for (const k of ['key', 'fill', 'rim']) {
    lamp(k, 0)
    lamp(k, [
      [0, 0.24],
      [1, 1.49],
    ])
    for (const x of [
      -1,
      [[0, -0.1]],
      [
        [1, 2],
        [1, 3],
      ],
      '2',
    ])
      assert.throws(() => lamp(k, x))
  }
  const wall = (atlas, id = 'vault') => check({ id, rig: { atlas } })
  for (const x of [
    [1, 1],
    [21, 9],
    [32, 32],
  ])
    wall(x)
  for (const x of [[21, 0], [33, 1], [4.5, 4], [1, 2, 3], [2], ['2', 4]]) assert.throws(() => wall(x))
  assert.throws(() => wall([21, 9], 'lens-stack'))
})

test('additional control registrations cover typography and nested presentation', () => {
  for (const text of ['A B C', '一二三', 'A👩‍💻文']) {
    check({ id: 'focus-words', text, starts: [0, 0.7, 1.4] })
    assert.throws(() => check({ id: 'focus-words', text, starts: [0, 0.6] }))
    assert.throws(() => check({ id: 'focus-words', text, starts: [0, 0.8, 0.8] }))
  }
  check({ id: 'haptic', text: 'Light', detail: 'Studio', amount: 0.8 })
  for (const id of ['triptych', 'portal']) check({ id, box: [600, 830] })
})
