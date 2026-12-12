import { readFileSync } from 'node:fs'
const registered = ['v3', 'v4', 'v6', 'v7'].flatMap((v) =>
  JSON.parse(readFileSync(new URL('../film/' + v + '/shots.json', import.meta.url), 'utf8')),
)
import { catalog, parseCaption, preset, styles } from '../lib/index.js'
import { glyphs } from '../lib/Type.js'
import Ajv from 'ajv'
import { writeFile, mkdir } from 'node:fs/promises'

const num = { type: 'number' },
  positive = { type: 'number', exclusiveMinimum: 0 },
  sec = { type: 'number', minimum: 0 }
const str = { type: 'string', minLength: 1 },
  hex = { type: 'string', pattern: '^#[0-9a-fA-F]{6}$' },
  flag = { type: 'boolean' }
const array = (items, minItems = 1) => ({ type: 'array', items, minItems })
const keys = array({ type: 'array', items: [sec, num, num], minItems: 3, maxItems: 3 })
const dim = { type: 'integer', minimum: 2, multipleOf: 2 }
const curve = (type) => array({ type: 'array', items: [sec, type], minItems: 2, maxItems: 2 })
const tween = (type) => ({ anyOf: [type, curve(type)] })
const dict = (properties) => ({ type: 'object', additionalProperties: false, properties })
const camera = dict({
  pan: keys,
  zoom: tween(positive),
  pitch: tween(num),
  yaw: tween(num),
  roll: tween(num),
  focus: tween(num),
  aperture: sec,
  lens: positive,
  shake: sec,
  ease: { enum: ['smooth', 'linear', 'out', 'cinematic', 'continuous', 'coast'] },
})
const light = dict({
  color: hex,
  path: keys,
  power: tween(sec),
  ambient: sec,
  height: positive,
  gloss: sec,
  shadow: sec,
})
const matte = {
  ...dict({
    shape: { enum: ['iris', 'horizontal', 'vertical', 'diagonal', 'round', 'letterbox'] },
    open: tween({ ...sec, maximum: 1 }),
    radius: sec,
    feather: sec,
  }),
  required: ['shape'],
}
const design = dict({
  preset: { enum: ['light-sans', 'default'] },
  accent: hex,
  ink: hex,
  surface: hex,
  background: hex,
  radius: sec,
  weight: { ...positive, maximum: 1000 },
  tracking: num,
  face: { enum: ['sans', 'mono', 'serif'] },
  motion: positive,
})
const tracks = array({
  ...dict({
    file: str,
    role: { enum: ['voice', 'score', 'fx'] },
    start: sec,
    offset: sec,
    duration: positive,
    gain: sec,
    pan: { type: 'number', minimum: -1, maximum: 1 },
    fadeIn: sec,
    fadeOut: sec,
    duck: flag,
  }),
  required: ['file'],
})
const children = array({ $ref: '#/definitions/layer' })
const ease = { enum: ['smooth', 'continuous', 'linear', 'coast'] }
const quality = { enum: ['preview', 'master'] }
const anchorName = { ...str, pattern: '^[a-zA-Z][a-zA-Z0-9_-]*$' }
const anchors = {
  type: 'object',
  propertyNames: anchorName,
  additionalProperties: {
    ...dict({
      path: keys,
      sourceSize: { type: 'array', items: positive, minItems: 2, maxItems: 2 },
      zoom: tween({ ...num, minimum: 1 }),
      ease,
    }),
    required: ['path'],
  },
}
const rig = dict({
  ease,
  studio: { enum: ['classic', 'soft'] },
  shutter: { ...sec, maximum: 360 },
  samples: { enum: [1, 4, 8] },
  atlas: { type: 'array', items: { type: 'integer', minimum: 1, maximum: 32 }, minItems: 2, maxItems: 2 },
  key: tween(sec),
  fill: tween(sec),
  rim: tween(sec),
  take: { type: 'array', items: [sec, positive], minItems: 2, maxItems: 2 },
  fps: positive,
  ...Object.fromEntries(
    ['azimuth', 'elevation', 'bank', 'aimX', 'aimY', 'aimZ', 'sweep', 'spin', 'pitch', 'focus', 'split'].map(
      (k) => [k, tween(num)],
    ),
  ),
  dolly: tween({ ...positive, maximum: 75 }),
  fov: tween({ ...positive, maximum: 150 }),
  power: tween(sec),
  bloom: tween(sec),
  iris: tween(sec),
  grain: tween(sec),
  drive: tween({ ...sec, maximum: 1 }),
  paper: tween({ ...sec, maximum: 1 }),
})
const layerFields = {
  captionStyle: { enum: ['editorial'] },
  ease,
  anchor: anchorName,
  role: { enum: ['plate', 'overlay'] },
  svgPath: { type: 'string', maxLength: 30000, pattern: '^[Mm][MmZzLlHhVvCcSsQqTtAa0-9.,eE+\\s-]+[Zz]$' },
  rig,
  view: { enum: ['camera', 'set'] },
  finish: { enum: ['chrome', 'ceramic', 'glass'] },
  layers: children,
  camera,
  light,
  matte,
  design,
  depth: tween(num),
  slot: { type: 'integer', minimum: 0 },
  box: { type: 'array', items: positive, minItems: 2, maxItems: 2 },
  wave: str,
  waveStart: sec,
  bars: array({ ...sec, maximum: 1 }),
  id: { enum: [...catalog.map((e) => e.id), ...registered, 'footage', 'label', 'mark', 'stack'] },
  zoom: curve(positive),
  turn: curve(num),
  start: sec,
  duration: positive,
  text: str,
  detail: { type: 'string' },
  color: hex,
  ink: hex,
  x: num,
  y: num,
  scale: positive,
  rotation: num,
  speed: positive,
  opacity: { ...sec, maximum: 1 },
  offset: sec,
  fadeIn: sec,
  fadeOut: sec,
  blend: {
    enum: [
      'normal',
      'multiply',
      'screen',
      'overlay',
      'darken',
      'lighten',
      'color-dodge',
      'color-burn',
      'hard-light',
      'soft-light',
      'difference',
      'exclusion',
      'hue',
      'saturation',
      'color',
      'luminosity',
      'plus-lighter',
    ],
  },
  path: keys,
  pointer: keys,
  intensity: sec,
  seed: num,
  transparent: flag,
  size: positive,
  weight: { type: 'number', minimum: 1, maximum: 1000 },
  items: array(str),
  values: array(num),
  images: array(str),
  sourceStart: sec,
  starts: array(sec),
  ends: array(positive),
  amount: num,
  dx: num,
  dy: num,
  mode: { enum: ['lift', 'focus', 'fold', 'decode', 'echo'] },
  stroke: { enum: ['circle', 'arrow', 'underline'] },
}
const obj = (properties, required) => ({ type: 'object', additionalProperties: false, required, properties })
const common = {
  quality,
  anchors,
  timeMap: curve(sec),
  camera,
  light,
  tracks,
  design,
  width: dim,
  height: dim,
  fps: { type: 'integer', minimum: 1 },
  background: hex,
  alpha: flag,
  audio: str,
  audioStart: sec,
}
const uri = 'http://json-schema.org/draft-07/schema#'
export const schema = {
  $schema: uri,
  definitions: { layer: obj(layerFields, ['id']) },
  ...obj({ $schema: str, ...common, duration: positive, layers: children }, ['duration', 'layers']),
}
const groups = [...new Set(catalog.map((c) => c.group))]
const { id, start, duration, ...optional } = layerFields
export const briefSchema = {
  $schema: uri,
  definitions: { layer: obj(layerFields, ['id']) },
  ...obj(
    {
      $schema: str,
      ...common,
      shots: array(
        obj(
          {
            seconds: positive,
            layers: array({
              ...obj({ id, query: str, group: { enum: groups }, ...optional, start, duration }, []),
              oneOf: [{ required: ['id'] }, { required: ['query'] }],
            }),
          },
          ['seconds', 'layers'],
        ),
      ),
    },
    ['shots'],
  ),
}
const shotFields = { id, query: str, group: { enum: groups }, ...optional, start, duration }
const projectLayer = {
  ...obj(
    {
      ...shotFields,
      portrait: dict(shotFields),
      looks: {
        type: 'object',
        minProperties: 1,
        propertyNames: { ...str, pattern: '^[a-z][a-z0-9_-]*$' },
        additionalProperties: dict(shotFields),
      },
    },
    [],
  ),
  oneOf: [{ required: ['id'] }, { required: ['query'] }],
}
const captionFields = {
  captionStyle: layerFields.captionStyle,
  fadeIn: sec,
  id: { enum: ['karaoke', 'caption'] },
  color: hex,
  ink: hex,
  x: num,
  y: num,
  size: positive,
  scale: positive,
  fadeOut: sec,
  weight: positive,
}
export const wordSchema = array(obj({ text: str, start: sec, end: positive }, ['text', 'start', 'end']))
const outputs = { ...array({ enum: ['composite', 'clean', 'overlay'] }), uniqueItems: true }
export const projectSchema = {
  $schema: uri,
  definitions: schema.definitions,
  ...obj(
    {
      $schema: str,
      design,
      light,
      camera,
      tracks,
      anchors,
      quality,
      outputs,
      wordTimings: { anyOf: [str, wordSchema] },
      variants: array(
        obj(
          {
            name: { ...str, pattern: '^(?!(?:edit|manifest|manifest-.*)$)[a-z0-9][a-z0-9_-]{0,80}$' },
            style: { enum: Object.keys(styles) },
            look: { ...str, pattern: '^[a-z][a-z0-9_-]*$' },
            design,
            width: dim,
            height: dim,
            fps: common.fps,
            alpha: flag,
            outputs,
          },
          ['name', 'style', 'width', 'height'],
        ),
      ),
      take: obj(
        {
          file: str,
          anchor: anchorName,
          in: sec,
          out: positive,
          trim: flag,
          threshold: { type: 'number', exclusiveMaximum: 0 },
          minPause: positive,
          pad: sec,
        },
        ['file'],
      ),
      shots: array(obj({ seconds: positive, layers: array(projectLayer) }, ['seconds', 'layers'])),
      srt: str,
      subtitles: { anyOf: [{ const: false }, dict({ ...captionFields, portrait: dict(captionFields) })] },
      rules: array(obj({ contains: str, layer: projectLayer }, ['contains', 'layer'])),
    },
    ['variants'],
  ),
  anyOf: [
    { required: ['shots'] },
    { required: ['srt'] },
    { required: ['take'] },
    { required: ['wordTimings'] },
  ],
  dependencies: Object.fromEntries(
    ['rules', 'subtitles'].map((k) => [k, { anyOf: [{ required: ['srt'] }, { required: ['wordTimings'] }] }]),
  ),
}
const ajv = new Ajv({ allErrors: true, strict: false })
const verify = ajv.compile(schema),
  verifyBrief = ajv.compile(briefSchema),
  verifyProject = ajv.compile(projectSchema)
export function checkProject(spec) {
  check(verifyProject, spec)
}
const pointer = new Set(
  'pillar rays scanroom galaxy blinds express ripple rings lens foldball crystal wavecube glyph winding globe tech-type graphed pressure iridium mirror-type effort keys laser target dock ribbon liquid-dots crosshair compare pass foil accordion fan mosaic image-trail rocker glow-mark spotlight loupe fluted glass blueprint caldera monument wafer streak workstation handset flywall planes pursuit cursor-zoom redact'.split(
    ' ',
  ),
)
const guidance = {
  studio: '三维场景，使用 rig 编排摄影机、灯光和材质参数。soft 棚可分别控制 key、fill 和 rim。',
  cinema: '程序化场景或透明光效，使用强度、时间和镜头构图',
  stage: '画面容器，images 接受本地素材。可嵌套图层的容器按 slot 编排子画面',
  intelligence: '技术讲解图解，替换示例数据与术语',
  editorial: '录屏、口播和剪辑动效',
  annotation: '口播标注，适合透明叠加在视频素材上',
  micro: '微交互动效，支持透明叠加',
  field: '全屏程序背景，适合叠加字幕与主体',
  space: '三维或空间主体，适合产品开场',
  type: '字效与视频标题，适合短句',
  interaction: '可编排的界面反馈与手势动效',
  gallery: '图像编排，可替换图片或视频列表',
  texture: '单路素材风格化',
  wipe: '双路素材转场，按图层时长从前切到后',
  data: '动态信息图，使用自有数字和短标签',
  classic: '首版预设',
}
const hints = {
  'lens-stack': '变焦镜头，text 与 detail 为刻字。rig.drive 调光圈，split 做拆解。',
  'studio-key': '按键机身，text 为键面短文字，drive 为压入程度。',
  'alloy-mark': '分层切削标。可传入 SVG 的闭合路径 svgPath，用 split 拆分镀层，sweep 转动反光条。',
  lamella: '117 片独立扭转翼片。drive 调整弯曲程度，split 张开叶片。',
  'arc-glass': '封闭扭结。finish 支持 glass、chrome、ceramic。view=set 可观察机位。',
  'micro-slats': '4536 枚机械翻片，text 用短词。drive 从 0 到 1 汇成文字。',
  filament: '18.9 万粒子。drive 从环形变为波形，split 控制扩散。',
  vault:
    '曲面屏幕阵列。images 传单张图片或视频图集。rig.atlas 设置列数与行数，默认 18 列 10 行。drive 控制弯曲。',
  drape: '颗粒渐变折面，rig.sweep 改变走向，drive 控制波动，paper 切换亮底。',
  workstation: '桌面窗，slot 0 装入子时间线。box 为内容尺寸',
  handset: '移动屏，slot 0 按纵向容器重新排版',
  duet: '主画面和圆形画中画，slot 0 和 1',
  triptych: 'slot 0、1、2 三联分屏，自动适配横竖版',
  planes: '三个图层分开和聚合，slot 0–2 从后往前，items 为图层名',
  portal: '圆形遮罩，slot 0 装入任意图层',
  louvers: '两路图片或视频，按片段进度翻面',
  flywall: '多素材透视墙，传入 images 数组',
  'proof-sheet': '按顺序展示图片或视频列表',
  'token-stream': 'items 指定分词，values 可给定真实 token ID。未给时仅按字词示意',
  retrieval: 'items 为文档名，values 为对应相似度，0–1。点云为示意',
  attention: 'items 为词，values 按行展开 N×N 权重，0–1',
  context: 'items 和 values 为分组与用量，amount 为容量上限',
  benchmark: 'values 按 [均值,误差,均值,误差,…] 排列，amount 可指定量程',
  equation: 'items 每项是一行推导，按顺序过渡',
  patch: 'items 各行以 + 或 - 开头显示增删',
  verbatim: 'wave 指定音频或视频文件，可用 waveStart 截取，或给定 bars 振幅数组',
  jumpcut: '可视化压缩，starts 为停顿起止秒数。实际去停顿用项目剪辑表',
  'progress-line': 'starts 从 0 开始，逐项给定章节起点',
  locator: 'values 为 [起点经度,纬度,终点经度,纬度]',
  'end-roll': 'items 中职务与人名之间保留两个空格',
  pursuit: 'pointer 为追踪坐标关键帧，box 为框大小',
  redact: '在素材上按 pointer、box、size 移动像素化区域。仅用于视觉处理',
  'cursor-zoom': 'pointer 为操作位置，amount 为放大倍数，镜头自动避开边界',
  loupe: '同源放大窗。把同一个视频同时传到 footage 与此层，用 pointer 跟随细节',
  spotlight: 'pointer 控制高亮位置，size 为半径',
  snippet: 'items 指定每行代码，text 指定文件名',
  karaoke: 'items 指定逐词分组，或按 text 空格分组。starts 指定起点，ends 可指定每词结束。',
  measure: 'dx dy 为长度与方向分量，text 指定显示读数',
  'edit-track': 'items 剪辑名，values 片段时长，images 缩略图。波形为示意',
  trace: 'values 至少两个数据点，items 为横轴等距刻度',
  rank: 'values 非负，标签与数值一一对应，按传入次序排列。轻字重预设中 amount=0 按整数显示',
  ratio: 'values 非负，弧长为各值占总和比例。轻字重预设中 amount=0 按整数显示',
  scope: '3–8 个 0–100 的值',
  steps: '2–6 个步骤，进度随图层时长变化',
  nodes: 'text 输入，items 中间节点，detail 输出',
  matrix: 'amount 为 0–100 的整数百分比',
  meter: 'amount 为 0–100 的整数读数',
  spectrum: 'values 为 0–1 的振幅轮廓，动画按时间驱动，不从声音自动提取',
  caption: 'text 用空格分组，starts 为逐组的秒数',
  'focus-words': 'text 用空格划分焦点',
  compare: '两份素材左右对比，一份时左侧灰度',
  sparks: '短促点击，首次明显亮起在 0.8 秒附近，用 x 和 y 定位',
  pass: '第一张图片作为证件图',
  foil: '默认第六张，传一张可直接指定',
  flipboard: '短标题，建议 8 字以内',
  number: 'text 用数字，detail 为单位',
  globe: 'Natural Earth 陆地点阵',
}
export const slots = { workstation: 1, handset: 1, duet: 2, triptych: 3, planes: 3, portal: 1 }
const extras = {
  'token-stream': ['items', 'values'],
  retrieval: ['items', 'values'],
  attention: ['items', 'values'],
  branch: ['items'],
  patch: ['items'],
  context: ['items', 'values', 'amount'],
  citation: ['items', 'amount'],
  benchmark: ['items', 'values', 'amount'],
  equation: ['items'],
  verbatim: ['bars', 'wave', 'waveStart', 'values'],
  jumpcut: ['bars', 'wave', 'waveStart', 'values', 'starts'],
  pursuit: ['box'],
  inflect: ['amount', 'size', 'weight'],
  'progress-line': ['items', 'starts'],
  locator: ['values'],
  'end-roll': ['items'],
  redact: ['images', 'sourceStart', 'box', 'size'],
  'cursor-zoom': ['images', 'sourceStart', 'amount'],
  planes: ['items'],
  spotlight: ['size'],
  snippet: ['items'],
  karaoke: ['captionStyle', 'items', 'ends', 'starts', 'size', 'weight'],
  measure: ['dx', 'dy'],
  loupe: ['images', 'sourceStart', 'size', 'amount'],
  thread: ['items'],
  torn: ['size'],
  'edit-track': ['images', 'sourceStart', 'items', 'values'],
  ticket: ['images', 'sourceStart', 'amount'],
  refine: ['images', 'sourceStart'],
  checklist: ['items'],
  thinking: ['items'],
  'liquid-level': ['amount'],
  haptic: ['text', 'detail', 'amount'],
  'focus-words': ['starts'],
  flipboard: ['detail'],
  keys: ['items'],
  heart: ['amount'],
  dock: ['items'],
  folder: ['items'],
  'ticker-word': ['items'],
  note: ['dx', 'dy'],
  caption: ['starts'],
  marker: ['stroke'],
  type: ['mode'],
  glyph: ['text'],
  trace: ['values', 'items'],
  rank: ['values', 'items', 'amount'],
  ratio: ['values', 'items', 'amount'],
  scope: ['values', 'items'],
  steps: ['items'],
  nodes: ['items'],
  spectrum: ['values'],
  matrix: ['amount'],
  meter: ['amount'],
}
export const entries = catalog.map((e, i) => {
  const { id, group, alpha } = e
  const defaults = group === 'classic' ? preset(id) : e.defaults
  const controls = [
    ...(defaults.text ? ['text'] : []),
    ...(defaults.detail ? ['detail'] : []),
    ...(extras[id] ?? []),
  ]
  if (group === 'type' && !['seal', 'ticker-word'].includes(id)) controls.push('size')
  if (group === 'type' && id !== 'seal') controls.push('weight')
  if (group === 'studio') {
    controls.push('rig', 'intensity')
    if (!['vault', 'micro-slats', 'drape', 'filament'].includes(id)) controls.push('view')
    if (id === 'alloy-mark') controls.push('svgPath')
    if (id === 'arc-glass' || id === 'alloy-mark') controls.push('finish')
    if (id === 'vault') controls.push('images', 'sourceStart')
    if (alpha) controls.push('transparent')
  }
  if (group === 'cinema') controls.push('seed', 'intensity')
  if (group === 'stage') {
    controls.push('images', 'sourceStart')
    if (slots[id]) controls.push('layers', 'camera')
    if (['workstation', 'duet', 'handset', 'planes', 'louvers', 'portal', 'triptych'].includes(id))
      controls.push('box')
  }
  if (['gallery', 'texture', 'wipe'].includes(group)) controls.push('images', 'sourceStart')
  if (pointer.has(id)) controls.push('pointer')
  if (group === 'field' || (group === 'space' && i < 31)) controls.push('seed', 'intensity')
  if (alpha && group === 'space') controls.push('transparent')
  const preview = 'media/'
  return {
    ...e,
    index: i + 1,
    usage: hints[id] ?? guidance[group],
    controls,
    preview: preview + 'Clips/' + id + '.mp4',
    poster: preview + 'Frames/' + id + '.jpg',
    example: {
      duration: group === 'wipe' ? 1.25 : 4,
      alpha,
      layers: [
        {
          ...e.defaults,
          ...(group === 'classic' && defaults.text ? { text: defaults.text, detail: defaults.detail } : {}),
        },
      ],
    },
  }
})
const byId = new Map(entries.map((e) => [e.id, e]))
export function search(q = '', { group, alpha } = {}) {
  if (group && !groups.includes(group)) throw Error('Unknown group ' + group)
  const terms = q
    .toLowerCase()
    .split(/[，,、\s]+/u)
    .filter(Boolean)
  return entries
    .filter((e) => (!group || e.group === group) && (!alpha || e.alpha))
    .map((e) => {
      const fields = [e.id, e.name, e.keywords, e.reference?.split('/').at(-1) ?? '', e.group, e.usage].map(
        (x) => x.toLowerCase(),
      )
      const score = terms.reduce((s, t) => {
        const direct = Math.max(
          0,
          ...fields.map((f, i) => (f === t ? 100 - i * 7 : f.includes(t) ? 30 - i * 3 : 0)),
        )
        if (direct || t.length <= 2) return s + direct
        const pairs = Array.from(t.matchAll(/(?=([\p{Script=Han}]{2}))/gu), (m) => m[1])
        const hits = pairs.filter((pair) => fields.slice(0, 3).some((v) => v.includes(pair))).length
        return s + Math.min(hits * 4, 18)
      }, 0)
      return { e, score }
    })
    .filter((x) => !terms.length || x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.e)
}
function check(test, x) {
  if (!test(x)) throw Error(ajv.errorsText(test.errors, { separator: '\n', dataVar: 'recipe' }))
}
export function validate(r) {
  check(verify, r)
  if (r.duration * (r.fps ?? 60) < 0.5) throw Error('Duration shorter than one frame')
  if (r.alpha && r.background) throw Error('Remove background from alpha render')
  if (r.audioStart !== undefined && !r.audio) throw Error('audioStart requires audio')
  if (r.tracks && r.audio) throw Error('Use tracks or audio')
  for (const a of r.tracks ?? [])
    if ((a.start ?? 0) >= r.duration || (a.start ?? 0) + (a.duration ?? 0) > r.duration + 1e-6)
      throw Error('audio outside timeline')
  const order = (obj, keys) => {
    for (const k of keys) {
      const a = obj?.[k]
      if (Array.isArray(a) && a.some((v, i) => i && v[0] <= a[i - 1][0]))
        throw Error('Unordered ' + k + ' keys')
    }
  }
  order(r, ['timeMap'])
  if (
    r.timeMap &&
    (r.timeMap[0][0] !== 0 ||
      r.timeMap.some(([t, s], i) => i && s < r.timeMap[i - 1][1] + t - r.timeMap[i - 1][0] - 1e-6))
  )
    throw Error('timeMap must advance through source from edit time 0')
  for (const [name, a] of Object.entries(r.anchors ?? {})) {
    order(a, ['path', 'zoom'])
    if (a.path.some(([, x, y]) => x < 0 || y < 0 || x > 1 || y > 1))
      throw Error('Invalid source coordinate for ' + name)
  }
  const knownAnchors = r.anchors ?? {}
  function checkRig(l) {
    order(l.camera, ['pan', 'zoom', 'pitch', 'yaw', 'roll', 'focus'])
    order(l.light, ['power', 'path'])
    order(l.matte, ['open'])
    order(l, ['depth'])
  }
  const walk = (r, parent = 'root', key = '') => {
    checkRig(r)
    for (const [i, l] of r.layers.entries()) {
      const { id, items, values: v, images } = l,
        e = byId.get(id),
        d = l.duration ?? r.duration - (l.start ?? 0)
      const assert = (ok, msg) => {
        if (!ok) throw Error(`${key}layers[${i}] (${id}) ${msg}`)
      }
      assert(d > 0 && (l.start ?? 0) + d <= r.duration + 1e-6, 'outside timeline')
      checkRig(l)
      if (l.svgPath) assert(id === 'alloy-mark', 'svgPath requires alloy-mark')
      if (l.anchor) {
        assert(Object.hasOwn(knownAnchors, l.anchor), 'unknown anchor ' + l.anchor)
        assert(!l.path && !l.pointer, 'anchor supplies its own path or pointer')
        assert(id !== 'redact', 'redact uses an explicit pointer on the unprojected media source')
        if (id === 'cursor-zoom') assert(!l.amount, 'use anchor.zoom to control tracking magnification')
        if (['footage', 'cursor-zoom'].includes(id))
          assert(
            !l.rig && !l.scale && !l.rotation && !l.zoom && !l.turn && l.x === undefined && l.y === undefined,
            'use anchor.zoom to reframe source footage',
          )
      }
      if (l.rig) {
        order(
          l.rig,
          Object.keys(l.rig).filter((k) => k !== 'take' && k !== 'atlas'),
        )
        if (l.rig.atlas) assert(id === 'vault', 'rig.atlas requires vault')
        if (l.rig.take) assert(l.rig.take[0] + d <= l.rig.take[1] + 1e-6, 'rig.take exceeds the shared take')
      }
      for (const k of ['rig', 'finish', 'view'])
        if (l[k] !== undefined)
          assert(
            (id === 'footage' && l.rig && k !== 'finish') ||
              e?.controls.includes(k) ||
              registered.includes(id),
            'unsupported ' + k,
          )
      if (id === 'vault' && images) assert(images.length === 1, 'use one image or video atlas')
      if (l.view === 'set') assert(!r.alpha && !l.transparent, 'the set view requires a background')
      if (l.slot !== undefined) assert(l.slot < (slots[parent] ?? 0), 'invalid slot for ' + parent)
      if (l.layers) {
        assert(id === 'stack' || slots[id], 'layers need stack or a container')
        walk(
          { duration: d, layers: l.layers, alpha: id === 'stack' && r.alpha },
          id,
          key + 'layers[' + i + '].',
        )
      }
      if (id === 'stack') assert(l.layers, 'stack requires layers')
      if (l.waveStart !== undefined) assert(l.wave, 'waveStart needs wave')
      if (l.bars || l.wave) assert(!l.values && !(l.wave && l.bars), 'choose a single waveform source')
      if (id === 'token-stream' && v) assert(items?.length === v.length, 'supply a token label per ID')
      if (id === 'attention' || id === 'retrieval') {
        const n = items?.length ?? (id === 'retrieval' ? 6 : 5)
        assert(
          n <= 8 &&
            (!v || (v.length === (id === 'attention' ? n * n : n) && v.every((x) => x >= 0 && x <= 1))),
          'invalid weight dimensions or range',
        )
      }
      if (id === 'context' || id === 'benchmark') {
        const n = items?.length ?? 4
        assert(
          n <= 6 && (!v || (v.length === n * (id === 'context' ? 1 : 2) && v.every((x) => x >= 0))),
          'invalid grouped data',
        )
        assert(!items || v || items.length === 4, 'supply values with custom groups')
        if (id === 'context')
          assert(
            (l.amount ?? Infinity) >= (v ?? [2100, 8900, 3370, 1300]).reduce((a, b) => a + b, 0) &&
              (l.amount ?? 1) > 0,
            'invalid capacity',
          )
        if (id === 'benchmark' && v)
          assert(
            v.every((x, i) => i % 2 || (x >= v[i + 1] && x + v[i + 1] <= (l.amount ?? Infinity))) &&
              v.some((x) => x > 0),
            'intervals must fit range',
          )
      }
      if (id === 'progress-line' && l.starts)
        assert(
          l.starts[0] === 0 && l.starts.length === (items?.length ?? 4) && l.starts.at(-1) < d,
          'one start per chapter from zero',
        )
      if (id === 'focus-words' && l.starts) {
        const text = (l.text ?? e.defaults.text).trim()
        const words = /\s/u.test(text) ? text.split(/\s+/u) : glyphs(text)
        assert(
          l.starts.length === words.length && l.starts.at(-1) < d,
          'supply one start per word inside layer',
        )
      }
      if (id === 'jumpcut' && l.starts)
        assert(l.starts.length === 2 && l.starts[1] < d, 'give an interval within the clip')
      if (id === 'cursor-zoom') assert((l.amount ?? 2) >= 1, 'zoom below 1')
      if (id === 'locator' && v)
        assert(
          v.length === 4 && v.every((x, i) => Math.abs(x) <= (i % 2 ? 90 : 180)),
          'expected two lon/lat pairs',
        )
      if (r.alpha || l.transparent)
        assert(
          (e?.alpha || registered.includes(id) || ['label', 'mark', 'stack', 'footage'].includes(id)) &&
            l.transparent !== false,
          'requires an effect supporting alpha',
        )
      if (l.pointer)
        assert(
          registered.includes(id) || pointer.has(id),
          'does not use pointer. Use path for layer placement.',
        )
      for (const k of ['path', 'pointer', 'starts', 'zoom', 'turn']) {
        const a = l[k]?.map((x) => (Array.isArray(x) ? x[0] : x))
        if (a)
          assert(
            a.every((s, j) => !j || s > a[j - 1]),
            k + ' times must strictly increase',
          )
      }
      if (l.sourceStart !== undefined) assert(images, 'sourceStart requires images')

      if (id === 'x:ray' || id === 'x:edition')
        assert(
          (l.amount ?? 1.5) >= 1 && (!v || (v.length === 1 && v[0] > 0 && v[0] < 90)),
          'expected an index ≥1 and an incident angle between 0 and 90°',
        )
      if (id === 'label') assert(l.text, 'requires text')
      if (id === 'footage') assert(images?.length === 1, 'needs exactly one image or video')
      if (images && id !== 'footage' && !registered.includes(id)) {
        assert(e?.controls.includes('images'), 'does not accept images')
        if (e.group === 'wipe' || id === 'louvers')
          assert(images.length === 2, 'needs two media files when overriding demo assets')
        if (e.group === 'texture' || ['ticket', 'loupe', 'refine', 'cursor-zoom', 'redact'].includes(id))
          assert(images.length === 1, 'needs one media file')
      }
      for (const field of [
        'values',
        'items',
        'starts',
        'ends',
        'amount',
        'stroke',
        'mode',
        'dx',
        'dy',
        'wave',
        'waveStart',
        'bars',
        'box',
      ])
        if (l[field] !== undefined)
          assert(
            (id === 'footage' && l.rig && field === 'box') ||
              registered.includes(id) ||
              e?.controls.includes(field),
            'does not use ' + field,
          )
      if (id === 'number' && l.text) assert(Number.isFinite(Number(l.text)), 'text must be numeric')
      if (['karaoke', 'caption'].includes(id) && l.starts)
        assert(
          l.starts.length ===
            (l.items ?? parseCaption(l.text ?? e.defaults.text ?? preset('caption').text)).length &&
            l.starts.at(-1) < d,
          'supply one start per word inside layer',
        )
      if (l.captionStyle) assert(id === 'karaoke', 'captionStyle requires karaoke')
      if (l.ends)
        assert(
          id === 'karaoke' &&
            l.starts &&
            l.ends.length === l.starts.length &&
            l.ends.every((end, i) => end > l.starts[i] && end <= (l.starts[i + 1] ?? d) + 1e-6),
          'supply one end per word inside its interval',
        )
      if (id === 'edit-track' && v)
        assert(
          v.every((x) => x > 0) && (!items || items.length === v.length),
          'use positive clip durations, one per label',
        )
      if (id === 'loupe' && l.amount !== undefined) assert(l.amount > 0, 'positive magnification required')
      if (id === 'trace' && v) assert(v.length >= 2, 'at least 2 data points')
      if (['ratio', 'rank', 'scope'].includes(id)) {
        const n = v?.length ?? { ratio: 4, rank: 5, scope: 6 }[id]
        assert(n < 9 && (!items || items.length === n), 'supply matching labels, up to eight values')
        if (v)
          assert(
            v.every((x) => x >= 0),
            'non-negative values required',
          )
        if (id === 'scope') assert(n >= 3 && (!v || v.every((x) => x <= 100)), 'requires 3–8 values in 0–100')
        if (id === 'ratio' && v)
          assert(
            v.some((x) => x > 0),
            'total must be positive',
          )
      }
      if (id === 'spectrum' && v)
        assert(
          v.every((x) => x >= 0 && x <= 1),
          'amplitude outside 0–1',
        )
      if (id === 'steps' && items) assert(items.length >= 2 && items.length <= 6, 'use 2–6 steps')
      if (id === 'nodes' && items) assert(items.length <= 6, 'up to six routing nodes')
      if (['meter', 'matrix', 'liquid-level'].includes(id) && l.amount !== undefined)
        assert(Number.isInteger(l.amount) && l.amount >= 0 && l.amount <= 100, 'expected integer 0–100')
    }
  }
  walk(r)
  return r
}
export function plan(brief) {
  check(verifyBrief, brief)
  const { shots, $schema, ...settings } = brief
  const layers = []
  let duration = 0
  for (const shot of shots) {
    for (const {
      query,
      group,
      id,
      start = 0,
      duration: len = shot.seconds - start,
      ...layer
    } of shot.layers) {
      if (start + len > shot.seconds + 1e-6) throw Error('Layer exceeds shot length')
      const resolved = id ?? search(query, { group, alpha: settings.alpha })[0]?.id
      if (!resolved) throw Error('No match for ' + query)
      if (group && byId.get(resolved)?.group !== group) throw Error('Wrong group for ' + resolved)
      layers.push({
        id: resolved,
        ...layer,
        start: +(duration + start).toFixed(8),
        duration: +len.toFixed(8),
      })
    }
    duration += shot.seconds
  }
  return validate({ ...settings, duration: +duration.toFixed(8), layers })
}
export async function indexCatalog() {
  await mkdir('agent', { recursive: true })
  for (const [name, doc] of Object.entries({
    catalog: entries,
    'recipe.schema': schema,
    'brief.schema': briefSchema,
    'project.schema': projectSchema,
  }))
    await writeFile('agent/' + name + '.json', JSON.stringify(doc, null, 2) + '\n')
}
