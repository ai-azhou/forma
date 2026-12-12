import { execFileSync } from 'node:child_process'
import path from 'node:path'
export function signal(file, start, duration, n = 368) {
  const bytes = execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-ss',
      String(start),
      '-i',
      path.resolve(file),
      '-t',
      String(duration),
      '-vn',
      '-ar',
      '8000',
      '-ac',
      '1',
      '-f',
      's16le',
      'pipe:1',
    ],
    { maxBuffer: Math.ceil(duration * 16200 + 80000) },
  )
  if (!bytes.length) throw Error('Audio is empty ' + file)
  const count = 8000 * duration
  const a = Array.from({ length: n }, (_, i) => {
    const left = Math.floor((i * count) / n),
      right = Math.min(bytes.length / 2, Math.floor(((i + 1) * count) / n))
    let sum = 0
    for (let s = left; s < right; s++) sum += (bytes.readInt16LE(s * 2) / 32768) ** 2
    return Math.sqrt(sum / Math.max(1, right - left))
  })
  const peak = Math.max(1e-6, ...a)
  return a.map((x) => +Math.pow(x / peak, 0.71).toFixed(4))
}
export function mixdown(tracks, duration, out) {
  const samples = (seconds) => Math.round(seconds * 48000)
  const args = ['-v', 'error', '-y'],
    filters = [],
    bus = [],
    voices = [],
    beds = []
  tracks.forEach(
    (
      {
        file,
        role,
        start = 0,
        offset = 0,
        duration: len = duration - start,
        gain = 1,
        pan = 0,
        fadeIn = 0,
        fadeOut = 0,
        duck,
      },
      i,
    ) => {
      args.push('-ss', String(offset), '-t', String(len), '-i', path.resolve(file))
      const chain = [
        'aresample=48000',
        'aformat=sample_fmts=fltp:channel_layouts=stereo',
        'asetpts=N/SR/TB',
        'apad=whole_len=' + samples(len),
        'atrim=end_sample=' + samples(len),
      ]
      if (fadeIn) chain.push('afade=t=in:d=' + Math.min(fadeIn, len))
      if (fadeOut) chain.push('afade=t=out:st=' + Math.max(0, len - fadeOut) + ':d=' + Math.min(len, fadeOut))
      if (pan) chain.push('pan=stereo|c0=' + Math.min(1, 1 - pan) + '*c0|c1=' + Math.min(1, 1 + pan) + '*c1')
      chain.push(
        'volume=' + gain,
        'adelay=' + samples(start) + 'S:all=1',
        // Some FFmpeg builds emit initial adelay silence with unset PTS.
        // Re-clock every sample before padding and trimming the master bus.
        'asetpts=N/SR/TB',
        'apad=whole_len=' + samples(duration),
        'atrim=end_sample=' + samples(duration),
      )
      filters.push('[' + i + ':a:0]' + chain.join(',') + '[s' + i + ']')
      ;(role === 'voice' ? voices : duck ? beds : bus).push('[s' + i + ']')
    },
  )
  const mix = (a, out) =>
    filters.push(a.join('') + 'amix=inputs=' + a.length + ':normalize=0:duration=longest[' + out + ']')
  if (voices.length && beds.length) {
    mix(voices, 'vox')
    mix(beds, 'bed')
    filters.push(
      '[vox]asplit=2[side][dry]',
      '[bed][side]sidechaincompress=threshold=0.026:ratio=7:attack=12:release=310:makeup=1[ducked]',
    )
    bus.push('[dry]', '[ducked]')
  } else bus.push(...voices, ...beds)
  mix(bus, 'master')
  filters.push('[master]alimiter=limit=0.94:level=0:latency=1[final]')
  execFileSync('ffmpeg', [
    ...args,
    '-filter_complex',
    filters.join(';'),
    '-map',
    '[final]',
    '-t',
    String(duration),
    '-ar',
    '48000',
    '-c:a',
    'pcm_s24le',
    out,
  ])
}
