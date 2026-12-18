import { chromium } from '@playwright/test';
import { resolve } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';
import { folder as path, refit, roster, names, edition } from './edition.mjs';
import sharp from 'sharp';

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.exposeFunction('readPicture', (n, kind) => readFileSync(resolve(path, roster[n], kind + '.png')).toString('base64'));
  for (const [file, mode] of [
    ['Lineup', 'front'],
    ['Before-After', 'pairs'],
    ['Evolution', 'evolved'],
    ...(refit
      ? [
          ['Weapons', 'weapon'],
          ['Windup', 'windup'],
          ['Attack', 'strike'],
        ]
      : []),
  ]) {
    const data = await page.evaluate(
      async ({ names, mode, refit, edition }) => {
        const compare = mode === 'pairs',
          width = 2400,
          height = 165 + (compare ? 548 : 722) * Math.ceil(names.length / (compare ? 2 : 4));
        const c = document.createElement('canvas');
        c.width = width;
        c.height = height;
        const p = c.getContext('2d');
        p.fillStyle = '#182237';
        p.fillRect(0, 0, width, height);
        p.textAlign = 'center';
        p.fillStyle = '#f4d6a3';
        p.font = 'bold 42px Georgia';
        p.fillText('T H R E E   K I N G D O M S     •     E N D L E S S   W A R', width / 2, 72);
        p.font = 'bold 22px Arial';
        p.fillStyle = '#e9e9ee';
        p.fillText(
          compare
            ? (refit ? 'SD 02' : 'ORIGINAL') + '     /     ' + edition
            : edition +
                '     /     ' +
                { evolved: 'GOLDEN HAIR', windup: 'WINDUP', strike: 'ATTACK', front: 'HERO COLLECTION', weapon: 'SIGNATURE WEAPONS' }[mode],
          width / 2,
          115,
        );
        async function paint(n, kind, x, y, span, h) {
          const art = new Image();
          art.src = 'data:image/png;base64,' + (await window.readPicture(n, kind));
          await art.decode();
          const grad = p.createRadialGradient(x, y + h * 0.45, 10, x, y + h * 0.5, h * 0.59);
          grad.addColorStop(0, '#fffcf3');
          grad.addColorStop(1, '#e5dacb');
          p.fillStyle = grad;
          p.beginPath();
          p.roundRect(x - span * 0.5, y, span, h, 18);
          p.fill();
          p.save();
          p.translate(x, y + h * 0.93);
          p.scale(1, 0.12);
          const sh = p.createRadialGradient(0, 0, 1, 0, 0, span * 0.37);
          sh.addColorStop(0, '#3519277d');
          sh.addColorStop(1, '#35192700');
          p.fillStyle = sh;
          p.fillRect(-span / 2, -span / 2, span, span);
          p.restore();
          p.drawImage(art, x - (h * 7) / 16, y - 4, (h * 7) / 8, h);
        }
        for (let n = 0; n < names.length; n++) {
          const x = compare ? 610 + (n % 2) * 1180 : 315 + 590 * (n % 4);
          const y = 155 + Math.floor(n / (compare ? 2 : 4)) * (compare ? 548 : 722);
          if (compare) {
            await paint(n, 'original', x - 277, y, 538, 460);
            await paint(n, 'front', x + 277, y, 538, 460);
            p.fillStyle = '#d6c4ad';
            p.font = '24px Arial';
            p.fillText(refit ? 'SD 02' : 'Original', x - 277, y + 506);
            p.fillText(edition, x + 277, y + 506);
          } else await paint(n, mode, x, y, 564, 636);
          p.fillStyle = '#ffe9bc';
          p.font = 'bold 39px "Thonburi","Arial"';
          p.fillText(names[n], x, y + (compare ? 512 : 690));
        }
        return c.toDataURL().split(',')[1];
      },
      { names, mode, refit, edition },
    );
    const png = Buffer.from(data, 'base64');
    writeFileSync(resolve(path, file + '.png'), png);
    await sharp(png)
      .resize(1320)
      .webp({ quality: 91 })
      .toFile(resolve(path, file + '.webp'));
  }
} finally {
  await browser.close();
}
