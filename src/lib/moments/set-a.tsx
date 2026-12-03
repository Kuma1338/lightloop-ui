import type { MomentDef } from './kit';
import {
  Check,
  G1,
  G2,
  G3,
  Label,
  Roll,
  W,
  arcPath,
  eb,
  eio,
  eo,
  lerp,
  mixHex,
  polar,
  prog,
  textWidth,
} from './kit';

const HEART = 'M0 11.5 C -9 5.5 -16.5 0 -16.5 -6.5 C -16.5 -11.5 -12.8 -14.5 -8.8 -14.5 C -5 -14.5 -1.8 -12.4 0 -9.2 C 1.8 -12.4 5 -14.5 8.8 -14.5 C 12.8 -14.5 16.5 -11.5 16.5 -6.5 C 16.5 0 9 5.5 0 11.5 Z';

type Pt = [number, number];
const quad = (pts: Pt[]) => `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;
const mixPts = (a: Pt[], b: Pt[], u: number): Pt[] => a.map((p, i) => [lerp(p[0], b[i][0], u), lerp(p[1], b[i][1], u)]);

export const orbitPair: MomentDef = {
  id: 'orbit-pair',
  n: '01',
  name: 'Orbit Pair',
  zh: '双星环绕',
  desc: '两颗星沿圆环追逐，速度时快时慢。点击暂停 / 继续。',
  mode: 'loop',
  period: 2,
  draw: ({ t }) => {
    const aw = 15 + 180 * t;
    const ag = aw + 180 + 15 * Math.cos(Math.PI * t);
    const w = polar(26, aw);
    const g = polar(26, ag);
    return (
      <>
        <circle r={26} fill="none" stroke="#48484d" strokeWidth={1.6} />
        <circle cx={g.x} cy={g.y} r={2.8} fill="#8e8e93" />
        <circle cx={w.x} cy={w.y} r={4.6} fill={W} />
      </>
    );
  },
};

export const toggleSwitch: MomentDef = {
  id: 'switch',
  n: '02',
  name: 'Switch',
  zh: '开关',
  desc: '圆钮在滑动途中拉长成胶囊，开为白色描边，关为灰色。',
  mode: 'toggle',
  period: 4 / 3,
  phase: 0.12,
  onAfter: false,
  aria: (s) => `Switch ${s.on ? 'on' : 'off'}`,
  draw: ({ on, e }) => {
    const p = eio(prog(e, 0, 0.36));
    const u = on ? p : 1 - p; // 0 = off, 1 = on
    const x = lerp(-23, 23, u);
    const stretch = Math.sin(Math.PI * p) * 22;
    const kw = 24 + stretch;
    const col = mixHex(G1, W, u);
    const knob = mixHex('#8e8e93', W, u);
    return (
      <>
        <rect x={-41} y={-17.5} width={82} height={35} rx={17.5} fill="none" stroke={col} strokeWidth={2.2} />
        <rect x={x - kw / 2} y={-12} width={kw} height={24} rx={12} fill={knob} />
      </>
    );
  },
};

export const like: MomentDef = {
  id: 'like',
  n: '03',
  name: 'Like',
  zh: '点赞',
  desc: '取消时实心缩回；点赞时爱心弹出、一圈小点散开，数字滚动 128 ⇄ 129。',
  mode: 'toggle',
  period: 1.69,
  phase: 0.12,
  split: 0.52,
  onAfter: false,
  aria: (s) => `Like, ${s.on ? 129 : 128}`,
  draw: ({ on, e, id }) => {
    const dur = on ? 0.5 : 0.38;
    const p = prog(e, 0, dur);
    const fill = on ? eb(prog(e, 0.14, 0.46)) : 1 - eio(p);
    const pop = on ? 1 + 0.14 * Math.sin(Math.PI * prog(e, 0, 0.45)) : 1 - 0.08 * Math.sin(Math.PI * p);
    const burst = on ? prog(e, 0, 0.62) : 1;
    const q = eio(prog(e, 0.06, 0.36));
    const n = (v: string, c = W) => <Label x={2} y={1} text={v} size={20} color={c} />;
    return (
      <>
        <defs>
          <clipPath id={`${id}c`}>
            <rect x={0} y={-12} width={44} height={25} />
          </clipPath>
        </defs>
        <g transform={`translate(-26 1) scale(${pop})`}>
          <path d={HEART} fill="none" stroke={W} strokeWidth={2.3} strokeLinejoin="round" />
          {fill > 0.001 && <path d={HEART} fill={W} transform={`scale(${Math.min(1.02, fill)})`} />}
          {burst < 1 &&
            Array.from({ length: 8 }, (_, i) => {
              const pt = polar(20 + 14 * eo(burst), i * 45 - 90);
              return <circle key={i} cx={pt.x} cy={pt.y - 1} r={1.6 * (1 - burst) + 0.4} fill={W} opacity={1 - burst} />;
            })}
        </g>
        <Roll clipId={`${id}c`} u={q} dir={on ? 1 : -1} from={n(on ? '128' : '129')} to={n(on ? '129' : '128')} dist={18} />
      </>
    );
  },
};

const PAUSE_L: Pt[] = [[-13.5, -18.5], [-1.8, -18.5], [-1.8, 18.5], [-13.5, 18.5]];
const PAUSE_R: Pt[] = [[1.8, -18.5], [13.5, -18.5], [13.5, 18.5], [1.8, 18.5]];
const PLAY_L: Pt[] = [[-10, -19], [4, -10.8], [4, 10.8], [-10, 19]];
const PLAY_R: Pt[] = [[4, -10.8], [20, 0], [20, 0], [4, 10.8]];

export const playPause: MomentDef = {
  scale: 1.06,
  id: 'play-pause',
  n: '04',
  name: 'Play / Pause',
  zh: '播放 / 暂停',
  desc: '两根暂停条变形拼成三角形，外圈波纹一闪而过。',
  mode: 'toggle',
  period: 1.2,
  phase: 0.05,
  onAfter: true,
  aria: (s) => (s.on ? 'Pause' : 'Play'),
  draw: ({ on, e }) => {
    const p = eio(prog(e, 0.03, 0.38));
    const u = on ? p : 1 - p; // 1 = play triangle
    const ring = prog(e, 0, 0.55);
    const ringO = ring < 1 ? Math.min(1, ring * 8) * (1 - ring) : 0;
    return (
      <>
        {ringO > 0.01 && <circle r={29 + 3 * ring} fill="none" stroke={W} strokeWidth={1.6} opacity={ringO * 0.85} />}
        <path d={quad(mixPts(PAUSE_L, PLAY_L, u))} fill={W} />
        <path d={quad(mixPts(PAUSE_R, PLAY_R, u))} fill={W} />
      </>
    );
  },
};

export const checkbox: MomentDef = {
  id: 'checkbox',
  n: '05',
  name: 'Checkbox',
  zh: '复选框',
  desc: '勾选时方框弹一下、对勾画出来；取消时缩回成空框，文字变灰。',
  mode: 'toggle',
  period: 1.5,
  phase: 0.2,
  onAfter: false,
  aria: (s) => `Remember, ${s.on ? 'checked' : 'unchecked'}`,
  draw: ({ on, e }) => {
    const p = prog(e, 0, on ? 0.38 : 0.3);
    const u = on ? eio(p) : 1 - eio(p);
    const bump = on ? 1 + 0.14 * Math.sin(Math.PI * p) : 1;
    const draw = on ? prog(e, 0.12, 0.36) : 1 - prog(e, 0, 0.12);
    const inner = Math.max(0.001, u);
    return (
      <>
        <g transform={`translate(-39 1) scale(${bump})`}>
          <rect x={-10} y={-10} width={20} height={20} rx={5} fill="none" stroke={mixHex(G1, W, u)} strokeWidth={1.8} />
          <rect x={-10} y={-10} width={20} height={20} rx={5} fill={mixHex('#8e8e93', W, prog(u, 0.6, 1))} transform={`scale(${inner})`} opacity={Math.min(1, u * 1.5)} />
          {draw > 0.01 && <Check s={1.1} w={2.4} color="#111" draw={draw} />}
        </g>
        <Label x={-17} y={1} text="Remember" size={14.5} color={mixHex(G1, W, u)} />
      </>
    );
  },
};

export const dashRing: MomentDef = {
  id: 'dash-ring',
  n: '06',
  name: 'Dash Ring',
  zh: '虚线进度环',
  desc: '白色弧段沿虚线圆环旋转，长度一伸一缩。点击暂停 / 继续。',
  mode: 'loop',
  period: 3,
  draw: ({ t }) => {
    // measured: the tail moves steadily (120°/s) while the arc length breathes
    const tail = 73 + 120 * t;
    const len = 131 + 59 * Math.cos((2 * Math.PI * (t - 0.1)) / 1.5);
    const c = tail + len / 2;
    return (
      <>
        <circle r={26} fill="none" stroke="#4a4a4f" strokeWidth={2} strokeDasharray="2.6 4.2" />
        <path d={arcPath(26, c - len / 2, c + len / 2)} fill="none" stroke={W} strokeWidth={3.4} strokeLinecap="round" />
      </>
    );
  },
};

const Arrow = ({ x, y, rot, o = 1 }: { x: number; y: number; rot: number; o?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
    <path d="M0 6.5 V -6.5 M -5 -1.5 L 0 -6.5 L 5 -1.5" fill="none" stroke={W} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

export const send: MomentDef = {
  id: 'send',
  n: '07',
  name: 'Send',
  zh: '发送',
  desc: 'Sent ✓ 滚回 Send ↗，箭头转正后飞出，再滚出 Sent ✓。',
  mode: 'cycle',
  period: 2.4,
  phase: 0,
  rest: 2.39,
  aria: () => 'Send',
  draw: ({ e, id }) => {
    const q1 = eio(prog(e, 0.15, 0.42));
    const q2 = eio(prog(e, 0.82, 1.0));
    const q3 = prog(e, 1.06, 1.38);
    const q4 = eio(prog(e, 1.12, 1.4));
    const q5 = eio(prog(e, 1.38, 1.7));
    const sendW = textWidth('Send', 17);
    const sentW = textWidth('Sent', 17);
    const withArrow = 1 - q4;
    const w = e < 1.0 ? 97 : q5 > 0 ? lerp(84, 97, q5) : lerp(97, 84, q4);
    const sentX = -(sentW + 18) / 2;
    const sendX = lerp(-(sendW + 19) / 2, -sendW / 2, 1 - withArrow);
    const arrowGone = q3 >= 1;
    const sentRow = (
      <>
        <Label x={sentX} text="Sent" size={17} />
        <Check x={sentX + sentW + 9} y={0.5} s={1} w={2.2} />
      </>
    );
    const sendRow = (
      <>
        <Label x={sendX} text="Send" size={17} />
        {!arrowGone && (
          <Arrow
            x={sendX + sendW + 11 + 14 * eio(q3)}
            y={-34 * q3 * q3 - 1}
            rot={lerp(45, 0, q2) + 40 * q3}
            o={1 - prog(q3, 0.55, 1)}
          />
        )}
      </>
    );
    const toSend = e < 1.3;
    return (
      <>
        <defs>
          <clipPath id={`${id}c`}>
            <rect x={-w / 2 + 2} y={-17} width={w - 4} height={34} rx={17} />
          </clipPath>
        </defs>
        <rect x={-w / 2} y={-19} width={w} height={38} rx={19} fill="none" stroke={W} strokeWidth={2.2} />
        {toSend ? (
          <>
            <Roll clipId={`${id}c`} u={q1} dir={-1} from={sentRow} to={<></>} dist={26} />
            <g clipPath={`url(#${id}c)`}>
              <g transform={`translate(0 ${-26 * (1 - q1)})`}>
                <Label x={sendX} text="Send" size={17} />
              </g>
            </g>
            {q1 > 0 && !arrowGone && (
              <g clipPath={q3 > 0 ? undefined : `url(#${id}c)`}>
               <g transform={`translate(0 ${-26 * (1 - q1)})`}>
                <Arrow
                  x={sendX + sendW + 11 + 14 * eio(q3)}
                  y={-34 * q3 * q3 - 1}
                  rot={lerp(45, 0, q2) + 40 * q3}
                  o={1 - prog(q3, 0.55, 1)}
                />
               </g>
              </g>
            )}
          </>
        ) : (
          <Roll clipId={`${id}c`} u={q5} dir={1} from={sendRow} to={sentRow} dist={26} />
        )}
      </>
    );
  },
};

export const segmented: MomentDef = {
  id: 'segmented',
  n: '08',
  name: 'Segmented',
  zh: '分段选择',
  desc: '描边滑块在 List / Grid 之间伸缩滑动：前沿先走，后沿跟上。',
  mode: 'toggle',
  period: 4 / 3,
  phase: 0.2,
  onAfter: false,
  aria: (s) => (s.on ? 'Grid selected' : 'List selected'),
  draw: ({ on, e }) => {
    // on = Grid
    const lead = eo(prog(e, 0, 0.26));
    const trail = eio(prog(e, 0.07, 0.4));
    const L = { l: -52, r: -2 };
    const G = { l: 1, r: 51 };
    const from = on ? L : G;
    const to = on ? G : L;
    const movingRight = on;
    const l = lerp(from.l, to.l, movingRight ? trail : lead);
    const r = lerp(from.r, to.r, movingRight ? lead : trail);
    const u = on ? eio(prog(e, 0, 0.3)) : 1 - eio(prog(e, 0, 0.3));
    return (
      <>
        <rect x={-55} y={-17} width={110} height={34} rx={9} fill="none" stroke="#4c4c51" strokeWidth={1.5} />
        <rect x={l} y={-14} width={r - l} height={28} rx={7} fill="none" stroke={W} strokeWidth={2.1} />
        <Label x={-27} y={0.5} text="List" size={14} anchor="middle" weight={500} color={mixHex(W, '#8e8e93', u)} />
        <Label x={26} y={0.5} text="Grid" size={14} anchor="middle" weight={600} color={mixHex('#8e8e93', W, u)} />
      </>
    );
  },
};

const BOOKMARK = 'M -10.5 -17 H 10.5 V 17 L 0 9.5 L -10.5 17 Z';
export const bookmark: MomentDef = {
  scale: 1.08,
  id: 'bookmark',
  n: '09',
  name: 'Bookmark',
  zh: '收藏书签',
  desc: '收藏时由上往下灌满并落下，底部出现投影；取消时自下而上褪去。',
  mode: 'toggle',
  period: 1.5,
  phase: 0.17,
  split: 0.53,
  onAfter: false,
  aria: (s) => `Bookmark ${s.on ? 'saved' : 'not saved'}`,
  draw: ({ on, e, id }) => {
    // saving: drop first, then fill top-down; removing: drain, then lift
    const move = on ? eio(prog(e, 0, 0.16)) : 1 - eio(prog(e, 0.32, 0.46));
    const u = on ? eio(prog(e, 0.14, 0.44)) : 1 - eio(prog(e, 0, 0.36));
    const y = lerp(-3.5, 2, move);
    return (
      <>
        <defs>
          <clipPath id={`${id}b`}>
            <rect x={-12} y={-18} width={24} height={36 * u} />
          </clipPath>
        </defs>
        <line x1={-9} x2={9} y1={25} y2={25} stroke="#9a9a9f" strokeWidth={2} strokeLinecap="round" opacity={move} />
        <g transform={`translate(0 ${y})`}>
          <path d={BOOKMARK} fill="none" stroke={W} strokeWidth={2.2} strokeLinejoin="round" />
          <path d={BOOKMARK} fill={W} clipPath={`url(#${id}b)`} />
        </g>
      </>
    );
  },
};

const SEARCH_TIMES = [1.58, 1.7, 1.82, 1.94, 2.06, 2.18];
export const search: MomentDef = {
  id: 'search',
  n: '10',
  name: 'Search',
  zh: '搜索',
  desc: '文字淡出后收成圆形图标，再展开、逐字打出 Search。',
  mode: 'cycle',
  period: 3,
  phase: 0,
  rest: 2.99,
  aria: () => 'Search',
  draw: ({ e, id }) => {
    const shrink = eio(prog(e, 0.3, 0.75));
    const grow = eio(prog(e, 1.28, 1.72));
    const w = e < 1.2 ? lerp(109, 38, shrink) : lerp(38, 109, grow);
    const left = -54.5;
    const typed = e < 1.2 ? 6 : SEARCH_TIMES.filter((x) => e >= x).length;
    const text = 'Search'.slice(0, typed);
    const textO = e < 1.2 ? 1 - prog(e, 0.08, 0.34) : 1;
    const textC = e < 1.2 ? mixHex(W, '#8e8e93', prog(e, 0.0, 0.2)) : W;
    const tx = -21;
    const cx = tx + textWidth(text, 13) + 2;
    const caretOn = e < 1.2 ? e < 0.12 : e > 1.42 && Math.floor((e - 1.42) / 0.3) % 2 === 0;
    return (
      <>
        <defs>
          <clipPath id={`${id}s`}>
            <rect x={left + 2} y={-17} width={Math.max(0, w - 4)} height={34} rx={17} />
          </clipPath>
        </defs>
        <rect x={left} y={-19} width={w} height={38} rx={19} fill="none" stroke={W} strokeWidth={2.2} />
        <g transform="translate(-35.5 0)">
          <circle cx={-1} cy={-1.5} r={6} fill="none" stroke={W} strokeWidth={2.2} />
          <path d="M 3.4 2.9 L 7.5 7" stroke={W} strokeWidth={2.4} strokeLinecap="round" />
        </g>
        <g clipPath={`url(#${id}s)`} opacity={textO}>
          <Label x={tx} y={0.5} text={text} size={13} color={textC} />
          {caretOn && <rect x={cx} y={-8} width={1.6} height={16} fill={W} />}
        </g>
      </>
    );
  },
};

export const submit: MomentDef = {
  id: 'submit',
  n: '11',
  name: 'Submit',
  zh: '提交',
  desc: 'Continue 按下后收成圆形转圈，打勾，再展开成 ✓ Done。',
  mode: 'cycle',
  period: 2.4,
  phase: 0,
  rest: 2.39,
  aria: () => 'Submit',
  draw: ({ e, id }) => {
    const q1 = eio(prog(e, 0.08, 0.3));
    const press = prog(e, 0.4, 0.55);
    const fade = prog(e, 0.6, 0.72);
    const shrink = eio(prog(e, 0.74, 1.04));
    const spin = prog(e, 0.86, 1.48);
    const chk = prog(e, 1.46, 1.66);
    const grow = eio(prog(e, 1.74, 2.1));
    const w = e < 1.6 ? lerp(105, 38, shrink) : lerp(38, 105, grow);
    const doneW = textWidth('Done', 15.5);
    const done = (x: number, o = 1) => (
      <g opacity={o}>
        <Check x={x} y={0.5} s={1.05} w={2.3} />
        <Label x={x + 10} text="Done" size={15.5} />
      </g>
    );
    const doneX = -(doneW + 20) / 2 + 6;
    const cont = <Label x={0} y={0.5} text="Continue" size={15.5} anchor="middle" color={mixHex(W, '#8e8e93', press)} />;
    return (
      <>
        <defs>
          <clipPath id={`${id}c`}>
            <rect x={-w / 2 + 2} y={-17} width={Math.max(0, w - 4)} height={34} rx={17} />
          </clipPath>
        </defs>
        <rect x={-w / 2} y={-19} width={w} height={38} rx={19} fill="none" stroke={W} strokeWidth={2.2} />
        {e < 0.75 && (
          <g opacity={1 - fade}>
            <Roll clipId={`${id}c`} u={q1} dir={1} from={done(doneX)} to={cont} dist={24} />
          </g>
        )}
        {spin > 0 && spin < 1 && (
          <path
            d={arcPath(9.5, 720 * spin * spin - 90, 720 * spin * spin - 90 + lerp(40, 280, Math.sin(Math.PI * spin)))}
            fill="none"
            stroke={W}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        )}
        {chk > 0 && e < 1.7 && <Check s={1.1} w={2.3} draw={chk} />}
        {e >= 1.7 && (
          <g clipPath={`url(#${id}c)`}>
            <Check x={lerp(0, doneX, grow)} y={0.5} s={1.05} w={2.3} />
            <g opacity={prog(e, 1.84, 2.06)}>
              <Label x={doneX + 10} text="Done" size={15.5} />
            </g>
          </g>
        )}
      </>
    );
  },
};

export const menu: MomentDef = {
  id: 'menu',
  n: '12',
  name: 'Menu',
  zh: '菜单',
  desc: '三条线边转边分开：叉号先转成加号，再散开成倾斜的汉堡菜单；反之合拢回叉号。',
  mode: 'toggle',
  period: 4 / 3,
  phase: 0.05,
  onAfter: true,
  scale: 1.25,
  aria: (s) => (s.on ? 'Open menu' : 'Close menu'),
  draw: ({ on, e }) => {
    // on = hamburger. Lines: angle = base + (i-1)·spread, offset (i-1)·off
    let base: number, spread: number, off: number;
    if (on) {
      base = 45 + 115 * eio(prog(e, 0, 0.45)) + 6 * prog(e, 0.45, 0.67);
      spread = 90 * (1 - eio(prog(e, 0.1, 0.42)));
      off = 8 * eio(prog(e, 0.18, 0.45));
    } else {
      base = 166 - 121 * eio(prog(e, 0, 0.5));
      spread = 90 * eio(prog(e, 0.05, 0.4));
      off = 8 * (1 - eio(prog(e, 0, 0.32)));
    }
    const len = lerp(24, 32, spread / 90);
    return (
      <>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`rotate(${base + (i - 1) * spread}) translate(0 ${(i - 1) * off})`}>
            <line x1={-len / 2} x2={len / 2} stroke={W} strokeWidth={2.1} strokeLinecap="round" />
          </g>
        ))}
      </>
    );
  },
};

export const SET_A = [orbitPair, toggleSwitch, like, playPause, checkbox, dashRing, send, segmented, bookmark, search, submit, menu];

// keep G2/G3 referenced for tree-shaking friendliness of shared palette
void G2;
void G3;
