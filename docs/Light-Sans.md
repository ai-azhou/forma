# 轻字重预设

在配方或图层上指定 `"design":{"preset":"light-sans"}`，子层可以用 `"preset":"default"` 退出。默认字重 375。支持字重的组件先看图层 `weight`，再看 `design.weight`，显示区间 330–485。Geist 为西文首选，中文由系统无衬线回退。字距 `design.tracking` 单位 em。主色 `ink`，强调色 `color`。避免给浅底指定白色字。

在容器图层另加 `"ease":"coast"` 即跳过原本的淡入、飞入或弹跳，仍保留取景和内容动作。子图层的 `ease` 和 `fadeIn` 独立指定。绝大多数新动作按 `duration` 控时，`offset`、`speed` 可调整内部时钟。

| 图层                                | 用法                                                                                                                                                    |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| pressure / outline / hinge          | 输入 text、size。pressure 可传 pointer 控制细字到常规字的扫动。outline 描线转实心，hinge 逐字翻入。                                                     |
| iridium / mirror-type / arc-type    | 前两者分别渲染冷金属和双色反射，后者沿动态基线排单行文字。                                                                                              |
| flipboard / focus-words             | flipboard 的 detail 传翻转前旧字，建议与 text 同字数。仅在指定 design.surface 时生成字块。focus-words 按空格或无空格时按字素分组，starts 对应每组秒数。 |
| inflect / karaoke                   | inflect 的 amount 是从 0 开始的强调字符，可省略，detail 可作副标题。karaoke 支持 items、starts、ends，无底栏和弹跳。                                    |
| haptic / rocker / peel              | haptic 的 amount 为终值，text 可替换数字，detail 为单位。rocker 的 text / detail 为左右两面，pointer 横向控制翘起。peel 用 text 和 color。              |
| token-stream / equation             | items 传分词或逐步表达式。仅显式传 values 时显示 token 编号。equation 的 text 选填作标题。                                                              |
| trace / rank / ratio / matrix       | 前三者传 values 和 items，text 传标题，detail 传单位。rank 按原序。rank 和 ratio 可设 amount 为 0 以显示整数。matrix 的 amount 是 0–100 整数，design.radius 控制方圆。                             |
| planes / triptych / portal          | layers 下子层用 slot 指定 0–2，portal 仅 0。box 为单面宽高。planes 的 items 可选作分层名。portal 默认圆形，非方形 box 可做椭圆。                        |
| proof-sheet / louvers               | images 提供素材。前者连续走片，可传 text 统一注明，后者需要恰好两张素材，box 控制宽高。                                                                 |
| workstation / compare / foil / pass | workstation 省略 text 时没有顶栏。compare 满版对比。foil、pass 去掉固定徽标和编号，text / detail 传自定义主副标题。                                     |

作为配方中的一层

```json
{
  "id": "planes",
  "duration": 3.6,
  "ease": "coast",
  "design": { "preset": "light-sans", "face": "sans", "weight": 375, "tracking": -0.034 },
  "box": [920, 516],
  "layers": [
    { "id": "label", "slot": 0, "size": 179, "text": "One" },
    { "id": "mirror-type", "slot": 1, "text": "Two", "size": 198 },
    { "id": "pressure", "slot": 2, "text": "Three", "size": 171 }
  ]
}
```

## 文案与继承

合并顺序为配方、容器、子层。子层可以只传 `design.tracking` 保留继承的轻字重，也可以传 `design.weight:410` 退出预设。当父级未提供另一项时，单独指定 `face` 或 `weight` 不会触发预设。想在预设中换字重时，请将 `weight` 放在组件图层上，与 `design` 平级。

设计参数可以继承。文字与数据按各自图层解析。举例来说，给 `planes` 传一个 `items` 数组会标注三张面板，内层 `equation` 仍需独立的表达式数组。未提供的核心标题通常会取目录示例，出片前请显式传入 `text`、`items` 或 `values`。

有些组件会隐藏目录附带的示例说明，例如 `inflect` 下的 EMPHASIS、`proof-sheet` 下的 FRAME STUDIES、`rocker` 的 DAY 和 NIGHT、`pass` 的 Forma 和 CREATOR、`foil` 的 Spectral 和 LIMITED SERIES，以及 `trace` 的 h、`ratio` 的 GB。渲染时这些示例值与省略字段的结果相同。若作品需要显示完全相同的字样，可用独立 `label` 叠加。图表单位按字面拼接，百分比排名默认带 %。

项目已经构建后，可在根目录运行 `node --test scripts/light.test.mjs`，验证样式开关、嵌套容器、文案、时序和默认样式兼容性。
