/**
 * The showcase "film": every control's state as a pure function of stage time.
 * Timings were measured frame-by-frame from the reference loop (6 s period;
 * most controls repeat every 3 s, the switch every 1.5 s).
 */
import type { TimerStatus, UploadStatus } from '../lib';

export const LOOP = 6;
export const QUERY = 'nebula';
export const RESULTS = 128;

const mod = (a: number, n: number) => ((a % n) + n) % n;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (u: number) => u * u * (3 - 2 * u);

/** Linearly interpolate an evenly sampled looping curve. */
function sampleLoop(samples: number[], t: number, period: number): number {
  const x = (mod(t, period) / period) * samples.length;
  const i = Math.floor(x);
  const u = x - i;
  const a = samples[i % samples.length];
  const b = samples[(i + 1) % samples.length];
  return a + (b - a) * u;
}

// prettier-ignore
const VOLUME_CURVE = [
  24.9, 24.2, 22.0, 23.5, 26.8, 31.6, 38.0, 42.1, 47.7, 52.5,
  58.5, 68.5, 75.2, 81.5, 86.4, 90.1, 92.0, 91.2, 89.4, 87.1,
  83.4, 71.5, 66.3, 61.8, 58.5, 55.1, 50.3, 43.9, 37.2, 31.6,
];

/** Value of a step function defined by [time, value] events inside a repeating period. */
function stepAt<T>(t: number, period: number, events: [number, T][]): T {
  const p = mod(t, period);
  let cur = events[events.length - 1][1]; // wraps from the previous period
  for (const [time, v] of events) if (p >= time) cur = v;
  return cur;
}

export interface FilmState {
  switchOn: boolean;
  query: string;
  results: number | null;
  upload: { progress: number; status: UploadStatus };
  volume: number;
  collected: boolean;
  temp: number;
  rating: number;
  range: string;
  timer: { remaining: number; status: TimerStatus };
}

export function filmAt(t: number): FilmState {
  // 01 — toggles every 0.75 s
  const switchOn = stepAt(t, 1.5, [
    [0, true],
    [0.43, false],
    [1.13, true],
  ]);

  // 02 — types one letter every 0.2 s, holds, deletes
  const n = stepAt(t, 3, [
    [0.05, 0],
    [0.45, 1],
    [0.65, 2],
    [0.85, 3],
    [1.05, 4],
    [1.25, 5],
    [1.45, 6],
    [2.05, 5],
    [2.25, 4],
    [2.45, 3],
    [2.65, 2],
    [2.85, 1],
  ]);
  const p3 = mod(t, 3);
  const query = QUERY.slice(0, n);
  const results = n === 6 && p3 >= 1.5 && p3 < 2.0 ? RESULTS : null;

  // 03 — fill 1.5 s, done 0.65 s, drain 0.85 s
  const s = mod(t - 1.7, 3);
  let progress: number;
  let status: UploadStatus = 'uploading';
  if (s < 1.5) progress = smoothstep(s / 1.5);
  else if (s < 2.15) {
    progress = 1;
    if (s >= 1.58) status = 'done';
  } else progress = Math.pow(1 - (s - 2.15) / 0.85, 1.8);

  // 04 — measured sweep 22 → 92 → 22 every 3 s (one sample per 0.1 s)
  const volume = sampleLoop(VOLUME_CURVE, t, 3);

  // 05 — collected for half of every 6 s
  const t6 = mod(t, LOOP);
  const collected = t6 >= 2.05 && t6 < 5.08;

  // 06 — steps of 1.5 °C every 0.5 s
  const temp = stepAt(t, 3, [
    [0.07, 21.5],
    [0.57, 23.0],
    [1.05, 24.5],
    [1.5, 26.0],
    [2.07, 24.5],
    [2.57, 23.0],
  ]);

  // 07 — empties star by star, refills, says thanks
  const rating = stepAt(t, 3, [
    [0.6, 4],
    [0.82, 3],
    [1.02, 2],
    [1.22, 1],
    [1.42, 0],
    [1.84, 1],
    [2.12, 2],
    [2.32, 3],
    [2.54, 4],
    [2.76, 5],
  ]);

  // 08 — Day → Week → Month → Week → Day
  const range = stepAt(t, 3, [
    [0, 'Day'],
    [0.92, 'Week'],
    [1.17, 'Month'],
    [1.92, 'Week'],
  ]);

  // 09 — 4 s countdown, then a check mark
  let timer: FilmState['timer'];
  if (t6 >= 0.1 && t6 < 1.25) timer = { remaining: 0, status: 'done' };
  else if (t6 >= 1.25 && t6 < 1.75) timer = { remaining: 4, status: 'idle' };
  else if (t6 >= 1.75 && t6 < 5.75) timer = { remaining: clamp01((5.75 - t6) / 4) * 4, status: 'running' };
  else timer = { remaining: 0, status: 'running' };

  return {
    switchOn,
    query,
    results,
    upload: { progress, status },
    volume,
    collected,
    temp,
    rating,
    range,
    timer,
  };
}
