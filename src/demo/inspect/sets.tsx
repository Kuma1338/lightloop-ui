import type { ReactNode } from 'react';
import { MOMENTS, MomentCard, type MomentDef } from '../../lib';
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
        await wait(140);
        log('切换时有过渡动画', a !== svgOf(root));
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
        await wait(250);
        log('点击后开始播放', svgOf(root) !== rest);
        await wait(def.period * 1000 + 250);
        log('一轮结束后回到初始画面', svgOf(root) === rest);
        const k0 = svgOf(root);
        el.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
        await wait(250);
        log('空格键也能触发', svgOf(root) !== k0);
      } else if (def.mode === 'loop') {
        const a = svgOf(root);
        await wait(120);
        log('自动循环播放中', svgOf(root) !== a);
        el.click();
        await wait(80);
        const p = svgOf(root);
        await wait(250);
        log('点击后暂停', svgOf(root) === p);
        el.click();
        await wait(150);
        log('再点继续', svgOf(root) !== p);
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
        await wait(120);
        const mid = Number(stateOf(root));
        log('点第 4 个点：胶囊滑过去（中途不是瞬移）', mid > 0 && mid < 3, `中途位置 ${mid}`);
        await wait(400);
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
};
