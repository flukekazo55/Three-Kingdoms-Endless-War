// An isolated browser bake. Never serve or write a campaign asset here.
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import config from '../Tools/vite.config.mjs';
import { folder, refit, roster } from './edition.mjs';

const requested = process.argv.slice(2).filter((arg) => arg !== '--sd3');
const heroes = requested.length ? requested : roster;
if (!heroes.every((id) => roster.includes(id))) throw Error('Use campaign roster names');
const root = resolve('unreal/SD2');
const server = await createServer({
  ...config,
  configFile: false,
  root,
  plugins: [
    ...config.plugins,
    {
      name: 'sd2-metal',
      enforce: 'pre',
      transform(code, id) {
        if (!id.endsWith('/Preview/portable.js')) return;
        const original = 'three/addons/exporters/GLTFExporter.js';
        if (!code.includes(original)) throw Error('Check portable exporter import');
        return code.replace(original, '../SD2/enamel.js');
      },
    },
  ],
  server: { ...config.server, host: '127.0.0.1', port: 4191 },
});
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  for (const id of heroes) {
    const dir = resolve(folder, id);
    mkdirSync(dir, { recursive: true });
    const page = await browser.newPage();
    page.on('console', (msg) => {
      if (['log', 'error'].includes(msg.type())) console.log(msg.text().slice(0, 300));
    });
    page.on('pageerror', console.error);
    await page.exposeFunction('writeAsset', (name, data) => {
      if (!/^[a-z-]+\.(png|glb)$/.test(name)) throw Error(name);
      writeFileSync(resolve(dir, name), Buffer.from(data, 'base64'));
    });
    await page.exposeFunction('readOriginal', () =>
      readFileSync(resolve(root, '../Models', refit ? 'SD2/' + id : '.', 'char-' + id + '.glb')).toString('base64'),
    );
    await page.goto(server.resolvedUrls.local[0]);
    console.log(
      id,
      await page.evaluate(
        async ([key, isRefit]) => {
          const { generate } = await import('./model.js');
          return generate(key, isRefit ? await import('./refit/body.js') : null);
        },
        [id, refit],
      ),
    );
    await page.close();
  }
} finally {
  await browser?.close();
  await server.close();
}
