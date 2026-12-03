import type { MomentDef } from './kit';
import { Check, Label, Roll, W, arcPath, eb, eio, eo, lerp, mixHex, polar, prog, rad } from './kit';

const STEPS: [number, number][] = [
  [0.2, 4],
  [0.7, 5],
  [1.2, 4],
  [1.7, 3],
];

export const stepper: MomentDef = {
  id: 'stepper',
  n: '25',
  name: 'Stepper',
  zh: '计数器',
  desc: '点 − / + 改变数字，数字上下滚动，被按的按钮放大一下。',
  mode: 'value',
  period: 2,
  min: 0,
  max: 9,
  auto: (t) => {
    const p = ((t % 2) + 2) % 2;
    let v = 3;
    for (const [at, val] of STEPS) if (p >= at) v = val;
    return v;
  },
  aria: (s) => `Count ${s.v}`,
  draw: ({ v, pv, ve, set, id }) => {
    const q = eio(prog(ve, 0, 0.26));
    const up = v > pv;
    const press = Math.sin(Math.PI * prog(ve, 0, 0.3));
    const btn = (x: number, plus: boolean) => {
      const pressed = (plus ? up : !up) && ve < 0.3;
      const s = pressed ? 1 + 0.18 * press : 1;
      return (
        <g
          transform={`translate(${x} 0) scale(${s})`}
          style={{ cursor: 'pointer' }}
          role="button"
          aria-label={plus ? 'Increase' : 'Decrease'}
          tabIndex={0}
          onClick={(ev) => {
            ev.stopPropagation();
            set((p) => p + (plus ? 1 : -1));
          }}
          onKeyDown={(ev) => {
            if (ev.key === 'Enter' || ev.key === ' ') {
              ev.preventDefault();
              set((p) => p + (plus ? 1 : -1));
            }
          }}
        >
          <circle r={15} fill="transparent" />
          <circle r={13.5} fill="none" stroke={pressed ? W : '#e4e4e8'} strokeWidth={pressed ? 2.1 : 1.7} />
          <path d={plus ? 'M -5.5 0 H 5.5 M 0 -5.5 V 5.5' : 'M -5.5 0 H 5.5'} stroke={W} strokeWidth={2} strokeLinecap="round" />
        </g>
      );
    };
    const num = (n: number) => <Label x={0} y={1} text={String(n)} size={19} anchor="middle" />;
    return (
      <>
        <defs>
          <clipPath id={`${id}n`}>
            <rect x={-12} y={-13} width={24} height={26} />
          </clipPath>
        </defs>
        <rect x={-53} y={-20} width={106} height={40} rx={20} fill="none" stroke="#5a5a5f" strokeWidth={1.6} />
        {btn(-31, false)}
        {btn(31, true)}
        <Roll clipId={`${id}n`} u={ve > 1e5 ? 1 : q} dir={up ? 1 : -1} from={num(pv)} to={num(v)} dist={18} />
      </>
    );
  },
};

const DOTS_X = [-36, -12, 12, 36];
export const pageDots: MomentDef = {
  id: 'page-dots',
  n: '26',
  name: 'Page Dots',
  zh: '分页指示',
  desc: '当前页的白色胶囊在圆点间伸缩滑动；点圆点即可跳页。',
  mode: 'value',
  period: 3,
  min: 0,
  max: 3,
  tween: 0.32,
  auto: (t) => {
    const seq = [0, 1, 2, 3, 2, 1];
    const p = ((t % 3) + 3) % 3;
    const i = Math.floor(p / 0.5);
    const u = eio(prog(p - i * 0.5, 0, 0.3));
    return lerp(seq[i], seq[(i + 1) % 6], u);
  },
  aria: (s) => `Page ${Math.round(s.v) + 1} of 4`,
  draw: ({ v, speed, set }) => {
    const x = lerp(-36, 36, v / 3);
    const w = 24 + Math.min(12, speed * 5);
    return (
      <>
        {DOTS_X.map((dx, i) => (
          <g
            key={i}
            style={{ cursor: 'pointer' }}
            onClick={(ev) => {
              ev.stopPropagation();
              set(i);
            }}
            role="button"
            aria-label={`Page ${i + 1}`}
          >
            <circle cx={dx} r={10} fill="transparent" />
            <circle cx={dx} r={4.2} fill="#5e5e63" />
          </g>
        ))}
        <rect x={x - w / 2} y={-5} width={w} height={10} rx={5} fill={W} pointerEvents="none" />
      </>
    );
  },
};

const starPts = (R: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => polar(i % 2 ? r : R, -90 + i * 36));
export const starTrace: MomentDef = {
  id: 'star-trace',
  n: '27',
  name: 'Star Trace',
  zh: '星形描边',
  desc: '一段白色虚线沿星形轮廓不停描画。点击暂停 / 继续。',
  mode: 'loop',
  period: 3,
  draw: ({ t }) => {
    const pts = starPts(23, 10);
    const d = pts.map((p, i) => `${i ? 'L' : 'M'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ') + ' Z';
    const off = -((0.82 + t / 3) % 1);
    const rot = 6 * Math.sin((2 * Math.PI * t) / 3);
    return (
      <g transform={`rotate(${rot})`}>
        <path d={d} fill="none" stroke="#8d8d92" strokeWidth={1.1} strokeLinejoin="round" />
        <path d={d} fill="none" stroke={W} strokeWidth={1.3} pathLength={100} strokeDasharray="1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 1.4 75.6" strokeDashoffset={off * 100} strokeLinejoin="round" />
      </g>
    );
  },
};

const BELL = 'M -9 6 V -2.5 A 9 9 0 0 1 9 -2.5 V 6 L 11 9 H -11 Z';
export const notify: MomentDef = {
  scale: 1.25,
  id: 'notify',
  n: '28',
  name: 'Notify',
  zh: '通知',
  desc: '徽标收起，铃铛左右摇晃并发出声波，然后新的“1”弹出。',
  mode: 'cycle',
  period: 4 / 3,
  phase: 0,
  rest: 1.33,
  aria: () => 'Notifications',
  draw: ({ e }) => {
    const out = 1 - eio(prog(e, 0.12, 0.33));
    const ring = prog(e, 0.46, 1.1);
    const swing = ring > 0 && ring < 1 ? 16 * Math.sin(ring * Math.PI * 4) * (1 - ring) : 0;
    const waves = ring > 0 && ring < 1 ? Math.sin(Math.PI * ring) : 0;
    const badge = e < 0.6 ? out : eb(prog(e, 0.84, 1.0));
    return (
      <>
        <g transform={`translate(0 -2) rotate(${swing} 0 -13)`}>
          <path d={BELL} fill="none" stroke={W} strokeWidth={2.1} strokeLinejoin="round" />
          <circle cy={13.5} r={1.8} fill={W} />
        </g>
        {waves > 0.01 && (
          <g stroke="#8e8e93" strokeWidth={1.5} fill="none" strokeLinecap="round" opacity={waves}>
            <path d={arcPath(18, -30, 30, 0, -1)} />
            <path d={arcPath(18, 150, 210, 0, -1)} />
          </g>
        )}
        {badge > 0.01 && (
          <g transform={`translate(10 -12) scale(${badge})`}>
            <circle r={6.5} fill={W} stroke="#161618" strokeWidth={1.5} />
            <text fontSize={8.5} fontWeight={700} fill="#111" textAnchor="middle" dominantBaseline="central" y={0.5} className="lm-text">
              1
            </text>
          </g>
        )}
      </>
    );
  },
};

export const refresh: MomentDef = {
  scale: 1.35,
  id: 'refresh',
  n: '29',
  name: 'Refresh',
  zh: '刷新',
  desc: '刷新箭头持续顺时针旋转。点击暂停 / 继续。',
  mode: 'loop',
  period: 1,
  draw: ({ t }) => {
    const rot = 360 * t;
    const a = 320; // arrow tip
    const tip = polar(14, a);
    const tan = rad(a + 90); // clockwise tangent
    const back = (da: number) => ({ x: tip.x - 6 * Math.cos(tan + rad(da)), y: tip.y - 6 * Math.sin(tan + rad(da)) });
    const h1 = back(40);
    const h2 = back(-40);
    return (
      <g transform={`rotate(${rot})`}>
        <path d={arcPath(14, 20, a)} fill="none" stroke={W} strokeWidth={2.1} strokeLinecap="round" />
        <path d={`M ${h1.x} ${h1.y} L ${tip.x} ${tip.y} L ${h2.x} ${h2.y}`} fill="none" stroke={W} strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  },
};

export const lock: MomentDef = {
  scale: 1.3,
  id: 'lock',
  n: '30',
  name: 'Lock',
  zh: '锁',
  desc: '锁梁落下扣上，再弹起歪向一侧打开。',
  mode: 'toggle',
  period: 1.5,
  phase: 0.3,
  onAfter: true,
  aria: (s) => (s.on ? 'Locked' : 'Unlocked'),
  draw: ({ on, e }) => {
    const p = on ? eio(prog(e, 0, 0.18)) : eb(prog(e, 0, 0.24));
    const u = on ? p : 1 - p; // 1 = locked
    const lift = lerp(-5, 0, u);
    const tilt = lerp(-28, 0, u);
    return (
      <>
        <g transform={`translate(0 ${lift}) rotate(${tilt} -7 0)`}>
          <path d="M -7 0 V -6 A 7 7 0 0 1 7 -6 V 0" fill="none" stroke={W} strokeWidth={2.1} strokeLinecap="round" />
        </g>
        <rect x={-11.5} y={-1} width={23} height={17} rx={3.5} fill="#161618" stroke={W} strokeWidth={2.1} />
        <line x1={0} x2={0} y1={5} y2={10} stroke={W} strokeWidth={2.1} strokeLinecap="round" />
      </>
    );
  },
};

const DG = [-21.5, 0, 21.5];
export const dotGrid: MomentDef = {
  id: 'dot-grid',
  n: '31',
  name: 'Dot Grid',
  zh: '点阵波浪',
  desc: '九宫格圆点的亮度像波浪一样扫过。点击暂停 / 继续。',
  mode: 'loop',
  period: 3,
  draw: ({ t, data }) => (
    <>
      {DG.flatMap((y, r) =>
        DG.map((x, c) => {
          const ph = (r + c) / 4;
          const levels = data as number[] | undefined;
          const b = levels ? levels[r * 3 + c] : 0.5 + 0.5 * Math.cos(2 * Math.PI * (t / 3 - ph));
          return <circle key={`${r}${c}`} cx={x} cy={y} r={lerp(4.4, 6.2, b)} fill={mixHex('#3e3e43', W, b)} />;
        }),
      )}
    </>
  ),
};

/** strokes as [centre x, centre y, angle°, length] so they stay perpendicular while morphing */
type Stroke = [number, number, number, number];
const CHECK_STROKES: Stroke[] = [
  [-6, 4, 45, 8.5],
  [3.25, 0.5, -46, 18],
];
const PLUS_STROKES: Stroke[] = [
  [0, 0, 0, 22],
  [0, 0, -90, 22],
];
export const add: MomentDef = {
  scale: 1.3,
  id: 'add',
  n: '32',
  name: 'Add',
  zh: '添加',
  desc: '对勾的两笔一边旋转一边变形成加号（反之亦然），外圈一闪。',
  mode: 'toggle',
  period: 1.2,
  phase: 0.05,
  onAfter: true,
  aria: (s) => (s.on ? 'Add' : 'Added'),
  draw: ({ on, e, k }) => {
    // on = plus; every change keeps spinning the same way
    const p = eio(prog(e, 0.02, 0.48));
    const u = on ? p : 1 - p;
    const rot = 180 * (k + p);
    const ring = prog(e, 0, 0.5);
    const segs = CHECK_STROKES.map((s, i) => {
      const [cx0, cy0, a, l] = s.map((v, k) => lerp(v, PLUS_STROKES[i][k], u));
      const dx = (Math.cos(rad(a)) * l) / 2;
      const dy = (Math.sin(rad(a)) * l) / 2;
      return [cx0 - dx, cy0 - dy, cx0 + dx, cy0 + dy];
    });
    return (
      <>
        {ring < 1 && <circle r={21} fill="none" stroke={mixHex(W, '#4a4a4f', ring)} strokeWidth={1.5} opacity={Math.min(1, ring * 10) * (1 - ring * ring)} />}
        <g transform={`rotate(${rot})`}>
          {segs.map((s, i) => (
            <line key={i} x1={s[0]} y1={s[1]} x2={s[2]} y2={s[3]} stroke={W} strokeWidth={2.2} strokeLinecap="round" />
          ))}
        </g>
      </>
    );
  },
};

const CONST: [number, number, number][] = [
  [-1, -0.8, 0.3],
  [1, -1, -0.2],
  [0.8, 0.9, 0.4],
  [-0.9, 1, -0.3],
  [0, 0, 0],
];
export const constellation: MomentDef = {
  scale: 1.2,
  id: 'constellation',
  n: '33',
  name: 'Constellation',
  zh: '星座',
  desc: '五颗星点和连线在空间里缓慢转动。点击暂停 / 继续。',
  mode: 'loop',
  period: 8,
  draw: ({ t }) => {
    const ry = rad(55 * Math.sin((2 * Math.PI * t) / 8));
    const rx = rad(20 * Math.sin((2 * Math.PI * t) / 8 + 1.3));
    const rz = rad(-25 + 25 * Math.sin((2 * Math.PI * t) / 8 + 0.4));
    const pts = CONST.map(([x, y, z]) => {
      const cy = Math.cos(ry), sy = Math.sin(ry);
      const x1 = x * cy + z * sy;
      const z1 = -x * sy + z * cy;
      const y1 = y * Math.cos(rx) - z1 * Math.sin(rx);
      return { x: (x1 * Math.cos(rz) - y1 * Math.sin(rz)) * 13, y: (x1 * Math.sin(rz) + y1 * Math.cos(rz)) * 14 };
    });
    const edges: [number, number][] = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [0, 4],
      [4, 2],
    ];
    return (
      <>
        {edges.map(([a, b], i) => (
          <line key={i} x1={pts[a].x} y1={pts[a].y} x2={pts[b].x} y2={pts[b].y} stroke="#9a9aa0" strokeWidth={0.9} />
        ))}
        {pts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={i === 4 ? 2.4 : 1.7} fill={W} />
        ))}
      </>
    );
  },
};

const PIN = 'M -5.5 -14 H 5.5 M -4 -14 V -5 L -8 1 H 8 L 4 -5 V -14 M 0 1 V 12';
export const pin: MomentDef = {
  scale: 1.35,
  id: 'pin',
  n: '34',
  name: 'Pin',
  zh: '图钉',
  desc: '取消置顶时图钉拔起、歪着飞走；置顶时落下扎稳，底部出现投影。',
  mode: 'toggle',
  period: 1.5,
  phase: 0.2,
  onAfter: false,
  aria: (s) => (s.on ? 'Pinned' : 'Unpinned'),
  draw: ({ on, e }) => {
    const p = on ? prog(e, 0, 0.3) : eo(prog(e, 0, 0.32));
    const u = on ? 1 - p * p : p; // 0 = pinned, 1 = lifted
    const land = on ? Math.sin(Math.PI * prog(e, 0.28, 0.42)) : 0;
    return (
      <>
        <line x1={-8} x2={8} y1={15} y2={15} stroke={W} strokeWidth={1.8} strokeLinecap="round" opacity={0.25 + 0.75 * (1 - u)} transform={`scale(${lerp(1, 0.4, u)} 1)`} />
        <g transform={`translate(${-2 * u} ${-30 * u + 1.5 * land}) rotate(${-40 * u})`}>
          <path d={PIN} fill="none" stroke={W} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </>
    );
  },
};

const THUMB =
  'M -12 -1 H -6.5 V 13 H -12 Z M -6.5 0 L -1.5 -10 C -1 -12 2 -12.5 2.5 -10 L 1.8 -3.5 H 9.5 C 12 -3.5 13.2 -1.5 12.5 0.8 L 10 10.5 C 9.5 12.3 8.3 13 6.5 13 H -6.5';
export const thumbsUp: MomentDef = {
  scale: 1.35,
  id: 'thumbs-up',
  n: '35',
  name: 'Thumbs Up',
  zh: '赞同',
  desc: '点赞时拇指一翘、由灰变白填满，“+1”飘起；取消时褪回描边。',
  mode: 'toggle',
  period: 4 / 3,
  phase: 0.18,
  split: 0.43,
  onAfter: false,
  aria: (s) => `Thumbs up ${s.on ? 'on' : 'off'}`,
  draw: ({ on, e }) => {
    const p = prog(e, 0, on ? 0.38 : 0.3);
    const fillO = on ? lerp(0.35, 1, eio(p)) * (p > 0 ? 1 : 0) : 1 - eio(p);
    const tilt = on ? -16 * (1 - eb(prog(e, 0, 0.32))) : 0;
    const plus = on ? prog(e, 0.02, 0.5) : 1;
    return (
      <>
        <g transform={`rotate(${tilt} -9 13)`}>
          {fillO > 0.01 && <path d={THUMB} fill={mixHex('#8e8e93', W, fillO)} opacity={Math.min(1, fillO * 1.4)} />}
          <path d={THUMB} fill="none" stroke={W} strokeWidth={1.9} strokeLinejoin="round" />
        </g>
        {plus < 1 && (
          <text x={19} y={-14 - 8 * plus} fontSize={9} fontWeight={600} fill={W} opacity={Math.sin(Math.PI * Math.min(1, plus * 1.2))} className="lm-text">
            +1
          </text>
        )}
      </>
    );
  },
};

export const squareTrace: MomentDef = {
  id: 'square-trace',
  n: '36',
  name: 'Square Trace',
  zh: '方框描边',
  desc: '一段白线沿圆角方框顺时针奔跑。点击暂停 / 继续。',
  mode: 'loop',
  period: 2,
  draw: ({ t }) => {
    const d = 'M 0 -23 H 11 A 12 12 0 0 1 23 -11 V 11 A 12 12 0 0 1 11 23 H -11 A 12 12 0 0 1 -23 11 V -11 A 12 12 0 0 1 -11 -23 Z';
    const center = 0.375 + t / 2;
    const len = 0.2;
    const off = -(((center - len / 2) % 1) + 1) % 1;
    return (
      <>
        <path d={d} fill="none" stroke="#3c3c41" strokeWidth={3} />
        <path d={d} fill="none" stroke={W} strokeWidth={3} strokeLinecap="round" pathLength={1} strokeDasharray={`${len} ${1 - len}`} strokeDashoffset={off} />
      </>
    );
  },
};

export const SET_C = [stepper, pageDots, starTrace, notify, refresh, lock, dotGrid, add, constellation, pin, thumbsUp, squareTrace];
void rad;
void Check;
void eo;
