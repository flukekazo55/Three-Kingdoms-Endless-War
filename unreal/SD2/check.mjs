import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { folder, roster } from './edition.mjs';
import assert from 'node:assert/strict';

const url = pathToFileURL(resolve(folder, 'index.html'));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 1240, height: 800 } });
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 200));
  });
  await page.goto(url.href);
  const viewer = page.frame('detail');
  for (const [i, id] of roster.entries()) {
    if (i === roster.length / 2) await page.setViewportSize({ width: 390, height: 844 });
    const name = await page.evaluate((index) => {
      const card = document.links[index];
      card.click();
      return card.textContent;
    }, i);
    await viewer.waitForURL('**/' + id + '/preview.html');
    await viewer.waitForFunction(() => document.querySelector('output')?.hidden, null, { polling: 100, timeout: 30000 });
    const result = await viewer.evaluate(async () => {
      const target = document.querySelector('main');
      const box = target.querySelector('canvas').getBoundingClientRect();
      const controls = document.querySelectorAll('[data-clip]');
      const selections = [];
      for (const n of [1, 2, 0]) {
        controls[n].click();
        selections.push(controls[n].getAttribute('aria-pressed'));
      }
      const gold = document.querySelector('#gold');
      gold.click();
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(Error('Gold skin did not load')), 25000);
        const watcher = new MutationObserver(() => {
          if (gold.disabled) return;
          clearTimeout(timer);
          watcher.disconnect();
          resolve();
        });
        watcher.observe(gold, { attributes: true });
      });
      const pause = document.querySelector('#pause');
      pause.click();
      document.querySelector('#reset').click();
      return {
        name: target.getAttribute('aria-label'),
        selections,
        gold: gold.getAttribute('aria-pressed'),
        paused: pause.textContent,
        fits: box.width > 300 && box.height > 300 && document.body.scrollWidth <= innerWidth,
      };
    });
    assert.deepEqual(result, { name, selections: ['true', 'true', 'true'], gold: 'true', paused: 'เล่น', fits: true });
    assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
    if (process.env.SD2_CAPTURE && (i === 1 || i === roster.length / 2))
      await page.screenshot({ path: resolve(process.env.SD2_CAPTURE, id + '.png') });
    console.log(id, 'OK');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
