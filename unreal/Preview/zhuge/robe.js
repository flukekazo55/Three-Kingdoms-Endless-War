import { mix, tau, curve } from '../guan/forms';

const silk = 0x2f8633,
  pine = 0x155424,
  ink = 0x213a2c,
  cream = 0xf9efe1,
  gold = 0xe59d21,
  light = 0xffc442,
  bronze = 0xa15815;
const mid = 548;

export function skirt(s) {
  // The underdress opens into fluted folds, with a rolled edge and a shaded underside.
  s.loft(
    cream,
    [
      [826, mid, 108, 0, 94],
      [948, mid, 141, 0, 121],
      [1108, mid, 188, 0, 156],
      [1266, mid, 250, 0, 192],
      [1276, mid, 246, 0, 189],
      [1272, mid, 228, 0, 171],
      [1262, mid, 92, 0, 78],
    ],
    ([x, y, z], a, v) => {
      const fold = Math.cos(a * 21 + 0.34 * v),
        k = Math.min(1, v * 1.8);
      const f = 1 + 0.053 * fold * k;
      return [mid + (x - mid) * f, y + k * (34 * Math.cos(a * 2) + 3 * fold), z * f, 0.88 + 0.16 * fold * k];
    },
    168,
    5,
  );
  for (const d of [-1, 1]) {
    const panel = (u, v) => {
      const a = mix(0.31 + 0.24 * v, Math.PI + 0.002, u);
      const w = 112 + 178 * v ** 1.1;
      return [
        mid + d * (w + v * 3 * Math.cos(a * 8)) * Math.sin(a),
        828 + v * (366 - 83 * Math.sin(a) ** 2 + 9 * Math.cos(a)),
        (121 + 117 * v + 4 * Math.cos(a * 8)) * Math.cos(a),
        0.93 + 0.1 * Math.cos(a * 8),
      ];
    };
    s.surface(silk, 72, 20, (u, v) => panel(0.027 + 0.973 * u, 0.945 * v), false, d < 0);
    s.surface(gold, 72, 4, (u, v) => panel(u, 0.942 + 0.058 * v), false, d < 0);
    s.surface(gold, 6, 20, (u, v) => panel(0.028 * u, v), false, d < 0);
    s.edge(light, (t) => panel(t, 1), 3.5, 78);
    s.edge(light, (t) => panel(0, t), 3.6);
    s.edge(bronze, (t) => panel(t, 0.944), 1.8, 64);
    s.edge(bronze, (t) => panel(0.028, t * 0.942), 1.8);
    // Gilt cloud scrolls follow the flare of the fabric, curling up from the hem.
    function scroll(start, scale, sign) {
      const raised = (points) =>
        s.stroke(
          light,
          points.map(([u, v, r]) => {
            const p = start + sign * u * scale,
              a = mix(0.31 + 0.24 * v, Math.PI + 0.002, p);
            const [x, y, z] = panel(p, v);
            return [x + d * 5 * Math.sin(a), y, z + 5 * Math.cos(a), r * scale];
          }),
          0.44,
          26,
          6,
        );
      raised([
        [0.018, 0.938, 4],
        [0.052, 0.874, 17],
        [0.063, 0.758, 15],
        [0.058, 0.632, 9],
        [0.018, 0.472, 0.2],
      ]);
      raised([
        [0.055, 0.835, 17],
        [0.099, 0.718, 15],
        [0.177, 0.706, 14],
        [0.209, 0.818, 14],
        [0.172, 0.902, 13],
        [0.116, 0.871, 12],
        [0.121, 0.788, 9],
        [0.151, 0.788, 6],
        [0.15, 0.818, 0.3],
      ]);
      raised([
        [0.181, 0.763, 11],
        [0.225, 0.713, 9],
        [0.281, 0.726, 8],
        [0.344, 0.832, 0.2],
      ]);
    }
    scroll(0.0, 1, 1);
    scroll(0.98, 0.93, -1);
  }
}

export function tabard(s) {
  const front = (u, v) => [
    mid + (2 * u - 1) * (47 + 20 * v),
    842 + v * (357 - 35 * Math.abs(2 * u - 1)),
    159 + 108 * v - 10 * (2 * u - 1) ** 2,
  ];
  for (const d of [-1, 1]) {
    const facing = (u, v) => [mid + d * (24 + u * 51 + 42 * v), 838 + v * (378 - 30 * u), 132 + 97 * v - 16 * u];
    s.surface(cream, 10, 16, facing, false, d < 0);
    s.edge(0xeadcca, (t) => facing(t, 1), 3);
  }
  s.surface(ink, 24, 18, (u, v) => front(u, v * 0.942));
  s.surface(gold, 24, 3, (u, v) => front(u, 0.94 + v * 0.06));
  s.edge(light, (t) => front(t, 1), 3);
  s.edge(bronze, (t) => front(t, 0.941), 2);
  for (const d of [-1, 1]) {
    s.loft(
      0xbf7317,
      [
        [876, mid + 19 * d, 13, 199, 16],
        [903, mid + 21 * d, 18, 204, 19],
        [990, mid + 34 * d, 34, 221, 33],
        [1010, mid + 34 * d, 35, 226, 33],
        [1014, mid + 34 * d, 1, 226, 1],
      ],
      ([x, y, z], a, v) => {
        const f = Math.cos(10 * a);
        return [x + 1.9 * f * Math.sin(a), y + 5 * v * f - (6 * d * (x - mid - 34 * d)) / 33, z + 2 * f * Math.cos(a), 0.9 + 0.22 * f];
      },
      64,
      5,
    );
    s.loft(light, [
      [850, mid + 11 * d, 5, 199, 6],
      [871, mid + 18 * d, 17, 205, 20],
      [888, mid + 21 * d, 23, 206, 22],
      [899, mid + 21 * d, 19, 206, 19],
      [901, mid + 21 * d, 1, 206, 1],
    ]);
    s.oval(gold, mid + 21 * d, 899, 206, 20, 6, 21);
  }
}

function lapel(s, d) {
  // Fold the two sides over one another. The second white collar crosses the chest.
  const ribbon = (color, pts, z, thickness) =>
    s.stroke(
      color,
      pts.map(([x, y, r]) => [mid + d * x, y, z, r]),
      thickness,
      18,
      5,
    );
  ribbon(
    0x29622d,
    [
      [46, 596, 9],
      [27, 623, 13],
      [0, 656, 12],
    ],
    144,
    0.62,
  );
  ribbon(
    cream,
    [
      [55, 610, 11],
      [29, 643, 15],
      [0, 672, 13],
    ],
    151,
    0.59,
  );
  ribbon(
    0x59912c,
    [
      [58, 627, 7],
      [34, 656, 10],
      [-5, 702, 9],
    ],
    158,
    0.61,
  );
  if (d > 0) {
    ribbon(
      0x477e26,
      [
        [53, 642, 11],
        [17, 693, 19],
        [-46, 751, 9],
      ],
      175,
      0.42,
    );
    ribbon(
      cream,
      [
        [56, 637, 12],
        [12, 694, 15],
        [-47, 746, 9],
      ],
      182,
      0.49,
    );
  }
  const lapel = (u, v) => {
    const [x, y, z] = curve(
      [
        [43, 603, 95],
        [48, 685, 152],
        [52, 747, 168],
        [54, 841, 151],
      ],
      v,
    );
    return [mid + d * (x + 62 * u), y - 11 * Math.sin(u * Math.PI), z - 39 * u * u, 0.92 + 0.18 * Math.sin(4 * u)];
  };
  s.surface(silk, 20, 20, lapel, false, d < 0);
  s.edge(gold, (t) => lapel(0, t), 7);
  s.edge(light, (t) => lapel(1, t * 0.7), 6);
  s.edge(light, (t) => lapel(t, 0.7), 6);
  s.stroke(
    0x88b326,
    [
      [mid + d * 55, 594, 104, 6],
      [mid + d * 73, 645, 151, 26],
      [mid + d * 84, 685, 167, 24],
      [mid + d * 72, 719, 174, 0.3],
    ],
    0.48,
    24,
  );
  ribbon(
    light,
    [
      [54, 719, 2],
      [72, 698, 10],
      [97, 681, 10],
      [109, 656, 0.3],
    ],
    177,
    0.54,
  );
  ribbon(
    gold,
    [
      [79, 697, 0.2],
      [73, 675, 8],
      [83, 651, 0.2],
    ],
    176,
    0.54,
  );
  ribbon(
    gold,
    [
      [79, 688, 3],
      [93, 681, 10],
      [109, 677, 0.2],
    ],
    178,
    0.63,
  );
}

export function jacket(s) {
  s.oval(0xffb182, mid, 588, 70, 48, 46, 65);
  s.loft(
    pine,
    [
      [608, mid, 48, 5, 41],
      [625, mid, 126, 3, 104],
      [690, mid, 137, 0, 115],
      [772, mid, 111, 0, 108],
      [844, mid, 118, 0, 103],
    ],
    undefined,
    52,
  );
  s.oval(cream, mid, 719, 79, 86, 125, 67);
  // The taijitu is sewn into the centre panel, under the crossover collar and belt.
  s.surface(cream, 24, 12, (u, v) => [mid + 110 * u - 55, 659 + v * 57, 145 + 8 * Math.sin(u * Math.PI)]);
  for (const d of [-1, 1]) {
    s.surface(
      d < 0 ? ink : cream,
      24,
      64,
      (u, v) => {
        const a = v * 2 * Math.PI;
        const y = v <= 0.5 ? 745 - 36 * Math.cos(a) : 817 + 36 * Math.cos(a);
        const x = mix(6 - 39 * Math.sin(a), d * 56, u);
        return [mid + x, y, 166 - 0.003 * x * x];
      },
      false,
      d < 0,
    );
  }
  s.oval(ink, mid + 5, 745, 170, 16, 16, 5, 0, 32);
  s.oval(cream, mid + 5, 818, 171, 16, 16, 5, 0, 32);
  for (const d of [-1, 1]) {
    lapel(s, d);
    mantle(s, d);
  }
  s.loft(
    0x6e4121,
    [
      [821, mid, 114, 0, 142],
      [826, mid, 124, 8, 171],
      [850, mid, 126, 8, 172],
      [855, mid, 110, 4, 130],
    ],
    ([x, y, z], a) => [x, y - 7 * Math.sin(a) ** 2, z],
  );
  for (const d of [-1, 1]) {
    s.oval(gold, mid + 89 * d, 837, 151, 18, 26, 28, 0, 28);
    s.oval(light, mid + 79 * d, 837, 158, 8, 22, 24);
    s.oval(0x815026, mid + 15 * d, 841, 182, 33, 14, 15, -0.22 * d);
    s.stroke(
      0xa46832,
      [
        [mid + 32 * d, 840, 195, 1],
        [mid + 48 * d, 841, 190, 6],
        [mid + 65 * d, 837, 178, 1],
      ],
      0.7,
    );
  }
  s.oval(0x8b5623, mid, 842, 196, 23, 17, 13);
}

// Shoulder feathers sit on the mantle, independent of the articulation beneath them.
function mantle(s, d) {
  const X = (x) => mid + d * x;
  s.oval(gold, X(151), 649, 4, 103, 32, 117, -0.27 * d, 32);
  s.oval(pine, X(148), 647, 5, 105, 26, 116, -0.27 * d);
  function plume(x, y, tx, ty, z, r) {
    s.stroke(
      0xfff7ef,
      [
        [X(x), y, z - 25, 3],
        [X(mix(x, tx, 0.33)), mix(y, ty, 0.33) + 7, z - 4, r * 0.85],
        [X(mix(x, tx, 0.58)), mix(y, ty, 0.58) + 11, z, r],
        [X(mix(x, tx, 0.83)), mix(y, ty, 0.83) + 5, z + 2, r * 0.49],
        [X(tx), ty, z, 0.3],
      ],
      0.88,
      18,
      4,
    );
  }
  for (const side of [-1, 1]) {
    plume(132, 653, 202, 702, 92 * side, 18);
    plume(114, 641, 181, 699, 121 * side, 17);
    plume(150, 644, 258, 680, 97 * side, 22);
    plume(179, 630, 301, 639, 101 * side, 21);
    plume(175, 607, 303, 606, 105 * side, 18);
    s.stroke(
      light,
      [
        [X(81), 639, 112 * side, 11],
        [X(128), 655, 147 * side, 13],
        [X(176), 650, 154 * side, 13],
        [X(203), 620, 144 * side, 12],
        [X(231), 592, 96 * side, 4],
      ],
      0.76,
      20,
    );
    s.stroke(
      gold,
      [
        [X(189), 622, 58 * side, 14],
        [X(207), 598, 56 * side, 25],
        [X(236), 590, 47 * side, 17],
        [X(273), 575, 33 * side, 0.2],
      ],
      0.89,
      24,
    );
    s.stroke(
      light,
      [
        [X(191), 617, 78 * side, 10],
        [X(217), 602, 78 * side, 8],
        [X(272), 575, 34 * side, 0.3],
      ],
      0.75,
      16,
    );
    plume(59, 606, 179, 572, 111 * side, 17);
    plume(63, 604, 195, 599, 126 * side, 17);
    plume(74, 599, 194, 620, 145 * side, 17);
    plume(65, 602, 173, 643, 154 * side, 18);
    plume(59, 599, 138, 588, 179 * side, 14);
    plume(69, 597, 140, 656, 163 * side, 15);
    plume(65, 594, 118, 623, 188 * side, 12);
    plume(64, 595, 102, 607, 165 * side, 9);
    plume(68, 593, 103, 655, 167 * side, 14);
    plume(57, 593, 69, 634, 156 * side, 11);
  }
}

// Both arms are drawn straight out from the shoulder. The seam has a rounded overlap
// so a bent elbow can turn towards the viewer without exposing the inside of the sleeve.
function silkTube(s, d, rows) {
  s.surface(
    cream,
    48,
    18,
    (u, v) => {
      const [x, y, h, r] = curve(rows, v);
      const a = tau * u;
      return [544 + d * x, y + h * Math.sin(a), r * Math.cos(a), 0.97 + 0.046 * Math.sin(5 * a + v * 2)];
    },
    true,
    d > 0,
  );
}
export function shoulder(s, d) {
  silkTube(s, d, [
    [90, 671, 46, 42],
    [136, 675, 60, 65],
    [180, 691, 71, 67],
    [225, 714, 86, 77],
    [247, 716, 87, 74],
    [269, 704, 69, 57],
    [279, 688, 1, 1],
  ]);
  s.oval(gold, 544 + d * 119, 685, 0, 17, 66, 74, 0, 28);
}

export function sleeve(s, d) {
  silkTube(s, d, [
    [193, 691, 1, 1],
    [215, 703, 64, 57],
    [238, 721, 92, 76],
    [276, 742, 110, 87],
    [308, 753, 116, 89],
  ]);
  const cuff = (a, t, r = 1) => {
    const h = r * Math.sin(a);
    const x = 300 + 76 * t - (13 + 3 * t) * h;
    return [544 + d * x, 749 + 16 * t + (114 + 22 * t) * h, 94 * r * Math.cos(a), 1 + 0.055 * Math.sin(3 * a)];
  };
  for (const [c, from, to] of [
    [gold, 0, 0.072],
    [silk, 0.07, 0.47],
    [light, 0.465, 0.69],
    [pine, 0.69, 1],
  ]) {
    s.surface(c, 52, 6, (u, v) => cuff(u * tau, mix(from, to, v)), true, d > 0);
  }
  s.surface(ink, 52, 12, (u, v) => cuff(u * tau, 1 - 0.56 * v, 0.9 * (1 - v)), true, d < 0);
  s.surface(silk, 52, 5, (u, v) => cuff(u * tau, 1.005, 1 - 0.12 * v), true, d < 0);
  s.edge(light, (t) => cuff(t * tau, 1), 5, 48);
  s.edge(gold, (t) => cuff(t * tau, 1.01, 0.89), 3, 48);
  s.edge(0xca7816, (t) => cuff(t * tau, 0.68), 1.9, 48);
  for (const side of [-1, 1]) {
    s.stroke(
      gold,
      [
        [0.55, 0.91, 4],
        [0.22, 0.66, 11],
        [0.13, 0.37, 11],
        [0.29, 0.22, 10],
        [0.46, 0.27, 8],
        [0.41, 0.37, 7],
        [0.32, 0.32, 0.3],
      ].map(([t, h, r]) => {
        const [x, y, z] = cuff(Math.asin(h), t, 1.03);
        return [x, y, z * side, r];
      }),
      0.44,
      18,
    );
  }
  s.oval(cream, 544 + d * 379, 667, 0, 20, 34, 42, 0, 24);
}

const skin = 0xffbf95;
export function hand(s, d) {
  s.oval(skin, 544 + d * 417, 668, 0, 39, 27, 39, 0.03 * d, 28);
  s.oval(skin, 544 + d * 395, 668, 0, 19, 24, 30);
}
export function fingers(s, d) {
  for (let i = 0; i < 4; i++) {
    const z = 26 - 17 * i,
      x = 544 + d * 443;
    s.stroke(
      skin,
      [
        [x - d * 8, 666, z, 0.5],
        [x, 666, z, 14],
        [x + d * 22, 666, z, 13],
        [x + d * 36, 666, z, 12],
        [x + d * 46, 666, z, 0.3],
      ],
      0.85,
      16,
      4,
    );
  }
}
export function tips(s, d) {
  for (let i = 0; i < 4; i++) {
    const z = 26 - 17 * i,
      x = 544 + d * 480,
      end = 544 + d * [512, 517, 511, 501][i];
    s.stroke(
      skin,
      [
        [x - d * 10, 666, z, 0.4],
        [x, 666, z, 12],
        [mix(x, end, 0.69), 665, z, 10],
        [end, 663, z, 6],
        [end + d * 3, 662, z, 0.1],
      ],
      0.83,
      16,
      4,
    );
  }
}
export function thumb(s, d) {
  s.stroke(
    skin,
    [
      [544 + 398 * d, 664, 18, 10],
      [544 + 421 * d, 672, 34, 15],
      [544 + 447 * d, 677, 39, 13],
      [544 + 461 * d, 678, 39, 10],
      [544 + 466 * d, 677, 38, 0.1],
    ],
    0.89,
    20,
  );
}

export function shoe(s, d) {
  const x = 544 + 121 * d;
  s.loft(gold, [
    [1277, x, 46, 0, 47],
    [1321, x, 65, 25, 89],
    [1361, x, 71, 39, 104],
    [1387, x, 69, 42, 101],
    [1395, x, 51, 42, 83],
    [1395, x, 1, 40, 1],
  ]);
  s.oval(ink, x, 1339, 45, 68, 49, 107, 0, 36);
  s.loft(gold, [
    [1357, x, 62, 43, 96],
    [1365, x, 70, 42, 109],
    [1387, x, 70, 42, 108],
    [1392, x, 61, 42, 103],
  ]);
  s.stroke(
    light,
    [
      [x, 1312, 145, 11],
      [x, 1338, 151, 12],
      [x, 1366, 150, 19],
    ],
    0.46,
    22,
  );
  for (const j of [-1, 1])
    s.stroke(
      gold,
      [
        [x, 1334, 153, 10],
        [x + j * 19, 1319, 149, 11],
        [x + j * 37, 1324, 139, 9],
        [x + j * 40, 1340, 136, 7],
        [x + j * 30, 1344, 144, 6],
        [x + j * 28, 1335, 144, 0.2],
      ],
      0.64,
      20,
    );
}
