// Decode the delivered streams. Verify all 408 positions, including both
// repetitions of every clip. The framework clips have no external dependency.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, openSync, readSync, closeSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dimensions, chapters, items, out, clipFor } from './pages.mjs'
if (process.env.FORMAT) assert(Object.hasOwn(dimensions, process.env.FORMAT))
const spec = JSON.parse(readFileSync(out + 'chapters.json'))
assert.deepEqual(spec, { fps: 50, duration: 408, frames: 20400, chapters })
assert.equal(chapters.length, 68)
assert.equal(new Set(items.map((e) => e.index)).size, 204)
assert.equal(new Set(items.map((e) => e.description)).size, 204)
const digest = (buf) => createHash('sha256').update(buf).digest('hex')
const references = items.slice(0, 189).map(clipFor)
assert.equal(new Set(references.map((f) => digest(readFileSync(f)))).size, 189)
function video(path, w, h, n, fps) {
  const info = JSON.parse(
    execFileSync('ffprobe', ['-v', 'error', '-count_packets', '-show_streams', '-of', 'json', path]),
  )
  assert.equal(info.streams.length, 1, path)
  const v = info.streams[0]
  for (const [key, expected] of Object.entries({
    codec_name: 'h264',
    width: w,
    height: h,
    profile: 'High',
    r_frame_rate: fps + '/1',
    avg_frame_rate: fps + '/1',
    pix_fmt: 'yuv420p',
    color_space: 'bt709',
    color_range: 'tv',
    color_primaries: 'bt709',
    color_transfer: 'bt709',
  }))
    assert.equal(v[key], expected, path + ' ' + key)
  assert.equal(Number(v.nb_frames), n)
  assert.equal(Number(v.nb_read_packets), n)
  assert.equal(Number(v.duration), n / fps)
  assert.equal(Number(v.start_time), 0)
  const fd = openSync(path, 'r')
  const header = Buffer.alloc(4 * 1024 * 1024)
  try {
    readSync(fd, header, 0, header.length, 0)
  } finally {
    closeSync(fd)
  }
  assert(
    header.indexOf('moov') > 0 && header.indexOf('moov') < header.indexOf('mdat'),
    path + ' needs faststart',
  )
}
const ff = (path, filter, limit) =>
  execFileSync(
    'ffmpeg',
    [
      '-nostdin',
      '-v',
      'error',
      '-xerror',
      '-filter_threads',
      '2',
      '-threads',
      '2',
      '-i',
      path,
      '-an',
      '-vf',
      filter + ',format=yuv420p,extractplanes=y',
      '-threads',
      '1',
      '-fps_mode',
      'passthrough',
      '-f',
      'rawvideo',
      '-',
    ],
    { maxBuffer: limit },
  )
const samples = [5, 38, 67, 107, 136, 217]
const select = 'select=' + samples.map((n) => 'eq(mod(n\\,300)\\,' + n + ')').join('+')
const filters = ':flags=area:in_color_matrix=bt709:out_color_matrix=bt709'
for (const [kind, { w, h, pw, ph, x, y, dx, dy }] of Object.entries(dimensions)) {
  if (process.env.FORMAT && process.env.FORMAT !== kind) continue
  const file = out + 'Catalog-' + kind + '.mp4'
  video(file, w, h, 20400, 50)
  console.log(kind, 'decoding 20,400 frames')
  const size = (w * h) / 4
  const data = ff(file, select + ',scale=' + w / 2 + ':' + h / 2 + filters, size * samples.length * 68 + 1)
  assert.equal(data.length, size * samples.length * 68)
  const signatures = new Set()
  let weakest = Infinity,
    checked = 0,
    maxMAE = 0,
    maxAreaMAE = 0
  for (const [i, item] of items.entries()) {
    const page = Math.floor(i / 3)
    const left = (x + dx * (i % 3)) / 2,
      top = (y + dy * (i % 3)) / 2
    const offset = page * samples.length * size + (top * w) / 2 + left
    const pixels = Buffer.alloc((pw / 2) * (ph / 2))
    let active = 0
    for (let r = 0; r < ph / 2; r++) {
      const pos = offset + (r * w) / 2
      const current = pos + 2 * size
      data.copy(pixels, (r * pw) / 2, current, current + pw / 2)
      assert(
        data
          .subarray(current, current + pw / 2)
          .equals(data.subarray(pos + 5 * size, pos + 5 * size + pw / 2)),
        'Cycle mismatch ' + item.id,
      )
      for (let c = 0; c < pw / 2; c++) {
        const j = pos + c
        let min = 255,
          max = 0
        for (let s = 0; s < 5; s++) {
          const v = data[j + s * size]
          if (v < min) min = v
          if (v > max) max = v
        }
        if (max - min >= 8) active++
      }
    }
    assert(active > 6, item.id + ' static thumbnail')
    weakest = Math.min(weakest, active)
    signatures.add(digest(pixels))
    if (existsSync(clipFor(item))) {
      const reference = ff(
        clipFor(item),
        'scale=' +
          pw +
          ':' +
          ph +
          ':flags=lanczos:in_color_matrix=bt709:out_color_matrix=bt709,format=yuv420p,setsar=1,setpts=PTS-STARTPTS,fps=50,select=eq(n\\,67),scale=' +
          pw / 2 +
          ':' +
          ph / 2 +
          filters,
        pixels.length + 1,
      )
      assert.equal(reference.length, pixels.length)
      let diff = 0
      for (let p = 0; p < pixels.length; p++) diff += Math.abs(pixels[p] - reference[p])
      const mae = diff / pixels.length
      // Test the layout against the source at a second spatial scale.
      // Dense halftone screens can retain the right pattern but differ
      // substantially at their individual edges after H.264 encoding.
      let area = 0
      const stride = pw / 2
      for (let r = 0; r < ph / 2; r += 2)
        for (let c = 0; c < stride; c += 2) {
          const k = r * stride + c
          let sum = pixels[k] - reference[k] + pixels[k + 1] - reference[k + 1]
          if (r + 1 < ph / 2)
            sum +=
              pixels[k + stride] - reference[k + stride] + pixels[k + stride + 1] - reference[k + stride + 1]
          area += Math.abs(sum)
        }
      const areaMAE = area / pixels.length
      assert(mae < 8 && areaMAE < 5, item.id + ' image mismatch MAE ' + mae + ' / ' + areaMAE)
      maxAreaMAE = Math.max(maxAreaMAE, areaMAE)
      maxMAE = Math.max(maxMAE, mae)
      checked++
    }
  }
  assert.equal(signatures.size, 204)
  console.log({ kind, unique: signatures.size, weakest, verifiedPreviews: checked, maxMAE, maxAreaMAE })
}
