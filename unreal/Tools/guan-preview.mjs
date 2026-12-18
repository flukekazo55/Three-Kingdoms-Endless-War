import { createServer } from 'vite';
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { roster } from '../roster.mjs';
import config from './vite.config.mjs';

const hero = process.argv[2] ?? 'guan-yu';
const subjects = [...roster, 'zhang-jiao', 'dong-zhuo'];
if (!subjects.includes(hero)) throw Error('Choose one of ' + subjects.join(', '));
const vite = await createServer({ ...config, configFile: false, server: { ...config.server, host: '127.0.0.1', port: 0 } });
await vite.listen();
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text().slice(0, 500));
  });
  await page.goto(vite.resolvedUrls.local[0] + 'bake.html');
  await page.exposeFunction('capture', (key, data) => {
    mkdirSync('unreal/Models', { recursive: true });
    writeFileSync('unreal/Models/' + hero + '-' + key + '.png', Buffer.from(data, 'base64'));
  });
  await page.evaluate(async (name) => {
    const { renderViews } = await import('./guan/studio.js');
    await renderViews(name);
  }, hero);
} finally {
  await browser.close();
  await vite.close();
}
