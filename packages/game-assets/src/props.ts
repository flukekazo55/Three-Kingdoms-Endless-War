import type * as Phaser from 'phaser';

/**
 * Placeholder village props (docs/ENVIRONMENT_CONCEPT.md), drawn at boot. Each texture's feet sit `FOOT` px
 * above its bottom edge; a PNG with the same key in assets/ replaces it.
 */
export const PROP_FOOT = 6;

type G = Phaser.GameObjects.Graphics;
interface Pt {
  x: number;
  y: number;
}

// Phaser's typings ask for Vector2, but fillPoints/strokePoints only read x and y.
const v = (pts: Pt[]) => pts as unknown as Phaser.Math.Vector2[];

const WOOD = 0xd9a066;
const WOOD_DK = 0x9c6b3e;
const WALL = 0xfff3dc;
const ROOF = 0xc8553d;
const ROOF_DK = 0x9e3b2b;
const GOLD = 0xf2c230;
const JADE_TILE = 0x2f8f5b;
const STONE = 0xc9c1b0;
const STONE_DK = 0x9e9686;

const shadow = (g: G, cx: number, y: number, w: number) => g.fillStyle(0x1e3a14, 0.22).fillEllipse(cx, y, w, w * 0.28);

/** Curved-eave roof: the corners sweep up, the signature silhouette of the village. */
function roof(g: G, cx: number, top: number, halfW: number, depth: number, color: number, dark: number, trim: number) {
  const pts: Pt[] = [];
  const steps = 12;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = cx - halfW + t * halfW * 2;
    const curl = Math.pow(Math.abs(t - 0.5) * 2, 3) * depth * 0.45; // upturn at the ends
    pts.push({ x, y: top + depth - curl });
  }
  pts.push({ x: cx + halfW * 0.6, y: top }, { x: cx - halfW * 0.6, y: top });
  g.fillStyle(color, 1).fillPoints(v(pts), true);
  g.fillStyle(dark, 1).fillRect(cx - halfW * 0.6, top, halfW * 1.2, depth * 0.18);
  g.lineStyle(3, trim, 1).strokePoints(v(pts.slice(0, steps + 1)), false);
  // tile ridges
  g.lineStyle(2, dark, 0.5);
  for (let x = cx - halfW * 0.5; x <= cx + halfW * 0.5; x += 12)
    g.lineBetween(x, top + depth * 0.2, x + (x - cx) * 0.25, top + depth * 0.85);
}

function house(g: G, w: number, h: number, variant: number) {
  const cx = w / 2;
  const base = h - PROP_FOOT;
  shadow(g, cx, base, w * 0.9);
  g.fillStyle(STONE, 1).fillRoundedRect(cx - 80, base - 18, 160, 18, 4);
  g.fillStyle(WALL, 1).fillRect(cx - 72, base - 92, 144, 76);
  g.fillStyle(WOOD, 1)
    .fillRect(cx - 74, base - 94, 10, 78)
    .fillRect(cx + 64, base - 94, 10, 78)
    .fillRect(cx - 74, base - 60, 148, 6);
  g.fillStyle(WOOD_DK, 1).fillRoundedRect(cx - 16, base - 56, 32, 40, { tl: 14, tr: 14, bl: 0, br: 0 });
  // round lattice window
  g.fillStyle(WOOD, 1).fillCircle(cx - 42, base - 76, 13);
  g.fillStyle(0xffe3a0, 1).fillCircle(cx - 42, base - 76, 10);
  g.lineStyle(2, WOOD_DK, 1)
    .lineBetween(cx - 52, base - 76, cx - 32, base - 76)
    .lineBetween(cx - 42, base - 86, cx - 42, base - 66);
  // lantern
  g.fillStyle(ROOF, 1).fillEllipse(cx + 40, base - 70, 16, 20);
  g.fillStyle(GOLD, 1)
    .fillRect(cx + 36, base - 81, 8, 3)
    .fillRect(cx + 36, base - 61, 8, 3);
  roof(g, cx, base - 150, 100, 64, variant ? JADE_TILE : ROOF, variant ? 0x1f6b44 : ROOF_DK, GOLD);
}

function gate(g: G, w: number, h: number) {
  const cx = w / 2;
  const base = h - PROP_FOOT;
  shadow(g, cx - 70, base, 50);
  shadow(g, cx + 70, base, 50);
  for (const x of [cx - 70, cx + 70]) {
    g.fillStyle(STONE_DK, 1).fillRoundedRect(x - 14, base - 14, 28, 14, 3);
    g.fillStyle(ROOF, 1).fillRect(x - 9, base - 150, 18, 138);
    g.fillStyle(0xe06b52, 1).fillRect(x - 9, base - 150, 5, 138);
  }
  g.fillStyle(ROOF, 1).fillRect(cx - 92, base - 128, 184, 12);
  g.fillStyle(GOLD, 1).fillRoundedRect(cx - 26, base - 148, 52, 22, 4);
  g.fillStyle(ROOF_DK, 1).fillRoundedRect(cx - 21, base - 144, 42, 14, 3);
  roof(g, cx, base - 196, 116, 46, JADE_TILE, 0x1f6b44, GOLD);
}

function banner(g: G, w: number, h: number) {
  const base = h - PROP_FOOT;
  shadow(g, 10, base, 22);
  g.fillStyle(WOOD_DK, 1).fillRect(7, 8, 5, base - 8);
  g.fillStyle(GOLD, 1).fillCircle(9.5, 8, 5);
  const flag: Pt[] = [
    { x: 12, y: 16 },
    { x: w - 2, y: 18 },
    { x: w - 4, y: 70 },
    { x: (w + 12) / 2, y: 60 },
    { x: 12, y: 74 },
  ];
  g.fillStyle(0xd93b30, 1).fillPoints(v(flag), true);
  g.lineStyle(3, GOLD, 1).strokePoints(v(flag), true);
  g.fillStyle(GOLD, 1).fillCircle((w + 12) / 2, 38, 8);
  g.fillStyle(0xd93b30, 1).fillCircle((w + 12) / 2, 38, 4);
}

function puffTree(g: G, w: number, h: number, crown: number, crownLight: number, dots: number) {
  const cx = w / 2;
  const base = h - PROP_FOOT;
  shadow(g, cx, base, w * 0.75);
  g.fillStyle(WOOD_DK, 1).fillRoundedRect(cx - 7, base - 50, 14, 50, 5);
  const blobs: [number, number, number][] = [
    [0, -78, 34],
    [-28, -62, 26],
    [28, -62, 26],
    [-16, -100, 24],
    [18, -98, 24],
  ];
  for (const [dx, dy, r] of blobs) g.fillStyle(crown, 1).fillCircle(cx + dx, base + dy, r);
  for (const [dx, dy, r] of blobs) g.fillStyle(crownLight, 1).fillCircle(cx + dx - r * 0.25, base + dy - r * 0.3, r * 0.55);
  if (dots) for (let i = 0; i < 14; i++) g.fillStyle(dots, 1).fillCircle(cx - 40 + ((i * 37) % 80), base - 120 + ((i * 53) % 80), 3);
}

function pine(g: G, w: number, h: number) {
  const cx = w / 2;
  const base = h - PROP_FOOT;
  shadow(g, cx, base, w * 0.7);
  g.fillStyle(WOOD_DK, 1).fillRect(cx - 6, base - 34, 12, 34);
  for (let i = 0; i < 3; i++) {
    const y = base - 30 - i * 34;
    const r = 42 - i * 10;
    g.fillStyle(0x2f7a4a, 1).fillEllipse(cx, y, r * 2, 40);
    g.fillStyle(0x4c9e62, 1).fillEllipse(cx - r * 0.25, y - 8, r * 1.1, 18);
  }
}

function bamboo(g: G, w: number, h: number) {
  const base = h - PROP_FOOT;
  shadow(g, w / 2, base, w * 0.8);
  for (const [x, top] of [
    [16, 10],
    [32, 0],
    [48, 18],
    [24, 30],
  ] as const) {
    g.fillStyle(0x6fbf5a, 1).fillRect(x - 3, top, 6, base - top);
    g.fillStyle(0x4e9a42, 1);
    for (let y = top + 20; y < base; y += 24) g.fillRect(x - 4, y, 8, 3);
    g.fillStyle(0x8fd66f, 1)
      .fillEllipse(x + 9, top + 14, 18, 6)
      .fillEllipse(x - 9, top + 34, 18, 6);
  }
}

function hay(g: G, w: number, h: number) {
  const base = h - PROP_FOOT;
  shadow(g, w / 2, base, w);
  g.fillStyle(0xe8c56a, 1).fillEllipse(w / 2, base - 14, w - 4, 30);
  g.fillStyle(0xf5dc8e, 1).fillEllipse(w / 2 - 6, base - 20, w * 0.5, 12);
  g.fillStyle(WOOD_DK, 1).fillRect(w / 2 - 2, base - 28, 4, 28);
}

function jar(g: G, w: number, h: number) {
  const base = h - PROP_FOOT;
  shadow(g, w / 2, base, w);
  g.fillStyle(0x8a4a2e, 1).fillEllipse(w / 2, base - 14, w - 4, 28);
  g.fillStyle(0x6b3620, 1).fillRect(w / 2 - 7, base - 30, 14, 6);
  g.fillStyle(0xb06a46, 1).fillEllipse(w / 2 - 5, base - 18, 8, 10);
}

function fence(g: G, w: number, h: number) {
  const base = h - PROP_FOOT;
  shadow(g, w / 2, base, w);
  g.fillStyle(WOOD, 1)
    .fillRect(2, base - 26, w - 4, 6)
    .fillRect(2, base - 14, w - 4, 6);
  g.fillStyle(WOOD_DK, 1);
  for (let x = 6; x < w; x += 22) g.fillRoundedRect(x, base - 34, 8, 34, 3);
}

function flowers(g: G, w: number, h: number) {
  const pts = [
    [8, 10, 0xffffff],
    [20, 22, 0xf7a8c4],
    [34, 12, 0xffffff],
    [40, 26, 0xf7a8c4],
    [14, 28, 0xfff2a8],
  ] as const;
  g.fillStyle(0x5e9e4a, 0.8).fillEllipse(w / 2, h / 2 + 2, w - 4, h - 8);
  for (const [x, y, c] of pts) {
    g.fillStyle(c, 1);
    for (let a = 0; a < 5; a++) g.fillCircle(x + Math.cos(a * 1.257) * 2.5, y + Math.sin(a * 1.257) * 2.5, 2);
    g.fillStyle(0xf2c230, 1).fillCircle(x, y, 1.4);
  }
}

function stones(g: G) {
  for (const [x, y, r] of [
    [14, 22, 9],
    [32, 16, 11],
    [50, 24, 8],
    [26, 32, 6],
  ] as const) {
    g.fillStyle(STONE_DK, 1).fillEllipse(x, y + 2, r * 2.2, r * 1.4);
    g.fillStyle(STONE, 1).fillEllipse(x, y, r * 2, r * 1.2);
  }
}

function path(g: G, w: number, h: number) {
  g.fillStyle(0xd9c79a, 0.55).fillRoundedRect(0, 8, w, h - 16, 18);
  for (let i = 0; i < 5; i++) {
    const x = 14 + i * 25;
    const y = h / 2 + (i % 2 ? 7 : -6);
    g.fillStyle(STONE_DK, 1).fillEllipse(x, y + 2, 26, 15);
    g.fillStyle(0xe2dacb, 1).fillEllipse(x, y, 24, 13);
  }
}

/** key → [width, height, painter]. */
export const PROPS: Record<string, [number, number, (g: G, w: number, h: number) => void]> = {
  'prop-house': [210, 200, (g, w, h) => house(g, w, h, 0)],
  'prop-house-jade': [210, 200, (g, w, h) => house(g, w, h, 1)],
  'prop-gate': [250, 230, gate],
  'prop-banner': [52, 150, banner],
  'prop-tree-peach': [120, 160, (g, w, h) => puffTree(g, w, h, 0xf2a7bf, 0xfbd0dc, 0xffffff)],
  'prop-tree-round': [120, 160, (g, w, h) => puffTree(g, w, h, 0x4c9e52, 0x74c464, 0)],
  'prop-pine': [100, 150, pine],
  'prop-bamboo': [64, 150, bamboo],
  'prop-hay': [56, 46, hay],
  'prop-jar': [34, 40, jar],
  'prop-fence': [100, 46, fence],
  'decal-flowers': [48, 36, flowers],
  'decal-stones': [64, 42, stones],
  'decal-path': [128, 48, path],
};

export function generatePropTextures(scene: Phaser.Scene, g: G): void {
  for (const [key, [w, h, paint]] of Object.entries(PROPS)) {
    if (scene.textures.exists(key)) continue;
    g.clear();
    paint(g, w, h);
    g.generateTexture(key, w, h);
  }
}
