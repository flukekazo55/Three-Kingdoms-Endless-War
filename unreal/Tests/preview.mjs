import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errors = [];
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  page.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text().slice(0, 200));
  });
  await page.goto('http://127.0.0.1:4177/?debug');
  await page.waitForFunction(() => window.endless && document.querySelector('#status').hidden, null, { timeout: 10000 });
  const state = () => page.evaluate(() => window.endless.state());
  const rendered = () =>
    page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))));
  const snap = async (name) => {
    if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/' + name + '.png' });
  };
  await page.waitForTimeout(500);
  await snap('menu');
  await page.mouse.click(736, 206);
  await rendered();
  assert.equal(await page.evaluate(() => window.endless.tab()), 1);
  await snap('evolution');
  await page.keyboard.press('Tab');
  await rendered();
  assert.equal(await page.evaluate(() => window.endless.tab()), 2);
  await snap('records');
  await page.keyboard.press('Tab');
  await rendered();
  assert.equal(await page.evaluate(() => window.endless.tab()), 0);
  await page.mouse.click(353, 414);
  assert.ok(await page.evaluate(() => window.endless.showcase() < 1));
  await rendered();
  await page.mouse.click(134, 485);
  await rendered();
  assert.equal(await page.evaluate(() => window.endless.hero()), 1);
  assert.equal(await page.evaluate(() => window.endless.showcase()), 1);
  await page.mouse.click(70, 264);
  await rendered();
  assert.equal(await page.evaluate(() => window.endless.hero()), 0);
  await page.mouse.move(245, 230);
  await page.mouse.down();
  await page.mouse.move(403, 230);
  await page.mouse.up();
  assert.equal(await state(), 0);
  assert.ok(Math.abs((await page.evaluate(() => window.endless.portraitAngle())) - Math.PI) < 0.03);
  await snap('back');
  await page.keyboard.press('ArrowLeft');
  assert.equal(await page.evaluate(() => window.endless.hero()), 6);
  await page.keyboard.press('ArrowRight');
  for (const key of ['Digit8', 'Digit9']) {
    await page.keyboard.press(key);
    assert.equal(await page.evaluate(() => window.endless.hero()), 0);
  }
  for (let i = 6; i >= 0; --i) {
    await page.keyboard.press('Digit' + (i + 1));
    await rendered();
    assert.equal(await page.evaluate(() => window.endless.hero()), i);
    if (i === 5 || i === 6) {
      await snap(i === 5 ? 'cao-cao-menu' : 'sun-jian-menu');
      await page.keyboard.press('Space');
      assert.ok(await page.evaluate(() => window.endless.showcase() < 1));
      await rendered();
    }
    if (i === 4) await snap('zhuge-liang-menu');
    assert.equal(await page.evaluate(() => window.endless.portraitAngle()), 0);
  }
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.evaluate(() => window.endless.hero()), 1);
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1000);
  assert.equal(await state(), 1);
  await snap('battle');
  await page.keyboard.down('KeyD');
  await page.waitForTimeout(250);
  await page.keyboard.up('KeyD');
  await page.keyboard.press('Space');
  await page.keyboard.press('KeyP');
  assert.equal(await state(), 3);
  await page.waitForTimeout(300);
  await snap('pause');
  await page.mouse.click(350, 419);
  assert.equal(await state(), 0);
  await page.waitForTimeout(300);
  await page.mouse.click(645, 418);
  assert.equal(await state(), 1);
  await page.keyboard.press('KeyP');
  await page.waitForFunction(() => window.endless.state() === 3);
  await rendered();
  await page.mouse.click(335, 358);
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('endless-war-campaign-v1'))?.[4] === 8);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await page.waitForFunction(() => window.endless && document.querySelector('#status').hidden);
  await rendered();
  const ui = await page.locator('#ui').boundingBox();
  await page.mouse.click(ui.x + ui.width * (1 - 648 / 720), ui.y + ui.height * (648 / 1280));
  await rendered();
  assert.equal(await page.evaluate(() => window.endless.hero()), 6);
  await snap('mobile');
  await page.mouse.click(72, 595);
  assert.equal(await state(), 1);
  assert.deepEqual(errors, []);
  console.log('Roster, tabs, attack preview, rotation, battle, pause, restart, saved audio and portrait layout passed');
} finally {
  await browser.close();
}
