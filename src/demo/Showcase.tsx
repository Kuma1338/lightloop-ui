import { useEffect, useRef, useState, type ReactNode } from 'react';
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
  LightAnchor,
  LightStage,
  useStageClock,
  useStageFrame,
} from '../lib';
import { filmAt, type FilmState } from './timeline';

/** Order the light visits the controls: clockwise around the 3×3 grid. */
export const ROUTE = ['switch', 'search', 'upload', 'stepper', 'timer', 'segment', 'rating', 'slider'];

export const STAGE_W = 1080;
export const STAGE_H = 1350;

function Cell({ n, name, children }: { n: string; name: string; children: ReactNode }) {
  return (
    <section className="sc-cell" data-cell={n}>
      <div className="sc-cell__body">{children}</div>
      <div className="sc-cell__label">
        <span>{n}</span>
        {name}
      </div>
    </section>
  );
}

function same(a: FilmState, b: FilmState) {
  return JSON.stringify({ ...a, volume: 0 }) === JSON.stringify({ ...b, volume: 0 }) && Math.abs(a.volume - b.volume) < 0.01;
}

/** Drives every control from the timeline while `active`. */
function useFilm(active: boolean) {
  const [film, setFilm] = useState<FilmState>(() => filmAt(0));
  const ref = useRef(film);
  useStageFrame((t) => {
    const next = filmAt(t);
    if (!same(next, ref.current)) {
      ref.current = next;
      setFilm(next);
    }
  }, active);
  return film;
}

export function ClockBridge() {
  const clock = useStageClock();
  useEffect(() => {
    (window as unknown as { __lightloop?: unknown }).__lightloop = { time: clock };
  }, [clock]);
  return null;
}

export interface ShowcaseProps {
  /** `film` replays the reference loop; `play` hands the controls to the user. */
  mode: 'film' | 'play';
  paused?: boolean;
  timeOffset?: number;
  /** External clock (seconds) — the inspector syncs the board to the reference video with it. */
  clock?: () => number;
  onInteract?: () => void;
}

export function Showcase({ mode, paused, timeOffset = 0, clock, onInteract }: ShowcaseProps) {
  return (
    <LightStage
      route={ROUTE}
      legDuration={1.5}
      comets={2}
      paused={paused}
      timeOffset={timeOffset}
      clock={clock}
      className="sc"
      style={{ width: STAGE_W, height: STAGE_H }}
      onPointerDownCapture={mode === 'film' ? onInteract : undefined}
      onKeyDownCapture={mode === 'film' ? onInteract : undefined}
    >
      <ClockBridge />
      <Board mode={mode} />
    </LightStage>
  );
}

function Board({ mode }: { mode: 'film' | 'play' }) {
  const film = useFilm(mode === 'film');
  // In play mode the controls become uncontrolled, starting from the current frame.
  const c = <T,>(v: T): T | undefined => (mode === 'film' ? v : undefined);
  const [timerKey, setTimerKey] = useState(0);
  useEffect(() => setTimerKey((k) => k + 1), [mode]);

  return (
    <>
      <header className="sc-head">
        <h1>Lightloop</h1>
        <p>ONE BEAM · 9 CONTROLS</p>
      </header>

      <div className="sc-grid">
        <i className="sc-line is-v" style={{ left: 338 }} />
        <i className="sc-line is-v" style={{ left: 676 }} />
        <i className="sc-line is-h" style={{ top: 372 }} />
        <i className="sc-line is-h" style={{ top: 744 }} />

        <Cell n="01" name="Glow Switch">
          <LightAnchor id="switch" enter={{ side: 'bottom', at: 0.48 }} exit={{ side: 'right', at: 0.5 }}>
            <GlowSwitch label="Airplane mode" checked={c(film.switchOn)} defaultChecked={film.switchOn} />
          </LightAnchor>
        </Cell>

        <Cell n="02" name="Glow Search">
          <LightAnchor id="search" enter={{ side: 'left', at: 0.5 }} exit={{ side: 'right', at: 0.55 }}>
            <GlowSearch
              value={c(film.query)}
              defaultValue={film.query}
              results={mode === 'film' ? film.results : undefined}
              caret={mode === 'film' ? 'always' : 'focus'}
            />
          </LightAnchor>
        </Cell>

        <Cell n="03" name="Upload">
          <LightAnchor id="upload" enter={{ side: 'left', at: 0.5 }} exit={{ side: 'bottom', at: 0.56 }}>
            <PlayUpload film={film} mode={mode} />
          </LightAnchor>
        </Cell>

        <Cell n="04" name="Glow Slider">
          <LightAnchor id="slider" enter={{ side: 'bottom', at: 0.5 }} exit={{ side: 'top', at: 0.4 }}>
            <GlowSlider value={c(film.volume)} defaultValue={Math.round(film.volume)} />
          </LightAnchor>
        </Cell>

        <Cell n="05" name="Holo Pass">
          <HoloPass collected={c(film.collected)} defaultCollected={film.collected} />
        </Cell>

        <Cell n="06" name="Glow Stepper">
          <LightAnchor id="stepper" enter={{ side: 'top', at: 0.6 }} exit={{ side: 'bottom', at: 0.55 }}>
            <GlowStepper value={c(film.temp)} defaultValue={film.temp} min={16} max={30} step={1.5} />
          </LightAnchor>
        </Cell>

        <Cell n="07" name="Rating">
          <LightAnchor id="rating" enter={{ side: 'right', at: 0.5 }} exit={{ side: 'top', at: 0.44 }}>
            <GlowRating value={c(film.rating)} defaultValue={film.rating} />
          </LightAnchor>
        </Cell>

        <Cell n="08" name="Glow Segment">
          <LightAnchor id="segment" enter={{ side: 'right', at: 0.5 }} exit={{ side: 'left', at: 0.5 }}>
            <GlowSegment value={c(film.range)} defaultValue={film.range} />
          </LightAnchor>
        </Cell>

        <Cell n="09" name="Focus Timer">
          <LightAnchor id="timer" enter={{ side: 'top', at: 0.57 }} exit={{ side: 'left', at: 0.5 }}>
            {mode === 'film' ? (
              <FocusTimer duration={4} remaining={film.timer.remaining} status={film.timer.status} />
            ) : (
              <FocusTimer key={timerKey} duration={10} />
            )}
          </LightAnchor>
        </Cell>
      </div>

      <footer className="sc-foot">
        <span>LIGHTLOOP UI</span>
        <span>OPEN SOURCE · MIT</span>
      </footer>
    </>
  );
}

/** In play mode clicking the upload restarts a fake upload. */
function PlayUpload({ film, mode }: { film: FilmState; mode: 'film' | 'play' }) {
  const [p, setP] = useState(0.35);
  const clock = useStageClock();
  const start = useRef<number | null>(null);
  useStageFrame(() => {
    if (start.current === null) return;
    const u = Math.min(1, (clock() - start.current) / 2.4);
    setP(u);
    if (u >= 1) start.current = null;
  }, mode === 'play');
  if (mode === 'film') return <GlowUpload fileName="nebula-cut.mov" progress={film.upload.progress} status={film.upload.status} />;
  return (
    <GlowUpload
      fileName="nebula-cut.mov"
      progress={p}
      style={{ cursor: 'pointer' }}
      title="点击重新上传"
      onClick={() => {
        start.current = clock();
        setP(0);
      }}
    />
  );
}
