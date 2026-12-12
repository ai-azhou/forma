import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { mixdown } from './sound.mjs'

const hz = 48000
function scratch(t) {
  const dir = mkdtempSync(path.join(tmpdir(), 'forma-timing-'))
  t.after(() => rmSync(dir, { force: true, recursive: true }))
  return (name) => path.join(dir, name)
}
function samples(path) {
  const bytes = execFileSync('ffmpeg', ['-v', 'error', '-i', path, '-f', 'f32le', '-'], {
    maxBuffer: 32 * 1024 * 1024,
  })
  return new Float32Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 4)
}
function peak(buffer) {
  let max = 0
  for (const n of buffer) max = Math.max(max, Math.abs(n))
  return max
}

test('stereo cues preserve exact source samples at non-millisecond delays', (t) => {
  const file = scratch(t)
  const source = file('steady.wav'),
    out = file('overlap.wav')
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-f',
    'lavfi',
    '-i',
    'aevalsrc=0.125|0.25:s=48000:d=0.5',
    '-c:a',
    'pcm_s24le',
    source,
  ])
  const offset = 3683,
    length = 5399
  mixdown(
    [
      { file: source, role: 'score', gain: 0.5 },
      { file: source, role: 'fx', start: offset / hz, duration: length / hz },
    ],
    0.5,
    out,
  )
  const audio = samples(out)
  assert.equal(audio.length, 2 * hz * 0.5)
  for (let i = 0; i < audio.length / 2; i++) {
    const expected = i >= offset && i < offset + length ? 0.1875 : 0.0625
    assert.equal(audio[2 * i], expected, 'left channel, sample ' + i)
    assert.equal(audio[2 * i + 1], expected * 2, 'right channel, sample ' + i)
  }
})

test('AAC cue is silent until the edit and stops at the selected out point', (t) => {
  const out = scratch(t)('sync.wav')
  const cue = {
    file: 'examples/v7/Timing.mp4',
    role: 'voice',
    start: 60.94,
    offset: 0.94,
    duration: 3.04,
    gain: 0.66,
    fadeIn: 0.064,
    fadeOut: 0.094,
  }
  mixdown([cue], 75, out)
  const audio = samples(out)
  const a = 2 * Math.round(hz * cue.start),
    b = a + 2 * Math.round(hz * cue.duration)
  assert.equal(audio.length, 2 * hz * 75)
  assert.equal(peak(audio.subarray(0, a)), 0)
  assert(peak(audio.subarray(a, b)) > 0.1)
  assert.equal(peak(audio.subarray(b)), 0)
})
