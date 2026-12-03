import { useState, type ReactNode } from 'react';
import {
  FocusTimer,
  GlowRating,
  GlowSearch,
  GlowSegment,
  GlowSlider,
  GlowStepper,
  GlowSwitch,
  GlowUpload,
  HoloPass,
} from '../../lib';

export interface StepResult {
  name: string;
  ok: boolean;
  detail?: string;
}

type Log = (name: string, ok: boolean, detail?: string) => void;
export type SelfTest = (root: HTMLElement, log: Log) => Promise<void>;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const $ = <T extends Element = HTMLElement>(root: ParentNode, sel: string) => root.querySelector(sel) as T | null;
const $$ = <T extends Element = HTMLElement>(root: ParentNode, sel: string) => Array.from(root.querySelectorAll(sel)) as T[];
const key = (el: Element, k: string) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
function typeInto(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
  setter.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}
const center = (el: Element) => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, r };
};

export interface Sandbox {
  render: (onEvent: (msg: string) => void) => ReactNode;
  test: SelfTest;
}

function SearchBox({ onEvent }: { onEvent: (m: string) => void }) {
  const [q, setQ] = useState('');
  const words = ['nebula', 'neon', 'night', 'nova', 'orbit', 'prism'];
  const hits = q ? words.filter((w) => w.startsWith(q.toLowerCase())).length * 16 : null;
  return (
    <GlowSearch
      value={q}
      onValueChange={(v) => {
        setQ(v);
        onEvent(`onValueChange("${v}")`);
      }}
      results={hits}
    />
  );
}

function UploadBox({ onEvent }: { onEvent: (m: string) => void }) {
  const [p, setP] = useState(0.3);
  return (
    <div style={{ display: 'grid', gap: 18, justifyItems: 'center' }}>
      <GlowUpload fileName="nebula-cut.mov" progress={p} />
      <input
        className="ins-range"
        data-testid="upload-range"
        type="range"
        min={0}
        max={100}
        value={Math.round(p * 100)}
        onChange={(e) => {
          setP(Number(e.target.value) / 100);
          onEvent(`progress = ${e.target.value}%`);
        }}
        aria-label="上传进度"
      />
    </div>
  );
}

export const SANDBOXES: Record<string, Sandbox> = {
  switch: {
    render: (on) => <GlowSwitch label="Airplane mode" onCheckedChange={(v) => on(`onCheckedChange(${v})`)} />,
    async test(root, log) {
      const sw = $(root, '[role=switch]')!;
      const knob = $(root, '.ll-switch__knob')!;
      const x0 = center(knob).x;
      log('初始为关', sw.getAttribute('aria-checked') === 'false');
      sw.click();
      await wait(30);
      log('点击后 aria-checked=true', sw.getAttribute('aria-checked') === 'true');
      await wait(550);
      log('状态文字变成 ON（圆钮过半时切换）', $(root, '.ll-switch__state')?.textContent === 'ON');
      const x1 = center(knob).x;
      const track = $(root, '.ll-switch__track')!.getBoundingClientRect();
      log('圆钮滑到右侧且没有出界', x1 > x0 + 20 && center(knob).r.right <= track.right + 0.5, `移动 ${(x1 - x0).toFixed(1)}px`);
      sw.click();
      sw.click();
      sw.click();
      await wait(550);
      log('连点三下（同一帧内）后结果为关，圆钮回到原位', sw.getAttribute('aria-checked') === 'false' && Math.abs(center(knob).x - x0) < 1);
    },
  },
  search: {
    render: (on) => <SearchBox onEvent={on} />,
    async test(root, log) {
      const input = $<HTMLInputElement>(root, 'input')!;
      log('空白时显示占位词', !!$(root, '.ll-search__ph'));
      typeInto(input, 'neb');
      await wait(80);
      log('镜像文字与输入一致', $(root, '.ll-search__mirror')?.textContent?.startsWith('neb') ?? false);
      await wait(450);
      const chip = $(root, '.ll-search__chip')!;
      log('有结果时显示胶囊', Number(chip.style.opacity) > 0.9 && /RESULTS/.test(chip.textContent ?? ''), chip.textContent ?? '');
      const long = 'nebula over the northern ridge tonight';
      input.focus();
      typeInto(input, long);
      input.setSelectionRange(long.length, long.length);
      input.scrollLeft = input.scrollWidth;
      input.dispatchEvent(new Event('scroll'));
      await wait(120);
      const field = $(root, '.ll-search__field')!.getBoundingClientRect();
      const chars = $$(root, '.ll-search__ch');
      const lastR = chars[chars.length - 1]?.getBoundingClientRect();
      const mirror = $(root, '.ll-search__mirror')!;
      log('长文本时显示的文字跟着输入框滚动', Math.abs(mirror.scrollLeft - input.scrollLeft) <= 1 && input.scrollLeft > 0, `输入框滚动 ${input.scrollLeft}px，镜像滚动 ${mirror.scrollLeft}px`);
      log('最后一个字留在输入框里', !!lastR && lastR.right <= field.right - 4, lastR ? `末字右边 ${lastR.right.toFixed(0)}，框右边 ${field.right.toFixed(0)}` : '');
      log('聚焦时使用原生光标（不再画假的光标）', !$(root, '.ll-search__caret') && getComputedStyle(input).caretColor !== 'rgba(0, 0, 0, 0)');
      typeInto(input, '');
      input.blur();
      await wait(450);
      log('清空后胶囊消失', Number(chip.style.opacity) < 0.1);
    },
  },
  upload: {
    render: (on) => <UploadBox onEvent={on} />,
    async test(root, log) {
      const range = $<HTMLInputElement>(root, 'input[type=range]')!;
      typeInto(range, '50');
      await wait(50);
      log('进度 50% 显示 “50%”', $(root, '.ll-upload__meta')?.textContent === '50%');
      log('aria-valuenow = 50', $(root, '[role=progressbar]')?.getAttribute('aria-valuenow') === '50');
      typeInto(range, '100');
      await wait(400);
      log('满格显示 Done', $(root, '.ll-upload__meta')?.textContent === 'Done');
      const check = $(root, '.ll-upload__glyph.is-check')!;
      log('图标换成对勾', Number(check.style.opacity) > 0.9);
      const name = $(root, '.ll-upload__name')!;
      log('文件名没有被截断', name.scrollWidth <= name.clientWidth + 1);
    },
  },
  slider: {
    render: (on) => <GlowSlider defaultValue={40} onValueChange={(v) => on(`onValueChange(${v})`)} />,
    async test(root, log) {
      const thumb = $(root, '[role=slider]')!;
      key(thumb, 'End');
      await wait(30);
      log('End → 100', thumb.getAttribute('aria-valuenow') === '100');
      log('大数字同步', $(root, '.ll-slider__value')?.textContent === '100');
      key(thumb, 'Home');
      key(thumb, 'ArrowRight');
      await wait(30);
      log('Home 后 → 1', thumb.getAttribute('aria-valuenow') === '1');
      const track = $(root, '.ll-slider__track')!;
      const tr = track.getBoundingClientRect();
      track.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: tr.left + tr.width * 0.25, clientY: tr.top + tr.height / 2, pointerId: 1 }));
      track.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1 }));
      await wait(30);
      const v = Number(thumb.getAttribute('aria-valuenow'));
      log('点击轨道 1/4 处 → 约 25', Math.abs(v - 25) <= 1, `得到 ${v}`);
      const c = center(thumb);
      log('拇指圆心对准点击位置', Math.abs(c.x - (tr.left + tr.width * 0.25)) <= 2, `偏差 ${(c.x - (tr.left + tr.width * 0.25)).toFixed(1)}px`);
      log('拇指垂直居中于轨道', Math.abs(c.y - (tr.top + tr.height / 2)) <= 1, `偏差 ${(c.y - (tr.top + tr.height / 2)).toFixed(1)}px`);
    },
  },
  pass: {
    render: (on) => <HoloPass onCollectedChange={(v) => on(`onCollectedChange(${v})`)} />,
    async test(root, log) {
      const card = $(root, '.ll-pass')!;
      log('初始未收藏', card.getAttribute('aria-pressed') === 'false');
      card.click();
      await wait(500);
      const badge = $(root, '.ll-pass__badge')!;
      log('点击后收藏，Collected 胶囊完整显示', card.getAttribute('aria-pressed') === 'true' && Number(badge.style.opacity) > 0.95);
      const br = badge.getBoundingClientRect();
      const cr = card.getBoundingClientRect();
      log('胶囊在卡片内水平居中', Math.abs(br.left + br.width / 2 - (cr.left + cr.width / 2)) < 3);
      const title = $(root, '.ll-pass__title')!.getBoundingClientRect();
      log('胶囊不压标题', br.bottom <= title.top + 2, `胶囊底 ${br.bottom.toFixed(0)} / 标题顶 ${title.top.toFixed(0)}`);
      card.click();
      await wait(500);
      log('再点取消收藏', card.getAttribute('aria-pressed') === 'false' && Number(badge.style.opacity) < 0.05);
    },
  },
  stepper: {
    render: (on) => <GlowStepper defaultValue={27.5} min={16} max={30} step={1.5} onValueChange={(v) => on(`onValueChange(${v})`)} />,
    async test(root, log) {
      const [dec, inc] = $$(root, 'button');
      const text = () => $(root, '.ll-roll__sizer')?.textContent;
      inc.click();
      await wait(30);
      log('+ 一次 → 29.0', text() === '29.0');
      log('再加会超过 30 → + 按钮禁用', (inc as HTMLButtonElement).disabled);
      dec.click();
      dec.click();
      await wait(400);
      log('− 两次 → 26.0', text() === '26.0');
      const items = $$(root, '.ll-roll__item');
      log('滚动动画结束后只剩一个数字', items.length === 1, `当前 ${items.length} 个`);
      const body = $(root, '.ll-stepper__body')!.getBoundingClientRect();
      const val = $(root, '.ll-stepper__value')!.getBoundingClientRect();
      log('数字在两个按钮之间居中（±8px）', Math.abs(val.left + val.width / 2 - (body.left + body.width / 2)) < 8);
    },
  },
  rating: {
    render: (on) => <GlowRating defaultValue={2} onValueChange={(v) => on(`onValueChange(${v})`)} />,
    async test(root, log) {
      const stars = $$(root, '[role=radio]');
      const lit = () => $$(root, '.ll-rating__solid').filter((s) => Number((s as HTMLElement).style.opacity) > 0.5).length;
      stars[4].click();
      await wait(450);
      log('点第 5 颗 → 5 颗亮', lit() === 5);
      log('满星显示感谢语', Number(($(root, '.ll-rating__thanks') as HTMLElement).style.opacity) > 0.9);
      stars[4].dispatchEvent(new PointerEvent('pointerover', { bubbles: true, relatedTarget: document.body, pointerType: 'mouse' }));
      stars[4].click();
      await wait(450);
      log('鼠标仍停在星上时，再点一次能清零（且画面同步熄灭）', lit() === 0 && stars.every((s) => s.getAttribute('aria-checked') === 'false'), `亮着 ${lit()} 颗`);
      stars[4].dispatchEvent(new PointerEvent('pointerout', { bubbles: true, relatedTarget: document.body, pointerType: 'mouse' }));
      key($(root, '[role=radiogroup]')!, 'ArrowRight');
      await wait(450);
      log('方向键 → 1 颗', lit() === 1);
      const rects = stars.map((s) => s.getBoundingClientRect());
      const gaps = rects.slice(1).map((r, i) => r.left - rects[i].left);
      log('五颗星等距', Math.max(...gaps) - Math.min(...gaps) < 1, gaps.map((g) => g.toFixed(1)).join(' / '));
    },
  },
  segment: {
    render: (on) => <GlowSegment defaultValue="Day" onValueChange={(v) => on(`onValueChange("${v}")`)} />,
    async test(root, log) {
      const month = $$(root, '[role=radio]').find((b) => b.textContent === 'Month')!;
      month.click();
      await wait(450);
      log('点 Month → 选中', month.getAttribute('aria-checked') === 'true');
      const thumb = $(root, '.ll-segment__thumb')!.getBoundingClientRect();
      const mr = month.getBoundingClientRect();
      log('发光滑块对准 Month（±1.5px）', Math.abs(thumb.left + thumb.width / 2 - (mr.left + mr.width / 2)) <= 1.5, `偏差 ${(thumb.left + thumb.width / 2 - (mr.left + mr.width / 2)).toFixed(1)}px`);
      key($(root, '[role=radiogroup]')!, 'ArrowLeft');
      await wait(450);
      const week = $$(root, '[role=radio]').find((b) => b.textContent === 'Week')!;
      log('← 回到 Week', week.getAttribute('aria-checked') === 'true');
      const t2 = $(root, '.ll-segment__thumb')!.getBoundingClientRect();
      const wr = week.getBoundingClientRect();
      log('滑块对准 Week', Math.abs(t2.left + t2.width / 2 - (wr.left + wr.width / 2)) <= 1.5);
    },
  },
  timer: {
    render: (on) => <FocusTimer duration={2} onComplete={() => on('onComplete()')} onStatusChange={(s) => on(`onStatusChange("${s}")`)} />,
    async test(root, log) {
      const btn = $(root, '.ll-timer')!;
      const digits = () => $(root, '.ll-roll__sizer')?.textContent;
      log('初始 0:02', digits() === '0:02');
      btn.click();
      await wait(1300);
      log('运行 1.3 秒后显示 0:01', digits() === '0:01');
      btn.click();
      const paused = digits();
      await wait(1100);
      log('暂停后不再走', digits() === paused && btn.getAttribute('aria-label') === 'Start timer');
      btn.click();
      await wait(1300);
      log('继续走完后进入完成态', btn.classList.contains('is-done'));
      await wait(500);
      log('对勾完整显示', Number(($(root, '.ll-timer__check') as HTMLElement).style.opacity) > 0.95);
      btn.click();
      await wait(800);
      log('点一下重置回 0:02', digits() === '0:02' && !btn.classList.contains('is-done'));
    },
  },
};
