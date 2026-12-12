# Forma Motion 6 · 三点布光、运镜与配乐

[光学镜头源码](../film/v6/Optics.tsx) · [图集布局](../film/v6/atlas.json) · [摄影棚基础](Camera5.md) · [配乐](../film/v6/audio/Score.wav) · [拟音](../film/v6/audio/Foley.wav) · [混音测量](../film/v6/audio/Audio.json)

## 先用同一个标志看清三盏灯

这个四秒配方先用轮廓光勾出边缘，再打开主光，让高光走过金属正面。最后用补光托起暗面。相机只做一次小幅移动，方便观察同一形状的亮暗变化。把 `finish` 换成 `ceramic` 或 `glass` 可以比较不同表面。需要拍自己的标志时，给 `alloy-mark` 传闭合的 `svgPath`。路径准备方法见[摄影棚手册](Studio.md)。

```json
{
  "width": 1920, "height": 1080, "fps": 50, "duration": 4,
  "layers": [{
    "id": "alloy-mark", "finish": "chrome", "color": "#7986ff",
    "rig": {
      "studio": "soft", "ease": "coast", "paper": 0,
      "azimuth": [[0,-28],[4,4]], "elevation": 8, "bank": 0,
      "dolly": [[0,3.36],[4,4.15]], "split": 0,
      "focus": -0.14, "iris": 0.47, "shutter": 144, "samples": 4,
      "rim": [[0,0.48],[0.85,1.36],[4,1.12]],
      "key": [[0,0.035],[0.85,0.035],[1.65,1.1],[4,0.92]],
      "fill": [[0,0.055],[1.7,0.055],[2.65,0.71],[4,0.68]],
      "sweep": [[0,-1.5],[2.4,0.96],[4,1.36]],
      "power": 0.92, "grain": 0.012, "bloom": 0.2
    }
  }]
}
```

将配方保存为根目录的 `light.json`。安装项目依赖后，执行以下命令。三帧分别检查轮廓、主光和补光。需要 WebGL 2、支持半浮点渲染目标的浏览器，以及 FFmpeg、FFprobe。

```sh
npm run lib
node scripts/agent.mjs validate light.json
node scripts/agent.mjs still light.json --at 0.8 --out output/Test/Rim.png
node scripts/agent.mjs still light.json --at 1.64 --out output/Test/Key.png
node scripts/agent.mjs still light.json --at 2.7 --out output/Test/Fill.png
node scripts/agent.mjs render light.json --quality master --codec prores --out output/Test/Light.mov
```

| 参数 | 控制的画面区域 | 调整建议 |
| --- | --- | --- |
| `rig.key` | 大面积顶部主光、正面高光、随 `sweep` 移动的柔光反射 | 观察金属正面的长条高光。亮面糊在一起时先降主光 |
| `rig.fill` | 下方反射、环境底光、刻字暗面 | 保留黑位和暗部结构。可从 0.2 起逐步增加 |
| `rig.rim` | 背侧与侧面的窄反射、倒角和玻璃边缘 | 深背景下先试 1.2。轮廓光高于补光时，金属背侧有更窄的反射，玻璃斜视处随光程产生颜色变化 |
| `rig.sweep` | 柔光反射的转动相位，单位为弧度 | 需要明确的扫光方向时，主光保持固定，单独写这条轨迹 |
| `rig.power` | 主体整体输出，和图层 `intensity` 相乘 | 先确定灯光比例，最后微调整体亮度 |

前三项接受非负常数或按时间升序的 `[秒, 倍率]` 数组，缺省均为 1。倍率 2 表示对应光源在线性缓冲中的贡献翻倍，经过高光压缩后屏幕亮度的变化会更小。三项均作用于 `studio: "soft"` 的棚内材质。旧版 `classic` 保留原着色。

**适用边界**　`lens-stack`、`alloy-mark`、`studio-key`、`lamella`、`arc-glass` 的模型表面可用独立灯光。带 `rig` 的 `footage` 会照亮机身，屏幕内容保留独立的自发光。程序背景、粒子、影廊贴图和二维字幕各自着色。用图层的 `light` 可以另做二维表面光照。棚内反射由着色器计算，玻璃采样程序环境，透明层没有地面接触阴影。灯光增益不改变阴影的方向。最终画面为 SDR。

## 在切点保留运动

`coast` 适合从极近处拉出，或让图像在切换前仍保持微小移动。两键轨迹在中点已完成约 84.8% 的位移。入点速度是该段平均速度的 2.84 倍，出点左侧速度保留 5.5%。最后一键之后数值钳在终点。若镜头要一直动到剪切时刻，把最后一键放在切点或稍后。

- 三维轨迹设置 `rig.ease`。二维路径、指针和缩放使用图层 `ease`，容器运镜用 `camera.ease`。直接使用 TypeScript 时，可从包入口调用 `coast(t, start, end)` 或 `sampleCoast(t, keys)`。
- 多键轨迹的首尾速率依据相邻两键计算。同向经过中间关键帧时保持速度连续，遇到停留段和方向变化时速度归零。首键间距很短会进一步加快起步。希望从静止开始并最终停稳时用 `continuous`。
- 跨切点使用同一组灯光和机位轨迹。两个各长两秒的片段分别传 `rig.take: [0,4]` 和 `rig.take: [2,4]`。相机、灯光与主体共用四秒动作时钟。快门采样覆盖三维层，不会拖糊画面外加的字幕。
- `vault` 的 `rig.atlas` 表示图集列数与行数，分别为 1 至 32 的整数。旧图集默认 18 列 10 行。V6 的 [Wide-Wall.mp4](../film/v7/Wide-Wall.mp4) 使用 `[15,13]`，每格 256 × 144，189 个组件和中间六个预留格共 195 格。传入自己的一张图片或一条视频时，确保文件布局与参数相同。

## 60 秒音乐与动作

[合成工程](../film/v6/audio/score.py) 使用固定随机种子，保留了前版乐器的合成方法，新增阻尼钢弦、木质共鸣、金属滑轨、玻璃和纸张声。每分钟 120 拍，4/4 拍共 30 小节。50 fps 时间线的每一拍是 25 帧。配乐和拟音都从零秒开始，增益均为 1。换镜头时可以单独调整 `Foley.wav`，让音乐的和声与延音继续。

| 时间 | 音乐和动作 |
| --- | --- |
| 0–11 秒 | B 小调的四音动机。三段材质交替后，镜组、滑轨和玻璃声分别对应转动、拉焦和布光 |
| 11–16 秒 | 收掉近处的敲击，用持续弦乐接住六次背景变化 |
| 16–27 秒 | 字形弹出时短弓和木质击打交替，进入纹理段后加入纸页与压印 |
| 27–44 秒 | 展开容器时加宽声场，进入交互段前急收，再用较近的机械触点恢复节奏 |
| 44–56 秒 | 数据汇合时抬高弦乐，展墙加入铜管层。拟音依次安排 1、8、180 个短促触点，单个触点包含机械回声 |
| 56–60 秒 | 三件依次压合，短暂停顿后在第 58 秒落到 B 大调，尾音衰减至静音 |

## 复核与重建

```sh
npm run lib
node --test scripts/test-motion5.mjs scripts/test-motion6.mjs
python3 -B film/v6/audio/verify.py
```

运动测试检查曲线、停留、折返、跨切点的灯光与快门时钟，以及图集和组件参数校验。测试直接更新 Three.js 摄影机和着色器参数。图像质量可用上面的三帧抽查。

声音复核使用 Node、Python 3、FFmpeg 与 FFprobe，经过项目的实际混音程序并额外编码一次 320 kb/s AAC。运行后刷新 [Audio.json](../film/v6/audio/Audio.json)。文件每声道含 2,880,000 个采样，两轨均为 48 kHz、24 位立体声 PCM。原版混音与 AAC 解码后综合响度均为 −14.8 LUFS，响度范围均为 6.8 LU。PCM 真峰值为 −2.3 dBTP，AAC 解码后为 −2.4 dBTP。

如需更改配乐或拟音设计，在装有 NumPy 和 SciPy 的环境执行 `python3 -B film/v6/audio/score.py`。脚本会覆盖两条 WAV 和声音报告。保留手工调整过的文件时，先另存副本。
