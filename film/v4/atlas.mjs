import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, mkdirSync, rmSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
const fx = JSON.parse(readFileSync('agent/catalog.json')).slice(0, 180)
const order = fx.map((_, i) => (i * 53 + 21) % 180)
for (const [j, i] of [
  [99, 25],
  [98, 31],
  [81, 2],
  [80, 146],
  [100, 0],
  [117, 144],
  [116, 7],
  [82, 147],
  [97, 19],
  [63, 123],
  [64, 121],
  [79, 26],
  [118, 28],
  [115, 9],
  [62, 14],
]) {
  const n = order.indexOf(i)
  ;[order[j], order[n]] = [i, order[j]]
}
const dir = mkdtempSync(path.join(tmpdir(), 'forma-wall-'))
const ff = (args) => execFileSync('ffmpeg', ['-v', 'error', '-threads', '2', '-y', ...args])
try {
  const strips = []
  for (let r = 0; r < 10; r++) {
    const group = order.slice(r * 18, r * 18 + 18)
    const row = path.join(dir, r + '.mp4')
    const files = group.flatMap((i) => [
      '-stream_loop',
      '1',
      '-ss',
      String(0.18 + ((i * 13) % 30) / 15),
      '-threads',
      '1',
      '-i',
      fx[i].preview,
    ])
    const pre = group.map((_, j) => '[' + j + ':v]scale=224:126:flags=lanczos[' + 'a' + j + ']').join(';')
    ff([
      ...files,
      '-filter_complex_threads',
      '8',
      '-filter_complex',
      pre + ';' + group.map((_, i) => '[a' + i + ']').join('') + 'hstack=inputs=18',
      '-frames:v',
      '72',
      '-c:v',
      'libx264',
      '-preset',
      'veryfast',
      '-crf',
      '12',
      row,
    ])
    strips.push(row)
  }
  ff([
    ...strips.flatMap((r) => ['-threads', '1', '-i', r]),
    '-filter_complex',
    'vstack=inputs=10',
    '-c:v',
    'libx264',
    '-crf',
    '14',
    '-preset',
    'fast',
    '-pix_fmt',
    'yuv420p',
    'film/v4/Wall.mp4',
  ])
  ff([
    '-ss',
    '1.25',
    '-i',
    'film/v4/Wall.mp4',
    '-frames:v',
    '1',
    '-vf',
    'scale=2880:900:flags=lanczos',
    '-q:v',
    '2',
    'src/plates/library.jpg',
  ])
  writeFileSync(
    'film/v4/atlas.json',
    JSON.stringify(
      order.map((i) => fx[i].id),
      null,
      2,
    ) + '\n',
  )
} finally {
  rmSync(dir, { recursive: true, force: true })
}
