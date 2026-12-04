import { useRef, useState, type ReactNode } from 'react';
import { BEAM_PALETTES, GlowBeam, type BeamPalette, type BeamType } from '../lib';
import { BeamBoard } from './BeamBoard';
import { SCENE_H, SCENE_W } from './BeamScene';
import { useFitScale } from './useFitScale';

const TYPES: [BeamType, string][] = [
  ['md', '卡片 md'],
  ['sm', '小按钮 sm'],
  ['line', '底边 line'],
  ['pulse-inner', '内呼吸'],
  ['pulse-outside', '外光晕'],
];
const PALETTES = Object.keys(BEAM_PALETTES) as BeamPalette[];
const PAL_ZH: Record<BeamPalette, string> = { colorful: '彩虹', mono: '黑白', ocean: '海洋', sunset: '日落', forest: '森林', candy: '糖果', ice: '冰川', gold: '金色' };

function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: [T, string][]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="bs-field">
      <span>{label}</span>
      <div className="seg bs-seg" role="radiogroup" aria-label={label}>
        {options.map(([v, l]) => (
          <button key={v} role="radio" aria-checked={v === value} onClick={() => onChange(v)}>
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

function Target({ type, light }: { type: BeamType; light: boolean }) {
  const base = {
    background: light ? '#ffffff' : '#1f1f1f',
    color: light ? '#222' : '#e8e8e8',
    boxShadow: light ? 'inset 0 0 0 1px rgba(0,0,0,0.08)' : 'inset 0 0 0 1px rgba(255,255,255,0.07)',
    fontFamily: 'Inter, sans-serif',
  };
  if (type === 'sm')
    return (
      <button aria-label="停止" style={{ ...base, width: 44, height: 44, borderRadius: 22, border: 0, display: 'grid', placeItems: 'center', cursor: 'pointer' }}>
        <span style={{ width: 14, height: 14, borderRadius: 3, background: light ? '#333' : '#d9d9d9' }} />
      </button>
    );
  if (type === 'line')
    return (
      <label style={{ ...base, width: 320, height: 44, borderRadius: 22, display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px', boxSizing: 'border-box' }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity={0.6}>
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 4.5 4.5" />
        </svg>
        <input placeholder="Search" aria-label="搜索" style={{ flex: 1, border: 0, outline: 0, background: 'transparent', color: 'inherit', font: '500 15px Inter, sans-serif' }} />
      </label>
    );
  return (
    <div style={{ ...base, width: 300, height: 140, borderRadius: 16, padding: '16px 18px', boxSizing: 'border-box', display: 'grid', alignContent: 'space-between' }}>
      <div style={{ fontSize: 13, opacity: 0.6 }}>Prompt</div>
      <div style={{ fontSize: 15 }}>{type === 'pulse-inner' ? 'Thinking…' : type === 'pulse-outside' ? 'Listening…' : 'Write a haiku about light'}</div>
      <div style={{ fontSize: 12, opacity: 0.45, textAlign: 'right' }}>⌘ ↵</div>
    </div>
  );
}

function Playground() {
  const [type, setType] = useState<BeamType>('md');
  const [pal, setPal] = useState<BeamPalette>('colorful');
  const [active, setActive] = useState(true);
  const [light, setLight] = useState(false);
  const [duration, setDuration] = useState(2);
  const [strength, setStrength] = useState(1);
  const [glow, setGlow] = useState(1);
  const [log, setLog] = useState('');
  const code = `<GlowBeam size="${type}"${pal !== 'colorful' ? ` colorVariant="${pal}"` : ''}${light ? ' theme="light"' : ''}${duration !== 2 ? ` duration={${duration}}` : ''}${strength !== 1 ? ` strength={${strength}}` : ''}${glow !== 1 ? ` glowSize={${glow}}` : ''}${!active ? ' active={false}' : ''}>\n  <Card />\n</GlowBeam>`;
  return (
    <section className="bs-play">
      <div className={`bs-stage ${light ? 'is-light' : ''}`}>
        <GlowBeam
          size={type}
          colorVariant={pal}
          theme={light ? 'light' : 'dark'}
          duration={duration}
          strength={strength}
          glowSize={glow}
          active={active}
          onActivate={() => setLog('onActivate()')}
          onDeactivate={() => setLog('onDeactivate()')}
        >
          <Target type={type} light={light} />
        </GlowBeam>
      </div>
      <div className="bs-controls">
        <Seg label="类型" value={type} options={TYPES} onChange={setType} />
        <Seg label="配色" value={pal} options={PALETTES.map((p) => [p, PAL_ZH[p]] as [BeamPalette, string])} onChange={setPal} />
        <div className="bs-row">
          <button className="btn" aria-pressed={active} onClick={() => setActive((a) => !a)}>
            {active ? '关闭光束' : '开启光束'}
          </button>
          <button className="btn" aria-pressed={light} onClick={() => setLight((l) => !l)}>
            {light ? '深色背景' : '浅色背景'}
          </button>
          {log && <code className="bs-log">{log}</code>}
        </div>
        <label className="bs-range">
          <span>速度（一圈 {duration.toFixed(1)} 秒）</span>
          <input type="range" min={0.6} max={5} step={0.1} value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
        </label>
        <label className="bs-range">
          <span>强度 {Math.round(strength * 100)}%</span>
          <input type="range" min={0} max={1} step={0.05} value={strength} onChange={(e) => setStrength(Number(e.target.value))} />
        </label>
        <label className="bs-range">
          <span>光晕大小 ×{glow.toFixed(1)}</span>
          <input type="range" min={0.5} max={2.5} step={0.1} value={glow} onChange={(e) => setGlow(Number(e.target.value))} />
        </label>
        <pre className="g-install">
          <code>{code}</code>
        </pre>
      </div>
    </section>
  );
}

export function BeamSite({ setSwitch }: { setSwitch: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const scale = useFitScale(wrap, SCENE_W, SCENE_H);
  const [paused, setPaused] = useState(false);
  return (
    <div className="site">
      <nav className="bar">
        <div className="bar__brand">
          <span className="bar__logo" aria-hidden />
          <b>Lightloop UI</b>
          <span className="bar__tag">边框光束</span>
        </div>
        {setSwitch}
        <div className="bar__actions">
          <button className="btn" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
            {paused ? '继续' : '暂停'}
          </button>
          <a className="btn" href="?inspect&set=beam">
            逐个检查
          </a>
          <a className="btn" href="https://github.com/Kuma1338/lightloop-ui" target="_blank" rel="noreferrer">
            GitHub
          </a>
        </div>
      </nav>
      <main>
        <section className="gallery" style={{ marginTop: 0 }}>
          <header className="g-head">
            <h2>GlowBeam 边框光束</h2>
            <p>
              包住任意卡片、按钮或输入框，一束彩色光沿着它的边框流动。五种类型：卡片 <code>md</code>、小按钮 <code>sm</code>、底边游走{' '}
              <code>line</code>、内呼吸 <code>pulse-inner</code>、外光晕 <code>pulse-outside</code>；八种配色；开关时平滑淡入淡出。圆角自动从子元素读取。
            </p>
          </header>
          <Playground />
        </section>
        <div className="stage-wrap" ref={wrap} style={{ marginTop: 28 }}>
          <div className="stage-frame" style={{ width: SCENE_W * scale, height: SCENE_H * scale }}>
            <div style={{ transform: `scale(${scale})`, transformOrigin: '0 0', width: SCENE_W, height: SCENE_H }}>
              <BeamBoard paused={paused} />
            </div>
          </div>
          <p className="stage-note">对照板：和参考组件完全相同的布局，用来逐帧比较五种类型和配色。</p>
        </div>
      </main>
      <footer className="site-foot">
        MIT License · 灵感来自 <a href="https://libraries.dev/beam">Libraries.dev 的 Border Beam</a>，本项目为独立实现。
      </footer>
    </div>
  );
}
