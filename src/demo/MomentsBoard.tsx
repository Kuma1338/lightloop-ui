import { LightStage, MOMENTS, MomentCard, type MomentDef } from '../lib';
import { ClockBridge, STAGE_H, STAGE_W } from './Showcase';
import ref from './moments-ref.json';

const FPS = ref.fps;
const N = ref.slider.length; // 12 s loop
const LOOP = N / FPS;

/** Linear sample of a curve measured from the reference clip (loops every 12 s). */
function sample(arr: number[], t: number) {
  const x = ((((t % LOOP) + LOOP) % LOOP) * FPS) % N;
  const i = Math.floor(x);
  const u = x - i;
  return arr[i] + (arr[(i + 1) % N] - arr[i]) * u;
}
function sampleVec(arr: number[][], t: number) {
  const x = ((((t % LOOP) + LOOP) % LOOP) * FPS) % N;
  const i = Math.floor(x);
  const u = x - i;
  const a = arr[i];
  const b = arr[(i + 1) % N];
  return a.map((v, k) => v + (b[k] - v) * u);
}

/** Per-moment overrides so the board replays the reference clip exactly. */
const OVERRIDES: Record<string, { autoValue?: (t: number) => number; data?: (t: number) => unknown }> = {
  slider: { autoValue: (t) => sample(ref.slider, t) },
  'page-dots': { autoValue: (t) => sample(ref.pageDots, t) },
  'dot-grid': { data: (t) => sampleVec(ref.dotGrid, t) },
};

export const MOMENT_COLS = [31, 203, 375, 547, 719, 891];
export const MOMENT_ROWS = [117, 315, 513, 711, 909, 1107];
export const MOMENT_CELL = { w: 158, h: 183 };

export function MomentsBoard({ timeOffset = 0, clock, paused, mode = 'film' }: { timeOffset?: number; clock?: () => number; paused?: boolean; mode?: 'film' | 'play' }) {
  return (
    <LightStage route={[]} comets={0} timeOffset={timeOffset} clock={clock} paused={paused} className="mb" style={{ width: STAGE_W, height: STAGE_H }}>
      <ClockBridge />
      <header className="mb-head">
        <h1>Lightloop Moments</h1>
        <span className="mb-sub">36 Interactions · 6 × 6</span>
        <span className="mb-tag">ONE TAP AT A TIME</span>
      </header>
      {MOMENTS.map((m: MomentDef, i) => {
        const r = Math.floor(i / 6);
        const c = i % 6;
        return (
          <MomentCard
            key={`${m.id}-${mode}`}
            def={m}
            autoplay={mode === 'film' || m.mode === 'loop'}
            {...OVERRIDES[m.id]}
            style={{ position: 'absolute', left: MOMENT_COLS[c], top: MOMENT_ROWS[r] }}
          />
        );
      })}
      <footer className="mb-foot">
        <span>Everyday micro-interactions · Set 02</span>
        <span>github.com/Kuma1338/lightloop-ui</span>
      </footer>
    </LightStage>
  );
}
