import { dressSaber } from '../saber';
import * as head from './portrait';
import * as armor from './armor';
import { curve, tau } from '../guan/forms';

export function dressLu(m, mount) {
  dressSaber(m, mount, head, armor, halberd, 0x201b39);
}

function halberd(s) {
  const silver = 0xbdbacb,
    dark = 0x382b44,
    edge = 0xfff5ec,
    gold = 0xffb833;
  s.stroke(0x241627, [
    [0, 445, 0, 17],
    [0, 0, 0, 16],
    [0, -350, 0, 18],
  ]);
  for (const [a, b] of [
    [-441, -310],
    [370, 441],
  ]) {
    s.loft(
      dark,
      [
        [a, 0, 26, 0, 26],
        [b, 0, 26, 0, 26],
      ],
      undefined,
      16,
    );
    for (const y of [a, b]) {
      for (const off of [-13, 0, 13]) s.oval(gold, 0, y + off, 0, 32, 10, 32, 0, 22);
      for (let j = 0; j < 9; j++) s.oval(0xffda7d, 31 * Math.cos((tau * j) / 9), y, 31 * Math.sin((tau * j) / 9), 5, 5, 5, 0, 10);
    }
    for (let i = 0; i < 6; i++)
      s.edge(
        silver,
        (t) => [26 * Math.sin(t * 4 + (i * tau) / 6), a + 10 + (b - a - 20) * t, 26 * Math.cos(t * 4 + (i * tau) / 6)],
        3.4,
        18,
      );
  }
  s.loft(
    gold,
    [
      [438, 0, 22, 0, 22],
      [464, 0, 19, 0, 19],
      [543, 0, 0.1, 0, 0.1],
    ],
    undefined,
    8,
  );
  s.loft(
    silver,
    [
      [-771, 0, 0.1, 0, 0.1],
      [-556, 0, 39, 0, 21],
      [-505, 0, 30, 0, 16],
      [-491, 0, 36, 0, 21],
      [-455, 0, 19, 0, 17],
    ],
    undefined,
    8,
  );
  for (const y of [-413, -329])
    s.stroke(
      silver,
      [
        [0, y, 0, 13],
        [-48, y, 0, 14],
        [-80, y + (-370 - y) * 0.29, 0, 21],
      ],
      0.7,
      16,
    );
  // A faceted ridge and a recessed dark inlay catch the light during the swing.
  for (const d of [-1, 1]) {
    const crescent = (u, v) => {
      const [x, y, w] = curve(
        [
          [-165, -531, 0.2],
          [-96, -465, 15],
          [-74, -372, 20],
          [-96, -284, 15],
          [-157, -230, 0.2],
        ],
        v,
      );
      return [x + (2 * u - 1) * w, y, d * w * (0.15 + 0.58 * Math.sin(Math.PI * u))];
    };
    s.surface(edge, 6, 38, (u, v) => crescent(0.32 * u, v), false, d < 0);
    s.surface(silver, 7, 38, (u, v) => crescent(0.32 + 0.68 * u, v), false, d < 0);
    s.stroke(
      dark,
      [
        [0, -730, d * 4, 0.3],
        [0, -562, d * 19, 21],
        [0, -498, d * 19, 16],
        [0, -455, d * 11, 5],
      ],
      0.38,
      12,
    );
    s.stroke(
      edge,
      [
        [0, -755, d * 3, 0.1],
        [0, -553, d * 27, 4],
        [0, -456, d * 18, 1],
      ],
      0.8,
      10,
    );
    for (let i = 0; i < 4; i++)
      for (const side of [-1, 1]) {
        const y = -591 + i * 34;
        s.stroke(
          silver,
          [
            [0, y, d * 26, 1],
            [side * 10, y + 14, d * 25, 4],
            [side * 11, y + 22, d * 23, 0.2],
          ],
          0.72,
          10,
        );
      }
  }
}
