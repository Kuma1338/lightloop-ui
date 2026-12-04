import { expect, test, type Page } from '@playwright/test';

/** Counts lit pixels on the light canvas. */
async function litPixels(page: Page) {
  return page.evaluate(() => {
    const c = document.querySelector('.sc canvas') as HTMLCanvasElement;
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    let n = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++;
    return n;
  });
}

test('showcase loads cleanly and the light is moving', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Lightloop' })).toBeVisible();
  await expect(page.locator('.sc').getByRole('switch', { name: 'Airplane mode' })).toBeVisible();
  await page.waitForTimeout(600);
  expect(await litPixels(page)).toBeGreaterThan(200);
  const t1 = await page.evaluate(() => (window as any).__lightloop.time());
  await page.waitForTimeout(300);
  const t2 = await page.evaluate(() => (window as any).__lightloop.time());
  expect(t2).toBeGreaterThan(t1);
  expect(errors).toEqual([]);
});

test('no horizontal overflow', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(300);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('touching a control hands the board to the user', async ({ page }) => {
  await page.goto('/');
  const film = page.getByRole('radio', { name: '影片模式' });
  await expect(film).toHaveAttribute('aria-checked', 'true');
  const sw = page.locator('.sc').getByRole('switch', { name: 'Airplane mode' });
  await sw.click();
  await expect(page.getByRole('radio', { name: '交互模式' })).toHaveAttribute('aria-checked', 'true');
  const before = await sw.getAttribute('aria-checked');
  await sw.click();
  await expect(sw).not.toHaveAttribute('aria-checked', before!);
});

test('every control is usable in play mode', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('radio', { name: '交互模式' }).click();
  const sc = page.locator('.sc');

  const search = sc.getByRole('searchbox');
  await search.fill('');
  await search.pressSequentially('orbit');
  await expect(search).toHaveValue('orbit');

  const slider = sc.getByRole('slider', { name: 'VOLUME' });
  await slider.focus();
  await page.keyboard.press('End');
  await expect(slider).toHaveAttribute('aria-valuenow', '100');
  await expect(sc.locator('.ll-slider__value')).toHaveText('100');

  await sc.getByRole('radio', { name: '5 of 5' }).click();
  await expect(sc.getByText('THANKS FOR RATING')).toBeVisible();

  await sc.getByRole('radio', { name: 'Week' }).click();
  await expect(sc.getByRole('radio', { name: 'Week' })).toHaveAttribute('aria-checked', 'true');

  const card = sc.getByRole('button', { name: /Prism/ });
  const pressed = await card.getAttribute('aria-pressed');
  await card.click({ force: true }); // the pass floats, so it is never 'stable'
  await expect(card).not.toHaveAttribute('aria-pressed', pressed!);

  await sc.getByRole('button', { name: 'Start timer' }).click();
  await expect(sc.getByRole('button', { name: 'Pause timer' })).toBeVisible();
});

test('film mode reproduces the timeline deterministically', async ({ page }) => {
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto('/?capture=1&t=0.6');
  await page.clock.runFor(16);
  const now = await page.evaluate(() => (window as any).__lightloop.time());
  await page.clock.runFor(Math.round((1.88 - now) * 1000));
  const sc = page.locator('.sc');
  await expect(sc.getByRole('searchbox')).toHaveValue('nebula');
  await expect(sc.getByRole('status').first()).toHaveText('128 RESULTS');
  await expect(sc.getByRole('radio', { name: 'Month' })).toHaveAttribute('aria-checked', 'true');
  await expect(sc.getByRole('slider')).toHaveAttribute('aria-valuenow', /^(8|9)\d/);
  await expect(sc.getByRole('button', { name: /Prism/ })).toHaveAttribute('aria-pressed', 'false');
});

test('inspector: every component passes its self-test and layout checks', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'one run is enough');
  test.setTimeout(90_000);
  await page.goto('/?inspect');
  await expect(page.getByRole('tab')).toHaveCount(9);
  const tabs = page.locator('.ins-tabs [role=tab]');
  for (let i = 0; i < 9; i++) {
    await tabs.nth(i).click();
    const card = page.locator('.ins-card').filter({ hasText: '单独操作' });
    await card.getByRole('button', { name: '运行自动测试' }).click();
    await expect(card.getByRole('button', { name: '运行自动测试' })).toBeEnabled({ timeout: 20_000 });
    const failed = await card.locator('.ins-results li.is-fail').allInnerTexts();
    expect(failed, `${await tabs.nth(i).innerText()} self-test`).toEqual([]);
  }
  const layout = page.locator('.ins-card').filter({ hasText: '整板布局检查' });
  await layout.getByRole('button', { name: '重新检查' }).click();
  await expect(layout.locator('.ins-results li').first()).toBeVisible();
  expect(await layout.locator('.ins-results li.is-fail').allInnerTexts()).toEqual([]);
});

test('moments page: board animates, tiles take over on tap, no overflow', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?set=moments');
  await expect(page.locator('.mb .lm-card')).toHaveCount(36);
  await expect(page.locator('#moments .mg-item')).toHaveCount(36);
  const sw = page.locator('.mb [data-moment="switch"]');
  const a = await sw.getAttribute('data-state');
  await page.waitForTimeout(800);
  // autoplay keeps toggling
  const states = new Set([a]);
  for (let i = 0; i < 6; i++) {
    states.add(await sw.getAttribute('data-state'));
    await page.waitForTimeout(150);
  }
  expect(states.size).toBe(2);
  // tapping hands the tile to the user
  await sw.click();
  const mine = await sw.getAttribute('data-state');
  await page.waitForTimeout(900);
  expect(await sw.getAttribute('data-state')).toBe(mine);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('moments film mode is deterministic against the clock', async ({ page }) => {
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto('/?capture=1&set=moments&t=0');
  await page.clock.runFor(16);
  const now = await page.evaluate(() => (window as any).__lightloop.time());
  await page.clock.runFor(Math.round((0.6 - now) * 1000));
  // reference: at 0.6 s the switch is off, the like is un-liked, the bookmark is empty
  await expect(page.locator('.mb [data-moment="switch"]')).toHaveAttribute('data-state', 'off');
  await expect(page.locator('.mb [data-moment="like"]')).toHaveAttribute('data-state', 'off');
  await expect(page.locator('.mb [data-moment="bookmark"]')).toHaveAttribute('data-state', 'off');
  await expect(page.locator('.mb [data-moment="dark-mode"]')).toHaveAttribute('data-state', 'on');
});

test('moments inspector: all 36 self-tests and layout checks pass', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'one run is enough');
  test.setTimeout(240_000);
  await page.goto('/?inspect&set=moments');
  const tabs = page.locator('.ins-tabs [role=tab]');
  await expect(tabs).toHaveCount(36);
  for (let i = 0; i < 36; i++) {
    await tabs.nth(i).click();
    const card = page.locator('.ins-card').filter({ hasText: '单独操作' });
    await card.getByRole('button', { name: '运行自动测试' }).click();
    await expect(card.getByRole('button', { name: '运行自动测试' })).toBeEnabled({ timeout: 20_000 });
    expect(await card.locator('.ins-results li.is-fail').allInnerTexts(), await tabs.nth(i).innerText()).toEqual([]);
  }
  const layout = page.locator('.ins-card').filter({ hasText: '整板布局检查' });
  await layout.getByRole('button', { name: '重新检查' }).click();
  await expect(layout.locator('.ins-results li').first()).toBeVisible();
  expect(await layout.locator('.ins-results li.is-fail').allInnerTexts()).toEqual([]);
});

test('glass page renders all components with WebGL and no overflow', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/?set=glass');
  await expect(page.locator('.gb [data-tile]')).toHaveCount(6);
  await expect(page.locator('#glass .g-item')).toHaveCount(7);
  await page.waitForTimeout(800);
  // the WebGL dock canvas has drawn something
  const drawn = await page.evaluate(() => {
    const c = document.querySelector('.gb [data-tile="dock"] canvas') as HTMLCanvasElement;
    const d = document.createElement('canvas');
    d.width = 40;
    d.height = 20;
    const x = d.getContext('2d')!;
    x.drawImage(c, 0, 0, 40, 20);
    return x.getImageData(0, 0, 40, 20).data.some((v) => v > 0);
  });
  expect(drawn).toBe(true);
  // gallery dock is interactive
  const tab = page.locator('#glass .lg-dock [role=tab]').nth(3);
  await tab.click();
  await expect(tab).toHaveAttribute('aria-selected', 'true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

for (const set of ['glass', 'orb'] as const) {
  test(`${set} inspector: self-tests and layout checks pass`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'one run is enough');
    test.setTimeout(120_000);
    await page.goto(`/?inspect&set=${set}`);
    const tabs = page.locator('.ins-tabs [role=tab]');
    const n = await tabs.count();
    expect(n).toBe(set === 'glass' ? 6 : 1);
    for (let i = 0; i < n; i++) {
      await tabs.nth(i).click();
      const card = page.locator('.ins-card').filter({ hasText: '单独操作' });
      await card.getByRole('button', { name: '运行自动测试' }).click();
      await expect(card.getByRole('button', { name: '运行自动测试' })).toBeEnabled({ timeout: 30_000 });
      expect(await card.locator('.ins-results li.is-fail').allInnerTexts(), await tabs.nth(i).innerText()).toEqual([]);
    }
    const layout = page.locator('.ins-card').filter({ hasText: '整板布局检查' });
    await layout.getByRole('button', { name: '重新检查' }).click();
    await expect(layout.locator('.ins-results li').first()).toBeVisible();
    expect(await layout.locator('.ins-results li.is-fail').allInnerTexts()).toEqual([]);
  });
}

test('beam page: playground works and no overflow', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/?set=beam');
  await expect(page.locator('.bb .bm')).toHaveCount(6);
  const stage = page.locator('.bs-stage .bm');
  await expect(stage).toHaveAttribute('data-beam', 'md');
  await page.getByRole('radio', { name: '底边 line' }).click();
  await expect(stage).toHaveAttribute('data-beam', 'line');
  await page.getByRole('button', { name: '关闭光束' }).click();
  await expect(page.locator('.bs-log')).toHaveText('onDeactivate()', { timeout: 3000 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('beam inspector: self-tests and layout checks pass', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'one run is enough');
  test.setTimeout(120_000);
  await page.goto('/?inspect&set=beam');
  const tabs = page.locator('.ins-tabs [role=tab]');
  await expect(tabs).toHaveCount(6);
  for (let i = 0; i < 6; i++) {
    await tabs.nth(i).click();
    const card = page.locator('.ins-card').filter({ hasText: '单独操作' });
    await card.getByRole('button', { name: '运行自动测试' }).click();
    await expect(card.getByRole('button', { name: '运行自动测试' })).toBeEnabled({ timeout: 30_000 });
    expect(await card.locator('.ins-results li.is-fail').allInnerTexts(), await tabs.nth(i).innerText()).toEqual([]);
  }
  const layout = page.locator('.ins-card').filter({ hasText: '整板布局检查' });
  await layout.getByRole('button', { name: '重新检查' }).click();
  await expect(layout.locator('.ins-results li').first()).toBeVisible();
  expect(await layout.locator('.ins-results li.is-fail').allInnerTexts()).toEqual([]);
});
