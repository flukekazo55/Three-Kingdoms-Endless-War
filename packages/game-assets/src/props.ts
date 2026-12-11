import { Rng } from '@tks/shared';
import type * as Phaser from 'phaser';
import { HIRES } from './art';

/**
 * Placeholder village props and ground (docs/ENVIRONMENT_CONCEPT.md), painted at boot on 2x canvases with
 * gradients so they read as soft 3D vinyl toys lit from the top-left, like the generals. A PNG with the same key
 * in assets/ replaces any of them. Each prop's feet sit `PROP_FOOT` px (1x) above its bottom edge.
 */
export const PROP_FOOT = 6;

type C = CanvasRenderingContext2D;
const RES = 2;

// Palette: warm, slightly saturated, never pure black outlines.
const WOOD = '#d9a066';
const WOOD_DK = '#8f5d34';
const WALL = '#fff6e4';
const WALL_SH = '#f0d9b5';
const ROOF = '#d65a43';
const ROOF_DK = '#8e3326';
const JADE = '#3aa66b';
const JADE_DK = '#1d6b43';
const GOLD = '#f7cf4a';
const GOLD_DK = '#b8862a';
const STONE = '#d8d1c2';
const STONE_DK = '#a39a88';

function lin(c: C, x0: number, y0: number, x1: number, y1: number, stops: [number, string][]): CanvasGradient {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}

/** Radial gradient whose bright centre sits up-left, as if lit from the top-left. */
function rad(c: C, x: number, y: number, r: number, stops: [number, string][]): CanvasGradient {
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}

/** Soft contact shadow, darker in the middle. */
function shadow(c: C, cx: number, y: number, w: number) {
  c.save();
  c.translate(cx, y);
  c.scale(1, 0.3);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, w / 2);
  g.addColorStop(0, 'rgba(20,50,15,0.38)');
  g.addColorStop(1, 'rgba(20,50,15,0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, w / 2, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

function rrect(c: C, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}

/** Glossy sphere: light top-left, shade bottom-right, optional specular dot. */
function ball(c: C, x: number, y: number, r: number, light: string, base: string, dark: string, spec = true) {
  c.fillStyle = rad(c, x, y, r * 1.15, [
    [0, light],
    [0.55, base],
    [1, dark],
  ]);
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  if (spec) {
    c.fillStyle = 'rgba(255,255,255,0.55)';
    c.beginPath();
    c.ellipse(x - r * 0.38, y - r * 0.45, r * 0.22, r * 0.14, -0.6, 0, Math.PI * 2);
    c.fill();
  }
}

/** Vertical cylinder (posts, trunks, pillars): lit on the left edge. */
function cylinder(c: C, x: number, y: number, w: number, h: number, light: string, base: string, dark: string, r = w / 2) {
  c.fillStyle = lin(c, x, 0, x + w, 0, [
    [0, base],
    [0.25, light],
    [0.6, base],
    [1, dark],
  ]);
  rrect(c, x, y, w, h, r);
  c.fill();
}

/** Curved-eave roof with rounded tile ribs; the corners sweep up into gold tips. */
function roof(c: C, cx: number, top: number, halfW: number, depth: number, color: string, dark: string) {
  const edge = (t: number) => top + depth - Math.pow(Math.abs(t - 0.5) * 2, 3) * depth * 0.5;
  const eave = () => {
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const x = cx - halfW + t * halfW * 2;
      if (i === 0) c.moveTo(x, edge(t));
      else c.lineTo(x, edge(t));
    }
  };
  c.beginPath();
  c.moveTo(cx - halfW * 0.62, top);
  c.lineTo(cx + halfW * 0.62, top);
  for (let i = 20; i >= 0; i--) {
    const t = i / 20;
    c.lineTo(cx - halfW + t * halfW * 2, edge(t));
  }
  c.closePath();
  c.fillStyle = lin(c, 0, top, 0, top + depth, [
    [0, color],
    [0.7, color],
    [1, dark],
  ]);
  c.fill();
  c.save();
  c.clip();
  for (let x = cx - halfW; x <= cx + halfW; x += 11) {
    c.fillStyle = lin(c, x, 0, x + 9, 0, [
      [0, 'rgba(255,255,255,0.28)'],
      [0.5, 'rgba(255,255,255,0.05)'],
      [1, 'rgba(0,0,0,0.18)'],
    ]);
    c.fillRect(x, top, 9, depth);
  }
  c.restore();
  c.fillStyle = lin(c, 0, top - 6, 0, top + 4, [
    [0, color],
    [1, dark],
  ]);
  rrect(c, cx - halfW * 0.66, top - 6, halfW * 1.32, 10, 5);
  c.fill();
  c.strokeStyle = GOLD;
  c.lineWidth = 3;
  c.beginPath();
  eave();
  c.stroke();
  ball(c, cx - halfW, edge(0) - 2, 4, '#fff3b0', GOLD, GOLD_DK, false);
  ball(c, cx + halfW, edge(1) - 2, 4, '#fff3b0', GOLD, GOLD_DK, false);
}

function lantern(c: C, x: number, y: number, r: number) {
  c.fillStyle = 'rgba(255,170,80,0.3)';
  c.beginPath();
  c.arc(x, y, r * 2, 0, Math.PI * 2);
  c.fill();
  c.save();
  c.translate(x, y);
  c.scale(0.85, 1);
  ball(c, 0, 0, r, '#ff9a7a', '#e2412e', '#8e1f16');
  c.restore();
  c.fillStyle = GOLD;
  c.fillRect(x - r * 0.5, y - r - 2, r, 3);
  c.fillRect(x - r * 0.5, y + r - 1, r, 3);
}

function plinth(c: C, x: number, y: number, w: number, h: number) {
  c.fillStyle = lin(c, 0, y, 0, y + h, [
    [0, '#ece6d8'],
    [1, STONE_DK],
  ]);
  rrect(c, x, y, w, h, Math.min(7, h / 2));
  c.fill();
}

function house(c: C, w: number, h: number, variant: number) {
  const cx = w / 2;
  const base = h - PROP_FOOT;
  shadow(c, cx + 8, base, w * 0.95);
  plinth(c, cx - 82, base - 20, 164, 20);
  c.fillStyle = lin(c, cx - 72, 0, cx + 72, 0, [
    [0, WALL],
    [0.7, WALL],
    [1, WALL_SH],
  ]);
  rrect(c, cx - 72, base - 96, 144, 80, 6);
  c.fill();
  cylinder(c, cx - 78, base - 100, 12, 84, '#f2c08a', WOOD, WOOD_DK, 4);
  cylinder(c, cx + 66, base - 100, 12, 84, '#f2c08a', WOOD, WOOD_DK, 4);
  c.fillStyle = lin(c, 0, base - 64, 0, base - 56, [
    [0, '#f2c08a'],
    [1, WOOD_DK],
  ]);
  rrect(c, cx - 78, base - 64, 156, 8, 4);
  c.fill();
  // arched door with a warm glow inside
  c.fillStyle = lin(c, 0, base - 58, 0, base - 18, [
    [0, '#6b3f22'],
    [1, '#3d2112'],
  ]);
  c.beginPath();
  c.moveTo(cx - 17, base - 18);
  c.lineTo(cx - 17, base - 42);
  c.arc(cx, base - 42, 17, Math.PI, 0);
  c.lineTo(cx + 17, base - 18);
  c.fill();
  c.fillStyle = 'rgba(255,190,110,0.35)';
  c.fillRect(cx - 12, base - 30, 24, 12);
  for (const wx of [cx - 46, cx + 46]) {
    c.fillStyle = rad(c, wx, base - 40, 16, [
      [0, '#fff1c4'],
      [1, '#e6a95a'],
    ]);
    c.beginPath();
    c.arc(wx, base - 40, 13, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = WOOD_DK;
    c.lineWidth = 3;
    c.stroke();
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(wx - 13, base - 40);
    c.lineTo(wx + 13, base - 40);
    c.moveTo(wx, base - 53);
    c.lineTo(wx, base - 27);
    c.stroke();
  }
  roof(c, cx, base - 152, 104, 58, variant ? JADE : ROOF, variant ? JADE_DK : ROOF_DK);
  lantern(c, cx - 58, base - 84, 8);
  lantern(c, cx + 58, base - 84, 8);
}

/** Lattice window glowing warm from inside. */
function latticeWindow(c: C, x: number, y: number, w: number, h: number) {
  c.fillStyle = lin(c, 0, y, 0, y + h, [
    [0, '#fff1c4'],
    [1, '#e6a95a'],
  ]);
  rrect(c, x, y, w, h, 4);
  c.fill();
  c.strokeStyle = WOOD_DK;
  c.lineWidth = 3;
  c.stroke();
  c.lineWidth = 1.5;
  c.beginPath();
  for (let i = 1; i < 3; i++) {
    c.moveTo(x + (w * i) / 3, y);
    c.lineTo(x + (w * i) / 3, y + h);
    c.moveTo(x, y + (h * i) / 3);
    c.lineTo(x + w, y + (h * i) / 3);
  }
  c.stroke();
}

/** Peach of longevity: the game's healing emblem. */
function peach(c: C, x: number, y: number, r: number) {
  c.fillStyle = JADE;
  c.beginPath();
  c.ellipse(x + r * 0.55, y - r * 0.95, r * 0.55, r * 0.28, -0.5, 0, Math.PI * 2);
  c.fill();
  ball(c, x, y, r, '#fff0f3', '#ff9fb6', '#d9577a');
}

/**
 * Healing inn: two storeys under jade roofs, a gold medicine gourd on the ridge, lanterns, a balcony, a curtained
 * doorway with the peach emblem, and wine jars by the steps. The doorstep is at the bottom centre.
 */
function inn(c: C, w: number, h: number) {
  const cx = w / 2;
  const base = h - PROP_FOOT;
  const LACQUER: [string, string, string] = ['#ff8a70', '#d1402c', '#7c1d13'];
  shadow(c, cx + 10, base, w * 0.98);

  // upper storey, drawn first so the lower roof skirt overlaps its foot
  c.fillStyle = lin(c, cx - 70, 0, cx + 70, 0, [
    [0, WALL],
    [0.7, WALL],
    [1, WALL_SH],
  ]);
  rrect(c, cx - 70, base - 200, 140, 64, 6);
  c.fill();
  for (const wx of [cx - 50, cx + 50]) {
    c.fillStyle = rad(c, wx, base - 168, 12, [
      [0, '#fff1c4'],
      [1, '#e6a95a'],
    ]);
    c.beginPath();
    c.arc(wx, base - 168, 10, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = WOOD_DK;
    c.lineWidth = 2.5;
    c.stroke();
  }
  // name plaque
  c.fillStyle = lin(c, 0, base - 190, 0, base - 160, [
    [0, '#fff0a8'],
    [0.5, GOLD],
    [1, GOLD_DK],
  ]);
  rrect(c, cx - 34, base - 190, 68, 30, 6);
  c.fill();
  c.fillStyle = lin(c, 0, base - 186, 0, base - 164, [
    [0, '#c8452f'],
    [1, '#8e2318'],
  ]);
  rrect(c, cx - 29, base - 186, 58, 22, 4);
  c.fill();
  c.fillStyle = '#ffe27a';
  c.font = 'bold 15px Georgia, serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('INN', cx, base - 174.5);
  for (const px of [cx - 76, cx + 64]) cylinder(c, px, base - 204, 12, 70, ...LACQUER, 4);
  roof(c, cx, base - 252, 108, 58, JADE, JADE_DK);
  // gold medicine gourd on the ridge
  ball(c, cx, base - 266, 8, '#fff3b0', GOLD, GOLD_DK);
  ball(c, cx, base - 278, 5.5, '#fff3b0', GOLD, GOLD_DK);
  c.fillStyle = '#d1402c';
  c.fillRect(cx - 4, base - 273, 8, 2.5);

  // ground storey
  plinth(c, cx - 108, base - 22, 216, 22);
  c.fillStyle = lin(c, cx - 98, 0, cx + 98, 0, [
    [0, WALL],
    [0.7, WALL],
    [1, WALL_SH],
  ]);
  rrect(c, cx - 98, base - 116, 196, 96, 6);
  c.fill();
  latticeWindow(c, cx - 84, base - 92, 40, 34);
  latticeWindow(c, cx + 44, base - 92, 40, 34);
  // doorway with warm light and a split jade curtain carrying the peach
  c.fillStyle = lin(c, 0, base - 100, 0, base - 22, [
    [0, '#6b3f22'],
    [0.6, '#4a2814'],
    [1, '#2e180b'],
  ]);
  rrect(c, cx - 24, base - 100, 48, 80, 4);
  c.fill();
  c.fillStyle = 'rgba(255,190,110,0.45)';
  c.fillRect(cx - 20, base - 56, 40, 34);
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? cx - 23 : cx + 1;
    c.fillStyle = lin(c, 0, base - 100, 0, base - 64, [
      [0, '#5fd08f'],
      [1, JADE_DK],
    ]);
    c.beginPath();
    c.moveTo(x0, base - 100);
    c.lineTo(x0 + 22, base - 100);
    c.lineTo(x0 + 22, base - 66);
    c.quadraticCurveTo(x0 + 11, base - 60, x0, base - 66);
    c.closePath();
    c.fill();
  }
  peach(c, cx, base - 84, 8);
  for (const px of [cx - 104, cx - 36, cx + 24, cx + 92]) cylinder(c, px, base - 120, 12, 100, ...LACQUER, 4);
  c.fillStyle = lin(c, 0, base - 124, 0, base - 114, [
    [0, '#f2c08a'],
    [1, WOOD_DK],
  ]);
  rrect(c, cx - 110, base - 124, 220, 10, 5);
  c.fill();
  // front steps
  plinth(c, cx - 38, base - 12, 76, 12);
  plinth(c, cx - 30, base - 22, 60, 10);

  // lower roof skirt and the balcony rail above it
  roof(c, cx, base - 150, 124, 34, JADE, JADE_DK);
  c.fillStyle = lin(c, 0, base - 166, 0, base - 160, [
    [0, '#f2c08a'],
    [1, WOOD_DK],
  ]);
  rrect(c, cx - 72, base - 166, 144, 6, 3);
  c.fill();
  for (let x = cx - 68; x <= cx + 64; x += 12) cylinder(c, x, base - 162, 5, 12, '#f6d29b', WOOD, WOOD_DK, 2);

  lantern(c, cx - 96, base - 180, 8);
  lantern(c, cx + 96, base - 180, 8);
  lantern(c, cx - 112, base - 96, 8);
  lantern(c, cx + 112, base - 96, 8);

  // wine jars by the steps
  for (const [jx, r] of [
    [cx + 56, 11],
    [cx + 76, 8],
  ] as const) {
    c.save();
    c.translate(jx, base - r - 1);
    c.scale(1, 1.08);
    ball(c, 0, 0, r, '#f6d29b', '#b0703c', '#5e3418');
    c.restore();
    c.fillStyle = '#d1402c';
    rrect(c, jx - r * 0.45, base - r * 1.5, r * 0.9, r * 0.8, 2);
    c.fill();
  }
}

/** Heal-area floor glow: jade light fading out, with a solid gold-jade rim at r = 60 (the area's edge). */
function healPad(c: C, w: number, h: number) {
  const cx = w / 2;
  const cy = h / 2;
  const g = c.createRadialGradient(cx, cy, 0, cx, cy, 62);
  g.addColorStop(0, 'rgba(140,255,170,0.5)');
  g.addColorStop(0.75, 'rgba(70,200,120,0.3)');
  g.addColorStop(1, 'rgba(40,160,90,0.05)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(cx, cy, 62, 0, Math.PI * 2);
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = 'rgba(29,107,67,0.6)';
  c.beginPath();
  c.arc(cx, cy, 60, 0, Math.PI * 2);
  c.stroke();
  c.lineWidth = 2;
  c.strokeStyle = '#d7ffcf';
  c.stroke();
}

/** Rune ring inside the heal area, spun slowly by the scene: dashes with gold diamonds and leaves at the quarters. */
function healRunes(c: C, w: number, h: number) {
  const cx = w / 2;
  const cy = h / 2;
  c.strokeStyle = 'rgba(247,207,74,0.85)';
  c.lineWidth = 2.5;
  c.setLineDash([10, 7]);
  c.beginPath();
  c.arc(cx, cy, 48, 0, Math.PI * 2);
  c.stroke();
  c.setLineDash([]);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const x = cx + Math.cos(a) * 48;
    const y = cy + Math.sin(a) * 48;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    if (k % 2 === 0) {
      c.fillStyle = '#7fe0a0';
      c.beginPath();
      c.ellipse(0, 0, 7, 3.5, Math.PI / 2, 0, Math.PI * 2);
      c.fill();
    } else {
      c.fillStyle = GOLD;
      c.beginPath();
      c.moveTo(0, -5);
      c.lineTo(4, 0);
      c.lineTo(0, 5);
      c.lineTo(-4, 0);
      c.closePath();
      c.fill();
    }
    c.restore();
  }
}

/** Rising "+" spark shown while the player heals. */
function healSpark(c: C, w: number, h: number) {
  const cx = w / 2;
  const cy = h / 2;
  const g = c.createRadialGradient(cx, cy, 0, cx, cy, w / 2);
  g.addColorStop(0, 'rgba(180,255,190,0.7)');
  g.addColorStop(1, 'rgba(80,220,120,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#ffffff';
  rrect(c, cx - 1.5, cy - 5, 3, 10, 1.5);
  c.fill();
  rrect(c, cx - 5, cy - 1.5, 10, 3, 1.5);
  c.fill();
}

function gate(c: C, w: number, h: number) {
  const cx = w / 2;
  const base = h - PROP_FOOT;
  shadow(c, cx + 8, base, w * 0.95);
  for (const px of [cx - 92, cx + 76]) {
    plinth(c, px - 6, base - 14, 28, 14);
    cylinder(c, px, base - 160, 16, 148, '#ff8a70', '#d1402c', '#7c1d13');
    ball(c, px + 8, base - 162, 9, '#fff3b0', GOLD, GOLD_DK);
  }
  c.fillStyle = lin(c, 0, base - 140, 0, base - 126, [
    [0, '#ff8a70'],
    [1, '#7c1d13'],
  ]);
  rrect(c, cx - 104, base - 140, 208, 14, 7);
  c.fill();
  c.fillStyle = lin(c, 0, base - 124, 0, base - 96, [
    [0, '#fff0a8'],
    [0.5, GOLD],
    [1, GOLD_DK],
  ]);
  rrect(c, cx - 32, base - 124, 64, 28, 6);
  c.fill();
  c.fillStyle = '#9e3b2b';
  rrect(c, cx - 24, base - 118, 48, 16, 3);
  c.fill();
  roof(c, cx, base - 214, 126, 62, JADE, JADE_DK);
}

function banner(c: C, w: number, h: number) {
  const base = h - PROP_FOOT;
  shadow(c, 12, base, 30);
  cylinder(c, 8, 12, 8, base - 12, '#f6d29b', WOOD, WOOD_DK);
  ball(c, 12, 10, 6, '#fff3b0', GOLD, GOLD_DK);
  const top = 20;
  const bottom = 104;
  c.beginPath();
  c.moveTo(16, top);
  c.bezierCurveTo(30, top - 4, 40, top + 6, w - 4, top + 2);
  c.lineTo(w - 6, bottom - 10);
  c.lineTo((w + 16) / 2 + 4, bottom);
  c.lineTo(16, bottom - 8);
  c.closePath();
  c.fillStyle = lin(c, 16, 0, w, 0, [
    [0, '#f05a45'],
    [0.5, '#d33a2a'],
    [1, '#8e2318'],
  ]);
  c.fill();
  c.strokeStyle = GOLD;
  c.lineWidth = 3;
  c.stroke();
  ball(c, (w + 16) / 2, 56, 10, '#fff3b0', GOLD, GOLD_DK);
}

function puffTree(c: C, w: number, h: number, light: string, base: string, dark: string, dots: string | null) {
  const cx = w / 2;
  const foot = h - PROP_FOOT;
  shadow(c, cx + 8, foot, w * 0.85);
  cylinder(c, cx - 9, foot - 64, 18, 64, '#d29a66', '#9c6b3e', '#5e3b1e', 7);
  const puffs: [number, number, number][] = [
    [cx - 30, 70, 30],
    [cx + 30, 72, 30],
    [cx, 82, 34],
    [cx - 18, 46, 30],
    [cx + 20, 44, 30],
    [cx, 30, 28],
  ];
  for (const [x, y, r] of puffs) ball(c, x, y, r, light, base, dark, false);
  // one shared highlight so the crown reads as a single soft volume
  c.fillStyle = 'rgba(255,255,255,0.35)';
  c.beginPath();
  c.ellipse(cx - 22, 30, 16, 9, -0.5, 0, Math.PI * 2);
  c.fill();
  if (dots) {
    const rng = new Rng(7);
    for (let i = 0; i < 16; i++) {
      const a = rng.next() * Math.PI * 2;
      const d = rng.range(6, 48);
      ball(c, cx + Math.cos(a) * d, 58 + Math.sin(a) * d * 0.75, 3.2, '#ffffff', dots, '#d9789a', false);
    }
  }
}

function pine(c: C, w: number, h: number) {
  const cx = w / 2;
  const foot = h - PROP_FOOT;
  shadow(c, cx + 6, foot, w * 0.8);
  cylinder(c, cx - 7, foot - 30, 14, 30, '#d29a66', '#9c6b3e', '#5e3b1e', 5);
  const tiers: [number, number, number][] = [
    [foot - 26, 46, 44],
    [foot - 60, 38, 40],
    [foot - 92, 28, 36],
  ];
  for (const [y, half, tall] of tiers) {
    c.beginPath();
    c.moveTo(cx, y - tall);
    c.quadraticCurveTo(cx + half * 0.5, y - tall * 0.5, cx + half, y);
    c.quadraticCurveTo(cx, y + 10, cx - half, y);
    c.quadraticCurveTo(cx - half * 0.5, y - tall * 0.5, cx, y - tall);
    c.fillStyle = lin(c, cx - half, 0, cx + half, 0, [
      [0, '#7fd08a'],
      [0.45, '#3f9c55'],
      [1, '#1f5c33'],
    ]);
    c.fill();
  }
}

function bamboo(c: C, w: number, h: number) {
  const foot = h - PROP_FOOT;
  shadow(c, w / 2 + 4, foot, w * 0.95);
  const stalks: [number, number][] = [
    [14, 132],
    [30, 146],
    [46, 124],
  ];
  for (const [x, tall] of stalks) {
    cylinder(c, x - 5, foot - tall, 10, tall, '#c7f0a0', '#7cc25a', '#3e7a2c', 4);
    for (let y = foot - tall + 20; y < foot - 6; y += 24) {
      c.fillStyle = '#3e7a2c';
      rrect(c, x - 6, y, 12, 3, 1.5);
      c.fill();
    }
    for (let k = 0; k < 2; k++) {
      const ly = foot - tall + 14 + k * 34;
      const dir = k % 2 ? 1 : -1;
      c.fillStyle = lin(c, x, ly, x + dir * 20, ly, [
        [0, '#9be07a'],
        [1, '#3e8a35'],
      ]);
      c.beginPath();
      c.ellipse(x + dir * 12, ly, 13, 4.5, dir * 0.5, 0, Math.PI * 2);
      c.fill();
    }
  }
}

function hay(c: C, w: number, h: number) {
  const foot = h - PROP_FOOT;
  shadow(c, w / 2 + 3, foot, w);
  c.fillStyle = rad(c, w / 2, foot - 14, 30, [
    [0, '#ffe9a0'],
    [0.6, '#e8bc4e'],
    [1, '#a8771f'],
  ]);
  c.beginPath();
  c.ellipse(w / 2, foot - 16, 25, 18, 0, Math.PI, 0);
  c.lineTo(w / 2 + 25, foot - 4);
  c.ellipse(w / 2, foot - 4, 25, 6, 0, 0, Math.PI);
  c.fill();
  c.strokeStyle = 'rgba(140,90,20,0.45)';
  c.lineWidth = 1.5;
  for (let i = -3; i <= 3; i++) {
    c.beginPath();
    c.moveTo(w / 2 + i * 7, foot - 32 + Math.abs(i) * 3);
    c.lineTo(w / 2 + i * 7.5, foot - 4);
    c.stroke();
  }
  c.fillStyle = '#c0392b';
  c.fillRect(w / 2 - 25, foot - 15, 50, 4);
}

function jar(c: C, w: number, h: number) {
  const foot = h - PROP_FOOT;
  const cx = w / 2;
  shadow(c, cx + 2, foot, w * 0.9);
  c.save();
  c.translate(cx, foot - 15);
  c.scale(1, 1.1);
  ball(c, 0, 0, 14, '#bfe7ff', '#3d7fbf', '#1c3f66');
  c.restore();
  c.fillStyle = lin(c, cx - 7, 0, cx + 7, 0, [
    [0, '#5b9ad6'],
    [1, '#1c3f66'],
  ]);
  rrect(c, cx - 7, foot - 34, 14, 6, 2);
  c.fill();
  c.fillStyle = '#e2412e';
  rrect(c, cx - 6, foot - 20, 12, 10, 2);
  c.fill();
}

function fence(c: C, w: number, h: number) {
  const foot = h - PROP_FOOT;
  shadow(c, w / 2 + 4, foot, w);
  c.fillStyle = lin(c, 0, foot - 30, 0, foot - 22, [
    [0, '#f2c08a'],
    [1, WOOD_DK],
  ]);
  rrect(c, 4, foot - 30, w - 8, 7, 3.5);
  c.fill();
  rrect(c, 4, foot - 16, w - 8, 7, 3.5);
  c.fill();
  for (let x = 6; x < w - 4; x += 22) cylinder(c, x, foot - 38, 10, 38, '#f6d29b', WOOD, WOOD_DK, 5);
}

function flower(c: C, x: number, y: number, r: number, petal: string) {
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
    ball(c, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, r * 0.75, '#ffffff', petal, petal, false);
  }
  ball(c, x, y, r * 0.55, '#fff7c0', '#f2c230', '#b8862a', false);
}

function flowers(c: C, w: number, h: number) {
  const rng = new Rng(11);
  for (let i = 0; i < 6; i++) {
    const x = rng.range(8, w - 8);
    const y = rng.range(10, h - 8);
    c.fillStyle = 'rgba(40,110,40,0.5)';
    c.beginPath();
    c.ellipse(x + 2, y + 3, 5, 2, 0, 0, Math.PI * 2);
    c.fill();
    flower(c, x, y, 3.2, rng.next() < 0.5 ? '#ffd2e0' : '#ffffff');
  }
}

function stones(c: C, _w: number, h: number) {
  const rocks: [number, number, number][] = [
    [18, h * 0.6, 13],
    [40, h * 0.5, 10],
    [52, h * 0.72, 7],
  ];
  for (const [x, y, r] of rocks) {
    c.fillStyle = 'rgba(20,50,15,0.25)';
    c.beginPath();
    c.ellipse(x + 3, y + r * 0.55, r, r * 0.35, 0, 0, Math.PI * 2);
    c.fill();
    c.save();
    c.translate(x, y);
    c.scale(1, 0.72);
    ball(c, 0, 0, r, '#ffffff', STONE, STONE_DK);
    c.restore();
  }
}

function path(c: C, w: number, h: number) {
  const rng = new Rng(5);
  for (let x = 10; x < w - 6; x += 22) {
    const y = h / 2 + rng.range(-5, 5);
    c.fillStyle = 'rgba(20,50,15,0.2)';
    c.beginPath();
    c.ellipse(x + 2, y + 4, 11, 5, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = rad(c, x, y, 13, [
      [0, '#f6f1e6'],
      [0.6, STONE],
      [1, STONE_DK],
    ]);
    c.beginPath();
    c.ellipse(x, y, 10, 7, rng.range(-0.3, 0.3), 0, Math.PI * 2);
    c.fill();
  }
}

/** Seamless grass: soft light and shade blobs, two-tone tufts and tiny flowers, each wrapped at the edges. */
function ground(c: C, w: number, h: number) {
  const rng = new Rng(1234);
  c.fillStyle = '#8bae66';
  c.fillRect(0, 0, w, h);
  const wrap = (x: number, y: number, r: number, draw: (x: number, y: number) => void) => {
    for (const dx of [-w, 0, w])
      for (const dy of [-h, 0, h]) if (x + dx > -r && x + dx < w + r && y + dy > -r && y + dy < h + r) draw(x + dx, y + dy);
  };
  for (let i = 0; i < 68; i++) {
    const x = rng.range(0, w);
    const y = rng.range(0, h);
    const r = rng.range(22, 92);
    const bright = rng.next() < 0.5;
    wrap(x, y, r, (px, py) => {
      const g = c.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, bright ? 'rgba(198,216,136,0.29)' : 'rgba(58,107,44,0.24)'); // shade stays faint: the tile repeats
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.fillRect(px - r, py - r, r * 2, r * 2);
    });
  }
  for (let i = 0; i < 1550; i++) {
    const x = rng.range(0, w);
    const y = rng.range(0, h);
    const r = rng.range(0.45, 1.4);
    const light = rng.next() < 0.5;
    wrap(x, y, r + 1, (px, py) => {
      c.fillStyle = light ? 'rgba(219,226,155,0.16)' : 'rgba(47,79,39,0.16)';
      c.fillRect(px, py, r, r * 0.7);
    });
  }
  for (let i = 0; i < 205; i++) {
    const x = rng.range(0, w);
    const y = rng.range(0, h);
    const s = rng.range(0.8, 1.3);
    wrap(x, y, 12, (px, py) => {
      c.fillStyle = lin(c, 0, py - 9 * s, 0, py, [
        [0, '#b0bf78'],
        [1, '#6b924d'],
      ]);
      for (let k = -1; k <= 1; k++) {
        c.beginPath();
        c.moveTo(px + k * 3 - 2, py);
        c.quadraticCurveTo(px + k * 4, py - 6 * s, px + k * 5, py - 9 * s);
        c.quadraticCurveTo(px + k * 3, py - 4 * s, px + k * 3 + 2, py);
        c.fill();
      }
    });
  }
  for (let i = 0; i < 26; i++) {
    const x = rng.range(0, w);
    const y = rng.range(0, h);
    const r = rng.next();
    const petal = r < 0.4 ? '#dbd9aa' : r < 0.75 ? '#dba1a6' : '#dcc480';
    wrap(x, y, 6, (px, py) => flower(c, px, py, 2, petal));
  }
}

export const PROPS: Record<string, [number, number, (c: C, w: number, h: number) => void]> = {
  'prop-house': [210, 200, (c, w, h) => house(c, w, h, 0)],
  'prop-house-jade': [210, 200, (c, w, h) => house(c, w, h, 1)],
  'prop-gate': [250, 230, gate],
  'prop-inn': [260, 292, inn],
  'decal-heal': [128, 128, healPad],
  'decal-heal-runes': [128, 128, healRunes],
  'fx-heal': [16, 16, healSpark],
  'prop-banner': [52, 150, banner],
  'prop-tree-peach': [120, 160, (c, w, h) => puffTree(c, w, h, '#ffe1ea', '#f2a7bf', '#c9708e', '#ffffff')],
  'prop-tree-round': [120, 160, (c, w, h) => puffTree(c, w, h, '#b6ef8f', '#5fb85a', '#2c6e34', null)],
  'prop-pine': [100, 150, pine],
  'prop-bamboo': [64, 150, bamboo],
  'prop-hay': [56, 46, hay],
  'prop-jar': [34, 40, jar],
  'prop-fence': [100, 46, fence],
  'decal-flowers': [48, 36, flowers],
  'decal-stones': [64, 42, stones],
  'decal-path': [128, 48, path],
};

/** Ground tile, painted like the props; kept apart from PROPS because it isn't placed as a decoration. */
const GROUND: [number, number, (c: C, w: number, h: number) => void] = [512, 512, ground]; // large, so the repeat is hard to spot

/** Paints every prop and the ground that real art hasn't supplied. Textures are 2x and marked in HIRES. */
export function generatePropTextures(scene: Phaser.Scene): void {
  for (const [key, [w, h, paint]] of [...Object.entries(PROPS), ['ground', GROUND] as const]) {
    if (scene.textures.exists(key)) continue;
    const tex = scene.textures.createCanvas(key, w * RES, h * RES);
    if (!tex) continue;
    const c = tex.getContext();
    c.scale(RES, RES);
    c.lineJoin = 'round';
    paint(c, w, h);
    tex.refresh();
    HIRES.add(key);
  }
}
