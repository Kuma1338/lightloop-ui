#!/usr/bin/env node
/**
 * Compare rendered frames with reference frames from the original clip.
 *
 *   node tools/compare.mjs --ref <dir of 60fps frames 0001.jpg…> --ours .compare/ours --out .compare/report
 *
 * For every `<t>.png` in --ours it picks reference frame round(t*60)+1,
 * writes a side-by-side + heat-map image, and prints per-cell error
 * (mean absolute luminance difference after a light blur, 0–255).
 * The reference clip itself is not part of this repository.
 */
import sharp from 'sharp';
import { readdir, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? def : args[i + 1];
};
const refDir = opt('ref', 'reference/frames');
const oursDir = opt('ours', '.compare/ours');
const outDir = opt('out', '.compare/report');
const fps = Number(opt('fps', '60'));
const layout = opt('layout', 'halo');
await mkdir(outDir, { recursive: true });

const W = 1080;
const H = 1350;
const CELLS = [];
const cols = [32.5, 370.5, 708.5, 1046.5];
const rows = [162.5, 534.5, 906.5, 1278.5];
const names = ['switch', 'search', 'upload', 'slider', 'pass', 'stepper', 'rating', 'segment', 'timer'];
if (layout === 'moments') {
  // 6 × 6 grid of 158 × 183 tiles
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 6; c++)
      CELLS.push({ name: String(r * 6 + c + 1).padStart(2, '0'), x: 31 + c * 172, y: 117 + r * 198, w: 158, h: 183 });
  CELLS.push({ name: 'header', x: 0, y: 0, w: W, h: 112 });
  CELLS.push({ name: 'footer', x: 0, y: 1295, w: W, h: 55 });
} else {
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++)
      CELLS.push({ name: names[r * 3 + c], x: Math.round(cols[c]), y: Math.round(rows[r]), w: 338, h: 372 });
  CELLS.push({ name: 'header', x: 0, y: 0, w: W, h: 162 });
  CELLS.push({ name: 'footer', x: 0, y: 1279, w: W, h: 71 });
}

async function gray(file) {
  const { data } = await sharp(file).resize(W, H).blur(1.2).greyscale().raw().toBuffer({ resolveWithObject: true });
  return data;
}

const files = (await readdir(oursDir)).filter((f) => f.endsWith('.png')).sort((a, b) => parseFloat(a) - parseFloat(b));
const summary = [];
for (const f of files) {
  const t = parseFloat(f);
  const idx = Math.round(t * fps) + 1;
  const ref = path.join(refDir, `${String(idx).padStart(4, '0')}.jpg`);
  const ours = path.join(oursDir, f);
  const [a, b] = await Promise.all([gray(ref), gray(ours)]);
  const heat = Buffer.alloc(W * H * 3);
  for (let i = 0; i < W * H; i++) {
    const d = Math.min(255, Math.abs(a[i] - b[i]) * 3);
    heat[i * 3] = d;
    heat[i * 3 + 1] = d * 0.35;
    heat[i * 3 + 2] = 255 - d > 0 ? Math.max(0, 40 - d) : 0;
  }
  const row = { t };
  let total = 0;
  for (const c of CELLS) {
    let s = 0;
    for (let y = c.y; y < c.y + c.h; y++)
      for (let x = c.x; x < c.x + c.w; x++) {
        const i = y * W + x;
        s += Math.abs(a[i] - b[i]);
      }
    row[c.name] = +(s / (c.w * c.h)).toFixed(2);
    total += row[c.name];
  }
  row.mean = +(total / CELLS.length).toFixed(2);
  summary.push(row);

  const half = (img) => sharp(img).resize(W / 2, H / 2).toBuffer();
  const heatPng = await sharp(heat, { raw: { width: W, height: H, channels: 3 } }).png().toBuffer();
  const [ra, rb, rh] = await Promise.all([half(ref), half(ours), half(heatPng)]);
  await sharp({ create: { width: (W / 2) * 3, height: H / 2, channels: 3, background: '#000' } })
    .composite([
      { input: ra, left: 0, top: 0 },
      { input: rb, left: W / 2, top: 0 },
      { input: rh, left: W, top: 0 },
    ])
    .jpeg({ quality: 88 })
    .toFile(path.join(outDir, `${t.toFixed(3)}.jpg`));
}

const keys = ['t', 'mean', ...CELLS.map((c) => c.name)];
console.log(keys.join('\t'));
for (const r of summary) console.log(keys.map((k) => r[k]).join('\t'));
const avg = (k) => (summary.reduce((s, r) => s + r[k], 0) / summary.length).toFixed(2);
console.log(['avg', ...keys.slice(1).map(avg)].join('\t'));
await writeFile(path.join(outDir, 'summary.json'), JSON.stringify(summary, null, 2));
