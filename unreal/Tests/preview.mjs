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
  const snap = async (name) => {
    if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/' + name + '.png' });
  };
  await page.waitForTimeout(500);
  await snap('menu');
  await page.mouse.move(245, 230);
  await page.mouse.down();
  await page.mouse.move(403, 230);
  await page.mouse.up();
  assert.equal(await state(), 0);
  assert.ok(Math.abs((await page.evaluate(() => window.endless.portraitAngle())) - Math.PI) < 0.03);
  await snap('back');
  for (let i = 6; i >= 0; --i) {
    await page.keyboard.press('Digit' + (i + 1));
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))));
    assert.equal(await page.evaluate(() => window.endless.hero()), i);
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
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))));
  await page.mouse.click(335, 358);
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('endless-war-campaign-v1'))?.[4] === 8);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await page.waitForFunction(() => window.endless && document.querySelector('#status').hidden);
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))));
  await page.mouse.click(72, 595);
  assert.equal(await state(), 1);
  assert.deepEqual(errors, []);
  console.log('Roster, run, movement, skill input, pause, return and restart passed');
} finally {
  await browser.close();
}
