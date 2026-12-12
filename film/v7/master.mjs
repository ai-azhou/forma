import { readFileSync, mkdirSync, writeFileSync, renameSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
import { recipe, modes } from './cut.mjs'
import { mixdown } from '../../scripts/sound.mjs'
const work = '.work/v7/',
  dir = 'output/V7/'
mkdirSync(work, { recursive: true })
mkdirSync(dir, { recursive: true })
const json = (p) => JSON.parse(readFileSync(p, 'utf8'))
const ff = (args) =>
  execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-y', '-nostdin', ...args], { stdio: 'inherit' })
const probe = (file) =>
  JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_chapters', '-of', 'json', file]))
const audio = ['-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-ac', '2']
const concat = (name, files) => {
  const list = work + name + '.ffconcat'
  writeFileSync(
    list,
    'ffconcat version 1.0\n' +
      files.map((f) => "file '" + resolve(f).replaceAll("'", "'\\''") + "'").join('\n') +
      '\n',
  )
  return ['-f', 'concat', '-safe', '0', '-i', list]
}
function deliver(name, options, w, h, seconds, count = 0) {
  const tmp = work + name + '.part.mp4'
  // VideoToolbox may retain the matrix while omitting transfer and primaries.
  // Mark both the H.264 signal and the MP4 container without encoding pixels again.
  ff([
    ...options,
    '-c:v',
    'copy',
    '-bsf:v',
    'h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0',
    '-colorspace',
    'bt709',
    '-color_primaries',
    'bt709',
    '-color_trc',
    'bt709',
    '-color_range',
    'tv',
    ...audio,
    '-movflags',
    '+faststart',
    tmp,
  ])
  const { streams, chapters } = probe(tmp)
  const v = streams.find((s) => s.codec_type === 'video'),
    a = streams.find((s) => s.codec_type === 'audio')
  assert.deepEqual(
    [v.width, v.height, v.avg_frame_rate, v.pix_fmt, v.color_space, +v.nb_frames, +v.duration],
    [w, h, '50/1', 'yuv420p', 'bt709', seconds * 50, seconds],
  )
  assert.deepEqual([v.color_primaries, v.color_transfer, v.color_range], ['bt709', 'bt709', 'tv'])
  assert.equal(+a.sample_rate, 48000)
  assert.equal(a.channels, 2)
  assert(Math.abs(+a.duration - seconds) < 0.025)
  assert.equal(chapters.length, count)
  if (count) assert.equal(+chapters.at(-1).end_time, seconds)
  const path = dir + name + '.mp4'
  renameSync(tmp, path)
  console.log(path, v.nb_frames, 'frames', v.width, v.height, seconds, 's', chapters.length, 'chapters')
}
function launch(mode) {
  const { tracks, layers, width, height } = recipe(mode)
  const base = work + mode + '/'
  const spans = layers.flatMap((l) => json(base + l.start + '.json'))
  assert.equal(spans[0].first, 0)
  assert.equal(spans.at(-1).end, 3000)
  for (let i = 1; i < spans.length; i++) assert.equal(spans[i - 1].end, spans[i].first)
  writeFileSync(
    dir + 'Timeline-' + mode + '.json',
    JSON.stringify({ fps: 50, width, height, spans }, null, 2) + '\n',
  )
  const mix = work + mode + '.wav'
  mixdown(tracks, 60, mix)
  deliver(
    'Launch-' + mode,
    [
      ...concat(
        mode,
        layers.map((l) => base + l.start + '.mp4'),
      ),
      '-i',
      mix,
      '-map',
      '0:v:0',
      '-map',
      '1:a:0',
    ],
    width,
    height,
    60,
  )
}
function long(mode) {
  assert(['Tall', 'Wide'].includes(mode))
  const [w, h] = mode === 'Tall' ? [1080, 1920] : [1920, 1080]
  const deck = dir + 'Catalog-' + mode + '.mp4'
  const bed = work + 'bed.wav'
  const { chapters } = json(dir + 'chapters.json')
  assert.equal(chapters.length, 68)
  assert.equal(new Set(chapters.flatMap((c) => c.ids)).size, 204)
  const prefix = work + 'header-' + mode + '.mp4'
  const encode =
    process.platform === 'darwin' && !process.env.SOFTWARE
      ? ['-c:v', 'h264_videotoolbox', '-b:v', '22M', '-maxrate', '34M']
      : ['-c:v', 'libx264', '-threads', '6', '-preset', 'fast', '-crf', '15']
  ff([
    '-i',
    dir + 'Launch-' + mode + '.mp4',
    '-an',
    '-vf',
    'scale=' + w + ':' + h + ':flags=lanczos',
    ...encode,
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
    '-bsf:v',
    'h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0',
    prefix,
  ])
  const meta = (offset) => {
    const chapter = (a, b, name) =>
      '[CHAPTER]\nTIMEBASE=1/1000\nSTART=' + a * 1000 + '\nEND=' + b * 1000 + '\ntitle=' + name + '\n'
    const path = work + mode + offset + '.ffmeta'
    const table = chapters
      .map((c) =>
        chapter(c.start + offset, c.end + offset, c.title + '  ·  ' + c.items.map((i) => i.name).join(' / ')),
      )
      .join('')
    writeFileSync(
      path,
      ';FFMETADATA1\ntitle=Forma  ·  ' +
        (offset ? 'Launch + ' : '') +
        'Motion Index\n' +
        (offset ? chapter(0, 60, 'Forma  ·  Launch') : '') +
        table,
    )
    return ['-f', 'ffmetadata', '-i', path]
  }
  deliver(
    'Directory-' + mode,
    [
      '-i',
      deck,
      '-i',
      bed,
      ...meta(0),
      '-map',
      '0:v:0',
      '-map',
      '1:a:0',
      '-map_chapters',
      '2',
      '-map_metadata',
      '2',
    ],
    w,
    h,
    408,
    68,
  )
  deliver(
    'Full-' + mode,
    [
      ...concat('full' + mode, [prefix, deck]),
      '-i',
      work + mode + '.wav',
      '-i',
      bed,
      ...meta(60),
      '-filter_complex',
      '[1:a][2:a]concat=n=2:v=0:a=1[mix]',
      '-map',
      '0:v:0',
      '-map',
      '[mix]',
      '-map_chapters',
      '3',
      '-map_metadata',
      '3',
    ],
    w,
    h,
    468,
    69,
  )
}
const [cmd = 'all', ...selection] = process.argv.slice(2)
assert(['all', 'launch', 'long'].includes(cmd))
for (const mode of selection.length ? selection : modes) {
  assert(modes.includes(mode))
  if (cmd !== 'long') launch(mode)
  if (cmd !== 'launch' && mode !== 'Tall-EN') long(mode)
}
