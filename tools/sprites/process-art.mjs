// Turns source art (opaque PNGs on a white background) into game-ready sprites:
// removes the background by flood-filling near-white from the borders (so white armour inside
// the silhouette survives), defringes the edge, trims, scales to 2x game size, and for characters
// bakes a soft ground shadow with the feet at the (0.5, 0.9) pivot.
// Usage: pnpm art [sourceDir]   (default: three_kingdoms_assets)
import { existsSync } from 'node:fs';
import { mkdir, readdir, unlink } from 'node:fs/promises';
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
  '004_zhang_fei': 'char-zhang-fei',
  '003_lui_bei': 'char-liu-bei',
  '005_zhuge_liang': 'char-zhuge-liang',
  '006_huang_zhong': 'char-huang-zhong',
  '007_ma_chao': 'char-ma-chao',
  // Enemies are smaller than generals; `hold` composites a weapon into the right fist.
  // For an enemy, idle.gif is its walk loop (enemies never stand still) and attack.gif plays on contact.
  '000_monster_soldier': { key: 'enemy-yt-soldier', height: 72 },
  '000_monster_zealot': { key: 'enemy-yt-zealot', height: 64 },
  '000_monster_armored_rebel': { key: 'enemy-yt-armored', height: 80 },
  '000_monster_zhang_jiao': { key: 'boss-zhang-jiao', height: 130 },
};

const weapons = {
  '001_zhao_yun/weapon_silver_dragon_spear.png': 'weapon-silver-dragon-spear',
  '002_guan_yu/weapon_green_dragon_crescent_blade.png': 'weapon-green-dragon-blade',
  '004_zhang_fei/weapon_serpent_spear.png': 'weapon-serpent-spear',
  '004_liu_bei/weapon_imperial_phoenix_twin_swords.png': 'weapon-phoenix-twin-swords',
  '005_zhuge_liang/weapon_celestial_white_feather_fan.png': 'weapon-feather-fan',
  '006_ma_chao/weapon_white_lion_spear.png': 'weapon-white-lion-spear',
};

// Animated sprites: GIF frames laid side by side as `<key>@<frames>x<msPerFrame>.png`; the game splits
// the strip into frames at boot. A character folder may hold `idle.gif` and `attack.gif`: they are picked
// up automatically (`idle.gif` then replaces `character.png`, its first frame becoming the static sprite).
// `effect.gif` is the attack effect around the general: cropped square around the image centre (so it stays
// centred on him), and the game scales it so the drawing spans the weapon's reach.
// Character animations keep the feet of frame 0 at the (0.5, 0.9) pivot so idle and attack line up.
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
  const { data, info } = await input.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  // Already transparent (e.g. a GIF exported without background): keep its alpha as is.
  const rgba = data[3] < 255 ? data : removeWhiteBackground(data, info.width, info.height, info.channels);
  return { rgba, width: info.width, height: info.height };
}

/** Bounding box of pixels with alpha > 8. */
function bbox(rgba, width, height) {
  let x0 = width,
    y0 = height,
    x1 = 0,
    y1 = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (rgba[(y * width + x) * 4 + 3] > 8) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  return { x0, y0, x1, y1 };
}

/** Deletes earlier strips of `key` (e.g. `key@9x140.png`) so a GIF with a new frame count doesn't leave a stale twin. */
async function removeStrips(dir, key) {
  for (const f of await readdir(dir)) if (f.startsWith(`${key}@`)) await unlink(join(dir, f));
}

async function gifFrames(file) {
  const meta = await sharp(file, { animated: true }).metadata();
  const pages = meta.pages ?? 1;
  const ms = meta.delay ? Math.round(meta.delay.reduce((a, b) => a + b, 0) / pages) : 100;
  const frames = [];
  for (let i = 0; i < pages; i++) frames.push(await cutoutRaw(sharp(file, { page: i })));
  return { frames, ms };
}

async function processCharacterAnim(file, key, still, height = CHARACTER_HEIGHT) {
  const { frames, ms } = await gifFrames(file);
  const { width: W, height: H } = frames[0];
  const boxes = frames.map((f) => bbox(f.rgba, W, H));
  // Frame 0 is the rest pose: its height sets the scale and its bottom centre is the feet.
  const b0 = boxes[0];
  const scale = (height * ART_RESOLUTION) / (b0.y1 - b0.y0 + 1);
  const ax = (b0.x0 + b0.x1 + 1) / 2;
  const ay = b0.y1 + 1;
  let reach = 0;
  let up = 0;
  for (const b of boxes) {
    reach = Math.max(reach, ax - b.x0, b.x1 + 1 - ax);
    up = Math.max(up, ay - b.y0);
  }
  const half = Math.ceil(reach * scale);
  const above = Math.ceil(up * scale);
  const fw = half * 2;
  const fh = Math.ceil(above / 0.9);
  const bodyW = (b0.x1 - b0.x0 + 1) * scale;
  const shadow = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${fw}" height="${fh}"><defs><radialGradient id="g"><stop offset="0" stop-color="#000" stop-opacity=".32"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs><ellipse cx="${half}" cy="${above - 2}" rx="${bodyW * 0.32}" ry="${(fh - above) * 0.7}" fill="url(#g)"/></svg>`,
  );
  const sw = Math.round(W * scale);
  const sh = Math.round(H * scale);
  const tiles = [];
  for (const f of frames) {
    // Separate passes: sharp would otherwise reorder extend/extract.
    const padded = await sharp(f.rgba, { raw: { width: W, height: H, channels: 4 } })
      .resize(sw, sh, { kernel: 'lanczos3' })
      .extend({ top: fh, bottom: fh, left: fw, right: fw, background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();
    const body = await sharp(padded)
      .extract({ left: Math.round(fw + ax * scale - half), top: Math.round(fh + ay * scale - above), width: fw, height: fh })
      .png()
      .toBuffer();
    tiles.push(
      await sharp({ create: { width: fw, height: fh, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
        .composite([{ input: shadow }, { input: body }])
        .png()
        .toBuffer(),
    );
  }
  await removeStrips(join(OUT, 'characters'), key);
  await sharp({ create: { width: fw * tiles.length, height: fh, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(tiles.map((input, i) => ({ input, left: i * fw, top: 0 })))
    .png({ compressionLevel: 9 })
    .toFile(join(OUT, 'characters', `${key}@${tiles.length}x${ms}.png`));
  if (still)
    await sharp(tiles[0])
      .png({ compressionLevel: 9 })
      .toFile(join(OUT, 'characters', `${still}.png`));
  return `${tiles.length} frames of ${fw}x${fh}, ${ms} ms`;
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

const EFFECT_SIZE = 96; // px at 1x; 16 frames x 192 px stays under the 4096 px texture limit of weak GPUs

async function processEffect(file, key) {
  const { frames, ms } = await gifFrames(file);
  const { width: W, height: H } = frames[0];
  const cx = W / 2;
  const cy = H / 2;
  let half = 1;
  for (const f of frames) {
    const b = bbox(f.rgba, W, H);
    half = Math.max(half, cx - b.x0, b.x1 + 1 - cx, cy - b.y0, b.y1 + 1 - cy);
  }
  half = Math.ceil(half);
  const size = EFFECT_SIZE * ART_RESOLUTION;
  const tiles = [];
  for (let i = 0; i < frames.length; i++) {
    // Separate passes: sharp would otherwise reorder extend/extract.
    const padded = await sharp(frames[i].rgba, { raw: { width: W, height: H, channels: 4 } })
      .extend({ top: half, bottom: half, left: half, right: half, background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();
    const input = await sharp(padded)
      .extract({ left: Math.round(cx), top: Math.round(cy), width: half * 2, height: half * 2 })
      .resize(size, size, { kernel: 'lanczos3' })
      .png()
      .toBuffer();
    tiles.push({ input, left: i * size, top: 0 });
  }
  await removeStrips(join(OUT, 'fx'), key);
  await sharp({ create: { width: size * tiles.length, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(tiles)
    .png({ compressionLevel: 9 })
    .toFile(join(OUT, 'fx', `${key}@${tiles.length}x${ms}.png`));
  return `${tiles.length} frames of ${size}x${size}, ${ms} ms`;
}

async function processSheet(file, key, height) {
  const { frames, ms } = await gifFrames(file);
  const { width, height: srcH } = frames[0];
  // Shared bounding box of everything visible in any frame, so the frames stay aligned.
  let x0 = width,
    y0 = srcH,
    x1 = 0,
    y1 = 0;
  for (const f of frames) {
    const b = bbox(f.rgba, width, srcH);
    x0 = Math.min(x0, b.x0);
    y0 = Math.min(y0, b.y0);
    x1 = Math.max(x1, b.x1);
    y1 = Math.max(y1, b.y1);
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
  await removeStrips(join(OUT, 'fx'), key);
  await sharp({ create: { width: w * frames.length, height: h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(tiles)
    .png({ compressionLevel: 9 })
    .toFile(join(OUT, 'fx', `${key}@${frames.length}x${ms}.png`));
  return `${frames.length} frames of ${w}x${h}`;
}

await mkdir(join(OUT, 'characters'), { recursive: true });
await mkdir(join(OUT, 'fx'), { recursive: true });
await mkdir(join(OUT, 'weapons'), { recursive: true });
// Sources are optional: a missing file keeps the sprite already committed in packages/game-assets/assets.
const KEEP = '(no source file, keeping the current sprite)';
const log = (key, result) => console.log(`${key.padEnd(30)} ${result}`);

for (const [dir, entry] of Object.entries(characters)) {
  const { key, height, hold } = typeof entry === 'string' ? { key: entry } : entry;
  // First existing file of the given names (a general with an evolution names them *-before-evolve.gif).
  const pick = (...names) => names.map((n) => join(SRC, dir, n)).find((f) => existsSync(f));
  const idle = join(SRC, dir, 'idle.gif');
  const still = join(SRC, dir, 'character.png');
  const attack = pick('attack.gif', 'attack-before-evolve.gif');
  const effect = pick('effect.gif', 'effect-before-evolve.gif');
  if (existsSync(idle)) log(`${key}-idle`, await processCharacterAnim(idle, `${key}-idle`, key, height));
  else if (existsSync(still) && (!hold || existsSync(join(SRC, dir, hold)))) log(key, await processCharacter(still, key, height, hold));
  else log(key, KEEP);
  if (attack) log(`${key}-attack`, await processCharacterAnim(attack, `${key}-attack`, undefined, height));
  if (effect) log(`${key}-effect`, await processEffect(effect, `${key}-effect`));
  // After the signature weapon evolves: its attack and an extra effect played on top of the first one.
  const attackEvo = pick('attack-after-evolve.gif');
  if (attackEvo) log(`${key}-attack-evolved`, await processCharacterAnim(attackEvo, `${key}-attack-evolved`, undefined, height));
  const effectEvo = pick('effect-after-evolve.gif');
  if (effectEvo) log(`${key}-effect-evolved`, await processEffect(effectEvo, `${key}-effect-evolved`));
  // The manual ultimate skill.
  const ultimate = pick('ultimate.gif');
  if (ultimate) log(`${key}-ultimate`, await processEffect(ultimate, `${key}-ultimate`));
  // A second effect (a boss's ranged skill), drawn pointing right like a projectile effect.
  const effect2 = join(SRC, dir, 'effect2.gif');
  if (existsSync(effect2)) log(`${key}-effect2`, await processEffect(effect2, `${key}-effect2`));
}
for (const [key, width] of Object.entries(mapProps)) {
  const file = join(SRC, 'map', `${key}.png`);
  log(key, existsSync(file) ? await processProp(file, key, width) : KEEP);
}
{
  const file = join(SRC, 'map', 'ground.png');
  log('ground', existsSync(file) ? await processGround(file) : KEEP);
}
for (const [path, key] of Object.entries(weapons)) {
  const file = join(SRC, path);
  log(key, existsSync(file) ? await processWeapon(file, key) : KEEP);
}
for (const [path, { key, height }] of Object.entries(sheets)) {
  const file = join(SRC, path);
  log(key, existsSync(file) ? await processSheet(file, key, height) : KEEP);
}
