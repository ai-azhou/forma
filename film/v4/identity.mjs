import { writeFileSync } from 'node:fs'
import { validate } from '../../scripts/recipes.mjs'
// Flat, filled paths at three different source scales. The 3D cut is normalized by the renderer.
const polar = (x, y, a) =>
  [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)].map((v) => +v.toFixed(4)).join(' ')
const circle = (n, shape) =>
  Array.from({ length: n }, (_, i) => shape((x, y) => polar(x, y, (2 * Math.PI * i) / n))).join(' ')
const star =
  'M50 1 C55 1 53 24 65 35 C76 47 99 45 99 50 C99 55 76 53 65 65 C53 76 55 99 50 99 C45 99 47 76 35 65 C24 53 1 55 1 50 C1 45 24 47 35 35 C47 24 45 1 50 1 Z M50 40 L60 50 L50 60 L40 50 Z'
const seed = circle(
  3,
  (p) =>
    'M' +
    p(15, -19) +
    ' C' +
    p(-48, -78) +
    ' ' +
    p(-66, -158) +
    ' ' +
    p(11, -189) +
    ' C' +
    p(119, -202) +
    ' ' +
    p(200, -112) +
    ' ' +
    p(183, -42) +
    ' C' +
    p(151, -98) +
    ' ' +
    p(94, -110) +
    ' ' +
    p(58, -83) +
    ' Q' +
    p(34, -65) +
    ' ' +
    p(15, -19) +
    'Z',
)
const iris = circle(
  9,
  (p) =>
    'M' +
    p(6, -2.8) +
    ' Q' +
    p(8, -6.1) +
    ' ' +
    p(12, -7.3) +
    ' L' +
    p(24, -7.3) +
    ' Q' +
    p(27, -7.3) +
    ' ' +
    p(24, -4.4) +
    ' L' +
    p(17, 1.3) +
    ' Q' +
    p(13, 4) +
    ' ' +
    p(9, 3.5) +
    'Z',
)
const layers = [star, seed, iris].map((svgPath, i) => ({
  id: 'alloy-mark',
  svgPath,
  start: i * 2,
  duration: 2,
  finish: ['chrome', 'ceramic', 'glass'][i],
  color: ['#8856ff', '#f0430e', '#6681ff'][i],
  fadeIn: i ? 0 : 0.19,
  fadeOut: i === 2 ? 0.24 : 0,
  rig: {
    dolly: [
      [0, 1.43],
      [1.09, 4.88],
      [2, 4.76],
    ],
    azimuth: [
      [0, -69],
      [1.31, -7],
      [2, 4],
    ],
    elevation: [
      [0, 23],
      [1.63, 1],
    ],
    bank: [
      [0, 34],
      [1.32, 0],
    ],
    focus: [
      [0, -0.46],
      [1.36, -0.14],
    ],
    iris: 1.21,
    split: [
      [0, 0.87],
      [1.16, 0],
    ],
    power: 0.82,
    sweep: [
      [0, -1.8],
      [2, 2.86],
    ],
    paper: [0, 0.83, 0][i],
  },
}))
const tracks = ['Score', 'Foley'].map((name, i) => ({
  file: 'film/v4/' + name + '.wav',
  offset: 34,
  role: i ? 'fx' : 'score',
  gain: 0.8,
  fadeIn: 0.09,
  fadeOut: 0.33,
}))
const recipe = validate({
  $schema: '../../agent/recipe.schema.json',
  width: 2560,
  height: 1080,
  fps: 60,
  duration: 6,
  layers,
  tracks,
})
writeFileSync('examples/v4/Identity.json', JSON.stringify(recipe, null, 2) + '\n')
