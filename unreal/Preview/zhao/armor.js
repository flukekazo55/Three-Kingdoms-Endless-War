import { curve, mix, tau } from '../guan/forms';

const steel = 0xd1cede,
  pearl = 0xf3eff8,
  ink = 0x1e2855,
  marine = 0x194591,
  blue = 0x226ac5,
  cyan = 0x1689a3,
  mint = 0x34d5db;
const chartreuse = 0xf6de69,
  emerald = 0x099b57;
const wave = (s, c, path, width = 1) =>
  s.stroke(
    c,
    path.map(([x, y, z, r]) => [x, y, z, r * width]),
    0.62,
    12,
    4,
  );
export function mantle(s) {
  const left = [
    [478, 671, -56],
    [376, 811, -100],
    [179, 867, -40],
    [25, 982, 63],
    [109, 1023, 72],
    [170, 1176, 15],
  ];
  const right = [
    [701, 675, -51],
    [810, 807, -119],
    [938, 917, -73],
    [1068, 1098, 14],
    [1000, 1166, 55],
    [853, 1262, 27],
  ];
  function panel(u, v) {
    const x = 2 * u - 1,
      t = Math.abs(x);
    const [a, b, d] = curve(x < 0 ? left : right, v);
    const fold = Math.sin(14 * x + 3 * v),
      hem = Math.sin(11 * x - 1);
    const bottom = curve(
      x < 0
        ? [
            [532, 1137],
            [398, 1146],
            [302, 1145],
            [195, 1093],
            [170, 1176],
          ]
        : [
            [532, 1137],
            [662, 1144],
            [784, 1112],
            [872, 1111],
            [853, 1262],
          ],
      t,
    );
    const lift = v ** 5;
    return [
      mix(mix(580 - 42 * v, a, t), bottom[0], lift * 0.76),
      mix(mix(666 + 488 * v + 19 * hem * v ** 4, b, t ** 3), bottom[1], lift * 0.86),
      mix(-128 - 208 * v, d, t ** 2.7) + fold * (12 + 45 * v) * Math.sin(Math.PI * t),
      0.92 + 0.33 * fold + 0.31 * t,
    ];
  }
  s.surface(emerald, 98, 49, panel, false, true);
  s.edge(0x087846, (t) => panel(t, 1), 3, 96);
  for (const d of [0, 1]) {
    const at = (u, v) => panel(d ? 1 - u : u, v);
    s.edge(0x3cd68b, (t) => at(0, 0.52 * t), 3.2);
    // Lay the embroidery directly on the silk so each scroll follows the folds.
    const braid = (path) => {
      s.surface(chartreuse, 8, 56, (u, v) => {
        const [a, b, r] = curve(path, v),
          c = curve(path, Math.min(1, v + 0.001)),
          e = curve(path, Math.max(0, v - 0.001));
        const angle = Math.atan2(c[1] - e[1], c[0] - e[0]);
        const [x, y, z] = at(a + (u - 0.5) * r * Math.sin(angle), b - (u - 0.5) * r * Math.cos(angle));
        return [x, y, z + 4 + 5 * Math.sin(u * Math.PI), 2.36 + 0.23 * Math.sin(u * Math.PI)];
      });
    };
    braid([
      [0.006, 0.44, 0.001],
      [0.008, 0.58, 0.018],
      [0.012, 0.75, 0.029],
      [0.009, 0.88, 0.016],
      [0.001, 0.996, 0.001],
    ]);
    braid([
      [0.005, 0.89, 0.004],
      [0.034, 0.82, 0.027],
      [0.082, 0.789, 0.039],
      [0.099, 0.741, 0.034],
      [0.081, 0.706, 0.027],
      [0.064, 0.718, 0.013],
      [0.069, 0.737, 0.001],
    ]);
    braid([
      [0.015, 0.695, 0.008],
      [0.045, 0.641, 0.022],
      [0.082, 0.61, 0.035],
      [0.087, 0.563, 0.03],
      [0.061, 0.553, 0.024],
      [0.047, 0.58, 0.016],
      [0.058, 0.595, 0.001],
    ]);
  }
}

function plate(s, c, origin, rows, warp, border = 8) {
  const shape = (u, v) => {
    const a = (u - 0.5) * tau,
      [y, w, r] = curve(rows, v);
    return [origin[0] + Math.sin(a) * w, y + warp(a) * v, origin[1] + Math.cos(a) * r];
  };
  s.surface(c, 64, 16, shape, true);
  s.edge(steel, (u) => shape(u, 1), border, 86, 10);
  return shape;
}
export function tunic(s) {
  s.loft(ink, [
    [622, 589, 40, 0, 40],
    [672, 588, 125, 0, 101],
    [729, 589, 144, 1, 134],
    [814, 583, 113, 1, 119],
    [875, 581, 97, 0, 108],
    [891, 580, 1, 0, 1],
  ]);
  plate(
    s,
    marine,
    [581, 0],
    [
      [740, 142, 135],
      [781, 131, 124],
      [810, 135, 139],
      [849, 159, 156],
    ],
    (a) => -22 * Math.cos(5 * a) + 8 * Math.cos(9 * a),
    9,
  );
  for (const d of [-1, 1]) {
    wave(s, pearl, [
      [581 + d * 17, 814, 149, 2],
      [581 + d * 55, 854, 150, 10],
      [581 + d * 70, 834, 138, 10],
      [581 + d * 58, 827, 141, 8],
      [581 + d * 55, 837, 141, 0.2],
    ]);
  }
  s.oval(steel, 579, 808, 152, 46, 29, 21, 0, 8);
  s.oval(cyan, 579, 804, 167, 29, 28, 17, 0, 6);
  s.stroke(
    ink,
    [
      [463, 751, 66, 33],
      [543, 752, 112, 52],
      [628, 738, 129, 45],
      [699, 715, 122, 51],
    ],
    1,
    20,
  );
  s.stroke(
    0x269da8,
    [
      [488, 758, 128, 39],
      [525, 755, 131, 45],
      [573, 750, 132, 44],
    ],
    0.9,
    18,
  );
  for (const d of [-1, 1]) {
    const x = d < 0 ? 494 : 566;
    s.stroke(
      steel,
      [
        [x + 23, 714, 136, 7],
        [x + 5, 730, 161, 9],
        [x - 3, 763, 164, 10],
        [x + 2, 789, 143, 9],
      ],
      1,
    );
    wave(s, pearl, [
      [534, 788, 159, 2],
      [535 + d * 14, 769, 175, 11],
      [535 + d * 20, 749, 176, 9],
      [535 + d * 12, 737, 173, 7],
      [535 + d * 7, 744, 177, 0.2],
    ]);
    wave(s, steel, [
      [532 + d * 5, 785, 170, 6],
      [535 + d * 22, 777, 161, 9],
      [535 + d * 30, 753, 166, 8],
      [535 + d * 25, 729, 166, 8],
      [535 + d * 12, 723, 167, 6],
      [535 + d * 17, 730, 169, 0.2],
    ]);
  }
  s.stroke(
    emerald,
    [
      [473, 667, -23, 17],
      [524, 694, 105, 43],
      [610, 684, 112, 39],
      [675, 650, 72, 33],
      [701, 658, -45, 12],
    ],
    0.87,
    24,
  );
  s.stroke(
    0x32c574,
    [
      [517, 658, 94, 11],
      [556, 685, 152, 22],
      [619, 673, 152, 14],
      [670, 654, 118, 1],
    ],
    0.85,
    20,
  );
}
export function skirt(s) {
  s.oval(ink, 578, 952, -3, 194, 128, 138);
  const shape = plate(
    s,
    ink,
    [581, 0],
    [
      [818, 128, 120],
      [927, 183, 159],
      [1024, 239, 201],
    ],
    (a) => 49 * Math.cos(a) - 15 * Math.abs(Math.sin(a)),
    13,
  );
  const middle = (u, v) => {
    const a = (u - 0.5) * (0.133 + 0.105 * v);
    const [x, y, z] = shape(0.5 + a, v);
    return [x, y, z + 5, 1 + 0.182 * Math.sin(a * 51)];
  };
  s.surface(cyan, 38, 18, middle);
  for (const d of [0, 1]) {
    s.edge(steel, (t) => middle(d, t), 8, 37);
    const sign = d * 2 - 1;
    const curl = (path) =>
      wave(
        s,
        pearl,
        path.map(([x, y, r]) => {
          const v = (y - 818) / 219,
            w = mix(129, 240, v);
          return [581 + sign * x, y, 12 + Math.sqrt(Math.max(0, 1 - (x / w) ** 2)) * mix(120, 210, v), r];
        }),
      );
    curl([
      [93, 1009, 2],
      [116, 1001, 13],
      [135, 983, 18],
      [124, 961, 13],
      [110, 966, 9],
      [115, 977, 0.4],
    ]);
    curl([
      [187, 999, 8],
      [176, 975, 17],
      [148, 953, 19],
      [158, 928, 15],
      [175, 933, 9],
      [173, 947, 0.3],
    ]);
    curl([
      [221, 993, 6],
      [199, 970, 13],
      [182, 953, 13],
      [186, 943, 8],
      [194, 950, 0.1],
    ]);
  }
}

export function thigh(s, d) {
  const x = d < 0 ? 410 : 728;
  s.stroke(
    ink,
    [
      [575 + 104 * d, 959, 4, 61],
      [574 + 127 * d, 1030, 12, 102],
      [x, 1102, 24, 94],
      [x, 1151, 29, 83],
      [x, 1193, 26, 64],
    ],
    1,
    30,
  );
  function visor(u, v) {
    const a = (u - 0.5) * tau,
      side = Math.sin(a),
      w = 94 - 23 * v * v;
    const y = 1098 + 64 * Math.abs(side);
    return [
      x + side * w - 10 * d * (1 - v),
      mix(y, 1244 - 12 * Math.cos(a), v),
      32 + Math.cos(a) * (99 - 12 * v * v),
      1 - 0.42 * Math.abs(side),
    ];
  }
  s.surface(cyan, 64, 12, visor, true);
  for (const v of [0, 1]) s.edge(steel, (t) => visor(t, v), 11, 72);
}
export function shin(s, d) {
  const x = d < 0 ? 394 : 737;
  s.loft(ink, [
    [1174, x, 47, 14, 65],
    [1223, x, 79, 17, 78],
    [1270, x, 72, 19, 83],
    [1307, x + 17 * d, 59, 30, 66],
    [1331, x + 18 * d, 30, 32, 44],
    [1339, x + 18 * d, 0.2, 33, 0.2],
  ]);
  for (const e of [-1, 1]) {
    wave(s, steel, [
      [x + e * 73, 1209, 57, 3],
      [x + e * 56, 1251, 92, 12],
      [x + e * 12, 1245, 118, 16],
      [x + e * 20, 1211, 134, 16],
      [x + e * 34, 1218, 134, 11],
      [x + e * 23, 1226, 143, 0.5],
    ]);
  }
  s.oval(pearl, x, 1211, 123, 36, 37, 16, 0, 22);
  s.oval(ink, x, 1198, 16, 73, 72, 75);
}
export function boot(s, d) {
  const x = d < 0 ? 363 : 767;
  s.oval(ink, x - d * 17, 1293, 12, 65, 61, 74);
  const slope = ([px, y, z], a) => [px + d * Math.cos(a) * 11, y - 3 * Math.cos(a), z];
  s.loft(
    blue,
    [
      [1254, x - d * 20, 51, 22, 63],
      [1304, x, 77, 44, 102],
      [1345, x, 82, 49, 121],
      [1375, x, 79, 51, 110],
    ],
    slope,
  );
  s.loft(
    steel,
    [
      [1357, x, 81, 50, 118],
      [1365, x, 83, 51, 122],
      [1388, x, 81, 51, 121],
      [1395, x, 72, 51, 111],
      [1395, x, 0.1, 51, 0.1],
    ],
    slope,
  );
  s.edge(
    steel,
    (t) => {
      const a = (t - 0.5) * tau;
      return [x + 81 * Math.sin(a) + d * 10 * Math.cos(a), 1323 - 44 * Math.max(0, Math.cos(2 * a)), 44 + 111 * Math.cos(a)];
    },
    11,
    62,
  );
  s.stroke(
    steel,
    [
      [x + 12 * d, 1377, 165, 21],
      [x + 15 * d, 1353, 173, 12],
      [x + 16 * d, 1334, 169, 0.5],
    ],
    0.5,
    6,
    2,
  );
}

export const leftElbow = [784, 801, 68];
export const leftWrist = [798, 899, 118];

export function shoulder(s, d) {
  const left = d > 0,
    x = left ? 731 : 490,
    z = left ? 96 : -23;
  s.oval(ink, x, 725, z, 75, 78, 86);
  s.stroke(
    ink,
    [[x, 718, z, 64], left ? [768, 757, 78, 67] : [482, 749, z + 52, 71], left ? [...leftElbow, 58] : [455, 763, z + 82, 61]],
    1,
    22,
  );
  const shell = plate(
    s,
    left ? blue : 0x197693,
    [x, z],
    [
      [641, 15, 19],
      [655, 65, 69],
      [693, 88, 103],
      [738, 114, 129],
    ],
    (a) => 29 * Math.cos(3 * a + 1.13),
    10,
  );
  s.edge(0x27aafa, (t) => shell(t, 0.96), 13, 58);
  s.edge(steel, (t) => shell(t, 0.32), 9, 60);
  s.oval(left ? blue : marine, x, 667, z, 68, 31, 65, 0, 24);
  if (left) {
    wave(s, 0x70e7f9, [
      [680, 719, 202, 2],
      [701, 697, 199, 12],
      [711, 676, 191, 13],
      [734, 677, 193, 9],
      [730, 690, 201, 7],
      [719, 685, 203, 0.1],
    ]);
    wave(s, mint, [
      [714, 713, 215, 4],
      [741, 699, 207, 11],
      [755, 683, 196, 10],
      [750, 671, 187, 8],
      [735, 667, 176, 0.2],
    ]);
  }
}
export function sleeve(s, d) {
  const left = d > 0;
  const a = left ? leftElbow : [483, 767, 41],
    b = left ? leftWrist : [421, 758, 141];
  const at = (t, r) => a.map((x, i) => mix(x, b[i], t)).concat(r);
  s.stroke(ink, [at(0, 55), at(0.45, 65), at(1, 59)], 1, 22);
  s.stroke(steel, [at(0.41, 69), at(0.76, 78), at(0.96, 78)], 1, 24);
  s.stroke(0x34416a, [at(0.65, 75), at(0.8, 80), at(0.84, 78)], 1, 20);
  if (left) {
    s.stroke(steel, [at(0.86, 77), at(0.95, 76), at(1, 68)], 1, 24);
    s.stroke(ink, [at(0.99, 59), at(1.07, 56)], 1, 24);
  } else {
    s.oval(steel, ...b, 39, 72, 35, 0, 26);
  }
}
export function hand(s, d) {
  if (d < 0) {
    s.oval(0x08606a, 396, 762, 162, 53, 58, 46);
    for (let i = 0; i < 4; i++) {
      const x = 344 + i * 8,
        y = 743 + i * 16;
      s.stroke(
        0xffb288,
        [
          [x + 3, y + 7, 172, 12],
          [x + 10, y - 4, 204, 17 - i],
          [x + 31, y - 12, 219, 12 - i],
        ],
        1,
        16,
      );
      s.oval(0xffbd96, x + 30, y - 12, 218, 12 - i, 12 - i, 12 - i);
    }
    s.oval(0xffb58e, 430, 725, 212, 15, 19, 17, -0.38);
    return;
  }
  // Palm faces the hip. The fingertips curl inward below the cuff.
  const [x, y, z] = leftWrist;
  s.oval(0x086371, x, y + 38, z + 18, 50, 56, 54, 0.1, 28);
  for (let i = 0; i < 4; i++) {
    const depth = z + 55 - i * 24;
    const end = y + 100 - (i - 1) ** 2 * 4;
    s.stroke(
      0x0a7a85,
      [
        [x + 20, y + 51, depth, 16],
        [x + 18, end - 16, depth, 15],
        [x - 5, end, depth, 13],
      ],
      1,
      16,
    );
    s.oval(pearl, x - 9, end, depth, 16, 13, 12, -0.3);
  }
  s.stroke(
    0x0a7a85,
    [
      [x - 10, y + 23, z + 49, 21],
      [x - 27, y + 45, z + 62, 20],
      [x - 29, y + 65, z + 56, 16],
    ],
    1,
    18,
  );
  s.oval(pearl, x - 28, y + 66, z + 57, 16, 17, 17);
}
