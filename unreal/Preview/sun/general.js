import { dressSaber } from '../saber';
import { curve, mix, tau } from '../guan/forms';
import * as head from './portrait';
import * as armor from './armor';

export function dressSun(m, mount) {
  dressSaber(m, mount, head, armor, tigerSaber, 0x422047);
}

function tigerSaber(s) {
  const gold = 0xffb62c,
    red = 0x911419;
  s.stroke(red, [
    [0, 87, 0, 16],
    [0, 8, 0, 15],
    [0, -70, 0, 17],
  ]);
  for (let i = 0; i < 5; i++) s.edge(0xbd2419, (t) => [15 * Math.sin(t * tau), -58 + i * 25 + 24 * t, 15 * Math.cos(t * tau)], 4, 22, 8);
  for (const y of [77, 62, -60]) s.oval(gold, 0, y, 0, 22, 8, 22);
  s.oval(gold, 0, 97, 0, 28, 26, 22);
  // Curved single edge, with the pelt stripes fitted to the same surface as the blade.
  const profile = [
    [-82, -25, 26],
    [-170, -24, 33],
    [-255, -38, 44],
    [-358, -55, 48],
    [-392, -65, 45],
    [-456, -57, 14],
    [-514, -68, -67],
  ];
  for (const d of [-1, 1]) {
    const blade = (u, v) => {
      const [y, l, r] = curve(profile, v);
      return [mix(l, r, u), y, d * (r - l) * (0.025 + 0.15 * Math.sin(u * Math.PI))];
    };
    for (const [start, end, c] of [
      [0, 0.13, gold],
      [0.13, 0.8, 0xe98613],
      [0.8, 1, 0xf7f2ff],
    ])
      s.surface(c, 8, 48, (u, v) => blade(mix(start, end, u), v), false, d < 0);
    for (let i = 0; i < 6; i++)
      s.surface(
        0x591e0b,
        16,
        4,
        (u, v) => {
          const [x, y, z] = blade(0.14 + 0.66 * u, 0.13 + i * 0.13 + 0.11 * u + 0.014 * Math.sin(tau * u) + (v - 0.5) * 0.048 * u);
          return [x, y, z + d * 0.9];
        },
        false,
        d < 0,
      );
    s.edge(gold, (t) => blade(0, t), 3.8, 40);
    s.stroke(
      gold,
      [
        [d * 28, -71, 0, 11],
        [d * 57, -68, 0, 9],
        [d * 67, -86, 0, 8],
        [d * 57, -105, 0, 0.2],
      ],
      0.94,
      18,
    );
    s.ring(gold, d * 54, -53, 0, 10, 13, 4);
    s.oval(gold, d * 55, -37, 0, 9, 10, 9);
    s.stroke(
      gold,
      [
        [d * 55, -31, 0, 4],
        [d * 56, -14, 0, 11],
        [d * 59, -2, 0, 13],
      ],
      0.92,
      18,
      4,
      5,
    );
  }
  const guard = s.parts.length;
  head.mask(s, 0, -99, 10, 0.43);
  for (const side of s.parts.slice(guard)) s.parts.push(side.clone().rotateY(Math.PI));
}
