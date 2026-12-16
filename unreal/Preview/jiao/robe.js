import { gold, light, bronze, mix, tau } from '../guan/forms';

const cocoa = 0x512b25,
  ink = 0x2e201d,
  silk = 0x683a34,
  ochre = 0xc1844a,
  wine = 0x4b1831;
const crimson = 0xcd1328,
  pearl = 0xf3e3fa,
  skin = 0xffba8b;

export function tassel(s) {
  const [x, y, z] = s.origin;
  s.oval(gold, x, y, z, 16, 16, 16);
  s.oval(light, x, y + 14, z, 21, 9, 21);
  s.loft(
    pearl,
    [
      [y + 15, x, 12, z, 10],
      [y + 39, x, 27, z + 3, 22],
      [y + 90, x, 38, z + 9, 32],
      [y + 97, x, 31, z + 10, 27],
      [y + 92, x, 0.1, z + 12, 0.1],
    ],
    ([u, v, w], a, t) => {
      const fold = Math.cos(a * 10);
      const k = 1 + 0.067 * fold;
      return [x + (u - x) * k, v + t * 2 * fold, z + (w - z) * k, 0.88 + 0.14 * fold];
    },
    44,
    3,
  );
}

export function robe(s) {
  s.loft(
    ochre,
    [
      [811, 532, 136, 0, 112],
      [975, 534, 159, 0, 135],
      [1198, 539, 229, 0, 174],
      [1336, 542, 276, 0, 216],
      [1351, 542, 245, 0, 185],
      [1324, 542, 9, 0, 12],
    ],
    ([x, y, z], a, v) => {
      const fold = Math.cos(a * 21 - 0.65 * v),
        k = 1 + 0.055 * v * fold;
      return [540 + (x - 540) * k, y + v * (22 * Math.cos(a * 2) + 7 * fold), z * k, 0.95 + 0.17 * fold * v];
    },
    126,
    4,
  );
  for (const d of [-1, 1]) {
    const panel = (u, v) => {
      const a = mix(0.24 + 0.29 * v, Math.PI + 0.008, u),
        w = 177 + 211 * v * v + 10 * v * Math.cos(a * 7);
      return [
        533 + d * w * Math.sin(a),
        820 + v * (453 + 61 * Math.cos(a * 2)),
        (136 + 135 * v + 12 * v * Math.cos(6 * a)) * Math.cos(a),
        0.9 + 0.15 * Math.cos(a * 7),
      ];
    };
    s.surface(silk, 68, 24, (u, v) => panel(0.03 + 0.97 * u, 0.929 * v), false, d < 0);
    s.surface(gold, 68, 4, (u, v) => panel(u, 0.927 + 0.073 * v), false, d < 0);
    s.surface(gold, 4, 20, (u, v) => panel(u * 0.032, 0.93 * v), false, d < 0);
    s.edge(light, (t) => panel(0, t), 7);
    s.edge(light, (t) => panel(t, 1), 7, 64);
    s.edge(bronze, (t) => panel(t, 0.927), 3, 60);
    for (const start of [0.058, 0.27, 0.6, 0.84]) {
      const scroll = [
        [0, 0.94, 11],
        [0.017, 0.88, 19],
        [0.003, 0.779, 0.2],
        [0.032, 0.844, 13],
        [0.055, 0.888, 10],
        [0.084, 0.871, 12],
        [0.092, 0.815, 10],
        [0.07, 0.807, 7],
        [0.07, 0.829, 0.3],
      ];
      s.stroke(
        gold,
        scroll.map(([u, v, r]) => {
          const [x, y, z] = panel(start + u, v),
            a = mix(0.24 + 0.29 * v, Math.PI, start + u);
          return [x + d * 5 * Math.sin(a), y, z + 5 * Math.cos(a), r];
        }),
        0.65,
        12,
        3,
      );
    }
  }
}

export function stole(s) {
  for (const d of [-1, 1]) {
    const flap = (u, v) => [
      535 + d * (48 + 79 * v + u * (73 + 29 * v)),
      834 + v * (319 - 63 * Math.abs(2 * u - 1)),
      157 + 62 * v - 57 * u * u,
    ];
    s.surface(ink, 18, 12, flap, false, d < 0);
    for (const edge of [0, 1]) s.edge(gold, (t) => flap(edge, t), 8);
    s.edge(light, (t) => flap(t, 1), 10);
    const trim = [
      [0, 0.83],
      [0.21, 0.875],
      [0.49, 0.826],
      [0.76, 0.871],
      [1, 0.82],
    ];
    s.stroke(
      gold,
      trim.map(([u, v]) => {
        const [x, y, z] = flap(u, v);
        return [x, y, z + 5, 9];
      }),
      0.81,
      10,
      1,
    );
    const x = 535 + 177 * d;
    s.edge(light, (t) => [x + 26 * Math.sin(t * tau) ** 3, 1181 + 32 * Math.cos(t * tau) ** 3, 192], 6, 32);
    s.stroke(gold, [
      [x, 1143, 192, 8],
      [x, 1178, 193, 6],
      [x, 1220, 193, 6],
    ]);
    s.oval(gold, x, 1181, 198, 11, 11, 9);
  }
}

export function collar(s) {
  s.loft(ink, [
    [582, 531, 107, 0, 101],
    [657, 532, 212, 0, 147],
    [764, 532, 193, 0, 148],
    [863, 532, 160, 0, 140],
    [943, 532, 162, 0, 129],
  ]);
  s.loft(
    ochre,
    [
      [615, 531, 86, 114, 33],
      [771, 531, 78, 144, 38],
      [850, 531, 60, 141, 31],
      [972, 531, 69, 153, 30],
      [981, 531, 63, 150, 28],
    ],
    ([x, y, z], a) => [x, y, z, 0.92 + 0.16 * Math.cos(a * 10)],
  );
  s.surface(ochre, 42, 18, (u, v) => [
    531 + (2 * u - 1) * (31 + 45 * v),
    866 + 440 * v + 6 * Math.sin(tau * u),
    194 + 62 * v + 5 * Math.sin(3 * tau * u),
    0.92 + 0.18 * Math.sin(3 * tau * u),
  ]);
  s.loft(0x351e1d, [
    [810, 531, 156, 0, 155],
    [824, 531, 172, 0, 168],
    [856, 531, 175, 0, 169],
    [864, 531, 161, 0, 152],
  ]);
  for (const d of [-1, 1]) {
    s.stroke(
      cocoa,
      [
        [531 + d * 143, 629, 63, 58],
        [531 + d * 161, 744, 77, 64],
        [531 + d * 124, 856, 94, 53],
        [531 + d * 117, 918, 86, 36],
      ],
      0.8,
    );
    s.stroke(gold, [
      [531 + d * 69, 682, 164, 9],
      [531 + d * 88, 777, 146, 10],
      [531 + d * 100, 857, 165, 9],
    ]);
    // Stepped meander along the two silk lapels.
    const lapel = (u, v) => [531 + d * (117 + 62 * u + 26 * Math.sin(v * 3)), 647 + 347 * v, 158 + 22 * v - 26 * u];
    s.surface(cocoa, 12, 22, lapel, false, d < 0);
    for (const edge of [0, 1]) s.edge(gold, (t) => lapel(edge, t), 8);
    for (let i = 0; i < 3; i++) {
      const points = [
        [0, 0],
        [0.59, 0],
        [0.59, 0.071],
        [0.31, 0.071],
        [0.31, 0.157],
        [1, 0.157],
        [1, 0.237],
      ];
      s.stroke(
        light,
        points.map(([u, v]) => {
          const [x, y, z] = lapel(u, 0.14 + i * 0.23 + v);
          return [x, y, z + 5, 7];
        }),
        0.81,
        10,
        1,
      );
    }
    const ring = (u, v) => {
      const a = 0.045 + u * (Math.PI - 0.042),
        r = 135 + 107 * v;
      return [531 + d * r * Math.sin(a), 552 + v * 106 + (24 + 40 * v) * Math.cos(a), (149 + 71 * v) * Math.cos(a)];
    };
    s.surface(cocoa, 44, 10, ring, false, d < 0);
    s.edge(gold, (t) => ring(t, 1), 14, 50);
    for (const edge of [0, 1]) s.edge(light, (t) => ring(edge, t), 10);
    for (let i = 0; i < 9; i++) s.surface(gold, 4, 6, (u, v) => ring(0.012 + 0.11 * i + 0.043 * u, 0.76 + 0.24 * v), false, d < 0);
  }
  s.loft(
    0xe5d9db,
    [
      [811, 531, 49, 187, 27],
      [821, 531, 69, 187, 40],
      [859, 531, 69, 187, 40],
      [870, 531, 51, 187, 27],
    ],
    undefined,
    16,
    3,
  );
  for (const d of [-1, 1]) {
    s.oval(crimson, 531 + 83 * d, 843, 180, 21, 21, 21);
    s.oval(gold, 531 + 83 * d, 864, 178, 15, 7, 16);
  }
}

export function shoulder(s, d) {
  const x = 531 + 191 * d;
  s.stroke(
    silk,
    [
      [x, 652, 8, 58],
      [x + 38 * d, 722, 27, 100],
      [x + 78 * d, 827, 49, 96],
    ],
    0.96,
    20,
  );
  for (let i = 0; i < 6; i++) {
    const a = 0.38 + i * 0.44;
    s.oval(i === 3 ? gold : crimson, x + 86 * d * Math.sin(a), 746 - 76 * Math.cos(a), 52 + 18 * Math.sin(a), 26, 26, 26);
  }
}

export function sleeve(s, d) {
  const left = d > 0,
    x = left ? 771 : 244,
    y = left ? 863 : 1005;
  s.stroke(
    silk,
    [
      [531 + 242 * d, 752, 33, 70],
      [531 + d * 277, 836, 62, 95],
      [x, y, 113, 104],
    ],
    0.91,
    20,
  );
  // Bell sleeve with an inset wine lining. The raised rim and lining rotate with the elbow.
  const roll = left ? 0.13 : -0.22;
  const rim = (t, v, z) => {
    const u = (left ? 128 : 102) * Math.cos(t * tau) * v,
      j = (left ? 221 : 163) * Math.sin(t * tau) * v;
    return [
      x + u * Math.cos(roll) - j * Math.sin(roll),
      y + j * Math.cos(roll) + 28 * v * Math.cos(t * tau * 2),
      z - 49 * d * Math.cos(t * tau) - 29 * Math.sin(t * tau),
    ];
  };
  s.surface(cocoa, 48, 12, (u, v) => rim(u, 1 - 0.43 * v * v, 237 - 181 * v), true);
  s.surface(gold, 48, 4, (u, v) => rim(u, 1 - 0.15 * v, 237 + 21 * v), true);
  s.surface(wine, 48, 10, (u, v) => rim(u, 0.85 * (1 - v), 258 - 84 * v), true);
  s.edge(light, (t) => rim(t, 1, 237), 9, 48);
  s.edge(gold, (t) => rim(t, 0.85, 258), 6, 48);
  if (left) {
    s.stroke(
      skin,
      [
        [765, 852, 137, 63],
        [769, 779, 244, 68],
        [787, 683, 334, 57],
        [793, 639, 352, 60],
      ],
      0.89,
      22,
    );
  } else {
    s.stroke(
      skin,
      [
        [245, 975, 159, 48],
        [235, 969, 251, 60],
        [232, 984, 312, 43],
      ],
      0.92,
      20,
    );
  }
}

export function beads(s, d) {
  const [x, y, z] = s.origin;
  for (let i = 0; i < 13; i++) {
    const a = (tau * i) / 13;
    const r = i === 2 || i === 9 ? 22 : 27;
    s.oval(
      r === 22 ? gold : crimson,
      x + 99 * Math.sin(a),
      y + 63 * Math.cos(a) - 15 * d * Math.sin(a),
      z + 78 * Math.cos(a),
      r,
      r,
      r,
      0,
      18,
    );
  }
  s.stroke(gold, [
    [x + 81 * d, y + 24, z + 42, 7],
    [x + 88 * d, y + 65, z + 46, 6],
    [x + 87 * d, y + 86, z + 49, 6],
  ]);
}

export function palm(s, d) {
  const [x, y, z] = s.origin;
  s.oval(skin, x, y, z, 75, 55, 58, -0.22 * d, 26);
}
export function thumb(s, d) {
  const [x, y, z] = s.origin;
  s.stroke(
    skin,
    [
      [x, y, z, 25],
      [x + d * 26, y - 24, z + 9, 22],
      [x + d * 46, y - 57, z + 20, 18],
      [x + d * 47, y - 61, z + 21, 13],
    ],
    1,
    18,
  );
  s.oval(0xffddc5, x + d * 46, y - 56, z + 38, 12, 14, 5, 0.36 * d);
}
export function fingers(s, d) {
  const [x, y, z] = s.origin;
  for (let i = 0; i < 4; i++) {
    const a = x + d * (i - 1.5) * 34,
      length = [68, 93, 100, 89][i];
    s.stroke(
      skin,
      [
        [a, y + 15, z - 16, 21],
        [a, y - 10, z + 8, 20],
        [a + d * 3, y - length * 0.59, z + 22, 19],
        [a - d * 12, y - length + 4, z + 9, 17],
        [a - d * 18, y - length, z, 10],
      ],
      0.98,
      18,
      4,
    );
    s.oval(0xffe2cc, a - d * 12, y - length + 5, z + 24, 13, 13, 5, -0.28 * d);
  }
}

export function shoe(s, d) {
  const x = 531 + d * 206;
  s.oval(ink, x, 1370, 23, 101, 53, 123, 0, 26);
  s.loft(gold, [
    [1373, x, 92, 31, 119],
    [1398, x, 104, 41, 133],
    [1420, x, 101, 42, 130],
    [1427, x, 0.1, 46, 0.1],
  ]);
  s.stroke(
    light,
    [
      [x + d * 65, 1412, 129, 17],
      [x + d * 48, 1381, 155, 19],
      [x + d * 14, 1374, 166, 14],
      [x + d * 3, 1391, 168, 9],
      [x + d * 17, 1391, 167, 0.5],
    ],
    0.61,
  );
}
