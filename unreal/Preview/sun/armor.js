import { tau, mix } from '../guan/forms';
import { mask } from './portrait';

const gold = 0xe69618,
  light = 0xffc33d,
  red = 0xc91916,
  wine = 0x85111b,
  silk = 0x452046,
  brown = 0x542215;
const mid = 544;
function stripes(s, at, n, flip) {
  // Join the colour bands edge-to-edge so folds never clip through a raised stripe.
  const boundary = (i, u, side) => {
    if (i < 0) return 0;
    if (i >= n) return 1;
    const tip = (i % 2 ? 0.43 : 0.82) + 0.12 * Math.sin(i * 1.4);
    const w = Math.min(1, Math.abs(u - tip) * 3.6);
    return (i + 0.44 + 0.21 * Math.sin(tau * u * 1.8 + i) + 0.08 * Math.cos(tau * u * 3) + side * 0.19 * w) / n;
  };
  for (let i = 0; i <= n; i++) {
    s.surface(0xf08c1a, 56, 6, (u, v) => at(u, mix(boundary(i - 1, u, 1), boundary(i, u, -1), v)), false, flip);
    if (i < n) s.surface(brown, 56, 3, (u, v) => at(u, boundary(i, u, 2 * v - 1)), false, flip);
  }
}

export function mantle(s) {
  for (const d of [-1, 1]) {
    const X = (x) => mid + x * d;
    const cape = (u, v) => {
      const a = u * 2.19,
        f = 1 + 0.028 * v * Math.cos(13 * a);
      return [
        X((155 + 296 * v) * Math.sin(a) * f),
        609 + 605 * v + v * (46 * u + 17 * Math.cos(11 * a)),
        -46 - 102 * v - (100 + 190 * v) * Math.cos(a) * f,
      ];
    };
    stripes(s, cape, 5, d > 0);
    s.edge(gold, (t) => cape(t, 1), 11, 60);
    s.edge(light, (t) => cape(1, t), 8);
    s.oval(gold, X(168), 661, 0, 107, 63, 98, 0.26 * d, 30);
    s.oval(light, X(162), 651, 12, 99, 49, 91, 0.26 * d, 30);
    s.stroke(
      gold,
      [
        [X(91), 643, 100, 4],
        [X(143), 702, 104, 20],
        [X(199), 716, 106, 25],
        [X(259), 666, 85, 21],
        [X(250), 643, 67, 1],
      ],
      0.8,
      21,
      6,
    );
    s.stroke(
      light,
      [
        [X(129), 685, 118, 3],
        [X(157), 706, 129, 15],
        [X(193), 672, 124, 17],
        [X(185), 644, 114, 13],
        [X(163), 658, 120, 10],
        [X(181), 661, 129, 2],
      ],
      0.8,
      20,
      5,
    );
  }
}

export function jacket(s) {
  s.oval(0xf6a372, mid, 597, 24, 58, 52, 58);
  s.loft(red, [
    [580, mid, 54, 0, 53],
    [623, mid, 122, 0, 88],
    [708, mid, 149, 0, 124],
    [790, mid, 119, 0, 111],
    [852, mid, 115, 0, 105],
  ]);
  s.oval(silk, mid, 613, 26, 97, 34, 76);
  for (const d of [-1, 1]) {
    const X = (x) => mid + d * x;
    s.stroke(
      silk,
      [
        [X(0), 666, 123, 5],
        [X(37), 631, 110, 19],
        [X(87), 592, 55, 18],
        [X(95), 574, 34, 0.2],
      ],
      0.74,
      18,
    );
    s.stroke(
      light,
      [
        [X(0), 780, 121, 9],
        [X(5), 681, 128, 10],
        [X(64), 648, 93, 10],
        [X(101), 596, 56, 4],
      ],
      0.85,
      16,
    );
    s.stroke(
      light,
      [
        [X(11), 780, 122, 2],
        [X(42), 747, 121, 15],
        [X(83), 755, 104, 12],
        [X(115), 724, 88, 11],
        [X(103), 693, 88, 10],
        [X(84), 700, 110, 7],
        [X(90), 713, 114, 1],
      ],
      0.82,
      20,
      5,
    );
  }
  s.loft(wine, [
    [752, mid, 127, 0, 119],
    [776, mid, 142, 0, 137],
    [832, mid, 140, 0, 139],
    [870, mid, 151, 0, 137],
  ]);
  for (const y of [811, 839])
    s.edge(y === 811 ? gold : light, (t) => [mid + 140 * Math.sin(t * tau), y + 9 * Math.cos(t * tau), 143 * Math.cos(t * tau)], 15, 52);
  mask(s, mid, 817, 161, 0.92);
}

export function skirt(s) {
  s.loft(silk, [
    [826, mid, 117, 0, 105],
    [924, mid, 156, 0, 135],
    [1039, mid, 200, 0, 139],
    [1099, mid, 167, 0, 107],
  ]);
  for (const d of [-1, 1]) {
    const panel = (u, v) => {
      const a = 0.27 + u * 2.8;
      return [mid + d * Math.sin(a) * (137 + 117 * v), 850 + 211 * v - 36 * Math.sin(a), Math.cos(a) * (156 + 51 * v)];
    };
    stripes(s, panel, 3, d < 0);
    s.edge(gold, (t) => panel(0, t), 10);
    for (const v of [0.32, 1]) {
      s.edge(0xffefe5, (t) => panel(t, v), 18, 48);
      for (let i = 0; i < 35; i++) s.oval(0xfff7f0, ...panel(i / 34, v), 20, 19, 20, 0, 12);
    }
    s.stroke(
      gold,
      [
        [mid + 44 * d, 853, 187, 9],
        [mid + 63 * d, 896, 205, 17],
        [mid + 81 * d, 949, 226, 12],
      ],
      0.72,
    );
  }
}
export function tabard(s) {
  const bib = (u, v) => [mid + (2 * u - 1) * (43 + 29 * v), 863 + 308 * v - 63 * v * Math.abs(2 * u - 1), 184 + 63 * v];
  s.surface(red, 20, 18, bib);
  s.edge(light, (t) => bib(t, 1), 11);
  for (const u of [0, 1]) {
    const X = (x) => mid + (2 * u - 1) * x;
    s.edge(light, (t) => bib(u, t), 10);
    s.stroke(
      gold,
      [
        [X(36), 939, 200, 1],
        [X(30), 995, 217, 9],
        [X(43), 1030, 229, 9],
        [X(19), 1038, 230, 8],
        [X(17), 1021, 226, 0.2],
      ],
      0.72,
    );
  }
}
export function shoulder(s, d) {
  s.oval(silk, mid + 193 * d, 667, 0, 116, 64, 67, 0, 30);
  s.oval(0x562858, mid + 217 * d, 666, 8, 77, 62, 62, 0, 23);
}
export function sleeve(s, d) {
  const X = (x) => mid + d * x;
  s.oval(red, X(312), 667, 0, 94, 52, 52, 0, 28);
  for (const x of [256, 365]) {
    const r = x === 256 ? 57 : 44;
    s.edge(light, (t) => [X(x), 667 + r * Math.sin(t * tau), r * Math.cos(t * tau)], 11, 32);
  }
  s.stroke(
    gold,
    [
      [X(249), 667, 53, 9],
      [X(278), 667, 58, 20],
      [X(331), 667, 56, 15],
      [X(369), 667, 44, 9],
    ],
    0.55,
    18,
  );
  s.oval(light, X(282), 667, 71, 11, 11, 8);
  s.oval(wine, X(380), 667, 0, 21, 38, 43);
}
export function boots(s, d) {
  const x = mid + d * 154;
  s.loft(wine, [
    [1210, x, 67, 0, 62],
    [1310, x, 55, 0, 65],
    [1352, x, 67, 31, 97],
    [1401, x, 66, 43, 111],
  ]);
  s.loft(gold, [
    [1374, x, 65, 44, 110],
    [1387, x, 77, 45, 124],
    [1409, x, 77, 44, 121],
    [1414, x, 52, 41, 97],
    [1414, x, 1, 42, 1],
  ]);
  s.oval(red, x, 1361, 84, 70, 39, 86, 0, 28);
  s.edge(light, (t) => [x + 86 * Math.sin(t * tau), 1259 - 9 * Math.cos(t * tau), 85 * Math.cos(t * tau)], 11, 32);
  for (const f of [-1, 1]) {
    s.stroke(
      light,
      [
        [x, 1293, 96, 9],
        [x + f * 12, 1260, 101, 8],
        [x + f * 42, 1227, 98, 6],
        [x + f * 62, 1244, 89, 2],
      ],
      0.77,
    );
    s.edge(gold, (t) => [x + f * mix(0, 69, t), 1387 - 36 * Math.sin(t * Math.PI), 165 - 57 * t * t], 7);
  }
}
