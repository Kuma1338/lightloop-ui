import { useEffect, useRef, useState } from 'react';
import { Showcase, STAGE_H, STAGE_W } from './Showcase';
import { Gallery } from './Gallery';
import { Inspect } from './inspect/Inspect';
import { MomentsBoard } from './MomentsBoard';
import { GlassBoard, OrbBoard } from './GlassBoard';
import { BeamBoard } from './BeamBoard';
import { MomentsSite } from './MomentsSite';
import { GlassSite } from './GlassSite';
import { BeamSite } from './BeamSite';
import { useFitScale } from './useFitScale';

const params = new URLSearchParams(location.search);
const CAPTURE = params.has('capture');
const INSPECT = params.has('inspect');
const SET_PARAM = params.get('set');
const SET = SET_PARAM === 'moments' || SET_PARAM === 'glass' || SET_PARAM === 'orb' || SET_PARAM === 'beam' ? SET_PARAM : 'halo';
const T0 = Number(params.get('t') ?? 0) || 0;

export function App() {
  if (CAPTURE) {
    if (SET === 'glass') return <div className="capture" style={{ width: 1280, height: 1080 }}><GlassBoard timeOffset={T0} /></div>;
    if (SET === 'beam') return <div className="capture" style={{ width: 1280, height: 1080 }}><BeamBoard timeOffset={T0} /></div>;
    if (SET === 'orb') return <div className="capture" style={{ width: 836, height: 718 }}><OrbBoard timeOffset={T0} /></div>;
    return <div className="capture">{SET === 'moments' ? <MomentsBoard timeOffset={T0} /> : <Showcase mode="film" timeOffset={T0} />}</div>;
  }
  if (INSPECT) return <Inspect setId={SET} />;
  return <Site />;
}

function SetSwitch() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // keep the current episode visible when the switch scrolls sideways (phones)
    const el = ref.current?.querySelector('[aria-checked="true"]') as HTMLElement | null;
    const box = ref.current;
    if (el && box) box.scrollLeft = el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2;
  }, []);
  return (
    <div className="seg set-switch" role="radiogroup" aria-label="合集" ref={ref}>
      <a role="radio" aria-checked={SET === 'halo'} href="./" className="seg-link">
        第一集 · 光之巡游
      </a>
      <a role="radio" aria-checked={SET === 'moments'} href="?set=moments" className="seg-link">
        第二集 · 36 微交互
      </a>
      <a role="radio" aria-checked={SET === 'glass' || SET === 'orb'} href="?set=glass" className="seg-link">
        第三集 · 液态玻璃
      </a>
      <a role="radio" aria-checked={SET === 'beam'} href="?set=beam" className="seg-link">
        第四集 · 边框光束
      </a>
    </div>
  );
}

function Site() {
  if (SET === 'moments') return <MomentsSite setSwitch={<SetSwitch />} />;
  if (SET === 'glass' || SET === 'orb') return <GlassSite setSwitch={<SetSwitch />} />;
  if (SET === 'beam') return <BeamSite setSwitch={<SetSwitch />} />;
  return <HaloSite />;
}

function HaloSite() {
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
        <SetSwitch />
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
