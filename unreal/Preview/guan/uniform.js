import { curve, mix, tau, gold, light, bronze, leaf, dark, leather, red, skin } from './forms';

// Each mantle spans from a free edge across the back to the other side of the body.
function silk(s, left, spine, right, color) {
  function panel(u, v) {
    const side = u < 0.5 ? left : right;
    const t = Math.abs(2 * u - 1);
    const a = curve(spine, v),
      b = curve(side, v);
    const bulge = Math.sin(t * Math.PI),
      wave = Math.cos(12 * t + 3 * v);
    const x = mix(a[0], b[0], t);
    const depth = mix(a[2], b[2], t * t * t) - bulge * (30 + 14 * wave) + 18 * wave * v;
    // Tuck the top of the veil underneath the rear of the crown.
    const seam = -8 - 170 * Math.sqrt(Math.max(0, 1 - ((x - 507) / 191) ** 2));
    return [
      x,
      mix(a[1], b[1], t * t) + 14 * wave * v * v - (u < 0.5 ? 112 * Math.exp(-(((t - 0.825) / 0.114) ** 2)) * v ** 7 : 0),
      spine[0][1] < 400 ? mix(seam, depth, Math.min(1, Math.max(0, (v - 0.12) * 7))) : depth,
      0.81 + 0.14 * wave,
    ];
  }
  s.surface(color, 76, 34, panel, false, true);
  for (const u of [0, 1]) {
    s.edge(gold, (t) => panel(u, t), 8, 54);
    s.edge(leaf, (t) => panel(u ? 0.984 : 0.016, t), 9, 54);
  }
  s.edge(color, (t) => panel(t, 1), 6, 74);
}

export function headCloth(s) {
  silk(
    s,
    [
      [335, 399, -10],
      [319, 462, -33],
      [284, 532, -36],
      [212, 577, 5],
      [110, 595, 29],
      [45, 652, 32],
      [31, 704, 24],
      [54, 756, 29],
      [69, 774, 20],
    ],
    [
      [503, 366, -176],
      [502, 584, -236],
      [495, 796, -226],
    ],
    [
      [675, 393, -32],
      [705, 468, -36],
      [759, 562, -62],
      [811, 703, -74],
      [828, 783, -51],
    ],
    0x627f36,
  );
}
export function cloak(s) {
  silk(
    s,
    [
      [317, 622, -58],
      [268, 747, -84],
      [231, 808, -6],
      [124, 866, 45],
      [57, 930, 49],
      [65, 1005, 40],
      [99, 1065, 33],
    ],
    [
      [555, 566, -160],
      [519, 954, -259],
      [495, 1271, -196],
    ],
    [
      [673, 594, -51],
      [741, 617, -53],
      [855, 694, -40],
      [900, 825, -16],
      [844, 938, 13],
      [805, 1025, -15],
    ],
    0x546f30,
  );
  s.stroke(
    dark,
    [
      [292, 979, -147, 19],
      [235, 1178, -88, 37],
      [369, 1242, -177, 39],
      [526, 1262, -199, 28],
      [778, 1169, -112, 3],
    ],
    1,
    20,
  );
}

function scales(s, rows) {
  for (const [x, y, z, n, r, angle] of rows) {
    for (let i = 0; i < n; i++) {
      const dx = (i - (n - 1) / 2) * r * 1.54;
      const a = x + dx * Math.cos(angle),
        b = y + dx * Math.sin(angle);
      s.oval(bronze, a, b + 3, z, r, r * 1.15, 8, angle, 14);
      s.oval(i % 2 ? gold : light, a, b, z + 3, r, r * 1.12, 10, angle, 16);
    }
  }
}

export function tunic(s) {
  s.loft(leather, [
    [564, 523, 78, -6, 84],
    [645, 526, 186, -8, 120],
    [727, 533, 207, -8, 140],
    [820, 544, 163, 1, 131],
    [937, 554, 130, 1, 107],
  ]);
  s.loft(gold, [
    [603, 543, 85, 15, 87],
    [681, 536, 194, 11, 124],
    [778, 539, 170, 4, 145],
    [823, 553, 145, 9, 141],
    [892, 565, 57, 14, 134],
    [923, 565, 2, 7, 126],
  ]);
  for (const d of [-1, 1]) {
    const p = (...line) => line.map(([x, y, z, r]) => [562 + x * d, y, z, r]);
    s.stroke(gold, p([15, 911, 142, 5], [52, 856, 147, 11], [124, 832, 84, 13], [150, 800, 23, 5]));
    s.stroke(light, p([0, 885, 149, 6], [21, 834, 159, 12], [53, 810, 157, 12], [106, 824, 119, 6]), 0.6);
    s.stroke(gold, p([9, 860, 156, 3], [32, 858, 163, 12], [32, 839, 156, 11], [18, 845, 163, 5]));
    s.stroke(light, p([0, 795, 163, 7], [61, 811, 148, 12], [99, 807, 122, 11], [126, 759, 85, 2]));
  }
}
export function skirt(s) {
  // Rolled, flared hem with the lining folded back underneath.
  s.loft(
    red,
    [
      [927, 551, 135, -14, 118],
      [1080, 550, 253, -12, 172],
      [1183, 549, 309, 0, 195],
      [1194, 549, 306, 0, 192],
      [1183, 549, 290, 0, 180],
      [1084, 549, 213, 0, 152],
    ],
    ([x, y, z], a, v) => {
      const folds = 0.5 + 0.5 * Math.cos(7 * a + 0.48);
      return [
        x,
        y + (27 * Math.cos(a * 3) + 19 * Math.cos(a * 5 + 0.32)) * Math.sin(Math.PI * v),
        z + 21 * folds * Math.sin(Math.PI * v),
        (0.6 + 0.4 * folds) * (v > 0.6 ? 0.52 : 1),
      ];
    },
    80,
    5,
  );
  for (const d of [-1, 1]) {
    const flap = (u, v, offset = 0) => {
      const a = (0.195 + u * 1.47) * d;
      const r = 149 + v * 159 + offset;
      return [555 + r * Math.sin(a), 929 + v * (129 + 49 * Math.cos(u * 4.5 - 1.61)) + 5 * u, 2 + Math.cos(a) * (146 + 74 * v + offset)];
    };
    s.surface(gold, 36, 14, (u, v) => flap(u, v), false, d < 0);
    s.edge(light, (t) => flap(t, 1), 13, 32);
    s.edge(gold, (t) => flap(0, t), 11);
    for (let j = 0; j < 3; j++) {
      const n = 6 - j;
      for (let i = n - 1; i >= 0; i--) {
        const [x, y, z] = flap(0.084 + (i * 0.8) / n, 0.79 - j * 0.176, 4);
        const angle = -d * (0.12 + i * 0.055);
        s.oval(bronze, x, y + 4, z, 27, 26, 10, angle, 14);
        s.oval(light, x, y, z + 4, 26, 24, 9, angle, 16);
      }
    }
    const tab = (u, v) => {
      const p = flap(u, v * 0.42, 33 + v * 12);
      p[1] -= 14 * u + 8 * Math.cos(u * 6);
      p[0] -= d * (13 + 6 * u);
      p[2] += 21 * u;
      return p;
    };
    s.surface(leather, 30, 8, tab, false, d < 0);
    s.edge(gold, (t) => tab(t, 1), 10);
    s.edge(gold, (t) => tab(0, t), 9);
  }
  const apron = (u, v) => {
    const f = u * 2 - 1;
    return [
      566 - 26 * v ** 3 + f * (46 + v * 51),
      954 + v * (262 - 33 * f * f - 6 * f),
      215 + v * 23 + 20 * Math.sin(Math.PI * v) - 15 * f * f,
    ];
  };
  s.surface(leather, 26, 16, apron);
  for (const u of [0, 1]) s.edge(gold, (t) => apron(u, t), 11);
  s.edge(gold, (t) => apron(t, 1), 13);
  s.stroke(
    light,
    [
      [449, 1228, 245, 1],
      [473, 1196, 248, 16],
      [514, 1185, 251, 13],
      [529, 1169, 254, 10],
      [517, 1153, 254, 1],
    ],
    0.72,
  );
  s.stroke(gold, [
    [535, 1213, 248, 8],
    [594, 1189, 252, 13],
    [633, 1133, 250, 8],
    [614, 1099, 249, 9],
    [601, 1112, 248, 1],
  ]);
  s.loft(
    gold,
    [
      [875, 550, 130, 2, 119],
      [890, 550, 141, 2, 139],
      [935, 552, 151, 4, 150],
      [950, 552, 143, 5, 142],
    ],
    null,
    44,
  );
  for (const v of [892, 939])
    s.edge(gold, (t) => [552 + 147 * Math.sin(t * tau), v - 9 * Math.cos(t * tau), 4 - 151 * Math.cos(t * tau)], 7, 48);
  for (const d of [-1, 1]) {
    s.oval(gold, 566 + d * 27, 924, 182, 31, 30, 25);
    s.stroke(gold, [
      [566 + d * 6, 925, 193, 14],
      [566 + d * 35, 913, 201, 16],
      [566 + d * 55, 888, 184, 1],
    ]);
    s.oval(bronze, 566 + d * 25, 931, 206, 11, 8, 6, -d * 0.48);
    s.oval(light, 566 + d * 23, 930, 210, 7, 6, 6);
    s.oval(gold, 566 + d * 35, 948, 196, 24, 22, 24);
    s.oval(gold, 566 + d * 34, 948, 224, 19, 16, 13);
    s.stroke(light, [
      [566 + d * 16, 930, 220, 4],
      [566 + d * 31, 916, 220, 8],
      [566 + d * 51, 905, 203, 0.1],
    ]);
    s.oval(bronze, 566 + d * 25, 930, 220, 8, 6, 6, -d * 0.52);
    s.oval(light, 566 + d * 25, 931, 224, 4, 4, 4);
    s.oval(gold, 566 + d * 13, 956, 237, 20, 15, 23);
  }
  s.ring(gold, 566, 990, 249, 32, 26, 7);
  s.oval(light, 566, 907, 181, 30, 23, 21);
  s.oval(gold, 566, 942, 249, 16, 13, 14);
}

export function pauldron(s, d) {
  if (d === 1) {
    s.oval(leaf, 715, 702, 47, 96, 73, 92, 0.52, 26);
    s.stroke(gold, [
      [659, 697, 77, 4],
      [733, 668, 97, 10],
      [801, 699, 68, 9],
      [817, 752, 32, 1],
    ]);
    return;
  }
  s.oval(leaf, 303, 742, 3, 113, 104, 98, -0.28, 28);
  s.oval(gold, 303, 720, 44, 117, 65, 73, -0.4, 26);
  scales(s, [
    [259, 742, 108, 3, 25, 0.17],
    [279, 703, 118, 3, 23, 0.14],
    [295, 671, 121, 3, 22, 0.1],
  ]);
  for (const [x, y] of [
    [184, 776],
    [221, 714],
    [266, 662],
  ]) {
    s.stroke(gold, [
      [x, y, 54, 5],
      [x + 18, y - 21, 108, 13],
      [x + 92, y - 4, 134, 11],
      [x + 149, y - 22, 117, 6],
    ]);
  }
  s.stroke(gold, [
    [355, 566, 114, 1],
    [352, 603, 133, 16],
    [292, 624, 155, 15],
    [275, 618, 158, 11],
    [295, 610, 156, 3],
  ]);
}
export function sleeve(s, d) {
  if (d < 0) {
    s.stroke(
      leaf,
      [
        [306, 704, 15, 82],
        [277, 776, 41, 83],
        [271, 834, 93, 66],
        [293, 910, 223, 48],
      ],
      1,
      26,
    );
    s.stroke(
      leaf,
      [
        [181, 863, 62, 5],
        [212, 818, 90, 25],
        [290, 813, 142, 30],
        [345, 868, 132, 1],
      ],
      0.71,
      18,
    );
    s.stroke(gold, [
      [186, 858, 70, 5],
      [223, 817, 125, 10],
      [294, 812, 163, 11],
      [337, 844, 143, 4],
    ]);
  } else {
    s.oval(dark, 747, 771, 108, 75, 98, 55, -0.21, 24);
    s.stroke(gold, [
      [725, 676, 124, 7],
      [792, 692, 116, 9],
      [812, 768, 122, 10],
      [790, 842, 126, 9],
      [737, 857, 94, 4],
    ]);
    s.stroke(
      leaf,
      [
        [737, 745, 43, 75],
        [755, 766, 136, 52],
        [722, 746, 195, 59],
        [687, 698, 247, 52],
      ],
      1,
      26,
    );
  }
}
export function hand(s, d, lining = leaf) {
  const x = d < 0 ? 321 : 638,
    y = d < 0 ? 932 : 647;
  const u = d < 0 ? -0.53 : 0.7,
    v = d < 0 ? -0.85 : 0.714;
  s.oval(lining, x + u * 94, y + v * 94, 205, 58, 60, 61, -0.75, 24);
  s.oval(lining, x + u * 78, y + v * 78, 229, 52, 52, 52, 0, 22);
  s.oval(skin, x + u * 24, y + v * 24, 247, 47, 49, 45, -0.7, 22);
  for (const [a, b, c] of [
    [87, 62, gold],
    [64, 44, red],
  ]) {
    s.stroke(
      c,
      [
        [x + u * (a + 3), y + v * (a + 3), 239, 50],
        [x + u * a, y + v * a, 239, 55],
        [x + u * b, y + v * b, 239, 55],
        [x + u * (b - 3), y + v * (b - 3), 239, 50],
      ],
      1,
      28,
    );
  }
  s.oval(skin, x, y, 258, 53, 47, 43, -0.73, 28);
  for (let i = -1.5; i < 2; i++) {
    s.oval(skin, x + i * 14 - d * 8, y - i * 13 - d * 5, 281, 14, 33 - i * d * 2, 20, -0.76, 20);
  }
  s.oval(skin, x - d * 36, y + 3, 256, 16, 24, 21, d * 0.44, 16);
}
export function leg(s, d) {
  const x = d < 0 ? 368 : 720;
  s.oval(leather, x, 1176, 6, 97, 89, 98, 0.17 * d, 30);
  s.stroke(
    leather,
    [
      [x, 1155, 0, 80],
      [x + d * 14, 1200, 7, 72],
      [x + d * 20, 1251, 11, 62],
    ],
    1,
    24,
  );
}
export function shin(s, d) {
  const x = d < 0 ? 346 : 743;
  s.oval(leather, x, 1263, 12, 63, 65, 69);
  s.stroke(
    0x4d2d2a,
    [
      [x, 1214, 0, 59],
      [x, 1249, 0, 65],
      [x + 8 * d, 1313, 17, 57],
    ],
    1,
    24,
  );
  s.stroke(gold, [
    [x - 64, 1232, 28, 5],
    [x - 39, 1232, 68, 11],
    [x, 1247, 85, 12],
    [x + 31, 1238, 77, 11],
    [x + 64, 1238, 19, 5],
  ]);
  s.oval(gold, x, 1237, 6, 68, 15, 72, 0.18 * d, 22);
}
export function boot(s, d) {
  const x = d < 0 ? 319 : 766;
  s.loft(
    0x4c2c28,
    [
      [1250, x - 17 * d, 38, 7, 64],
      [1280, x - 9 * d, 65, 26, 87],
      [1320, x, 82, 33, 111],
      [1358, x, 77, 33, 104],
      [1366, x, 42, 36, 71],
      [1366, x, 2, 36, 2],
    ],
    null,
    32,
  );
  s.stroke(gold, [
    [x - 80 * d, 1323, 43, 7],
    [x - 58 * d, 1335, 114, 14],
    [x, 1321, 150, 13],
    [x + 38 * d, 1306, 139, 18],
    [x + 78 * d, 1336, 72, 4],
  ]);
  s.stroke(gold, [
    [x + 36 * d, 1307, 133, 9],
    [x + 8 * d, 1287, 142, 12],
    [x - 14 * d, 1298, 148, 11],
    [x - 8 * d, 1308, 149, 6],
  ]);
}
