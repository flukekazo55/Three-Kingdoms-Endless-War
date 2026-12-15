import { gold, light, bronze, mix } from '../guan/forms';

const jade = 0x18e899;
export function phoenix(s, d) {
  const [x, y, z] = s.origin;
  const plinth = (u, v, w, r) => [x + d * u, y - v, z + w, r];
  s.stroke(0x673337, [plinth(0, -123, 0, 15), plinth(0, -84, 0, 20), plinth(0, 67, 0, 20), plinth(0, 94, 0, 18)], 1, 20);
  for (const h of [-95, -71, 62, 82]) {
    s.oval(gold, x, y - h, z, 25, 12, 25, 0, 18);
  }
  s.oval(bronze, x, y + 121, z, 31, 33, 27, 0, 8);
  s.oval(jade, x, y + 123, z + 14, 19, 21, 18, 0, 8);
  // The glint runs along a central ridge, with a different enamel colour on each side.
  const rows = [
    [81, 0, 32],
    [132, 1, 48],
    [197, 2, 42],
    [363, 9, 38],
    [417, 12, 44],
    [475, 22, 32],
    [547, 35, 0.1],
  ];
  for (const front of [-1, 1])
    for (const side of [-1, 1]) {
      for (const [a, b, c] of [
        [0, 0.53, side === 1 ? 0x62e7ce : 0x159aaa],
        [0.53, 0.62, 0xffcf67],
        [0.62, 1, side === 1 ? 0xe4f8ff : 0x94bad7],
      ]) {
        s.surface(
          c,
          3,
          rows.length - 1,
          (u, v) => {
            const [h, shift, r] = rows[Math.round(v * (rows.length - 1))],
              f = mix(a, b, u);
            return [x + d * (shift + side * r * f), y - h, z + front * (1 - f) * Math.min(r, 19), 0.87 + 0.25 * Math.sin(u * 2 + v)];
          },
          false,
          front * side * d > 0,
        );
      }
    }
  for (const sign of [-1, 1]) {
    s.stroke(
      gold,
      [plinth(0, 92, 2, 24), plinth(49 * sign, 88, 0, 21), plinth(87 * sign, 118, 0, 16), plinth(103 * sign, 164, 0, 0.1)],
      0.83,
      16,
    );
    s.stroke(light, [plinth(0, 103, 21, 16), plinth(36 * sign, 117, 23, 15), plinth(57 * sign, 154, 13, 0.1)], 0.78, 16);
    s.stroke(0xe96722, [plinth(54 * sign, 70, 0, 3), plinth(86 * sign, 74, 0, 11), plinth(113 * sign, 104, 0, 0.1)], 0.86);
  }
  s.oval(gold, x, y - 99, z + 21, 45, 47, 22, 0, 8);
  s.oval(jade, x, y - 100, z + 39, 27, 31, 12, 0, 6);
  s.oval(0xe6fff0, x - 6, y - 112, z + 51, 6, 8, 3);
}
