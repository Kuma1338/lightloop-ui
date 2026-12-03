import { useState, type ReactNode } from 'react';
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
} from '../lib';

function Item({ name, desc, code, children }: { name: string; desc: string; code: string; children: ReactNode }) {
  const [copied, setCopied] = useState(false);
  return (
    <article className="g-item">
      <div className="g-demo">{children}</div>
      <div className="g-info">
        <h3>{name}</h3>
        <p>{desc}</p>
        <div className="g-code">
          <pre>
            <code>{code}</code>
          </pre>
          <button
            className="g-copy"
            onClick={() => {
              navigator.clipboard?.writeText(code).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 1400);
              });
            }}
          >
            {copied ? '已复制' : '复制'}
          </button>
        </div>
      </div>
    </article>
  );
}

function SearchDemo() {
  const [q, setQ] = useState('');
  const words = ['nebula', 'neon', 'night', 'nova', 'aurora', 'orbit', 'prism', 'pulse'];
  const hits = q ? words.filter((w) => w.startsWith(q.toLowerCase())).length * 16 : null;
  return <GlowSearch value={q} onValueChange={setQ} results={hits} placeholder="Search" />;
}

function UploadDemo() {
  const [p, setP] = useState(0.62);
  return (
    <div className="g-col">
      <GlowUpload fileName="nebula-cut.mov" progress={p} />
      <input
        className="g-range"
        type="range"
        min={0}
        max={100}
        value={Math.round(p * 100)}
        onChange={(e) => setP(Number(e.target.value) / 100)}
        aria-label="上传进度"
      />
    </div>
  );
}

const MINI_ROUTE = ['a', 'b', 'c'];

export function Gallery() {
  return (
    <section className="gallery" id="components">
      <header className="g-head">
        <h2>组件</h2>
        <p>
          每个控件都是独立、可访问（键盘 / 读屏）的 React 组件，既能单独使用，也能放进 <code>LightStage</code>{' '}
          让光在它们之间巡游。支持受控与非受控两种用法。
        </p>
        <pre className="g-install">
          <code>{`npm i github:Kuma1338/lightloop-ui
import { GlowSwitch, LightStage } from 'lightloop-ui';
import 'lightloop-ui/style.css';`}</code>
        </pre>
      </header>

      <div className="g-grid">
        <Item name="GlowSwitch 开关" desc="role=switch，空格/回车切换；开启时边框流光更亮。" code={`<GlowSwitch label="Airplane mode" defaultChecked />`}>
          <GlowSwitch label="Airplane mode" defaultChecked />
        </Item>
        <Item name="GlowSearch 搜索框" desc="真实 input，逐字淡入、发光光标，results 不为空时显示结果胶囊。" code={`<GlowSearch value={q} onValueChange={setQ} results={count} />`}>
          <SearchDemo />
        </Item>
        <Item name="GlowUpload 上传条" desc="进度 0~1，满格自动切换为 Done 与对勾，渐变进度条。" code={`<GlowUpload fileName="nebula-cut.mov" progress={0.62} />`}>
          <UploadDemo />
        </Item>
        <Item name="GlowSlider 滑块" desc="可拖动，方向键 / PageUp / Home / End 调节，role=slider。" code={`<GlowSlider label="VOLUME" defaultValue={62} />`}>
          <GlowSlider defaultValue={62} />
        </Item>
        <Item name="HoloPass 全息卡" desc="悬停跟随指针倾斜、待机漂浮，点击收藏（aria-pressed）。" code={`<HoloPass title="Prism" brand="LIGHTLOOP" serial="NO. 001" />`}>
          <HoloPass />
        </Item>
        <Item name="GlowStepper 步进器" desc="数字里程表式滚动切换，支持 min / max / step / unit。" code={`<GlowStepper defaultValue={23} step={1.5} min={16} max={30} unit="°C" />`}>
          <GlowStepper defaultValue={23} step={1.5} min={16} max={30} />
        </Item>
        <Item name="GlowRating 评分" desc="彩色五角星逐颗弹出，满分显示感谢语；方向键可调。" code={`<GlowRating defaultValue={4} />`}>
          <GlowRating defaultValue={4} />
        </Item>
        <Item name="GlowSegment 分段控件" desc="发光滑块在选项间滑动，role=radiogroup，方向键切换。" code={`<GlowSegment options={['Day', 'Week', 'Month']} defaultValue="Day" />`}>
          <GlowSegment />
        </Item>
        <Item name="FocusTimer 专注计时" desc="点击开始/暂停，倒计时圆环随剩余时间收缩，结束弹出对勾。" code={`<FocusTimer duration={25 * 60} onComplete={notify} />`}>
          <FocusTimer duration={10} />
        </Item>
      </div>

      <div className="g-stage">
        <div className="g-info">
          <h3>LightStage 光路舞台</h3>
          <p>
            用 <code>LightAnchor</code> 标记路线上的控件，指定光从哪条边进入、从哪条边离开。光沿控件轮廓走完一段后，再沿曲线飞向下一个控件；
            控件位置变化（响应式布局、缩放）时路线会自动重算。
          </p>
          <pre className="g-code">
            <code>{`<LightStage route={['a', 'b', 'c']} legDuration={1.2} comets={1}>
  <LightAnchor id="a" enter={{ side: 'left' }} exit={{ side: 'right' }}>
    <GlowSwitch />
  </LightAnchor>
  <LightAnchor id="b" enter={{ side: 'left' }} exit={{ side: 'bottom' }}>
    <GlowRating />
  </LightAnchor>
  <LightAnchor id="c" enter={{ side: 'top' }} exit={{ side: 'left' }}>
    <GlowSegment />
  </LightAnchor>
</LightStage>`}</code>
          </pre>
        </div>
        <LightStage route={MINI_ROUTE} legDuration={1.2} comets={1} className="g-mini">
          <LightAnchor id="a" enter={{ side: 'left' }} exit={{ side: 'right' }}>
            <GlowSwitch defaultChecked />
          </LightAnchor>
          <LightAnchor id="b" enter={{ side: 'left' }} exit={{ side: 'bottom' }}>
            <GlowRating defaultValue={3} thanksLabel={null} />
          </LightAnchor>
          <LightAnchor id="c" enter={{ side: 'top' }} exit={{ side: 'left' }}>
            <GlowSegment label={null} />
          </LightAnchor>
        </LightStage>
      </div>
    </section>
  );
}
