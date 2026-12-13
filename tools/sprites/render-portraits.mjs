// Render the same joints, lens and lighting the roster uses. No development server needed.
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { build } from 'vite';

const bundle = await build({
  configFile: false,
  build: {
    write: false,
    lib: { entry: 'packages/game-engine/src/render/city/studio.ts', name: 'Portraits', formats: ['iife'] },
  },
});
const out = 'packages/game-assets/assets/characters';
const heights = { 'enemy-yt-soldier': 160, 'enemy-yt-zealot': 142, 'enemy-yt-armored': 178, 'boss-zhang-jiao': 288 };
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.addScriptTag({ content: bundle[0].output[0].code });
  const crystals = await page.evaluate(() => window.Portraits.crystalStills());
  const fx = 'packages/game-assets/assets/fx';
  await mkdir(fx, { recursive: true });
  for (const [key, data] of Object.entries(crystals)) {
    await sharp(Buffer.from(data, 'base64')).resize(128).png({ compressionLevel: 9 }).toFile(`${fx}/${key}.png`);
    console.log(key, 128);
  }
  const images = await page.evaluate(() => {
    const { Portrait, COSTUMES } = window.Portraits;
    const view = Portrait.create();
    if (!view) throw new Error('Rendering the portraits requires WebGL2');
    const result = {};
    for (const key of Object.keys(COSTUMES)) result[key] = view.select(key).toDataURL().split(',')[1];
    view.dispose();
    return result;
  });
  await mkdir(out, { recursive: true });
  for (const [key, data] of Object.entries(images)) {
    const height = heights[key] ?? 222;
    await sharp(Buffer.from(data, 'base64')).resize({ height }).png({ compressionLevel: 9 }).toFile(`${out}/${key}.png`);
    console.log(key, height);
  }
} finally {
  await browser.close();
}
