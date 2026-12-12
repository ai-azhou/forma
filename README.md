# Forma

用 React 和一条可重放的时间线制作 B-Roll、片头、字幕和透明叠层。把画面需求写成 JSON，交给本地渲染器输出 MP4 或 ProRes，也可以把组件放进已有的 React 项目。

[![Forma 发布片精选，点击查看 60 秒横版预览](docs/Film.webp)](https://raw.githubusercontent.com/ai-azhou/forma/main/public/launch.mp4)

[60 秒预览](public/launch.mp4)　·　[189 个组件与 15 个框架示例](docs/Catalog.md)　·　[竖版分镜](docs/Frames-Tall.jpg)　·　[Agent 制作指引](AGENTS.md)

**189 个组件，16 个类别，127 个支持透明输出。** 在目录中点击预览图可查看单项动效。目录中的 15 项框架示例另列，包含运镜、布光、遮罩、共享锚点、逐词时间与多画幅交付。

## 先做一条片

使用 Node.js 22.12 或更新版本。安装带 libx264、prores_ks 的 FFmpeg 和 FFprobe。渲染器需要支持 WebGL 2 的 Chrome 或 Chromium。中文排版建议准备苹方或 Noto Sans CJK SC。macOS 自动使用标准位置的 Chrome，其他环境可运行 `npx playwright install chromium` 或将 `CHROME` 指向浏览器可执行文件。

```sh
git clone https://github.com/ai-azhou/forma.git
cd forma
npm ci
npm run lib

node scripts/agent.mjs plan examples/director.brief.json --out output/intro.json
node scripts/agent.mjs validate output/intro.json
node scripts/agent.mjs still output/intro.json --at 3.4 --out output/intro.png
node scripts/agent.mjs render output/intro.json --out output/intro.mp4
```

这会将[示例分镜](examples/director.brief.json)编译成 6 秒、360 帧的时间线。改文字或颜色后，从校验一步继续。素材路径按工程根目录解析。已存在的同名输出可能被替换，新项目请使用单独目录。

## 按画面找组件

| 拍摄需求 | 预览 | 可编辑示例 |
| --- | --- | --- |
| 让光带掠过片名 | [褶皱绸缎](media/Clips/silk.mp4) | [移动光源](film/v7/catalog/Recipes/light-sweep.json) |
| 给产品特写换角度 | [电影镜组](media/Clips/lens-stack.mp4) | [环绕运镜](film/v7/catalog/Recipes/orbit-camera.json) |
| 把讲解重点从前景移向背景 | [焦点转移](media/Clips/rack-focus.mp4) | [双层景深](examples/v3/Depth.json) |
| 在运动的底片上加标记 | [共享锚点](media/Clips/shared-anchor.mp4) | [标注与轨迹](film/v7/catalog/Recipes/shared-anchor.json) |
| 让关键词跟随口播填色 | [逐词对齐](media/Clips/word-timing.mp4) | [逐词字幕](film/v7/catalog/Recipes/word-timing.project.json) |
| 将字幕和底图分开交付后期 | [透明分轨](media/Clips/alpha.mp4) | [净版和透明层](film/v7/catalog/Recipes/alpha.project.json) |

```sh
node scripts/agent.mjs search "光束"
node scripts/agent.mjs show lens-stack
node scripts/agent.mjs render --id silk --seconds 3 --out output/silk.mp4
node scripts/agent.mjs project film/v7/catalog/Recipes/alpha.project.json --quality master --codec prores --out output/passes
```

合成和净版可输出 ProRes 422 HQ，透明叠层用 ProRes 4444。采集命令使用 macOS AVFoundation，其他平台可导入已有文件。示例的逐词时间、轨迹由配方给出。需要识别语音或跟踪素材时，先在外部完成分析。

## 从分镜到交付

| 环节 | 入口 |
| --- | --- |
| 选择效果、阅读参数 | [机器目录](agent/catalog.json) · [画面目录](docs/Catalog.md) |
| 规划镜头、组织图层 | [分镜结构](agent/brief.schema.json) · [时间线结构](agent/recipe.schema.json) |
| 剪停顿、重排字幕、处理声音 | [制作手册](docs/Production.md) · [样例项目](examples/v3/Take.project.json) |
| 设焦点、灯位、材质和快门 | [摄影棚](docs/Studio.md) · [柔光](docs/Camera5.md) · [三点布光](docs/Camera6.md) |
| 替换字体与色彩、适配横竖屏 | [轻字重排版](docs/Light-Sans.md) · [设计变量](film/v7/catalog/Recipes/design.project.json) · [画幅](film/v7/catalog/Recipes/variants.project.json) |
| 批量输出和分轨 | [项目结构](agent/project.schema.json) · [带测试音的剪辑示例](examples/v7/Timing.project.json) |

外部 Agent 可直接读写这些文件。渲染本身不需要模型密钥。`npm start` 提供本地预览和部分预设编辑，完整组件集通过 CLI 或 React 访问。

## 重建发布片

[横版镜头](docs/Frames-Wide.jpg)　·　[竖版镜头](docs/Frames-Tall.jpg)　·　[目录排版](docs/Index-Wide.jpg)　·　[竖屏目录](docs/Index-Tall.jpg)

前 60 秒由 16 个渲染段组成。横版与竖版共用剪辑点和拟音，分别安排镜头、文字和全景图集。双语版以中文章名和署名为主，英文作辅助。目录从 01:00 开始，每 6 秒一页，每页 3 项。07:18 切入框架能力，07:48 结束。独立目录的时间从零开始。

| 版本 | 渲染配方 | 逐帧组件记录 |
| --- | --- | --- |
| 横版 3840 × 2160 | [Wide](examples/v7/Launch-Wide.json) | [镜头表](docs/Timeline-Wide.json) |
| 竖版 2160 × 3840 | [Tall](examples/v7/Launch-Tall.json) | [镜头表](docs/Timeline-Tall.json) |
| 英文竖版 2160 × 3840 | [Tall-EN](examples/v7/Launch-Tall-EN.json) | [镜头表](docs/Timeline-Tall-EN.json) |

```sh
npm run film:render -- Tall
npm run film:master -- launch Tall
```

如只改了 4 秒起的镜头，可执行 `npm run film:render -- Tall 4`，再重新合成。中断后可用 `npm run film:render -- Tall resume` 跳过已渲染段。重建所有版本还需要 Python 3、NumPy 与 SciPy，用来生成 408 秒原创目录配乐。

```sh
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install numpy scipy
npm run film:all
```

完整重建会使用 GPU、CPU 和较多临时空间。可将 `JOBS` 设为 1 减少并发，或设 `SOFTWARE=1` 使用 libx264。首次观察构图可以先执行 `node scripts/agent.mjs still examples/v7/Launch-Tall.json --at 4.8 --out output/portrait.png`。

输出位于 `output/V7/`。Launch 是 4K 主片，Full 是带 69 个章节的 1080p 长片，Directory 是带配乐的 68 页独立目录，Catalog 是无声中间片。成片采用 50 fps、SDR BT.709，目录中每条 24 fps 预览原速重放两遍。[目录制作说明](film/v7/catalog/README.md)和[章节索引](docs/Chapters.json)可用于替换或重排。仓库附有轻量预览与图集，重建时的编码、字体与显卡差异会影响最终像素。

## React 集成

在源码目录运行 `npm pack`，然后在已有 React 项目安装生成的 tgz。包内含组件、类型、字体与目录数据。完整 CLI、拍摄脚本、预览素材留在源码仓库。

```tsx
import { Sequence, type Recipe } from 'forma-motion'
import 'forma-motion/fonts.css'

const recipe: Recipe = {
  width: 1920, height: 1080, duration: 3, fps: 50,
  layers: [
    { id: 'silk', color: '#9b97ff' },
    { id: 'label', text: 'Forma', x: 0.5, y: 0.5, size: 168, weight: 360 },
  ],
}

export function Intro({ frame }: { frame: number }) {
  return <Sequence recipe={recipe} t={frame / 50} />
}
```

## 验证与授权

`npm test` 执行类型检查、编译和自动化测试。`npm run build` 构建库与本地预览。`npm run film:catalog` 重制并核对两种目录画幅，需要安装渲染环境。

Forma 原创代码与原创素材按 [MIT](LICENSE) 授权。字体使用各自的 SIL OFL 1.1 许可。108 条设计参考链接保存在目录里，致谢 [React Bits](https://reactbits.dev/) 和 [HorizonX](https://horizonx.so/)。项目根据视频时间线独立实现动效。字体、地图、着色器来源和许可见[第三方说明](THIRD_PARTY_NOTICES.md)。
