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
  const { images, faces } = await page.evaluate(() => {
    const { Portrait, COSTUMES, FACE_SHEET } = window.Portraits;
    const view = Portrait.create();
    if (!view) throw new Error('Rendering the portraits requires WebGL2');
    const sheet = document.createElement('canvas');
    const size = 256;
    sheet.width = size * 4;
    sheet.height = size * 2;
    const ctx = sheet.getContext('2d');
    const result = {};
    for (const key of Object.keys(COSTUMES)) {
      const canvas = view.select(key);
      result[key] = canvas.toDataURL().split(',')[1];
      const index = FACE_SHEET.findIndex(([sprite]) => sprite === key);
      if (index < 0) continue;
      const [, sky, light] = FACE_SHEET[index];
      ctx.save();
      ctx.translate((index % 4) * size, Math.floor(index / 4) * size);
      ctx.beginPath();
      ctx.rect(0, 0, size, size);
      ctx.clip();
      const wash = ctx.createRadialGradient(87, 166, 32, 110, 119, 174);
      wash.addColorStop(0, light);
      wash.addColorStop(1, sky);
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#fff8d353';
      for (let i = 0; i < 24; i++) {
        ctx.beginPath();
        ctx.arc((i * 101) % size, (i * 63) % size, 2 + (i % 5) ** 2, 0, Math.PI * 2);
        ctx.fill();
      }
      // Keep the eyes near the centre so the same tile fits a circular HUD mask.
      ctx.shadowBlur = 5;
      ctx.shadowColor = '#ffefbf';
      const cropX = key === 'char-guan-yu' || key === 'char-zhang-fei' ? 216 : 201;
      ctx.drawImage(canvas, cropX, key === 'boss-zhang-jiao' ? 58 : 41, 276, 276, 0, 0, size, size);
      ctx.restore();
    }
    view.dispose();
    return { images: result, faces: sheet.toDataURL().split(',')[1] };
  });
  await sharp(Buffer.from(faces, 'base64')).webp({ quality: 95 }).toFile('packages/game-assets/assets/ui/general-faces.webp');
  await mkdir(out, { recursive: true });
  for (const [key, data] of Object.entries(images)) {
    const height = heights[key] ?? 222;
    await sharp(Buffer.from(data, 'base64')).resize({ height }).png({ compressionLevel: 9 }).toFile(`${out}/${key}.png`);
    console.log(key, height);
  }
} finally {
  await browser.close();
}
