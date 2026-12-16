import { tau, mix, curve } from '../guan/forms';

const silk = 0x40204f,
  shade = 0x28192f,
  plum = 0x793491,
  lilac = 0xf7dfee,
  gold = 0xeaa32a,
  light = 0xffc64b,
  leather = 0x392838,
  steel = 0x474354,
  boot = 0x291f32;
const mid = 544;

// The plume shafts, teardrop markings and two tiers of down move as one mantle.
export function mantle(s) {
  for (const d of [-1, 1]) {
    const X = (x) => mid + x * d;
    for (const [x, y, w, h] of [
      [106, 619, 365, 354],
      [114, 668, 435, 517],
    ]) {
      for (let i = 0; i < 4; i++) {
        const u = i / 5;
        const cx = mix(x, w, u),
          cy = mix(y, h, u);
        s.stroke(
          lilac,
          [
            [X(cx - 48), cy + 20, -113, 11],
            [X(cx + 6), cy - 8, -102, 42],
            [X(cx + 42), cy - 57, -97, 31],
            [X(cx + 36), cy - 68, -79, 0.3],
          ],
          0.71,
          20,
          5,
        );
        s.stroke(
          0xfcebf2,
          [
            [X(cx - 40), cy + 15, -47, 3],
            [X(cx + 6), cy + 6, -49, 35],
            [X(cx + 64), cy - 6, -62, 27],
            [X(cx + 83), cy - 13, -83, 0.3],
          ],
          0.68,
          20,
          5,
        );
      }
      const vane = (c, z, k) => {
        const cx = mix(x, w, 0.78),
          cy = mix(y, h, 0.78);
        s.stroke(
          c,
          [
            [X(cx - (w - x) * 0.26 * k), cy + (y - h) * 0.26 * k, z, 1],
            [X(cx - (w - x) * 0.08 * k), cy + (y - h) * 0.08 * k, z, 42 * k],
            [X(cx + (w - x) * 0.05 * k), cy - (y - h) * 0.05 * k, z, 46 * k],
            [X(cx + (w - x) * 0.22 * k), cy - (y - h) * 0.22 * k, z, 0.2],
          ],
          0.49,
          26,
          6,
        );
      };
      s.stroke(plum, [
        [X(x), y, -12, 5],
        [X(mix(x, w, 0.42)), mix(y, h, 0.42), -18, 6],
        [X(mix(x, w, 0.76)), mix(y, h, 0.76), -12, 8],
      ]);
      vane(lilac, -47, 1);
      vane(0xce56ca, -10, 0.67);
      vane(0x82008b, 5, 0.43);
    }
  }
}
export function jacket(s) {
  s.oval(0xf3a878, mid, 588, 36, 53, 56, 64);
  s.loft(leather, [
    [566, mid, 60, 0, 55],
    [620, mid, 114, 0, 94],
    [683, mid, 136, 0, 109],
    [798, mid, 109, 0, 105],
    [848, mid, 112, 0, 101],
  ]);
  s.oval(0x29212c, mid, 694, 66, 95, 99, 79);
  s.oval(silk, mid, 706, 35, 137, 102, 86, 0, 34);
  for (const d of [-1, 1]) {
    const X = (x) => mid + x * d;
    s.stroke(
      silk,
      [
        [X(53), 692, 119, 12],
        [X(88), 598, 66, 42],
        [X(128), 559, 27, 36],
        [X(176), 549, 29, 0.2],
      ],
      0.5,
      26,
      5,
    );
    s.stroke(
      plum,
      [
        [X(46), 696, 137, 6],
        [X(96), 601, 114, 10],
        [X(134), 563, 77, 9],
        [X(176), 549, 29, 0.3],
      ],
      0.8,
      20,
    );
    const plate = (u, v) => {
      const [x, y, z] = curve(
        [
          [70, 625, 85],
          [143, 612, 53],
          [201, 601, 32],
          [225, 604, 18],
          [211, 623, 29],
        ],
        v,
      );
      return [X(x + 41 * (u - 0.5)), y + (u - 0.5) * 38, z + 82 * Math.cos((u - 0.15) * 2.15), 1 + 0.09 * Math.sin(5 * u)];
    };
    s.surface(silk, 18, 30, plate, false, d < 0);
    s.edge(gold, (t) => plate(0, t), 10);
    s.stroke(
      silk,
      [
        [X(84), 655, 126, 14],
        [X(142), 617, 123, 33],
        [X(188), 601, 94, 16],
        [X(222), 603, 48, 1],
      ],
      0.75,
      24,
    );
    s.stroke(
      light,
      [
        [X(71), 653, 151, 7],
        [X(115), 649, 154, 10],
        [X(179), 609, 112, 10],
        [X(221), 602, 48, 0.3],
      ],
      0.7,
      20,
    );
    s.stroke(
      gold,
      [
        [X(60), 677, 156, 1],
        [X(91), 671, 170, 14],
        [X(100), 647, 170, 13],
        [X(80), 637, 173, 11],
        [X(73), 651, 181, 9],
        [X(87), 651, 183, 4],
      ],
      0.88,
      20,
      5,
    );
    s.stroke(
      gold,
      [
        [X(0), 678, 151, 10],
        [X(22), 627, 141, 9],
        [X(67), 604, 90, 7],
      ],
      0.61,
      18,
    );
    s.stroke(
      light,
      [
        [X(0), 706, 145, 4],
        [X(28), 685, 154, 9],
        [X(69), 664, 151, 3],
      ],
      0.7,
      16,
    );
  }
  s.oval(gold, 544, 681, 161, 16, 25, 15);
  s.loft(shade, [
    [729, 544, 111, 4, 129],
    [775, 544, 106, 4, 133],
    [845, 544, 116, 4, 126],
  ]);
  for (const [y, c, r] of [
    [747, plum, 9],
    [822, gold, 16],
  ]) {
    s.edge(c, (t) => [544 + 119 * Math.sin(t * tau), y - 6 * Math.cos(t * tau), 147 * Math.cos(t * tau)], r, 56, 16);
  }
  for (const d of [-1, 1]) {
    s.stroke(plum, [
      [544 + 100 * d, 673, 129, 9],
      [544 + 55 * d, 744, 128, 10],
      [544 + 43 * d, 810, 140, 8],
      [544 + 48 * d, 848, 157, 7],
    ]);
    s.oval(light, 544 + d * 52, 820, 166, 13, 20, 14);
  }
  s.oval(gold, mid, 818, 166, 34, 38, 21);
  for (let i = 0; i < 3; i++)
    for (const d of [-1, 1])
      s.stroke(
        i === 1 ? gold : light,
        [
          [544, 852 + i * 20, 190, 2],
          [544 + d * 20, 834 + i * 20, 183, 12],
          [544 + d * (44 - 5 * i), 784 + i * 29, 170, 0.3],
        ],
        0.6,
        18,
        5,
      );
}
export function skirt(s) {
  const robe = (u, v) => {
    const a = (u - 0.5) * tau,
      r = 126 + 133 * v,
      f = 1 + 0.034 * v * Math.cos(14 * a);
    return [
      544 + Math.sin(a) * r * f,
      816 + 404 * v - 39 * v * Math.sin(a) ** 2,
      Math.cos(a) * (134 + 85 * v) * f,
      0.93 + 0.09 * Math.cos(14 * a),
    ];
  };
  s.surface(shade, 96, 24, robe, true);
  s.edge(gold, (t) => robe(t, 1), 11, 88);
  for (const d of [-1, 1]) {
    function layer(c, start, end, z, r, y0, y1, depth) {
      const fabric = (u, v) => {
        const a = mix(start, end, u);
        return [544 + d * Math.sin(a) * (117 + r * v), mix(y0, y1, v) - v * u * 36, Math.cos(a) * (z + depth * v) + 7 * Math.sin(3.14 * u)];
      };
      s.surface(c, 24, 25, fabric, false, d < 0);
      return fabric;
    }
    const shell = layer(steel, 0.38, 1.49, 160, 155, 819, 1143, 80);
    s.edge(gold, (t) => shell(t, 1), 10);
    s.edge(gold, (t) => shell(0, t), 9);
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 4; j++) {
        const u = 0.09 + 0.21 * j + (i % 2) * 0.084,
          v = 0.43 + i * 0.117;
        s.edge(0x292637, (t) => shell(u + (t - 0.5) * 0.21, v + 0.078 * Math.sin(t * Math.PI)), 2.7, 10, 6);
      }
    const train = layer(silk, 1.19, Math.PI, 172, 244, 809, 1197, 123);
    s.edge(gold, (t) => train(t, 1), 10);
    s.edge(plum, (t) => train(1, t), 7);
    for (const a of [0.14, 0.29, 0.52, 0.77]) s.edge(0x542567, (t) => train(a, t), 4, 23, 8);
    s.edge(plum, (t) => train(0, t), 9);
    s.surface(
      0x431955,
      16,
      21,
      (u, v) => [mid + d * mix(101 + 113 * v, 110 + 229 * v, u), 820 + 351 * v, 41 + 31 * v - 14 * u],
      false,
      d < 0,
    );
    const ribbon = layer(0xe2c5d8, 0.8, 1.16, 193, 205, 648, 1092, 96);
    s.edge(0xeccfdc, (t) => ribbon(t, 1), 4);
    s.stroke(
      plum,
      [
        [544 + d * 41, 828, 179, 7],
        [544 + d * 52, 934, 201, 10],
        [544 + d * 97, 958, 177, 11],
        [544 + d * 120, 935, 157, 10],
        [544 + d * 101, 907, 179, 0.3],
      ],
      0.7,
      22,
      6,
    );
  }
}
export function tabard(s) {
  const cloth = (u, v) => {
    const w = 2 * u - 1;
    return [mid + w * (46 + 42 * v), 849 + 410 * v - Math.abs(w) * 60 * v, 171 + 84 * v - 13 * w * w];
  };
  s.surface(0x623849, 24, 24, cloth);
  s.edge(gold, (t) => cloth(t, 1), 10);
  for (const d of [-1, 1]) {
    s.edge(gold, (t) => cloth(d < 0 ? 0 : 1, t), 9);
    s.edge(plum, (t) => cloth(d < 0 ? 0.09 : 0.91, t), 7);
    s.stroke(
      plum,
      [
        [mid, 1191, 255, 9],
        [mid + 32 * d, 1147, 254, 11],
        [mid + 72 * d, 1157, 244, 3],
      ],
      0.54,
      18,
      5,
    );
    s.stroke(
      plum,
      [
        [mid + 11 * d, 1054, 222, 0.1],
        [mid + 23 * d, 1025, 222, 10],
        [mid + 39 * d, 1029, 222, 0.2],
      ],
      0.63,
      16,
    );
  }
}
export function shoulder(s, d) {
  s.oval(silk, 544 + 187 * d, 685, 0, 116, 64, 70, 0.14 * d, 34);
  s.oval(silk, 544 + 183 * d, 681, 26, 78, 61, 59, 0.18 * d, 28);
  s.stroke(
    gold,
    [
      [544 + d * 133, 666, 81, 7],
      [544 + d * 179, 735, 88, 12],
      [544 + d * 209, 739, 77, 11],
      [544 + d * 262, 639, 25, 6],
    ],
    0.82,
    20,
    6,
  );
}
export function sleeve(s, d) {
  const bell = (u, v) => {
    const a = (u - 0.5) * tau,
      h = 55 + 104 * v,
      x = 544 + d * (206 + 179 * v);
    return [x, 686 + 102 * v + Math.sin(a) * h, Math.cos(a) * (60 + 34 * v), 0.94 + 0.09 * Math.cos(4 * a)];
  };
  s.surface(silk, 42, 18, bell, true, d > 0);
  s.edge(gold, (t) => bell(t, 0.78), 6, 48);
  s.edge(0xecd3e5, (t) => bell(t, 0.96), 19, 72, 16);
  s.oval(0x311434, 544 + d * 380, 787, 0, 18, 155, 93, 0, 32);
  s.oval(gold, 544 + d * 391, 666, 0, 17, 38, 42);
  s.stroke(
    gold,
    [
      [544 + d * 376, 922, 39, 3],
      [544 + d * 318, 853, 69, 13],
      [544 + d * 309, 822, 76, 16],
      [544 + d * 329, 795, 83, 15],
      [544 + d * 350, 811, 87, 11],
      [544 + d * 341, 835, 87, 8],
      [544 + d * 329, 822, 90, 0.3],
    ],
    0.73,
    18,
    5,
  );
}
export function boots(s, d) {
  const x = 544 + 154 * d;
  s.loft(boot, [
    [1214, x, 60, 0, 69],
    [1316, x, 56, 0, 68],
    [1364, x, 71, 46, 114],
    [1389, x, 66, 45, 107],
    [1398, x, 18, 45, 32],
  ]);
  s.loft(gold, [
    [1371, x, 71, 46, 113],
    [1384, x, 76, 46, 117],
    [1408, x, 73, 45, 114],
    [1414, x, 57, 45, 102],
    [1414, x, 1, 42, 1],
  ]);
  s.stroke(
    light,
    [
      [x + d * 23, 1393, 161, 14],
      [x + d * 17, 1341, 141, 13],
      [x - d * 17, 1332, 137, 11],
      [x - d * 17, 1363, 162, 9],
      [x, 1356, 163, 3],
    ],
    0.65,
    18,
    5,
  );
}
