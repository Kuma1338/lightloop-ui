import { filmAt } from '../timeline';
import refData from '../inspect-ref.json';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface RefSample {
  t: number;
  knob: number | null;
  volume: number | null;
  upload: number | null;
  stars: number;
  seg: number;
  done: boolean;
  collected: boolean;
}

export const REF: RefSample[] = (refData as { samples: RefSample[] }).samples;

export const refAt = (t: number): RefSample => {
  const p = ((t % 6) + 6) % 6;
  return REF[Math.min(REF.length - 1, Math.round(p * 10))];
};

export type Board = HTMLElement;

/** A value shown in the readout table: what the reference does vs what we render. */
export interface Metric {
  label: string;
  ref: (t: number) => string | number | null;
  ours: (board: Board, t: number) => string | number | null;
  /** Allowed numeric difference; for strings equality is required. */
  tol?: number;
}

export interface CellSpec {
  n: string;
  key: string;
  name: string;
  zh: string;
  col: number;
  row: number;
  /** Selector (inside the cell) of the glowing shape the light runs around. */
  track: string;
  /** Outline measured on the reference frames, in board px. */
  refRect?: Rect;
  rectTol?: number;
  /** Cell box on the board (defaults to the 3 × 3 grid position). */
  box?: Rect;
  /** What the reference clip shows for this control. */
  behaviour: string[];
  metrics: Metric[];
}

export const CELL_W = 338;
export const CELL_H = 372;
export const cellOrigin = (c: CellSpec) => (c.box ? { x: c.box.x, y: c.box.y } : { x: 32.5 + c.col * CELL_W, y: 162.5 + c.row * CELL_H });
export const cellBox = (c: CellSpec): Rect => c.box ?? { ...cellOrigin(c), w: CELL_W, h: CELL_H };

const q = (board: Board, n: string, sel: string) => board.querySelector(`[data-cell="${n}"] ${sel}`) as HTMLElement | null;

/** Element rect in unscaled board coordinates. */
export function boardRect(board: Board, el: Element): Rect {
  const b = board.getBoundingClientRect();
  const s = b.width / board.offsetWidth || 1;
  const r = el.getBoundingClientRect();
  return { x: (r.left - b.left) / s, y: (r.top - b.top) / s, w: r.width / s, h: r.height / s };
}

const onOff = (v: boolean | null) => (v == null ? null : v ? '开' : '关');
const yesNo = (v: boolean) => (v ? '是' : '否');

export const CELLS: CellSpec[] = [
  {
    n: '01',
    key: 'switch',
    name: 'Glow Switch',
    zh: '开关',
    col: 0,
    row: 0,
    track: '.ll-switch__track',
    refRect: { x: 129, y: 330, w: 146, h: 67 },
    rectTol: 3,
    behaviour: [
      '每 0.75 秒自动拨动一次（开 0.43 s → 关 1.13 s → 开），滑块约 0.4 s 滑到位',
      '打开时轨道是暗酒红色，彩虹描边变亮；右上角小字 ON / OFF 同步切换',
      '光从下方进入，绕左端、沿上沿，从右端中部离开飞向搜索框',
    ],
    metrics: [
      { label: '开关状态', ref: (t) => onOff(refAt(t).knob == null ? null : refAt(t).knob! > 195), ours: (b) => onOff(q(b, '01', '[role=switch]')?.getAttribute('aria-checked') === 'true') },
      {
        label: '圆钮中心 x (px)',
        ref: (t) => refAt(t).knob,
        ours: (b) => {
          const k = q(b, '01', '.ll-switch__knob');
          if (!k) return null;
          const r = boardRect(b, k);
          return Math.round((r.x + r.w / 2) * 10) / 10;
        },
        tol: 6,
      },
    ],
  },
  {
    n: '02',
    key: 'search',
    name: 'Glow Search',
    zh: '搜索框',
    col: 1,
    row: 0,
    track: '.ll-search__field',
    refRect: { x: 403, y: 297, w: 274, h: 54 },
    rectTol: 3,
    behaviour: [
      '每 0.2 秒打一个字，6 个字母打完后停 0.6 秒，再逐字删除（3 秒一轮）',
      '打满时下方弹出 “128 RESULTS” 胶囊，数字从小往上数',
      '青色光标常亮，空白时显示灰色占位词 Search',
    ],
    metrics: [
      { label: '已输入字数', ref: (t) => filmAt(t).query.length, ours: (b) => (q(b, '02', 'input') as HTMLInputElement | null)?.value.length ?? null },
      { label: '结果胶囊', ref: (t) => yesNo(filmAt(t).results != null), ours: (b) => yesNo(Number(q(b, '02', '.ll-search__chip')?.style.opacity ?? 0) > 0.5) },
    ],
  },
  {
    n: '03',
    key: 'upload',
    name: 'Upload',
    zh: '上传条',
    col: 2,
    row: 0,
    track: '.ll-upload',
    refRect: { x: 732, y: 308, w: 291, h: 78 },
    rectTol: 3,
    behaviour: [
      '进度 1.5 秒涨满（两头慢），显示 Done + 青色对勾约 0.65 秒，再 0.85 秒退回 0',
      '进度条是固定的橙→粉→紫→蓝→青渐变，按进度露出',
      '光从左端进入，绕上沿、右端、下沿，从底部中间往下飞向步进器',
    ],
    metrics: [
      { label: '进度 %', ref: (t) => refAt(t).upload, ours: (b) => Number(q(b, '03', '[role=progressbar]')?.getAttribute('aria-valuenow') ?? NaN), tol: 6 },
      { label: '显示 Done', ref: (t) => yesNo(filmAt(t).upload.status === 'done'), ours: (b) => yesNo(q(b, '03', '.ll-upload__meta')?.textContent === 'Done') },
    ],
  },
  {
    n: '04',
    key: 'slider',
    name: 'Glow Slider',
    zh: '滑块',
    col: 0,
    row: 1,
    track: '.ll-slider__track',
    refRect: { x: 71, y: 739, w: 263, h: 15 },
    rectTol: 3,
    behaviour: [
      '数值在 22 ↔ 92 之间往返（3 秒一轮），右上角大数字同步变化',
      '左侧填充是橙→粉→紫→蓝渐变；圆形拇指是发光彩虹圆环，中间是黑的',
      '光从下方上来，沿轨道下沿往左、绕左端，从上沿飞向开关',
    ],
    metrics: [{ label: '数值', ref: (t) => refAt(t).volume, ours: (b) => Number(q(b, '04', '[role=slider]')?.getAttribute('aria-valuenow') ?? NaN), tol: 4 }],
  },
  {
    n: '05',
    key: 'pass',
    name: 'Holo Pass',
    zh: '全息卡',
    col: 1,
    row: 1,
    track: '.ll-pass',
    refRect: { x: 427, y: 566, w: 224, h: 303 },
    rectTol: 8,
    behaviour: [
      '卡片持续轻微漂浮、倾斜，表面有缓慢移动的光泽',
      '6 秒里有 3 秒显示白色 “✓ Collected” 胶囊（2.05 s 弹出，5.08 s 消失），收藏时描边更亮',
      '中间是彩虹色环 + 柔和的色轮内芯；底部是条形码',
    ],
    metrics: [{ label: '已收藏', ref: (t) => yesNo(refAt(t).collected), ours: (b) => yesNo(q(b, '05', '.ll-pass')?.getAttribute('aria-pressed') === 'true') }],
  },
  {
    n: '06',
    key: 'stepper',
    name: 'Glow Stepper',
    zh: '步进器',
    col: 2,
    row: 1,
    track: '.ll-stepper__body',
    refRect: { x: 741, y: 686, w: 275, h: 87 },
    rectTol: 3,
    behaviour: [
      '每 0.5 秒变一次：23.0 → 21.5 → 23.0 → 24.5 → 26.0 → 24.5 → 23.0',
      '数字像里程表一样滚动：变大从下往上滚，变小从上往下滚',
      '光从上方落下，沿上沿往右、绕右端、沿下沿，从底部往下飞向计时器',
    ],
    metrics: [
      { label: '温度', ref: (t) => filmAt(t).temp.toFixed(1), ours: (b) => q(b, '06', '.ll-roll__sizer')?.textContent ?? null },
    ],
  },
  {
    n: '07',
    key: 'rating',
    name: 'Rating',
    zh: '评分',
    col: 0,
    row: 2,
    track: '.ll-rating__body',
    refRect: { x: 71, y: 1046, w: 261, h: 67 },
    rectTol: 3,
    behaviour: [
      '五颗彩色星（橙、粉、紫、蓝、青）从右往左逐颗熄灭，再从左往右逐颗点亮',
      '满星时下方出现 THANKS FOR RATING',
      '光从右端进入，沿下沿往左、绕左端，从上沿中间往上飞向滑块',
    ],
    metrics: [
      { label: '亮星数', ref: (t) => refAt(t).stars, ours: (b) => Array.from(b.querySelectorAll('[data-cell="07"] .ll-rating__solid')).filter((s) => Number((s as HTMLElement).style.opacity) > 0.5).length, tol: 1 },
    ],
  },
  {
    n: '08',
    key: 'segment',
    name: 'Glow Segment',
    zh: '分段控件',
    col: 1,
    row: 2,
    track: '.ll-segment__body',
    refRect: { x: 404, y: 1077, w: 272, h: 60 },
    rectTol: 3,
    behaviour: [
      '选中项按 Day → Week → Month → Week → Day 循环（3 秒一轮），发光滑块平滑滑动',
      '选中项文字白色加粗，其余灰色',
      '光从右端进入，绕下沿往左，从左端飞向评分',
    ],
    metrics: [
      {
        label: '选中项',
        ref: (t) => ['Day', 'Week', 'Month'][refAt(t).seg],
        ours: (b) => q(b, '08', '[role=radio][aria-checked=true]')?.textContent ?? null,
      },
    ],
  },
  {
    n: '09',
    key: 'timer',
    name: 'Focus Timer',
    zh: '专注计时',
    col: 2,
    row: 2,
    track: '.ll-timer',
    refRect: { x: 784, y: 998, w: 189, h: 189 },
    rectTol: 3,
    behaviour: [
      '0:04 倒数到 0:00（每秒一跳，数字从上往下滚），彩色圆环随剩余时间从右上开始缩短',
      '到 0 后弹出白色对勾圆和 DONE，约 1.2 秒后淡出，回到 0:04',
      '光从上方落下，沿圆周顺时针跑大半圈，从左侧飞向分段控件',
    ],
    metrics: [
      { label: '完成态（对勾）', ref: (t) => yesNo(refAt(t).done), ours: (b) => yesNo(Number((q(b, '09', '.ll-timer__check') as HTMLElement | null)?.style.opacity ?? 0) > 0.5) },
      { label: '显示时间', ref: (t) => (filmAt(t).timer.status === 'done' ? '—' : `0:0${Math.ceil(filmAt(t).timer.remaining - 1e-6)}`), ours: (b) => (q(b, '09', '.is-done') ? '—' : q(b, '09', '.ll-roll__sizer')?.textContent ?? null) },
    ],
  },
];
