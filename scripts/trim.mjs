import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { validate } from './recipes.mjs'
export function probe(file) {
  return JSON.parse(
    execFileSync('ffprobe', [
      '-v',
      'error',
      '-show_entries',
      'stream=codec_type,codec_name,pix_fmt,profile,width,height,nb_frames,r_frame_rate,duration,sample_rate,channels:format=duration',
      '-of',
      'json',
      resolve(file),
    ]),
  )
}
export function keepSegments(total, intervals, pad = 0.12) {
  const keep = []
  let t = 0
  for (const [a, b] of intervals) {
    if (!Number.isFinite(a + b) || b < a || a < t) throw Error('Invalid silence interval')
    const end = Math.min(total, a + (a < 0.001 ? 0 : pad)),
      next = Math.min(total, b - (total - b < 0.001 ? 0 : pad))
    if (next <= end) continue
    if (end - t >= 0.001) keep.push([t, end])
    t = next
  }
  if (total - t >= 0.001) keep.push([t, total])
  if (!keep.length) throw Error('No audible segments. Lower the threshold or disable trim.')
  return keep
}
const round = (x) => +x.toFixed(6)
export function analyze({
  file,
  in: inPoint = 0,
  out: outPoint,
  trim = false,
  threshold = -38,
  minPause = 0.44,
  pad = 0.12,
}) {
  const { format, streams } = probe(file)
  const video = streams.find((s) => s.codec_type === 'video')
  const hasAudio = streams.some((s) => s.codec_type === 'audio')
  if (!video) throw Error('A take requires video')
  if (trim && !hasAudio) throw Error('Silence detection requires an audio stream')
  const total = Number(video.duration ?? format.duration)
  if (!(total > 0 && threshold < 0 && minPause > 0 && pad >= 0)) throw Error('Invalid trim parameters')
  const intervals = []
  if (trim) {
    const marks = execFileSync(
      'ffmpeg',
      [
        '-hide_banner',
        '-v',
        'error',
        '-i',
        resolve(file),
        '-vn',
        '-map',
        '0:a:0',
        '-af',
        'silencedetect=noise=' +
          Number(threshold) +
          'dB:d=' +
          Number(minPause) +
          ',ametadata=mode=print:file=-',
        '-f',
        'null',
        '-',
      ],
      { maxBuffer: 64 * 1024 * 1024 },
    ).toString()
    let head
    for (const [, key, time] of marks.matchAll(/lavfi\.silence_(start|end)=([0-9.e+-]+)/g)) {
      if (key === 'start') head = Number(time)
      else if (head !== undefined) {
        intervals.push([head, Number(time)])
        head = undefined
      }
    }
    if (head !== undefined && head < total) intervals.push([head, total])
  }
  const stop = outPoint ?? total
  if (!(inPoint >= 0 && inPoint < stop && stop <= total + 1e-6)) throw Error('Invalid take in/out points')
  const keep = keepSegments(total, intervals, pad)
    .map(([a, b]) => [Math.max(a, inPoint), Math.min(b, stop)])
    .filter(([a, b]) => b - a >= 0.001)
  if (!keep.length) throw Error('Nothing retained in selected range')
  const layers = [],
    tracks = []
  let start = 0
  for (const [a, b] of keep) {
    const duration = round(b - a)
    layers.push({ id: 'footage', images: [file], sourceStart: round(a), start, duration })
    if (hasAudio)
      tracks.push({ file, role: 'voice', start, offset: round(a), duration, fadeIn: 0.004, fadeOut: 0.006 })
    start = round(start + duration)
  }
  const fps = Math.round(video.r_frame_rate.split('/').reduce((a, b) => a / b))
  return {
    original: total,
    ...(inPoint || outPoint !== undefined ? { selection: [inPoint, stop] } : {}),
    cut: round(total - start),
    intervals,
    recipe: validate({
      layers,
      ...(tracks.length ? { tracks } : {}),
      duration: start,
      width: video.width,
      height: video.height,
      fps: fps || 30,
    }),
  }
}
// Map subtitle boundaries through retained intervals. Completely cut cues disappear.
export function retime(at, layers) {
  let t = 0
  for (const l of layers) t += Math.min(l.duration, Math.max(0, at - l.sourceStart))
  return round(t)
}
