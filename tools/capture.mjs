#!/usr/bin/env node
/**
 * Render the 1080×1350 showcase at exact moments of its timeline.
 *
 *   node tools/capture.mjs --url http://localhost:5173 --out .compare/ours 0 0.5 1.25
 *
 * A fake clock (Playwright `page.clock`) makes frames deterministic: the page
 * is loaded one second *before* the target time and then stepped forward, so
 * every tween has the same history it would have in a real playback.
 */
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  if (i === -1) return def;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const url = opt('url', 'http://localhost:5173');
const out = opt('out', '.compare/ours');
const lead = Number(opt('lead', '1'));
const set = opt('set', '');
const [VW, VH] = opt('size', '1080x1350').split('x').map(Number);
const seqFrom = opt('from', null);
const seqTo = opt('to', null);
const seqStep = Number(opt('step', '0.1'));
const times = args.map(Number).filter((n) => Number.isFinite(n));
if (!times.length && seqFrom === null) {
  console.error('usage: capture.mjs [--url U] [--out DIR] t1 t2 …  |  --from A --to B [--step S]');
  process.exit(1);
}

await mkdir(out, { recursive: true });
const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
const context = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 });

async function openAt(start) {
  const page = await context.newPage();
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto(`${url}/?capture=1${set ? `&set=${set}` : ''}&t=${start}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.clock.runFor(16);
  return page;
}

if (seqFrom !== null) {
  // One continuous playback, screenshot every `step` seconds.
  const a = Number(seqFrom);
  const b = Number(seqTo ?? a);
  const page = await openAt(Math.max(0, a - lead));
  for (let t = a; t <= b + 1e-9; t += seqStep) {
    const now = await page.evaluate(() => window.__lightloop.time());
    const ms = Math.round((t - now) * 1000);
    if (ms > 0) await page.clock.runFor(ms);
    await page.waitForTimeout(60);
    const file = path.join(out, `${t.toFixed(3)}.png`);
    await page.screenshot({ path: file, clip: { x: 0, y: 0, width: VW, height: VH } });
  }
  console.log(`captured ${a}→${b} every ${seqStep}s → ${out}`);
  await browser.close();
  process.exit(0);
}

for (const t of times) {
  const page = await context.newPage();
  // Frozen fake clock: nothing animates until we step it.
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  const start = Math.max(0, t - lead);
  await page.goto(`${url}/?capture=1${set ? `&set=${set}` : ''}&t=${start}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  // let the stage take its first timestamp
  await page.clock.runFor(16);
  const now = await page.evaluate(() => window.__lightloop.time());
  const ms = Math.round((t - now) * 1000);
  if (ms > 0) await page.clock.runFor(ms);
  // give the compositor a real frame to present the final state
  await page.waitForTimeout(120);
  const file = path.join(out, `${t.toFixed(3)}.png`);
  await page.screenshot({ path: file, clip: { x: 0, y: 0, width: VW, height: VH } });
  const at = await page.evaluate(() => window.__lightloop.time());
  console.log(`t=${t.toFixed(3)} (stage ${at.toFixed(3)}) → ${file}`);
  await page.close();
}
await browser.close();
