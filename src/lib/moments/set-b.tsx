import type { ReactElement } from 'react';
import type { MomentDef } from './kit';
import { Check, G1, Label, Roll, W, arcPath, eb, ei, eio, eo, lerp, mixHex, polar, prog, rad, textWidth } from './kit';

/** Pill whose label rolls between two states (Copy ⇄ Copied, Follow ⇄ Following). */
function rollPill({
  on,
  e,
  id,
  offW,
  onW,
  off,
  onRow,
  h = 36,
}: {
  on: boolean;
  e: number;
  id: string;
  offW: number;
  onW: number;
  off: (x: number) => ReactElement;
  onRow: (x: number) => ReactElement;
  h?: number;
}) {
  const q = eio(prog(e, 0, 0.46));
  const u = on ? q : 1 - q;
  const w = lerp(offW, onW, u);
  return (
    <>
      <defs>
        <clipPath id={`${id}c`}>
          <rect x={-w / 2 + 2} y={-h / 2 + 2} width={w - 4} height={h - 4} rx={h / 2 - 2} />
        </clipPath>
      </defs>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill="none" stroke={W} strokeWidth={2.2} />
      <Roll clipId={`${id}c`} u={q} dir={on ? 1 : -1} from={on ? off(0) : onRow(0)} to={on ? onRow(0) : off(0)} dist={22} />
    </>
  );
}

const CopyIcon = ({ x, lift = 0 }: { x: number; lift?: number }) => (
  <g transform={`translate(${x} 0)`} fill="none" stroke={W} strokeWidth={1.8} strokeLinejoin="round">
    <rect x={-3.5} y={-6.5} width={9} height={10} rx={2} />
    <rect x={-6.5} y={-3.5 - lift} width={9} height={10} rx={2} fill="#161618" />
  </g>
);

export const copy: MomentDef = {
  id: 'copy',
  n: '13',
  name: 'Copy',
  zh: '复制',
  desc: 'Copy 与 ✓ Copied 上下滚动切换，按钮宽度随文字伸缩。',
  mode: 'toggle',
  period: 1.74,
  phase: 0.1,
  split: 0.52,
  onAfter: false,
  aria: (s) => (s.on ? 'Copied' : 'Copy'),
  draw: ({ on, e, id }) => {
    const cw = textWidth('Copy', 15.5);
    const dw = textWidth('Copied', 15.5);
    const lift = !on ? 3 * Math.sin(Math.PI * prog(e, 0.5, 0.85)) : 0;
    return rollPill({
      on,
      e,
      id,
      offW: 80,
      onW: 103,
      off: () => {
        const x0 = -(cw + 19) / 2;
        return (
          <>
            <CopyIcon x={x0 + 6} lift={lift} />
            <Label x={x0 + 18} text="Copy" size={15.5} />
          </>
        );
      },
      onRow: () => {
        const x0 = -(dw + 21) / 2;
        return (
          <>
            <Check x={x0 + 6} y={0.5} s={1} w={2.1} />
            <Label x={x0 + 19} text="Copied" size={15.5} />
          </>
        );
      },
    });
  },
};

export const slider: MomentDef = {
  id: 'slider',
  n: '14',
  name: 'Slider',
  zh: '滑块',
  desc: '拖动白色圆钮；移动越快圆钮越大，停下时缩回。',
  mode: 'value',
  period: 1.72,
  min: 0,
  max: 1,
  auto: (t) => 0.5 + 0.5 * Math.cos((2 * Math.PI * t) / 1.72),
  aria: (s) => `Slider ${Math.round(s.v * 100)}%`,
  draw: ({ v, speed, set, manual }) => {
    const x = lerp(-44, 44.5, v);
    const r = 8 + Math.min(4.5, speed * (manual ? 3 : 2.6));
    return (
      <g
        style={{ cursor: 'pointer', touchAction: 'none' }}
        onPointerDown={(ev) => {
          const svg = (ev.currentTarget as SVGGElement).ownerSVGElement!;
          const rect = svg.getBoundingClientRect();
          const toV = (cx: number) => ((cx - rect.left) / rect.width * 140 - 70 + 44) / 88.5;
          set(toV(ev.clientX));
          try {
            (ev.target as Element).setPointerCapture(ev.pointerId);
          } catch {
            /* synthetic or already released pointer */
          }
          const move = (m: PointerEvent) => set(toV(m.clientX));
          const up = () => {
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', up);
          };
          window.addEventListener('pointermove', move);
          window.addEventListener('pointerup', up);
        }}
      >
        <rect x={-62} y={-20} width={124} height={40} fill="transparent" />
        <line x1={-44} x2={44.5} stroke="#48484d" strokeWidth={3} strokeLinecap="round" />
        <line x1={-44} x2={x} stroke={W} strokeWidth={3} strokeLinecap="round" />
        <circle cx={x} cy={0} r={r} fill={W} />
        <foreignObject x={-60} y={-14} width={120} height={28} style={{ overflow: 'visible' }}>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(v * 100)}
            aria-label="Slider"
            onChange={(ev) => set(Number(ev.target.value) / 100)}
            className="lm-sr-range"
          />
        </foreignObject>
      </g>
    );
  },
};

export const darkMode: MomentDef = {
  scale: 1.18,
  id: 'dark-mode',
  n: '15',
  name: 'Dark Mode',
  zh: '深色模式',
  desc: '月牙被“咬口”移开变成满月，再伸出光芒成为太阳；反之亦然。',
  mode: 'toggle',
  period: 1.2,
  phase: 0.16,
  onAfter: true,
  aria: (s) => (s.on ? 'Light mode' : 'Dark mode'),
  draw: ({ on, e, id }) => {
    // on = sun
    const p = prog(e, 0, 0.34);
    const u = on ? p : 1 - p;
    const bite = 1 - eio(prog(u, 0, 0.5)); // 1 = full crescent
    const sun = eio(prog(u, 0.45, 1));
    const r = lerp(13, 8.5, sun);
    const off = 6.5 + 14 * (1 - bite);
    return (
      <>
        <defs>
          <mask id={`${id}m`}>
            <rect x={-30} y={-30} width={60} height={60} fill="white" />
            <circle cx={off} cy={-off} r={11 * Math.max(0.2, bite)} fill="black" />
          </mask>
        </defs>
        <circle r={r} fill={W} mask={`url(#${id}m)`} />
        {sun > 0.01 &&
          Array.from({ length: 8 }, (_, i) => {
            const a = i * 45 + 25 * (on ? 1 - sun : sun) + 8 * Math.sin(e * 3);
            const p0 = polar(13, a);
            const p1 = polar(13 + 5 * sun, a);
            return <line key={i} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke={W} strokeWidth={2} strokeLinecap="round" opacity={sun} />;
          })}
      </>
    );
  },
};

const CUBE: [number, number, number][] = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x, y, z] as [number, number, number])));
const CUBE_EDGES: [number, number][] = [];
for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
  const d = CUBE[i].reduce((s, v, k) => s + (v !== CUBE[j][k] ? 1 : 0), 0);
  if (d === 1) CUBE_EDGES.push([i, j]);
}
function project(p: [number, number, number], ry: number, rx: number, rz = 0, s = 15) {
  let [x, y, z] = p;
  const cy = Math.cos(ry), sy = Math.sin(ry);
  [x, z] = [x * cy + z * sy, -x * sy + z * cy];
  const cx = Math.cos(rx), sx = Math.sin(rx);
  [y, z] = [y * cx - z * sx, y * sx + z * cx];
  const cz = Math.cos(rz), sz = Math.sin(rz);
  [x, y] = [x * cz - y * sz, x * sz + y * cz];
  return { x: x * s, y: y * s, z };
}

export const wireCube: MomentDef = {
  id: 'wire-cube',
  n: '16',
  name: 'Wire Cube',
  zh: '线框立方体',
  desc: '线框立方体在空中翻滚。点击暂停 / 继续。',
  mode: 'loop',
  period: 4,
  draw: ({ t }) => {
    const ry = rad(30 + 90 * (t - 0.75));
    const rx = rad(25 * Math.sin((2 * Math.PI * (t - 0.75)) / 4) + 10);
    const rz = rad(12 * Math.sin((2 * Math.PI * (t - 0.75)) / 4 + 1));
    const pts = CUBE.map((p) => project(p, ry, rx, rz, 14.5));
    return (
      <g stroke="#d6d6da" strokeWidth={1.1} strokeLinecap="round">
        {CUBE_EDGES.map(([a, b], i) => (
          <line key={i} x1={pts[a].x} y1={pts[a].y} x2={pts[b].x} y2={pts[b].y} opacity={0.55 + 0.45 * ((pts[a].z + pts[b].z) / 2 > -0.4 ? 1 : 0.5)} />
        ))}
      </g>
    );
  },
};

const BAG = 'M -13 -6 H 13 L 10.5 13 H -10.5 Z';
const Badge = ({ s, x = 13, y = -11 }: { s: number; x?: number; y?: number }) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={7} fill={W} stroke="#161618" strokeWidth={1.5} />
      <text fontSize={9} fontWeight={700} fill="#111" textAnchor="middle" dominantBaseline="central" y={0.5} className="lm-text">
        1
      </text>
    </g>
  ) : null;

export const addToCart: MomentDef = {
  scale: 1.25,
  id: 'add-to-cart',
  n: '17',
  name: 'Add to Cart',
  zh: '加入购物车',
  desc: '徽标收起，商品从上方旋转落入袋中，袋子一沉，徽标“1”弹出。',
  mode: 'cycle',
  period: 4 / 3,
  phase: 0,
  rest: 1.33,
  aria: () => 'Add to cart',
  draw: ({ e, id }) => {
    const out = 1 - eio(prog(e, 0.16, 0.38));
    const fall = prog(e, 0.5, 0.72);
    const land = prog(e, 0.68, 0.86);
    const squash = 1 - 0.1 * Math.sin(Math.PI * land);
    const badge = e < 0.6 ? out : eb(prog(e, 0.86, 1.08));
    const iy = lerp(-34, 0, ei(fall));
    return (
      <>
        <defs>
          <clipPath id={`${id}b`}>
            <rect x={-30} y={-80} width={60} height={77} />
          </clipPath>
        </defs>
        {fall > 0 && fall < 1 && (
          <g clipPath={`url(#${id}b)`}>
            <rect x={-3.5} y={iy - 3.5} width={7} height={7} rx={1.6} fill={W} transform={`rotate(${lerp(50, 0, fall)} 0 ${iy})`} />
          </g>
        )}
        <g transform={`translate(0 2) scale(${1 + (1 - squash) * 0.5} ${squash})`} style={{ transformOrigin: '0 13px' }}>
          <path d="M -6.5 -6 V -9 A 6.5 6.5 0 0 1 6.5 -9 V -6" fill="none" stroke={W} strokeWidth={2.2} strokeLinecap="round" />
          <path d={BAG} fill="none" stroke={W} strokeWidth={2.2} strokeLinejoin="round" />
        </g>
        <Badge s={badge} x={14} y={-9} />
      </>
    );
  },
};

export const follow: MomentDef = {
  id: 'follow',
  n: '18',
  name: 'Follow',
  zh: '关注',
  desc: '+ Follow 与 ✓ Following 滚动切换，加号转半圈。',
  mode: 'toggle',
  period: 1.71,
  phase: 0.1,
  split: 0.53,
  onAfter: false,
  aria: (s) => (s.on ? 'Following' : 'Follow'),
  draw: ({ on, e, id }) => {
    const fw = textWidth('Follow', 14.5);
    const gw = textWidth('Following', 14.5);
    const spin = !on ? 90 * (1 - eo(prog(e, 0.1, 0.45))) : 0;
    return rollPill({
      on,
      e,
      id,
      offW: 80,
      onW: 105,
      off: () => {
        const x0 = -(fw + 17) / 2;
        return (
          <>
            <g transform={`translate(${x0 + 5} 0) rotate(${spin})`}>
              <path d="M -4.5 0 H 4.5 M 0 -4.5 V 4.5" stroke={W} strokeWidth={2} strokeLinecap="round" />
            </g>
            <Label x={x0 + 15} text="Follow" size={14.5} />
          </>
        );
      },
      onRow: () => {
        const x0 = -(gw + 18) / 2;
        return (
          <>
            <Check x={x0 + 5} y={0.5} s={0.9} w={2} />
            <Label x={x0 + 16} text="Following" size={14.5} />
          </>
        );
      },
    });
  },
};

export const pendulum: MomentDef = {
  id: 'pendulum',
  n: '19',
  name: 'Pendulum',
  zh: '钟摆',
  desc: '细线吊着小球来回摆动。点击暂停 / 继续。',
  mode: 'loop',
  period: 2,
  draw: ({ t }) => {
    const a = 42 * Math.cos(Math.PI * t);
    const b = { x: 36 * Math.sin(rad(a)) - 2, y: -21 + 36 * Math.cos(rad(a)) };
    return (
      <>
        <line x1={-2} y1={-21} x2={b.x} y2={b.y} stroke="#d0d0d4" strokeWidth={1.5} strokeLinecap="round" />
        <circle cx={b.x} cy={b.y} r={3.6} fill={W} />
      </>
    );
  },
};

const DL_ARROW = 'M 0 -9 V 5 M -5 0 L 0 5 L 5 0';
export const download: MomentDef = {
  id: 'download',
  n: '20',
  name: 'Download',
  zh: '下载',
  desc: '对勾变回下载箭头，进度环从顶部顺时针走满，箭头落下化为对勾。',
  mode: 'cycle',
  period: 2.4,
  phase: 0,
  rest: 2.39,
  aria: () => 'Download',
  draw: ({ e }) => {
    const toArrow = eio(prog(e, 0.08, 0.3));
    const progress = eio(prog(e, 0.45, 1.55));
    const drop = prog(e, 1.66, 1.84);
    const chk = prog(e, 1.76, 1.92);
    const ringWhite = e < 0.3 ? 1 - toArrow : prog(e, 1.6, 1.7);
    const showArrow = toArrow > 0 && drop < 1;
    return (
      <>
        <circle r={21} fill="none" stroke={mixHex('#55555a', W, ringWhite)} strokeWidth={2} />
        {e > 0.28 && e < 1.7 && progress > 0.002 && (
          <path d={arcPath(21, -90, -90 + 360 * progress)} fill="none" stroke={W} strokeWidth={2.2} strokeLinecap="round" />
        )}
        {e < 0.3 && <Check s={1.35} w={2.2} draw={1} />}
        {showArrow && (
          <g opacity={e < 0.3 ? toArrow : 1 - drop} transform={`translate(0 ${lerp(-4, 0, toArrow) + 8 * ei(drop)})`}>
            <path d={DL_ARROW} fill="none" stroke={W} strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round" />
            <line x1={-7} x2={7} y1={10} y2={10} stroke={W} strokeWidth={2.1} strokeLinecap="round" opacity={1 - drop} />
          </g>
        )}
        {chk > 0 && <Check s={1.35} w={2.2} draw={chk} />}
      </>
    );
  },
};

export const twistLines: MomentDef = {
  id: 'twist-lines',
  n: '21',
  name: 'Twist Lines',
  zh: '扭转线束',
  desc: '一束细线组成沙漏，上下两端先后翻转、收拢再展开。点击暂停 / 继续。',
  mode: 'loop',
  period: 2,
  draw: ({ t }) => {
    const sa = Math.sin((Math.PI * (t - 0.38)) / 2);
    const sb = Math.sin((Math.PI * (t - 0.55)) / 2);
    const N = 15;
    return (
      <g stroke="#e6e6ea" strokeWidth={0.9} opacity={0.9}>
        {Array.from({ length: N }, (_, i) => {
          const c = Math.cos((Math.PI * i) / (N - 1));
          return <line key={i} x1={15 * c * sa} y1={-22} x2={-15 * c * sb} y2={22} />;
        })}
      </g>
    );
  },
};

const starPath = (R: number, r: number, rot = -90) =>
  Array.from({ length: 10 }, (_, i) => {
    const p = polar(i % 2 ? r : R, rot + i * 36);
    return `${i ? 'L' : 'M'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
  }).join(' ') + ' Z';
export const STAR = starPath(17, 7.6);

export const favorite: MomentDef = {
  id: 'favorite',
  n: '22',
  name: 'Favorite',
  zh: '星标',
  desc: '点亮时星星弹出并迸出八道光线；取消时实心收缩成空心。',
  mode: 'toggle',
  period: 1.5,
  phase: 0.12,
  onAfter: false,
  aria: (s) => `Favorite ${s.on ? 'on' : 'off'}`,
  draw: ({ on, e }) => {
    const fill = on ? eb(prog(e, 0.08, 0.42)) : 1 - eio(prog(e, 0, 0.32));
    const rays = on ? prog(e, 0, 0.5) : 1;
    const pop = on ? 1 + 0.12 * Math.sin(Math.PI * prog(e, 0, 0.4)) : 1;
    return (
      <g transform={`translate(0 1) scale(${pop})`}>
        <path d={STAR} fill="none" stroke={W} strokeWidth={2.1} strokeLinejoin="round" />
        {fill > 0.001 && <path d={STAR} fill={W} transform={`scale(${Math.min(1.02, fill)})`} />}
        {rays < 1 &&
          Array.from({ length: 8 }, (_, i) => {
            const a = i * 45 - 90 + 22.5;
            const d0 = 20 + 10 * eo(rays);
            const p0 = polar(d0, a);
            const p1 = polar(d0 + 5 * (1 - rays), a);
            return <line key={i} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke={W} strokeWidth={1.6} strokeLinecap="round" opacity={1 - rays} />;
          })}
      </g>
    );
  },
};

export const dotRing: MomentDef = {
  id: 'dot-ring',
  n: '23',
  name: 'Dot Ring',
  zh: '点阵进度环',
  desc: '十二个小点围成圆，一串亮点顺时针流动。点击暂停 / 继续。',
  mode: 'loop',
  period: 2,
  draw: ({ t }) => {
    const head = 20 + 180 * t;
    return (
      <>
        {Array.from({ length: 12 }, (_, i) => {
          const a = i * 30;
          const d = (((head - a) % 360) + 360) % 360;
          const k = d < 140 ? 1 - d / 140 : 0;
          const p = polar(22, a);
          return <circle key={i} cx={p.x} cy={p.y} r={1.5 + 1.4 * k} fill={mixHex('#86868b', W, k)} />;
        })}
      </>
    );
  },
};

const SPEAKER = 'M -18 -4.5 H -13 L -6 -10.5 V 10.5 L -13 4.5 H -18 Z';
export const mute: MomentDef = {
  scale: 1.45,
  id: 'mute',
  n: '24',
  name: 'Mute',
  zh: '静音',
  desc: '取消静音时 × 消失、两道声波依次画出；静音时声波褪去、× 画回。',
  mode: 'toggle',
  period: 1.74,
  phase: 0.12,
  split: 0.55,
  onAfter: true,
  aria: (s) => (s.on ? 'Mute' : 'Unmute'),
  draw: ({ on, e }) => {
    // on = sound on (waves)
    const xOut = on ? 1 - prog(e, 0, 0.22) : prog(e, 0.1, 0.36);
    const w1 = on ? eio(prog(e, 0.08, 0.45)) : 1 - prog(e, 0, 0.28);
    const w2 = on ? eio(prog(e, 0.25, 0.68)) : 1 - prog(e, 0, 0.22);
    const wc = on ? mixHex('#7a7a7f', W, prog(e, 0.3, 0.75)) : W;
    return (
      <>
        <path d={SPEAKER} fill="none" stroke={W} strokeWidth={1.9} strokeLinejoin="round" />
        {xOut > 0.01 && (
          <g transform="translate(9 0)" opacity={Math.min(1, xOut * 1.3)}>
            <path d="M -4.5 -4.5 L 4.5 4.5 M 4.5 -4.5 L -4.5 4.5" stroke={W} strokeWidth={1.9} strokeLinecap="round" pathLength={1} strokeDasharray={`${xOut} 1`} />
          </g>
        )}
        {w1 > 0.01 && <path d={arcPath(8, -65, -65 + 130 * w1, -3, 0)} fill="none" stroke={wc} strokeWidth={1.9} strokeLinecap="round" opacity={on ? 1 : w1} />}
        {w2 > 0.01 && <path d={arcPath(14.5, -65, -65 + 130 * w2, -3, 0)} fill="none" stroke={wc} strokeWidth={1.9} strokeLinecap="round" opacity={on ? 1 : w2} />}
      </>
    );
  },
};

export const SET_B = [copy, slider, darkMode, wireCube, addToCart, follow, pendulum, download, twistLines, favorite, dotRing, mute];
void G1;
