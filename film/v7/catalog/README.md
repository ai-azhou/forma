# Forma 动态目录

[动态预览](../../../docs/Catalog.md) · [分章清单](../../../docs/Chapters.json)

每版 6 分 48 秒，共 68 页。每页保持 6 秒，同时呈现三个条目。横版从左向右，竖版从上到下。中文名下方或旁边是用途说明，小号英文为可检索的条目标识。

前 63 页按库内编号排列 189 个组件。每条原始预览为 3 秒，按原速正向播放两次，便于先看整体，再对着说明复看细节。第 64 页起展示 15 个实际框架功能。全片无音频，便于拼接到主片或单独配乐。即使编码为每秒 50 帧，缩略图仍受原始预览每秒 24 帧的时间精度限制。

| 目录内起点 | 页码 | 内容 |
| --- | --- | --- |
| 00:00 | 1–11 | 光场、空间形态 |
| 01:06 | 12–23 | 空间形态、动态排版、交互反馈 |
| 02:18 | 24–33 | 图片编排、材质纹理、镜头转场 |
| 03:18 | 34–42 | 数据图表、基础包装 |
| 04:12 | 43–51 | 细节动效、画面标注、电影光效 |
| 05:06 | 52–63 | 容器、AI 讲解、剪辑与口播、三维摄影棚 |
| 06:18 | 64 | 平移推近、焦点转移、环绕运镜 |
| 06:24 | 65 | 三点布光、移动光源、表面材质 |
| 06:30 | 66 | 嵌套画面、动态遮罩、共享锚点 |
| 06:36 | 67 | 速度曲线、逐词对齐、连续镜头 |
| 06:42 | 68 | 设计变量、画幅适配、透明分轨 |

编号 190–204 对应框架用法。它们的英文短名用来检索演示配方，组件库仍为 189 项。最后一项展示净版从画面中退去后保留字幕的过程，实际带透明通道的交付格式为 ProRes 4444。

## 从源工程重建

在项目根目录使用 Node.js 22.12 或更新版本、Chrome 或 Playwright Chromium、FFmpeg 和 FFprobe。需要可用的中文无衬线字体。安装并编译项目后即可使用 `media/Clips/` 下随附的 189 条预览。所有其他图片、字体、配方和渲染脚本均在工程内。无需旧版成片或旧目录视频。

```sh
npm ci
npm run lib
node --test film/v7/catalog/catalog.test.mjs
node film/v7/catalog/build.mjs
node film/v7/catalog/check.mjs
```

默认在 macOS 上使用 VideoToolbox，其他系统使用 libx264。需要在 macOS 上切换软件编码时运行 `SOFTWARE=1 node film/v7/catalog/build.mjs`。两种画幅均输出 H.264 High，50 fps，YUV 4:2:0，Rec.709，电视范围。横版 1920 × 1080，竖版 1080 × 1920。

## 在自己的项目中复用

例如，检查[追踪示例](Recipes/shared-anchor.json)中的轨迹，或者从[分轨项目](Recipes/alpha.project.json)生成干净底片与透明字幕。工程中另附[设计变量](Recipes/design.project.json)、[两种画幅](Recipes/variants.project.json)、[逐词时间](Recipes/word-timing.project.json)三个可编辑项目。

```sh
node scripts/agent.mjs render film/v7/catalog/Recipes/shared-anchor.json --out output/Anchor.mp4
node scripts/agent.mjs project film/v7/catalog/Recipes/alpha.project.json --out output/AlphaDemo --quality master --codec prores
```

## 修改内容

- `copy.mjs` 按组件 ID 保存中文说明。标题与顺序取自工程内的组件目录。修改后可用 `node film/v7/catalog/build.mjs proof 1 37` 核对第 1 和 37 页样张。
- `pages.mjs` 负责章节、字号与横竖构图。页面仅绘制一次，字体实测宽度越界时停止并报告具体文案。
- `demos.mjs` 通过真实的灯光、相机、图层、字幕、分轨等配方制作 15 个演示。用 `node film/v7/catalog/demos.mjs shared-anchor` 可单独重拍共享锚点。可直接打开 [15 个演示配方](Recipes/)，或用 `node film/v7/catalog/demos.mjs --recipes-only` 重新生成配方。
- `build.mjs` 负责缩略图位置、帧率和编码。完整运行过一次并保留缓存时，可依次调用 `plates 66`、`encode 66`、`join` 更新指定页并拼接两版。更换源预览时请同时修改生成该页所需的资源。
- `check.mjs` 校验章节、帧数、时间基准、颜色标签、缩略图变化与复播一致性。另将横竖版画面抽样与对应的源预览比较。清理临时文件后仍可核验所有组件，重拍框架演示后还可比对相应的预览。

`chapters.json` 中的 start 和 end 使用目录本身的秒数，结束点不含在当前页。拼接时统一加上前面片段的时长即可。上述脚本仅重建目录。临时文件位于 `film/v7/catalog/.tmp/`，完成交付后可移除。
