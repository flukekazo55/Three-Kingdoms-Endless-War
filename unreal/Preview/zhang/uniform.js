import { gold, light, bronze, red, skin, tau } from '../guan/forms';

const black = 0x272729,
  jade = 0x143a39,
  green = 0x668728,
  silk = 0xe3cda9,
  leather = 0x402922;

// The slit coat has one armoured hip. The contrasting panel hangs from the
// waist on the cloth joint so its gold border follows the same moving surface.
export function panel(s) {
  const cloth = (u, v) => {
    const x = 370 + 172 * v + u * (326 - 36 * v);
    return [x, 934 + v * (350 - 146 * u), 204 + v * 44 - 0.00185 * (x - 548) ** 2 + 8 * Math.sin(10 * u + 3 * v)];
  };
  s.surface(green, 34, 25, cloth);
  s.surface(jade, 36, 25, (u, v) => {
    const [x, y, z] = cloth(0.08 + u * 0.92, v * 0.87);
    return [x, y, z + 10];
  });
  const trim = (u, v) => {
    const [x, y, z] = cloth(0.08 + u * 0.92, v);
    return [x, y, z + 13];
  };
  for (const [v, r] of [
    [0.73, 7],
    [0.88, 10],
  ])
    s.edge(gold, (t) => trim(t, v), r);
  s.edge(gold, (t) => trim(0, t * 0.88), 10);
  const chevrons = [];
  for (let i = 0; i <= 10; i++) chevrons.push([...trim(i / 10, i % 2 ? 0.745 : 0.865), 5]);
  s.stroke(light, chevrons, 1, 10, 1);
  s.edge(0x46651e, (t) => cloth(t, 1), 7);
  s.edge(green, (t) => cloth(0, t), 7);
  s.edge(green, (t) => cloth(1, t), 6);
}

export function waist(s) {
  s.loft(
    jade,
    [
      [892, 537, 155, 0, 99],
      [960, 540, 212, 0, 152],
      [1091, 539, 265, 0, 165],
      [1145, 546, 259, 0, 171],
      [1148, 546, 194, 0, 126],
    ],
    ([x, y, z], a, v) => [x, y - 60 * Math.sin(a) * v + 14 * Math.cos(5 * a) * v, z * 1.14],
  );
  // Gilt scale guard on his right hip.
  const flap = (u, v) => [314 + u * 134 - v * (92 - u * 18), 941 + v * 176 + u * 48, 44 + u * 141 + v * 51 + 28 * Math.sin(Math.PI * u)];
  s.surface(bronze, 16, 12, flap);
  for (let row = 3; row >= 0; row--)
    for (let col = 0; col < 4; col++) {
      const plate = (u, v) => {
        const [x, y, z] = flap((col + u) / 4, (row + v) / 4);
        return [x, y + 6 * Math.sin(u * Math.PI) * v, z + 7 + 12 * v + Math.sin(u * Math.PI) * 5];
      };
      s.surface((col + row) % 2 ? gold : light, 9, 6, plate);
      s.edge(bronze, (t) => plate(t, 1), 2, 10, 6);
      s.edge(gold, (t) => plate(0, t), 2, 10, 6);
    }
  for (const side of [0, 1]) s.edge(gold, (t) => flap(side, t), 9);
  s.edge(gold, (t) => flap(t, 1), 11);
  s.oval(gold, 326, 964, 113, 54, 46, 26, -0.58, 24);
  s.oval(0x9e3c1b, 324, 964, 124, 46, 38, 26, -0.58, 22);
  s.loft(
    silk,
    [
      [827, 536, 168, 3, 136],
      [873, 535, 190, 6, 153],
      [942, 540, 204, 6, 165],
      [974, 541, 188, 10, 157],
    ],
    null,
    48,
  );
  const sash = (u, v) => {
    const a = (u - 0.5) * tau;
    return [537 + (196 + v * 18) * Math.sin(a), 841 + v * 116 - (20 - v * 43) * Math.cos(a * 2), 7 + (151 + v * 12) * Math.cos(a)];
  };
  for (const v of [0, 1]) s.edge(gold, (t) => sash(t, v), 13, 80);
  for (let i = 0; i < 3; i++)
    s.edge(
      i ? red : 0x94141b,
      (t) => {
        const a = (t - 0.5) * tau,
          b = a * 26 + (i * tau) / 3;
        return [532 + (201 + 10 * Math.cos(b)) * Math.sin(a), 897 + 11 * Math.sin(b), 8 + (166 + 10 * Math.cos(b)) * Math.cos(a)];
      },
      10,
      310,
      8,
    );
  for (let i = -3; i <= 3; i++) {
    s.stroke(
      i % 2 ? red : 0x9c1720,
      [
        [544 + i * 5, 921, 202, 7],
        [543 + i * 11, 964, 226, 14],
        [545 + i * 17, 1014 - i * i, 246, 15],
      ],
      0.79,
      12,
      4,
      4,
    );
  }
  for (const d of [-1, 1]) {
    s.oval(gold, 544 + d * 67, 901, 189, 27, 40, 22, d * 0.87);
    s.oval(red, 544 + d * 66, 910, 211, 22, 33, 22, d * 0.79);
  }
  s.oval(gold, 544, 892, 213, 57, 56, 22, 0, 30);
  s.ring(light, 544, 892, 229, 45, 45, 7);
  s.oval(gold, 544, 892, 229, 40, 40, 36, 0, 28);
  s.stroke(
    silk,
    [
      [650, 817, 114, 8],
      [658, 849, 159, 13],
      [700, 852, 167, 13],
      [713, 828, 134, 10],
      [702, 821, 134, 8],
      [684, 856, 161, 11],
      [710, 921, 151, 12],
      [726, 972, 152, 10],
    ],
    1,
    16,
    4,
    5,
  );
  s.oval(gold, 730, 986, 152, 14, 23, 14, -0.35);
}

export function tunic(s) {
  s.loft(
    black,
    [
      [580, 541, 84, 0, 83],
      [648, 538, 192, 0, 118],
      [730, 529, 204, 0, 151],
      [810, 526, 192, 0, 142],
      [845, 529, 182, 0, 134],
      [864, 537, 155, 0, 128],
    ],
    ([x, y, z], a, v) => {
      const r = (1 - Math.abs(Math.cos(13 * a + v * 15))) * (1 - Math.abs(Math.cos(13 * a - v * 15)));
      return [x + 6 * r * Math.sin(a), y, z + 6 * r * Math.cos(a), 0.79 + 0.32 * r];
    },
    108,
    11,
  );
  for (const d of [-1, 1]) {
    const p = (x, y, z, r) => [532 + d * x, y, z, r];
    s.stroke(gold, [p(96, 642, 102, 8), p(138, 724, 125, 13), p(171, 793, 87, 10), p(192, 812, 38, 5)]);
    const braid = [];
    for (let i = 0; i <= 7; i++) braid.push(p(154 + 18 * (i % 2) + i * 2, 683 + i * 16, 95 - i * 4, 5));
    s.stroke(bronze, braid, 1, 10, 1);
  }
  const band = [
    [438, 826, 123, 11],
    [492, 807, 154, 25],
    [575, 756, 163, 26],
    [657, 693, 121, 27],
    [711, 631, 53, 22],
    [664, 616, -87, 26],
    [542, 690, -162, 25],
    [420, 791, -136, 26],
    [368, 834, -65, 19],
  ];
  s.stroke(green, band, 0.52, 20);
  s.stroke(
    gold,
    band.map(([x, y, z]) => [x - 13, y - 17, z + 4, 12]),
  );
}

function lion(s) {
  s.oval(gold, 275, 634, 69, 123, 102, 110, -0.22, 32);
  for (let i = -2; i <= 2; i++) {
    const x = 270 + i * 38;
    s.stroke(
      i % 2 ? light : gold,
      [
        [x - 36, 623, 95, 24],
        [x - 21, 574 + i * i * 5, 92, 32],
        [x + 30, 552 + i * i * 6, 64, 0.3],
      ],
      1,
      18,
    );
  }
  for (const d of [-1, 1]) {
    const x = 241 + d * 47,
      y = 634 - d * 6;
    s.oval(bronze, x, y, 174, 32, 26, 16, -d * 0.32);
    s.oval(light, x, y, 183, 29, 21, 16, -d * 0.33);
    s.oval(0x8e1817, x, y, 199, 14, 15, 13, 0, 20);
    s.oval(0xffe5a3, x - 4, y - 5, 211, 4, 4, 3);
    s.stroke(
      gold,
      [
        [242, 625, 186, 8],
        [x, 596, 190, 21],
        [x + d * 39, 607, 171, 16],
        [x + d * 69, 578, 126, 0.2],
      ],
      1,
      18,
    );
  }
  s.oval(gold, 244, 677, 183, 78, 57, 40, 0, 26);
  s.stroke(
    light,
    [
      [155, 730, 114, 1],
      [166, 694, 181, 18],
      [202, 680, 224, 22],
      [246, 710, 210, 18],
      [300, 741, 180, 19],
      [357, 702, 137, 12],
      [373, 665, 110, 0.2],
    ],
    1,
    20,
  );
  s.oval(gold, 216, 672, 213, 46, 39, 24, 0, 26);
  s.stroke(light, [
    [180, 670, 227, 2],
    [201, 645, 238, 15],
    [235, 652, 240, 11],
    [233, 677, 239, 8],
    [219, 677, 239, 6],
    [221, 666, 238, 2],
  ]);
  s.stroke(gold, [
    [279, 657, 208, 6],
    [313, 653, 190, 22],
    [341, 672, 167, 15],
    [317, 687, 166, 11],
    [334, 719, 164, 5],
  ]);
}

export function upper(s, d) {
  const x = d < 0 ? 302 : 729;
  s.oval(skin, x, 722, 10, 88, 132, 85, -d * 0.52, 32);
  s.stroke(
    skin,
    [
      [d < 0 ? 338 : 687, 658, 0, 68],
      [x, 714, 6, 90],
      [d < 0 ? 283 : 750, 776, 52, 74],
    ],
    1,
    24,
  );
  if (d < 0) lion(s);
}
export function cuff(s, d) {
  const path =
    d < 0
      ? [
          [286, 764, 35, 69],
          [270, 813, 95, 78],
          [273, 852, 160, 68],
          [294, 894, 225, 51],
        ]
      : [
          [745, 743, 50, 65],
          [756, 770, 123, 72],
          [733, 737, 186, 64],
          [684, 695, 234, 53],
        ];
  s.stroke(black, path, 1, 26);
  if (d < 0) {
    s.stroke(gold, [
      [203, 789, 77, 1],
      [220, 797, 138, 13],
      [265, 802, 179, 15],
      [305, 788, 165, 12],
      [335, 771, 99, 1],
    ]);
    s.stroke(light, [
      [219, 874, 181, 1],
      [220, 844, 187, 12],
      [245, 827, 208, 13],
      [263, 834, 216, 9],
      [252, 845, 220, 1],
    ]);
  } else {
    s.stroke(gold, [
      [788, 694, 110, 3],
      [825, 751, 137, 12],
      [794, 807, 164, 12],
      [757, 831, 135, 1],
    ]);
    s.stroke(red, [
      [688, 793, 165, 0.2],
      [732, 782, 229, 17],
      [761, 740, 232, 17],
      [762, 700, 174, 2],
    ]);
  }
}
export function leg(s, d) {
  const x = d < 0 ? 375 : 667;
  s.loft(
    silk,
    [
      [984, x, 92, 0, 91],
      [1094, x, 125, 6, 124],
      [1194, x + 13 * d, 137, 11, 129],
      [1242, x + 18 * d, 129, 9, 117],
      [1278, x + 18 * d, 97, 4, 84],
      [1292, x + 18 * d, 65, 3, 77],
    ],
    ([x, y, z], a, v) => {
      const r = 8 * Math.cos(7 * a + 1.25 * v) + 5 * Math.sin(4 * a - 2 * v);
      return [x + r * Math.sin(a), y + 8 * Math.cos(5 * a + v), z + r * Math.cos(a), 0.95 + r * 0.007];
    },
    56,
    5,
  );
}
export function shin(s, d) {
  const x = d < 0 ? 334 : 703;
  s.oval(leather, x, 1297, 0, 68, 88, 78, d * 0.14, 24);
  s.oval(gold, x, 1280, 1, 84, 20, 105, -d * 0.19, 26);
  s.oval(gold, x - d * 4, 1297, 95, 18, 33, 13, -d * 0.32);
}
export function boot(s, d) {
  const x = d < 0 ? 330 : 712;
  s.loft(
    leather,
    [
      [1287, x, 52, 0, 60],
      [1325, x, 73, 15, 104],
      [1365, x, 92, 38, 136],
      [1407, x, 92, 38, 134],
      [1413, x, 82, 38, 126],
    ],
    null,
    36,
  );
  s.loft(
    gold,
    [
      [1390, x, 90, 38, 136],
      [1397, x, 96, 38, 140],
      [1417, x, 96, 38, 141],
      [1426, x, 89, 38, 136],
      [1427, x, 1, 38, 2],
    ],
    null,
    40,
  );
  s.stroke(
    gold,
    [
      [x + 19 * d, 1400, 174, 16],
      [x + 17 * d, 1361, 171, 16],
      [x - 5 * d, 1338, 161, 16],
      [x - 29 * d, 1353, 161, 10],
      [x - 32 * d, 1367, 155, 3],
    ],
    0.63,
    20,
  );
}
