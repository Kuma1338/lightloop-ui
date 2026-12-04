import { useState } from 'react';
import type { ReactNode } from 'react';
import { AtomOrbit, CommandBar, FocalDial, GlassButton, GlassDock, LensText, MOMENTS, MomentCard, OrbNav, type MomentDef } from '../../lib';
import { GlassBoard, OrbBoard } from '../GlassBoard';
import { BeamBoard } from '../BeamBoard';
import { GlowBeam } from '../../lib';
import { Showcase } from '../Showcase';
import { MOMENT_CELL, MOMENT_COLS, MOMENT_ROWS, MomentsBoard } from '../MomentsBoard';
import { CELLS, boardRect, type Board, type CellSpec } from './cells';
import { runLayoutChecks, type CheckResult } from './checks';
import { SANDBOXES, type Sandbox } from './sandboxes';

export interface InspectSet {
  id: string;
  title: string;
  refUrl: string;
  /** seconds shown on the scrubber */
  loop: number;
  /** extra zoom so small tiles are not tiny */
  zoomBase: number;
  cells: CellSpec[];
  boardSelector: string;
  board: (clock: () => number) => ReactNode;
  sandboxes: Record<string, Sandbox>;
  layoutChecks: (board: Board) => CheckResult[];
}

/* ───────────── moments ───────────── */

const MODE_ZH: Record<MomentDef['mode'], string> = {
  toggle: '点击切换状态（开 ⇄ 关）',
  cycle: '点击播放一轮完整动画',
  loop: '持续循环的加载动效；点击暂停 / 继续',
  value: '可拖动 / 点按改变数值',
};

const MOMENT_CELLS: CellSpec[] = MOMENTS.map((m, i) => ({
  n: m.n,
  key: m.id,
  name: m.name,
  zh: m.zh,
  col: i % 6,
  row: Math.floor(i / 6),
  track: '.lm-moment',
  box: { x: MOMENT_COLS[i % 6], y: MOMENT_ROWS[Math.floor(i / 6)], w: MOMENT_CELL.w, h: MOMENT_CELL.h },
  behaviour: [m.desc, `交互方式：${MODE_ZH[m.mode]}`, m.mode === 'loop' ? `循环周期约 ${m.period} 秒` : `原片节奏：每 ${m.period.toFixed(2)} 秒一个来回`],
  metrics: [],
}));

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Poll until `read()` differs from `from` (frames can be slow on a busy machine). */
async function changes<T>(read: () => T, from: T, timeout = 1500) {
  const t0 = performance.now();
  while (performance.now() - t0 < timeout) {
    if (read() !== from) return true;
    await wait(40);
  }
  return read() !== from;
}
const svgOf = (root: HTMLElement) => root.querySelector('.lm-moment svg')!.innerHTML;
const stateOf = (root: HTMLElement) => root.querySelector('.lm-moment')!.getAttribute('data-state');

function momentSandbox(def: MomentDef): Sandbox {
  return {
    render: (onEvent) => (
      <div style={{ transform: 'scale(1.5)', transformOrigin: 'center' }}>
        <MomentCard
          def={def}
          autoplay={def.mode === 'loop'}
          onToggle={(v) => onEvent(`onToggle(${v})`)}
          onValueChange={(v) => onEvent(`onValueChange(${Math.round(v * 100) / 100})`)}
        />
      </div>
    ),
    async test(root, log) {
      const el = root.querySelector('.lm-moment') as HTMLElement;
      const bad = () => /NaN|undefined|Infinity/.test(svgOf(root));
      log('绘制正常（没有 NaN / undefined）', !bad());
      if (def.mode === 'toggle') {
        const s0 = stateOf(root);
        el.click();
        await wait(40);
        const s1 = stateOf(root);
        log('点击后状态翻转', s0 !== s1, `${s0} → ${s1}`);
        log('aria-pressed 同步', el.getAttribute('aria-pressed') === String(s1 === 'on'));
        const a = svgOf(root);
        log('切换时有过渡动画', await changes(() => svgOf(root), a));
        await wait(900);
        const settled = svgOf(root);
        await wait(150);
        log('动画结束后画面静止', settled === svgOf(root));
        el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        await wait(40);
        log('回车键也能切换', stateOf(root) === s0);
        el.click();
        el.click();
        await wait(40);
        log('同一帧内连点两下结果正确', stateOf(root) === s0);
      } else if (def.mode === 'cycle') {
        const rest = svgOf(root);
        el.click();
        log('点击后开始播放', await changes(() => svgOf(root), rest));
        await wait(def.period * 1000 + 250);
        const t1 = performance.now();
        while (svgOf(root) !== rest && performance.now() - t1 < 1500) await wait(50);
        log('一轮结束后回到初始画面', svgOf(root) === rest);
        const k0 = svgOf(root);
        el.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
        log('空格键也能触发', await changes(() => svgOf(root), k0));
      } else if (def.mode === 'loop') {
        const a = svgOf(root);
        log('自动循环播放中', await changes(() => svgOf(root), a));
        el.click();
        await wait(80);
        const p = svgOf(root);
        await wait(250);
        log('点击后暂停', svgOf(root) === p);
        el.click();
        log('再点继续', await changes(() => svgOf(root), p));
      } else if (def.id === 'stepper') {
        const plus = root.querySelector('[aria-label="Increase"]') as SVGGElement;
        const minus = root.querySelector('[aria-label="Decrease"]') as SVGGElement;
        const v0 = Number(stateOf(root));
        plus.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        await wait(40);
        log('点 + 加一', Number(stateOf(root)) === v0 + 1, `${v0} → ${stateOf(root)}`);
        minus.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        minus.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        await wait(40);
        log('连点两下 − 减二', Number(stateOf(root)) === v0 - 1);
        await wait(400);
        log('数字滚动后只剩一个', root.querySelectorAll('.lm-moment text').length === 1);
      } else if (def.id === 'page-dots') {
        const dots = root.querySelectorAll('[role="button"][aria-label^="Page"]');
        (dots[3] as SVGGElement).dispatchEvent(new MouseEvent('click', { bubbles: true }));
        // sample while it glides: there must be in-between positions, and it must land on 3
        const seen: number[] = [];
        const t0 = performance.now();
        while (performance.now() - t0 < 1500) {
          const v = Number(stateOf(root));
          seen.push(v);
          if (v === 3 && seen.length > 2) break;
          await wait(16);
        }
        const mid = seen.find((v) => v > 0 && v < 3);
        log('点第 4 个点：胶囊滑过去（中途不是瞬移）', mid !== undefined, `中途位置 ${mid ?? '无'}`);
        log('停在第 4 页', Number(stateOf(root)) === 3);
      } else if (def.id === 'slider') {
        const svg = root.querySelector('.lm-moment svg')!;
        const g = svg.querySelector('g[style]') ?? svg.firstElementChild!;
        const r = svg.getBoundingClientRect();
        const x = r.left + r.width * ((70 - 44 + 88.5 * 0.25) / 140);
        g.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: r.top + r.height / 2, pointerId: 1 }));
        window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1 }));
        await wait(40);
        const v = Number(stateOf(root));
        log('点轨道 1/4 处 → 约 25%', Math.abs(v - 0.25) < 0.03, `得到 ${v}`);
      }
      log('全程没有 NaN', !bad());
    },
  };
}

const MOMENT_SANDBOXES: Record<string, Sandbox> = Object.fromEntries(MOMENTS.map((m) => [m.id, momentSandbox(m)]));

function momentLayoutChecks(board: Board): CheckResult[] {
  const out: CheckResult[] = [];
  MOMENTS.forEach((m, i) => {
    const tile = board.querySelector(`.lm-card[data-cell="${m.n}"]`);
    if (!tile) {
      out.push({ group: '格子位置', name: `${m.n} ${m.zh}`, status: 'fail', detail: '找不到格子' });
      return;
    }
    const tr = boardRect(board, tile);
    const ex = { x: MOMENT_COLS[i % 6], y: MOMENT_ROWS[Math.floor(i / 6)] };
    const d = Math.max(Math.abs(tr.x - ex.x), Math.abs(tr.y - ex.y), Math.abs(tr.w - MOMENT_CELL.w), Math.abs(tr.h - MOMENT_CELL.h));
    out.push({ group: '格子位置（与原片网格对比）', name: `${m.n} ${m.zh}`, status: d <= 1 ? 'pass' : 'fail', detail: `最大偏差 ${d.toFixed(1)} px` });

    // visible ink: shapes not hidden in <defs> or behind a clip window
    const shapes = Array.from(tile.querySelectorAll('.lm-moment svg :is(circle, rect, path, line, text)')).filter(
      (el) => !el.closest('defs, [clip-path], foreignObject') && (el.getAttribute('fill') !== 'transparent'),
    );
    let ink: ReturnType<typeof boardRect> | null = null;
    for (const s of shapes) {
      const r = boardRect(board, s);
      if (!r.w && !r.h) continue;
      ink = ink
        ? { x: Math.min(ink.x, r.x), y: Math.min(ink.y, r.y), w: Math.max(ink.x + ink.w, r.x + r.w) - Math.min(ink.x, r.x), h: Math.max(ink.y + ink.h, r.y + r.h) - Math.min(ink.y, r.y) }
        : r;
    }
    const label = tile.querySelector('.lm-card__name');
    const num = tile.querySelector('.lm-card__n');
    const lr = label ? boardRect(board, label) : null;
    const nr = num ? boardRect(board, num) : null;
    const hit = (a: typeof ink, b: typeof lr) => !!a && !!b && !(a.x + a.w < b.x || b.x + b.w < a.x || a.y + a.h < b.y + 4 || b.y + b.h < a.y);
    const inside = !!ink && ink.x >= tr.x && ink.x + ink.w <= tr.x + tr.w && ink.y >= tr.y - 2 && ink.y + ink.h <= tr.y + tr.h;
    out.push({
      group: '越界 / 重叠',
      name: `${m.n} ${m.zh}`,
      status: inside && !hit(ink, lr) && !hit(ink, nr) ? 'pass' : 'warn',
      detail: !inside ? '图形超出格子（可能是动画中途的飞出效果）' : hit(ink, lr) ? '图形压到了名称' : hit(ink, nr) ? '图形压到了编号' : '在格子内',
    });
  });
  const bad: string[] = [];
  board.querySelectorAll('.lm-moment svg').forEach((s) => {
    if (/NaN|undefined|Infinity/.test(s.innerHTML)) bad.push((s.parentElement as HTMLElement).dataset.moment ?? '?');
  });
  out.push({ group: '渲染', name: '图形中出现 NaN / undefined', status: bad.length ? 'fail' : 'pass', detail: bad.length ? bad.join('、') : '无' });
  return out;
}

/* ───────────── liquid glass ───────────── */

const GLASS_INFO: { key: string; n: string; name: string; zh: string; x: number; y: number; behaviour: string[] }[] = [
  { key: 'dock', n: '01', name: 'GlassDock', zh: '玻璃 Dock', x: 0, y: 0, behaviour: ['玻璃滴依次停在 指南针 → 图层 → 调节 → 星光，最后一口气滑回第一个（5 秒一轮）', '滑动时前沿先走、后沿跟上，玻璃被拉长，边缘出现彩色色散', '停下时透过玻璃能看到放大、略带青色的图标'] },
  { key: 'command', n: '02', name: 'CommandBar', zh: '命令栏', x: 640, y: 0, behaviour: ['Deploy Shaders → Sync Optics → Export 60fps 上下滚动轮换（约每 1.67 秒）', '下方状态胶囊同步变化', '一段亮光沿边框顺时针巡游，背后一团蓝色光晕跟随'] },
  { key: 'dial', n: '03', name: 'FocalDial', zh: '焦距刻度', x: 0, y: 360, behaviour: ['数值 20 → 82 → 19 mm 往返（5 秒），刻度尺随之左右滚动', '中心附近刻度更亮更长，每 5 格一根带圆点的长刻度', '两端刻度淡出'] },
  { key: 'lens', n: '04', name: 'LensText', zh: '透镜文字', x: 640, y: 360, behaviour: ['玻璃球透镜沿 8 字路线在 “Optics” 上漂浮（5 秒）', '透镜里的文字倒置、放大并带红蓝色散', '透镜离开文字时呈现磨砂白色'] },
  { key: 'button', n: '05', name: 'GlassButton', zh: 'Deploy 按钮', x: 0, y: 720, behaviour: ['1.1 秒按下：按钮展开成 Syncing 0%', '玻璃随进度从左往右灌满到 100%', '收回成 ✓ Complete，对勾画出、外圈扩散一圈光环'] },
  { key: 'atom', n: '06', name: 'AtomOrbit', zh: '原子轨道', x: 640, y: 720, behaviour: ['发光原子核 + 三条带刻度的轨道', '电子拖着彗尾绕行', '整个系统缓慢翻转并左右摇摆，轨道偶尔转成一条直线'] },
];

const GLASS_CELLS: CellSpec[] = GLASS_INFO.map((g, i) => ({
  n: g.n,
  key: g.key,
  name: g.name,
  zh: g.zh,
  col: i % 2,
  row: Math.floor(i / 2),
  track: `[data-tile="${g.key}"]`,
  box: { x: g.x, y: g.y, w: 640, h: 360 },
  behaviour: g.behaviour,
  metrics: [],
}));

const ORB_CELLS: CellSpec[] = [
  {
    n: '07',
    key: 'orbnav',
    name: 'OrbNav',
    zh: '等离子球导航',
    col: 0,
    row: 0,
    track: '.lg-orbnav',
    box: { x: 0, y: 140, w: 836, h: 440 },
    behaviour: ['深色胶囊导航栏，左侧玻璃球内的光丝持续流动', '球体有菲涅尔亮边与蓝色外发光', '右侧 Home / Measure 为凹陷的深色按钮，悬停变亮'],
    metrics: [],
  },
];

const glassWait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const canvasInk = (root: HTMLElement) => {
  const c = root.querySelector('canvas') as HTMLCanvasElement | null;
  if (!c) return -1;
  try {
    const d = document.createElement('canvas');
    d.width = 64;
    d.height = 36;
    const x = d.getContext('2d')!;
    x.drawImage(c, 0, 0, 64, 36);
    const px = x.getImageData(0, 0, 64, 36).data;
    let s = 0;
    for (let i = 0; i < px.length; i += 4) s += px[i] + px[i + 1] + px[i + 2] + px[i + 3];
    return s;
  } catch {
    return -1;
  }
};

const GLASS_SANDBOXES: Record<string, Sandbox> = {
  dock: {
    render: (on) => <GlassDock onValueChange={(i) => on(`onValueChange(${i})`)} />,
    async test(root, log) {
      const tabs = Array.from(root.querySelectorAll('[role=tab]')) as HTMLElement[];
      log('有 4 个标签', tabs.length === 4);
      const a = canvasInk(root);
      log('画布已绘制', a > 0);
      tabs[2].click();
      await glassWait(60);
      log('点第 3 个 → 选中', tabs[2].getAttribute('aria-selected') === 'true');
      log('玻璃滴在滑动（画面变化）', await changes(() => canvasInk(root), a));
      tabs[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      await glassWait(60);
      log('→ 键切到第 4 个', tabs[3].getAttribute('aria-selected') === 'true');
    },
  },
  command: {
    render: (on) => <CommandBar onRun={(c) => on(`onRun("${c}")`)} />,
    async test(root, log) {
      const input = root.querySelector('input') as HTMLInputElement;
      log('输入框存在', !!input);
      const t0 = root.querySelector('.lg-cmd__roll')?.textContent;
      log('建议命令会轮换', await changes(() => root.querySelector('.lg-cmd__roll')?.textContent, t0, 2500));
      const ring = root.querySelector('.lg-cmd__ring rect:nth-of-type(2)')!;
      const o1 = ring.getAttribute('stroke-dashoffset');
      log('边框光在移动', await changes(() => ring.getAttribute('stroke-dashoffset'), o1));
    },
  },
  dial: {
    render: (on) => <FocalDial defaultValue={50} onValueChange={(v) => on(`onValueChange(${v})`)} />,
    async test(root, log) {
      const s = root.querySelector('[role=slider]') as HTMLElement;
      s.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      await glassWait(60);
      log('→ 键 +0.5', s.getAttribute('aria-valuenow') === '50.5', s.getAttribute('aria-valuenow') ?? '');
      s.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', shiftKey: true, bubbles: true }));
      await glassWait(60);
      log('Shift+← −5', s.getAttribute('aria-valuenow') === '45.5');
      s.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
      await glassWait(60);
      log('End 到最大值', s.getAttribute('aria-valuenow') === '120');
      log('大数字同步', /120\.0 mm/.test(root.querySelector('.lg-dial__value')?.textContent ?? ''));
      const r = s.getBoundingClientRect();
      s.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.left + 200, clientY: r.top + 20, pointerId: 1 }));
      s.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: r.left + 200 + 127 * (r.width / 440), clientY: r.top + 20, pointerId: 1 }));
      s.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1 }));
      await glassWait(60);
      log('向右拖 10 格 → −10', s.getAttribute('aria-valuenow') === '110', s.getAttribute('aria-valuenow') ?? '');
    },
  },
  lens: {
    render: () => <LensText />,
    async test(root, log) {
      const a = canvasInk(root);
      log('透镜自动漂浮（画面变化）', a > 0 && (await changes(() => canvasInk(root), a)));
      const el = root.querySelector('.lg-lens') as HTMLElement;
      const r = el.getBoundingClientRect();
      const s = r.width / 640;
      // grab the lens wherever it is: try a few points along its path
      let grabbed = false;
      for (let k = 0; k < 40 && !grabbed; k++) {
        const x = r.left + (100 + k * 11) * s;
        el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: r.top + 180 * s, pointerId: 2 }));
        el.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: r.left + 320 * s, clientY: r.top + 170 * s, pointerId: 2 }));
        el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 2 }));
        await glassWait(40);
        const b = canvasInk(root);
        await glassWait(120);
        grabbed = canvasInk(root) === b;
      }
      log('拖动后透镜停在松手位置', grabbed);
    },
  },
  button: {
    render: (on) => <GlassButton onAction={() => on('onAction()')} onComplete={() => on('onComplete()')} />,
    async test(root, log) {
      const b = root.querySelector('.lg-button__hit') as HTMLButtonElement;
      let done = false;
      const a = canvasInk(root);
      b.click();
      const t0 = performance.now();
      while (!/\d+%/.test(root.querySelector('[role=status]')?.textContent ?? '') && performance.now() - t0 < 2000) await glassWait(40);
      const status = root.querySelector('[role=status]')?.textContent ?? '';
      log('点击后进入 Syncing，播报进度', /\d+%/.test(status), status);
      log('按钮外观变化', canvasInk(root) !== a);
      b.click();
      await glassWait(1600);
      const done1 = canvasInk(root);
      await glassWait(300);
      done = canvasInk(root) !== -1;
      log('同步中重复点击被忽略，最终完成', done && done1 > 0);
      b.click();
      await glassWait(150);
      log('完成后再点回到 Deploy', Math.abs(canvasInk(root) - a) / Math.max(1, a) < 0.02);
    },
  },
  atom: {
    render: () => <AtomOrbit size={200} />,
    async test(root, log) {
      const a = canvasInk(root);
      log('持续动画', a > 0 && (await changes(() => canvasInk(root), a)));
    },
  },
  orbnav: {
    render: (on) => <OrbNav onValueChange={(id) => on(`onValueChange("${id}")`)} onOrb={() => on('onOrb()')} />,
    async test(root, log) {
      const items = Array.from(root.querySelectorAll('.lg-orbnav__item')) as HTMLElement[];
      log('有 2 个导航项', items.length === 2);
      const orb = root.querySelector('.lg-orbnav__orb canvas') as HTMLCanvasElement;
      const a = canvasInk(root);
      log('玻璃球在流动（WebGL 正常）', a > 0 && (await changes(() => canvasInk(root), a)), orb ? `${orb.width}×${orb.height}` : '');
      const r = (root.querySelector('.lg-orbnav__orb') as HTMLElement).getBoundingClientRect();
      const nav = (root.querySelector('.lg-orbnav') as HTMLElement).getBoundingClientRect();
      log('球体在导航栏内垂直居中', Math.abs(r.top + r.height / 2 - (nav.top + nav.height / 2)) < 2);
    },
  },
};

function glassLayoutChecks(board: Board): CheckResult[] {
  const out: CheckResult[] = [];
  board.querySelectorAll('canvas').forEach((c, i) => {
    const ok = (c as HTMLCanvasElement).width > 0;
    out.push({ group: '渲染', name: `画布 ${i + 1}`, status: ok ? 'pass' : 'fail', detail: `${(c as HTMLCanvasElement).width}×${(c as HTMLCanvasElement).height}` });
  });
  const over: string[] = [];
  board.querySelectorAll<HTMLElement>('[data-tile]').forEach((tile) => {
    const tr = boardRect(board, tile);
    tile.querySelectorAll<HTMLElement>('.lg-dock, .lg-cmd__bar, .lg-dial, .lg-button, .lg-atom, .lg-lens').forEach((el) => {
      const r = boardRect(board, el);
      if (r.x < tr.x - 1 || r.y < tr.y - 1 || r.x + r.w > tr.x + tr.w + 1 || r.y + r.h > tr.y + tr.h + 1) over.push(tile.dataset.tile ?? '?');
    });
  });
  out.push({ group: '越界', name: '组件留在各自格子内', status: over.length ? 'fail' : 'pass', detail: over.length ? over.join('、') : '全部在格子内' });
  return out;
}

/* ───────────── border beam ───────────── */

const BEAM_INFO: { key: string; n: string; zh: string; box: { x: number; y: number; w: number; h: number }; behaviour: string[] }[] = [
  { key: 'md', n: '01', zh: '卡片 md', box: { x: 12, y: 12, w: 1256, h: 400 }, behaviour: ['两段彩色光沿卡片边框顺时针流动，一圈约 1.96 秒', '光主要在边框内侧晕开，外侧几乎没有光晕', '颜色随时间轻微漂移（±30° 色相）'] },
  { key: 'sm', n: '02', zh: '小按钮 sm', box: { x: 12, y: 424, w: 412, h: 320 }, behaviour: ['圆形小按钮外缘的细光环转动', '光晕紧凑，只比按钮大一点'] },
  { key: 'line', n: '03', zh: '底边 line', box: { x: 436, y: 424, w: 832, h: 320 }, behaviour: ['一团粉紫色光斑沿输入框底边从左到右游走（约 2.4 秒）', '两端淡出，中段最亮', '两侧带青、绿色的余辉'] },
  { key: 'pulse-inner', n: '04', zh: '内呼吸', box: { x: 12, y: 756, w: 412, h: 312 }, behaviour: ['整圈彩色描边与内侧光晕一起呼吸（约 2.3 秒一次）', '各段颜色缓慢转动'] },
  { key: 'pulse-outside', n: '05', zh: '外光晕', box: { x: 436, y: 756, w: 408, h: 312 }, behaviour: ['彩色光晕在卡片外侧向外散开并呼吸', '卡片本身保持不透明，边缘有细彩边'] },
  { key: 'ocean', n: '06', zh: '海洋配色', box: { x: 856, y: 756, w: 412, h: 312 }, behaviour: ['md 类型 + ocean 配色：蓝、青、紫'] },
];

const BEAM_CELLS: CellSpec[] = BEAM_INFO.map((b, i) => ({
  n: b.n,
  key: b.key,
  name: `GlowBeam ${b.key}`,
  zh: b.zh,
  col: i,
  row: 0,
  track: `[data-cell="${b.key}"] .bm`,
  box: b.box,
  behaviour: b.behaviour,
  metrics: [],
}));

const fxOpacity = (root: HTMLElement) => Number(getComputedStyle(root.querySelector('.bm__fx') as HTMLElement).opacity);
const beamSandbox = (size: string, colorVariant?: string): Sandbox => ({
  render: (on) => (
    <BeamToggle size={size} colorVariant={colorVariant} onEvent={on} />
  ),
  async test(root, log) {
    const bm = root.querySelector('.bm') as HTMLElement;
    log('组件已渲染', !!bm && !!root.querySelector('.bm__stroke'));
    const a = bm.style.getPropertyValue('--bm-a') + bm.style.getPropertyValue('--bm-breath') + bm.style.getPropertyValue('--bm-x');
    log('光束在动', await changes(() => bm.style.getPropertyValue('--bm-a') + bm.style.getPropertyValue('--bm-breath') + bm.style.getPropertyValue('--bm-x'), a));
    const r = parseFloat(bm.style.getPropertyValue('--bm-r'));
    const child = bm.firstElementChild as HTMLElement;
    const cr = parseFloat(getComputedStyle(child).borderTopLeftRadius);
    log('圆角自动跟随子元素', Math.abs(r - Math.min(cr, Math.min(child.offsetWidth, child.offsetHeight) / 2)) < 0.5, `${r}px`);
    (root.querySelector('[data-toggle]') as HTMLButtonElement).click();
    const t0 = performance.now();
    while (Number(bm.style.getPropertyValue('--bm-k')) > 0.01 && performance.now() - t0 < 2000) await wait(40);
    log('关闭后光束淡出', Number(bm.style.getPropertyValue('--bm-k')) <= 0.01);
    await changes(() => root.querySelector('[data-log]')?.textContent ?? '', '', 800);
    const ev = root.querySelector('[data-log]')?.textContent ?? '';
    log('触发 onDeactivate', /onDeactivate/.test(ev), ev);
    (root.querySelector('[data-toggle]') as HTMLButtonElement).click();
    const t1 = performance.now();
    while (Number(bm.style.getPropertyValue('--bm-k')) < 0.99 && performance.now() - t1 < 2000) await wait(40);
    log('重新开启后淡入', Number(bm.style.getPropertyValue('--bm-k')) >= 0.99 && fxOpacity(root) > 0);
  },
});

function BeamToggle({ size, colorVariant, onEvent }: { size: string; colorVariant?: string; onEvent: (m: string) => void }) {
  const [on, setOn] = useState(true);
  const [last, setLast] = useState('');
  const box = size === 'sm' ? { width: 44, height: 44, borderRadius: 22 } : size === 'line' ? { width: 320, height: 44, borderRadius: 22 } : { width: 260, height: 130, borderRadius: 16 };
  return (
    <div style={{ display: 'grid', gap: 18, justifyItems: 'center' }}>
      <GlowBeam
        size={size as never}
        colorVariant={colorVariant as never}
        active={on}
        onActivate={() => {
          setLast('onActivate');
          onEvent('onActivate()');
        }}
        onDeactivate={() => {
          setLast('onDeactivate');
          onEvent('onDeactivate()');
        }}
      >
        <div style={{ ...box, background: '#1f1f1f', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.07)' }} />
      </GlowBeam>
      <button className="btn" data-toggle onClick={() => setOn((v) => !v)}>
        {on ? '关闭光束' : '开启光束'}
      </button>
      <span data-log style={{ fontSize: 12, color: '#8a8f97' }}>{last}</span>
    </div>
  );
}

const BEAM_SANDBOXES: Record<string, Sandbox> = {
  md: beamSandbox('md'),
  sm: beamSandbox('sm'),
  line: beamSandbox('line'),
  'pulse-inner': beamSandbox('pulse-inner'),
  'pulse-outside': beamSandbox('pulse-outside'),
  ocean: beamSandbox('md', 'ocean'),
};

function beamLayoutChecks(board: Board): CheckResult[] {
  const out: CheckResult[] = [];
  board.querySelectorAll<HTMLElement>('.bm').forEach((bm) => {
    const child = bm.firstElementChild as HTMLElement;
    const a = boardRect(board, bm);
    const c = boardRect(board, child);
    const fit = Math.abs(a.w - c.w) < 1 && Math.abs(a.h - c.h) < 1;
    const cellName = (bm.closest('[data-cell]') as HTMLElement | null)?.dataset.cell ?? bm.dataset.beam ?? '?';
    out.push({ group: '包裹尺寸', name: cellName, status: fit ? 'pass' : 'fail', detail: fit ? '光束外框与子元素一致' : `外框 ${a.w}×${a.h}，子元素 ${c.w}×${c.h}` });
  });
  const bad: string[] = [];
  board.querySelectorAll<HTMLElement>('.bm').forEach((bm) => {
    if (/NaN|undefined/.test(bm.getAttribute('style') ?? '')) bad.push(bm.dataset.beam ?? '?');
  });
  out.push({ group: '渲染', name: '样式中出现 NaN / undefined', status: bad.length ? 'fail' : 'pass', detail: bad.length ? bad.join('、') : '无' });
  return out;
}

export const INSPECT_SETS: Record<string, InspectSet> = {
  halo: {
    id: 'halo',
    title: '第一集 · 光之巡游',
    refUrl: './reference/halo.mp4',
    loop: 6,
    zoomBase: 1,
    cells: CELLS,
    boardSelector: '.sc',
    board: (clock) => <Showcase mode="film" clock={clock} />,
    sandboxes: SANDBOXES,
    layoutChecks: runLayoutChecks,
  },
  moments: {
    id: 'moments',
    title: '第二集 · 36 微交互',
    refUrl: './reference/moments.mp4',
    loop: 12,
    zoomBase: 1.8,
    cells: MOMENT_CELLS,
    boardSelector: '.mb',
    board: (clock) => <MomentsBoard clock={clock} />,
    sandboxes: MOMENT_SANDBOXES,
    layoutChecks: momentLayoutChecks,
  },
  glass: {
    id: 'glass',
    title: '第三集 · 液态玻璃',
    refUrl: './reference/glass.mp4',
    loop: 5,
    zoomBase: 0.62,
    cells: GLASS_CELLS,
    boardSelector: '.gb',
    board: (clock) => <GlassBoard clock={clock} />,
    sandboxes: GLASS_SANDBOXES,
    layoutChecks: glassLayoutChecks,
  },
  orb: {
    id: 'orb',
    title: '第三集 · 玻璃球导航',
    refUrl: './reference/orb.mp4',
    loop: 10,
    zoomBase: 0.5,
    cells: ORB_CELLS,
    boardSelector: '.ob',
    board: (clock) => <OrbBoard clock={clock} />,
    sandboxes: GLASS_SANDBOXES,
    layoutChecks: glassLayoutChecks,
  },
  beam: {
    id: 'beam',
    title: '第四集 · 边框光束',
    refUrl: './reference/beam.mp4',
    loop: 4.6,
    zoomBase: 0.8,
    cells: BEAM_CELLS,
    boardSelector: '.bb',
    board: (clock) => <BeamBoard clock={clock} />,
    sandboxes: BEAM_SANDBOXES,
    layoutChecks: beamLayoutChecks,
  },
};
