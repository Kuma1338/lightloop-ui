import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Showcase, STAGE_H, STAGE_W } from './Showcase';
import { Gallery } from './Gallery';
import { Inspect } from './inspect/Inspect';

const params = new URLSearchParams(location.search);
const CAPTURE = params.has('capture');
const INSPECT = params.has('inspect');
const T0 = Number(params.get('t') ?? 0) || 0;

/** Scales the fixed 1080×1350 artboard to fit its container. */
function useFitScale(ref: React.RefObject<HTMLDivElement | null>) {
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const w = el.clientWidth;
      const h = window.innerHeight - 96;
      setScale(Math.min(1, w / STAGE_W, Math.max(0.42, h / STAGE_H)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener('resize', fit);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, [ref]);
  return scale;
}

export function App() {
  if (CAPTURE) {
    return (
      <div className="capture">
        <Showcase mode="film" timeOffset={T0} />
      </div>
    );
  }
  if (INSPECT) return <Inspect />;
  return <Site />;
}

function Site() {
  const [mode, setMode] = useState<'film' | 'play'>('film');
  const [paused, setPaused] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const scale = useFitScale(wrap);
  const [hint, setHint] = useState(false);

  useEffect(() => {
    if (!hint) return;
    const id = setTimeout(() => setHint(false), 2600);
    return () => clearTimeout(id);
  }, [hint]);

  return (
    <div className="site">
      <nav className="bar">
        <div className="bar__brand">
          <span className="bar__logo" aria-hidden />
          <b>Lightloop UI</b>
          <span className="bar__tag">九个发光控件 · 一束循环的光</span>
        </div>
        <div className="bar__actions">
          <div className="seg" role="radiogroup" aria-label="模式">
            <button role="radio" aria-checked={mode === 'film'} onClick={() => setMode('film')}>
              影片模式
            </button>
            <button role="radio" aria-checked={mode === 'play'} onClick={() => setMode('play')}>
              交互模式
            </button>
          </div>
          {mode === 'film' && (
            <button className="btn" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
              {paused ? '继续' : '暂停'}
            </button>
          )}
          <a className="btn" href="?inspect">
            逐个检查
          </a>
          <a className="btn" href="https://github.com/Kuma1338/lightloop-ui" target="_blank" rel="noreferrer">
            GitHub
          </a>
        </div>
      </nav>

      <main>
        <div className="stage-wrap" ref={wrap}>
          <div className="stage-frame" style={{ width: STAGE_W * scale, height: STAGE_H * scale }}>
            <div style={{ transform: `scale(${scale})`, transformOrigin: '0 0', width: STAGE_W, height: STAGE_H }}>
              <Showcase
                mode={mode}
                paused={mode === 'film' && paused}
                onInteract={() => {
                  setMode('play');
                  setHint(true);
                }}
              />
            </div>
          </div>
          <p className="stage-note" role="status">
            {hint
              ? '已切换到交互模式：所有控件都可以直接操作，光会继续循环。'
              : mode === 'film'
                ? '影片模式：按参考动画的时间轴自动演示（6 秒循环）。点任意控件即可上手操作。'
                : '交互模式：拨开关、打字、拖滑块、点星星、切分段、点卡片收藏、点计时器开始/暂停。'}
          </p>
        </div>

        <Gallery />
      </main>

      <footer className="site-foot">
        MIT License · 灵感来自 <a href="https://x.com/guanmo_ai/status/2128362845935157712">@guanmo_ai 的 “UI Moments” 动效短片</a>
        ，本项目为独立实现。
      </footer>
    </div>
  );
}
