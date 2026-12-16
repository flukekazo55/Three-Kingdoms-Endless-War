import { gold, light } from '../guan/forms';
import { dressSaber } from '../saber';
import * as head from './portrait';
import * as suit from './regalia';

export function dressCao(m, mount) {
  dressSaber(m, mount, head, suit, sevenStars, 0x34283b);
}

function sevenStars(s) {
  s.stroke(0x4c246c, [
    [0, 93, 0, 15],
    [0, 0, 0, 14],
    [0, -73, 0, 16],
  ]);
  s.oval(gold, 0, 94, 0, 25, 25, 25);
  s.oval(0x118cff, 0, 98, 22, 11, 11, 5);
  for (let i = 0; i < 6; i++) s.oval(gold, 0, -54 + i * 24, 0, 16, 4, 16);
  const profile = [
    [-71, 28],
    [-125, 39],
    [-383, 28],
    [-452, 21],
    [-527, 0.2],
  ];
  for (const d of [-1, 1]) {
    for (const [a, b, c] of [
      [0, 0.73, 0x2247a5],
      [0.73, 1, 0xc4ebff],
      [-1, -0.73, 0xa0dbff],
      [-0.73, 0, 0x4a91ec],
    ]) {
      s.surface(
        c,
        3,
        4,
        (u, v) => {
          const [y, w] = profile[Math.round(v * 4)],
            k = a + (b - a) * u;
          return [w * k, y, d * w * (1 - Math.abs(k)) * 0.45];
        },
        false,
        d > 0,
      );
    }
    s.stroke(
      light,
      [
        [0, -67, 0, 21],
        [d * 44, -74, 0, 18],
        [d * 67, -103, 0, 13],
        [d * 55, -128, 0, 0.3],
      ],
      0.8,
      22,
      6,
    );
    s.oval(gold, 0, -85, d * 15, 27, 39, 14);
    s.oval(0x148dec, 0, -85, d * 29, 15, 20, 9);
    // Seven luminous inlays trace the constellation along both faces.
    for (let i = 0; i < 7; i++) {
      const x = [-9, 10, 7, -10, -7, 6, 0][i],
        y = -146 - i * 46,
        z = d * (16 - i * 0.72);
      s.oval(gold, x, y, z, 8, 8, 5);
      s.oval(0xdaffff, x, y, z + 4 * d, 5, 5, 3);
    }
  }
}
