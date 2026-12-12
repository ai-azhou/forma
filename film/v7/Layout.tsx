import { createContext, useContext, type ComponentProps } from 'react'
import { abs, mid, layer, white, ink, font, Mark, ease, Fx as Base, Legend as Old } from '../v6/Layout'
export * from '../v6/Layout'
export const Edition = createContext({ tall: false, zh: true })
export const useFrame = () => useContext(Edition)
const names: Record<string, string> = {
  Camera: '运镜',
  Light: '布光',
  Backgrounds: '动态背景',
  Typography: '动态排版',
  Textures: '材质',
  Transitions: '转场',
  Containers: '容器',
  Touch: '触感',
  Pointers: '指针',
  Information: '信息图形',
  'Lens Stack': '电影镜组',
  'Orbit   /   Focus': '环绕与对焦',
  'Rack focus': '焦点转移',
  'Depth of Field': '分层景深',
  'Rim light': '轮廓光',
  'Key light': '主光',
  'Fill light': '补光',
  'Soft studio': '柔光摄影棚',
  'Three lights   /   One mark': '三点布光',
  Silk: '丝绸光场',
  'Grain Gradient': '颗粒渐变',
  Ferrofluid: '磁性流体',
  Opal: '蛋白石',
  'Silver Beams': '银色光束',
  'Chromatic Lens': '色散透镜',
  Outline: '轮廓描边',
  Pressure: '感应字重',
  Hinge: '逐字翻入',
  Iridium: '金属字面',
  Flipboard: '机械翻牌',
  'Micro Slats': '翻片点阵',
  'Arc Type': '曲线排字',
  'Word Focus': '逐词调焦',
  'Fluted Glass': '长虹玻璃',
  Etching: '铜版雕刻',
  Risograph: '双色套印',
  Halftone: '网点印刷',
  Shutter: '旋转快门',
  Frost: '毛玻璃扫过',
  Liquify: '液体置换',
  Portal: '圆形开窗',
  Triptych: '三联画',
  Planes: '空间分层',
  Louvers: '百叶翻转',
  'Proof Sheet': '接触印样',
  'Depth Deck': '景深卡组',
  Fan: '扇形展开',
  'Holographic Foil': '全息卡片',
  Mosaic: '动态拼贴',
  'Haptic Ring': '触觉刻度环',
  Rocker: '双态按键',
  Peel: '贴纸卷边',
  'Liquid Dots': '融合光点',
  Ribbon: '惯性丝带',
  'Tracking Box': '随动定位框',
  Loupe: '跟随放大窗',
  'Cursor Zoom': '光标聚焦',
  Inflect: '重音切片',
  'Token Stream': '分词流',
  'Motion Curve': '运动曲线',
  'Bar Chart': '横向排名',
  Matrix: '单位矩阵',
  Ratio: '弧段分布',
  Equation: '公式推导',
}
export const cjk = (size: number, weight = 335) => ({
  ...font(size, weight, 0.014),
  fontFamily: '"PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif',
  fontSynthesis: 'none' as const,
  lineHeight: 1.24,
})
export function Chapter({
  name,
  size,
  align = 'center',
}: {
  name: string
  size: number
  align?: 'left' | 'center'
}) {
  const { zh, tall } = useFrame()
  if (!zh)
    return <div style={font(Math.min(size, (tall ? 1470 : 2500) / name.length), 351, -0.065)}>{name}</div>
  return (
    <div style={{ textAlign: align }}>
      <div style={cjk(size, 300)}>{names[name]}</div>
      <div
        style={{
          ...font(Math.max(tall ? 40 : 38, size * 0.22), 359, -0.027),
          opacity: 0.76,
          marginTop: size * 0.11,
          letterSpacing: '-.021em',
        }}
      >
        {name}
      </div>
    </div>
  )
}
export function Legend({ t, title, series, fg = white }: ComponentProps<typeof Old>) {
  const { tall, zh } = useFrame()
  if (!tall && !zh) return <Old t={t} title={title} series={series} fg={fg} />
  const edge = tall ? 72 : 90,
    y = tall ? 1656 : 919
  function signature(key: string, right = false) {
    const cn = names[key]
    if (!cn) throw Error('Missing translation ' + key)
    return (
      <div style={{ textAlign: right ? 'right' : 'left' }}>
        {zh && <div style={cjk(tall ? 45 : 38, 408)}>{cn}</div>}
        <div
          style={{
            ...font(zh ? (tall ? 29 : 25) : tall ? 37 : 34, 376, -0.018),
            opacity: zh ? 0.78 : 1,
            marginTop: zh ? 7 : 0,
          }}
        >
          {key}
        </div>
      </div>
    )
  }
  return (
    <div style={{ ...layer, color: fg, opacity: 0.97 }}>
      <div
        style={{
          ...abs(edge, y),
          display: 'flex',
          gap: tall ? 21 : 24,
          alignItems: 'flex-start',
          translate: -42 * (1 - ease(t, 1.94)) + 1.8 * t + 'px 0',
        }}
      >
        <div style={{ marginTop: 3 }}>
          <Mark size={tall ? 54 : 45} />
        </div>
        {signature(title)}
      </div>
      {series && <div style={{ position: 'absolute', right: edge, top: y }}>{signature(series, true)}</div>}
    </div>
  )
}
export function Fx(props: ComponentProps<typeof Base>) {
  const { tall } = useFrame()
  return <Base {...props} w={tall ? 1080 : 1920} h={tall ? 1920 : 1080} />
}
