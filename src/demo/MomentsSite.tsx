import { useRef, useState, type ReactNode } from 'react';
import { MOMENTS, Moment, type MomentDef } from '../lib';
import { useFitScale } from './useFitScale';
import { MomentsBoard } from './MomentsBoard';
import { STAGE_H, STAGE_W } from './Showcase';

const MODE_TAG: Record<MomentDef['mode'], string> = {
  toggle: '切换',
  cycle: '单次动画',
  loop: '加载动效',
  value: '数值',
};

function snippet(m: MomentDef) {
  const name = m.id.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
  const ident = name === 'switch' ? 'toggleSwitch' : name;
  if (m.mode === 'toggle') return `<Moment def={${ident}} autoplay={false} onToggle={(on) => save(on)} />`;
  if (m.mode === 'value') return `<Moment def={${ident}} autoplay={false} value={v} onValueChange={setV} />`;
  if (m.mode === 'cycle') return `<Moment def={${ident}} autoplay={false} />  // 点一下播放一轮`;
  return `<Moment def={${ident}} />  // 加载中…`;
}

function Tile({ m }: { m: MomentDef }) {
  const [copied, setCopied] = useState(false);
  const code = snippet(m);
  return (
    <article className="mg-item">
      <div className="mg-demo">
        <span className="mg-n">{m.n}</span>
        <Moment def={m} autoplay={m.mode === 'loop'} size={150} />
      </div>
      <div className="mg-info">
        <h3>
          {m.name} <span>{m.zh}</span>
          <em>{MODE_TAG[m.mode]}</em>
        </h3>
        <p>{m.desc}</p>
        <button
          className="mg-code"
          onClick={() =>
            navigator.clipboard?.writeText(code).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1200);
            })
          }
          title="复制代码"
        >
          <code>{code}</code>
          <span>{copied ? '已复制' : '复制'}</span>
        </button>
      </div>
    </article>
  );
}

export function MomentsSite({ setSwitch }: { setSwitch: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const scale = useFitScale(wrap);
  const [run, setRun] = useState(0);
  const [paused, setPaused] = useState(false);
  return (
    <div className="site">
      <nav className="bar">
        <div className="bar__brand">
          <span className="bar__logo" aria-hidden />
          <b>Lightloop UI</b>
          <span className="bar__tag">36 个日常微交互</span>
        </div>
        {setSwitch}
        <div className="bar__actions">
          <button className="btn" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
            {paused ? '继续' : '暂停'}
          </button>
          <button className="btn" onClick={() => setRun((r) => r + 1)}>
            重新播放
          </button>
          <a className="btn" href="?inspect&set=moments">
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
              <MomentsBoard key={run} paused={paused} />
            </div>
          </div>
          <p className="stage-note">按原片时间轴自动演示（12 秒循环）。点任意一格即可亲手操作那一格；“重新播放”恢复自动演示。</p>
        </div>

        <section className="gallery" id="moments">
          <header className="g-head">
            <h2>36 个微交互</h2>
            <p>
              单色、轻量的 SVG 微交互，每个都是 <code>Moment</code> 组件的一个定义。<code>autoplay</code> 时按原片节奏自动演示；关闭后由点击、键盘（回车 /
              空格）、拖动驱动，切换类支持受控 <code>on</code> / <code>onToggle</code>，数值类支持 <code>value</code> / <code>onValueChange</code>。
            </p>
            <pre className="g-install">
              <code>{`import { Moment, like, toggleSwitch, MOMENTS } from 'lightloop-ui';
import 'lightloop-ui/style.css';

<Moment def={like} autoplay={false} onToggle={(on) => console.log(on)} />`}</code>
            </pre>
          </header>
          <div className="mg-grid">
            {MOMENTS.map((m) => (
              <Tile key={m.id} m={m} />
            ))}
          </div>
        </section>
      </main>
      <footer className="site-foot">
        MIT License · 灵感来自 <a href="https://x.com/guanmo_ai/status/2128463722331177437">@guanmo_ai 的 “UI Moments” 微交互合集</a>，本项目为独立实现。
      </footer>
    </div>
  );
}
