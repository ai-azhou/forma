import { Caption, type CaptionProps, glyphs } from './Type.js'
import { mix, ramp, smooth, sampleContinuous, sampleCoast, type Point } from './motion.js'

/** One keyframe: seconds, normalized x and y. */
export type PositionKey = readonly [number, number, number]

export function positionAt(
  t: number,
  keys: readonly PositionKey[] | undefined,
  fallback: Point = [0.5, 0.5],
  easing: 'smooth' | 'linear' | 'continuous' | 'coast' = 'smooth',
): Point {
  if (!keys?.length) return fallback
  if (easing === 'continuous' || easing === 'coast') {
    const at = easing === 'coast' ? sampleCoast : sampleContinuous
    return [
      at(
        t,
        keys.map(([s, x]) => [s, x]),
      ),
      at(
        t,
        keys.map(([s, , y]) => [s, y]),
      ),
    ]
  }
  for (let i = 1; i < keys.length; i++) {
    const [a, x, y] = keys[i - 1],
      [b, x1, y1] = keys[i]
    if (t <= b) {
      const k = (easing === 'linear' ? ramp : smooth)(t, a, b)
      return [mix(x, x1, k), mix(y, y1, k)]
    }
  }
  const [, x, y] = keys[keys.length - 1]
  return [x, y]
}

export interface TimedWord {
  text: string
  start: number
}
export type Page = { words: string[]; starts: number[]; width: number }

/** Approximate advance in ems, including inter-word padding. Keep supplied word groups intact. */
function wordWidth(text: string) {
  return glyphs(text).reduce((w, g) => w + (/^[\u0020-\u007f]$/.test(g) ? 0.64 : 1), 0.33)
}
export function pages(words: readonly TimedWord[], lineWidth = 16) {
  const blocks: Page[] = []
  for (const { text, start } of words) {
    const width = wordWidth(text)
    let page = blocks[blocks.length - 1]
    if (!page || width + page.width > lineWidth) {
      page = { words: [], starts: [], width: 0 }
      blocks.push(page)
    }
    page.words.push(text)
    page.starts.push(start)
    page.width += width
  }
  // Balance adjacent pages. Prefer pauses and punctuation to dangling one-word endings.
  for (let i = blocks.length - 1; i > 0; i--) {
    const a = blocks[i - 1],
      b = blocks[i]
    const text = a.words.concat(b.words),
      times = a.starts.concat(b.starts)
    const sum = a.width + b.width
    let left = 0,
      best = Infinity
    for (let j = 1; j < text.length; j++) {
      left += wordWidth(text[j - 1])
      if (left > lineWidth || sum - left > lineWidth) continue
      const gap = times[j] - times[j - 1]
      const punctuation = /[。！？、，；,.!?]$/.test(text[j - 1])
      const score = Math.abs(sum - 2 * left) - Math.min(gap, 1) * 2 - (punctuation ? 5 : 0)
      if (score < best) {
        best = score
        blocks[i - 1] = { width: left, starts: times.slice(0, j), words: text.slice(0, j) }
        blocks[i] = { width: sum - left, starts: times.slice(j), words: text.slice(j) }
      }
    }
  }
  return blocks
}

/** Consecutive subtitle cards follow the word timestamps on the same clock. */
export function WordCaptions({
  t,
  words,
  size = 65,
  maxWidth = 1450,
  ...rest
}: Omit<CaptionProps, 'starts' | 'words'> & { words: readonly TimedWord[]; maxWidth?: number }) {
  const blocks = pages(words, maxWidth / size - 0.8)
  let i = blocks.length - 1
  while (i > 0 && t < blocks[i].starts[0]) i--
  const b = blocks[i]
  if (!b) return null
  const start = b.starts[0]
  return (
    <Caption
      {...rest}
      t={t - start}
      words={b.words}
      starts={b.starts.map((s) => s - start)}
      size={Math.min(size, maxWidth / (b.width + 0.8))}
    />
  )
}
