import { gold, light, bronze } from '../guan/forms';

// Every vane has a raised shaft, a softly curled tip and two convex sides.
export function featherFan(s) {
  const x = 310,
    y = 733;
  s.stroke(0x753a1b, [
    [381, 880, 378, 14],
    [345, 804, 378, 17],
    [x, y, 395, 22],
  ]);
  s.oval(gold, 382, 881, 378, 17, 18, 18);
  for (let layer = 0; layer < 3; layer++) {
    const n = [10, 8, 5][layer];
    for (let i = 0; i < n; i++) {
      const t = (2 * i + 1) / n - 1,
        a = -0.56 + t * (layer === 2 ? 1.12 : 0.95);
      const len = [337, 266, 175][layer] * (1 - 0.22 * t * t);
      const w = [43, 39, 33][layer];
      function vane(v, k = 0) {
        const spread = k * w + 12 * Math.sin(v * Math.PI);
        return [
          x + len * v * Math.sin(a) + spread * Math.cos(a),
          y - len * v * Math.cos(a) + spread * Math.sin(a),
          401 + layer * 23 + v * 28 + 6 * Math.sin(i * 3),
        ];
      }
      const color = layer === 2 ? (i % 2 ? 0x64ab22 : 0x438a20) : i % 2 ? 0xfff7ec : 0xfffdf7;
      s.stroke(
        color,
        [
          [...vane(0), 7],
          [...vane(0.32), w * 0.7],
          [...vane(0.59), w],
          [...vane(0.81), w * 0.63],
          [...vane(1), 0.3],
        ],
        0.39,
        16,
        4,
      );
      s.stroke(
        layer === 2 ? 0x95c940 : 0xeadbca,
        [
          [0.17, 1],
          [0.51, 3],
          [0.76, 2],
          [0.95, 0.1],
        ].map(([v, r]) => {
          const [x, y, z] = vane(v);
          return [x, y, z + 0.405 * w * Math.sin(Math.PI * v), r];
        }),
        0.65,
        8,
        3,
      );
    }
  }
  s.oval(bronze, x + 4, y + 2, 449, 48, 43, 26, -0.55);
  for (let i = -2; i <= 2; i++) {
    const a = -0.6 + i * 0.62;
    s.stroke(
      i % 2 ? light : gold,
      [
        [x, y, 464, 13],
        [x + 53 * Math.sin(a), y - 53 * Math.cos(a), 467, 18],
        [x + 92 * Math.sin(a + 0.14), y - 92 * Math.cos(a + 0.14), 462, 0.1],
      ],
      0.78,
    );
  }
  s.ring(light, x, y, 478, 29, 32, 10);
  s.oval(0x119340, x, y, 480, 24, 28, 19);
  s.oval(0xd6ff9c, x - 7, y - 11, 498, 6, 8, 4);
}
