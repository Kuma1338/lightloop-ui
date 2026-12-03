import { CELLS, CELL_H, CELL_W, boardRect, cellOrigin, type Board } from './cells';

export type Status = 'pass' | 'warn' | 'fail';
export interface CheckResult {
  group: string;
  name: string;
  status: Status;
  detail: string;
}

const fmt = (n: number) => (Math.round(n * 10) / 10).toString();

/** Static layout checks on the live board. */
export function runLayoutChecks(board: Board): CheckResult[] {
  const out: CheckResult[] = [];

  for (const c of CELLS) {
    const cell = board.querySelector(`[data-cell="${c.n}"]`);
    const track = cell?.querySelector(c.track);
    if (!cell || !track) {
      out.push({ group: '位置', name: `${c.n} ${c.zh}`, status: 'fail', detail: '找不到控件' });
      continue;
    }
    const r = boardRect(board, track);
    const ref = c.refRect!;
    const tol = c.rectTol ?? 3;
    const d = { x: r.x - ref.x, y: r.y - ref.y, w: r.w - ref.w, h: r.h - ref.h };
    const worst = Math.max(...Object.values(d).map(Math.abs));
    out.push({
      group: '位置（与原片外框对比）',
      name: `${c.n} ${c.zh}`,
      status: worst <= tol ? 'pass' : worst <= tol * 2 ? 'warn' : 'fail',
      detail: `Δx ${fmt(d.x)}  Δy ${fmt(d.y)}  Δ宽 ${fmt(d.w)}  Δ高 ${fmt(d.h)} px（容差 ${tol}）`,
    });

    // stays inside its cell and clear of the cell label
    const o = cellOrigin(c);
    const inside = r.x >= o.x && r.y >= o.y && r.x + r.w <= o.x + CELL_W && r.y + r.h <= o.y + CELL_H;
    const label = cell.querySelector('.sc-cell__label');
    const lr = label ? boardRect(board, label) : null;
    // 3px grace: the floating card's rotated bounding box can graze the label's line box without touching glyphs
    const g = 3;
    const hitsLabel = lr ? !(r.x + r.w - g < lr.x || lr.x + lr.w < r.x + g || r.y + r.h - g < lr.y || lr.y + lr.h < r.y + g) : false;
    out.push({
      group: '越界 / 重叠',
      name: `${c.n} ${c.zh}`,
      status: inside && !hitsLabel ? 'pass' : 'fail',
      detail: !inside ? '控件超出了格子' : hitsLabel ? '控件压到了格子底部的标题' : '在格子内，未压住标题',
    });
  }

  // text overflow anywhere on the board
  const overflowed: string[] = [];
  board.querySelectorAll<HTMLElement>('.sc span, .sc div, .sc button, .sc output').forEach((el) => {
    if (!el.childNodes.length || el.children.length > 0) return; // leaf text nodes only
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'absolute') return;
    if (el.scrollWidth > el.clientWidth + 1 && cs.overflow !== 'visible') overflowed.push(`${el.className || el.tagName}: “${el.textContent?.slice(0, 20)}”`);
  });
  out.push({
    group: '文字',
    name: '文字溢出 / 被截断',
    status: overflowed.length ? 'fail' : 'pass',
    detail: overflowed.length ? overflowed.join('；') : '没有被截断的文字',
  });

  // broken inline styles (NaN, undefined)
  const bad: string[] = [];
  board.querySelectorAll<HTMLElement>('[style]').forEach((el) => {
    const s = el.getAttribute('style') ?? '';
    if (/NaN|undefined|Infinity/.test(s)) bad.push(`${el.className}: ${s.slice(0, 60)}`);
  });
  out.push({ group: '渲染', name: '样式中出现 NaN / undefined', status: bad.length ? 'fail' : 'pass', detail: bad.length ? bad.join('；') : '无' });

  // light canvas actually draws
  const canvas = board.querySelector('canvas');
  let lit = 0;
  if (canvas) {
    const d = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    for (let i = 3; i < d.length; i += 16) if (d[i] > 40) lit++;
  }
  out.push({ group: '渲染', name: '光点正在绘制', status: lit > 30 ? 'pass' : 'fail', detail: `画布上点亮的像素采样：${lit}` });
  return out;
}

export function measureFps(): Promise<number> {
  return new Promise((resolve) => {
    let n = 0;
    const start = performance.now();
    const tick = () => {
      n++;
      if (performance.now() - start < 1000) requestAnimationFrame(tick);
      else resolve(Math.round((n * 1000) / (performance.now() - start)));
    };
    requestAnimationFrame(tick);
  });
}
