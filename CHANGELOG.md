# 更新日志

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [0.4.0] — 2026-12-04 · 第四集：边框光束

### 新增
- `GlowBeam`：包住任意元素，一束彩色光沿边框流动。5 种形态（`md` / `sm` / `line` / `pulse-inner` / `pulse-outside`）、8 种配色、深浅主题、淡入淡出与回调，圆角自动读取。
- 演示站 `?set=beam`：可调参数的试验台 + 与参考组件同布局的对照板；逐个检查页支持第四集。

### 改进
- 手机上合集切换条自动滚到当前一集。

## [0.3.0] — 2026-12-04 · 第三集：液态玻璃

### 新增
- 7 个液态玻璃组件：`GlassDock`、`CommandBar`、`FocalDial`、`LensText`、`GlassButton`、`AtomOrbit`、`OrbNav` / `PlasmaOrb`。
- `GlassRenderer`：WebGL 折射 / 放大 / 色散 / 高光 / 阴影，不支持 WebGL 时降级为磨砂。
- 展示板 `?set=glass`、`?set=orb`，组件图鉴页；逐个检查页支持第三集。

### 修复
- `FocalDial` 在高负载下按键 / 拖动后的数值慢一帧显示。
- 合成指针事件下 `setPointerCapture` 抛错导致拖动失效（同时修复了 `GlowSlider` 与 Moments 的 Slider）。
- 手机上检查页顶栏遮挡标签、宽组件撑出横向滚动条。

## [0.2.0] — 2026-12-04 · 第二集：36 个微交互

### 新增
- `Moment` / `MomentCard` 与 36 个 `MomentDef`（切换、单次动画、加载、数值四类）。
- 展示板 `?set=moments`、组件图鉴；逐个检查页支持多套合集。

### 修复
- 受控 `on` / `value` 优先于自动演示。
- 计数器快速连点丢步。

### 同时包含（第一集的审查修复）
- 逐个检查页 `?inspect`：原片与复刻同步对照、读数、布局检查、一键自测。
- 舞台内过渡跟随舞台时钟；时钟回跳时过渡不再卡住。
- 快速连点 / 连按时丢步（步进器、滑块、评分、分段、开关）；搜索框长文本光标错位；评分悬停预览盖住清零结果。

## [0.1.0] — 2026-12-03 · 第一集：光之巡游

### 新增
- 9 个发光控件与 `LightStage` / `LightAnchor` 光路舞台。
- 逐帧对比工具 `tools/capture.mjs`、`tools/compare.mjs`；CI 与 GitHub Pages。

[0.4.0]: https://github.com/Kuma1338/lightloop-ui/releases/tag/v0.4.0
[0.3.0]: https://github.com/Kuma1338/lightloop-ui/releases/tag/v0.3.0
[0.2.0]: https://github.com/Kuma1338/lightloop-ui/releases/tag/v0.2.0
[0.1.0]: https://github.com/Kuma1338/lightloop-ui/releases/tag/v0.1.0
