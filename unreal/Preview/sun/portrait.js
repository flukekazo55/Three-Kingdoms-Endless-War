import { CanvasTexture, SRGBColorSpace } from 'three';
import { paintedFace, facePaint } from '../court';

export const neck = [544, 589, 15];
const chestnut = 0x75331c,
  russet = 0x894123,
  dark = 0x522113;
const honey = 0xf7ac22,
  gilt = 0xffcf56;

export function sunFace() {
  return paintedFace(neck, expression);
}
function expression(blink) {
  const { canvas, p, wash, path, oval, glow } = facePaint();
  for (const d of [-1, 1]) {
    p.save();
    p.scale(d, 1);
    glow('#fb754476', 108, 505, 57, 44);
    glow('#9b3e3070', 78, 451, 65, 55);
    path(wash(389, 65, '#8f4623', '#491b0f'), 'M27 450 Q44 419 103 390 L99 398 Q112 395 129 404 Q94 413 27 450');
    path('#b86d4f', 'M36 461 Q62 424 117 430 Q61 430 36 461');
    if (blink) path('#48211b', 'M34 474 Q81 507 126 437 Q102 508 34 474');
    else {
      p.save();
      p.clip(new Path2D('M36 474 C43 445 81 431 117 440 Q111 496 76 493 Q43 493 36 474'));
      p.fillStyle = wash(438, 40, '#703939', '#fff6ef', '#fff');
      p.fillRect(28, 424, 110, 78);
      oval('#301b0f', 71, 464, 25, 29);
      oval(wash(439, 51, '#10140b', '#1b4704', '#75ba0a', '#e2fe56'), 71, 464, 23, 27);
      oval('#102200', 70, 462, 11, 15);
      glow('#dcff77', 76, 486, 17, 8);
      oval('#fff', 71 - 11 * d, 453, 3.7, 3.7);
      oval('#fbffee', 71 + 11 * d, 458, 2.2, 2.2);
      p.restore();
      path(
        wash(431, 55, '#210f0b', '#642619'),
        'M35 476 Q44 437 98 430 Q112 428 128 434 Q120 438 117 455 Q109 487 93 489 Q112 477 108 443 Q52 434 35 476',
      );
    }
    for (let i = 0; i < 3; i++) {
      const y = 506 + 14 * i;
      path('#984025', `M78 ${y} Q102 ${y - 4 + i * 4} ${131 - 6 * i} ${y - 10 + i * 10} Q108 ${y + i * 4} 78 ${y + 1}`);
    }
    path('#76251a', 'M-1 525 C18 530 33 531 42 520 Q39 536 0 528');
    p.restore();
  }
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return map;
}

export function hair(s) {
  for (const d of [-1, 1]) {
    s.oval(0xffb888, 544 + 161 * d, 479, 99, 35, 43, 37, 0.44 * d, 26);
    s.oval(0xd77a54, 544 + 171 * d, 480, 128, 18, 25, 10, 0.44 * d);
  }
  s.hair = true;
  s.oval(dark, 544, 359, -44, 196, 208, 168, 0, 46);
  for (const d of [-1, 1]) {
    const X = (x) => 544 + x * d;
    // Short swept locks form the mane, tapering behind the ears.
    for (let i = 0; i < 6; i++) {
      const y = 214 + 49 * i,
        span = [177, 203, 221, 231, 213, 177][i];
      s.stroke(
        i % 2 ? chestnut : dark,
        [
          [X(62), y + 18, -160, 16],
          [X(135), y + 28, -96, 34],
          [X(span), y - 8, -58, 0.2],
        ],
        0.84,
        24,
        6,
        5,
      );
    }
    for (let i = 4; i >= 0; i--) {
      const x = [202, 222, 248, 256, 229][i],
        y = [163, 222, 290, 350, 418][i],
        base = 245 + i * 46;
      s.stroke(
        i % 2 ? chestnut : russet,
        [
          [X(112), base + 40, 102, 16],
          [X(157), base + 28, 104, 41 - i * 5],
          [X(x - 34), base - 6, 82, 32 - i * 4],
          [X(x + 5), y - 16, 58, 0.3],
        ],
        0.87,
        26,
        6,
        9,
      );
    }
    for (let i = 2; i >= 0; i--) {
      const w = 27 + i * 44;
      s.stroke(
        i === 1 ? chestnut : russet,
        [
          [X(w + 16), 161 + i * 17, -21, 23],
          [X(w + 35), 217 + i * 13, 70, 56 - i * 3],
          [X(w + 35), 269 + i * 9, 136 - i * 15, 49],
          [X(w + 11), 339 + i * 3, 206 - i * 28, 0.2],
        ],
        0.76,
        26,
        6,
        11,
      );
    }
    s.stroke(
      chestnut,
      [
        [X(157), 371, 88, 22],
        [X(151), 419, 101, 14],
        [X(137), 480, 145, 0.2],
      ],
      0.68,
      22,
      6,
      6,
    );
  }
  s.stroke(
    chestnut,
    [
      [544, 151, -10, 29],
      [544, 210, 98, 67],
      [544, 276, 175, 59],
      [544, 352, 219, 0.1],
    ],
    0.68,
    24,
    6,
    12,
  );
  for (let i = -3; i <= 3; i++) {
    const dx = i * 42;
    s.stroke(
      i % 2 ? russet : chestnut,
      [
        [544, 160, -46, 16],
        [544 + dx, 265, -194 + Math.abs(dx) * 0.38, 58],
        [544 + dx, 379, -207 + Math.abs(dx) * 0.39, 51],
        [544 + dx * 1.43, 507 - Math.abs(dx) * 0.26, -104 + Math.abs(dx) * 0.45, 0.2],
      ],
      0.69,
      22,
      5,
      6,
    );
  }
  s.hair = false;
}
export function whiskers(s) {
  s.hair = true;
  for (const i of [-1, 1, 0])
    s.stroke(
      i ? chestnut : russet,
      [
        [544 + i * 25, 566, 186, 2],
        [544 + i * 13, 582, 193, 15],
        [544 + i * 6, 598, 181, 11],
        [544, 614, 165, 0.2],
      ],
      0.84,
      22,
      5,
      5,
    );
  s.hair = false;
}

// One chased tiger ornament appears on the diadem, belt and saber guard.
export function mask(s, x, y, z, k, paws = false) {
  const bead = (c, u, v, w, a, b, h, r = 0) => s.oval(c, x + u * k, y + v * k, z + w * k, a * k, b * k, h * k, r, 18);
  const relief = (c, pts) =>
    s.stroke(
      c,
      pts.map(([u, v, w, r]) => [x + u * k, y + v * k, z + w * k, r * k]),
      0.84,
      14,
      4,
    );
  bead(0xcf7613, 0, 8, -8, 97, 70, 38);
  bead(honey, 0, 0, 0, 91, 72, 53);
  for (const d of [-1, 1]) {
    bead(honey, 79 * d, -43, -7, 23, 40, 20, 0.76 * d);
    bead(0x9a4417, 83 * d, -46, 6, 12, 26, 9, 0.76 * d);
    bead(gilt, 86 * d, 10, 6, 17, 22, 17);
    bead(0x672807, 29 * d, -2, 47, 18, 16, 9, -0.32 * d);
    bead(gilt, 29 * d, -1, 53, 13, 11, 9);
    relief(gilt, [
      [58 * d, -17, 40, 2],
      [49 * d, -27, 49, 11],
      [32 * d, -22, 58, 11],
      [18 * d, -11, 61, 8],
      [14 * d, -20, 59, 2],
    ]);
    bead(gilt, 30 * d, 30, 50, 33, 23, 22, -0.14 * d);
    relief(dark, [
      [88 * d, -7, 18, 1],
      [77 * d, -5, 28, 6],
      [67 * d, -1, 35, 0.2],
    ]);
    relief(dark, [
      [86 * d, 17, 23, 0.3],
      [77 * d, 15, 30, 6],
      [66 * d, 13, 37, 0.2],
    ]);
    if (paws) {
      bead(honey, 70 * d, 54, 24, 24, 21, 20);
      for (let i = -1; i <= 1; i++) bead(gilt, (70 + 13 * i) * d, 65 - i * 3, 36, 9, 12, 10, -0.25 * d);
    }
  }
  bead(honey, 0, 51, 43, 32, 14, 16);
  bead(gilt, 0, 13, 61, 29, 17, 19);
  bead(0xa6580d, 0, 24, 74, 12, 7, 6);
  relief(dark, [
    [0, -68, 19, 2],
    [0, -51, 38, 5],
    [0, -32, 47, 1],
  ]);
  for (let i = 0; i < 3; i++) {
    const b = -61 + 12 * i,
      h = 29 + i * 8,
      w = 30 - 5 * i;
    relief(dark, [
      [-w, b, h - 6, 0.2],
      [0, b, h, 4],
      [w, b, h - 6, 0.2],
    ]);
  }
}
export function crown(s) {
  s.oval(0x9d1012, 544, 114, 20, 101, 86, 101, 0, 36);
  s.oval(honey, 544, 39, 14, 29, 26, 26);
  s.oval(0xd32419, 544, 77, 32, 87, 46, 84, 0, 32);
  s.oval(honey, 544, 157, 42, 114, 61, 116, 0, 36);
  mask(s, 544, 167, 145, 1.16, true);
}
