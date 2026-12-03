<div align="center">

# Lightloop UI

**九个会发光的 React 控件，一束在它们之间循环穿行的光；36 个单色微交互；7 个液态玻璃组件。**

Nine glowing React controls with one beam of light looping through them — plus 36 monochrome micro-interactions and 7 liquid-glass components.

[![CI](https://github.com/Kuma1338/lightloop-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/Kuma1338/lightloop-ui/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-black.svg)](LICENSE)

[在线演示 / Live demo](https://kuma1338.github.io/lightloop-ui/) · [English](#english)

<img src="docs/showcase.gif" width="400" alt="第一集：九个发光控件，一束光在它们之间穿行" /> <img src="docs/moments.gif" width="400" alt="第二集：36 个单色微交互" />

第一集 · 光之巡游　　　　　　　　　　　　第二集 · 36 微交互（[在线](https://kuma1338.github.io/lightloop-ui/?set=moments)）

<img src="docs/glass.gif" width="480" alt="第三集：液态玻璃" />

第三集 · 液态玻璃（[在线](https://kuma1338.github.io/lightloop-ui/?set=glass)）

</div>

---

## 特性

- **9 个完整控件**：开关、搜索框、上传条、滑块、全息卡、步进器、评分、分段控件、专注计时器。全部可交互，支持受控 / 非受控两种用法。
- **光路舞台 `LightStage`**：用 `LightAnchor` 把任意元素标成路线上的一站。光沿控件轮廓走一段，再沿贝塞尔曲线飞向下一站。布局变化（响应式、缩放、旋转屏幕）时路线自动重算。
- **彩虹描边 + 辉光**：每个控件都有一圈缓慢旋转的彩虹描边。亮度跟控件状态走（开关打开、上传完成会更亮），光经过时还会被“点亮”。
- **可访问**：语义化角色（`switch` / `slider` / `radiogroup` / `progressbar` …），支持键盘操作，尊重 `prefers-reduced-motion`。
- **一个 rAF 循环驱动全部动画**：整页只有一个 `requestAnimationFrame`。动画对时钟是确定性的，配合 Playwright 假时钟可以逐帧复现。
- 零运行时依赖（只需 React ≥ 18），JS 约 10 KB gzip，CSS 约 4 KB gzip。

## 安装

```bash
# 直接从 GitHub 安装（仓库内已包含构建好的 dist/）
npm i github:Kuma1338/lightloop-ui
```

```tsx
import { GlowSwitch, GlowSlider } from 'lightloop-ui';
import 'lightloop-ui/style.css';

export default function Settings() {
  return (
    <>
      <GlowSwitch label="Airplane mode" defaultChecked />
      <GlowSlider label="VOLUME" defaultValue={62} />
    </>
  );
}
```

字体：样式默认使用 `Inter` 和 `JetBrains Mono`，没有安装时会回退到系统字体。想要和演示完全一致，可以安装 `@fontsource/inter` 与 `@fontsource/jetbrains-mono`。

## 让光跑起来

```tsx
import { LightStage, LightAnchor, GlowSwitch, GlowRating, GlowSegment } from 'lightloop-ui';

<LightStage route={['a', 'b', 'c']} legDuration={1.2} comets={1}>
  <LightAnchor id="a" enter={{ side: 'left' }} exit={{ side: 'right' }}>
    <GlowSwitch />
  </LightAnchor>
  <LightAnchor id="b" enter={{ side: 'left' }} exit={{ side: 'bottom' }}>
    <GlowRating />
  </LightAnchor>
  <LightAnchor id="c" enter={{ side: 'top', at: 0.3 }} exit={{ side: 'left' }} dir="cw">
    <GlowSegment />
  </LightAnchor>
</LightStage>
```

- `route`：光依次经过的 anchor id，首尾相连成环。
- 每一站花 `legDuration` 秒：先沿轮廓从 `enter` 走到 `exit`，再飞到下一站的 `enter`。
- 端口 `{ side, at }`：`side` 取 `top / right / bottom / left`，`at` 取 0~1，表示在这条边上的位置。
- 光沿的是 anchor 内第一个带 `data-ll-track` 的元素的轮廓（所有内置控件都已设置），所以普通的 `div` 也能当作一站。

### `LightStage` 属性

| 属性 | 默认 | 说明 |
| --- | --- | --- |
| `route` | — | anchor id 数组，决定巡游顺序 |
| `legDuration` | `1.5` | 每一站（含飞行）的秒数 |
| `comets` | `2` | 同时在环上的光点数，均匀分布 |
| `trail` | `0.6` | 拖尾长度（秒） |
| `trailColors` | 白→粉→紫→蓝→青 | 拖尾颜色（从头到尾） |
| `offset` | `6` | 光与轮廓之间的距离（px） |
| `spinSpeed` | `22` | 彩虹描边旋转速度（°/s） |
| `paused` / `timeOffset` | — | 暂停 / 时间偏移（做截图、做演示用） |
| `clock` | — | 外部时钟（秒），例如视频的 `currentTime`；设置后舞台完全跟随它 |

舞台里所有控件的过渡动画都跟随舞台时钟：暂停、拖动、逐帧时，过渡会像视频一样停在中间状态。`useStageClock()` / `useStageFrame(cb)` 可以拿到这个时钟，让自己的动画和光同步。

## 组件

所有控件都同时支持受控（`value` + `onValueChange`）和非受控（`defaultValue`）两种写法。

| 组件 | 主要属性 | 交互 / 无障碍 |
| --- | --- | --- |
| `GlowSwitch` | `checked` `defaultChecked` `onCheckedChange` `label` `onLabel` `offLabel` | `role="switch"`，空格 / 回车 |
| `GlowSearch` | `value` `defaultValue` `onValueChange` `placeholder` `results` `formatResults` `caret` | 原生 `input[type=search]`；`results` 不为空时显示结果胶囊（`role="status"`） |
| `GlowUpload` | `fileName` `progress`(0~1) `status` `doneLabel` | `role="progressbar"`；进度满后显示 Done 和对勾 |
| `GlowSlider` | `value` `defaultValue` `min` `max` `step` `label` `showValue` `formatValue` | 拖动；方向键 / PageUp / PageDown / Home / End；`role="slider"` |
| `HoloPass` | `title` `brand` `serial` `meta` `collected` `onCollectedChange` `float` `tilt` `code` | 点击收藏（`aria-pressed`）；卡片随指针倾斜、待机时漂浮 |
| `GlowStepper` | `value` `defaultValue` `min` `max` `step` `unit` `format` `label` | ± 按钮，数字像里程表一样滚动 |
| `GlowRating` | `value` `defaultValue` `max` `colors` `thanksLabel` | `role="radiogroup"`，方向键；再次点击当前星可清零 |
| `GlowSegment` | `options` `value` `defaultValue` `label` | `role="radiogroup"`，方向键；发光滑块会跟随选中项 |
| `FocusTimer` | `duration` `remaining` `status` `autoStart` `onComplete` `onStatusChange` | 点击开始 / 暂停 / 重置；圆环随剩余时间收缩 |

另外导出：`RollingText`（里程表式文字切换）、`useTween`、`useFrame`、`useControllable`，以及纯函数几何模块 `route`。

## 第二集：36 个微交互（Moments）

单色、轻量的 SVG 微交互，全部以同一个 `Moment` 组件驱动，每个交互只是一份定义（`MomentDef`）：

```tsx
import { Moment, MomentCard, MOMENTS, like, toggleSwitch, stepper } from 'lightloop-ui';

<Moment def={like} autoplay={false} onToggle={(on) => save(on)} />      {/* 切换类 */}
<Moment def={stepper} autoplay={false} value={n} onValueChange={setN} /> {/* 数值类 */}
<MomentCard def={toggleSwitch} />                                      {/* 带编号和名称的方块 */}
{MOMENTS.map((m) => <MomentCard key={m.id} def={m} />)}                 {/* 全部 36 个 */}
```

| 类型 | 交互 | 包含 |
| --- | --- | --- |
| 切换 `toggle` | 点击 / 回车 / 空格；支持受控 `on` + `onToggle` | Switch、Like、Play/Pause、Checkbox、Segmented、Bookmark、Menu、Copy、Dark Mode、Follow、Favorite、Mute、Lock、Add、Pin、Thumbs Up |
| 单次动画 `cycle` | 点一下播放一整轮 | Send、Search、Submit、Add to Cart、Download、Notify |
| 加载动效 `loop` | 持续循环；点击暂停 / 继续 | Orbit Pair、Dash Ring、Wire Cube、Pendulum、Twist Lines、Dot Ring、Star Trace、Refresh、Dot Grid、Constellation、Square Trace |
| 数值 `value` | 拖动 / 点按；`value` + `onValueChange` | Slider、Stepper、Page Dots |

- `autoplay`（默认开启）按原片节奏自动演示：每个交互的切换时刻、动画时长都是从参考视频逐帧测出来的。用户一碰，那一格就交给用户操作。
- 动画全部跟随舞台时钟：放进 `LightStage` 后，暂停 / 拖动时间轴会让过渡停在中间状态，也能用假时钟逐帧截图。
- 自定义一个新交互：写一个 `draw(state)` 函数（拿到 `t / on / e / v` 等数值，返回 SVG），再交给 `<Moment def={...} />` 即可。

## 第三集：液态玻璃（Liquid Glass）

折射、放大、色散、高光与阴影都在 WebGL 片元着色器里实时计算（`GlassRenderer`）；浏览器不支持 WebGL 时自动降级为磨砂玻璃。

| 组件 | 说明 | 交互 / 无障碍 |
| --- | --- | --- |
| `GlassDock` | 一滴玻璃在图标间滑动，前沿先走、后沿跟上，滑动时被拉长并出现色散 | `role="tablist"`，点击 / ← → |
| `CommandBar` | 深色命令栏，建议命令滚动轮换，一束光沿边框巡游 | 可输入，回车触发 `onRun` |
| `FocalDial` | 焦距刻度尺，中心附近刻度更亮更长 | `role="slider"`，拖动 / 方向键（Shift 加速）/ Home / End |
| `LensText` | 玻璃球透镜在大字上漂浮：倒像、放大、色散 | 拖动透镜 |
| `GlassButton` | Deploy → 玻璃随进度灌满 → ✓ Complete + 光环 | 点击；`progress` 可受控；`onAction` / `onComplete`；进度用 `role="status"` 播报 |
| `AtomOrbit` | 发光原子核 + 三条带刻度轨道，电子拖彗尾 | 纯展示 |
| `OrbNav` / `PlasmaOrb` | 深色导航栏，左侧玻璃球内光丝流动 | 按钮，`aria-current` 标记当前项 |

```tsx
import { GlassDock, GlassButton, FocalDial, OrbNav } from 'lightloop-ui';

<GlassDock value={tab} onValueChange={setTab} />
<GlassButton label="Deploy" onAction={start} onComplete={done} />
<FocalDial value={mm} onValueChange={setMm} min={12} max={120} />
<OrbNav items={[{ id: 'home', label: 'Home', icon: 'home' }]} value="home" />
```

展示板 `?set=glass`（六格，5 秒循环）与 `?set=orb`（玻璃球导航）按原片节奏自动演示；`FocalDial` 的数值曲线、`GlassButton` 的进度曲线、`LensText` 的 8 字路线都是从原片逐帧测出来的。

## 主题

所有颜色和字体都是 CSS 变量，可以全局覆盖，也可以只改某一个控件：

```css
:root {
  --ll-c1: #ffb056; /* 彩虹：橙 */
  --ll-c2: #ff5c8a; /* 粉 */
  --ll-c3: #b86bff; /* 紫 */
  --ll-c4: #5a7dff; /* 蓝 */
  --ll-c5: #57d5ff; /* 青 */
  --ll-c6: #eef4ff; /* 高光 */
  --ll-font-sans: 'Inter', system-ui, sans-serif;
  --ll-font-mono: 'JetBrains Mono', ui-monospace, monospace;
}
.my-switch {
  --ll-switch-w: 120px;
  --ll-switch-h: 52px;
  --ll-phase: 90deg; /* 彩虹起始角度 */
}
```

## 开发

```bash
npm install
npm run dev          # http://localhost:5173 演示站
npm test             # 单元测试（Vitest + Testing Library）
npm run e2e          # 端到端测试（Playwright，桌面 + 手机视口）
npm run build        # 构建组件库 dist/ 和演示站 site/
```

### 逐个检查页

演示站顶部的“逐个检查”（`?inspect`；第二集 `?inspect&set=moments`；第三集 `?inspect&set=glass`、`?inspect&set=orb`）可以逐个组件和原片对照：

- 原片与复刻共用一条时间轴：播放、暂停、逐帧、0.1×～1× 慢放，定格时会先回退 0.8 秒再播到目标时刻，保证过渡状态精确；
- 四种对比方式：并排、叠加（可调不透明度）、差异（颜色相减，对齐的地方会变黑）、卷帘；
- 实时读数：开关位置、滑块数值、进度、亮星数、选中项、计时器状态等，原片数值来自逐帧测量；
- 单独操作区：每个组件一个可以直接上手的实例，外加一键自动测试（点击、键盘、输入、拖动，并检查对齐）；
- 整板布局检查：每个控件外框与原片的像素偏差、是否越界或压住标题、文字是否被截断、光点是否在绘制、帧率。

本地开发时把原视频放到 `reference/halo.mp4`（第二集 `reference/moments.mp4`，第三集 `reference/glass.mp4`、`reference/orb.mp4`）会自动加载；线上演示站不带原片，可以在页面里选择本地视频文件。

### 逐帧对比工具

复刻时用了两个脚本，把演示动画和参考视频逐帧对齐：

```bash
# 在 Playwright 假时钟下，把展示板停在任意时刻截图（第二集 --set moments；第三集 --set glass --size 1280x1080 / --set orb --size 836x718）
node tools/capture.mjs --out .compare/ours 0 0.5 1.25
node tools/capture.mjs --out .compare/seq --from 0 --to 5.9 --step 0.1

# 和参考帧（60fps、0001.jpg 起编号）比较：生成并排图、差异热力图，以及按格子统计的误差
node tools/compare.mjs --ref reference/frames --ours .compare/ours --out .compare/report
# 第二集用 6 × 6 网格统计
node tools/compare.mjs --layout moments --ref reference/moments-frames --ours .compare/ours --out .compare/report
```

参考视频不在仓库里，请自行准备。展示板的时间轴在 `src/demo/timeline.ts`，各控件每个状态切换的时刻都是从参考片逐帧测出来的。

## 致谢与声明

灵感来自 [@guanmo_ai](https://x.com/guanmo_ai) 的 “UI Moments” 系列：动效短片 [*Halo*](https://x.com/guanmo_ai/status/2128362845935157712) 与 [36 个微交互合集](https://x.com/guanmo_ai/status/2128463722331177437)；第三集灵感来自 [@VaneAILab 的液态玻璃小交互](https://x.com/VaneAILab/status/2128352946853429381) 与 [@MONABLIZUIUX 的玻璃球导航](https://x.com/MONABLIZUIUX/status/2128401988773728405)。本项目是对这种视觉效果和交互节奏的独立实现：代码从零写起，没有使用原作的源码或素材。名称、文案和品牌元素也都换成了自己的。

## English

Lightloop UI is a small React component library: nine glowing, fully interactive controls (switch, search, upload, slider, holo pass, stepper, rating, segmented control, focus timer) plus `LightStage`, which sends one or more comets of light around any set of elements you mark with `LightAnchor`. The light runs along each control's outline, then flies along a curve to the next one, and the route re-measures itself whenever the layout changes.

```bash
npm i github:Kuma1338/lightloop-ui
```

```tsx
import { LightStage, LightAnchor, GlowSwitch } from 'lightloop-ui';
import 'lightloop-ui/style.css';
```

- Controlled or uncontrolled, accessible roles, keyboard support, `prefers-reduced-motion` aware.
- A single shared `requestAnimationFrame` loop drives everything; animations are deterministic against the clock, so a faked clock can reproduce any frame.
- Theme with CSS custom properties (`--ll-c1 … --ll-c6`, `--ll-font-sans`, `--ll-font-mono`, per-control size variables).
- The showcase (`npm run dev`) replays a 6-second film whose timings were measured frame-by-frame from the reference clip; `tools/capture.mjs` + `tools/compare.mjs` render frames and diff them against reference frames.
- `?inspect` opens a per-component inspector: the reference clip and the replica on one shared timeline (play / pause / frame step / slow motion), side-by-side, overlay, difference and wipe views, live readouts, layout checks, and a one-click interaction self-test for every control. Transitions inside a stage follow the stage clock, so scrubbing freezes them mid-way like a video.

**Set 2 — Moments:** 36 monochrome SVG micro-interactions (toggles, one-shot cycles, loaders and value controls) driven by one `Moment` component: `<Moment def={like} autoplay={false} onToggle={…} />`. Autoplay replays timings measured from the reference clip; any tap hands the tile to the user.

**Set 3 — Liquid glass:** `GlassDock`, `CommandBar`, `FocalDial`, `LensText`, `GlassButton`, `AtomOrbit` and `OrbNav`/`PlasmaOrb`; refraction, magnification, dispersion and highlights are computed in a WebGL fragment shader (`GlassRenderer`) with a frosted fallback.

Inspired by the "UI Moments" series by [@guanmo_ai](https://x.com/guanmo_ai) (*Halo* and the 36-interaction set), and by liquid-glass work from [@VaneAILab](https://x.com/VaneAILab/status/2128352946853429381) and [@MONABLIZUIUX](https://x.com/MONABLIZUIUX/status/2128401988773728405). This is an independent implementation: written from scratch, with no original code or assets, and its own names and copy.

MIT © Kuma1338
