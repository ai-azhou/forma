# Forma Motion 5 · 柔光摄影棚

[摄影棚模型与参数](Studio.md) · [分轨示例](../examples/v7/Timing.project.json) · [主片声音](Camera6.md)

## 给自己的录屏拍一个三维镜头

这条 3.6 秒的镜头从屏幕侧面向正面靠近。机位在 1.8 秒经过第二个关键帧，速度保持连续。主光停在原处，屏幕边缘的高光慢慢移动。

把以下内容存为工程根目录的 `camera.json`。示例使用随附的发布片预览。换录屏时改 `images` 和面板宽高比 `box`。视频按面板比例居中铺满，原声单独放进 `tracks`。需要保持锐利的字幕或角标可以加在屏幕层上方。

```json
{
  "width": 1920, "height": 1080, "fps": 50, "duration": 3.6,
  "layers": [{
    "id": "footage", "duration": 3.6,
    "images": ["public/launch.mp4"], "box": [16, 9],
    "rig": {
      "studio": "soft", "ease": "continuous",
      "paper": 0.9, "power": 0.95,
      "azimuth": [[0,-33],[1.8,-14],[3.6,8]],
      "elevation": 8, "bank": 0,
      "dolly": [[0,4.9],[1.8,4.35],[3.6,4]],
      "sweep": [[0,-0.3],[3.6,0.9]],
      "focus": -0.04, "iris": 0.23,
      "shutter": 144, "samples": 4
    }
  }]
}
```

在工程根目录使用 Node 22.12 或更高版本、FFmpeg、FFprobe 和支持 WebGL 2 半浮点渲染目标的 Chrome。首次安装依赖执行 `npm ci`。先验证配方，抽查中间帧，再导出 ProRes 422 HQ。

```sh
npm run lib
node scripts/agent.mjs validate camera.json
node scripts/agent.mjs still camera.json --at 1.8 --out output/Test/shot.png
node scripts/agent.mjs render camera.json --quality master --codec prores --out output/Test/shot.mov --jobs 2
```

## 先调机位，再调高光

| 看到的问题 | 建议操作 |
| --- | --- |
| 经过中间机位顿一下 | 设 `rig.ease` 为 `continuous`。同向通过关键帧时保留速度，端点、平台和折返处速度归零。需要停留就连续给出两次相同值。平面轨迹与容器镜头分别设置 `layer.ease` 和 `camera.ease` |
| 高光一路追着主体跑 | `rig.studio` 设为 `soft`。大面积主光、补光与黑旗固定，`sweep` 单独控制移动高光，单位为弧度。先用常数 0.5 定光，再写两个关键帧。机位 `azimuth`、`elevation`、`bank` 与视场角 `fov` 都用度 |
| 边缘发白或文字模糊 | 调低 `power` 或 `bloom`，再减小 `iris`。焦平面距离为 `dolly + focus`，`focus` 为负值时焦点前移。读字镜头可用 `iris: 0`。柔光默认 `bloom: 0.26`、`grain: 0.012` |
| 滑过画面有跳动 | 先试 `samples: 4`、`shutter: 144`。50 fps 时曝光时间为 8 毫秒。快速旋转可试 8 次采样。拖影过重时降低快门角，静态画面用 1 次采样节约算力 |
| 需要观察相机走位 | 在支持的三维图层上加入 `"view": "set"`，用旁观视角看机位与灯板示意。切回成像机位使用 `"view": "camera"` |

**跨切点保持动作。** 把上例拆成两个 1.8 秒片段时，两层保留完整的机位和灯光曲线。下表按正常播放速度给出分层参数。前一层可以拍摄影棚全景，后一层切到摄影机视角。

| 层 | start | duration | sourceStart | view | rig.take |
| --- | ---: | ---: | ---: | --- | --- |
| 第一层 | 0 | 1.8 | 0 | set | [0, 3.6] |
| 第二层 | 1.8 | 1.8 | 1.8 | camera | [1.8, 3.6] |

`rig.take` 两项依次是本层在连续动作中的入点、整段动作的总秒数。入点加图层时长应小于或等于总秒数。相机关键帧、模型程序动画、动作进度和快门都按同一段时间计算。不要再把入点加进 `offset`。源视频由 `sourceStart` 控制，淡入淡出仍按各层的局部时间计算。项目顶层用于选择素材的 `take` 另见[分轨交付](../examples/v7/Timing.project.json)。

**成像边界。** 柔光模式在线性半浮点缓冲区完成曝光与高光合成，最终输出为 SDR。接触阴影依据场景内实际网格投影，用两种模糊范围区分贴地边缘和外侧半影。透明背景、旁观视角、粒子、帷幔和影廊不绘制地面阴影。不同三维图层之间没有投影。景深和材质由着色器近似计算。

**采样边界。** 快门角范围为 0 至 360 度，默认 144 度。默认采样次数为 1，设为 4 或 8 时在单帧曝光窗口内对三维图层多次求值。视频纹理使用当前帧，外置字幕和标注保持清晰。快门角为 0 时关闭多次采样。时间线自动传入帧率，直接调用三维渲染器时按项目设置 `rig.fps`，缺省为 60。`--quality master` 控制中间帧质量，采样次数在配方里独立设置。旧配方省略新增字段时沿用原有光照和逐段缓动。
