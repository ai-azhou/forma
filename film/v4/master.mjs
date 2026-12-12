import { execFileSync } from 'node:child_process'
import { readFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const root = 'output/V4'
const film = root + '/Forma-One-Take.mp4'
const run = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' })
mkdirSync(root, { recursive: true })
if (process.argv.includes('--mux')) {
  const { tracks, ...data } = JSON.parse(readFileSync('examples/v4/Launch.json'))
  const { tracks: _, ...silent } = JSON.parse(readFileSync('.work/v4/picture.json'))
  assert.deepEqual(data, silent)
  run(
    '-i',
    '.work/v4/Picture.mp4',
    '-i',
    '.work/v4/mix.wav',
    '-map',
    '0:v:0',
    '-map',
    '1:a:0',
    '-c:v',
    'copy',
    '-c:a',
    'aac',
    '-b:a',
    '320k',
    '-movflags',
    '+faststart',
    film,
  )
}
run('-ss', '5.46', '-i', film, '-frames:v', '1', '-q:v', '1', root + '/Cover.jpg')
run(
  '-i',
  film,
  '-vf',
  'scale=1920:810:flags=lanczos',
  '-c:v',
  'libx264',
  '-crf',
  '17',
  '-preset',
  'fast',
  '-threads',
  '8',
  '-c:a',
  'copy',
  '-movflags',
  '+faststart',
  root + '/Preview.mp4',
)
