// Render only the fifteen new demonstrations at preview resolution. The
// catalog plates are composed separately by FFmpeg. No previous editions needed.
import { browserSession } from '../../../scripts/browser.mjs'
import { encode } from '../../../scripts/produce.mjs'
import { compileProject } from '../../../scripts/project.mjs'
import { validate } from '../../../scripts/recipes.mjs'
import { features, base } from './pages.mjs'
import assert from 'node:assert/strict'
import { writeFileSync, mkdirSync } from 'node:fs'
const white = '#f6f5f9',
  blue = '#c4ccff',
  orange = '#ff9d66',
  black = '#0b0b10'
const design = {
  preset: 'light-sans',
  weight: 365,
  face: 'sans',
  tracking: -0.045,
  radius: 9,
  accent: blue,
  ink: white,
}
const settings = { duration: 3, fps: 24, width: 768, height: 432, background: black, design }
const label = (text, x, y, size, opt = {}) => ({ id: 'label', text, x, y, size, ...opt })
const image = (name, opt = {}) => ({ id: 'footage', images: ['src/plates/' + name + '.jpg'], ...opt })
const recipe = (layers, opt = {}) => ({ ...settings, layers, ...opt })
const lens = (rig) => ({
  studio: 'soft',
  ease: 'continuous',
  grain: 0.009,
  bloom: 0.09,
  dolly: 4.6,
  azimuth: -15,
  elevation: 7,
  iris: 0.4,
  split: 0,
  ...rig,
})
const mark = (rig, extra = {}) => ({ id: 'alloy-mark', color: '#535fe4', rig: lens(rig), ...extra })
const arr = [{ name: 'wide', style: 'nocturne', width: 768, height: 432, fps: 24 }]
const shots = (layers) => [{ seconds: 3, layers }]
const projects = new Map()
const project = async (id, spec) => {
  const input = { variants: arr, design, ...spec }
  const { work } = await compileProject(input)
  projects.set(id, input)
  return work.map((v) => v.recipe)
}
const captions = await project('word-timing', {
  wordTimings: [
    ['让', 0, 0.37],
    ['每个词', 0.38, 1.15],
    ['都跟上', 1.3, 1.99],
    ['声音', 2.02, 3],
  ].map(([text, start, end]) => ({ text, start, end })),
  subtitles: { id: 'karaoke', captionStyle: 'editorial', y: 0.51, weight: 375, color: orange, size: 149 },
})
const looks = await project('design', {
  variants: [
    { ...arr[0], name: 'blue', design: { background: '#283ae1', ink: '#ffffff' } },
    { ...arr[0], name: 'cream', design: { background: '#eeeae2', ink: '#222229' } },
    { ...arr[0], name: 'black', design: { background: '#17161d', ink: orange } },
  ],
  shots: shots([
    { id: 'mark', size: 223, x: 0.288, y: 0.51 },
    label('Forma', 0.584, 0.51, 275, {
      weight: 410,
      zoom: [
        [0, 0.92],
        [1, 1.04],
      ],
    }),
  ]),
})
const formats = await project('variants', {
  variants: [...arr, { name: 'tall', style: 'nocturne', width: 432, height: 768, fps: 24 }],
  shots: shots([
    image('cine144'),
    label('天光', 0.265, 0.275, 184, { portrait: { x: 0.5, y: 0.2, size: 257 }, fadeIn: 0.23 }),
  ]),
})
const [plate, overlay] = await project('alpha', {
  outputs: ['clean', 'overlay'],
  shots: shots([
    image('cine149', {
      role: 'plate',
      zoom: [
        [0, 1],
        [3, 1.14],
      ],
    }),
    label('在地平线上', 0.5, 0.47, 198, { role: 'overlay', fadeIn: 0.3 }),
    label('HORIZON', 0.5, 0.68, 54, { role: 'overlay', design: { tracking: 0.16 }, fadeIn: 0.48 }),
  ]),
})
const demos = [
  recipe([image('cine145')], {
    camera: {
      zoom: [
        [0, 1.02],
        [3, 1.88],
      ],
      pan: [
        [0, 0.5, 0.5],
        [3, 0.646, 0.36],
      ],
      ease: 'cinematic',
    },
  }),
  recipe(
    [
      label('远景', 0.756, 0.465, 252, { depth: -280, ink: blue }),
      label('前景', 0.295, 0.565, 235, { depth: 175 }),
    ],
    {
      camera: {
        aperture: 142,
        focus: [
          [0, 175],
          [0.42, 175],
          [2.45, -280],
          [3, -280],
        ],
        zoom: [
          [0, 0.95],
          [3, 1.06],
        ],
      },
    },
  ),
  recipe([
    {
      id: 'studio-key',
      color: orange,
      rig: lens({
        dolly: 4.38,
        azimuth: [
          [0, -57],
          [3, 44],
        ],
        elevation: -21,
        bank: -13,
        drive: 0.42,
      }),
    },
  ]),
  recipe([
    mark(
      {
        key: [
          [0, 0.16],
          [1, 1.55],
          [2.8, 0.44],
        ],
        fill: [
          [0, 0.08],
          [1.45, 1.4],
          [3, 0.31],
        ],
        rim: [
          [0, 0.08],
          [1.6, 0.23],
          [2.7, 2.35],
        ],
        azimuth: [
          [0, -17],
          [3, 3],
        ],
        sweep: 0.85,
      },
      { finish: 'ceramic' },
    ),
  ]),
  recipe([
    {
      id: 'lens-stack',
      color: blue,
      text: 'FORMA',
      rig: lens({
        sweep: [
          [0, -2],
          [3, 3.09],
        ],
        dolly: 5.04,
        azimuth: -28,
        bank: -9,
        rim: 1.43,
      }),
    },
  ]),
  recipe(
    ['chrome', 'ceramic', 'glass'].map((finish, i) =>
      mark(
        {
          sweep: [
            [0, -0.23],
            [1, 1.37],
          ],
          azimuth: [
            [0, -31],
            [1, 6],
          ],
        },
        { start: i, duration: 1, finish, color: i === 1 ? '#ff6936' : '#8ba9ff' },
      ),
    ),
  ),
  recipe([
    {
      id: 'workstation',
      scale: 0.94,
      pointer: [
        [0, 0.12, 0.65],
        [3, 0.87, 0.37],
      ],
      layers: [{ id: 'silk', color: '#7161ce' }, label('流动', 0.5, 0.49, 246)],
    },
  ]),
  recipe([
    image('cine144'),
    image('cine146', {
      matte: {
        shape: 'iris',
        open: [
          [0, 0.12],
          [1.6, 0.76],
          [3, 1],
        ],
        feather: 7,
      },
    }),
  ]),
  recipe(
    [
      image('cine148', { anchor: 'point' }),
      { id: 'pursuit', anchor: 'point', box: [431, 242], text: '01', color: '#e4efff' },
    ],
    {
      anchors: {
        point: {
          sourceSize: [1920, 1080],
          path: [
            [0, 0.612, 0.45],
            [3, 0.612, 0.45],
          ],
          zoom: [
            [0, 1],
            [1.85, 1.82],
            [3, 1.58],
          ],
        },
      },
    },
  ),
  recipe([
    label('匀速', 0.13, 0.34, 91),
    label('缓动', 0.13, 0.66, 91),
    ...['linear', 'smooth'].map((ease, i) => ({
      id: 'mark',
      size: 128,
      color: i ? blue : white,
      ease,
      path: [
        [0, 0.246, 0.34 + 0.32 * i],
        [2.89, 0.895, 0.34 + 0.32 * i],
      ],
    })),
  ]),
  { ...captions[0], background: '#171619' },
  recipe(
    [0, 1.5].map((start, i) =>
      mark(
        {
          take: [start, 3],
          sweep: [
            [0, -1],
            [3, 1.3],
          ],
          azimuth: [
            [0, -57],
            [3, 59],
          ],
          dolly: [
            [0, 2.6],
            [3, 5.2],
          ],
        },
        { start, duration: 1.5, finish: 'ceramic', color: i ? '#004eff' : '#ff7026' },
      ),
    ),
  ),
  recipe(
    looks.map((r, i) => ({
      id: 'stack',
      start: i,
      duration: 1,
      design: r.design,
      layers: [
        label('█', 0.5, 0.5, 3600, { ink: r.design.background }),
        ...r.layers.map((l) => ({ ...l, color: r.design.ink, duration: 1 })),
      ],
    })),
  ),
  recipe([
    { id: 'workstation', scale: 0.68, x: 0.348, y: 0.515, layers: formats[0].layers },
    { id: 'handset', scale: 0.98, x: 0.81, y: 0.5, layers: formats[1].layers },
  ]),
  recipe([
    ...plate.layers.map((l) => ({
      ...l,
      matte: {
        shape: 'horizontal',
        open: [
          [0, 1],
          [0.44, 1],
          [2.58, 0],
          [3, 0],
        ],
      },
    })),
    ...overlay.layers,
  ]),
]
assert.equal(demos.length, features.length)
const recipes = base + 'Recipes/'
mkdirSync(recipes, { recursive: true })
function exportSpec(file, document, format) {
  const spec = { $schema: '../../../../agent/' + format + '.schema.json', ...document }
  writeFileSync(recipes + file + '.json', JSON.stringify(spec, null, 2) + '\n')
}
for (const [i, demo] of demos.entries()) exportSpec(features[i].id, validate(demo), 'recipe')
for (const [name, spec] of projects) exportSpec(name + '.project', spec, 'project')
if (process.argv[2] === '--recipes-only') process.exit(0)
const only = process.argv.slice(2)
assert(
  only.every((name) => features.some((f) => f.id === name)),
  'Unknown framework example',
)
const session = await browserSession()
let complete = false
try {
  const tabs = await Promise.all(
    [0, 1].map(() => session.open(settings.width, settings.height, { engine: '1' })),
  )
  for (const [i, example] of demos.entries()) {
    const { id, clip } = features[i]
    if (only.length && !only.includes(id)) continue
    console.log('Demonstration', id)
    await encode({ recipe: example, tabs, out: clip, log: false, quality: 'master' })
  }
  complete = true
} finally {
  // A Vite worker may retain an idle connection after Chromium disconnects.
  // Only start the shutdown watchdog once every selected file is committed.
  const timer = setTimeout(() => {
    console.warn('Vite shutdown timed out')
    process.exit(complete ? 0 : 1)
  }, 20000)
  timer.unref()
  await session.close()
}
process.exit(0)
