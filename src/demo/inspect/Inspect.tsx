import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { STAGE_H, STAGE_W } from '../Showcase';
import { cellBox, type CellSpec } from './cells';
import { measureFps, type CheckResult } from './checks';
import type { StepResult } from './sandboxes';
import { INSPECT_SETS, type InspectSet } from './sets';

type Mode = 'side' | 'overlay' | 'diff' | 'wipe';
const MODES: [Mode, string][] = [
  ['side', '并排'],
  ['overlay', '叠加'],
  ['diff', '差异'],
  ['wipe', '卷帘'],
];

/** One clock for the reference video and the replica board. */
function useTransport(video: HTMLVideoElement | null, hasVideo: boolean, LOOP: number) {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const internal = useRef<{ base: number; at: number; until: number | null }>({ base: 0, at: performance.now(), until: null });
  const state = useRef({ playing, speed });
  state.current = { playing, speed };
  const preroll = useRef(0);

  const time = useCallback(() => {
    if (hasVideo && video) return video.currentTime;
    const s = internal.current;
    if (s.until != null) {
      const v = s.base + (performance.now() - s.at) / 1000;
      if (v < s.until) return v;
      internal.current = { base: s.until, at: performance.now(), until: null };
      return s.until;
    }
    return state.current.playing ? s.base + ((performance.now() - s.at) / 1000) * state.current.speed : s.base;
  }, [hasVideo, video]);

  // both reference clips are 12 s long
  // wrap within the reference clip (fallback: two board loops)
  const wrap = (t: number) => {
    const len = video && hasVideo && Number.isFinite(video.duration) && video.duration > 0 ? video.duration : LOOP * 2;
    return ((t % len) + len) % len;
  };

  /** Jump straight to `t` (fast, used while dragging and for single forward frames). */
  const seek = useCallback(
    (t: number) => {
      const v = wrap(t);
      preroll.current++;
      if (hasVideo && video) video.currentTime = v;
      internal.current = { base: v, at: performance.now(), until: null };
    },
    [hasVideo, video],
  );

  /**
   * Frame-accurate freeze: rewind 0.8 s and play up to `t`, so every running
   * transition (in the clip and in the replica) is exactly where it would be.
   */
  const seekPrecise = useCallback(
    (t: number) => {
      const target = wrap(t);
      const start = Math.max(0, target - 0.8);
      const id = ++preroll.current;
      if (hasVideo && video) {
        video.playbackRate = 1;
        video.currentTime = start;
        void video.play();
        const tick = () => {
          if (id !== preroll.current) return;
          if (video.currentTime >= target - 0.008 || video.currentTime < start - 0.5) {
            video.pause();
            video.currentTime = target;
            video.playbackRate = state.current.speed;
          } else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      } else {
        internal.current = { base: start, at: performance.now(), until: target };
      }
    },
    [hasVideo, video],
  );

  useEffect(() => {
    if (!hasVideo || !video) return;
    video.playbackRate = speed;
    if (playing) void video.play().catch(() => setPlaying(false));
    else video.pause();
  }, [playing, speed, hasVideo, video]);

  const toggle = () => {
    preroll.current++;
    internal.current = { base: time(), at: performance.now(), until: null };
    setPlaying((p) => !p);
  };
  const changeSpeed = (s: number) => {
    internal.current = { base: time(), at: performance.now(), until: null };
    setSpeed(s);
  };
  return { time, seek, seekPrecise, playing, toggle, speed, changeSpeed, setPlaying };
}

function useNow(time: () => number) {
  const [t, setT] = useState(0);
  useEffect(() => {
    let id = 0;
    let last = -1;
    const loop = () => {
      const v = time();
      if (Math.abs(v - last) > 0.03) {
        last = v;
        setT(v);
      }
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [time]);
  return t;
}

export function Inspect({ setId = 'halo' }: { setId?: string }) {
  const S: InspectSet = INSPECT_SETS[setId] ?? INSPECT_SETS.halo;
  const CELLS = S.cells;
  const [refUrl, setRefUrl] = useState<string | null>(S.refUrl);
  const [hasVideo, setHasVideo] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  const tr = useTransport(video, hasVideo, S.loop);
  const t = useNow(tr.time);
  useEffect(() => {
    // handy for scripted checks: window.__inspect.seek(1.25)
    (window as unknown as { __inspect?: unknown }).__inspect = { seek: tr.seekPrecise, time: tr.time };
  }, [tr.seekPrecise, tr.time]);

  const [sel, setSel] = useState(0);
  const cell = CELLS[sel];
  const [mode, setMode] = useState<Mode>('side');
  const [mix, setMix] = useState(50);
  const [zoom, setZoom] = useState(1);
  const boardHost = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(360);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  // pane size: two panes side by side, or one stacked pane
  const box = cellBox(cell);
  const z = zoom * S.zoomBase;
  const paneW = mode === 'side' ? Math.min(box.w * z, (width - 12) / 2) : Math.min(box.w * z, width);
  const scale = paneW / box.w;
  const paneH = box.h * scale;

  const board = () => boardHost.current?.querySelector(S.boardSelector) as HTMLElement | null;

  return (
    <div className="ins">
      <nav className="bar">
        <div className="bar__brand">
          <a className="btn" href="./">← 返回</a>
          <b>逐个检查</b>
          <span className="bar__tag">原片与复刻逐帧对照</span>
        </div>
        <div className="seg" role="radiogroup" aria-label="合集">
          {Object.values(INSPECT_SETS).map((x) => (
            <a key={x.id} role="radio" aria-checked={x.id === S.id} href={`?inspect&set=${x.id}`} className="seg-link">
              {x.title}
            </a>
          ))}
        </div>
      </nav>

      <main className="ins-main">
        <video
          ref={(el) => {
            videoRef.current = el;
            setVideo(el);
          }}
          className="ins-video"
          src={refUrl ?? undefined}
          muted
          playsInline
          loop
          preload="auto"
          onLoadedData={() => setHasVideo(true)}
          onError={() => setHasVideo(false)}
        />

        {!hasVideo && (
          <div className="ins-note">
            没有找到参考视频（仓库不包含原片）。可以在这里选择本地的原视频文件，复刻部分照常可以检查：
            <label className="btn ins-file">
              选择视频
              <input
                type="file"
                accept="video/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setRefUrl(URL.createObjectURL(f));
                }}
              />
            </label>
          </div>
        )}

        <div className="ins-tabs" role="tablist" aria-label="组件">
          {CELLS.map((c, i) => (
            <button key={c.n} role="tab" aria-selected={i === sel} onClick={() => setSel(i)}>
              <span>{c.n}</span>
              {c.zh}
            </button>
          ))}
        </div>

        <Transport tr={tr} t={t} LOOP={S.loop} />

        <div className="ins-row">
          <div className="seg" role="radiogroup" aria-label="对比方式">
            {MODES.map(([m, label]) => (
              <button key={m} role="radio" aria-checked={mode === m} onClick={() => setMode(m)}>
                {label}
              </button>
            ))}
          </div>
          <div className="seg" role="radiogroup" aria-label="放大">
            {[1, 1.5, 2].map((z) => (
              <button key={z} role="radio" aria-checked={zoom === z} onClick={() => setZoom(z)}>
                {z}×
              </button>
            ))}
          </div>
        </div>
        {(mode === 'overlay' || mode === 'wipe') && (
          <label className="ins-mix">
            {mode === 'overlay' ? '复刻不透明度' : '卷帘位置'}
            <input type="range" min={0} max={100} value={mix} onChange={(e) => setMix(Number(e.target.value))} />
            <span>{mix}%</span>
          </label>
        )}

        <div className="ins-compare" ref={wrapRef} style={{ minHeight: paneH + 24 }}>
          <Pane label={hasVideo ? '原片' : '原片（未加载）'} w={paneW} h={paneH} hidden={mode !== 'side'}>
            <RefCanvas video={video} enabled={hasVideo} cell={cell} w={paneW} h={paneH} />
          </Pane>
          <Pane label={mode === 'side' ? '复刻' : `原片 + 复刻（${MODES.find((m) => m[0] === mode)![1]}）`} w={paneW} h={paneH}>
            {mode !== 'side' && <RefCanvas video={video} enabled={hasVideo} cell={cell} w={paneW} h={paneH} />}
            <div
              className="ins-board"
              ref={boardHost}
              style={{
                opacity: mode === 'overlay' ? mix / 100 : 1,
                mixBlendMode: mode === 'diff' ? 'difference' : 'normal',
                clipPath: mode === 'wipe' ? `inset(0 0 0 ${mix}%)` : undefined,
              }}
            >
              <div
                style={{
                  width: Math.max(STAGE_W, box.x + box.w),
                  height: Math.max(STAGE_H, box.y + box.h),
                  transformOrigin: '0 0',
                  transform: `scale(${scale}) translate(${-box.x}px, ${-box.y}px)`,
                }}
              >
                {S.board(tr.time)}
              </div>
            </div>
            {mode === 'wipe' && <i className="ins-wipe" style={{ left: `${mix}%` }} />}
          </Pane>
        </div>

        {cell.metrics.length > 0 && <Readout cell={cell} t={t} board={board} />}
        <Behaviour cell={cell} />
        <SandboxPanel key={cell.key} cell={cell} S={S} />
        <LayoutPanel board={board} S={S} />
      </main>
    </div>
  );
}

/** Scales its content down (never up) so wide components fit narrow screens. */
function FitWidth({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ s: 1, h: 0 });
  useEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const measure = () => {
      const s = Math.min(1, o.clientWidth / Math.max(1, i.scrollWidth));
      setFit({ s, h: i.offsetHeight * s });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={outer} style={{ width: '100%', overflow: 'hidden', height: fit.s < 1 ? fit.h : undefined }}>
      <div ref={inner} style={{ width: 'max-content', margin: '0 auto', transform: fit.s < 1 ? `scale(${fit.s})` : undefined, transformOrigin: 'top left', display: 'grid', placeItems: 'center' }}>
        {children}
      </div>
    </div>
  );
}

function Pane({ label, w, h, hidden, children }: { label: string; w: number; h: number; hidden?: boolean; children: ReactNode }) {
  if (hidden) return null;
  return (
    <figure className="ins-pane">
      <div className="ins-pane__box" style={{ width: w, height: h }}>
        {children}
      </div>
      <figcaption>{label}</figcaption>
    </figure>
  );
}

function RefCanvas({ video, enabled, cell, w, h }: { video: HTMLVideoElement | null; enabled: boolean; cell: CellSpec; w: number; h: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let id = 0;
    const draw = () => {
      const c = ref.current;
      if (c && video && enabled && video.readyState >= 2) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        if (c.width !== Math.round(w * dpr)) {
          c.width = Math.round(w * dpr);
          c.height = Math.round(h * dpr);
        }
        const o = cellBox(cell);
        c.getContext('2d')!.drawImage(video, o.x, o.y, o.w, o.h, 0, 0, c.width, c.height);
      }
      id = requestAnimationFrame(draw);
    };
    id = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(id);
  }, [video, enabled, cell, w, h]);
  return <canvas ref={ref} className="ins-ref" style={{ width: w, height: h }} />;
}

function Transport({ tr, t, LOOP }: { tr: ReturnType<typeof useTransport>; t: number; LOOP: number }) {
  const p = ((t % LOOP) + LOOP) % LOOP;
  const settle = useRef(0);
  const step = (d: number) => {
    if (tr.playing) tr.toggle();
    // one frame forward simply advances the clock; going back needs a re-play
    if (d > 0) tr.seek(tr.time() + d);
    else tr.seekPrecise(tr.time() + d);
  };
  return (
    <div className="ins-transport">
      <button className="btn" onClick={tr.toggle} aria-label={tr.playing ? '暂停' : '播放'}>
        {tr.playing ? '暂停' : '播放'}
      </button>
      <button className="btn" onClick={() => step(-1 / 60)} aria-label="上一帧">
        −1帧
      </button>
      <button className="btn" onClick={() => step(1 / 60)} aria-label="下一帧">
        +1帧
      </button>
      <input
        className="ins-scrub"
        type="range"
        min={0}
        max={LOOP}
        step={1 / 60}
        value={p}
        aria-label="时间"
        onChange={(e) => {
          if (tr.playing) tr.toggle();
          const v = Number(e.target.value);
          tr.seek(v);
          clearTimeout(settle.current);
          settle.current = window.setTimeout(() => tr.seekPrecise(v), 250);
        }}
      />
      <span className="ins-time">{p.toFixed(2)} s</span>
      <select className="btn" value={tr.speed} onChange={(e) => tr.changeSpeed(Number(e.target.value))} aria-label="速度">
        {[0.1, 0.25, 0.5, 1].map((s) => (
          <option key={s} value={s}>
            {s}×
          </option>
        ))}
      </select>
    </div>
  );
}

function Readout({ cell, t, board }: { cell: CellSpec; t: number; board: () => HTMLElement | null }) {
  const b = board();
  const rows = cell.metrics.map((m) => {
    const r = m.ref(t);
    const o = b ? m.ours(b, t) : null;
    let ok: boolean | null = null;
    if (r != null && o != null) {
      ok = typeof r === 'number' && typeof o === 'number' ? Math.abs(r - o) <= (m.tol ?? 0) : String(r) === String(o);
    }
    return { label: m.label, r, o, ok };
  });
  return (
    <section className="ins-card">
      <h3>实时读数 <small>原片数值由逐帧测量得到；光点经过时个别帧会有干扰</small></h3>
      <table className="ins-table">
        <thead>
          <tr>
            <th>指标</th>
            <th>原片</th>
            <th>复刻</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <td>{r.label}</td>
              <td>{r.r ?? '—'}</td>
              <td>{r.o ?? '—'}</td>
              <td className={r.ok == null ? '' : r.ok ? 'is-pass' : 'is-warn'}>{r.ok == null ? '' : r.ok ? '一致' : '有差异'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function Behaviour({ cell }: { cell: CellSpec }) {
  return (
    <section className="ins-card">
      <h3>
        {cell.n} {cell.zh} <small>{cell.name} · 原片里的表现</small>
      </h3>
      <ul className="ins-list">
        {cell.behaviour.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
    </section>
  );
}

function SandboxPanel({ cell, S }: { cell: CellSpec; S: InspectSet }) {
  const box = S.sandboxes[cell.key];
  const [events, setEvents] = useState<string[]>([]);
  const [results, setResults] = useState<StepResult[] | null>(null);
  const [running, setRunning] = useState(false);
  const [nonce, setNonce] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const onEvent = useCallback((m: string) => setEvents((e) => [m, ...e].slice(0, 6)), []);
  const node = useMemo(() => box.render(onEvent), [box, onEvent, nonce]); // eslint-disable-line react-hooks/exhaustive-deps

  const run = async () => {
    setNonce((n) => n + 1); // fresh instance
    setResults([]);
    setRunning(true);
    await new Promise((r) => setTimeout(r, 120));
    const out: StepResult[] = [];
    try {
      await box.test(root.current!, (name, ok, detail) => {
        out.push({ name, ok, detail });
        setResults([...out]);
      });
    } catch (e) {
      out.push({ name: '测试脚本出错', ok: false, detail: String(e) });
      setResults([...out]);
    }
    setRunning(false);
  };

  const passed = results?.filter((r) => r.ok).length ?? 0;
  return (
    <section className="ins-card">
      <h3>
        单独操作 <small>可以直接上手试；“自动测试”会在这里依次点按、输入并检查结果</small>
      </h3>
      <div className="ins-sandbox" ref={root}>
        <FitWidth>{node}</FitWidth>
      </div>
      <div className="ins-row">
        <button className="btn" onClick={run} disabled={running}>
          {running ? '测试中…' : '运行自动测试'}
        </button>
        {results && !running && (
          <span className={passed === results.length ? 'is-pass' : 'is-fail'}>
            {passed}/{results.length} 通过
          </span>
        )}
      </div>
      {results && (
        <ul className="ins-results">
          {results.map((r, i) => (
            <li key={i} className={r.ok ? 'is-pass' : 'is-fail'}>
              <b>{r.ok ? '✓' : '✗'}</b> {r.name}
              {r.detail && <em>{r.detail}</em>}
            </li>
          ))}
        </ul>
      )}
      {events.length > 0 && (
        <div className="ins-events">
          事件：
          {events.map((e, i) => (
            <code key={i}>{e}</code>
          ))}
        </div>
      )}
    </section>
  );
}

function LayoutPanel({ board, S }: { board: () => HTMLElement | null; S: InspectSet }) {
  const [res, setRes] = useState<CheckResult[] | null>(null);
  const [fps, setFps] = useState<number | null>(null);
  const run = async () => {
    const b = board();
    if (!b) return;
    setRes(S.layoutChecks(b));
    setFps(await measureFps());
  };
  useEffect(() => {
    const id = setTimeout(run, 1500);
    return () => clearTimeout(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const groups = res ? Array.from(new Set(res.map((r) => r.group))) : [];
  return (
    <section className="ins-card">
      <h3>
        整板布局检查 <small>位置以原片外框为准（单位：展示板像素 1080×1350）</small>
      </h3>
      <div className="ins-row">
        <button className="btn" onClick={run}>
          重新检查
        </button>
        {fps != null && <span className={fps >= 50 ? 'is-pass' : 'is-warn'}>帧率 {fps} fps</span>}
      </div>
      {groups.map((g) => (
        <div key={g}>
          <h4>{g}</h4>
          <ul className="ins-results">
            {res!
              .filter((r) => r.group === g)
              .map((r) => (
                <li key={r.name} className={`is-${r.status}`}>
                  <b>{r.status === 'pass' ? '✓' : r.status === 'warn' ? '!' : '✗'}</b> {r.name}
                  <em>{r.detail}</em>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
