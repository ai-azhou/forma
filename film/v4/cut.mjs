import { writeFileSync } from 'node:fs'
import { validate } from '../../scripts/recipes.mjs'
const layers = []
const add = (id, start, end, opt = {}) =>
  layers.push({ id, start, duration: +(end - start).toFixed(5), ...opt })
const rig = (id, start, end, rig, o = {}) => add(id, start, end, { rig, ...o })
const pale = '#f3f4f7',
  lilac = '#a79ffd',
  vivid = '#635bff',
  silver = '#bac4de'
const text = (start, end, text, x, y, size, opt = {}) =>
  add('label', start, end, { text, x, y, size, ink: pale, ...opt })
const glint = (start, end, color = silver, opacity = 0.38) =>
  add('streak', start, end, { opacity, color, fadeIn: 0.15, fadeOut: 0.28, offset: 0.34, speed: 1.6 })
// REC. The light travels across the same machined surfaces as the camera.
rig(
  'studio-key',
  0,
  2.55,
  {
    dolly: [
      [0, 1.07],
      [0.87, 1.48],
      [2.31, 3.44],
      [2.55, 3.2],
    ],
    aimX: [
      [0, -0.57],
      [1.13, -0.21],
      [2.33, 0],
    ],
    aimY: [
      [0, 0.079],
      [2.35, 0],
    ],
    azimuth: [
      [0, -58],
      [1.4, -19],
      [2.55, 3],
    ],
    elevation: [
      [0, -4],
      [0.75, -19],
      [2.47, -32],
    ],
    bank: [
      [0, 48],
      [2.55, 17],
    ],
    drive: [
      [0, 0],
      [2.219, 0],
      [2.34, 1],
      [2.43, 0.84],
      [2.55, 1],
    ],
    sweep: [
      [0, -1.1],
      [1.5, 1.51],
      [2.55, 1.9],
    ],
    focus: [
      [0, -0.16],
      [1.3, -0.27],
      [2.24, -0.224],
      [2.52, -0.108],
    ],
    iris: [
      [0, 2.24],
      [2, 0.94],
    ],
    power: [
      [0, 0.08],
      [1, 0.78],
      [2.32, 0.96],
      [2.55, 0.17],
    ],
    bloom: 0.25,
  },
  { fadeIn: 0.4, fadeOut: 0.086, color: '#f52e16' },
)
rig(
  'lens-stack',
  2.49,
  4.68,
  {
    dolly: [
      [0, 1.65],
      [1.08, 2.21],
      [2.19, 3.14],
    ],
    azimuth: [
      [0, 52],
      [2.19, -27],
    ],
    elevation: [
      [0, 12],
      [2.19, 22],
    ],
    bank: [
      [0, 43],
      [2.19, -18],
    ],
    aimY: [
      [0, 0.65],
      [0.96, 0.33],
      [2.19, 0],
    ],
    aimZ: 0.45,
    focus: -0.24,
    iris: 1.48,
    split: 0,
    drive: [
      [0, 0.87],
      [1, 0.13],
      [1.42, 0.72],
    ],
    power: 0.74,
    sweep: [
      [0, 2.2],
      [2.19, 5.3],
    ],
  },
  { fadeIn: 0.128 },
)
rig(
  'lens-stack',
  4.68,
  6.23,
  {
    azimuth: [
      [0, -63],
      [1.55, -79],
    ],
    elevation: 13,
    bank: -19,
    split: [
      [0, 0.03],
      [0.59, 1.65],
      [1.18, 1.73],
      [1.55, 0.16],
    ],
    focus: -0.36,
    iris: 0.83,
    drive: 0.28,
    dolly: [
      [0, 3.36],
      [0.72, 5.84],
      [1.55, 4.44],
    ],
    sweep: [
      [0, 1.11],
      [1.55, 2.67],
    ],
  },
  { color: '#7664ff' },
)
rig(
  'lens-stack',
  6.23,
  7.18,
  {
    azimuth: [
      [0, 6],
      [0.93, -2],
    ],
    elevation: 0,
    bank: [
      [0, -16],
      [0.93, 27],
    ],
    dolly: [
      [0, 3.58],
      [0.47, 2.04],
      [0.94, 0.72],
    ],
    focus: -0.578,
    iris: 0.16,
    drive: [
      [0, 0.95],
      [0.29, 0.16],
      [0.86, 1],
    ],
    split: 0,
    sweep: 3.94,
    power: 0.66,
  },
  { fadeOut: 0.28 },
)
add('filament', 6.94, 8.62, {
  color: '#928fff',
  fadeIn: 0.21,
  fadeOut: 0.33,
  rig: {
    dolly: [
      [0, 2.26],
      [1.14, 4.57],
      [1.68, 3.82],
    ],
    split: [
      [0, 0],
      [1.07, 0.03],
      [1.68, 0.88],
    ],
    spin: 23,
    drive: [
      [0, 0.01],
      [0.7, 0],
      [1.68, 0.98],
    ],
    power: 1.72,
  },
})
rig(
  'alloy-mark',
  8.38,
  11.71,
  {
    split: [
      [0, 0.68],
      [1.56, 0],
    ],
    azimuth: [
      [0, -58],
      [1.73, 4],
      [3.33, 10],
    ],
    elevation: [
      [0, 24],
      [2.91, -6],
    ],
    bank: [
      [0, 9],
      [1.7, 0],
    ],
    dolly: [
      [0, 1.84],
      [1.38, 4.24],
      [3.33, 4.58],
    ],
    sweep: [
      [0, -1.47],
      [2, 0.614],
      [3.33, 1.15],
    ],
    focus: -0.18,
    iris: 0.84,
    power: 0.74,
  },
  { color: vivid, fadeIn: 0.27, fadeOut: 0.22 },
)
glint(8.52, 10.1, silver, 0.23)
add('drape', 11.47, 15.71, {
  fadeIn: 0.37,
  fadeOut: 0.21,
  color: '#9070ff',
  rig: {
    power: 0.81,
    sweep: [
      [0, -5],
      [4, 2.4],
    ],
    grain: 0.058,
  },
})
add('x:direction', 11.96, 15.43, { text: '环绕拍摄，三种质感，横竖版都要。' })
add('keys', 15, 16.05, {
  items: ['⌘', '↵'],
  scale: 1.28,
  color: '#8372ff',
  speed: 1.72,
  fadeIn: 0.19,
  fadeOut: 0.16,
  zoom: [
    [0, 0.7],
    [0.78, 1.56],
    [1.05, 2.3],
  ],
})
// Live monitor uses the same object, timing, orbit and lights as the witness camera.
const orbit = {
  azimuth: [
    [0, -127],
    [4, 71],
  ],
  elevation: [
    [0, 12],
    [2.67, 6.8],
    [4, 14],
  ],
  sweep: [
    [0, 0.25],
    [4, 2.71],
  ],
  spin: 33,
  dolly: 3.92,
  fov: [
    [0, 39],
    [4, 30],
  ],
  paper: 0,
  power: 0.67,
  iris: 0.36,
}
rig('arc-glass', 16, 20, orbit, { view: 'set', fadeIn: 0.18 })
rig('x:finder', 16, 20, orbit, { color: '#6485ff' })
rig(
  'arc-glass',
  20,
  22.42,
  {
    azimuth: [
      [0, 71],
      [2.42, 194],
    ],
    elevation: [
      [0, 14],
      [2.42, -21],
    ],
    sweep: [
      [0, 2.71],
      [2.42, 5.6],
    ],
    spin: 33,
    dolly: [
      [0, 3.92],
      [1, 4.11],
      [2.42, 2.14],
    ],
    fov: [
      [0, 30],
      [2.42, 16],
    ],
    paper: 0,
    power: 0.67,
    iris: [
      [0, 0.36],
      [2.42, 2.63],
    ],
    focus: [
      [0, 0],
      [2.42, -0.37],
    ],
  },
  { offset: 4 },
)
rig(
  'arc-glass',
  22.42,
  24,
  {
    azimuth: [
      [0, 194],
      [1.58, 234],
    ],
    elevation: -21,
    sweep: [
      [0, 5.6],
      [1.58, 7.66],
    ],
    spin: 33,
    dolly: [
      [0, 2.13],
      [1.58, 4.3],
    ],
    fov: [
      [0, 16],
      [1.58, 32],
    ],
    paper: [
      [0, 0],
      [1.58, 1],
    ],
    power: 0.48,
    iris: 1.35,
    focus: [
      [0, -0.37],
      [1.58, 0],
    ],
  },
  { offset: 6.42 },
)
const palette = [
  {
    finish: 'chrome',
    text: 'Alloy',
    detail: '01 / 03',
    ink: '#272831',
    color: '#8e9ab2',
    items: ['POLISHED CHROME'],
    rig: {
      azimuth: [
        [0, -23],
        [2, 20],
      ],
      dolly: [
        [0, 3.46],
        [1.15, 4.72],
        [2, 4.94],
      ],
      spin: 31,
      sweep: [
        [0, -0.56],
        [2, 2.1],
      ],
      paper: 0.44,
      power: 0.73,
    },
  },
  {
    finish: 'ceramic',
    text: 'Ember',
    detail: '02 / 03',
    ink: '#fff6d9',
    color: '#e83707',
    items: ['FIRED CERAMIC'],
    rig: {
      azimuth: [
        [0, 5],
        [2, 42],
      ],
      dolly: [
        [0, 4.91],
        [2, 4.59],
      ],
      spin: -26,
      sweep: [
        [0, 1.23],
        [2, 3.9],
      ],
      paper: 0.05,
      power: 0.86,
    },
  },
  {
    finish: 'glass',
    text: 'Opal',
    detail: '03 / 03',
    ink: '#e9e2ff',
    color: '#8a75ff',
    items: ['OPTICAL GLASS'],
    rig: {
      azimuth: [
        [0, -12],
        [2, -48],
      ],
      dolly: [
        [0, 4.82],
        [2, 4.53],
      ],
      spin: 12,
      sweep: [
        [0, -1.31],
        [2, 1.3],
      ],
      paper: 0.24,
      power: 0.62,
    },
  },
]
for (let i = 0; i < 3; i++) add('x:palette', 24 + 1.5 * i, 25.5 + 1.5 * i, palette[i])
add('drape', 28.5, 32.04, { color: '#735be9', offset: 2.88, intensity: 0.61, fadeOut: 0.16 })
add('workstation', 28.5, 32, {
  y: 0.497,
  x: 0.382,
  box: [1466, 824],
  text: '16 ∶ 9',
  color: lilac,
  zoom: [
    [0, 1.72],
    [1.19, 0.97],
    [3.5, 1],
  ],
  pointer: [
    [0, 0.16, 0.92],
    [1.86, 0.674, 0.63],
    [3.5, 0.55, 0.413],
  ],
  layers: [{ id: 'x:palette', ...palette[2] }],
  fadeOut: 0.18,
})
add('handset', 28.61, 32, {
  x: 0.792,
  y: 0.518,
  scale: 1.045,
  pointer: [
    [0, 0.16, 0.72],
    [1.9, 0.587, 0.616],
    [3.32, 0.467, 0.54],
  ],
  layers: [{ id: 'x:palette', ...palette[2] }],
  fadeOut: 0.18,
})
// A burst of actual component footage. One real-time screen for each of the original 180 clips.
rig(
  'micro-slats',
  31.95,
  34,
  {
    dolly: [
      [0, 1.16],
      [1.16, 3.89],
      [2.05, 4.18],
    ],
    azimuth: [
      [0, 57],
      [1.18, 0],
    ],
    bank: [
      [0, 27],
      [1.14, 0],
    ],
    drive: [
      [0, 0],
      [0.18, 0],
      [1.19, 1],
    ],
    iris: 1.19,
  },
  { text: '189', y: 0.463, color: '#e6eaff', fadeIn: 0.12 },
)
text(32.61, 34, '个动效组件', 0.5, 0.852, 62, { fadeIn: 0.25, fadeOut: 0.06, weight: 620 })
add('iridium', 34, 34.8, {
  text: 'Motion',
  weight: 707,
  size: 494,
  zoom: [
    [0, 0.92],
    [0.8, 1.18],
  ],
  speed: 1.69,
})
add('graphed', 34.8, 35.56, {
  text: 'Motion',
  size: 426,
  weight: 644,
  offset: 1.57,
  color: lilac,
  pointer: [
    [0, 0.41, 0.56],
    [0.76, 0.75, 0.37],
  ],
})
add('foil', 35.56, 36.53, {
  text: 'Forma',
  detail: 'STUDIO',
  offset: 1.35,
  scale: 1.136,
  color: lilac,
  pointer: [
    [0, 0.07, 0.79],
    [0.95, 0.92, 0.23],
  ],
  zoom: [
    [0, 1.52],
    [0.84, 1.18],
  ],
})
add('drape', 36.53, 38.18, { color: '#733ae6', offset: 0.02, intensity: 0.63 })
add('effort', 36.53, 38.18, {
  text: 'Render',
  detail: 'Quality',
  color: '#8e77ff',
  camera: {
    yaw: [
      [0, -29],
      [1.65, 12],
    ],
    pitch: 12,
    roll: [
      [0, -8],
      [1.65, 4],
    ],
    zoom: [
      [0, 2.37],
      [1.65, 1.499],
    ],
  },
  pointer: [
    [0, 0.13, 0.55],
    [0.91, 0.84, 0.46],
    [1.22, 0.66, 0.5],
    [1.64, 0.91, 0.49],
  ],
})
add('foldball', 38.18, 39.07, { offset: 0.91, speed: 2.18, scale: 1.16 })
add('photon', 39.07, 40, {
  offset: 0.7,
  speed: 2.84,
  zoom: [
    [0, 1.3],
    [0.93, 0.67],
  ],
  color: '#ff6b38',
})
rig(
  'vault',
  40,
  43,
  {
    dolly: [
      [0, 1.44],
      [0.61, 4.19],
      [2.72, 16.96],
      [3, 16.99],
    ],
    azimuth: [
      [0, -47],
      [1.38, -21],
      [3, 0],
    ],
    elevation: [
      [0, -11],
      [3, 1.1],
    ],
    bank: [
      [0, 17],
      [1, 9],
      [3, 0],
    ],
    iris: 0.847,
    drive: [
      [0, 1],
      [3, 0.23],
    ],
    split: [
      [0, 0.09],
      [1.21, 0.231],
      [2.9, 0],
    ],
    aimX: [
      [0, 0.91],
      [2.8, 0],
    ],
    aimY: [
      [0, -0.52],
      [2.66, 0],
    ],
  },
  { images: ['film/v4/Wall.mp4'], fadeOut: 0.09 },
)
rig(
  'lamella',
  42.98,
  45.47,
  {
    dolly: [
      [0, 1.78],
      [1.21, 4.69],
      [1.94, 4.94],
      [2.49, 2.88],
    ],
    azimuth: [
      [0, 58],
      [1.62, 13],
      [2.49, -47],
    ],
    elevation: [
      [0, -13],
      [2.49, 29],
    ],
    bank: [
      [0, 27],
      [2.49, -48],
    ],
    drive: [
      [0, 1],
      [2.49, 0.18],
    ],
    iris: 0.64,
    split: 0.13,
    power: 0.56,
    sweep: [
      [0, 2],
      [2.49, 4.9],
    ],
  },
  { color: '#8e96f8' },
)
rig(
  'alloy-mark',
  45.45,
  50,
  {
    azimuth: [
      [0, 57],
      [1.72, 0.8],
      [4.55, -2],
    ],
    dolly: [
      [0, 1.32],
      [1.56, 9.47],
      [4.55, 10.31],
    ],
    split: [
      [0, 0.87],
      [1.38, 0],
    ],
    elevation: [
      [0, 33],
      [1.79, -3],
    ],
    bank: [
      [0, 21],
      [1.33, 0],
    ],
    sweep: [
      [0, -1.14],
      [1.72, 0.38],
      [4.55, 0.82],
    ],
    power: 0.83,
    focus: -0.2,
    iris: 0.46,
  },
  {
    path: [
      [0, 0.5, 0.5],
      [0.51, 0.5, 0.5],
      [1.38, 0.237, 0.5],
      [4.55, 0.244, 0.5],
    ],
    fadeOut: 0.74,
  },
)
add('x:logotype', 46.7, 50, {
  x: 0.578,
  y: 0.493,
  size: 217,
  text: 'Forma',
  detail: 'Motion',
  ink: '#f6f5fa',
  zoom: [
    [0, 1.04],
    [3.67, 0.968],
  ],
  fadeOut: 0.74,
})
const recipe = validate({
  $schema: '../../agent/recipe.schema.json',
  duration: 50,
  width: 3840,
  height: 1620,
  fps: 60,
  background: '#030307',
  layers,
  tracks: [
    { file: 'film/v4/Score.wav', role: 'score', gain: 0.88 },
    { file: 'film/v4/Foley.wav', role: 'fx', gain: 0.93 },
  ],
})
const save = (f, r) => writeFileSync(f, JSON.stringify(r, null, 2) + '\n')
save('examples/v4/Launch.json', recipe)
if (process.argv.includes('--proof')) save('.work/v4/picture.json', { ...recipe, tracks: undefined })
export { palette, orbit }

const variants = palette.flatMap((p) =>
  ['wide', 'tall'].map((ratio, i) => ({
    name: p.text.toLowerCase() + '-' + ratio,
    look: p.text.toLowerCase(),
    style: 'nocturne',
    width: i ? 1080 : 1920,
    height: i ? 1920 : 1080,
    fps: 30,
  })),
)
const looks = Object.fromEntries(
  palette.map((p) => [
    p.text.toLowerCase(),
    {
      ...p,
      rig: {
        ...p.rig,
        azimuth: [
          [0, -51],
          [1.67, -17],
          [4.5, 82],
        ],
        dolly: [
          [0, 3.64],
          [1.67, 4.82],
          [3.28, 4.89],
          [4.5, 4.13],
        ],
        sweep: [
          [0, -0.67],
          [4.5, 3.86],
        ],
      },
    },
  ]),
)
save('examples/v4/Campaign.project.json', {
  $schema: '../../agent/project.schema.json',
  variants,
  tracks: recipe.tracks.map((k) => ({ ...k, offset: 24, fadeIn: 0.08, fadeOut: 0.57 })),
  shots: [{ seconds: 4.5, layers: [{ id: 'x:palette', fadeIn: 0.17, fadeOut: 0.43, looks }] }],
})
save('examples/v4/Camera.json', {
  ...recipe,
  width: 1920,
  height: 810,
  fps: 60,
  duration: 4,
  tracks: recipe.tracks.map((k) => ({ ...k, offset: 16, fadeIn: 0.04, fadeOut: 0.21 })),
  layers: layers.filter((l) => l.start === 16).map((l) => ({ ...l, start: 0, fadeOut: 0.21 })),
})
