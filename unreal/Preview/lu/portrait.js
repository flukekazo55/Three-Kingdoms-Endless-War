import { CanvasTexture, SRGBColorSpace } from 'three';
import { paintedFace, facePaint } from '../court';
import { curve } from '../guan/forms';

export const neck = [544, 589, 15];
const gold = 0xf4ad32,
  light = 0xffcf62,
  cobalt = 0x293e91,
  ink = 0x141638;
const amber = 0x99421e,
  chestnut = 0x702913;

export function luFace() {
  return paintedFace(neck, (blink) => {
    const { canvas, p, wash, path, oval, glow } = facePaint();
    for (const d of [-1, 1]) {
      p.save();
      p.scale(d, 1);
      glow('#c54e3b66', 110, 495, 45, 39);
      glow('#a0362c8f', 75, 431, 81, 54);
      path(wash(398, 49, '#9b5026', '#431509'), 'M17 449 Q33 428 110 399 L104 406 L120 403 Q107 415 45 444 Q24 452 17 449');
      if (blink) path('#440c10', 'M27 466 L121 439 Q84 469 27 466');
      else {
        p.save();
        p.clip(new Path2D('M27 463 Q63 444 115 432 Q100 487 65 476 Q44 477 27 463'));
        p.fillStyle = wash(434, 39, '#7c292c', '#fff1dd', '#fff');
        p.fillRect(25, 423, 110, 65);
        oval('#420406', 67, 452, 23, 27);
        oval(wash(437, 40, '#25050d', '#a70403', '#fb1709', '#ffc14d'), 67, 452, 20, 25);
        oval('#200309', 66, 451, 10, 15);
        glow('#ff9742', 64, 471, 13, 6);
        oval('#fff', 66 - 11 * d, 452, 4.8, 2.8);
        oval('#fff6cb', 69 + 10 * d, 462, 2, 2);
        p.restore();
        path('#30080a', 'M25 465 Q43 445 98 430 L126 420 Q111 467 87 473 L105 440 Q56 448 25 465');
        path('#81291c', 'M34 469 Q72 487 94 469 Q73 490 34 469');
      }
      p.restore();
    }
    path('#8e3821', 'M-25 537 Q-1 525 25 537 Q0 530 -25 537');
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    return map;
  });
}

// The visor, cheek guards and crest stay rigid while the two red streamers swing behind them.
export function hair(s) {
  s.oval(ink, 544, 357, -31, 202, 209, 161, 0, 44);
  s.oval(cobalt, 544, 309, -34, 217, 204, 191, 0, 48);
  s.hair = true;
  for (let i = -3; i <= 3; i++) {
    const dx = i * 43;
    s.stroke(
      chestnut,
      [
        [544 + dx, 340, -155, 22],
        [544 + dx, 448, -189 + Math.abs(dx) * 0.36, 46],
        [544 + dx * 1.26, 541 - Math.abs(dx) * 0.22, -152 + Math.abs(dx) * 0.37, 0.3],
      ],
      0.77,
      24,
      5,
      6,
    );
  }
  s.hair = false;
  s.edge(gold, (t) => [544 + 213 * Math.sin((t - 0.5) * 3.3), 370 - 20 * Math.cos(t * 6.28), -30 - 184 * Math.cos((t - 0.5) * 3.3)], 9, 46);
  for (const d of [-1, 1]) {
    const x = (u) => 544 + d * u;
    s.oval(cobalt, x(161), 384, 90, 53, 129, 63, -d * 0.15, 34);
    s.stroke(
      gold,
      [
        [x(207), 423, 118, 1],
        [x(175), 492, 153, 18],
        [x(139), 513, 161, 16],
        [x(129), 484, 173, 11],
        [x(152), 428, 164, 12],
        [x(184), 358, 153, 7],
      ],
      0.8,
      24,
    );
    s.stroke(
      cobalt,
      [
        [x(142), 498, 165, 9],
        [x(162), 450, 158, 23],
        [x(183), 395, 137, 25],
        [x(187), 357, 104, 4],
      ],
      0.82,
      22,
    );
    s.stroke(
      gold,
      [
        [x(124), 398, 183, 9],
        [x(168), 392, 172, 12],
        [x(187), 358, 164, 12],
        [x(166), 337, 165, 10],
        [x(150), 354, 171, 6],
        [x(158), 365, 179, 0.2],
      ],
      0.9,
      20,
    );
    s.stroke(
      gold,
      [
        [x(198), 391, 101, 8],
        [x(221), 302, 66, 9],
        [x(215), 215, 41, 0.2],
      ],
      0.78,
    );
    s.stroke(
      light,
      [
        [x(21), 449, 224, 3],
        [x(60), 424, 213, 13],
        [x(105), 394, 190, 18],
        [x(141), 397, 168, 12],
      ],
      0.75,
    );
    s.hair = true;
    for (let i = 0; i < 5; i++) {
      const y = 249 + i * 61;
      s.stroke(
        i % 2 ? chestnut : amber,
        [
          [x(111), y - 27, -118, 19],
          [x(165), y, -94, 44],
          [x(215 - i * 7), y + 14, -48, 28],
          [x(257 - i * 13), y - 11, -18, 0.3],
        ],
        0.84,
        22,
        5,
        6,
      );
    }
    for (let i = 0; i < 3; i++) {
      const y = 255 + i * 28;
      s.stroke(
        i === 1 ? amber : chestnut,
        [
          [x(70), y + 16, 110, 22],
          [x(120), y + 8, 149, 47],
          [x(167), y - 30, 137, 34],
          [x(169 + i * 21), y - 95, 107, 0.2],
        ],
        0.8,
        26,
        5,
        9,
      );
    }
    for (let i = 0; i < 2; i++) {
      const u = 60 + i * 45;
      s.stroke(
        i ? chestnut : amber,
        [
          [x(u - 35), 229, 149, 12],
          [x(u - 1), 294, 191 - i * 24, 39],
          [x(u + 24), 351, 203 - i * 25, 32 - i * 10],
          [x(u + 14), 438 - 43 * i, 219 - i * 29, 0.2],
        ],
        0.78,
        24,
        6,
        8,
      );
    }
    s.hair = false;
  }
  s.hair = true;
  s.stroke(
    amber,
    [
      [529, 246, 171, 18],
      [533, 308, 212, 55],
      [538, 390, 244, 45],
      [552, 484, 264, 0.2],
    ],
    0.73,
    26,
    7,
    10,
  );
  s.hair = false;
  for (const d of [-1, 1]) {
    const x = (u) => 544 + d * u;
    const shield = (u, v) => {
      const [y, w, z] = curve(
        [
          [127, 0.1, 160],
          [176, 74, 170],
          [265, 84, 218],
          [310, 64, 259],
          [355, 0.1, 288],
        ],
        v,
      );
      return [x(w * u), y, z + (1 - u) * w * 0.41];
    };
    s.surface(d < 0 ? 0x4357ae : 0x222e70, 8, 36, shield, false, d < 0);
    s.edge(gold, (t) => shield(1, t), 10, 45);
    s.stroke(
      light,
      [
        [544, 165, 191, 8],
        [x(35), 187, 195, 8],
        [x(72), 222, 193, 7],
      ],
      0.85,
    );
    s.loft(
      gold,
      [
        [15, x(86), 0.3, 160, 0.3],
        [74, x(102), 15, 187, 12],
        [141, x(101), 24, 198, 22],
        [221, x(82), 26, 211, 20],
        [287, x(71), 13, 218, 15],
      ],
      undefined,
      8,
      5,
    );
    s.stroke(
      light,
      [
        [x(86), 17, 161, 0.1],
        [x(92), 101, 211, 4],
        [x(83), 180, 226, 6],
        [x(69), 245, 240, 2],
      ],
      0.65,
    );
    s.stroke(
      gold,
      [
        [x(50), 317, 273, 9],
        [x(74), 295, 252, 13],
        [x(77), 257, 237, 12],
        [x(60), 249, 246, 9],
        [x(57), 265, 248, 7],
        [x(66), 266, 250, 1],
      ],
      0.8,
      18,
    );
  }
}

export function sideLocks(s) {
  s.hair = true;
  for (const d of [-1, 1]) {
    const x = (u) => 544 + d * u;
    s.stroke(
      chestnut,
      [
        [x(143), 464, 71, 24],
        [x(151), 521, 86, 23],
        [x(118), 564, 127, 0.3],
      ],
      0.8,
      20,
      5,
      6,
    );
  }
  s.hair = false;
}

export function crown(s) {
  for (const d of [-1, 1]) {
    const x = (u) => 544 + u * d;
    const spine = [
      [x(44), 188, -97, 28],
      [x(141), 126, -102, 33],
      [x(215), 183, -129, 40],
      [x(244), 335, -149, 41],
      [x(277), 487, -174, 37],
      [x(317), 643, -191, 32],
      [x(315), 781, -162, 0.2],
    ];
    s.stroke(0x9b031c, spine, 0.75, 22, 6, 5);
    for (let i = 0; i < 14; i++) {
      const t = i / 15;
      const feather = (f, h, k) => {
        const [u, v, z, w] = curve(spine, Math.min(1, t + f));
        return [u + d * h * w, v, z + w * 0.51, k * w];
      };
      s.stroke(
        i % 2 ? 0xd90b22 : 0xf21a24,
        [feather(0, -0.4, 0.1), feather(0.045, 0, 0.69), feather(0.084, 0.47, 0.59), feather(0.126, 1.32, 0.01)],
        0.67,
        16,
        4,
        5,
      );
    }
    s.stroke(
      0xeb121f,
      [
        [544, 182, -10, 18],
        [x(12), 125, -10, 19],
        [x(19), 95, -21, 0.1],
      ],
      0.75,
    );
  }
}
