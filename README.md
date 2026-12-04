<div align="center">

<a href="https://kuma1338.github.io/lightloop-ui/"><img src="docs/banner.png" alt="Lightloop UI — 会发光的 React 组件、36 个微交互、液态玻璃" width="100%" /></a>

<br />

[![CI](https://img.shields.io/github/actions/workflow/status/Kuma1338/lightloop-ui/ci.yml?branch=main&style=flat-square&label=CI&logo=githubactions&logoColor=white)](https://github.com/Kuma1338/lightloop-ui/actions/workflows/ci.yml)
[![Demo](https://img.shields.io/github/actions/workflow/status/Kuma1338/lightloop-ui/pages.yml?branch=main&style=flat-square&label=demo&logo=githubpages&logoColor=white&color=57d5ff)](https://kuma1338.github.io/lightloop-ui/)
[![Release](https://img.shields.io/github/v/release/Kuma1338/lightloop-ui?style=flat-square&color=b86bff&logo=github)](https://github.com/Kuma1338/lightloop-ui/releases)
[![React](https://img.shields.io/badge/React-18%2B-61dafb?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?style=flat-square&logo=typescript&logoColor=white)](tsconfig.json)
[![gzip](https://img.shields.io/badge/gzip-40%20KB%20JS%20%2B%205%20KB%20CSS-ff5c8a?style=flat-square)](dist)
[![License](https://img.shields.io/badge/license-MIT-ffb056?style=flat-square)](LICENSE)

**[在线演示](https://kuma1338.github.io/lightloop-ui/)** &nbsp;·&nbsp; **[逐个检查](https://kuma1338.github.io/lightloop-ui/?inspect)** &nbsp;·&nbsp; **[更新日志](CHANGELOG.md)** &nbsp;·&nbsp; **[English](#english)**

</div>

<br />

<table>
<tr>
<td width="50%" align="center" valign="top">
<a href="https://kuma1338.github.io/lightloop-ui/"><img src="docs/showcase.gif" alt="第一集：光之巡游" width="100%" /></a>
<br /><b>01 · 光之巡游</b>
<br /><sub>9 个发光控件，一束光沿着它们的轮廓循环巡游</sub>
<br /><sub><a href="https://kuma1338.github.io/lightloop-ui/">演示</a> · <a href="#第一集光之巡游">文档</a></sub>
</td>
<td width="50%" align="center" valign="top">
<a href="https://kuma1338.github.io/lightloop-ui/?set=moments"><img src="docs/moments.gif" alt="第二集：36 个微交互" width="100%" /></a>
<br /><b>02 · 36 个微交互</b>
<br /><sub>单色 SVG 微交互：切换、单次动画、加载、数值</sub>
<br /><sub><a href="https://kuma1338.github.io/lightloop-ui/?set=moments">演示</a> · <a href="#第二集36-个微交互">文档</a></sub>
</td>
</tr>
<tr>
<td width="50%" align="center" valign="top">
<a href="https://kuma1338.github.io/lightloop-ui/?set=glass"><img src="docs/glass.gif" alt="第三集：液态玻璃" width="100%" /></a>
<br /><b>03 · 液态玻璃</b>
<br /><sub>WebGL 实时折射、色散的 7 个玻璃组件</sub>
<br /><sub><a href="https://kuma1338.github.io/lightloop-ui/?set=glass">演示</a> · <a href="#第三集液态玻璃">文档</a></sub>
</td>
<td width="50%" align="center" valign="top">
<a href="https://kuma1338.github.io/lightloop-ui/?set=beam"><img src="docs/beam.gif" alt="第四集：边框光束" width="100%" /></a>
<br /><b>04 · 边框光束</b>
<br /><sub>包住任意元素，一束彩色光沿边框流动</sub>
<br /><sub><a href="https://kuma1338.github.io/lightloop-ui/?set=beam">演示</a> · <a href="#第四集边框光束">文档</a></sub>
</td>
</tr>
</table>

## 目录

- [亮点](#亮点)
- [快速开始](#快速开始)
- [第一集：光之巡游](#第一集光之巡游)
- [第二集：36 个微交互](#第二集36-个微交互)
- [第三集：液态玻璃](#第三集液态玻璃)
- [第四集：边框光束](#第四集边框光束)
- [主题定制](#主题定制)
- [逐帧还原工具链](#逐帧还原工具链)
- [开发](#开发)
- [致谢与声明](#致谢与声明)
- [English](#english)

## 亮点

|  |  |
| --- | --- |
| 🎬 **逐帧还原** | 每个控件的状态切换时刻、动画曲线都从参考视频逐帧测量，自带对照工具和“逐个检查”页面 |
| 🧩 **真组件，不是动画** | 53 个组件（9 + 36 + 7 + 1 个五种形态的边框光束），受控 / 非受控两种写法，键盘操作与读屏语义（ARIA） |
| ⏱ **确定性时钟** | 整页只有一个 `requestAnimationFrame`，所有过渡跟随舞台时钟，可暂停、可拖动、可逐帧截图 |
| 🔮 **WebGL 玻璃** | 折射、放大、色散、高光全部在着色器里实时计算；不支持 WebGL 时自动降级为磨砂 |
| 🪶 **零运行时依赖** | 只需要 React ≥ 18；JS 约 40 KB gzip，CSS 约 5 KB gzip |
| ✅ **有测试** | Vitest 单元测试 + Playwright 端到端测试（桌面与手机视口），每次提交自动跑 |

## 快速开始

```bash
# 从 GitHub 安装（仓库内含构建好的 dist/）
npm i github:Kuma1338/lightloop-ui
```

```tsx
import { GlowSwitch, Moment, like, GlassDock } from 'lightloop-ui';
import 'lightloop-ui/style.css';

export default function App() {
  return (
    <>
      <GlowSwitch label="Airplane mode" defaultChecked />
      <Moment def={like} autoplay={false} onToggle={(on) => console.log(on)} />
      <GlassDock onValueChange={(i) => console.log(i)} />
    </>
  );
}
```

> [!TIP]
> 样式默认使用 `Inter` 与 `JetBrains Mono`，没装时回退到系统字体。想和演示完全一致，安装 `@fontsource/inter` 和 `@fontsource/jetbrains-mono` 即可。

---

## 第一集：光之巡游

九个带彩虹描边与辉光的控件，加上一个 `LightStage`：用 `LightAnchor` 标记路线上的每一站，光沿控件轮廓走一段，再沿贝塞尔曲线飞向下一站；布局变化时路线自动重算。

- `route`：光依次经过的 anchor id，首尾相连成环；每一站花 `legDuration` 秒（沿轮廓 + 飞行）。
- 端口 `{ side, at }`：`side` 为 `top / right / bottom / left`，`at` 为 0~1。
- 光沿 anchor 内第一个带 `data-ll-track` 的元素走（内置控件都已设置），普通 `div` 也能当一站。

```tsx
import { LightStage, LightAnchor, GlowSwitch, GlowRating, GlowSegment } from 'lightloop-ui';

<LightStage route={['a', 'b', 'c']} legDuration={1.2} comets={1}>
  <LightAnchor id="a" enter={{ side: 'left' }} exit={{ side: 'right' }}>
    <GlowSwitch />
  </LightAnchor>
  <LightAnchor id="b" enter={{ side: 'left' }} exit={{ side: 'bottom' }}>
    <GlowRating />
  </LightAnchor>
  <LightAnchor id="c" enter={{ side: 'top', at: 0.3 }} exit={{ side: 'left' }}>
    <GlowSegment />
  </LightAnchor>
</LightStage>
```

<details>
<summary><b>LightStage 属性</b></summary>

| 属性 | 默认 | 说明 |
| --- | --- | --- |
| `route` | — | anchor id 数组，决定巡游顺序 |
| `legDuration` | `1.5` | 每一站（含飞行）的秒数 |
| `comets` | `2` | 同时在环上的光点数，均匀分布 |
| `trail` | `0.6` | 拖尾长度（秒） |
| `trailColors` | 白→粉→紫→蓝→青 | 拖尾颜色（从头到尾） |
| `offset` | `6` | 光与轮廓之间的距离（px） |
| `spinSpeed` | `22` | 彩虹描边旋转速度（°/s） |
| `paused` / `timeOffset` | — | 暂停 / 时间偏移（截图、演示用） |
| `clock` | — | 外部时钟（秒），例如视频的 `currentTime` |

`useStageClock()` / `useStageFrame(cb)` 可以拿到舞台时钟，让自己的动画与光同步。

</details>

<details>
<summary><b>9 个控件的属性</b></summary>

所有控件都支持受控（`value` + `onValueChange`）和非受控（`defaultValue`）。

| 组件 | 主要属性 | 交互 / 无障碍 |
| --- | --- | --- |
| `GlowSwitch` | `checked` `defaultChecked` `onCheckedChange` `label` `onLabel` `offLabel` | `role="switch"`，空格 / 回车 |
| `GlowSearch` | `value` `onValueChange` `placeholder` `results` `formatResults` `caret` | 原生搜索框；有结果时显示胶囊（`role="status"`） |
| `GlowUpload` | `fileName` `progress`(0~1) `status` `doneLabel` | `role="progressbar"`；满格显示 Done 与对勾 |
| `GlowSlider` | `value` `min` `max` `step` `label` `showValue` `formatValue` | 拖动；方向键 / PageUp / PageDown / Home / End |
| `HoloPass` | `title` `brand` `serial` `meta` `collected` `onCollectedChange` `float` `tilt` | 点击收藏（`aria-pressed`），随指针倾斜 |
| `GlowStepper` | `value` `min` `max` `step` `unit` `format` `label` | ± 按钮，里程表式数字滚动 |
| `GlowRating` | `value` `max` `colors` `thanksLabel` | `role="radiogroup"`，方向键；再点当前星清零 |
| `GlowSegment` | `options` `value` `label` | `role="radiogroup"`，方向键 |
| `FocusTimer` | `duration` `remaining` `status` `autoStart` `onComplete` | 点击开始 / 暂停 / 重置 |

另外导出 `RollingText`、`useTween`、`useFrame`、`useControllable` 与几何模块 `route`。

</details>

## 第二集：36 个微交互

单色、轻量的 SVG 微交互，全部由同一个 `Moment` 组件驱动，每个交互只是一份定义（`MomentDef`）。`autoplay`（默认开启）按原片节奏自动演示，用户一碰，那一格就交给用户操作。

| 类型 | 交互 | 数量 |
| --- | --- | --- |
| 切换 `toggle` | 点击 / 回车 / 空格；受控 `on` + `onToggle` | 16 |
| 单次动画 `cycle` | 点一下播放一整轮 | 6 |
| 加载动效 `loop` | 持续循环；点击暂停 / 继续 | 11 |
| 数值 `value` | 拖动 / 点按；`value` + `onValueChange` | 3 |

```tsx
import { Moment, MomentCard, MOMENTS, like, stepper } from 'lightloop-ui';

<Moment def={like} autoplay={false} onToggle={save} />
<Moment def={stepper} autoplay={false} value={n} onValueChange={setN} />
{MOMENTS.map((m) => <MomentCard key={m.id} def={m} />)}
```

<details>
<summary><b>全部 36 个</b></summary>

| # | 名称 | # | 名称 | # | 名称 | # | 名称 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | Orbit Pair | 10 | Search | 19 | Pendulum | 28 | Notify |
| 02 | Switch | 11 | Submit | 20 | Download | 29 | Refresh |
| 03 | Like | 12 | Menu | 21 | Twist Lines | 30 | Lock |
| 04 | Play / Pause | 13 | Copy | 22 | Favorite | 31 | Dot Grid |
| 05 | Checkbox | 14 | Slider | 23 | Dot Ring | 32 | Add |
| 06 | Dash Ring | 15 | Dark Mode | 24 | Mute | 33 | Constellation |
| 07 | Send | 16 | Wire Cube | 25 | Stepper | 34 | Pin |
| 08 | Segmented | 17 | Add to Cart | 26 | Page Dots | 35 | Thumbs Up |
| 09 | Bookmark | 18 | Follow | 27 | Star Trace | 36 | Square Trace |

自定义新交互：写一个 `draw(state)`（拿到 `t / on / e / v` 等数值，返回 SVG），交给 `<Moment def={...} />` 即可。

</details>

## 第三集：液态玻璃

折射、放大、色散、高光与阴影都在 WebGL 片元着色器里实时计算（`GlassRenderer`），不支持 WebGL 时自动降级为磨砂玻璃。

<p align="center"><img src="docs/orbnav.png" width="520" alt="等离子玻璃球导航 OrbNav" /></p>

```tsx
import { GlassDock, GlassButton, FocalDial, OrbNav } from 'lightloop-ui';

<GlassDock value={tab} onValueChange={setTab} />
<GlassButton label="Deploy" onAction={start} onComplete={done} />
<FocalDial value={mm} onValueChange={setMm} min={12} max={120} />
<OrbNav items={[{ id: 'home', label: 'Home', icon: 'home' }]} />
```

| 组件 | 说明 | 交互 / 无障碍 |
| --- | --- | --- |
| `GlassDock` | 玻璃滴在图标间滑动，前沿先走、后沿跟上，滑动时色散 | `role="tablist"`，点击 / ← → |
| `CommandBar` | 建议命令滚动轮换，一束光沿边框巡游 | 可输入，回车触发 `onRun` |
| `FocalDial` | 焦距刻度尺，中心刻度更亮更长 | `role="slider"`，拖动 / 方向键（Shift 加速） |
| `LensText` | 玻璃球透镜在大字上漂浮：倒像、放大、色散 | 拖动透镜 |
| `GlassButton` | Deploy → 玻璃灌满 → ✓ Complete + 光环 | 点击；`progress` 可受控；进度用 `role="status"` 播报 |
| `AtomOrbit` | 发光原子核与三条带刻度的轨道 | 纯展示 |
| `OrbNav` / `PlasmaOrb` | 深色导航栏，玻璃球内光丝流动 | `aria-current` 标记当前项 |

## 第四集：边框光束

`GlowBeam` 包住任意卡片、按钮或输入框，一束彩色光沿着它的边框流动；圆角自动从子元素读取，开关时平滑淡入淡出。

```tsx
import { GlowBeam } from 'lightloop-ui';

<GlowBeam size="md">            {/* 卡片：两段光沿边框转圈 */}
  <Card />
</GlowBeam>
<GlowBeam size="line" colorVariant="ocean">  {/* 输入框：光斑沿底边游走 */}
  <SearchInput />
</GlowBeam>
<GlowBeam size="pulse-outside" active={listening} onDeactivate={done}>
  <VoicePanel />
</GlowBeam>
```

| 属性 | 默认 | 说明 |
| --- | --- | --- |
| `size` | `md` | 转圈类：`md` 卡片、`sm` 小按钮、`line` 底边游走；呼吸类：`pulse-inner` 内呼吸、`pulse-outside` 外光晕 |
| `colorVariant` | `colorful` | `colorful` `mono` `ocean` `sunset` `forest` `candy` `ice` `gold`；或用 `colors` 传入自己的色标 |
| `theme` | `dark` | `dark` / `light` |
| `duration` | 1.96 / 2.4 / 2.3 | 一圈或一次呼吸的秒数 |
| `active` | `true` | 关掉时淡出，打开时淡入；配合 `onActivate` / `onDeactivate` |
| `strength` / `brightness` / `glowSize` / `hueRange` | `1` / `1.3` / `1` / `30` | 强度、亮度、光晕大小、色相漂移角度（只影响光，不影响内容） |
| `borderRadius` | 自动 | 不填时读取第一个子元素的圆角 |

和其他组件一样，光束跟随舞台时钟：放进 `LightStage` 可以暂停、拖动、逐帧截图。演示站的 [`?set=beam`](https://kuma1338.github.io/lightloop-ui/?set=beam) 有可以调参数的试验台。

## 主题定制

所有颜色和字体都是 CSS 变量，可以全局覆盖，也可以只改某一个控件：

```css
:root {
  --ll-c1: #ffb056; /* 橙 */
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

## 逐帧还原工具链

这个仓库的每个组件都和参考视频逐帧对照过，工具也一起开源了：

| 工具 | 作用 |
| --- | --- |
| **逐个检查页** `?inspect&set=…` | 原片与复刻共用一条时间轴（播放 / 暂停 / 逐帧 / 慢放），并排、叠加、差异、卷帘四种对照；实时读数、整板布局检查、每个组件一键自动测试 |
| `tools/capture.mjs` | 在 Playwright 假时钟下把展示板停在任意时刻截图，或按固定步长连续截图 |
| `tools/compare.mjs` | 与参考帧比较，输出并排图、差异热力图和按格统计的误差 |

<details>
<summary><b>用法</b></summary>

```bash
# 截图：第一集默认；第二集 --set moments；第三集 --set glass --size 1280x1080 或 --set orb --size 836x718
node tools/capture.mjs --out .compare/ours 0 0.5 1.25
node tools/capture.mjs --out .compare/seq --from 0 --to 5.9 --step 0.1

# 对比：参考帧为 60fps、0001.jpg 起编号；第二集加 --layout moments
node tools/compare.mjs --ref reference/frames --ours .compare/ours --out .compare/report
```

参考视频不在仓库里。本地开发时把它们放到 `reference/halo.mp4`、`moments.mp4`、`glass.mp4`、`orb.mp4`、`beam.mp4`，检查页会自动加载；线上演示站可以在页面里选择本地视频文件。

</details>

## 开发

```bash
npm install
npm run dev        # 演示站 http://localhost:5173
npm test           # 单元测试（Vitest + Testing Library）
npm run e2e        # 端到端测试（Playwright，桌面 + 手机视口）
npm run build      # 构建组件库 dist/ 与演示站 site/
```

欢迎提 Issue 和 PR，提交前请看 [贡献指南](CONTRIBUTING.md)。

## 致谢与声明

灵感来自 [@guanmo_ai](https://x.com/guanmo_ai) 的 “UI Moments” 系列（[*Halo*](https://x.com/guanmo_ai/status/2128362845935157712)、[36 个微交互](https://x.com/guanmo_ai/status/2128463722331177437)），[@VaneAILab 的液态玻璃小交互](https://x.com/VaneAILab/status/2128352946853429381)、[@MONABLIZUIUX 的玻璃球导航](https://x.com/MONABLIZUIUX/status/2128401988773728405)，以及 [Libraries.dev 的 Border Beam](https://libraries.dev/beam)（MIT，作者 Jakub Antalik）。本项目是对这些视觉效果和交互节奏的独立实现：代码从零写起，没有使用原作的源码或素材，名称、文案与品牌元素也都换成了自己的。

---

## English

**Lightloop UI** is a React component library in four sets, each recreated frame-by-frame from a reference:

1. **Halo** — nine glowing, fully interactive controls (switch, search, upload, slider, holo pass, stepper, rating, segmented control, focus timer) plus `LightStage`, which sends comets of light along each control's outline and between them.
2. **Moments** — 36 monochrome SVG micro-interactions (toggles, one-shot cycles, loaders, value controls) driven by one `Moment` component.
3. **Liquid glass** — `GlassDock`, `CommandBar`, `FocalDial`, `LensText`, `GlassButton`, `AtomOrbit`, `OrbNav` / `PlasmaOrb`, with refraction, magnification and dispersion computed in a WebGL shader (frosted fallback).
4. **Border beam** — `GlowBeam` wraps any element and runs a coloured beam along its border: `md`, `sm`, `line`, `pulse-inner`, `pulse-outside`, eight palettes, fade in/out.

```bash
npm i github:Kuma1338/lightloop-ui
```

```tsx
import { GlowSwitch, Moment, like, GlassDock } from 'lightloop-ui';
import 'lightloop-ui/style.css';
```

- Controlled or uncontrolled, accessible roles and keyboard support; zero runtime dependencies besides React ≥ 18.
- One shared `requestAnimationFrame` loop; every transition follows the stage clock, so it can be paused, scrubbed and captured frame-by-frame.
- Themeable through CSS custom properties (`--ll-c1 … --ll-c6`, fonts, per-control sizes).
- Ships the fidelity tooling: a per-component inspector (`?inspect`) that plays the reference clip and the replica on one timeline with side-by-side / overlay / difference / wipe views, plus `tools/capture.mjs` and `tools/compare.mjs`.

Independent implementation inspired by [@guanmo_ai](https://x.com/guanmo_ai), [@VaneAILab](https://x.com/VaneAILab/status/2128352946853429381), [@MONABLIZUIUX](https://x.com/MONABLIZUIUX/status/2128401988773728405) and [Libraries.dev Border Beam](https://libraries.dev/beam) — no original code or assets.

<div align="center">
<br />
<sub>MIT © Kuma1338 · <a href="https://kuma1338.github.io/lightloop-ui/">kuma1338.github.io/lightloop-ui</a></sub>
</div>
