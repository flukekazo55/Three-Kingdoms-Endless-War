import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Forms, curve, unit } from '../Preview/guan/forms';

// Relative to the original artist's head, hips and shoulder widths. Height
// compression is applied to the *mesh* and local joint offsets below the
// belt, keeping the actual chain orthogonal when the knees bend.
const cut = {
  'guan-yu': [1.055, 1.035, 1.03, 1],
  'zhang-fei': [1.085, 1.06, 1.12, 0.96],
  'liu-bei': [1.09, 1.07, 1.07, 0.98],
  'zhao-yun': [1.05, 1.035, 1.04, 1],
  'zhuge-liang': [1.31, 1.16, 1.23, 0.87],
  'cao-cao': [1.29, 1.15, 1.16, 0.875],
  'sun-jian': [1.31, 1.15, 1.2, 0.86],
  'lu-bu': [1.28, 1.135, 1.16, 0.88],
};
const gold = 0xffbd39,
  jade = 0x12b980,
  pearl = 0xfff5db;

export function attach(m, joint, origin, draw) {
  const idx = m.joints.indexOf(joint),
    base = m.parts[idx];
  const s = new Forms(origin);
  draw(s);
  const combined = mergeGeometries([base, s.finish()]);
  if (!combined) throw Error('Incompatible ornament geometry');
  for (const hair of m.hairParts) if (hair.geometry === base) hair.geometry = combined;
  if (s.hairRanges.length) {
    const offset = base.attributes.position.count;
    m.hairParts.push({
      geometry: combined,
      ranges: s.hairRanges.map(({ first, end, red }) => ({ first: first + offset, end: end + offset, red })),
    });
  }
  m.parts[idx] = m.batches[idx].geometry = combined;
}

// Cut a two-sided, curving panel with rolled piping and an embroidered
// border. The free end twists about its spine instead of facing the viewer.
function train(s, cloth, edge, points, roll) {
  const sample = (t, u) => {
    const [x, y, z, w] = curve(points, t),
      before = curve(points, Math.max(0, t - 0.005)),
      after = curve(points, Math.min(1, t + 0.005));
    const a = Math.atan2(after[1] - before[1], after[0] - before[0]);
    const fold = Math.sin(t * 5 + roll) * 0.88;
    const k = (u * 2 - 1) * w;
    return [
      x - Math.sin(a) * k * Math.cos(fold),
      y + Math.cos(a) * k * Math.cos(fold),
      z + k * Math.sin(fold) + w * 0.17 * Math.sin(u * 8 + t * 3),
      0.93 + 0.11 * Math.cos(t * 4 + u * 7),
    ];
  };
  s.surface(cloth, 12, 54, (u, t) => sample(t, u));
  for (const side of [0, 1]) s.edge(edge, (t) => sample(t, side), 5, 46, 8);
  s.edge(edge, (t) => sample(1, t), 5, 10, 8);
  s.edge(edge, (t) => sample(t, 0.109), 2.1, 54, 6);
}
function jewel(s, x, y, z, c, size) {
  s.oval(0xc37a22, x, y, z, size * 1.24, size * 1.46, size * 0.77);
  s.ring(gold, x, y, z + size * 0.48, size, size * 1.15, size * 0.21);
  s.oval(c, x, y, z + size * 0.59, size * 0.85, size, size * 0.65);
  s.oval(0xfff9d4, x - size * 0.24, y - size * 0.37, z + size * 1.17, size * 0.16, size * 0.2, size * 0.09);
}
function feathers(s, x, y, z, d, c, tip) {
  for (let i = 0; i < 4; i++) {
    const h = i * 26;
    s.stroke(
      c,
      [
        [x, y + 20, z, 14],
        [x + d * (74 - i * 7), y + h - 3, z + 12, 27 - i * 1.5],
        [x + d * (145 - i * 16), y + h * 1.28 - 42, z - 17, 0.3],
      ],
      0.56,
      18,
      7,
      4,
    );
    s.stroke(
      tip,
      [
        [x, y + 23, z + 14, 4],
        [x + d * (74 - i * 7), y + h - 2, z + 26, 4],
        [x + d * (136 - i * 16), y + h * 1.28 - 37, z - 10, 0.2],
      ],
      0.9,
      8,
    );
  }
}
function tassel(s, x, y, z, c, side) {
  s.oval(gold, x, y, z, 19, 18, 18);
  for (let j = -2; j <= 2; j++)
    s.stroke(
      c,
      [
        [x + j * 3, y + 7, z, 5],
        [x + j * 9 + side * 4, y + 40, z + 11, 12],
        [x + j * 12 + side * 14, y + 92 - Math.abs(j) * 4, z + 19, 11],
      ],
      0.75,
      12,
      5,
      5,
    );
  s.oval(gold, x, y + 17, z + 4, 18, 6, 19);
}
function beads(s, c, points, n) {
  s.edge(gold, (t) => curve(points, t), 4, 30, 7);
  for (let j = 0; j <= n; j++) {
    const v = curve(points, j / n),
      r = j % 3 ? 8 : 11;
    s.oval(j % 3 ? c : gold, ...v, r, r, r, 0, 12);
  }
}

// Sidelocks grow from the head, independently of the crown and tassels.
// Keep the added locks inside the evolution colour mask.
function locks(m, id) {
  const roots = {
    'zhuge-liang': [
      553,
      0x30491c,
      0x425c23,
      [
        [
          [72, 187, 114, 12],
          [128, 252, 146, 36],
          [150, 321, 128, 33],
          [114, 360, 193, 0.15],
        ],
        [
          [144, 374, 73, 12],
          [155, 449, 117, 17],
          [143, 530, 135, 17],
          [162, 594, 117, 1],
        ],
      ],
    ],
    'cao-cao': [
      544,
      0x232031,
      0x34334c,
      [
        [
          [69, 233, 126, 8],
          [94, 290, 178, 35],
          [108, 328, 167, 21],
          [74, 360, 205, 0.35],
        ],
        [
          [151, 368, 85, 18],
          [192, 422, 65, 28],
          [225, 426, 42, 20],
          [258, 406, 26, 0.4],
        ],
        [
          [147, 416, 43, 19],
          [158, 465, 2, 33],
          [199, 490, -23, 25],
          [242, 469, -54, 0.25],
        ],
      ],
    ],
    'sun-jian': [
      544,
      0x78321b,
      0x9d4b24,
      [
        [
          [5, 198, 99, 20],
          [22, 269, 186, 47],
          [48, 314, 201, 33],
          [71, 366, 212, 0.35],
        ],
        [
          [136, 332, 91, 19],
          [193, 389, 74, 32],
          [224, 392, 55, 23],
          [271, 353, 29, 0.45],
        ],
        [
          [124, 411, 1, 13],
          [171, 471, -15, 36],
          [207, 477, -30, 23],
          [239, 447, -47, 0.7],
        ],
        [
          [108, 444, 2, 22],
          [141, 499, 7, 29],
          [173, 528, -21, 21],
          [202, 521, -55, 0.3],
        ],
      ],
    ],
    'lu-bu': [
      544,
      0x78311e,
      0xae4921,
      [
        [
          [40, 289, 179, 7],
          [71, 334, 219, 30],
          [95, 383, 195, 18],
          [93, 425, 201, 0.4],
        ],
        [
          [135, 247, 131, 19],
          [177, 265, 136, 37],
          [201, 248, 137, 22],
          [236, 189, 105, 0.3],
        ],
        [
          [113, 447, 30, 21],
          [149, 513, 21, 41],
          [195, 537, -12, 28],
          [228, 526, -21, 0.15],
        ],
      ],
    ],
  }[id];
  if (!roots) return;
  const [cx, c1, c2, paths] = roots;
  attach(m, m.head, [cx, 589, 15], (s) => {
    s.hair = true;
    for (const d of [-1, 1])
      for (const [i, path] of paths.entries()) {
        const points = path.map(([x, y, z, r], k) => [cx + x * d, y + d * k * 2, z, r]);
        s.stroke(i % 2 ? c1 : c2, points, 0.74, 26, 6, 9);
      }
  });
}
function ornaments(m, id) {
  switch (id) {
    case 'guan-yu':
      attach(m, m.cape, [541, 596, -118], (s) => {
        train(
          s,
          0x426528,
          gold,
          [
            [538, 559, -163, 34],
            [344, 698, -135, 60],
            [135, 699, -111, 68],
            [-12, 827, -75, 58],
            [39, 952, -148, 11],
          ],
          1,
        );
        train(
          s,
          0x891620,
          gold,
          [
            [518, 576, -154, 25],
            [285, 621, -112, 31],
            [123, 558, -121, 37],
            [28, 611, -127, 6],
          ],
          2,
        );
      });
      attach(m, m.hips, [548, 946, 0], (s) => {
        for (const d of [-1, 1])
          beads(
            s,
            jade,
            [
              [557 + d * 34, 943, 201],
              [558 + d * 115, 988, 180],
              [551 + d * 162, 974, 76],
            ],
            10,
          );
      });
      break;
    case 'zhang-fei':
      attach(m, m.hips, [548, 946, 0], (s) => {
        train(
          s,
          0xb41529,
          0xef942a,
          [
            [524, 886, -78, 40],
            [752, 907, -79, 71],
            [906, 885, -95, 74],
            [1036, 922, -68, 34],
            [1065, 1008, -72, 8],
          ],
          0.45,
        );
        train(
          s,
          0x810e22,
          gold,
          [
            [537, 908, -82, 33],
            [766, 962, -87, 48],
            [922, 1035, -39, 36],
            [966, 1157, 0, 14],
          ],
          1.2,
        );
        jewel(s, 546, 896, 258, 0xb41020, 27);
        for (const d of [-1, 1]) tassel(s, 545 + 58 * d, 919, 198, 0xd01c21, d);
      });
      break;
    case 'liu-bei':
      attach(m, m.hips, [578, 881, 0], (s) => {
        for (const d of [-1, 1]) {
          beads(
            s,
            jade,
            [
              [613, 885, 213],
              [584 + d * 104, 972, 211],
              [572 + d * 184, 967, 147],
              [571 + d * 212, 912, 84],
            ],
            17,
          );
          tassel(s, 580 + d * 156, 974, 184, 0xf7b427, d);
        }
        jewel(s, 632, 868, 222, 0x00c384, 33);
      });
      break;
    case 'zhao-yun':
      attach(m, m.cape, [581, 687, -76], (s) => {
        train(
          s,
          0x00ae84,
          0xd2fafa,
          [
            [552, 669, -92, 39],
            [725, 717, -110, 54],
            [916, 635, -116, 49],
            [1050, 693, -51, 20],
            [1065, 755, -36, 5],
          ],
          0.57,
        );
        train(
          s,
          0x107783,
          0x67e1d0,
          [
            [571, 708, -107, 24],
            [760, 773, -162, 43],
            [923, 744, -146, 37],
            [988, 811, -95, 13],
          ],
          1.6,
        );
      });
      attach(m, m.torso, [580, 873, 0], (s) => feathers(s, 765, 700, 0, 1, 0x96d9f7, pearl));
      break;
    case 'zhuge-liang':
      attach(m, m.hips, [548, 841, 0], (s) => {
        for (const d of [-1, 1]) {
          train(
            s,
            d > 0 ? 0x269d76 : 0x63bf6e,
            0xffd161,
            [
              [548 + d * 61, 820, -99, 18],
              [548 + d * 284, 967, -101, 52],
              [548 + d * 359, 1091 - 92 * d, -70, 50],
              [548 + d * 433, 1060 - 115 * d, 8, 27],
              [548 + d * 449, 980 - 105 * d, 34, 4],
            ],
            d * 0.74,
          );
          beads(
            s,
            0x82e6ba,
            [
              [548, 841, 197],
              [548 + d * 88, 905, 178],
              [548 + d * 122, 861, 56],
            ],
            12,
          );
        }
        jewel(s, 548, 842, 190, 0x1ab976, 27);
      });
      break;
    case 'cao-cao':
      attach(m, m.mantle, [544, 630, -45], (s) => {
        for (const d of [-1, 1]) {
          train(
            s,
            0x58206c,
            gold,
            [
              [544 + d * 64, 618, -102, 55],
              [544 + d * 183, 775, -146, 121],
              [544 + d * 241, 954, -171, 164],
              [544 + d * 316, 1120, -87, 151],
              [544 + d * 384, 1194 + 28 * d, -14, 76],
            ],
            d * 0.68,
          );
          feathers(s, 544 + d * 254, 588, -98, d, 0xf2d7f4, 0x9c55be);
        }
      });
      attach(m, m.hips, [544, 841, 0], (s) => {
        for (const d of [-1, 1])
          beads(
            s,
            0xc27ade,
            [
              [544 + d * 16, 821, 175],
              [544 + d * 113, 903, 146],
              [544 + d * 130, 852, 72],
            ],
            13,
          );
        jewel(s, 544, 843, 188, 0x9731cb, 28);
      });
      break;
    case 'sun-jian':
      attach(m, m.torso, [544, 768, 0], (s) => {
        for (const d of [-1, 1]) {
          for (let j = 0; j < 9; j++) {
            const t = j / 8;
            s.stroke(
              j % 2 ? 0xffeacb : 0xfff9ef,
              [
                [544 + d * (112 + 143 * t), 618 + 27 * t, 39, 7],
                [544 + d * (124 + 135 * t), 635 + 24 * t, 98 - 30 * t, 23],
                [544 + d * (138 + 161 * t), 662 + 24 * t + 13 * Math.sin(3 * t), 109 - 39 * t, 2],
              ],
              0.82,
              14,
              5,
              4,
            );
          }
          jewel(s, 544 + d * 185, 666, 122, 0xc52221, 22);
        }
      });
      attach(m, m.mantle, [544, 630, -45], (s) => {
        for (const d of [-1, 1])
          train(
            s,
            0xb00e1e,
            gold,
            [
              [544 + d * 51, 638, -116, 56],
              [544 + d * 238, 833, -132, 126],
              [544 + d * 362, 966, -137, 82],
              [544 + d * 444, 1138, -61, 25],
            ],
            d,
          );
      });
      break;
    case 'lu-bu':
      attach(m, m.torso, [544, 768, 0], (s) => {
        for (const d of [-1, 1]) {
          for (let row = 2; row >= 0; row--) {
            const panel = (u, v) => [
              544 + d * (120 + u * (197 - row * 18)),
              620 + row * 42 + v * 78 + 34 * Math.sin(u * 3.3) - u * 28,
              105 - row * 8 - 77 * u * u + 27 * Math.sin(v * 3.14),
              0.76 + 0.32 * Math.sin(v * 3.14),
            ];
            s.surface(row === 0 ? 0x4859bc : 0x263977, 24, 10, panel);
            s.edge(gold, (t) => panel(t, 1), 7);
            s.edge(gold, (t) => panel(1, t), 6);
            for (let i = 1; i <= 4; i++) {
              const [x, y, z] = panel(i / 5, 0.54);
              s.oval(0xfad581, x, y, z, 7, 7, 7, 0, 12);
            }
          }
          jewel(s, 544 + d * 134, 684, 142, 0xb71c43, 21);
        }
      });
      attach(m, m.mantle, [544, 630, -45], (s) => {
        for (const d of [-1, 1])
          train(
            s,
            0xb71022,
            gold,
            [
              [544 + d * 35, 625, -125, 40],
              [544 + d * 186, 795, -130, 109],
              [544 + d * 318, 949, -164, 123],
              [544 + d * 427, 1024, -102, 87],
              [544 + d * 481, 1144, -38, 24],
            ],
            d * 1.3,
          );
      });
      break;
  }
}

export function dress(m, id) {
  const [wide, tall, flare, shorten] = cut[id];
  if (m.mantle || id === 'zhuge-liang') {
    for (const arm of m.arms) {
      arm.palm.scale.setScalar(1.14);
      arm.thumb.scale.setScalar(1.13);
      arm.shoulder.position.x *= 1.085;
    }
  }
  ornaments(m, id);
  locks(m, id);
  m.head.scale.multiplyScalar(tall);
  // Widen in joint space without introducing shear into the neck animation.
  for (let i = 0; i < m.parts.length; i++) {
    const joint = m.joints[i];
    if (joint === m.head || joint.parent === m.head) m.parts[i].scale(wide / tall, 1, 1);
    if (joint === m.hips || (joint === m.cape && joint.parent === m.hips)) m.parts[i].scale(flare, shorten, 1.045);
    if (joint === m.torso) m.parts[i].scale(1 + (flare - 1) * 0.55, 1, 1.07);
  }
  for (const leg of m.legs) {
    for (const part of [leg.thigh, leg.shin, leg.boot]) {
      part.position.y *= shorten;
      const g = m.parts[m.joints.indexOf(part)];
      g.scale(part === leg.boot ? 1.16 : 1.05, shorten, 1.08);
    }
  }
  m.floorOffset = ((m.portraitRig.floor - ({ 'zhang-fei': 946, 'liu-bei': 881 }[id] ?? 841)) * (1 - shorten)) / unit;
}
