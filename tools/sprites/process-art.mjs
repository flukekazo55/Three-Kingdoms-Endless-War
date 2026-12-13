// Turns source art (opaque PNGs on a white background) into game-ready sprites:
// removes the background by flood-filling near-white from the borders (so white armour inside
// the silhouette survives), defringes the edge, trims, scales to 2x game size, and for characters
// bakes a soft ground shadow with the feet at the (0.5, 0.9) pivot.
// Usage: pnpm art [sourceDir]   (default: three_kingdoms_assets)
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import sharp from 'sharp';

const SRC = resolve(process.argv[2] ?? 'three_kingdoms_assets');
const OUT = resolve('packages/game-assets/assets');

/** Game display size at 1x; files are written at ART_RESOLUTION (2x) for high-DPI screens. */
const ART_RESOLUTION = 2;
const CHARACTER_HEIGHT = 100; // px, body height without shadow

const characters = {
  '001_zhao_yun': 'char-zhao-yun',
  '002_guan_yu': 'char-guan-yu',
  '004_zhang_fei': 'char-zhang-fei',
  '003_lui_bei': 'char-liu-bei',
  '005_zhuge_liang': 'char-zhuge-liang',
  '006_huang_zhong': 'char-huang-zhong',
  '007_ma_chao': 'char-ma-chao',
  // Enemies are smaller than generals; `hold` composites a weapon into the right fist.
  '000_monster_soldier': { key: 'enemy-yt-soldier', height: 72 },
  '000_monster_zealot': { key: 'enemy-yt-zealot', height: 64 },
  '000_monster_armored_rebel': { key: 'enemy-yt-armored', height: 80 },
  '000_monster_zhang_jiao': { key: 'boss-zhang-jiao', height: 130 },
};

// Map art in `map/`: `ground.png` is the top-down grass tile; each prop is `<key>.png` on white (or transparent),
// scaled to the width (px at 1x) the procedural placeholder uses, so the layout keeps its spacing.
const mapProps = {
  'prop-house': 210,
  'prop-house-jade': 210,
  'prop-gate': 250,
  'prop-inn': 260,
  'prop-banner': 52,
  'prop-tree-peach': 120,
  'prop-tree-round': 120,
  'prop-pine': 100,
  'prop-bamboo': 64,
  'prop-hay': 56,
  'prop-jar': 34,
  'prop-fence': 100,
  'decal-flowers': 48,
  'decal-stones': 64,
  'decal-path': 128,
};
const GROUND_TILE = 512; // px per mirrored quadrant at 2x, so the tile repeats every 512 px on screen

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
  const { data, info } = await input.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  // Preserve alpha on transparent PNGs.
  const rgba = data[3] < 255 ? data : removeWhiteBackground(data, info.width, info.height, info.channels);
  return { rgba, width: info.width, height: info.height };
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

async function processProp(file, key, width) {
  await mkdir(join(OUT, 'props'), { recursive: true });
  const out = await sharp(await cutout(file))
    .resize({ width: width * ART_RESOLUTION, kernel: 'lanczos3' })
    .png({ compressionLevel: 9 })
    .toFile(join(OUT, 'props', `${key}.png`));
  return `${out.width}x${out.height}`;
}

// shortcut: mirrors the image 2x2 so any picture tiles without seams; the symmetry can show. Paint a seamless tile to drop this.
async function processGround(file) {
  await mkdir(join(OUT, 'env'), { recursive: true });
  const q = await sharp(file).resize(GROUND_TILE, GROUND_TILE, { fit: 'cover' }).removeAlpha().png().toBuffer();
  const out = await sharp({ create: { width: GROUND_TILE * 2, height: GROUND_TILE * 2, channels: 3, background: '#000' } })
    .composite([
      { input: q, left: 0, top: 0 },
      { input: await sharp(q).flop().toBuffer(), left: GROUND_TILE, top: 0 },
      { input: await sharp(q).flip().toBuffer(), left: 0, top: GROUND_TILE },
      { input: await sharp(q).flip().flop().toBuffer(), left: GROUND_TILE, top: GROUND_TILE },
    ])
    .png({ palette: true, quality: 90, effort: 10 }) // palette PNG keeps the 1024 px tile small
    .toFile(join(OUT, 'env', 'ground.png'));
  return `${out.width}x${out.height}`;
}

await mkdir(join(OUT, 'characters'), { recursive: true });
// Sources are optional: a missing file keeps the sprite already committed in packages/game-assets/assets.
const KEEP = '(no source file, keeping the current sprite)';
const log = (key, result) => console.log(`${key.padEnd(30)} ${result}`);

for (const [dir, entry] of Object.entries(characters)) {
  const { key, height, hold } = typeof entry === 'string' ? { key: entry } : entry;
  const still = join(SRC, dir, 'character.png');
  if (existsSync(still) && (!hold || existsSync(join(SRC, dir, hold)))) log(key, await processCharacter(still, key, height, hold));
  else log(key, KEEP);
}
for (const [key, width] of Object.entries(mapProps)) {
  const file = join(SRC, 'map', `${key}.png`);
  log(key, existsSync(file) ? await processProp(file, key, width) : KEEP);
}
{
  const file = join(SRC, 'map', 'ground.png');
  log('ground', existsSync(file) ? await processGround(file) : KEEP);
}
