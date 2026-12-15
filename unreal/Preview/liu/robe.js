import { gold, light, bronze, mix, tau, curve } from '../guan/forms';

const velvet = 0x285f28,
  silk = 0x428e30,
  pine = 0x153727,
  ivory = 0xffefd8,
  jade = 0x22d38a;

// The hem and all embroidery share the same flared surface. A front-facing pattern
// is projected onto it before the robe is converted into joint space.
function dress(u, v, under = false) {
  const a = (u - 0.5) * tau;
  const ripples = Math.cos(14 * a + 0.8 * v) + 0.45 * Math.cos(7 * a - 1.3 * v);
  const frill = under ? Math.sin(a * 42) * v ** 6 : 0;
  const fold = 5 * v * ripples + 5 * frill;
  const w = 126 + 276 * v ** 1.17 + fold;
  const deep = 126 + 185 * v ** 1.26 + fold * 1.8;
  const x = 581 - 50 * v + Math.sin(a) * w;
  const edge =
    151 * Math.max(0, Math.cos(a)) ** 1.46 + 82 * Math.max(0, -Math.cos(a)) + 0.5 * fold - 42 * Math.exp(-(((a + 1.05) / 0.47) ** 2));
  return [
    x,
    875 + v * 304 + v * v * edge + v ** 4 * (under ? 57 : 0),
    -14 * v + Math.cos(a) * deep,
    1 + 0.3 * ripples * v + 0.096 * frill + 0.12 * Math.cos(3 * a),
  ];
}
function onDress(x, y, offset = 0) {
  let v = Math.max(0, (y - 875) / 450);
  for (let k = 0; k < 6; k++) {
    const a = Math.asin(Math.max(-0.999, Math.min(0.999, (x - 581 + 50 * v) / (126 + 276 * v ** 1.17))));
    const [px, py, pz] = dress(0.5 + a / tau, v);
    if (k === 5) return [x, y, pz + (px - x) * Math.tan(a) * 0.35 + offset];
    v = Math.min(1, Math.max(0, v + (y - py) * 0.002));
  }
}
function cord(s, colour, path, raise = 8, projection = onDress) {
  s.stroke(
    colour,
    path.map(([x, y, r]) => [...projection(x, y, raise), r]),
    0.63,
    14,
    5,
  );
}

export function skirt(s) {
  s.surface(velvet, 128, 38, dress, true);
  s.surface(
    gold,
    128,
    5,
    (u, t) => {
      const [x, y, z] = dress(u, 0.966 + t * 0.039);
      const a = tau * (u - 0.5),
        r = 6 + 3 * Math.sin(t * Math.PI);
      return [x + Math.sin(a) * r, y, z + Math.cos(a) * r];
    },
    true,
  );
  s.edge(light, (t) => dress(t, 1), 5, 128);
  s.surface(
    0xf3e6e4,
    320,
    12,
    (u, v) => {
      const [x, y, z, t] = dress(u, 0.76 + v * 0.24, true);
      return [x + (530 - x) * 0.04, y, z * 0.93, t * (0.76 + 0.24 * v)];
    },
    true,
  );
  // Close the lining against the pleats, including the underside seen during a turn.
  s.surface(
    0xe2d4d3,
    320,
    6,
    (u, v) => {
      const [x, y, z] = dress(u, 1, true);
      return [mix(x * 0.96 + 21.2, 550, v), mix(y, 1022, v), z * 0.93 * (1 - v)];
    },
    true,
    true,
  );
  const scrolls = [
    [
      [511, 950, 3],
      [453, 1032, 9],
      [357, 1091, 12],
      [245, 1121, 5],
      [220, 1133, 0.1],
    ],
    [
      [400, 1064, 1],
      [387, 1031, 12],
      [366, 1026, 15],
      [350, 1042, 9],
      [372, 1038, 0.2],
    ],
    [
      [437, 1196, 1],
      [342, 1206, 15],
      [276, 1181, 18],
      [258, 1122, 17],
      [298, 1087, 16],
      [351, 1084, 18],
      [359, 1103, 18],
      [337, 1118, 14],
      [320, 1112, 8],
      [334, 1104, 0.1],
    ],
    [
      [523, 1208, 0.1],
      [485, 1240, 13],
      [430, 1240, 17],
      [395, 1205, 20],
      [409, 1167, 18],
      [440, 1161, 17],
      [448, 1182, 16],
      [434, 1195, 13],
      [428, 1182, 0.2],
    ],
    [
      [451, 1141, 0.1],
      [435, 1132, 10],
      [459, 1109, 17],
      [499, 1120, 19],
      [516, 1154, 21],
      [504, 1179, 18],
      [488, 1183, 13],
      [493, 1167, 0.2],
    ],
    [
      [539, 1305, 0.1],
      [572, 1289, 15],
      [567, 1259, 19],
      [542, 1244, 17],
      [529, 1257, 11],
      [539, 1267, 0.2],
    ],
    [
      [819, 1181, 0.1],
      [858, 1180, 13],
      [874, 1145, 16],
      [846, 1114, 14],
      [808, 1105, 14],
      [785, 1077, 15],
      [793, 1053, 15],
      [811, 1048, 13],
      [824, 1063, 10],
      [813, 1074, 0.1],
    ],
  ];
  for (const path of scrolls) cord(s, ivory, path);
  // Twin cloud motifs continue along the rear panels.
  for (const sign of [-1, 1]) {
    const stitch = (path) =>
      s.stroke(
        0xefe0c4,
        path.map(([a, v, r]) => {
          const [x, y, z] = dress((sign * a) / tau, v);
          return [x + 7 * sign * Math.sin(a), y, z - 7 * Math.cos(a), r];
        }),
        0.72,
        14,
        6,
      );
    stitch([
      [0.05, 0.87, 1],
      [0.24, 0.9, 11],
      [0.49, 0.83, 11],
      [0.54, 0.7, 13],
      [0.44, 0.65, 14],
      [0.36, 0.7, 9],
      [0.42, 0.76, 0.1],
    ]);
    stitch([
      [0.47, 0.854, 1],
      [0.59, 0.81, 10],
      [0.76, 0.845, 13],
      [0.87, 0.8, 10],
      [0.86, 0.73, 8],
      [0.79, 0.732, 0.2],
    ]);
    stitch([
      [0.31, 0.73, 0.2],
      [0.23, 0.71, 8],
      [0.16, 0.76, 11],
      [0.19, 0.87, 10],
      [0.3, 0.898, 1],
    ]);
  }
  for (const d of [-1, 1]) {
    s.stroke(
      gold,
      [
        [600 + 72 * d, 892, 111, 13],
        [603 + 92 * d, 937, 161, 28],
        [618 + 121 * d, 959, 161, 19],
        [620 + 120 * d, 939, 153, 1],
      ],
      0.69,
      16,
    );
    s.stroke(
      light,
      [
        [610 + 56 * d, 904, 140, 4],
        [615 + 65 * d, 959, 172, 21],
        [615 + 81 * d, 976, 185, 17],
        [618 + 90 * d, 966, 178, 0.2],
      ],
      0.74,
      16,
    );
  }
}

export function sash(s) {
  function panel(front, u, v) {
    const w = front ? mix(48, 85, v) : mix(42, 69, v);
    const x = (front ? 627 + 75 * v : 635 + 99 * v) + (u * 2 - 1) * w;
    const y = 882 + v * (front ? 392 : 420) - (front ? 55 * Math.abs(2 * u - 1) * v ** 6 : 0) - 18 * (u - 0.45) * v;
    const [, , z] = onDress(x, y, front ? 43 : 20);
    return [x, y, z + 7 * Math.sin(Math.PI * u), 1 + 0.25 * Math.sin(4 * u)];
  }
  for (const front of [false, true]) {
    s.surface(front ? 0x35a767 : 0x10603c, 40, 35, (u, v) => panel(front, u, v));
    for (const side of [0, 1]) s.edge(gold, (t) => panel(front, side, t), 11, 36);
    s.edge(light, (t) => panel(front, t, 1), 12, 40);
  }
  for (const d of [-1, 1]) {
    const base = (x, y, z) => onDress(x, y, z + 55);
    cord(
      s,
      light,
      [
        [706, 1268, 3],
        [707 + d * 62, 1224, 14],
        [700 + d * 54, 1192, 13],
        [699 + d * 33, 1198, 10],
        [698 + d * 39, 1210, 0.2],
      ],
      10,
      base,
    );
    cord(
      s,
      ivory,
      [
        [690 + d * 2, 1114, 0.2],
        [690 + d * 19, 1104, 5],
        [690 + d * 28, 1127, 5],
        [690, 1152, 5],
        [690 - d * 19, 1171, 5],
        [690 - d * 9, 1189, 5],
        [690, 1177, 0.2],
      ],
      5,
      base,
    );
    cord(
      s,
      ivory,
      [
        [690, 1142, 3],
        [690 + d * 27, 1130, 5],
        [690 + d * 42, 1117, 5],
        [690 + d * 61, 1132, 4],
        [690 + d * 49, 1137, 0.1],
      ],
      6,
      base,
    );
  }
}

export function jacket(s) {
  s.loft(silk, [
    [589, 551, 65, -1, 70],
    [624, 556, 119, -3, 85],
    [664, 559, 149, -7, 128],
    [724, 563, 148, -4, 141],
    [818, 580, 117, 0, 114],
    [866, 581, 107, 0, 96],
  ]);
  s.loft(0xffb595, [
    [550, 547, 51, 6, 49],
    [611, 549, 60, 7, 57],
    [669, 547, 49, 6, 58],
  ]);
  const crossed = (pts) => {
    s.stroke(
      pine,
      pts.map(([x, y, z]) => [x, y, z, 29]),
      0.59,
      18,
    );
    s.stroke(
      ivory,
      pts.map(([x, y, z]) => [x, y, z + 15, 12]),
      0.59,
      16,
    );
  };
  crossed([
    [474, 605, 20],
    [522, 626, 84],
    [596, 672, 135],
    [654, 734, 113],
    [661, 779, 95],
  ]);
  crossed([
    [581, 597, 41],
    [612, 631, 91],
    [632, 694, 144],
    [599, 761, 151],
    [555, 807, 129],
  ]);
  s.stroke(
    0x247237,
    [
      [470, 609, 21, 17],
      [511, 647, 88, 35],
      [550, 715, 118, 31],
      [574, 804, 125, 19],
    ],
    0.82,
    18,
  );
  s.stroke(
    0x195b39,
    [
      [620, 622, 66, 14],
      [666, 698, 94, 27],
      [661, 764, 101, 21],
      [642, 799, 114, 16],
    ],
    0.86,
    20,
  );
  s.loft(0x4b2933, [
    [805, 579, 115, 1, 109],
    [820, 580, 121, 1, 115],
    [874, 581, 124, 1, 119],
    [892, 581, 133, 2, 125],
  ]);
  for (const [y, w] of [
    [819, 122],
    [883, 132],
  ]) {
    s.edge(
      gold,
      (t) => {
        const a = (t - 0.5) * tau;
        return [580 + w * Math.sin(a), y + 10 * Math.cos(a) + 6 * Math.sin(a), w * 0.96 * Math.cos(a)];
      },
      9,
      76,
    );
  }
  for (const d of [-1, 1]) {
    s.edge(
      d < 0 ? 0x753786 : 0xa653b4,
      (t) => {
        const a = tau * (t - 0.5),
          u = d * Math.sin(a * 44);
        return [
          581 + Math.sin(a) * (125 + 4 * u),
          851 + 9 * Math.cos(a) + 5 * Math.sin(a) + d * 4 * Math.cos(a * 44),
          Math.cos(a) * (120 + 4 * u),
        ];
      },
      6.4,
      300,
      7,
    );
  }
  for (const d of [-1, 1]) {
    const at = (x, y, z) => [638 + d * x, y, z];
    s.stroke(gold, [
      [...at(0, 854, 141), 7],
      [...at(55, 876, 142), 11],
      [...at(67, 852, 137), 12],
      [...at(52, 831, 147), 10],
      [...at(43, 848, 155), 8],
      [...at(54, 853, 156), 1],
    ]);
    s.stroke(gold, [
      [...at(18, 819, 156), 4],
      [...at(52, 785, 116), 8],
      [...at(d < 0 ? 108 : 65, 797, d < 0 ? 109 : 55), 6],
    ]);
  }
  for (const d of [-1, 1]) {
    s.stroke(
      light,
      [
        [638 + d * 17, 898, 177, 2],
        [638 + d * 41, 876, 183, 9],
        [638 + d * 38, 857, 183, 8],
        [638 + d * 25, 860, 185, 7],
        [638 + d * 30, 868, 184, 0.2],
      ],
      0.81,
      14,
    );
  }
  for (const [x, y, w, h] of [
    [634, 796, 24, 34],
    [638, 862, 43, 48],
  ]) {
    s.oval(bronze, x, y, 146, w + 9, h + 9, 24, -0.12, 8);
    s.oval(jade, x, y, 166, w, h, 23, -0.12, 8);
    s.edge(
      light,
      (t) => {
        const [a, b] = curve(
          [
            [0, -0.8],
            [0.55, -0.95],
            [1, 0],
            [0.6, 0.61],
            [0, 1.07],
            [-0.6, 0.61],
            [-1, 0],
            [-0.55, -0.95],
            [0, -0.8],
          ],
          t,
        );
        return [x + w * a + b * 6, y + h * b, 171];
      },
      6.5,
      48,
    );
    s.oval(0xb3ffcc, x - 6, y - 10, 187, 4, 6, 2, -0.48);
  }
}
