import { recipe } from './cut.mjs'
import { produce } from '../../scripts/produce.mjs'
import { mkdirSync, existsSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
const [mode, ...args] = process.argv.slice(2)
const { layers, width, height, fps } = recipe(mode)
const folder = '.work/v7/' + mode
mkdirSync(folder, { recursive: true })
for (const l of layers) {
  const { start, duration } = l,
    file = folder + '/' + start
  if (args.length && !args.includes(String(start)) && !args.includes('resume')) continue
  if (args.includes('resume') && existsSync(file + '.json') && existsSync(file + '.mp4')) continue
  const states = []
  console.log(mode, start, new Date())
  await produce({ width, height, duration, fps, layers: [{ ...l, start: 0 }] }, file + '.mp4', {
    jobs: +(process.env.JOBS || 3),
    hardware: !process.env.SOFTWARE,
    quality: 'master',
    observe: (t, ids) => {
      states[Math.round(t * fps)] = [...new Set(ids)].sort().join(',')
    },
  })
  const probe = JSON.parse(
    execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', file + '.mp4']),
  ).streams[0]
  assert.equal(+probe.nb_frames, duration * fps)
  assert.equal(states.length, duration * fps)
  assert(!Array.from(states).includes(undefined))
  const spans = []
  states.forEach((ids, i) => {
    const f = start * fps + i
    if (i === 0 || states[i - 1] !== ids) spans.push({ first: f, end: f + 1, ids: ids ? ids.split(',') : [] })
    else spans.at(-1).end++
  })
  writeFileSync(file + '.json', JSON.stringify(spans, null, 2) + '\n')
  console.log('done', start, new Date())
}
process.exit(0)
