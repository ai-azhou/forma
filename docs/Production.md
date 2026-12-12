# Forma Motion 制作手册

第四版新增 [虚拟摄影棚、品牌片头与多版制片](Studio.md)。下文沿用第三版的录制、剪辑、字幕和合成示例。


## 这次优先补什么

最值得省去的重复劳动，是讲解内容变化后，重新对齐字幕、重做图示、重排移动版、逐个调整音乐和输出。第二版的 144 个效果已经覆盖许多单镜头表现。一个窗口里能否播放真实时间线、焦点能否从桌面滑到手机、剪完停顿能否继续复用原字幕，这些问题决定了项目能否交给 Agent 批量制作。

| 创作者的任务 | 本版的处理 | 当前边界 |
| --- | --- | --- |
| 录屏操作太小，讲解与鼠标经常脱节 | 光标聚焦、追踪框、局部像素化、同源视频放大 | 轨迹由 Agent 或创作者提供。敏感内容遮挡需逐帧检查 |
| 讲模型时，术语和数值挤满一页 | 语义检索、注意力矩阵、分词、上下文用量、区间图和引用 | 接受结构化数据。默认分数、点云、分词和示例代码用于演示 |
| 一条口播要裁出多个版本 | 基于音量的静音剪辑、源时间到成片时间映射、SRT 触发叠层、横竖版布局覆盖 | 接收现有 SRT。没有内置语音转写、语义删句或人物追踪 |
| 产品讲解需要有空间纵深 | 成组运镜、按深度变焦点、移动点光、屏幕与画中画、遮罩和光学叠层 | 图层合成为 2.5D。部分场景单独使用 WebGL 光线计算。没有通用三维物理光照和遮挡求解 |
| 成片和透明图层都要能交接 | 同一项目输出 MP4、ProRes 4444 MOV、SRT、时间线、回执 | 交接以视频和时间线数据为主，未生成原生 PRPROJ 或 AEP |

取舍参考了 [Premiere 的文字剪辑流程](https://helpx.adobe.com/premiere/desktop/edit-projects/edit-video-using-text-based-editing/transcribe-video.html)、[After Effects 的摄像机与灯光](https://helpx.adobe.com/after-effects/desktop/work-with-layers/camera-layer/cameras-lights-points-interest.html) 和 [预合成与嵌套](https://helpx.adobe.com/after-effects/desktop/work-with-compositions/precomposing-and-nesting/precomposing-nesting-pre-rendering.html)。短片版本化与节奏处理也参考了 [YouTube 创作者工具中的节拍对齐与模板](https://blog.youtube/news-and-events/new-creation-tools-youtube-shorts-2025/)。这些是设计依据，未接入上述软件的在线服务。

## Agent 的三个起点

从工程根目录运行。首次使用执行 `npm ci && npm run lib`，环境要求见 [README](../README.md)。外部 Agent 负责理解口播、规划节奏、给出参数和检查成片。本地工具按明确规则编译与出片，无须云端密钥。

### 1　原素材与字幕已经准备好

复制 [Take.project.json](../examples/v3/Take.project.json)。改 `take.file`、`srt`、规则中的 `wave` 和需要的设计。示例素材是六秒测试片，含合成测试音与两段停顿，字幕为测试文案。试听前请调低音量。

```sh
node scripts/agent.mjs project examples/v3/Take.project.json --plan-only --out output/Review
node scripts/agent.mjs still output/Review/recut.json --at 3.92 --out output/Review/check.png
node scripts/agent.mjs project examples/v3/Take.project.json --out output/Review
```

- `take` 接受带声音的本地视频。设 `trim:true` 检测低于 `threshold` 分贝且持续至少 `minPause` 秒的段落，默认 −38 dB、0.44 秒。静音区两端各保留 `pad` 秒，默认 0.12 秒。边界有微淡入淡出。背景音乐或较大底噪会影响切点。保留原片以便恢复。
- `edit.json` 列出原始时长、检测区间、实际删除量和含音轨的 `recipe`。只要可编辑的粗剪时，用 `node scripts/agent.mjs trim examples/v3/Take.mp4 --threshold=-38 --min-pause 0.44 --pad 0.12 --out output/trim.json`。
- 提供的 SRT 使用素材原时间。项目把句子边界映射到剪辑后的时间，删除全部落在剪掉区域的句子。句内分词时间按字数估算。若有精确时间，在生成的 JSON 里写 `starts` 后直接运行 `render`。字幕校对后可把输出 SRT 导入剪辑软件。
- `rules[].contains` 匹配字幕中的字面片段，给该句加入指定 `layer`。可用 `id` 或 `query`，`text` 写 `$cue` 代表整句。需要保留触发器又关闭字幕时设 `subtitles:false`。若同时给出 `shots`，其中的秒数按粗剪后的时间计算。
- 例中原声归入 `voice`，乐曲设 `role:"score",duck:true`。混音器会在检测到人声轨信号时压低这条配乐。这里依据振幅工作。独立音轨支持 `start`、`offset`、`duration`、`gain`、`pan`、`fadeIn`、`fadeOut`。全片只用 `tracks` 或只用 `audio`。多轨输出为 48 kHz 立体声。
- 同一时间线输出成片和透明叠层时，给其中一个版本指定 `alpha:true`。项目会去掉该版本的底片和音轨，叠层自带的图片和视频仍然会出现。透明叠层必须使用支持 Alpha 的组件。

### 2　只有创意和分镜

从 [Lesson.project.json](../examples/v3/Lesson.project.json) 或 [项目 Schema](../agent/project.schema.json) 开始。案例是同一个六秒光学短片的三种美术方向，各自输出横、竖两版。

```sh
node scripts/agent.mjs project examples/v3/Lesson.project.json --out output/Lesson
node scripts/agent.mjs project examples/v3/Lesson.project.json --only folio-tall --out output/Single
```

`variants` 中每项有独立文件名、样式、像素尺寸和帧率，默认 30 fps。根设计覆盖预设，版本设计覆盖根设计，图层里直接给的颜色优先。竖版用图层的 `portrait` 覆盖坐标、缩放、文案、遮罩等字段。下层容器也会依据自己内部画幅重排内容。自动适配不能预见长文案和实拍主体位置，要看首帧、中段和结尾。

| 预设 | 视觉逻辑 | 适合画面 |
| --- | --- | --- |
| nocturne | 暖白与橙、暗底、较大圆角、无衬线 | 发布、产品、科普 |
| folio | 纸色、朱红、衬线、窄圆角、较慢的起势 | 人文、档案、公式 |
| relay | 青黑、黄绿、等宽数字、较快的起势 | 开发、实验、AI |

`design` 可覆盖 `accent / ink / surface / background / radius / face / tracking / weight / motion`。不同组件按用途读取字段。旧版特效保留各自的材质、字体与交互惯性。系统需要能显示中文的字体，Folio 的中文衬线优先使用宋体。

每次先检查整批计划和本地素材。输出目录包含每版可单独重渲的 JSON、可选 SRT、影片及记录画幅、音频、帧数的 `manifest.json`。指定 `--only` 时回执带版本后缀。`--plan-only` 只生成计划，生成前仍检查输入。切换项目时选独立输出目录，避免覆盖同名版本。

### 3　想做自己的镜头

[Depth.json](../examples/v3/Depth.json) 里，桌面容器播放语义检索动画，手机同时播放芯片场景和排序图。数据均为说明用样例。镜头先对焦后景桌面，再转向近处手机，最后两者归于同一景深。

```sh
node scripts/agent.mjs still examples/v3/Depth.json --at 4.2 --out output/rack.png
node scripts/agent.mjs render examples/v3/Depth.json --out output/rack.mp4
```

| 功能 | 关键字段 |
| --- | --- |
| 独立预合成 | `stack.layers` 的起点相对父层，`duration` 限制子层时间范围。父级位置、尺寸、光与遮罩作用于整个组合 |
| 摄像机 | `camera.pan` 为归一化目标坐标，`zoom` 为倍率，`pitch / yaw / roll` 按度，`lens` 为设计像素的透视距离。旧版 `turn / rotation` 沿用弧度 |
| 焦点 | 根或组相机使用 `focus`，子层设 `depth`，正方向靠近相机。焦差与 `aperture` 共同决定模糊。按图层顺序叠放，深度不会重排图层 |
| 灯光 | `light.path` 写 `[秒,x,y]` 序列。可调色温感、亮度、环境项、离面高度、高光和投影。像素级漫反射与镜面反射取自图层 Alpha |
| 遮罩 | `matte.shape` 支持 iris、horizontal、vertical、diagonal、round、letterbox。`open` 为 0 到 1，iris 可加 `feather` |
| 画中画 | workstation、handset、portal 各一个槽，duet 两个，triptych、planes 各三个。子图层指定 `slot`，从 0 开始。同一槽可以叠多层 |
| 关键帧 | 相机、深度、灯光功率和遮罩开合可传常数或 `[[秒,值],…]`。根层按全片时钟，组内按局部时钟。容器上的相机控制内部内容，包一层 stack 可以移动整个设备 |

## 录制与素材

Mac 可通过 FFmpeg 的 AVFoundation 录屏或录制摄像头。先用 `ffmpeg -f avfoundation -list_devices true -i ""` 查看本机的设备编号。设备授权和可用模式取决于系统。下面仅打印采集计划，视频和音频编号为例子。

```sh
node scripts/agent.mjs record --device 1:0 --cursor --seconds 30 --fps 30 --out takes/one.mp4 --plan-only
```

明确选定设备并需要实际录制时才移除 `--plan-only`。只取视频用 `1:none`，这类无声素材使用 `footage` 图层。采集命令拒绝覆盖已有文件。此次测试使用合成素材，未打开用户摄像头、麦克风或屏幕采集。

普通视频素材预解码为临时 JPEG。FFprobe 能识别的含 Alpha 像素格式通过 PNG 进入合成。长片建议分章节处理，给临时目录预留空间。素材为等比填满，水平录屏裁成竖版时可将整屏放入桌面容器，并用第二层放大局部。对长时间录制或非整数帧率源，交付前复核首尾同步。

## 发布片的组织与扩展

《折射》用一句“光为什么会转弯”串起时间线返工、Agent 分镜、光学演示、风格替换和多端输出。前八秒从一个问题切进挤满轨道的剪辑现场。20 秒时棱镜分光，随后切到可读的折射角。32 秒开始用同一组内容切换版式，42 秒拉到双屏，48 秒回到行星和海面的自然尺度。影片为纯 B-Roll，输入指令是编排动画。对应的多版输出与节奏裁剪可在以上项目独立运行。

角度相对法线测量。取空气折射率 1、玻璃折射率 1.50，入射 45° 时折射角约 28.1°，依据 [OpenStax 折射定律](https://openstax.org/books/college-physics/pages/25-3-the-law-of-refraction)。棱镜按波段计算光路，颜色和分离程度为可见性做了美术调整，相关原理见 [色散](https://openstax.org/books/university-physics-volume-3/pages/1-5-dispersion)。

- [剪辑脚本](../film/v3/cut.mjs) 可生成 [54 层配方](../examples/v3/Launch.json)。直接改 JSON 后用 `render`，重跑 `cut.mjs` 会从脚本重建。
- [片内镜头](../film/v3/Shots.tsx) 与 [棱镜材质](../film/v3/Prism.ts) 都在源码包里。使用 `registerShot('x:my-shot', Component)` 接入本地 React 组件，在 [shots.json](../film/v3/shots.json) 登记并让 [engine.tsx](../studio/engine.tsx) 加载模块，再执行 `npm run lib`。项目 JSON 只能选择已登记名称。新增专用参数需要同步类型与 Schema。
- [音乐](../film/v3/Score.wav) 与 [拟音](../film/v3/Foley.wav) 分轨保存。已包含 WAV 文件，重做声音时可使用装有 NumPy、SciPy 的 Python 运行 [score.py](../film/v3/score.py)。SDR 发布文件为 H.264 / AAC，音频以原始合成音轨为准。
