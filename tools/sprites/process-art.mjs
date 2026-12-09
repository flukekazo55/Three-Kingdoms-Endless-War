// Turns source art (opaque PNGs on a white background) into game-ready sprites:
// removes the background by flood-filling near-white from the borders (so white armour inside
// the silhouette survives), defringes the edge, trims, scales to 2x game size, and for characters
// bakes a soft ground shadow with the feet at the (0.5, 0.9) pivot.
// Usage: pnpm art [sourceDir]   (default: three_kingdoms_assets)
import { mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import sharp from 'sharp';

const SRC = resolve(process.argv[2] ?? 'three_kingdoms_assets');
const OUT = resolve('packages/game-assets/assets');

/** Game display size at 1x; files are written at ART_RESOLUTION (2x) for high-DPI screens. */
const ART_RESOLUTION = 2;
const CHARACTER_HEIGHT = 100; // px, body height without shadow
const WEAPON_LENGTH = 110; // px, weapons are rotated to point right (+x)

const characters = {
  '001_zhao_yun': 'char-zhao-yun',
  '002_guan_yu': 'char-guan-yu',
  '003_zhang_fei': 'char-zhang-fei',
  '004_liu_bei': 'char-liu-bei',
  '005_zhuge_liang': 'char-zhuge-liang',
  '006_ma_chao': 'char-ma-chao',
  '007_huang_zhong': 'char-huang-zhong',
  // Enemies are smaller than generals; `hold` composites a weapon into the right fist.
  '999_soldier': { key: 'enemy-yt-soldier', height: 72, hold: 'weapon.png' },
};

const weapons = {
  '001_zhao_yun/weapon_silver_dragon_spear.png': 'weapon-silver-dragon-spear',
  '002_guan_yu/weapon_green_dragon_crescent_blade.png': 'weapon-green-dragon-blade',
  '003_zhang_fei/weapon_serpent_spear.png': 'weapon-serpent-spear',
  '004_liu_bei/weapon_imperial_phoenix_twin_swords.png': 'weapon-phoenix-twin-swords',
  '005_zhuge_liang/weapon_celestial_white_feather_fan.png': 'weapon-feather-fan',
  '006_ma_chao/weapon_white_lion_spear.png': 'weapon-white-lion-spear',
};

// Animated pickups/effects: every GIF frame is cut out with one shared crop and laid side by side
// as `<key>@<frames>.png`; the game splits the strip into frames at boot.
const sheets = {
  'gem/gem.gif': { key: 'gem', height: 22 },
};

const BG_MIN = 236; // every channel >= this counts as background white
const BG_MAX_SPREAD = 14; // and nearly grey (max - min channel)
const EDGE_SOFTNESS = 70; // edge pixels fade from alpha 0 at white to 1 at (255 - this)

/** Returns an RGBA buffer with the border-connected white background made transparent. */
export function removeWhiteBackground(rgb, width, height, channels) {
  const n = width * height;
  const out = Buffer.alloc(n * 4);
  const bg = new Uint8Array(n);
  const isWhite = (i) => {
    const r = rgb[i * channels],
      g = rgb[i * channels + 1],
      b = rgb[i * channels + 2];
    return Math.min(r, g, b) >= BG_MIN && Math.max(r, g, b) - Math.min(r, g, b) <= BG_MAX_SPREAD;
  };

  const stack = [];
  const push = (i) => {
    if (!bg[i] && isWhite(i)) {
      bg[i] = 1;
      stack.push(i);
    }
  };
  for (let x = 0; x < width; x++) {
    push(x);
    push((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    push(y * width);
    push(y * width + width - 1);
  }
  while (stack.length) {
    const i = stack.pop();
    const x = i % width;
    if (x > 0) push(i - 1);
    if (x < width - 1) push(i + 1);
    if (i >= width) push(i - width);
    if (i < n - width) push(i + width);
  }

  for (let i = 0; i < n; i++) {
    const r = rgb[i * channels],
      g = rgb[i * channels + 1],
      b = rgb[i * channels + 2];
    let a = 255;
    if (bg[i]) a = 0;
    else if (touchesBg(bg, i, width, height)) {
      // Anti-aliased edge = foreground blended with white: estimate alpha, then un-blend the colour.
      const af = Math.min(1, (255 - Math.min(r, g, b)) / EDGE_SOFTNESS);
      a = Math.round(af * 255);
      if (af > 0) {
        out[i * 4] = clamp8((r - 255 * (1 - af)) / af);
        out[i * 4 + 1] = clamp8((g - 255 * (1 - af)) / af);
        out[i * 4 + 2] = clamp8((b - 255 * (1 - af)) / af);
        out[i * 4 + 3] = a;
        continue;
      }
    }
    out[i * 4] = r;
    out[i * 4 + 1] = g;
    out[i * 4 + 2] = b;
    out[i * 4 + 3] = a;
  }
  return out;
}

function touchesBg(bg, i, width, height) {
  const x = i % width;
  const y = (i - x) / width;
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const nx = x + dx,
        ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < width && ny < height && bg[ny * width + nx]) return true;
    }
  }
  return false;
}

const clamp8 = (v) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));

async function cutoutRaw(input) {
  const { data, info } = await input.raw().toBuffer({ resolveWithObject: true });
  return { rgba: removeWhiteBackground(data, info.width, info.height, info.channels), width: info.width, height: info.height };
}

async function cutout(file) {
  const { rgba, width, height } = await cutoutRaw(sharp(file));
  const info = { width, height };
  // Round-trip through PNG so trim() sees the new alpha channel.
  const png = await sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } })
    .png()
    .toBuffer();
  return sharp(png).trim({ threshold: 1 }).png().toBuffer();
}

/** Puts an upright weapon (tip up) into the character's right fist, tilted outward. Canvas grows symmetrically so the feet stay centred. */
async function holdWeapon(bodyPng, weaponFile) {
  const TILT = 15; // degrees clockwise
  const FIST = { x: 0.9, y: 0.73 }; // fraction of the trimmed body
  const GRIP = 0.76; // grip position from the top of the weapon
  const { width: W, height: H } = await sharp(bodyPng).metadata();
  const upright = await sharp(await cutout(weaponFile))
    .resize({ height: Math.round(H * 0.55) })
    .png()
    .toBuffer({ resolveWithObject: true });
  const d = (GRIP - 0.5) * upright.info.height;
  const rotated = await sharp(upright.data)
    .rotate(TILT, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer({ resolveWithObject: true });
  const t = (TILT * Math.PI) / 180;
  const left = Math.round(FIST.x * W - (rotated.info.width / 2 - d * Math.sin(t)));
  const top = Math.round(FIST.y * H - (rotated.info.height / 2 + d * Math.cos(t)));
  const pad = Math.max(0, left + rotated.info.width - W, -left);
  const padTop = Math.max(0, -top);
  return sharp(bodyPng)
    .extend({ top: padTop, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .composite([{ input: rotated.data, left: left + pad, top: top + padTop }])
    .png()
    .toBuffer();
}

async function processCharacter(file, key, height = CHARACTER_HEIGHT, hold) {
  let png = await cutout(file);
  if (hold) png = await holdWeapon(png, join(file, '..', hold));
  const body = await sharp(png)
    .resize({ height: height * ART_RESOLUTION, kernel: 'lanczos3' })
    .png()
    .toBuffer({ resolveWithObject: true });
  const w = body.info.width;
  const bodyH = body.info.height;
  // Feet at 90% of the final height, matching the renderer's origin (0.5, 0.9).
  const h = Math.round(bodyH / 0.9);
  const shadowW = Math.round(w * 0.62);
  const shadowH = Math.round((h - bodyH) * 1.3);
  const shadow = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><radialGradient id="g"><stop offset="0" stop-color="#000" stop-opacity=".32"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs><ellipse cx="${w / 2}" cy="${bodyH - shadowH * 0.15}" rx="${shadowW / 2}" ry="${shadowH / 2}" fill="url(#g)"/></svg>`,
  );
  await sharp({ create: { width: w, height: h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: shadow }, { input: body.data, top: 0, left: 0 }])
    .png({ compressionLevel: 9 })
    .toFile(join(OUT, 'characters', `${key}.png`));
  return `${w}x${h}`;
}

async function processWeapon(file, key) {
  const img = sharp(await cutout(file));
  const { width, height } = await img.metadata();
  // Source weapons stand upright (tip up); rotate so the tip points right.
  const rotated = height > width ? await img.rotate(90).png().toBuffer() : await img.png().toBuffer();
  const out = await sharp(rotated)
    .resize({ width: WEAPON_LENGTH * ART_RESOLUTION, kernel: 'lanczos3' })
    .png({ compressionLevel: 9 })
    .toFile(join(OUT, 'weapons', `${key}.png`));
  return `${out.width}x${out.height}`;
}

async function processSheet(file, key, height) {
  const { pages = 1 } = await sharp(file, { animated: true }).metadata();
  const frames = [];
  for (let i = 0; i < pages; i++) frames.push(await cutoutRaw(sharp(file, { page: i })));
  const { width, height: srcH } = frames[0];
  // Shared bounding box of everything visible in any frame, so the frames stay aligned.
  let x0 = width,
    y0 = srcH,
    x1 = 0,
    y1 = 0;
  for (const f of frames) {
    for (let y = 0; y < srcH; y++) {
      for (let x = 0; x < width; x++) {
        if (f.rgba[(y * width + x) * 4 + 3] > 8) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
  }
  const crop = { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
  const h = height * ART_RESOLUTION;
  const w = Math.round((crop.width * h) / crop.height);
  const tiles = [];
  for (let i = 0; i < frames.length; i++) {
    const f = frames[i];
    const input = await sharp(f.rgba, { raw: { width, height: srcH, channels: 4 } })
      .extract(crop)
      .resize({ width: w, height: h, kernel: 'lanczos3' })
      .png()
      .toBuffer();
    tiles.push({ input, left: i * w, top: 0 });
  }
  await sharp({ create: { width: w * frames.length, height: h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(tiles)
    .png({ compressionLevel: 9 })
    .toFile(join(OUT, 'fx', `${key}@${frames.length}.png`));
  return `${frames.length} frames of ${w}x${h}`;
}

await mkdir(join(OUT, 'characters'), { recursive: true });
await mkdir(join(OUT, 'fx'), { recursive: true });
await mkdir(join(OUT, 'weapons'), { recursive: true });
for (const [dir, entry] of Object.entries(characters)) {
  const { key, height, hold } = typeof entry === 'string' ? { key: entry } : entry;
  console.log(`${key.padEnd(30)} ${await processCharacter(join(SRC, dir, 'character.png'), key, height, hold)}`);
}
for (const [path, key] of Object.entries(weapons)) {
  console.log(`${key.padEnd(30)} ${await processWeapon(join(SRC, path), key)}`);
}
for (const [path, { key, height }] of Object.entries(sheets)) {
  console.log(`${key.padEnd(30)} ${await processSheet(join(SRC, path), key, height)}`);
}
