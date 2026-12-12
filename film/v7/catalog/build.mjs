import { execFileSync } from 'node:child_process'
import { writeFileSync, renameSync, statSync } from 'node:fs'
import { base, cache, out, items, dimensions, metadata, chapters, plates, clipFor } from './pages.mjs'
import assert from 'node:assert/strict'
const args = process.argv.slice(2)
const cmd = args[0] ?? 'all'
assert(['all', 'proof', 'plates', 'encode', 'join'].includes(cmd), 'Use all, proof, plates, encode or join')
if (cmd === 'all') {
  assert.equal(args.length <= 1, true, 'Use encode for selected pages')
  execFileSync(process.execPath, [base + 'demos.mjs'], { stdio: 'inherit' })
}
const pages =
  args.length > 1 ? args.slice(1).map(Number) : cmd === 'proof' ? [1] : chapters.map((p) => p.page)
const formats = process.env.FORMAT ? [process.env.FORMAT] : ['Wide', 'Tall']
assert(
  formats.every((f) => Object.hasOwn(dimensions, f)),
  'Unknown FORMAT',
)
assert(
  pages.every((i) => Number.isInteger(i) && i >= 1 && i <= chapters.length),
  'Choose page numbers from 1 to 68',
)
const ff = (argv) =>
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-v',
      'error',
      '-xerror',
      '-nostdin',
      '-filter_threads',
      '2',
      '-filter_complex_threads',
      '3',
      ...argv,
    ],
    { stdio: 'inherit' },
  )
const software = process.env.SOFTWARE === '1' || process.platform !== 'darwin'
const codec = software
  ? ['-c:v', 'libx264', '-preset', 'veryfast', '-threads', '5', '-crf', '16']
  : ['-c:v', 'h264_videotoolbox', '-b:v', '10M', '-maxrate', '16M']
const flags = [
  '-bsf:v',
  'h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0',
  '-profile:v',
  'high',
  '-pix_fmt',
  'yuv420p',
  '-g',
  '100',
  '-bf',
  '0',
  '-color_range',
  'tv',
  '-colorspace',
  'bt709',
  '-color_primaries',
  'bt709',
  '-color_trc',
  'bt709',
  '-movflags',
  '+faststart',
]
function make(format, p, proof = false) {
  const { pw, ph, x, y, dx, dy } = dimensions[format]
  const dest = cache + format + p
  const row = items.slice((p - 1) * 3, p * 3)
  const inputs = row.flatMap((e) => ['-threads', '1', ...(proof ? ['-ss', '1.42'] : []), '-i', clipFor(e)])
  const fx = [
    '[0:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,loop=loop=-1:size=1:start=0,setpts=N/(50*TB)[s0]',
  ]
  for (let i = 0; i < 3; i++) {
    const size = 'scale=' + pw + ':' + ph + ':flags=lanczos:in_color_matrix=bt709:out_color_matrix=bt709'
    fx.push(
      '[' +
        (i + 1) +
        ':v]' +
        size +
        ',format=yuv420p,setsar=1,setpts=PTS-STARTPTS' +
        (proof ? '' : ',fps=50') +
        '[v' +
        i +
        ']',
    )
    fx.push(
      '[s' +
        i +
        '][v' +
        i +
        ']overlay=x=' +
        (x + dx * i) +
        ':y=' +
        (y + dy * i) +
        ':eof_action=repeat:format=yuv420[s' +
        (i + 1) +
        ']',
    )
  }
  const file = proof ? base + 'Proof-' + format + (p === 1 ? '' : '-' + p) + '.jpg' : dest + '.tmp.mp4'
  ff([
    '-framerate',
    '50',
    '-i',
    dest + '.png',
    ...inputs,
    '-filter_complex',
    fx.join(';'),
    '-map',
    '[s3]',
    '-an',
    '-frames:v',
    proof ? '1' : '150',
    ...(proof ? ['-q:v', '1'] : codec.concat(flags)),
    file,
  ])
  if (!proof) renameSync(file, dest + '.mp4')
}
if (['all', 'plates', 'proof'].includes(cmd)) {
  metadata()
  await plates(pages, formats)
}
if (['all', 'encode', 'proof'].includes(cmd))
  for (const p of pages)
    for (const f of formats) {
      make(f, p, cmd === 'proof')
      console.log(f, p)
    }

function join(format) {
  const path = cache + format + '.ffconcat'
  const parts = chapters.flatMap(({ page }) =>
    Array(2).fill("file '" + format + page + ".mp4'\nduration 3.000"),
  )
  writeFileSync(path, 'ffconcat version 1.0\n' + parts.join('\n') + '\n')
  const temp = cache + 'Catalog-' + format + '.mp4'
  ff([
    '-f',
    'concat',
    '-safe',
    '0',
    '-i',
    path,
    '-map',
    '0:v:0',
    '-an',
    '-c:v',
    'copy',
    '-movflags',
    '+faststart',
    temp,
  ])
  const { streams } = JSON.parse(
    execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', temp]),
  )
  assert.equal(streams.length, 1)
  const v = streams[0]
  assert.equal(v.nb_frames, '20400')
  assert.equal(v.width, dimensions[format].w)
  assert.equal(v.height, dimensions[format].h)
  assert.equal(v.r_frame_rate, '50/1')
  assert.equal(v.avg_frame_rate, '50/1')
  assert.equal(Number(v.duration), 408)
  assert.equal(v.color_space, 'bt709')
  assert.equal(v.color_range, 'tv')
  const pathOut = out + 'Catalog-' + format + '.mp4'
  renameSync(temp, pathOut)
  console.log(pathOut, statSync(pathOut).size)
}
if (['all', 'join'].includes(cmd)) for (const f of formats) join(f)
