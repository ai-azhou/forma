import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
import { descriptions } from './copy.mjs'
import assert from 'node:assert/strict'
const json = (f) => JSON.parse(readFileSync(f, 'utf8'))
export const groups = {
  field: ['光场与背景', 'Light fields'],
  space: ['空间形态', 'Spatial forms'],
  type: ['动态排版', 'Kinetic type'],
  interaction: ['交互反馈', 'Interactions'],
  gallery: ['图片编排', 'Galleries'],
  texture: ['材质与纹理', 'Textures'],
  wipe: ['镜头转场', 'Transitions'],
  data: ['数据图表', 'Data graphics'],
  classic: ['基础包装', 'Essentials'],
  micro: ['细节动效', 'Microinteractions'],
  annotation: ['画面标注', 'Annotations'],
  cinema: ['电影光效', 'Cinematic light'],
  stage: ['画面容器', 'Containers'],
  intelligence: ['AI 讲解', 'AI concepts'],
  editorial: ['剪辑与口播', 'Editorial'],
  studio: ['三维摄影棚', 'Studio'],
  camera: ['摄影机', 'Camera'],
  light: ['灯光与材质', 'Lighting'],
  composite: ['构图与合成', 'Compositing'],
  timing: ['时间与字幕', 'Timing'],
  delivery: ['风格与交付', 'Delivery'],
}
const paired = {
  'space/type': ['空间与排版', 'Space & type'],
  'type/interaction': ['排版与交互', 'Type & interaction'],
  'texture/wipe': ['纹理与转场', 'Textures & transitions'],
}
const extras = [
  ['camera-pan', '平移推近', '沿指定画面路径改变取景范围'],
  ['rack-focus', '焦点转移', '把清晰区域从前景移到远处'],
  ['orbit-camera', '环绕运镜', '围绕主体改变拍摄角度'],
  ['three-point', '三点布光', '调节主光补光与轮廓光的比例'],
  ['light-sweep', '移动光源', '让高光掠过物体的曲面'],
  ['finishes', '表面材质', '在相同轮廓上比较不同材质'],
  ['screen-stack', '嵌套画面', '让字幕和视频一起跟随屏幕'],
  ['matte', '动态遮罩', '改变开口范围逐步露出底图'],
  ['shared-anchor', '共享锚点', '让标注和底片共用同一条轨迹'],
  ['easing', '速度曲线', '比较匀速与缓入缓出的节奏'],
  ['word-timing', '逐词对齐', '用每个词的起止时间控制填色'],
  ['take', '连续镜头', '跨越两层画面延续同一段运镜'],
  ['design', '设计变量', '替换字色和底色以匹配频道风格'],
  ['variants', '画幅适配', '为横竖两种构图分别安排标题'],
  ['alpha', '透明分轨', '分离字幕与底图供后期叠加'],
]
export const base = 'film/v7/catalog/',
  cache = base + '.tmp/',
  out = 'output/V7/'
mkdirSync(cache, { recursive: true })
mkdirSync(out, { recursive: true })
export const clipFor = (e) => (e.index > 189 && !existsSync(e.clip) ? 'media/Clips/' + e.id + '.mp4' : e.clip)
const fx = json('agent/catalog.json').map(({ index, id, name, group }) => ({
  index,
  id,
  name,
  group,
  description: descriptions[id],
  clip: 'media/Clips/' + id + '.mp4',
}))
assert.equal(fx.length, 189)
export const features = extras.map(([id, name, description], i) => ({
  index: 190 + i,
  id,
  name,
  description,
  group: ['camera', 'light', 'composite', 'timing', 'delivery'][Math.floor(i / 3)],
  clip: cache + id + '.mp4',
}))
export const items = fx.concat(features)
assert.equal(new Set(items.map((i) => i.description)).size, items.length)
assert.equal(new Set(items.map((i) => i.id)).size, items.length)
export const chapters = Array.from({ length: 68 }, (_, p) => {
  const row = items.slice(p * 3, p * 3 + 3)
  const categories = [...new Set(row.map((e) => e.group))]
  const [title, english] = categories.length === 1 ? groups[categories[0]] : paired[categories.join('/')]
  return {
    page: p + 1,
    start: p * 6,
    end: p * 6 + 6,
    title,
    english,
    ids: row.map((e) => e.id),
    groups: categories,
    items: row.map(({ clip, ...e }) => e),
  }
})
export function metadata() {
  writeFileSync(
    out + 'chapters.json',
    JSON.stringify({ fps: 50, duration: 408, frames: 20400, chapters }, null, 2) + '\n',
  )
}
export const dimensions = {
  Wide: { w: 1920, h: 1080, pw: 544, ph: 306, x: 96, y: 340, dx: 592, dy: 0 },
  Tall: { w: 1080, h: 1920, pw: 768, ph: 432, x: 156, y: 164, dx: 0, dy: 570 },
}
const sans = readFileSync('fonts/geist.woff2').toString('base64'),
  mono = readFileSync('fonts/mono.woff2').toString('base64')
export async function plates(pages, formats) {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROME
      ? { executablePath: process.env.CHROME }
      : existsSync('/Applications/Google Chrome.app')
        ? { channel: 'chrome' }
        : {}),
  })
  try {
    const tab = await browser.newPage()
    await tab.evaluate(
      async ([sans, mono]) => {
        for (const [family, data] of [
          ['Geist', sans],
          ['Mono', mono],
        ]) {
          const f = new FontFace(family, 'url(data:font/woff2;base64,' + data + ')', { weight: '100 900' })
          document.fonts.add(await f.load())
        }
        await document.fonts.ready
      },
      [sans, mono],
    )
    for (const format of formats)
      for (const page of pages) {
        const file = cache + format + page + '.png'
        const png = await tab.evaluate(
          ([chapter, dim]) => {
            const { w, h, pw, ph, x, y, dx, dy } = dim
            const tall = h > w
            const canvas = document.createElement('canvas')
            canvas.width = w
            canvas.height = h
            const ctx = canvas.getContext('2d')
            const ink = '#f1f1f3',
              muted = '#929299',
              light = '#c1c1c8'
            const fill = (x, y, w, h, c) => {
              ctx.fillStyle = c
              ctx.fillRect(x, y, w, h)
            }
            fill(0, 0, w, h, '#101013')
            function type(
              str,
              x,
              y,
              size,
              weight,
              color = ink,
              spacing = -0.035,
              align = 'left',
              max = w,
              face = 'Geist',
            ) {
              ctx.font =
                weight +
                ' ' +
                size +
                'px ' +
                face +
                ', "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC",sans-serif'
              ctx.letterSpacing = spacing * size + 'px'
              ctx.textAlign = align
              ctx.fillStyle = color
              const width = ctx.measureText(str).width
              if (width > max) throw Error(str + ' requires ' + width + ' of ' + max)
              ctx.fillText(str, x, y)
              return width
            }
            function brand(x, y, size) {
              ctx.save()
              ctx.translate(x, y)
              ctx.scale(size / 100, size / 100)
              ctx.fillStyle = ink
              for (let i = -1; i <= 1; i++) {
                ctx.save()
                ctx.translate(50 + 24 * i, 50)
                ctx.rotate((24 * Math.PI) / 180)
                ctx.translate(-50, -50)
                ctx.fill(new Path2D('M41 31 Q41 12 60 8 L60 69 Q60 88 41 92 Z'))
                ctx.restore()
              }
              ctx.restore()
            }
            const count = String(chapter.page).padStart(2, '0')
            if (tall) {
              type(chapter.title, x - 2, 108, 58, 375, ink, -0.032)
              type(count, x + pw - 75, 99, 30, 400, light, -0.04, 'right', 80, 'Mono')
              type('/ 68', x + pw, 99, 27, 380, muted, -0.045, 'right', 75, 'Mono')
            } else {
              brand(92, 74, 44)
              type('Forma', 145, 110, 36, 465, ink, -0.062)
              type('Motion', 251, 110, 36, 360, light, -0.06)
              type(chapter.page > 63 ? '制作框架' : '组件目录', 1597, 108, 26, 360, muted, 0)
              type(count, 1731, 108, 27, 430, ink, -0.04, 'left', 50, 'Mono')
              type('/ 68', 1826, 108, 25, 390, muted, -0.045, 'right', 70, 'Mono')
              const n = type(chapter.title, 91, 255, 80, 370, ink, -0.048)
              type(chapter.english, 91 + n + 34, 251, 39, 350, muted, -0.045)
            }
            chapter.items.forEach(({ index, name, description, id, group }, i) => {
              const a = x + i * dx,
                b = y + i * dy
              fill(a - 1, b - 1, pw + 2, ph + 2, '#323237')
              fill(a, b, pw, ph, '#0b0b0e')
              const number = String(index).padStart(3, '0')
              if (tall) {
                type(name, a, b + 485, 39, 390, ink, -0.027, 'left', 315)
                type(number + '   ' + id, a, b + 526, 23, 370, muted, -0.024, 'left', 310, 'Mono')
                type(description, a + 316, b + 494, 31, 350, light, -0.008, 'left', 452)
              } else {
                const ref = type(
                  number + '   ' + id,
                  a,
                  b + ph + 63,
                  23,
                  370,
                  muted,
                  -0.024,
                  'left',
                  410,
                  'Mono',
                )
                if (chapter.groups.length > 1)
                  type(group, a + pw, b + ph + 63, 22, 355, muted, -0.018, 'right', pw - ref - 20, 'Mono')
                type(name, a - 2, b + ph + 148, 52, 395, ink, -0.035, 'left', pw)
                type(description, a, b + ph + 214, 32, 355, light, -0.008, 'left', pw)
              }
            })
            if (!tall) {
              fill(x, 983, w - 2 * x, 1, '#313136')
              fill(x, 983, ((w - 2 * x) * chapter.page) / 68, 1, '#a6a6b2')
            }
            return canvas.toDataURL('image/png').split(',')[1]
          },
          [chapters[page - 1], dimensions[format]],
        )
        writeFileSync(file, Buffer.from(png, 'base64'))
      }
  } finally {
    await browser.close()
  }
}
