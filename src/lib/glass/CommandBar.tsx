import { useRef, useState, type CSSProperties } from 'react';
import { useStageClock, useStageFrame } from '../LightStage';
import { cx } from '../core/cx';
import { eio, prog } from '../moments/kit';
import { Icon } from './scene';

export interface Command {
  title: string;
  status: string;
}

export const DEFAULT_COMMANDS: Command[] = [
  { title: 'Deploy Shaders', status: 'GPU Pipeline · Ready' },
  { title: 'Sync Optics', status: 'Optical SDF · 1.52 IOR' },
  { title: 'Export 60fps', status: 'H.264 Loop · 60fps' },
];

export interface CommandBarProps {
  commands?: Command[];
  /** Seconds each suggestion stays (reference: 5/3). */
  interval?: number;
  /** Seconds for one lap of the light around the border (reference: 2.5). */
  lap?: number;
  shortcut?: string;
  onRun?: (command: string) => void;
  className?: string;
  style?: CSSProperties;
}

const BW = 396;
const BH = 68;
const R = 17;
/** Point at fraction u (0..1) along the rounded-rect border, clockwise from the left end of the top edge. */
function borderPoint(u: number) {
  const straightW = BW - 2 * R;
  const straightH = BH - 2 * R;
  const arc = (Math.PI * R) / 2;
  const per = 2 * straightW + 2 * straightH + 4 * arc;
  let d = (((u % 1) + 1) % 1) * per;
  const seg = (len: number) => {
    if (d <= len) return true;
    d -= len;
    return false;
  };
  if (seg(straightW)) return { x: R + d, y: 0 };
  if (seg(arc)) { const a = -Math.PI / 2 + d / R; return { x: BW - R + R * Math.cos(a), y: R + R * Math.sin(a) }; }
  if (seg(straightH)) return { x: BW, y: R + d };
  if (seg(arc)) { const a = d / R; return { x: BW - R + R * Math.cos(a), y: BH - R + R * Math.sin(a) }; }
  if (seg(straightW)) return { x: BW - R - d, y: BH };
  if (seg(arc)) { const a = Math.PI / 2 + d / R; return { x: R + R * Math.cos(a), y: BH - R + R * Math.sin(a) }; }
  if (seg(straightH)) return { x: 0, y: BH - R - d };
  const a = Math.PI + d / R;
  return { x: R + R * Math.cos(a), y: R + R * Math.sin(a) };
}

/** Dark command field: suggestions roll by, a light runs around the border. */
export function CommandBar({ commands = DEFAULT_COMMANDS, interval = 5 / 3, lap = 2.5, shortcut = '⌘ K', onRun, className, style }: CommandBarProps) {
  const clock = useStageClock();
  const [, tick] = useState(0);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  useStageFrame(() => tick((n) => (n + 1) % 1e9));
  const t = clock();
  const n = commands.length;
  const k = Math.floor(t / interval);
  const e = t - k * interval;
  // the roll starts 0.3 s before the slot ends (as in the reference)
  const roll = eio(prog(e, interval - 0.3, interval - 0.12));
  const cur = commands[((k % n) + n) % n];
  const next = commands[(((k + 1) % n) + n) % n];
  const head = borderPoint((t / lap) % 1);
  const glow = borderPoint((t / lap - 0.04) % 1);
  const per = 2 * (BW - 2 * R) + 2 * (BH - 2 * R) + 2 * Math.PI * R;
  const dash = 120;
  const offset = -((t / lap) % 1) * per + dash;

  return (
    <div className={cx('lg-cmd', className)} style={{ width: BW + 40, ...style }}>
      <div className="lg-cmd__glow" aria-hidden style={{ transform: `translate(${glow.x + 20 - 130}px, ${glow.y - 130}px)` }} />
      <form
        className="lg-cmd__bar"
        style={{ width: BW, height: BH }}
        onSubmit={(ev) => {
          ev.preventDefault();
          onRun?.(query || cur.title);
          setQuery('');
        }}
      >
        <svg className="lg-cmd__ring" width={BW + 2} height={BH + 2} viewBox={`-1 -1 ${BW + 2} ${BH + 2}`} aria-hidden>
          <rect x={0} y={0} width={BW} height={BH} rx={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={1} />
          <rect x={0} y={0} width={BW} height={BH} rx={R} fill="none" stroke="url(#lg-cmd-grad)" strokeWidth={2} strokeDasharray={`${dash} ${per - dash}`} strokeDashoffset={offset} strokeLinecap="round" />
          <defs>
            <radialGradient id="lg-cmd-grad" cx={head.x} cy={head.y} r={dash} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#e8fbff" />
              <stop offset="0.35" stopColor="#7fdcff" />
              <stop offset="1" stopColor="#7fdcff" stopOpacity={0} />
            </radialGradient>
          </defs>
        </svg>
        <Icon name="search" size={20} stroke={2.2} className="lg-cmd__icon" />
        <div className="lg-cmd__field">
          {!query && (
            <div className="lg-cmd__roll" aria-hidden>
              <span style={{ transform: `translateY(${-roll * 100}%)`, opacity: 1 - roll }}>{cur.title}</span>
              {roll > 0 && <span style={{ transform: `translateY(${(1 - roll) * 100}%)`, opacity: roll }}>{next.title}</span>}
            </div>
          )}
          <input ref={inputRef} value={query} onChange={(ev) => setQuery(ev.target.value)} aria-label={`Command, suggestion: ${cur.title}`} spellCheck={false} />
        </div>
        <kbd className="lg-cmd__kbd">{shortcut}</kbd>
      </form>
      <div className="lg-cmd__status" role="status">
        <i />
        <span style={{ opacity: 1 - 0.7 * Math.sin(Math.PI * roll) }}>{(roll > 0.5 ? next : cur).status}</span>
      </div>
    </div>
  );
}
