import { tau } from '../guan/forms';

const blue = 0x314fa6,
  ice = 0x6985ce,
  gold = 0xefaa33,
  light = 0xffce62,
  silk = 0x191632,
  deep = 0x172251;
const mid = 544;
function scroll(s, at, k) {
  const spiral = (t) => {
    const a = -1.35 + t * 6.1,
      r = k * (1 - t * 0.8);
    return at(Math.cos(a) * r, Math.sin(a) * r);
  };
  s.stroke(
    gold,
    Array.from({ length: 14 }, (_, i) => [...spiral(i / 13), k * (0.34 - i * 0.018)]),
    0.82,
    14,
    3,
  );
}

export function mantle(s) {
  for (const d of [-1, 1]) {
    const x = (u) => mid + d * u;
    const cape = (u, v) => {
      const a = u * 1.92,
        fold = 1 + 0.042 * v * Math.cos(a * 12);
      return [
        x((156 + 269 * v ** 1.55) * Math.sin(a) * fold),
        590 + v * (611 + 118 * u ** 4 + 14 * Math.cos(10 * a)),
        -62 - 107 * v - 179 * Math.sin(Math.PI * v) - (83 + 184 * v) * Math.cos(a) * fold,
      ];
    };
    s.surface(0xb00c19, 64, 20, cape, false, d > 0);
    s.edge(0x800819, (t) => cape(t, 1), 9, 56);
    s.edge(gold, (t) => cape(0.98, 0.08 + 0.89 * t), 5, 28);
    s.edge(gold, (t) => cape(t, 0.968), 7, 64);
    s.edge(gold, (t) => cape(0.32 * t, 0.93 - 0.052 * Math.sin(t * Math.PI)), 4, 24);
    s.edge(0xe6271c, (t) => cape(0.69, t), 4, 26);
    s.edge(gold, (t) => cape(0.14 * t, 0.21 + 0.12 * t), 5, 18);
    s.edge(gold, (t) => cape(0.14 * t, 0.51 - 0.18 * t), 5, 18);
    s.edge(gold, (t) => cape(0.065 * t, 0.267 + 0.05 * t), 4, 16);
    s.edge(gold, (t) => cape(0.065 * t, 0.419 - 0.102 * t), 4, 16);
    const flame = (u, v, r) => [...cape(u, v), r];
    s.stroke(
      gold,
      [flame(0.86, 0.96, 6), flame(0.9, 0.91, 11), flame(0.89, 0.84, 15), flame(0.84, 0.8, 10), flame(0.86, 0.7, 0.4)],
      0.86,
      16,
    );
    s.stroke(gold, [flame(0.86, 0.96, 8), flame(0.81, 0.92, 16), flame(0.8, 0.88, 13), flame(0.83, 0.86, 11), flame(0.84, 0.89, 1)], 0.96);
    // Overlapping scales run from the neck down over the upper arm.
    s.oval(deep, x(159), 634, 1, 96, 58, 101, 0.21 * d, 28);
    const plate = (u, v) => [
      x(109 + v * 162 + 19 * Math.sin(u * Math.PI)),
      633 + 50 * v - 66 * Math.sin(Math.PI * u),
      109 * Math.cos(Math.PI * v * 0.22) * Math.cos(u * Math.PI),
    ];
    for (let i = 0; i < 4; i++) {
      s.surface(i % 2 ? blue : deep, 18, 7, (u, v) => plate(u, (i + v) / 4), false, d < 0);
      s.edge(i === 3 ? light : ice, (t) => plate(t, (i + 1) / 4), i === 3 ? 9 : 4, 20);
      s.oval(ice, ...plate(0.06, (i + 0.5) / 4), 7, 7, 6);
    }
    s.edge(gold, (t) => plate(0, t), 8);
    s.stroke(
      gold,
      [
        [x(101), 655, 115, 4],
        [x(121), 624, 107, 17],
        [x(173), 592, 69, 22],
        [x(215), 546, 33, 0.2],
      ],
      0.85,
      20,
    );
    scroll(s, (a, b) => [x(153 + a), 619 + b, 107], 26);
    s.oval(light, x(139), 601, 60, 22, 25, 23);
  }
}

export function jacket(s) {
  s.loft(deep, [
    [561, mid, 55, 0, 53],
    [636, mid, 130, 0, 91],
    [711, mid, 140, 0, 115],
    [790, mid, 116, 0, 111],
    [855, mid, 116, 0, 101],
  ]);
  s.oval(0x96719c, mid, 603, 19, 109, 72, 94, 0, 32);
  for (const d of [-1, 1]) {
    const x = (u) => mid + d * u;
    for (let i = 0; i < 3; i++) s.oval(0xb390ac, x(20 + 29 * i), 623 - 9 * i, 98 - i * 10, 20, 51, 18, d * (0.2 + 0.15 * i), 17);
    for (let i = 0; i < 2; i++)
      s.stroke(
        i ? ice : blue,
        [
          [x(5), 705 - i * 27, 126, 8],
          [x(56), 692 - i * 25, 103, 19],
          [x(104), 655 - i * 22, 70, 16],
          [x(114), 597 - i * 13, 28, 4],
        ],
        0.7,
        22,
      );
    s.stroke(
      blue,
      [
        [x(9), 716, 113, 6],
        [x(93), 708, 94, 10],
        [x(101), 751, 88, 9],
        [x(89), 789, 100, 9],
        [x(0), 792, 122, 8],
      ],
      0.7,
    );
  }
  for (let j = 1; j >= 0; j--)
    for (let i = -4; i <= 4; i++) {
      const u = i * 18 + (j ? 4 : -4);
      s.oval(i % 2 ? blue : 0x475fb9, mid + u, 738 + 25 * j, 115 - u * u * 0.0034, 11, 19, 7, 0, 14);
    }
  s.oval(0xf3e1ec, mid, 699, 139, 37, 21, 16);
  for (const d of [-1, 1]) {
    s.stroke(
      0xfff1f4,
      [
        [mid + 13 * d, 709, 151, 8],
        [mid + 18 * d, 692, 151, 12],
        [mid + 23 * d, 674, 146, 0.2],
      ],
      0.9,
    );
    s.oval(silk, mid + 15 * d, 699, 163, 10, 5, 4, -0.55 * d);
  }
  s.loft(silk, [
    [790, mid, 125, 0, 119],
    [822, mid, 137, 0, 135],
    [859, mid, 133, 0, 136],
  ]);
  s.edge(gold, (t) => [mid + 139 * Math.sin(t * tau), 822, 136 * Math.cos(t * tau)], 10, 50);
  for (const d of [-1, 1]) scroll(s, (a, b) => [mid + (61 + a) * d, 830 + b, 146], 30);
  s.oval(0x4e198a, mid, 819, 147, 30, 30, 26, 0, 30);
  s.oval(0xe2bcff, mid - 4, 804, 169, 5, 5, 3);
}

export function skirt(s) {
  s.loft(silk, [
    [842, mid, 111, 0, 111],
    [919, mid, 154, 0, 127],
    [1035, mid, 171, 0, 114],
    [1095, mid, 135, 0, 93],
  ]);
  for (const d of [-1, 1]) {
    const x = (u) => mid + d * u;
    for (let i = 1; i >= 0; i--) {
      const lamella = (u, v) => {
        const a = 0.31 + 0.085 * i + 2.79 * u;
        return [
          x(Math.sin(a) * (150 + 114 * v - 9 * i) + 50 * v * (1 - u)),
          841 + (217 + i * 73 - 35 * Math.sin(a * 4)) * v,
          Math.cos(a) * (168 + 70 * v - i * 27),
        ];
      };
      s.surface(i ? deep : blue, 44, 12, lamella, false, d < 0);
      s.edge(i ? 0xddd9f1 : gold, (t) => lamella(t, 1), 10, 50);
      s.edge(i ? ice : light, (t) => lamella(0, t), 8);
    }
    s.stroke(
      light,
      [
        [x(123), 1022, 224, 6],
        [x(150), 1004, 213, 14],
        [x(170), 951, 174, 14],
        [x(145), 930, 171, 13],
        [x(134), 949, 188, 0.2],
      ],
      0.78,
    );
  }
}

export function tabard(s) {
  const panel = (u, v) => [
    mid + (u * 2 - 1) * (34 + 42 * v),
    854 + v * (246 - 27 * Math.abs(u * 2 - 1) + 14 * Math.cos(tau * 3 * u)),
    162 + v * 76,
  ];
  s.surface(0x526dbe, 48, 16, panel);
  s.edge(light, (t) => panel(t, 1), 9, 48);
  for (const u of [0, 1]) {
    const x = (a) => mid + (u * 2 - 1) * a;
    s.edge(gold, (t) => panel(u, t), 8);
    s.stroke(
      0xbec5f8,
      [
        [mid, 1099, 244, 1],
        [x(11), 1050, 226, 9],
        [x(26), 1024, 220, 8],
        [x(21), 986, 207, 0.1],
      ],
      0.71,
    );
  }
}
export function shoulder(s, d) {
  s.oval(silk, mid + 198 * d, 667, 0, 116, 57, 61, 0, 26);
}
export function sleeve(s, d) {
  const x = (u) => mid + d * u;
  s.oval(silk, x(311), 667, 0, 95, 48, 49, 0, 25);
  for (const a of [286, 362]) {
    const r = a === 286 ? 47 : 39;
    s.edge(gold, (t) => [x(a), 667 + Math.sin(t * tau) * r, r * Math.cos(t * tau)], 13, 28);
    s.oval(light, x(a), 650, r, 11, 17, 9);
  }
  s.oval(gold, x(316), 638, 38, 47, 9, 13, 0.09 * d);
}

export function boots(s, d) {
  const x = mid + 154 * d;
  s.loft(silk, [
    [1195, x, 77, 0, 70],
    [1306, x, 57, 0, 61],
    [1351, x, 65, 22, 97],
    [1400, x, 67, 39, 114],
  ]);
  s.oval(0x282056, x, 1361, 67, 79, 57, 95, 0, 28);
  s.loft(gold, [
    [1376, x, 77, 51, 115],
    [1399, x, 80, 51, 118],
    [1414, x, 70, 51, 105],
    [1414, x, 0.1, 51, 0.1],
  ]);
  for (const [y, r] of [
    [1202, 96],
    [1315, 70],
  ])
    s.edge(gold, (t) => [x + r * Math.sin(t * tau), y - 12 * Math.cos(t * tau), r * Math.cos(t * tau)], 10, 28);
  s.loft(
    light,
    [
      [1154, x, 1, 92, 1],
      [1197, x, 33, 97, 28],
      [1231, x, 0.2, 102, 0.2],
    ],
    undefined,
    5,
    3,
  );
  scroll(s, (a, b) => [x + a, 1334 + b, 153], 23);
}
