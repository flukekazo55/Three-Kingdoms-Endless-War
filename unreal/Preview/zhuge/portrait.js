import { CanvasTexture, SRGBColorSpace } from 'three';
import { paintedFace } from '../court';
import { tau, unit } from '../guan/forms';

export const neck = [553, 589, 15];

function expression(blink) {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 720;
  const p = canvas.getContext('2d');
  p.setTransform(2, 0, 0, 2, 400, -512);
  const path = (color, shape) => {
    p.fillStyle = color;
    p.fill(new Path2D(shape));
  };
  function oval(c, x, y, w, h) {
    p.fillStyle = c;
    p.beginPath();
    p.ellipse(x, y, w, h, 0, 0, tau);
    p.fill();
  }
  function wash(y, h, ...colors) {
    const g = p.createLinearGradient(0, y, 0, y + h);
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
    return g;
  }
  function glow(c, x, y, w, h) {
    p.save();
    p.translate(x, y);
    p.scale(w, h);
    const g = p.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, c);
    g.addColorStop(1, c.slice(0, 7) + '00');
    oval(g, 0, 0, 1, 1);
    p.restore();
  }
  p.fillStyle = wash(256, 360, '#9c5341', '#fcc39c', '#ec926b');
  p.fillRect(-200, 256, 400, 360);
  glow('#ffdab7', -8, 447, 191, 210);
  glow('#fff1d1', -16, 435, 161, 166);
  glow('#fff0d4', 34, 490, 125, 125);
  glow('#ffc1937a', -46, 353, 36, 67);
  glow('#ed956986', 0, 509, 11, 10);
  glow('#fffce7a5', -3, 501, 4, 5);
  for (const d of [-1, 1]) {
    p.save();
    p.scale(d, 1);
    glow('#ff936b70', 111, 509, 52, 40);
    glow('#ffd4b0bb', 108, 505, 32, 14);
    p.scale(0.89, 1);
    glow('#b7503a70', 89, 435, 67, 38);
    path(wash(381, 54, '#192519', '#544221', '#2b2115'), 'M32 439 Q42 422 70 415 L140 391 Q89 425 32 439');
    path('#b36652', 'M42 458 Q66 411 130 423 Q73 416 42 458');
    if (blink) path('#371717', 'M39 472 Q85 506 137 449 Q105 522 39 472');
    else {
      p.save();
      p.clip(new Path2D('M41 465 Q63 418 133 435 Q126 491 89 487 Q44 488 41 465'));
      p.fillStyle = wash(431, 52, '#734842', '#fff9ef', '#fff');
      p.fillRect(36, 423, 102, 76);
      oval('#152525', 82, 460, 30, 32);
      oval(wash(434, 58, '#061a1e', '#13574c', '#22b29d', '#a0ffda'), 82, 460, 28, 31);
      glow('#80ffe4', 82, 483, 24, 14);
      oval('#103e39', 81, 460, 11, 13);
      glow('#49b5c044', 83, 455, 29, 11);
      glow('#a1ffd080', 85, 480, 19, 6);
      oval('#ffffff', 82 - 17 * d, 450, 4.5, 5);
      oval('#afffed', 82 + 21 * d, 459, 2.8, 2.4);
      p.restore();
      path(
        wash(426, 50, '#291212', '#5a221c'),
        'M39 467 Q58 421 117 426 L145 432 Q139 437 138 444 Q129 474 108 481 Q127 470 124 442 Q66 431 39 467',
      );
      path('#290e12', 'M41 463 Q60 426 122 429 L138 433 L129 439 Q72 426 41 463');
    }
    p.restore();
  }
  p.translate(0, -6);
  p.scale(0.9, 1);
  path(wash(534, 44, '#832428', '#ca493d', '#ff9584'), 'M-35 538 Q0 532 35 538 C36 557 18 573 0 573 C-19 573 -36 557 -35 538');
  path(wash(551, 26, '#ee665d', '#ffab98'), 'M-26 559 Q0 542 26 559 Q0 585 -26 559');
  path('#fffdf4', 'M-27 538 Q0 535 27 538 Q6 547 -27 538');
  path('#fff1db', 'M-25 563 Q0 584 25 563 Q1 587 -25 563');
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return map;
}

export function zhugeFace() {
  return paintedFace(neck, expression);
}

// The upper locks sweep back to the knot. The centre lock is continuous across the widow's peak.
export function hair(s) {
  for (const d of [-1, 1]) {
    s.oval(0xffbb93, 550 + d * 160, 471, 26, 32, 52, 32, 0.45 * d, 28);
    s.oval(0xd98161, 550 + d * 163, 472, 45, 20, 34, 18, 0.41 * d);
    s.oval(0xf3a07d, 550 + d * 157, 482, 52, 19, 27, 14, 0.38 * d);
  }
  s.hair = true;
  s.loft(
    0x192518,
    [
      [130, 545, 8, -70, 9],
      [196, 547, 142, -63, 122],
      [309, 553, 208, -42, 188],
      [396, 553, 201, -32, 181],
      [494, 553, 148, -48, 139],
      [549, 553, 103, -43, 107],
      [563, 553, 1, -28, 15],
    ],
    undefined,
    48,
  );
  for (const d of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      s.stroke(
        0x24351c,
        [
          [518 + d * 12, 136, -94, 9],
          [537 + d * (28 + i * 22), 234, -194 + i * 20, 52],
          [553 + d * (31 + i * 37), 360, -211 + i * 22, 49],
          [553 + d * (26 + i * 32), 459 - i * 8, -163 + i * 24, 38],
          [553 + d * (16 + i * 28), 545 - i * 12, -80 + i * 20, 1],
        ],
        0.77,
        24,
        5,
        5,
      );
    }
    const locks = [
      [
        [95, 199, -54, 18],
        [161, 248, -24, 39],
        [187, 319, 29, 24],
        [187, 402, 43, 15],
        [182, 448, 50, 1],
      ],
      [
        [86, 179, -2, 22],
        [145, 233, 49, 49],
        [170, 312, 78, 40],
        [169, 385, 100, 29],
        [151, 432, 108, 3],
      ],
      [
        [70, 173, 4, 18],
        [125, 206, 82, 53],
        [160, 283, 109, 43],
        [165, 346, 126, 28],
        [132, 382, 147, 0],
      ],
      [
        [44, 162, 38, 19],
        [105, 205, 118, 56],
        [130, 271, 155, 47],
        [133, 312, 159, 21],
        [109, 344, 172, 1],
      ],
      [
        [29, 151, 71, 11],
        [74, 184, 146, 54],
        [102, 243, 173, 51],
        [94, 292, 195, 34],
        [80, 323, 198, 0.5],
      ],
      [
        [26, 164, 108, 9],
        [57, 200, 178, 52],
        [67, 251, 195, 50],
        [62, 287, 209, 31],
        [22, 322, 217, 0.4],
      ],
    ];
    for (const [i, points] of locks.entries()) {
      const strand = s.stroke(
        [0x19251d, 0x192b1d, 0x1f2f1c, 0x213819, 0x263917, 0x293a1b][i],
        points.map(([x, y, z, r]) => [553 + d * x, y, z, r]),
        0.84,
        32,
        6,
        i === 4 ? 8 : 6,
      );
      // A brushed highlight follows each lock around the temples.
      const { color, position } = strand.attributes;
      for (let j = 0; j < color.count; j++) {
        const y = neck[1] - position.getY(j) * unit;
        const sides = i === 4 ? 104 : 32;
        const a = ((j % (sides + 1)) / sides) * tau;
        const k = 0.86 + 0.65 * Math.exp(-(((y - 333 + i * 20) / 45) ** 2)) + 0.12 * Math.sin(15 * a + y * 0.02);
        color.setXYZ(j, color.getX(j) * k, color.getY(j) * k, color.getZ(j) * k);
      }
    }
    s.stroke(
      0x2f401e,
      [
        [553 + d * 158, 368, 88, 9],
        [553 + d * 141, 437, 116, 19],
        [553 + d * 141, 506, 122, 19],
        [553 + d * 138, 558, 155, 14],
        [553 + d * 113, 604, 226, 0.4],
      ],
      1.15,
      32,
      6,
      9,
    );
  }
  s.loft(
    0x33471d,
    [
      [141, 549, 1, 138, 2],
      [155, 552, 53, 153, 46],
      [186, 556, 77, 181, 62],
      [233, 559, 82, 208, 62],
      [278, 560, 55, 224, 37],
      [309, 561, 23, 225, 22],
      [329, 561, 0.4, 218, 1],
    ],
    ([x, y, z], a, v) => {
      const r = a * 10 + 0.47 * Math.sin(v * 4);
      const sheen = Math.exp(-(((y - 262) / 30) ** 2 + ((x - 545) / 46) ** 2));
      const strands = 0.19 * Math.cos(r) + 0.085 * Math.sin(a * 53 + 2 * v) + 0.061 * Math.cos(a * 82 - 2 * v);
      return [x, y, z + 1.75 * Math.cos(r) * Math.sin(Math.PI * v), (0.83 + 1.79 * sheen) * (1 + strands)];
    },
    144,
    6,
  );
  s.oval(0x709724, 518, 108, -75, 128, 92, 119, -0.25, 44);
  s.oval(0x415e16, 527, 97, -1, 106, 75, 66, -0.16, 36);
  s.oval(0xabc73e, 538, 78, 16, 104, 62, 72, -0.11, 46);
  s.hair = false;
  for (const h of [0, 17])
    s.stroke(h ? 0x4b8114 : 0x285711, [
      [421, 176 + h, 83, 11],
      [477, 137 + h, 137, 17],
      [544, 111 + h, 142, 16],
      [598, 126 + h, 140, 15],
      [647, 169 + h, 92, 7],
    ]);
  for (const [x, y, z, r] of [
    [446, 162, 188, 20],
    [484, 139, 155, 21],
    [546, 120, 159, 23],
    [602, 136, 147, 21],
    [631, 157, 188, 17],
  ])
    s.oval(0xf5b122, x, y, z, r, r, r, 0, 26);
  for (const [y, z, w, tipX, tipY] of [
    [205, -21, 34, 258, 291],
    [197, 7, 28, 295, 283],
    [166, 32, 37, 236, 183],
    [167, 62, 25, 301, 225],
    [181, 82, 19, 355, 223],
  ]) {
    s.stroke(
      0xfff6ee,
      [
        [435, 180, z - 28, 8],
        [397, y + 9, z, 23],
        [348, (y + tipY) * 0.55 + 13, z + 28, w],
        [tipX + 35, tipY + 13, z + 42, w * 0.61],
        [tipX, tipY, z + 46, 0.3],
      ],
      0.7,
      22,
      5,
    );
  }
}

export function forelock(s) {
  s.hair = true;
  s.stroke(
    0x779d27,
    [
      [533, 311, 258, 0.2],
      [513, 293, 274, 10],
      [496, 315, 271, 21],
      [511, 352, 270, 17],
      [522, 382, 257, 11],
      [515, 407, 249, 0.2],
    ],
    0.87,
    34,
    7,
    5,
  );
}

export function ribbons(s) {
  for (let i = 0; i < 2; i++) {
    s.stroke(
      i ? 0xa5c732 : 0x8fb82b,
      [
        [421, 174, -64, 17],
        [392, 250, -127, 31],
        [280 + 39 * i, 341, -156, 34],
        [215 + 85 * i, 436 + 47 * i, -110, 32],
      ],
      0.18,
      24,
      7,
    );
  }
}
