import { execFileSync } from 'node:child_process'
import { mkdir, rm, readdir } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import path from 'node:path'
import { probe } from './trim.mjs'

// Divide the input into short windows in output-frame units. Every browser tab
// reads immutable files for one batch. Retire a window only after all grabs end.
export function videoWindows(session, file, scratch, { from, to }, fps, master) {
  const key = randomUUID()
  const { streams, format } = probe(file)
  const stream = streams.find((s) => s.codec_type === 'video')
  if (!stream) throw Error('Expected a video stream in ' + file)
  const alpha = /^(yuva|rgba|argb|bgra|gbrap|ya[0-9])/.test(stream.pix_fmt)
  const png = master || alpha
  const sourceDuration = Number(stream.duration ?? format.duration)
  const cap = Number.isFinite(sourceDuration) ? Math.min(to + 1 / fps, sourceDuration) : to + 1 / fps
  if (!(cap > from)) throw Error('No frames in ' + file + ' at ' + from)
  const count = Math.max(1, Math.ceil((cap - from) * fps - 1e-6))
  // At most ~512 MiB of uncompressed RGBA per active window, even at UHD.
  const size = Math.min(96, Math.max(1, Math.floor(2 ** 27 / (stream.width * stream.height))))
  const active = new Map()
  const required = new Set()
  const index = (t) => Math.max(0, Math.min(count - 1, Math.floor((t - from) * fps + 1e-6)))
  const block = (i) => Math.floor(i / size) * size
  const folder = (i) => path.join(scratch, key, String(i))
  session.addFile(key + '/input', path.resolve(file))
  async function load(i) {
    const dir = folder(i)
    await mkdir(dir, { recursive: true })
    const length = Math.min(size, count - i)
    // A seek to a non-native rate can otherwise start after a needed frame.
    // Decode a short pre-roll on a target-frame boundary. start_time=0 fixes
    // the sampling phase even when the source runs slower than the edit.
    // Reset timestamps after trim or the image muxer repeats the first frame.
    const pre = Math.min(i, Math.ceil(fps * 0.25))
    const first = i - pre
    execFileSync('ffmpeg', [
      '-loglevel',
      'error',
      '-threads',
      '4',
      '-filter_threads',
      '4',
      '-ss',
      String(from + first / fps),
      '-i',
      path.resolve(file),
      '-map',
      '0:v:0',
      '-threads',
      '4',
      '-an',
      '-vf',
      'fps=' + fps + ':start_time=0,trim=start_frame=' + pre + ',setpts=PTS-STARTPTS',
      '-fps_mode',
      'passthrough',
      '-frames:v',
      String(length),
      ...(png ? ['-compression_level', '1', '-pix_fmt', alpha ? 'rgba' : 'rgb24'] : ['-q:v', '2']),
      path.join(dir, png ? '%08d.png' : '%08d.jpg'),
    ])
    let frames = (await readdir(dir)).sort()
    // At the last fractional frame hold the preceding sample, as in a full decode.
    if (!frames.length && pre > 0) {
      execFileSync('ffmpeg', [
        '-loglevel',
        'error',
        '-threads',
        '4',
        '-filter_threads',
        '4',
        '-ss',
        String(from + first / fps),
        '-i',
        path.resolve(file),
        '-map',
        '0:v:0',
        '-threads',
        '4',
        '-an',
        '-vf',
        'fps=' + fps + ':start_time=0',
        '-frames:v',
        String(pre),
        ...(png ? ['-compression_level', '1'] : ['-q:v', '2']),
        path.join(dir, png ? '%08d.png' : '%08d.jpg'),
      ])
      frames = (await readdir(dir)).sort().slice(-1)
    }
    if (!frames.length) throw Error('No frames in ' + file + ' at ' + (from + i / fps))
    active.set(
      i,
      frames.map((name) => session.addFile(key + '/' + i + '/' + name, path.join(dir, name))),
    )
  }
  return {
    request(t) {
      required.add(block(index(t)))
    },
    async retire() {
      for (const i of active.keys())
        if (!required.has(i)) {
          active.delete(i)
          await rm(folder(i), { recursive: true, force: true })
        }
    },
    async prepare() {
      for (const i of required) if (!active.has(i)) await load(i)
      required.clear()
    },
    get(t) {
      const i = index(t),
        start = block(i)
      const frames = active.get(start)
      if (!frames) throw Error('Missing frame window for ' + file + ' at ' + t)
      return frames[Math.min(i - start, frames.length - 1)]
    },
  }
}
