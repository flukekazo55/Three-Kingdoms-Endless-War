import { createServer } from 'vite';
import { chromium } from '@playwright/test';
import { writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import sharp from 'sharp';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import config from './vite.config.mjs';

const out = resolve('unreal/Content/Runtime');
const models = resolve('unreal/Models');
mkdirSync(models, { recursive: true });
const source = resolve('packages/game-assets/assets');
mkdirSync(out, { recursive: true });
const vite = await createServer({ ...config, configFile: false, server: { ...config.server, host: '127.0.0.1', port: 0 } });
await vite.listen();
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage();
  await page.exposeFunction('writeAsset', (name, bytes) => {
    if (!/^[a-z0-9.-]+$/.test(name) || name.includes('..')) throw Error('invalid name');
    writeFileSync((name.endsWith('.glb') || name === 'roster.webp' ? models : out) + '/' + name, Buffer.from(bytes, 'base64'));
  });
  await page.goto(vite.resolvedUrls.local[0] + 'bake.html');
  const names = await page.evaluate(async () => {
    const { bake } = await import('./bake.js');
    return bake();
  });
  console.log('Exported', names.length, 'animated models with 3 clips each');
  for (const key of names) if (!key.startsWith('char-')) copyFileSync(source + '/characters/' + key + '.png', out + '/' + key + '.png');
  await sharp(source + '/ui/terrace.webp')
    .png()
    .toFile(out + '/terrace.png');
  for (let i = -2; i < 2; i++)
    for (let j = -2; j < 2; j++) {
      const key = 'terrain-taoyuan-' + i + '-' + j;
      await sharp(source + '/terrain/' + key + '.webp')
        .png()
        .toFile(out + '/' + key + '.png');
    }
  await sharp(source + '/terrain/valley-meadow.webp')
    .png()
    .toFile(out + '/meadow.png');
  // Short local PCM cues. No downloaded samples.
  for (const [name, freq] of [
    ['select', 480],
    ['hit', 355],
    ['reward', 720],
  ]) {
    const samples = 9600,
      wav = Buffer.alloc(44 + 2 * samples);
    wav.write('RIFF');
    wav.writeUInt32LE(wav.length - 8, 4);
    wav.write('WAVEfmt ', 8);
    wav.writeUInt32LE(16, 16);
    wav.writeUInt16LE(1, 20);
    wav.writeUInt16LE(1, 22);
    wav.writeUInt32LE(48000, 24);
    wav.writeUInt32LE(96000, 28);
    wav.writeUInt16LE(2, 32);
    wav.writeUInt16LE(16, 34);
    wav.write('data', 36);
    wav.writeUInt32LE(samples * 2, 40);
    for (let i = 0; i < samples; i++) {
      const t = i / 48000;
      wav.writeInt16LE(Math.round(4900 * Math.sin(2 * Math.PI * freq * (t + 1.3 * t * t)) * Math.exp(-27 * t)), 44 + 2 * i);
    }
    writeFileSync((name.endsWith('.glb') || name === 'roster.webp' ? models : out) + '/' + name + '.wav', wav);
  }
  for (const [file, name] of [
    ['battle.mp3', 'battle'],
    ['boss.m4a', 'boss'],
  ]) {
    const destination = out + '/' + name + '.wav';
    if (process.platform === 'darwin') {
      try {
        execFileSync('afconvert', ['-f', 'WAVE', '-d', 'LEI16@44100', '-c', '2', source + '/music/' + file, destination]);
        continue;
      } catch {
        /* Some macOS versions need FFmpeg for compressed sources. */
      }
    }
    execFileSync('ffmpeg', [
      '-loglevel',
      'error',
      '-y',
      '-i',
      source + '/music/' + file,
      '-ar',
      '44100',
      '-ac',
      '2',
      '-c:a',
      'pcm_s16le',
      destination,
    ]);
  }
} finally {
  await browser.close();
  await vite.close();
}
