import { Rng } from '@tks/shared';
import type * as Phaser from 'phaser';
import { ART, ART_ANIM, FRAME } from './art';
import { drawChibi, type ChibiSpec } from './chibi';
import { generatePropTextures, PROPS } from './props';

/** Every texture key the game uses. Content configs reference these strings. */
export const CHIBIS: Record<string, ChibiSpec> = {
  'char-guan-yu': {
    skin: 0xc8553d,
    hair: 0x1b1b24,
    armor: 0x2f8f5b,
    trim: 0xe8c45a,
    headgear: 'helm',
    headgearColor: 0x2f8f5b,
    beard: true,
    weapon: 'glaive',
  },
  'char-zhao-yun': {
    skin: 0xf6d2b4,
    hair: 0x2b2230,
    armor: 0xe8edf2,
    trim: 0x4a7fd1,
    headgear: 'helm',
    headgearColor: 0xc9d3de,
    weapon: 'spear',
  },
  'char-zhuge-liang': {
    skin: 0xf6d2b4,
    hair: 0x2b2230,
    armor: 0xf4f1e6,
    trim: 0x5aa3a0,
    headgear: 'hat',
    headgearColor: 0x2b2b2b,
    weapon: 'fan',
  },
  'enemy-yt-soldier': {
    skin: 0xe9bf9a,
    hair: 0x3a2a1e,
    armor: 0x9c6b3e,
    trim: 0xf2c230,
    headgear: 'turban',
    headgearColor: 0xf2c230,
    weapon: 'saber',
  },
  'enemy-yt-zealot': {
    skin: 0xe9bf9a,
    hair: 0x3a2a1e,
    armor: 0xd9a63a,
    trim: 0x8a3b2e,
    headgear: 'turban',
    headgearColor: 0xf7d84a,
    weapon: 'staff',
  },
  'enemy-yt-armored': {
    skin: 0xe2b48f,
    hair: 0x2a2018,
    armor: 0x6f7682,
    trim: 0xf2c230,
    headgear: 'helm',
    headgearColor: 0x8a919c,
    weapon: 'glaive',
    scale: 1.25,
  },
  'boss-zhang-jiao': {
    skin: 0xead2b0,
    hair: 0xd9d9d9,
    armor: 0xf2c230,
    trim: 0x8a2a2a,
    headgear: 'topknot',
    headgearColor: 0xf2c230,
    beard: true,
    weapon: 'staff',
    scale: 2,
  },
};

export const TEXTURE_KEYS = [
  ...Object.keys(CHIBIS),
  ...Object.keys(ART),
  ...Object.keys(PROPS),
  'gem',
  'fx-slash',
  'fx-whirl',
  'fx-spear',
  'fx-bolt',
  'fx-wind',
  'fx-poof',
  'fx-px',
  'fx-digits',
  'ground',
  'shadow',
];

/** Queue real art for loading; call from a scene's preload(). */
export function loadArt(scene: Phaser.Scene): void {
  for (const [key, url] of Object.entries(ART)) if (key !== 'logo') scene.load.image(key, url); // the logo is a DOM <img>, not a texture
}

/**
 * Generates all placeholder textures at boot. No downloads, so the prototype runs offline and
 * the build stays tiny. When real art lands, BootScene loads an atlas with the same keys instead.
 */
export function generatePlaceholderTextures(scene: Phaser.Scene): void {
  // Split loaded strips into numbered frames ('0', '1', ...).
  for (const [key, { frames: n }] of Object.entries(ART_ANIM)) {
    if (!scene.textures.exists(key)) continue;
    const tex = scene.textures.get(key);
    const src = tex.getSourceImage();
    const fw = src.width / n;
    if (n > FRAME.length) console.warn(`${key}: ${n} frames, only the first ${FRAME.length} are used`);
    for (let i = 0; i < Math.min(n, FRAME.length); i++) tex.add(FRAME[i]!, 0, i * fw, 0, fw, src.height);
  }

  const g = scene.make.graphics({}, false);
  const bake = (key: string, w: number, h: number, draw: () => void) => {
    if (scene.textures.exists(key)) return; // real art wins
    g.clear();
    draw();
    g.generateTexture(key, w, h);
  };

  for (const [key, spec] of Object.entries(CHIBIS)) {
    if (scene.textures.exists(key)) continue; // real art already loaded under this key
    g.clear();
    const { w, h } = drawChibi(g, spec);
    g.generateTexture(key, w, h);
  }

  bake('gem', 16, 20, () => {
    g.fillStyle(0x3fa9f5, 1).fillTriangle(8, 0, 16, 9, 0, 9).fillTriangle(0, 9, 16, 9, 8, 20);
    g.fillStyle(0xffffff, 0.6).fillTriangle(8, 2, 11, 8, 5, 8);
  });

  bake('fx-slash', 128, 128, () => {
    // Crescent pointing right (angle 0); the renderer rotates and scales it.
    for (let i = 0; i < 6; i++) {
      g.lineStyle(14 - i * 2, 0xd8fff0, 0.18 + i * 0.12);
      g.beginPath();
      g.arc(64, 64, 52 - i, -1.3, 1.3, false);
      g.strokePath();
    }
  });

  bake('fx-whirl', 128, 128, () => {
    // Full-circle comet trail: brightest at angle 0 (where the weapon is), fading behind it.
    const segs = 32;
    for (let i = 0; i < segs; i++) {
      const t = i / segs;
      g.lineStyle(4 + 10 * t, 0xd8fff0, 0.05 + 0.6 * t);
      g.beginPath();
      g.arc(64, 64, 50, (t - 1) * Math.PI * 2, (t - 1 + 1 / segs) * Math.PI * 2 + 0.02, false);
      g.strokePath();
    }
  });

  bake('fx-spear', 40, 10, () => {
    g.fillStyle(0xe8e2d0, 1).fillRect(0, 4, 30, 2);
    g.fillStyle(0xdfe7f0, 1).fillTriangle(28, 0, 40, 5, 28, 10);
  });

  bake('fx-bolt', 24, 6, () => {
    g.fillStyle(0x7a4a2a, 1).fillRect(0, 2, 18, 2);
    g.fillStyle(0xc9ced6, 1).fillTriangle(16, 0, 24, 3, 16, 6);
  });

  bake('fx-wind', 48, 48, () => {
    g.fillStyle(0xcff6ff, 0.35).fillCircle(24, 24, 22);
    g.lineStyle(3, 0xffffff, 0.7);
    g.beginPath();
    g.arc(24, 24, 14, 0, 4.5, false);
    g.strokePath();
  });

  bake('fx-poof', 64, 48, () => {
    // soft cloud puff for enemy deaths
    for (const [x, y, r] of [
      [32, 28, 16],
      [18, 30, 11],
      [46, 30, 11],
      [24, 18, 10],
      [40, 18, 10],
    ] as const) {
      g.fillStyle(0xffffff, 0.85).fillCircle(x, y, r);
    }
    g.fillStyle(0xfff2c8, 0.9).fillCircle(28, 24, 6);
  });

  bake('fx-px', 2, 2, () => g.fillStyle(0xffffff, 1).fillRect(0, 0, 2, 2));

  // Damage numbers are built from these digit frames ('0'..'9'), so a hit never re-renders text. Drawn at 2x.
  if (!scene.textures.exists('fx-digits')) {
    const W = 30;
    const H = 38;
    const tex = scene.textures.createCanvas('fx-digits', W * 10, H);
    if (tex) {
      const ctx = tex.getContext();
      ctx.font = '900 30px "Arial Black", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#3a1608';
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 10; i++) {
        ctx.strokeText(String(i), i * W + W / 2, H / 2 + 1);
        ctx.fillText(String(i), i * W + W / 2, H / 2 + 1);
      }
      tex.refresh();
      for (let i = 0; i < 10; i++) tex.add(FRAME[i]!, 0, i * W, 0, W, H);
    }
  }

  bake('shadow', 32, 10, () => g.fillStyle(0x000000, 0.25).fillEllipse(16, 5, 32, 10));

  bake('ground', 256, 256, () => {
    const rng = new Rng(1234);
    g.fillStyle(0x86c86a, 1).fillRect(0, 0, 256, 256);
    for (let i = 0; i < 18; i++) {
      g.fillStyle(rng.next() < 0.5 ? 0x78b95e : 0x93d277, 0.6).fillEllipse(
        rng.range(0, 256),
        rng.range(0, 256),
        rng.range(30, 80),
        rng.range(16, 40),
      );
    }
    for (let i = 0; i < 70; i++) {
      const x = rng.range(4, 252);
      const y = rng.range(6, 252);
      g.fillStyle(0x5e9e4a, 0.9).fillTriangle(x - 3, y, x + 3, y, x + rng.range(-2, 2), y - rng.range(5, 9));
    }
    for (let i = 0; i < 8; i++) {
      // clover patches
      const x = rng.range(10, 246);
      const y = rng.range(10, 246);
      for (let k = 0; k < 3; k++) g.fillStyle(0x6fb85a, 0.9).fillCircle(x + Math.cos(k * 2.09) * 3, y + Math.sin(k * 2.09) * 3, 3);
    }
    for (let i = 0; i < 14; i++) {
      g.fillStyle(rng.next() < 0.5 ? 0xffffff : 0xf7a8c4, 1).fillCircle(rng.range(4, 252), rng.range(4, 252), 2);
    }
  });

  generatePropTextures(scene, g);
  g.destroy();
}
