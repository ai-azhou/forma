# Forma 视频制作

在工程根目录运行。首次执行 `npm ci` 和 `npm run lib`。读 [README](README.md) 检查浏览器、字体和 FFmpeg 环境。

1. 从 [机器目录](agent/catalog.json) 按 ID、用途、关键词、透明能力和默认参数选效果。对照 [画面目录](docs/Catalog.md)，需要画面证据时查看对应海报与视频。后 15 项是配方，各有独立 JSON。
2. 在新的任务目录保存输入、输出与可编辑分镜。单片用 [brief](agent/brief.schema.json) 编译成 [recipe](agent/recipe.schema.json)。剪口播、逐词字幕、锚点和多版本交付用 [project](agent/project.schema.json)。保留用户原始文件。
3. 先检查素材时长和画幅。图层从底向上，时间用秒。记录手动指定或估计的锚点与逐词时间来源。需要透明交付时选 alpha 能力匹配的组件并输出 MOV。
4. 用 `node scripts/agent.mjs validate` 校验最终配方。用 `still` 抽查入场、主体、出场、转场和文字避让。调用 `render` 或 `project` 出片。对照 FFprobe 验证时长、分辨率、帧率、声音和像素格式。交付保存的配方与成片。
5. 改代码后运行 `npm test` 与 `npm run build`。修改目录生成时执行 `npm run film:catalog` 校验动态预览。影片专用镜头由 studio/engine.tsx 在源码工程注册。

发布片风格见 [构图](docs/Frames-Tall.jpg) 和 [三点布光](docs/Camera6.md)。视频参考默认轻字重、无衬线和持续微动。按具体需求调整。
