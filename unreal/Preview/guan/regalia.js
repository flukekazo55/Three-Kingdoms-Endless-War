import { curve, gold, light, red, wine, mix } from './forms';

export function grip(s) {
  // Keep the painted diagonal continuous between the two palms.
  function shaft(a, b, r, c) {
    const at = (x, w) => [x, 1210 - 0.881 * x, 253, w];
    s.stroke(c, [at(a, r * 0.72), at(a + 4, r), at(b - 4, r), at(b, r * 0.72)], 1, 20, 2);
  }
  shaft(196, 537, 15, red);
  shaft(513, 805, 16.5, gold);
  for (let i = 0; i < 8; i++) shaft(350 + i * 20, 355 + i * 20, 15.8, wine);
  for (const x of [187, 231, 506, 662, 693, 720]) shaft(x, x + 12, 21, light);
  s.oval(gold, 222, 1016, 253, 43, 43, 43, 0, 26);
  for (let i = -2; i <= 2; i++) {
    const x = 114 + i * 16,
      y = 1141 + i * 14;
    s.oval(gold, x - 6, y + 5, 263 - Math.abs(i) * 6, 17, 17, 18, 0, 16);
    s.stroke(
      gold,
      [
        [183, 1051, 251, 13],
        [164 + i * 5, 1082 + i * 5, 257, 13],
        [x, y, 263 - Math.abs(i) * 6, 19],
        [x - 8, y + 7, 258, 9],
      ],
      1,
      16,
    );
  }
  shaft(164, 193, 49, gold);
  shaft(240, 266, 46, gold);
  return shaft;
}

export function regalia(s) {
  const shaft = grip(s);
  // Cross sections follow the two hooks of the crescent.
  const inner = [
    [798, 397],
    [858, 373],
    [904, 323],
    [925, 281],
    [919, 250],
    [945, 257],
    [964, 273],
    [990, 248],
    [1003, 200],
    [990, 158],
  ];
  const outer = [
    [899, 493],
    [955, 455],
    [1005, 417],
    [1039, 380],
    [1059, 345],
    [1070, 294],
    [1065, 250],
    [1048, 214],
    [1020, 177],
    [990, 158],
  ];
  const blade = (u, v, side) => {
    const [x, y] = curve(inner, v),
      [a, b] = curve(outer, v);
    const bevel = Math.min(1, u * 8, (1 - u) * 6);
    return [mix(x, a, u), mix(y, b, u), 250 + side * bevel * (19 - 14 * v + 7 * Math.sin(u * 4 + v * 3)), 0.84 + 0.13 * Math.cos(8 * v)];
  };
  for (const d of [-1, 1]) {
    for (const [a, b, c] of [
      [0, 0.11, 0xfdeee4],
      [0.11, 0.8, 0x796f78],
      [0.8, 1, 0xf8f0ed],
    ]) {
      s.surface(c, 8, 48, (u, v) => blade(mix(a, b, u), v, d), false, d > 0);
    }
    const curl = (line) =>
      s.stroke(
        gold,
        line.map(([x, y, r]) => [x, y, 250 + d * 19, r]),
        0.64,
        16,
      );
    curl([
      [868, 454, 16],
      [912, 398, 13],
      [974, 364, 14],
      [1010, 321, 12],
      [1006, 294, 8],
      [986, 288, 0.1],
    ]);
    curl([
      [904, 398, 11],
      [938, 372, 9],
      [956, 347, 0.1],
    ]);
    curl([
      [984, 357, 8],
      [1019, 328, 9],
      [1044, 301, 0.1],
    ]);
  }
  for (let i = 0; i < 10; i++) {
    const a = (i - 4.5) * 0.119;
    const x = 840 - 156 * Math.cos(0.71 + a),
      y = 448 + 156 * Math.sin(0.71 + a);
    s.oval(red, x, y, 249 + 27 * Math.sin(i * 0.38), 15, 15, 15);
    s.stroke(
      i % 2 ? red : 0xcb2c24,
      [
        [838, 450, 246, 21],
        [(x + 840) / 2, (y + 448) / 2, 254 + 24 * Math.sin(i * 0.41), 15],
        [x, y, 249 + 27 * Math.sin(i * 0.38), 15],
        [x - 5, y + 6, 246, 9],
      ],
      1,
      14,
      4,
      5,
    );
  }
  shaft(807, 845, 66, gold);
  s.oval(gold, 839, 406, 295, 33, 34, 23, 0, 26);
  s.oval(gold, 855, 464, 287, 36, 32, 21, 0, 26);
  s.stroke(
    gold,
    [
      [774, 400, 264, 1],
      [813, 405, 278, 13],
      [842, 424, 277, 15],
      [878, 465, 270, 10],
      [891, 509, 258, 1],
    ],
    1,
    18,
  );
  s.stroke(
    light,
    [
      [849, 456, 311, 2],
      [865, 473, 313, 11],
      [900, 468, 307, 16],
      [920, 490, 285, 12],
      [897, 496, 286, 1],
    ],
    0.86,
    18,
  );
  s.stroke(gold, [
    [798, 441, 270, 10],
    [755, 423, 268, 18],
    [729, 399, 262, 13],
    [720, 381, 256, 0.1],
  ]);
  s.stroke(light, [
    [763, 458, 278, 0.1],
    [793, 433, 304, 15],
    [850, 421, 309, 19],
    [851, 389, 303, 17],
    [831, 390, 308, 13],
    [839, 401, 311, 7],
  ]);
  s.stroke(gold, [
    [843, 478, 282, 14],
    [881, 542, 264, 11],
    [887, 582, 266, 10],
    [861, 611, 267, 11],
    [829, 608, 271, 10],
    [825, 592, 275, 10],
    [832, 597, 279, 3],
  ]);
  s.stroke(light, [
    [838, 454, 302, 7],
    [830, 472, 309, 18],
    [860, 474, 304, 16],
    [901, 470, 282, 17],
    [922, 494, 276, 14],
    [895, 500, 278, 6],
  ]);
}
