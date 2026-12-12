# Forma Motion 4 · 虚拟摄影棚


## 先拍一条

在解压后的工程根目录运行。需要 Node 22.12 或更高版本、FFmpeg、FFprobe、可用 WebGL 2 的 Chrome 或 Playwright Chromium。Mac 默认使用已安装的 Chrome。使用其他浏览器路径可设置 CHROME。中文使用系统字体。命令写入同名文件时会覆盖原文件。

```sh
npm ci
npm run lib
node scripts/agent.mjs still examples/v4/Camera.json --at 1.28 --out output/Test/Orbit.png
node scripts/agent.mjs project examples/v4/Campaign.project.json --only opal-tall --out output/Test
node scripts/agent.mjs render --id lens-stack --seconds 3 --fps 30 --alpha --out output/Test/Lens.mov
```

想在 4 秒里展示自己的产品录屏，可以复制 [Display.json](../examples/v4/Display.json)，改两处 `images`、一处 `audio` 和输出时长。要做频道包装，可以复制 [Identity.json](../examples/v4/Identity.json)，保留喜欢的图层，改 `svgPath`、`color` 与灯光。

## 片中如何调度

创作 Agent 把意图拆成 [project](../agent/project.schema.json) 或 [recipe](../agent/recipe.schema.json)。本地命令负责校验、按画幅展开图层、媒体解码、逐帧渲染、混音和回执。影片中的输入框是演示动画。自然语言理解由外部 Agent 完成。直接修改 JSON 也能运行，无需 API 密钥。

| 时间 | 镜头 | 可复用做法 |
| --- | --- | --- |
| 00–07 秒 | 按下 REC，推进镜筒，拆开镜组，穿过光圈 | `drive` 控制行程，`split` 拉开零件，`focus` 随前景移动 |
| 07–16 秒 | 粒子聚拢，金属标志合拢，出现拍摄要求 | 逐片调度、条形灯扫过切面、帷幔与毛玻璃叠层 |
| 16–24 秒 | 环轨与取景器同步，再切入玻璃微距 | [Camera.json](../examples/v4/Camera.json) 的两层共享同一组机位关键帧。主片在 20 秒处延续机位角度、物体时间和扫光 |
| 24–32 秒 | 抛光铬、橙红陶瓷、光学玻璃，横竖两个容器 | [Campaign.project.json](../examples/v4/Campaign.project.json) 的一个镜头生成六个版本。材质、字体、构图和布光分别变化 |
| 32–43 秒 | 机械翻片、字效、卡片、推杆、材料动画、片库展开 | [图集清单](../film/v4/atlas.json) 记录前 180 段实渲预览的排列。九项新组件均直接参与影片 |
| 43–50 秒 | 117 片金属翼片扭转，标志复位 | 三维零件在景深中交错，最后给字标留出停留时间 |

本片从 [React Bits 首页](https://reactbits.dev/) 取材于颗粒渐变和玻璃表面的层次，从 [Apple 产品发布图](https://www.apple.com/newsroom/2025/09/apple-unveils-iphone-17-pro-and-iphone-17-pro-max/) 研究金属边缘与微距构图，从 [OpenAI 的 Codex 发布页](https://openai.com/index/introducing-the-codex-app/) 参考留白和任务表达。形体、品牌图形、纹理程序和声音均在本工程生成。

## 九项新增组件

点击名称查看预览帧，点击 ID 查看三秒动态预览。前六项可用 `npm run studio:alpha` 导出 ProRes 4444 透明成品。

| 编号 | 名称 | ID | 控制 |
| --- | --- | --- | --- |
| 181 | [电影镜组](../media/Frames/lens-stack.jpg) | [lens-stack](../media/Clips/lens-stack.mp4) | 刻字用 text 和 detail，drive 调光圈，split 控制镜片间距 |
| 182 | [切削标记](../media/Frames/alloy-mark.jpg) | [alloy-mark](../media/Clips/alloy-mark.mp4) | svgPath 替换轮廓，split 拆开金属面、彩色夹层和底托 |
| 183 | [机械按键](../media/Frames/studio-key.jpg) | [studio-key](../media/Clips/studio-key.mp4) | text 为键面，drive 为行程，color 设置发光环 |
| 184 | [扭转翼片](../media/Frames/lamella.jpg) | [lamella](../media/Clips/lamella.mp4) | 117 片翼片，drive 变化形态，split 改间距 |
| 185 | [光学晶环](../media/Frames/arc-glass.jpg) | [arc-glass](../media/Clips/arc-glass.mp4) | finish 可选 chrome、ceramic、glass |
| 186 | [发丝粒子](../media/Frames/filament.jpg) | [filament](../media/Clips/filament.mp4) | 189,000 粒子，drive 改形态，split 调扩散 |
| 187 | [翻片字幕](../media/Frames/micro-slats.jpg) | [micro-slats](../media/Clips/micro-slats.mp4) | 126 × 36 枚独立翻片，text 用短词或数字，drive 控制显字 |
| 188 | [动态影廊](../media/Frames/vault.jpg) | [vault](../media/Clips/vault.mp4) | images 传一张 18 × 10 图集或一条同布局的视频。默认使用静态图集，主片使用动态图集 |
| 189 | [流光帷幔](../media/Frames/drape.jpg) | [drape](../media/Clips/drape.mp4) | 全屏程序材质，sweep 改走向，drive 改波动，paper 过渡至亮底 |

## 如何控制镜头

`rig` 接收常数或按层内时间递增的 `[秒, 数值]` 数组。显式关键帧按时间线的局部秒数采样。speed 和 offset 调整物体自身动画。横竖画幅适用同一套距离单位，竖幅会自动缩小投影，必要时用 portrait 覆盖。转场与音轨沿用 [制作手册](Production.md)。

| 参数 | 含义 |
| --- | --- |
| azimuth、elevation、bank | 环绕方位、仰角、画面滚转，单位为度。方位 0 从正 Z 轴看向主体 |
| aimX、aimY、aimZ、dolly | 空间目标点和到目标点的距离。距离必须大于 0，默认使用各模型预设 |
| fov、focus、iris | 垂直视场角以度计。焦平面距离为 dolly 加 focus，负偏移靠近镜头。iris 增大时离焦加重，0 关闭离焦 |
| spin、pitch | 主体沿 Z 轴、X 轴的旋转角度 |
| sweep、power、paper | 环境高光的旋转相位以弧度计。power 为强度乘数，paper 从 0 暗棚过渡到 1 亮棚 |
| grain、bloom | 颗粒和高光扩散的强度。建议从 0.018 和 0.47 起调 |
| drive、split | drive 在 0 到 1 之间控制模型动作，split 控制拆分幅度。按上表选取 |

镜头使用 Three.js 透视投影、深度纹理和多重采样。金属高光、玻璃色散、景深与光晕使用着色器近似计算。玻璃折射采样程序环境，无法看到任意下层视频折射后的画面。帷幔是满屏着色器，适合做背景。其他图层各自拥有独立的三维空间，跨层遮挡依赖合成顺序。

前五项及带 rig 的 footage 支持 `view: "set"`，从第二机位观看虚拟摄影机运动。摄影机模型读取实际的空间位置与姿态。可见灯板用来示意扫光方向。棚景需要不透明背景，适合使用较宽的横幅。拍摄成像使用默认 `view: "camera"`。演示中的取景器由 [Finder](../film/v4/Shots.tsx) 以相同的机位数据另渲一次，画幅独立。虚拟摄影机与物理设备采集相互独立。

## 把自己的内容拍进去

- **录屏和静帧**。以单个媒体路径填入 `footage.images`，传 `rig: {}` 即启用金属屏幕。用 `box: [16,9]` 或 `box: [9,16]` 指定面板比例。内容居中裁切覆盖，建议输入匹配的比例。用 `transparent: true` 保留下层，音频单独指定。省略 rig 可沿用平面素材层。
- **频道图标**。把已展开描边和变换的 SVG 闭合轮廓的 d 值传给 `alloy-mark.svgPath`。支持多个闭合子路径和偶奇规则镂空。保留 M 至 Z 的路径字符串，省略 XML、颜色和外链。实际网格按图形尺寸归一化。极细线条或相交的边界可能在倒角处重叠，先预览再交付。
- **多版输出**。variants 中的 look 匹配各层 looks 的键，缺省时取 style。先替换选中风格的属性，再用 portrait 覆盖竖屏属性。rig 等子对象整体替换。单条检查优先用 `--only`。若在浏览器直接用 React，图片需为可读取的 URL，逐帧截图前在 React 提交后等待 `ready3D()`。CLI 已包含这些步骤。

## 重建发布片

```sh
npm run launch:v4
npm run looks
npm run display
npm run camera
npm run identity
```

`launch:v4` 先运行 [剪辑脚本](../film/v4/cut.mjs)，会写回 Launch.json、Camera.json、Campaign.project.json，再渲染主片与预览。已有手工修改时复制自己的配方，并直接调用 `node scripts/agent.mjs render`。换用自有矢量时可参考 [图形脚本](../film/v4/identity.mjs)。

[配乐](../film/v4/Score.wav) 和 [拟音](../film/v4/Foley.wav) 均已提供。若需重新合成，在安装 NumPy 和 SciPy 的环境运行 `python3 film/v4/pulse.py`。源码附带 [视频墙图集](../film/v4/Wall.mp4)。需要换片时先备齐前 180 个预览，运行 `node film/v4/atlas.mjs`，再运行 `npm run lib`。
