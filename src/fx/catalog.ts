import { overlayIds, sceneIds, isOverlay } from '../Clip.js'
import type { Layer } from './types.js'
export type Group =
  | 'studio'
  | 'field'
  | 'space'
  | 'type'
  | 'interaction'
  | 'gallery'
  | 'texture'
  | 'wipe'
  | 'data'
  | 'classic'
  | 'micro'
  | 'annotation'
  | 'cinema'
  | 'stage'
  | 'intelligence'
  | 'editorial'
export type Entry = {
  id: string
  name: string
  group: Group
  alpha: boolean
  reference?: string
  keywords: string
  defaults: Layer
}
const prefixes: Record<string, string> = {
  mi: 'reactbits.dev/micro/',
  bg: 'reactbits.dev/backgrounds/',
  ty: 'reactbits.dev/text-animations/',
  co: 'reactbits.dev/components/',
  an: 'reactbits.dev/animations/',
  hx: 'horizonx.so/tools/',
  tx: 'horizonx.so/textures/',
}
export const catalog: Entry[] = []
function add(group: Group, alpha: boolean, lines: string) {
  for (const line of lines.trim().split('\n')) {
    const [id, name, source, hex, keywords, text, detail] = line.split('|')
    const [site, slug] = source.split('/')
    catalog.push({
      id,
      name,
      group,
      alpha,
      reference: prefixes[site] ? 'https://' + prefixes[site] + (slug || id) : undefined,
      keywords,
      defaults: { id, color: '#' + hex, ...(text ? { text } : {}), ...(detail ? { detail } : {}) },
    })
  }
}
add(
  'field',
  false,
  `
pillar|体积光柱|bg/light-pillar|d598ff|光束 能量 聚合 启动 魔法
prism|三棱光谱|bg|8edbff|折射 演进 空间 未来 透明
silk|褶皱绸缎|bg|7752ff|奢侈品 柔和 布料 紫
aurora|极光帘|bg|21ffa9|北欧 天空 氛围 空白
rays|天光散射|bg/light-rays|e6edff|神圣 展台 开场 聚光
veil|暗紫光幕|bg/dark-veil|7620ed|神秘 渐变 深色
scanroom|扫描空间|bg/grid-scan|7fc4ff|隧道 网格 空间 透视
orb|光环呼吸|bg|59bcff|语音 助手 听觉 AI
beams|分段银光|bg|f5f5ff|反射 条纹 材料
galaxy|跃迁星野|bg|cfebff|宇宙 夜空 星星 空间
blinds|渐变百叶|bg/gradient-blinds|542eff|折射 紫 渐变 栅格
ferro|磁流体|bg/ferrofluid|b3c9ff|磁性 波动 黑金属 表面
terrain|等高山脊|bg/topography|72a9f9|地图 地形 数据 波峰
lightning|分形闪电|bg|5e8aff|电流 能量 冲击
opal|珠光薄膜|bg/iridescence|62e3ff|虹彩 浅色 梦幻 水
express|霓虹高速|bg/hyperspeed|2cdbff|加速 赛道 速度 交通
grainfield|颗粒渐变|bg/grainient|ff690c|暖色 海报 橙色 噪点
ripple|波纹网格|bg/ripple-grid|c0daff|脉冲 弹性 极简
chrome|液态铬|bg/liquid-chrome|ffffff|银 金属 液体 对比
burst|棱镜放射|bg/prismatic-burst|b56dff|爆发 光束 速度
ascii|字符天幕|bg/gradient-ascii|59c7ff|计算机 字符 编码
terminal|故障终端|bg/faulty-terminal|91ff90|复古 显示器 像素 扫描
rings|同心涟漪|bg/magic-rings|723eff|声波 无线 感知
radar|雷达扫描|bg|15fb96|定位 搜索 信号`,
)
add(
  'space',
  false,
  `
lens|水晶色散球|hx/chromatic-orb|bbd8ff|玻璃 折射 透明
foldball|钴蓝折叠球|hx/cobalt-sphere|173aff|蓝色 丝缎 材质 立体
crystal|烟晶方块|hx/crystal-cube|b3caf9|玻璃 透射 立方体
plasma|等离子核心|hx/plasma-orb|61bdff|AI 能源 核心 助手
eclipse|引力透镜|hx/cinematic-black-hole|ffc893|黑洞 宇宙 天体 吸积盘
planet|星球日出|hx/planetrise|a589ff|星球 大气 希望 发布
arcs|波弧交汇|hx/wave-arcs|eeeeff|数据 连线 交互
wavecube|波动体素|hx/blue-wave-cube|00a8ff|体素 粒子 方块 计算
glyph|字符球|hx/glyph-sphere|ffffff|编码 文字 字符 粒子
winding|螺旋点阵|hx/particle-winding|38efff|绕线 螺旋 轨道 点
globe|陆地点阵|hx/dotted-globe|c3d1e6|地球 海外 全球 分布`,
)
add(
  'type',
  true,
  `
focus-words|逐词调焦|ty/true-focus|a387ff|关键词 虚焦 切换|True Focus
flipboard|机械翻牌|ty/split-flap-text|ff6b44|机场 翻转 公布 结果|TAKE OFF
tech-type|字形测量|ty/tech-text|91ccff|测量 字符 设计 扫描|Forma Type
depth|挤出立体字|ty/depth-text|9262fb|3D 阴影 纵深|Elevate
hinge|铰链折字|ty/fold-text|fc5732|入场 逐字 折叠|折叠空间
outline|路径描字|ty/stroke-text|b0f6ec|标题 轮廓 描边|Outline
aftertype|轮廓回声|ty/echo-text|9d88ff|残影 速度 轮廓|Echo
graphed|粒子成字|ty/particle-text|ff7737|吸附 文字 聚拢 解构|Particles
pressure|字重感应|ty/text-pressure|c6fe67|变量 字重 悬停|PRESSURE
arc-type|曲线跑马灯|ty/curved-loop|ffffff|循环 滚动 标语|MAKE IT MOVE
glitch|通道错位|ty/glitch-text|0cfafd|故障 信号 RGB|Glitch
glyphline|字符成像|ty/ascii-text|33fff2|复古 终端 文字|SIGNAL
seal|圆形字章|ty/circular-text|fc6635|贴纸 徽章 旋转|FORMA MOTION
mirror-type|流彩字面|ty/gradient-text|73d6ff|渐变 光泽 标题|Spectrum
iridium|镀铬字面|an/metallic-paint|bdc7f8|金属 倒影 标志|Iridium
ink-reveal|逐字点墨|ty/scroll-reveal|f75b30|光标 揭示 口播|代码改变画面
ticker-word|弹性换词|ty/rotating-text|3d4bff|轮换词 强调 口播|设计|动效
drop-type|重力落字|ty/falling-text|ffffff|坠落 分解 破碎|Gravity`,
)
add(
  'interaction',
  true,
  `
assistant|光核输入条|hx/assistant-pill|7dccff|AI 生成 输入 语音|想要一束什么样的光？
effort|玻璃推杆|hx/effort-slider-glass|ff997d|滑块 强度 调节|推理强度|深度
keys|背光键帽|hx/glass-keys|52bdff|快捷键 键盘 触发
electric|电弧边框|an/electric-border|abf4ff|强调 发光 抖动|High voltage
laser|激光汇聚|an/laser-flow|8087ff|照亮 发布 高亮|Light engine
target|吸附准星|an/target-cursor|f9fbff|悬停 按钮 光标|Explore
sparks|点击火花|an/click-spark|ff8055|点击 星芒 反馈
dock|磁吸程序坞|co/dock|3185ff|工具 集合 切换
folder|弹出文件夹|co/folder|237bff|整理 归档 文件|Footage
haptic|触觉刻度环|hx/loader-haptic-ring|e6eeff|加载 环形 进度
scan|面容扫光|hx/loader-face-id-scan|65fab9|解锁 扫描 对勾
ribbon|惯性丝带|an/ribbons|82dcff|鼠标 拖尾 流线
liquid-dots|融合光点|an/meta-balls|a693ff|粘性 粒子 聚合
crosshair|坐标瞄点|an/crosshair|ff6334|定位 标注 坐标
command|命令行提示|hx/ai-prompt-composer|8afed5|编程 演示 打字|render --fps 60|Export complete
heart|点赞回弹|hx/hover-burst|ff425f|点赞 互动 计数 反馈`,
)
add(
  'gallery',
  true,
  `
orbit-deck|图像公转|hx/pulse-orbit|ff7242|照片 环绕 展示 循环
spiral|螺旋画廊|hx/spiral-flux|efefef|立体 螺旋 照片 作品
accordion|折叠相册|co/accordion-gallery|eeeeee|滑动 展开 案例
mosaic|纵深拼贴|hx/gallery-depth|ffffff|作品墙 纵深 拼图
tunnel|穿越阵列|hx/grid-tunnel|ffffff|相片 隧道 穿越
fan|扇形展开|co/bounce-cards|ffffff|照片 展开 合辑
depth-deck|景深轮播|co/depth-carousel|ffffff|景深 案例 相册
pass|吊绳工牌|co/lanyard|e7e7e7|身份 人物 名卡|Forma|CREATOR
foil|全息卡片|co/holo-card|dbccff|全息 折射 闪卡|Spectral|LIMITED SERIES
swap|卡片置换|co/card-swap|ffffff|切换 作品 案例
compare|拉杆对比|hx/comparison-slider|ffffff|前后 对照 变换|原图|处理后
image-trail|鼠标图片拖尾|an/image-trail|ffffff|照片 路径 拖尾 甩出`,
)
add(
  'texture',
  false,
  `
fluted|长虹折射|tx/fluted-glass|bfd4ff|磨砂 玻璃 条纹 折射
dots|网点印刷|tx/halftone-generator|ff7146|波普 漫画 印刷
crt|显像管|tx/crt-filter|21f3f3|怀旧 录像 电子 噪声
riso|双色套印|tx/riso-offset|f12a6a|纸张 印刷 复古
slit|狭缝扫描|tx/slit-scan|94cbff|扭曲 扫描 流动
thermal|热成像|tx/thermal|ff5600|伪色 热量 温度
etch|铜版雕刻|tx/engraving|36281d|素描 雕刻 黑白
glass|玻璃放大镜|co/fluid-glass|a2dafa|放大 透镜 指示 局部
blueprint|工程蓝图|tx/blueprint|1256cf|边缘 线稿 工艺 结构
vhs|磁带掉帧|tx/vhs-tracking|ffa1bf|噪声 条带 信号 失真`,
)
add(
  'wipe',
  false,
  `
pixels|像素翻转|an/pixel-transition|ff612d|像素 随机 替换
curtain|竖帘开场|hx/hover-curtain|ffffff|帷幕 揭开 转场
liquify|液体置换|hx/liquid-reveal|ffffff|溶解 融化 切换
zoom-rgb|通道推镜|hx/channel-zoom|ffffff|缩放 色散 变焦
burn|漏光灼烧|tx/light-leak|ff5f17|胶片 过曝 暖色
shutter|旋转快门|hx/hover-shutter|ffffff|镜头 快门 扇叶
dither|网屏显影|an/halftone-reveal|ffffff|圆点 显影 扩散
frost|毛玻璃扫过|an/gradual-blur|bfe4ff|失焦 朦胧 替换`,
)
add(
  'data',
  true,
  `
trace|趋势追踪|–|a8ffba|折线图 变化 增长 曲线 趋势 数据|Watch time|h
rank|横向排名|–|ff6538|排行 柱状图 比较 对比 评测|Share|%
ratio|弧段分布|–|b9a0ff|饼图 份额 占比 环图 百分比|Storage|GB
nodes|信号路由|–|81baff|连接 网络 链路 架构 分支|Source|Master
spectrum|环形频谱|–|ff6a45|音频 音乐 律动 节奏 模拟声波|Audio
steps|里程节点|–|95f5da|流程 进度 阶段 步骤 过程
matrix|单位矩阵|–|ffbc66|百分比 网格 点阵 单位 比例|Completion
scope|多轴能力图|–|b49aff|雷达图 能力 分数 属性 评测
meter|弧形仪表|–|d4fa54|表盘 数值 指针 速度 性能 仪表盘|Throughput|Mb/s`,
)
const classicNames = [
  '署名条',
  '引线标注',
  '取景强调',
  '手绘记号',
  '点击指针',
  '同步字幕',
  '冲击花字',
  '动感大字',
  '数字滚动',
  '章节标题',
  '语音波形',
  '双态切换',
  '熔融金属',
  '蓝缎',
  '橙色粒子',
  '脉冲',
  '粒子潮汐',
  '环绕粒子',
]
const classicHints = [
  '名字 身份 口播',
  '注释 标注 解释',
  '定位 框选 标注',
  '画圈 下划线 箭头',
  '光标 点击',
  '逐词 字幕 卡点',
  '重点 强调',
  '焦点 大标题',
  '增长 数字',
  '章节 分段',
  '音频 声波',
  '开关 切换',
  '银色 液态',
  '蓝色 丝带',
  '橙色 空间',
  '光束 脉冲',
  '波动 流动',
  '轨道 扭结',
]
;[...overlayIds, ...sceneIds].forEach((id, i) =>
  catalog.push({
    id,
    name: classicNames[i],
    group: 'classic',
    keywords: classicHints[i],
    alpha: isOverlay(id),
    defaults: { id },
  }),
)
for (const e of catalog)
  if (['lens', 'foldball', 'crystal', 'plasma', 'wavecube', 'glyph', 'winding', 'globe'].includes(e.id))
    e.alpha = true
add(
  'micro',
  true,
  `
thinking|思考轨迹|mi/thought-line|b1adff|思考 生成 AI 进度 过程|Thinking
slots|逐格输入|mi/code-slots|c5eeff|输入 号码 验证码 数字|041296
liquid-level|液位仪|mi/slosh-gauge|fdfdfd|液体 进度 摇晃 水位 电池
refine|去噪生成|mi/refine-frame|dddfff|生成 图片 AI 像素 清晰化|Generating|Refining
checklist|回弹清单|mi/spring-check|ecff99|待办 勾选 划线 任务
ticket|撕开票根|mi/tear-ticket|f7a86e|撕纸 票券 标题 活动 邀请|Light Studies|ADMIT ONE
peel|贴纸卷边|an/sticker-peel|603bff|标签 纸张 贴纸 翻页|NEW
glow-mark|辉光标志|hx/horizonx-glow|749dff|发光 标志 光晕 镭射 金属
rocker|点阵拨杆|hx/glyph-rocker|ffad40|立体 按钮 开关 模式 灯光|DAY|NIGHT`,
)
add(
  'annotation',
  true,
  `
spotlight|追踪聚光|–|fff0a6|局部 高亮 镂空 聚焦 引导 标注
snippet|逐行代码|–|baff97|讲解 编程 代码 高亮 行号 片段|motion.ts
quote|引文摘录|–|ff7133|评语 摘录 来源 名言 引用|好镜头，有呼吸。|导演手记
karaoke|逐词填色|–|eaff42|歌词 滚动 字幕 对齐 节拍 跟唱|让 画面 跟上 你的 节奏
measure|尺寸引线|–|ff743c|尺寸 线段 间距 测量 标注|720 px
loupe|跟随放大窗|–|eff5ff|放大 讲解 截图 鼠标 细节 特写
thread|对话气泡|–|366aff|消息 聊天 反馈 对话 旁白
torn|撕纸花字|–|ffd63e|纸张 拼贴 手帐 记号 重点|保留一点意外
edit-track|剪辑时间线|–|ae9cfa|剪辑 轨道 切点 视频 进度 编排`,
)
add(
  'cinema',
  false,
  `
caldera|熔金海平线|-|ff883d|海洋 日落 巨星 光晕 远山 气氛 史诗 揭幕
monument|光门遗迹|-|ff7536|建筑 巨构 拱门 镜面 雾 纵深 片头
iris-drive|微距镜组|-|72c6ff|摄影机 光圈 快门 机械 镀膜 镜头
photon|光纤声场|-|ff6731|流线 振幅 能量 声音 波形 声轨
wafer|硅片城市|-|62ccff|芯片 电路 AI 处理器 推理 运算
meridian|行星晨昏线|-|ff9949|弧光 星球 太空 轨道 史诗 大气层`,
)
add(
  'cinema',
  true,
  `
streak|横向镜头光斑|-|ffac63|炫光 镜头 光晕 光斑 变形宽银幕 叠加
luma-dust|焦外浮尘|-|ffda9c|景深 粉尘 漂浮 散景 空气 微粒
gobo|遮扉光影|-|ffc992|窗影 投影 明暗 光栅 斜光 氛围`,
)
add(
  'stage',
  true,
  `
workstation|悬浮桌面窗|-|afcfff|录屏 软件 教程 浏览器 容器|Workspace
handset|钛边移动屏|-|b4ccf8|手机 竖屏 演示 产品 容器
duet|主辅画中画|-|ff7b36|口播 录屏 双路 分屏 主讲 画中画
triptych|三联分镜|-|f6e4c5|分栏 竖画幅 三屏 对比 作品
planes|分层解构|-|9fd8ff|爆炸图 图层 结构 拆解 立体
flywall|透视影廊|-|ff9447|样片 作品 纵深 飞越 并行 多画幅
portal|圆形景窗|-|f9d7a4|遮罩 开孔 局部 重点 容器
louvers|翻棱屏风|-|acc8ff|立体 翻面 双素材 揭示 转场
proof-sheet|底片接触印样|-|ffaa56|胶片 档案 取景 剪辑 作品集|FRAME STUDIES`,
)
add(
  'intelligence',
  true,
  `
token-stream|分词流|-|6f9fff|token 拆词 AI 输入 生成 语言模型|The light bends around us.
retrieval|语义邻域|-|ff963e|向量检索 RAG 相似度 空间 召回|光的折射
attention|词间注意力|-|c7abff|注意力 矩阵 模型 多头 关联
branch|分支决策|-|75e1cf|思维树 并行 Agent 分叉 流程|Agent
patch|代码改动对照|-|80ebbb|程序 diff 开发 改动 前后|cut.ts
context|上下文容量|-|ffc379|token 上下文 预算 占用 容量|Context|tokens
citation|文献批注|-|ff7a42|文章 论文 出处 参考文献 引用 高亮|由时间驱动每一帧。|Forma  /  制作手记
benchmark|区间对照|-|ff9260|评测 误差线 对比 差异 数据|Latency|ms
equation|公式推导|-|9cbcff|数学 演算 公式 计算 讲解|Frame rate`,
)
add(
  'editorial',
  true,
  `
verbatim|声纹游标|-|ff7f37|音频 口播 波形 振幅 节奏 音轨|VOICE
jumpcut|停顿折叠|-|ff6641|静音 停顿 口播 折叠 剪辑 音轨
pursuit|随动定位框|-|c5ff54|标注 追踪 角标 坐标 定位|TRACK
inflect|重音切片|-|ff6037|双语 花字 强调 动态标题 口播|让重点浮现|EMPHASIS
progress-line|章节导航条|-|ffc163|分段 章节 进度 导航 时间
locator|航线地图|-|ff8232|地图 出发点 到达 飞行 全球 连线|Taipei|London
end-roll|滚动片尾|-|ff7742|主创 制作人员 片尾 鸣谢 字幕|CREDITS`,
)
add(
  'editorial',
  false,
  `
redact|跟随马赛克|-|ff895e|隐私 遮挡 模糊 局部 像素 录屏
cursor-zoom|操作聚焦镜头|-|ff9254|录屏 教程 光标 追随 放大 点击 演示`,
)
add(
  'studio',
  true,
  `
lens-stack|电影镜组|-|656aff|光圈 焦距 光学 爆炸图 对焦 镜头 产品|FORMA    /    CINE|1 : 1.4     50 mm     Ø 82
alloy-mark|切削标记|-|6654ff|金属 品牌 标志 分解 组装 铭牌
studio-key|机械按键|-|ff361b|录制 触感 按压 键帽 开关|REC
lamella|扭转翼片|-|7875ff|鳍片 叶片 螺旋 铝合金 扭转 结构
arc-glass|光学晶环|-|6485ff|玻璃 彩边 扭结 色散 反射 折射
filament|发丝粒子|-|ad97ff|毛丝 声音 汇聚 频谱 微粒 动态`,
)
add(
  'studio',
  false,
  `
micro-slats|翻片字幕|-|eff1ff|点阵 像素 机械 阵列 翻牌 花字|Forma
vault|动态影廊|-|8599ff|片库 预览 矩阵 影墙 飞行 织幕
drape|流光帷幔|-|8062ff|波浪 布料 光感 渐变 颗粒 背景`,
)
