import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AtomOrbit, CommandBar, FocalDial, GlassButton, GlassDock, LensText, OrbNav, PlasmaOrb } from '../lib';
import { GLASS_H, GLASS_W, GlassBoard, ORB_H, ORB_W, OrbBoard } from './GlassBoard';
import { useFitScale } from './useFitScale';

function Item({ name, zh, desc, code, dark, children }: { name: string; zh: string; desc: string; code: string; dark?: boolean; children: ReactNode }) {
  const [copied, setCopied] = useState(false);
  return (
    <article className="g-item">
      <div className={`g-demo gl-demo ${dark ? 'is-dark' : 'is-light'}`}>{children}</div>
      <div className="g-info">
        <h3>
          {name} <span className="gl-zh">{zh}</span>
        </h3>
        <p>{desc}</p>
        <button
          className="mg-code"
          onClick={() =>
            navigator.clipboard?.writeText(code).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1200);
            })
          }
        >
          <code>{code}</code>
          <span>{copied ? '已复制' : '复制'}</span>
        </button>
      </div>
    </article>
  );
}

/** Scales a fixed-width demo down (never up) to the card width; keeps layout height in sync. */
function Fit({ w, children }: { w: number; children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ s: 1, h: 0 });
  useEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const measure = () => {
      const s = Math.min(1, o.clientWidth / w);
      setFit({ s, h: i.offsetHeight * s });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, [w]);
  return (
    <div ref={outer} className="gl-fit" style={{ height: fit.h || undefined }}>
      <div ref={inner} style={{ transform: `scale(${fit.s})`, transformOrigin: 'top left', width: w, marginLeft: `calc((100% - ${w * fit.s}px) / 2)` }}>
        {children}
      </div>
    </div>
  );
}

function DockDemo() {
  const [v, setV] = useState(0);
  const names = ['Explore', 'Layers', 'Tune', 'Magic'];
  return (
    <div className="gl-col">
      <Fit w={440}>
        <GlassDock value={v} onValueChange={setV} />
      </Fit>
      <small>当前：{names[v]}（点图标或用 ← → 键）</small>
    </div>
  );
}

function ButtonDemo() {
  const [log, setLog] = useState('点击按钮开始');
  return (
    <div className="gl-col">
      <Fit w={340}>
        <GlassButton onAction={() => setLog('同步中…')} onComplete={() => setLog('完成！再点一次重置')} />
      </Fit>
      <small>{log}</small>
    </div>
  );
}

function DialDemo() {
  const [mm, setMm] = useState(50);
  return (
    <Fit w={440}>
      <FocalDial value={mm} onValueChange={setMm} min={12} max={120} />
    </Fit>
  );
}

export function GlassSite({ setSwitch }: { setSwitch: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const scale = useFitScale(wrap, GLASS_W, GLASS_H);
  const wrap2 = useRef<HTMLDivElement>(null);
  const scale2 = useFitScale(wrap2, ORB_W, ORB_H);
  const [paused, setPaused] = useState(false);
  return (
    <div className="site">
      <nav className="bar">
        <div className="bar__brand">
          <span className="bar__logo" aria-hidden />
          <b>Lightloop UI</b>
          <span className="bar__tag">液态玻璃 · 7 个组件</span>
        </div>
        {setSwitch}
        <div className="bar__actions">
          <button className="btn" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
            {paused ? '继续' : '暂停'}
          </button>
          <a className="btn" href="?inspect&set=glass">
            逐个检查
          </a>
          <a className="btn" href="https://github.com/Kuma1338/lightloop-ui" target="_blank" rel="noreferrer">
            GitHub
          </a>
        </div>
      </nav>
      <main>
        <div className="stage-wrap" ref={wrap}>
          <div className="stage-frame" style={{ width: GLASS_W * scale, height: GLASS_H * scale }}>
            <div style={{ transform: `scale(${scale})`, transformOrigin: '0 0', width: GLASS_W, height: GLASS_H }}>
              <GlassBoard paused={paused} />
            </div>
          </div>
          <p className="stage-note">按原片节奏自动演示（5 秒循环）：玻璃 Dock、命令栏、焦距刻度、透镜文字、Deploy 按钮、原子轨道。下方每个组件都可以单独上手操作。</p>
        </div>
        <div className="stage-wrap" ref={wrap2} style={{ marginTop: 28 }}>
          <div className="stage-frame" style={{ width: ORB_W * scale2, height: ORB_H * scale2 }}>
            <div style={{ transform: `scale(${scale2})`, transformOrigin: '0 0', width: ORB_W, height: ORB_H }}>
              <OrbBoard paused={paused} />
            </div>
          </div>
          <p className="stage-note">等离子玻璃球导航栏：球体内的光丝实时流动（WebGL 着色器）。</p>
        </div>

        <section className="gallery" id="glass">
          <header className="g-head">
            <h2>液态玻璃组件</h2>
            <p>
              折射、色散、高光都在 WebGL 着色器里实时计算（不支持 WebGL 时自动降级为磨砂效果）。所有动画都跟随舞台时钟，可暂停、可逐帧截图。
            </p>
            <pre className="g-install">
              <code>{`import { GlassDock, GlassButton, LensText, OrbNav } from 'lightloop-ui';
import 'lightloop-ui/style.css';`}</code>
            </pre>
          </header>
          <div className="g-grid">
            <Item name="GlassDock" zh="玻璃 Dock" desc="一滴玻璃在图标之间滑动：前沿先走、后沿跟上，滑动中边缘色散更强。role=tablist，← → 键切换。" code={`<GlassDock value={tab} onValueChange={setTab} />`}>
              <DockDemo />
            </Item>
            <Item name="GlassButton" zh="Deploy 按钮" desc="点击后按钮展开，玻璃随进度灌满，结束收成 ✓ Complete 并扩散一圈光环。可传入 progress 受控。" code={`<GlassButton label="Deploy" progress={pct} onComplete={done} />`}>
              <ButtonDemo />
            </Item>
            <Item name="LensText" zh="透镜文字" desc="一颗玻璃球透镜在大字上漂浮，倒像、放大、色散。拖动透镜可以自己移动它。" code={`<LensText text="Optics" />`}>
              <Fit w={640}>
                <LensText />
              </Fit>
            </Item>
            <Item dark name="CommandBar" zh="命令栏" desc="建议命令上下滚动轮换，一束光沿边框巡游。可以直接输入，回车触发 onRun。" code={`<CommandBar onRun={(cmd) => run(cmd)} />`}>
              <Fit w={436}>
                <CommandBar onRun={(c) => alert(`运行：${c}`)} />
              </Fit>
            </Item>
            <Item dark name="FocalDial" zh="焦距刻度" desc="左右拖动刻度尺（或方向键，Shift 加速）改变焦距，中心附近刻度变亮变长。role=slider。" code={`<FocalDial value={mm} onValueChange={setMm} min={12} max={120} />`}>
              <DialDemo />
            </Item>
            <Item dark name="AtomOrbit" zh="原子轨道" desc="发光原子核与三条带刻度的轨道，电子拖着彗尾绕行，整体缓慢翻转。" code={`<AtomOrbit size={240} />`}>
              <AtomOrbit size={200} />
            </Item>
            <Item dark name="OrbNav / PlasmaOrb" zh="等离子球导航" desc="深色导航栏，左侧是内部光丝流动的玻璃球。PlasmaOrb 也可以单独使用。" code={`<OrbNav items={[{ id: 'home', label: 'Home', icon: 'home' }]} />`}>
              <div className="gl-col">
                <Fit w={480}>
                  <OrbNav items={[{ id: 'home', label: 'Home', icon: 'home' }, { id: 'measure', label: 'Measure', icon: 'measure' }]} defaultValue="home" />
                </Fit>
                <PlasmaOrb size={90} energy={0.9} />
              </div>
            </Item>
          </div>
        </section>
      </main>
      <footer className="site-foot">
        MIT License · 灵感来自 <a href="https://x.com/VaneAILab/status/2128352946853429381">@VaneAILab 的液态玻璃小交互</a> 与{' '}
        <a href="https://x.com/MONABLIZUIUX/status/2128401988773728405">@MONABLIZUIUX 的玻璃球导航</a>，本项目为独立实现。
      </footer>
    </div>
  );
}
