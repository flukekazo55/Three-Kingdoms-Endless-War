import type * as Phaser from 'phaser';

export interface ChibiSpec {
  skin: number;
  hair: number;
  armor: number;
  trim: number;
  headgear: 'turban' | 'helm' | 'hat' | 'topknot';
  headgearColor?: number;
  beard?: boolean;
  weapon: 'glaive' | 'spear' | 'fan' | 'staff' | 'saber';
  /** Overall size multiplier (bosses are bigger). */
  scale?: number;
}

/** Base texture size at scale 1. Feet sit at the bottom centre; renderers use origin (0.5, 0.9). */
export const CHIBI_W = 64;
export const CHIBI_H = 80;

/**
 * Placeholder "pre-rendered 3D" chibi: big head, compact body, soft highlight and baked shadow.
 * Replaced by real sprite sheets later (see docs/ASSET_PIPELINE.md); keys stay the same.
 */
export function drawChibi(g: Phaser.GameObjects.Graphics, c: ChibiSpec): { w: number; h: number } {
  const s = c.scale ?? 1;
  const X = (v: number) => v * s;
  const cx = X(32);

  // Baked ground shadow.
  g.fillStyle(0x000000, 0.22).fillEllipse(cx, X(74), X(38), X(10));

  // Weapon behind the body.
  drawWeapon(g, c, X);

  // Legs and body.
  g.fillStyle(0x3b2a20, 1).fillRoundedRect(X(24), X(60), X(7), X(12), X(3)).fillRoundedRect(X(33), X(60), X(7), X(12), X(3));
  g.fillStyle(c.armor, 1).fillRoundedRect(X(19), X(43), X(26), X(22), X(8));
  g.fillStyle(c.trim, 1).fillRect(X(19), X(55), X(26), X(4));
  g.fillStyle(0xffffff, 0.18).fillRoundedRect(X(21), X(45), X(10), X(8), X(4));
  // Arms.
  g.fillStyle(c.armor, 1).fillCircle(X(18), X(50), X(5)).fillCircle(X(46), X(50), X(5));
  g.fillStyle(c.skin, 1).fillCircle(X(46), X(55), X(3.5));

  // Head: hair back, face, eyes.
  g.fillStyle(c.hair, 1).fillCircle(cx, X(26), X(19));
  g.fillStyle(c.skin, 1).fillEllipse(cx, X(30), X(31), X(28));
  g.fillStyle(c.hair, 1).fillEllipse(cx, X(15), X(32), X(12)); // fringe
  g.fillStyle(0x1d1b2b, 1).fillEllipse(X(26), X(31), X(5), X(7)).fillEllipse(X(38), X(31), X(5), X(7));
  g.fillStyle(0xffffff, 1).fillCircle(X(27), X(29.5), X(1.4)).fillCircle(X(39), X(29.5), X(1.4));
  g.fillStyle(0xff8a8a, 0.45).fillCircle(X(22), X(37), X(3)).fillCircle(X(42), X(37), X(3));

  if (c.beard) {
    g.fillStyle(c.hair, 1).fillTriangle(X(23), X(39), X(41), X(39), cx, X(60));
  }

  const hg = c.headgearColor ?? c.trim;
  switch (c.headgear) {
    case 'turban':
      g.fillStyle(hg, 1).fillRoundedRect(X(14), X(14), X(36), X(7), X(3));
      g.fillTriangle(X(48), X(16), X(56), X(12), X(55), X(22));
      break;
    case 'helm':
      g.fillStyle(hg, 1).fillEllipse(cx, X(11), X(34), X(12));
      g.fillStyle(0xd94040, 1).fillTriangle(X(29), X(6), X(35), X(6), cx, X(0));
      break;
    case 'hat':
      g.fillStyle(hg, 1).fillRoundedRect(X(20), X(1), X(24), X(12), X(2));
      g.fillRect(X(16), X(11), X(32), X(3));
      break;
    case 'topknot':
      g.fillStyle(c.hair, 1).fillCircle(cx, X(5), X(5));
      g.fillStyle(hg, 1).fillRect(X(28), X(8), X(8), X(2));
      break;
  }

  // Soft key light from the top-left: the "pre-rendered 3D" look.
  g.fillStyle(0xffffff, 0.22).fillEllipse(X(24), X(18), X(12), X(7));
  return { w: Math.ceil(X(CHIBI_W)), h: Math.ceil(X(CHIBI_H)) };
}

function drawWeapon(g: Phaser.GameObjects.Graphics, c: ChibiSpec, X: (v: number) => number): void {
  const wood = 0x7a4a2a;
  switch (c.weapon) {
    case 'glaive':
      g.lineStyle(X(3), wood, 1).lineBetween(X(50), X(70), X(54), X(8));
      g.fillStyle(0xcfe8df, 1).fillTriangle(X(52), X(2), X(62), X(10), X(52), X(24));
      g.fillStyle(0x2f9e6a, 1).fillCircle(X(53), X(23), X(3));
      break;
    case 'spear':
      g.lineStyle(X(3), 0xe8e2d0, 1).lineBetween(X(50), X(72), X(54), X(6));
      g.fillStyle(0xdfe7f0, 1).fillTriangle(X(51), X(8), X(57), X(8), X(54), X(0));
      g.fillStyle(0xd94040, 1).fillCircle(X(54), X(11), X(2.5));
      break;
    case 'fan':
      g.fillStyle(0xf5f5f0, 1).fillTriangle(X(47), X(54), X(42), X(34), X(60), X(38));
      g.lineStyle(X(1), 0xb9b4a8, 1).lineBetween(X(47), X(54), X(51), X(36));
      break;
    case 'staff':
      g.lineStyle(X(3), wood, 1).lineBetween(X(50), X(72), X(52), X(10));
      g.fillStyle(0xffd23f, 1).fillCircle(X(52), X(9), X(5));
      break;
    case 'saber':
      g.lineStyle(X(3), 0xc9ced6, 1).lineBetween(X(47), X(56), X(57), X(36));
      break;
  }
}
