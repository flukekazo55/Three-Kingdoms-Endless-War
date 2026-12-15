import { Forms, gold, light, bronze, curve, mix, tau } from '../guan/forms';

const green = 0x267c41,
  deep = 0x123c2e,
  cream = 0xfff4ed,
  skin = 0xffb189;

export function shoulder(s, d) {
  if (d > 0) {
    s.stroke(
      green,
      [
        [621, 689, -5, 48],
        [679, 723, -11, 70],
        [733, 792, -8, 73],
        [738, 835, -13, 69],
      ],
      1,
      26,
    );
    return;
  }
  s.stroke(
    green,
    [
      [503, 691, 30, 54],
      [449, 713, 65, 100],
      [403, 737, 78, 98],
      [374, 739, 91, 74],
    ],
    1,
    30,
  );
  s.oval(0x28723a, 469, 722, 69, 89, 95, 87, -0.32, 32);
  for (const path of [
    [
      [450, 815, 141, 3],
      [502, 801, 162, 15],
      [535, 777, 137, 12],
      [529, 756, 149, 12],
      [510, 753, 160, 9],
      [517, 722, 161, 12],
      [497, 699, 168, 12],
      [469, 701, 174, 12],
      [461, 720, 176, 10],
      [475, 729, 176, 8],
      [479, 715, 175, 0.1],
    ],
    [
      [441, 720, 184, 1],
      [454, 759, 172, 14],
      [478, 768, 163, 11],
      [479, 750, 166, 1],
    ],
  ])
    s.stroke(0xf4e5cf, path, 0.7, 14);
}

// The shell folds back on itself around the opening. Both layers meet at the cuff.
export function sleeve(s, d) {
  if (d > 0) {
    const other = new Forms([385, 720, 113]);
    sleeve(other, -1);
    const g = other.finish().scale(-0.86, 0.86, 0.86);
    const indices = g.index.array;
    for (let i = 0; i < indices.length; i += 3) {
      const v = indices[i];
      indices[i] = indices[i + 1];
      indices[i + 1] = v;
    }
    s.parts.push(g);
    return;
  }
  const oval = (u, v) => {
    const a = (u - 0.5) * tau,
      i = Math.sin(a),
      j = Math.cos(a);
    const wave = 6 * Math.cos(6 * a + v * 2) * Math.sin(v * Math.PI);
    const [x, y, z, w, h, lean] = curve(
      [
        [275, 813, 174, 99, 175, 62],
        [352, 829, 47, 79, 190, 49],
        [397, 800, -23, 64, 152, 32],
        [434, 735, -37, 53, 88, 26],
      ],
      v,
    );
    return [
      x + (w + wave) * i - lean * j,
      y + h * j + (19 - 14 * v) * i,
      z + (111 - 54 * v) * i - 22 * j,
      0.99 + 0.15 * Math.cos(a * 6 - 4 * v),
    ];
  };
  s.surface(green, 76, 24, oval, true, true);
  // A concave velvet lining can be seen behind the forearm from the front.
  s.surface(
    0x456b26,
    76,
    23,
    (u, v) => {
      const [x, y, z] = oval(u, 0);
      return [mix(x, 354, v), mix(y, 791, v), mix(z, 51, v) - 17 * Math.sin(v * Math.PI), 1.34 - 0.39 * v];
    },
    true,
    true,
  );
  const rim = (t) => oval(t, 0).slice(0, 3);
  for (const side of [-1, 1]) {
    const pts = [];
    for (let i = 0; i <= 154; i++) {
      const t = i / 154,
        a = t * tau,
        b = side * Math.sin(a * 11);
      const [x, y, z] = rim(t);
      pts.push([
        x + 14 * b * Math.sin(a),
        y + 12 * b * Math.cos(a),
        z + 15 * side * Math.cos(11 * a),
        29 + 5 * Math.sin(a) + 3 * Math.cos(22 * a + 0.7 * side),
      ]);
    }
    s.stroke(cream, pts, 1, 16, 1);
  }
  s.stroke(
    0xffbb92,
    [
      [386, 728, 111, 45],
      [332, 721, 163, 41],
      [301, 697, 228, 39],
      [245, 679, 285, 33],
    ],
    1,
    22,
  );
}
export function hand(s, d) {
  const [x, y, z] = s.origin;
  s.oval(skin, x - 8 * d, y, z - 20, 54, 58, 46, 0, 28);
  for (let i = 0; i < 4; i++) {
    const row = y - 37 + i * 25;
    s.stroke(
      0xffbc90,
      [
        [x + 22 * d, row, z - 18, 17],
        [x + 35 * d, row, z + 9, 18],
        [x + 18 * d, row, z + 32, 16],
        [x - 9 * d, row + 3, z + 32, 13],
      ],
      1,
      16,
      4,
    );
    s.oval(0xffc59f, x - 10 * d, row + 3, z + 31, 13, 13, 14);
  }
  s.stroke(
    skin,
    [
      [x - 42 * d, y + 11, z - 4, 18],
      [x - 36 * d, y - 24, z + 19, 22],
      [x - 16 * d, y - 35, z + 35, 18],
      [x + 8 * d, y - 17, z + 39, 13],
    ],
    1,
    18,
  );
  s.oval(0xffc299, x + 7 * d, y - 17, z + 39, 13, 15, 12);
}
export function thigh(s, d) {
  s.stroke(
    deep,
    [
      [563 + 85 * d, 909, 0, 56],
      [557 + 119 * d, 1012, -11, 74],
      [552 + d * 159, 1159, 2, 65],
    ],
    0.94,
    20,
  );
}
export function shin(s, d) {
  s.stroke(
    deep,
    [
      [552 + d * 159, 1141, 3, 55],
      [549 + 178 * d, 1244, -2, 59],
      [543 + 195 * d, 1359, 0, 62],
    ],
    1,
    20,
  );
}
export function shoe(s, d) {
  const x = d < 0 ? 340 : 741,
    dy = d < 0 ? 0 : -6,
    width = d < 0 ? 77 : 102;
  const slope = ([px, y, z]) => [px, y + dy - 0.03 * (px - x) + 0.02 * z, z];
  s.loft(
    deep,
    [
      [1284, x - d * 15, 37, 4, 54],
      [1334, x - d * 11, 66, 15, 72],
      [1375, x, width * 0.97, 42, 110],
      [1410, x, width, 49, 113],
    ],
    slope,
  );
  s.loft(
    gold,
    [
      [1396, x, width, 49, 113],
      [1407, x, width + 2, 49, 115],
      [1425, x, width, 49, 111],
      [1429, x, width - 10, 49, 105],
      [1429, x, 0.2, 49, 0.2],
    ],
    slope,
  );
  s.edge(
    gold,
    (t) => {
      const a = (t - 0.5) * tau;
      return [x + Math.sin(a) * (width - 3), dy + 1374 - 41 * Math.max(0, Math.cos(2 * a)), 33 + 94 * Math.cos(a)];
    },
    9,
    56,
  );
  if (d < 0) {
    s.stroke(
      light,
      [
        [355, 1419, 156, 28],
        [350, 1396, 159, 19],
        [348, 1355, 145, 8],
      ],
      0.45,
      8,
    );
  } else {
    s.stroke(
      gold,
      [
        [835, 1396, 76, 10],
        [821, 1371, 114, 16],
        [809, 1362, 132, 9],
      ],
      0.83,
    );
    s.stroke(
      light,
      [
        [812, 1366, 137, 3],
        [793, 1354, 139, 9],
        [778, 1363, 150, 9],
        [789, 1371, 152, 5],
        [795, 1364, 152, 0.1],
      ],
      0.73,
    );
  }
  s.oval(bronze, x, 1418 + dy, 3, 68, 8, 65);
}
