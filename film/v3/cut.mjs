import { writeFileSync } from 'node:fs'
import { styles } from '../../lib/index.js'
import { validate } from '../../scripts/recipes.mjs'

const layers = []
const amber = '#ff7435',
  gold = '#ffd2a5',
  white = '#f5f5f2',
  blue = '#9ac6ff'
const shot = (id, a, b, o = {}) => layers.push({ id, start: a, duration: +(b - a).toFixed(4), ...o })
const line = (a, b, text, o = {}) => shot('x:headline', a, b, { text, color: amber, ink: white, ...o })
const meta = (a, b, text, x, y, o = {}) =>
  shot('label', a, b, { text, size: 27, x, y, fadeIn: 0.17, fadeOut: 0.12, ink: white, ...o })
const dust = (a, b) =>
  shot('luma-dust', a, b, { intensity: 1.36, opacity: 0.51, fadeIn: 0.36, fadeOut: 0.23, color: gold })
const roll = (a, b, name, id) => {
  meta(a, b, name, 0.148, 0.888)
  meta(a, b, id, 0.884, 0.888, { ink: gold })
}
const design = styles.nocturne
// I. One sentence, a dozen edits.
shot('photon', 0, 3.8, {
  y: 0.76,
  scale: 0.57,
  speed: 0.56,
  fadeIn: 0.91,
  fadeOut: 0.39,
  color: amber,
  zoom: [
    [0, 0.11],
    [1.7, 0.58],
    [3.18, 0.62],
    [3.8, 1.93],
  ],
})
dust(0, 3.54)
line(0.32, 3.53, '光，为什么会转弯？', {
  y: 0.408,
  size: 141,
  weight: 515,
  detail: 'TAKE  01     /     00.00',
  values: [6, 7],
  zoom: [
    [0, 0.94],
    [3.21, 1.06],
  ],
  fadeOut: 0.24,
})
shot('x:session', 3.43, 7.61, {
  color: amber,
  opacity: 0.46,
  camera: {
    pitch: [
      [0, 55],
      [2.82, 23],
      [4.18, 0],
    ],
    yaw: [
      [0, -17],
      [3.6, 10],
    ],
    roll: [
      [0, -13],
      [3.5, 4],
    ],
    zoom: [
      [0, 2.78],
      [1.6, 1.41],
      [3.04, 1],
      [4.15, 0.48],
    ],
    pan: [
      [0, 0.64, 0.3],
      [2, 0.34, 0.57],
      [3.5, 0.5, 0.5],
    ],
    shake: 0.58,
  },
  fadeOut: 0.31,
})
for (const [i, v] of ['对字幕。', '补图解。', '改竖版。'].entries())
  line(3.5 + i, 4.5 + i, v, { size: 205, weight: 740, values: [0], speed: 2.62 })
line(6.5, 7.74, '再剪一遍？', { size: 223, speed: 2.46, fadeOut: 0.15 })
shot('iris-drive', 7.69, 8.15, {
  offset: 1.08,
  speed: 2.6,
  zoom: [
    [0, 3.9],
    [0.46, 0.5],
  ],
  fadeIn: 0.11,
})
// II. Monument and direction.
shot('monument', 8, 12.08, {
  x: 0.305,
  offset: 0.83,
  zoom: [
    [0, 2.6],
    [0.74, 1.08],
    [3.76, 0.98],
    [4.08, 1.15],
  ],
  turn: [
    [0, -0.072],
    [1, 0.0],
  ],
  fadeOut: 0.22,
})
shot('x:sigil', 8.66, 11.98, {
  x: 0.713,
  y: 0.466,
  scale: 0.76,
  ink: '#0b0a0c',
  color: '#0b0a0c',
  items: ['M O T I O N    S Y S T E M'],
  fadeOut: 0.19,
})
shot('streak', 8, 9.35, { color: gold, speed: 1.45, fadeOut: 0.48, opacity: 0.68 })
shot('veil', 11.95, 15.24, { opacity: 0.33, color: '#3859a0', fadeIn: 0.15, fadeOut: 0.22 })
dust(12, 15.23)
meta(12.03, 14.97, 'DIRECT   /   AGENT', 0.5, 0.321, { ink: gold })
shot('assistant', 12, 15.05, {
  text: '标出折射角，做三种风格，横竖版都要。',
  color: '#ffc27e',
  speed: 0.93,
  zoom: [
    [0, 1.35],
    [2.66, 1.86],
    [3.05, 3.74],
  ],
  fadeOut: 0.17,
})
shot('wafer', 15, 16.22, {
  color: '#ffc581',
  zoom: [
    [0, 0.88],
    [0.64, 1.31],
    [1.22, 3.71],
  ],
  turn: [
    [0, -0.28],
    [1.22, 0.41],
  ],
  fadeOut: 0.19,
})
shot('terminal', 16, 18.12, { color: '#967950', opacity: 0.13 })
shot('branch', 16, 18.05, {
  items: ['切分口播', '标出折射角', '套用风格', '多版输出'],
  color: amber,
  scale: 1.18,
  speed: 1.26,
  fadeOut: 0.12,
})
shot('jumpcut', 18, 20.13, { color: amber, y: 0.57, scale: 1.18, fadeOut: 0.18 })
line(18, 20, '剪掉停顿', { size: 77, y: 0.216, detail: '01   /   ROUGH CUT', speed: 1.71, fadeOut: 0.14 })
// III. Turn a line of narration into a diagram.
shot('x:prism', 19.9, 24.8, {
  fadeIn: 0.27,
  zoom: [
    [0, 2.55],
    [1.66, 1.03],
    [3.69, 1.07],
    [4.9, 1.91],
  ],
  turn: [
    [0, -0.15],
    [1.9, 0],
    [4.9, 0.065],
  ],
  offset: 0.02,
  speed: 0.79,
  fadeOut: 0.22,
})
dust(20, 24.77)
roll(20.43, 24.48, '02   /   OPTICS', '光的折射')
shot('streak', 20.02, 21.6, { color: gold, opacity: 0.34, fadeOut: 0.29, offset: 0.21 })
shot('x:ray', 24.56, 28.23, {
  x: 0.644,
  scale: 0.91,
  amount: 1.5,
  values: [45],
  color: amber,
  fadeIn: 0.24,
  fadeOut: 0.2,
})
line(24.68, 28.13, '光速变慢，', {
  detail: 'AIR     →     GLASS',
  x: 0.22,
  y: 0.403,
  size: 117,
  weight: 520,
  fadeOut: 0.22,
})
line(24.98, 28.13, '方向改变。', { x: 0.22, y: 0.566, size: 117, weight: 520, values: [0, 1], fadeOut: 0.22 })
meta(25.52, 28.12, 'n₁ sin θ₁  =  n₂ sin θ₂', 0.222, 0.714, { size: 37, ink: gold })
shot('planes', 28, 30.77, {
  items: ['01   光场', '02   图解', '03   文字'],
  layers: [
    { id: 'photon', slot: 0, color: amber },
    { id: 'x:ray', slot: 1, scale: 0.86, color: blue },
    { id: 'x:headline', slot: 2, text: '折射', detail: 'REFRACTION', size: 276, color: amber },
  ],
  scale: 1.17,
  light: {
    power: 0.91,
    path: [
      [0, -0.23, 0.42],
      [1.84, 0.71, 0.29],
      [2.74, 1, 0.58],
    ],
    height: 610,
    ambient: 0.68,
    gloss: 0.29,
  },
  fadeOut: 0.23,
})
meta(28.04, 30.67, '03   /   镜头  ·  布光  ·  合成', 0.5, 0.9)
shot('gobo', 30.51, 32.23, { color: '#ad886d', fadeIn: 0.22, fadeOut: 0.23, intensity: 0.71 })
line(30.56, 32.12, '换一种讲法。', {
  detail: 'SAME   SCRIPT',
  size: 158,
  values: [0, 1],
  fadeOut: 0.1,
  speed: 1.67,
})
for (const [i, design] of Object.values(styles).entries()) {
  const a = 32 + 2 * i
  shot('x:edition', a, a + 2, {
    design,
    detail: ['NOCTURNE', 'FOLIO', 'RELAY'][i],
    camera: {
      zoom: [
        [0, 1.0],
        [2, 1.038],
      ],
    },
    speed: 1.25,
  })
}
// IV. Applied to every kind of story.
shot('retrieval', 38, 39.14, { color: amber, speed: 1.8, scale: 1.19, offset: 0.25, fadeOut: 0.12 })
shot('patch', 39, 40.06, {
  offset: 0.23,
  speed: 1.94,
  camera: {
    yaw: [
      [0, -14],
      [1, 9],
    ],
    pitch: 11,
    zoom: 1.15,
  },
  color: '#93e5b1',
  fadeOut: 0.08,
})
shot('locator', 40, 41.13, { scale: 1.22, color: amber, fadeOut: 0.13 })
shot('flywall', 41, 42.42, {
  speed: 1.78,
  zoom: [
    [0, 0.94],
    [1.42, 2.3],
  ],
  fadeOut: 0.22,
})
shot('silk', 42, 46.1, { color: '#76624e', intensity: 0.41, fadeIn: 0.22, fadeOut: 0.24 })
shot('workstation', 42, 46, {
  x: 0.364,
  y: 0.45,
  box: [1380, 775],
  text: '16  /  9',
  color: amber,
  pointer: [
    [0, 0.14, 0.47],
    [1.6, 0.61, 0.53],
    [4, 0.46, 0.51],
  ],
  layers: [{ id: 'x:edition', design: styles.nocturne }],
  zoom: [
    [0, 0.65],
    [0.89, 0.93],
    [4, 1.0],
  ],
  fadeOut: 0.18,
})
shot('handset', 42.46, 46, {
  x: 0.785,
  y: 0.446,
  scale: 0.98,
  layers: [{ id: 'x:edition', design: styles.nocturne }],
  pointer: [
    [0, 0.21, 0.49],
    [1.57, 0.67, 0.36],
    [3.54, 0.43, 0.58],
  ],
  fadeOut: 0.18,
})
line(42.58, 46, '一份分镜，横竖同步。', { size: 69, y: 0.902, speed: 1.41, fadeOut: 0.18 })
shot('x:wall', 46, 48.14, { fadeOut: 0.12 })
line(46.02, 48.06, '180', { size: 453, weight: 585, y: 0.444, speed: 1.96, fadeOut: 0.12 })
meta(46.22, 48, '个可编排组件', 0.5, 0.763, { size: 56, weight: 550 })
// V. Leave the resolution to the image and the last four notes.
shot('meridian', 48, 50.07, {
  color: gold,
  offset: 0.34,
  zoom: [
    [0, 2.01],
    [1.8, 1.1],
  ],
  y: 0.645,
  fadeOut: 0.08,
})
line(48.09, 50, '你来讲。', { y: 0.245, intensity: 1, size: 143, weight: 510, fadeOut: 0.18 })
shot('caldera', 50, 52.4, {
  color: '#ff9244',
  offset: 1.06,
  zoom: [
    [0, 1.46],
    [2.4, 1],
  ],
  fadeOut: 0.43,
})
line(50, 52.26, '让画面跟上。', {
  ink: '#fff8eb',
  size: 126,
  intensity: 1,
  y: 0.775,
  weight: 630,
  fadeOut: 0.24,
})
shot('streak', 51.74, 53.41, { offset: 0.42, color: amber, opacity: 0.48, fadeIn: 0.18, fadeOut: 0.61 })
shot('x:sigil', 52.04, 56, {
  y: 0.461,
  ink: white,
  color: amber,
  items: ['A G E N T    /    M O T I O N    S Y S T E M'],
  zoom: [
    [0, 0.86],
    [1.24, 0.94],
    [3.96, 0.99],
  ],
  fadeOut: 0.62,
})
const doc = validate({
  $schema: '../../agent/recipe.schema.json',
  duration: 56,
  width: 2560,
  height: 1080,
  fps: 60,
  background: '#040508',
  tracks: [
    { file: 'film/v3/Score.wav', role: 'score', gain: 1.04 },
    { file: 'film/v3/Foley.wav', role: 'fx', gain: 0.93 },
  ],
  layers,
})
writeFileSync('examples/v3/Launch.json', JSON.stringify(doc, null, 2) + '\n')
