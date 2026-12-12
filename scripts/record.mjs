import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { probe } from './trim.mjs'

/** No device is selected implicitly. Only this explicit subcommand can start capture. */
export function captureArgs({ device, seconds, fps = '30', width, height, out, cursor }) {
  const duration = Number(seconds),
    rate = Number(fps)
  if (!/^(?:\d+):(?:\d+|none)$/.test(device)) throw Error('Choose video:audio indices, e.g. 1:0 or 1:none')
  if (
    !out?.endsWith('.mp4') ||
    !(duration > 0 && Number.isFinite(duration) && Number.isInteger(rate) && rate > 0)
  )
    throw Error('Specify --out take.mp4, positive --seconds and integer --fps')
  if ((width || height) && ![width, height].every((d) => Number.isInteger(+d) && +d > 0 && +d % 2 === 0))
    throw Error('Set both even dimensions or omit both')
  return [
    '-n',
    '-hide_banner',
    '-thread_queue_size',
    '512',
    '-f',
    'avfoundation',
    '-capture_cursor',
    cursor ? '1' : '0',
    '-framerate',
    String(rate),
    ...(width ? ['-video_size', width + 'x' + height] : []),
    '-i',
    device,
    '-t',
    String(duration),
    '-vf',
    'pad=ceil(iw/2)*2:ceil(ih/2)*2',
    '-pix_fmt',
    'yuv420p',
    '-c:v',
    'h264_videotoolbox',
    '-b:v',
    '28M',
    '-fps_mode',
    'cfr',
    '-r',
    String(rate),
    '-c:a',
    'aac',
    '-ar',
    '48000',
    '-b:a',
    '256k',
    '-movflags',
    '+faststart',
    path.resolve(out),
  ]
}
export async function record(a) {
  const args = captureArgs(a)
  if (a['plan-only']) return console.log(JSON.stringify(['ffmpeg', ...args]))
  if (process.platform !== 'darwin')
    throw Error(
      'AVFoundation recording requires macOS. You can ingest a local recording via project on any platform.',
    )
  await mkdir(path.dirname(a.out), { recursive: true })
  const proc = spawn('ffmpeg', args, { stdio: 'inherit' })
  const [code] = await once(proc, 'close')
  if (code !== 0) throw Error('Capture stopped with code ' + code)
  console.log(JSON.stringify(probe(a.out)))
}
