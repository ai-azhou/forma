import { parseCaption } from '../lib/index.js'
import { validate } from './recipes.mjs'

export function captions(
  source,
  { id = 'karaoke', width = 1920, height = 1080, fps = 60, color = '#e7ff46' } = {},
) {
  if (!['karaoke', 'caption'].includes(id)) throw Error('Choose karaoke or caption for SRT')
  width = Number(width)
  height = Number(height)
  fps = Number(fps)
  const blocks = source
    .trim()
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
  const layers = []
  const stamp = (s) => {
    const parts = s.trim().match(/^(\d+):([0-5]\d):([0-5]\d)[.,](\d{3})$/)
    if (!parts) throw Error('Invalid SRT time ' + s)
    return Number(parts[1]) * 3600 + Number(parts[2]) * 60 + Number(parts[3]) + Number(parts[4]) / 1000
  }
  for (const [i, b] of blocks.entries()) {
    const lines = b.trim().split('\n')
    if (/^\d+$/.test(lines[0])) lines.shift()
    const times = lines.shift().split(/\s*-->\s*/)
    if (times.length !== 2) throw Error('Expected SRT time range at cue ' + (i + 1))
    const [start, end] = times.map(stamp),
      duration = +(end - start).toFixed(6)
    if (duration <= 0) throw Error('Nonpositive cue ' + (i + 1))
    if (start < (layers.at(-1)?.start ?? 0)) throw Error('Sort SRT cues by time')
    const text = lines
      .join(' ')
      .replace(/<[^>]+>/g, '')
      .replace(/\{\\[^}]*\}/g, '')
      .replace(/\s+/g, ' ')
      .trim()
    if (!text) continue
    const words = parseCaption(text),
      weights = words.map((w) => Array.from(w).length)
    const total = weights.reduce((a, b) => a + b, 0)
    let pos = 0
    const starts = weights.map((n) => {
      const s = (pos / total) * duration
      pos += n
      return +s.toFixed(6)
    })
    layers.push({
      id,
      text,
      color,
      start,
      duration,
      starts,
      y: height > width ? 0.725 : 0.815,
      fadeOut: Math.min(0.115, duration * 0.11),
    })
  }
  if (!layers.length) throw Error('No caption text')
  return validate({
    alpha: true,
    width,
    height,
    fps,
    duration: +Math.max(...layers.map((l) => l.start + l.duration)).toFixed(6),
    layers,
  })
}

export function toSrt(layers) {
  const two = (x) => String(x).padStart(2, '0')
  const time = (t) => {
    const ms = Math.round(t * 1000)
    return (
      [Math.floor(ms / 3600000), Math.floor(ms / 60000) % 60, Math.floor(ms / 1000) % 60].map(two).join(':') +
      ',' +
      String(ms % 1000).padStart(3, '0')
    )
  }
  return (
    layers
      .map(({ text, start, duration }, i) =>
        [String(i + 1), time(start) + ' --> ' + time(start + duration), text].join('\n'),
      )
      .join('\n\n') + '\n'
  )
}

// Caption words remain grouped as supplied. SRT, when present, is the text
// authority and the source of line breaks. Never silently select the wrong cue.
const squeeze = (s) => s.replace(/\s+/gu, '')
const joinWords = (words) =>
  words.reduce(
    (s, { text }) =>
      s +
      (/[\p{Script=Latin}\d][,.!?;:]?$/u.test(s) && /^[\p{Script=Latin}\d]/u.test(text) ? ' ' : '') +
      text,
    '',
  )
const six = (n) => +n.toFixed(6)

export function wordCues(words, cues = []) {
  if (!Array.isArray(words) || !words.length) throw Error('wordTimings requires non-empty JSON array')
  const clean = words.map((w, i) => {
    if (
      typeof w?.text !== 'string' ||
      !w.text.trim() ||
      !Number.isFinite(w.start) ||
      !Number.isFinite(w.end) ||
      w.start < 0 ||
      w.end <= w.start ||
      (i && w.start < words[i - 1].end - 1e-6)
    )
      throw Error('Invalid or overlapping wordTimings at ' + i)
    return { ...w, text: w.text.trim() }
  })
  if (cues.length) {
    let i = 0
    const lines = cues.map((cue, index) => {
      const end = cue.start + cue.duration
      const tokens = []
      while (i < clean.length && clean[i].start < end - 1e-6) {
        const w = clean[i++]
        if (w.start < cue.start - 1e-6 || w.end > end + 1e-6)
          throw Error('Word outside SRT cue ' + (index + 1))
        tokens.push(w)
      }
      if (squeeze(joinWords(tokens)) !== squeeze(cue.text))
        throw Error('wordTimings text differs from SRT cue ' + (index + 1))
      return { ...cue, tokens }
    })
    if (i !== clean.length) throw Error('wordTimings extend beyond SRT')
    return lines
  }
  const lines = []
  let block
  for (const w of clean) {
    if (
      !block ||
      w.start - block.tokens.at(-1).end >= 0.54 ||
      Array.from(block.text + w.text).reduce((sum, ch) => sum + (/[\u0020-\u007f]/.test(ch) ? 0.45 : 1), 0) >
        16 ||
      /[。！？!?]$/.test(block.text)
    ) {
      block = { tokens: [], text: '', start: w.start }
      lines.push(block)
    }
    block.tokens.push(w)
    block.text = joinWords(block.tokens)
    block.duration = six(w.end - block.start)
  }
  return lines
}

export function editCue(cue, map) {
  const start = map(cue.start),
    duration = six(map(cue.start + cue.duration) - start)
  if (duration <= 0) return
  if (!cue.tokens)
    return {
      start,
      duration,
      text: cue.text,
      starts: cue.starts.map((x) => six((x * duration) / cue.duration)),
    }
  const terms = cue.tokens
    .map((w) => ({ text: w.text, start: six(map(w.start) - start), end: six(map(w.end) - start) }))
    .filter((w) => w.end > w.start)
  if (!terms.length) return
  return {
    start,
    duration,
    text: terms.length === cue.tokens.length ? cue.text : joinWords(terms),
    items: terms.map((w) => w.text),
    starts: terms.map((w) => w.start),
    ends: terms.map((w) => w.end),
  }
}

export function captionLayer(cue, options) {
  if (!cue.items || options.id === 'karaoke') return { ...options, ...cue }
  const { items, starts, ends, ...rest } = cue
  // Classic captions use spaces as separators and otherwise page by glyph.
  const text = items.join(' ')
  const glyphCount = parseCaption(text).length
  if (items.length === 1 && glyphCount > 1)
    return {
      ...options,
      ...rest,
      text,
      starts: Array.from({ length: glyphCount }, (_, i) =>
        six(starts[0] + ((ends[0] - starts[0]) * i) / glyphCount),
      ),
    }
  if (glyphCount !== items.length) throw Error('Use karaoke for word groups containing spaces')
  return { ...options, ...rest, text, starts }
}
