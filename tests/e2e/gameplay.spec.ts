import { expect, test, type Page } from '@playwright/test';

interface SimState {
  status: string;
  level: number;
  x: number;
  y: number;
  enemies: number;
  kills: number;
}

const state = (page: Page) => page.evaluate(() => (window as unknown as { __TKS__: { state(): SimState | null } }).__TKS__.state());

async function startRun(page: Page) {
  await page.goto('/?debug&seed=1');
  await page.getByTestId('begin').click();
  await page.getByTestId('char-guan-yu').click();
  await page.getByTestId('start').click();
  await expect.poll(async () => (await state(page))?.status).toBe('running');
}

test('menu offers the ready generals', async ({ page }) => {
  await page.goto('/?debug');
  await page.getByTestId('begin').click();
  await expect(page.getByTestId('char-guan-yu')).toBeEnabled();
  await expect(page.getByTestId('char-zhao-yun')).toBeEnabled();
  await expect(page.getByTestId('char-liu-bei')).toBeEnabled();
  await expect(page.getByTestId('char-zhang-fei')).toBeEnabled();
  await expect(page.getByTestId('char-zhuge-liang')).toBeEnabled();
  await expect(page.getByTestId('char-huang-zhong')).toBeEnabled();
  await expect(page.getByTestId('char-ma-chao')).toBeEnabled();
  await expect(page.locator('[data-testid^="char-"]')).toHaveCount(7);
  await expect(page.locator('canvas')).toBeVisible();
});

test('player moves, enemies chase, auto attack kills', async ({ page, isMobile }) => {
  await startRun(page);
  const before = (await state(page))!;

  if (isMobile) {
    // Drag the virtual joystick to the right.
    const box = (await page.locator('.tks-joystick-zone').boundingBox())!;
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x: number) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: cy }] });
    await touch('touchStart', cx);
    await touch('touchMove', cx + 30);
    await touch('touchMove', cx + 60);
    await page.waitForTimeout(800);
    await touch('touchEnd', cx + 60);
  } else {
    await page.keyboard.down('d');
    await page.waitForTimeout(800);
    await page.keyboard.up('d');
  }
  expect((await state(page))!.x).toBeGreaterThan(before.x + 50);

  await expect.poll(async () => (await state(page))!.enemies, { timeout: 10_000 }).toBeGreaterThan(0);
  await expect.poll(async () => (await state(page))!.kills, { timeout: 30_000 }).toBeGreaterThan(0);
});

test('touch joystick stops when it loses pointer capture', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'touch only');
  await startRun(page);
  const zone = page.locator('.tks-joystick-zone');
  const stick = zone.locator('.tks-joystick');
  const box = (await zone.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const cdp = await page.context().newCDPSession(page);
  await zone.evaluate((element) => {
    element.addEventListener('pointerdown', (event) => {
      element.dataset.testPointerId = String((event as PointerEvent).pointerId);
    });
  });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 64, y }] });
  await expect.poll(async () => (await state(page))!.x).toBeGreaterThan(24);

  const lostCapture = await zone.evaluate((element) => {
    const pointerId = Number(element.dataset.testPointerId);
    const captured = element.hasPointerCapture(pointerId);
    element.releasePointerCapture(pointerId);
    return captured;
  });
  expect(lostCapture).toBe(true);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 70, y }] });
  await expect(stick).not.toHaveClass(/active/, { timeout: 2000 });
  const stopped = (await state(page))!.x;
  await page.waitForTimeout(180);
  expect((await state(page))!.x).toBeCloseTo(stopped);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });

  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - 60, y }] });
  await expect.poll(async () => (await state(page))!.x).toBeLessThan(stopped - 20);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
  await expect(stick).not.toHaveClass(/active/);

  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 64, y }] });
  await expect(stick).toHaveClass(/active/);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect(page.getByTestId('pause-menu')).toBeVisible();
  await expect(stick).not.toHaveClass(/active/);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.getByRole('button', { name: 'Resume' }).tap();
  const resumed = (await state(page))!.x;
  await page.waitForTimeout(180);
  expect((await state(page))!.x).toBeCloseTo(resumed);
});

test('level up shows choices and resumes after picking', async ({ page }) => {
  await startRun(page);
  await page.evaluate(() => (window as unknown as { __TKS__: { grantXp(n: number): void } }).__TKS__.grantXp(5));
  await expect(page.getByTestId('choice-0').locator('img')).toHaveJSProperty('naturalWidth', 160);
  expect((await state(page))!.status).toBe('levelup');
  await page.getByTestId('choice-0').click();
  await expect.poll(async () => (await state(page))!.status).toBe('running');
  expect((await state(page))!.level).toBe(2);
});

test('pause and restart', async ({ page, isMobile }) => {
  await startRun(page);
  await page.waitForTimeout(1500);
  if (isMobile) await page.getByRole('button', { name: 'Pause' }).click();
  else await page.keyboard.press('Escape');
  await expect(page.getByTestId('pause-menu')).toBeVisible();
  expect((await state(page))!.status).toBe('paused');
  await page.getByTestId('music-volume').fill('30');
  await expect(page.getByTestId('pause-menu')).toContainText('30%');
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { __TKS__: { save(): { musicVolume: number } } }).__TKS__.save().musicVolume))
    .toBeCloseTo(0.3);
  await page.getByTestId('sfx-volume').fill('60');
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { __TKS__: { save(): { sfxVolume: number } } }).__TKS__.save().sfxVolume))
    .toBeCloseTo(0.6);
  await page.getByTestId('restart').click();
  await expect.poll(async () => (await state(page))?.status).toBe('running');
  expect((await state(page))!.kills).toBe(0);
});

// Real finger taps on small phones: every button must be on screen and respond to touch.
for (const [name, width, height] of [
  ['small portrait', 360, 640],
  ['landscape', 740, 360],
] as const) {
  test(`touch flow fits a ${name} phone`, async ({ page, isMobile }) => {
    test.skip(!isMobile, 'touch only');
    await page.setViewportSize({ width, height });
    await page.goto('/?debug&seed=1');
    const tap = async (id: string) => {
      const el = page.getByTestId(id);
      await expect(el).toBeInViewport({ ratio: 1 });
      await el.tap();
    };
    await tap('begin');
    await tap('char-guan-yu');
    await tap('start');
    await expect.poll(async () => (await state(page))?.status).toBe('running');

    await page.evaluate(() => (window as unknown as { __TKS__: { grantXp(n: number): void } }).__TKS__.grantXp(5));
    for (const i of [0, 1, 2]) await expect(page.getByTestId(`choice-${i}`)).toBeInViewport({ ratio: 1 });
    await tap('choice-0');
    await expect.poll(async () => (await state(page))?.status).toBe('running');

    await page.getByRole('button', { name: 'Pause' }).tap();
    await tap('restart');
    await expect.poll(async () => (await state(page))?.status).toBe('running');
  });
}

test('ultimate starts ready and enters cooldown via keyboard or touch', async ({ page, isMobile }) => {
  await startRun(page);
  const ultimate = page.getByTestId('ultimate');
  await expect(ultimate).toBeInViewport({ ratio: 1 });
  await expect(ultimate).toBeEnabled();
  if (isMobile) await ultimate.tap();
  else await page.keyboard.press('Space');
  await expect(ultimate).toBeDisabled();
  await expect(ultimate).toHaveText(/Azure Dragon Judgment · \d+s/);
  await expect(ultimate.locator('img')).toHaveJSProperty('naturalWidth', 160);
  await expect(page.locator('.tks-emergency-item img')).toHaveJSProperty('naturalWidth', 160);
});
