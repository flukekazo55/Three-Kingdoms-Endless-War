import { mix } from '../guan/forms';

// Faceted ornament, with a raised spine that catches the light as the character turns.
function facet(s, c, rows, z, depth) {
  for (const side of [-1, 1])
    for (const face of [-1, 1]) {
      s.surface(
        c,
        4,
        rows.length - 1,
        (u, v) => {
          const [x, y, w] = rows[Math.round(v * (rows.length - 1))];
          return [x + side * u * w, y - side * u * w * 0.32, z + face * depth * (1 - u) * Math.min(1, w / 30), 1 + side * -0.15];
        },
        false,
        side * face < 0,
      );
    }
}
export function dragon(s) {
  const silver = 0xdad9ed,
    teal = 0x118e9b,
    jade = 0x28b481,
    mint = 0x8cf1ad,
    indigo = 0x464ccb,
    gold = 0xffbe30;
  const stripe = (c, top, bottom, r, ri = r) => {
    const at = (t, w) => {
      const y = mix(top, bottom, t);
      return [158 + 0.318 * y, y, 188, w];
    };
    s.stroke(c, [at(0, r * 0.94), at(0.11, r), at(0.89, ri), at(1, ri * 0.94)], 1, 24, 2);
  };
  stripe(0x343c9b, 98, 937, 24, 30);
  facet(
    s,
    silver,
    [
      [167, 10, 0.2],
      [198, 116, 49],
      [204, 166, 30],
      [205, 173, 1],
    ],
    188,
    41,
  );
  for (const d of [-1, 1])
    s.stroke(
      silver,
      [
        [202, 177, 189, 14],
        [204 + 48 * d, 145 - 6 * d, 188, 20],
        [205 + 56 * d, 80 - 14 * d, 185, 0.2],
      ],
      0.9,
      10,
    );
  stripe(teal, 150, 250, 44, 49);
  stripe(0xc9bc64, 155, 169, 48);
  for (const y of [233, 282]) {
    const row = (v, w) => [158 + v * 0.318, v, w];
    facet(s, silver, [row(y - 12, 9), row(y + 22, 59), row(y + 61, 61), row(y + 64, 21)], 188, 55);
  }

  s.stroke(
    jade,
    [
      [218, 180, 188, 1],
      [219, 187, 188, 46],
      [222, 192, 188, 57],
      [225, 212, 188, 63],
      [230, 228, 188, 58],
      [232, 238, 188, 43],
      [233, 241, 188, 1],
    ],
    1,
    32,
    4,
  );
  stripe(silver, 696, 715, 37);
  stripe(teal, 883, 957, 40);
  stripe(silver, 871, 907, 47);
  // The enamel and polished edging share vertices along each border.
  for (const face of [-1, 1])
    for (const side of [-1, 1]) {
      const profile = [
        [523, 1092, 16, 7],
        [550, 1156, 55, 33],
        [578, 1223, 53, 34],
        [588, 1237, 72, 50],
        [647, 1393, 18, 0.1],
        [665, 1443, 0.1, 0],
      ];
      for (const border of [false, true]) {
        s.surface(
          border ? silver : teal,
          6,
          profile.length - 1,
          (u, v) => {
            const [x, y, w, n] = profile[Math.round(v * (profile.length - 1))];
            const r = border ? mix(n, w, u) : n * u;
            const height = border ? mix(19, 0, u) : mix(35, 19, u);
            const tint = border ? 1.06 + 0.24 * Math.cos(u * 5) : 0.8 + v * 0.44;
            return [x + side * r, y - side * r * 0.32, 212 + face * height * Math.min(1, w / 25), tint - side * 0.16];
          },
          false,
          face * side < 0,
        );
      }
    }
  facet(
    s,
    silver,
    [
      [548, 1137, 1],
      [574, 1198, 10],
      [593, 1254, 16],
      [609, 1301, 0.1],
    ],
    247,
    14,
  );
  s.oval(silver, 457, 890, 244, 32, 34, 13, 0.23, 6);
  s.oval(0x24cde1, 457, 890, 258, 18, 19, 13, 0.23, 6);
  for (const d of [-1, 1]) {
    s.stroke(
      indigo,
      [
        [510, 1072, 214, 9],
        [491 + d * 14, 1003, 239, 39],
        [460 + d * 55, 959, 241, 31],
        [449 + d * 71, 903 - d * 13, 244, 0.1],
      ],
      0.74,
      22,
    );
    s.stroke(
      mint,
      [
        [509 + 26 * d, 1108, 242, 8],
        [501 + d * 43, 1034, 262, 18],
        [477 + 99 * d, 999 - d * 13, 252, 25],
        [466 + d * 125, 943 - 29 * d, 223, 0.2],
      ],
      0.73,
      18,
    );
    s.stroke(
      jade,
      [
        [515, 1114, 242, 20],
        [501 + d * 44, 1060, 248, 22],
        [492 + 96 * d, 1028 - 27 * d, 257, 21],
        [492 + 116 * d, 1049 - 27 * d, 264, 15],
        [493 + 102 * d, 1060 - 27 * d, 265, 9],
        [495 + 98 * d, 1051 - 27 * d, 265, 0.2],
      ],
      0.81,
      16,
    );
    s.stroke(
      jade,
      [
        [534, 1133, 258, 9],
        [516 + 47 * d, 1115 - 10 * d, 262, 21],
        [509 + 85 * d, 1083 - 19 * d, 236, 0.1],
      ],
      0.73,
    );
  }
  facet(
    s,
    gold,
    [
      [538, 1131, 5],
      [549, 1161, 17],
      [574, 1215, 0.2],
    ],
    263,
    19,
  );
  s.oval(0x23ac78, 525, 1096, 266, 59, 53, 44, -0.3, 16);
  s.oval(jade, 541, 1132, 288, 33, 41, 28, -0.4, 13);
  for (const d of [-1, 1]) {
    s.oval(0x123e3c, 530 + 32 * d, 1107 - d * 8, 301, 18, 13, 8, -0.28 - 0.54 * d, 14);
    s.oval(0xffcf48, 531 + 31 * d, 1109 - d * 8, 307, 13, 6, 4, -0.28 - 0.55 * d, 14);
    s.stroke(
      0x4dd598,
      [
        [524, 1104, 305, 6],
        [523 + 34 * d, 1089 - d * 9, 307, 13],
        [511 + 65 * d, 1066 - d * 18, 277, 0.2],
      ],
      0.85,
      12,
    );
    s.oval(0xffffdd, 533 + 31 * d, 1107 - d * 8, 310, 4, 5, 2);
    s.stroke(
      0x4dc08b,
      [
        [537 + d * 13, 1137, 305, 6],
        [527 + d * 36, 1126 - d * 5, 294, 9],
        [516 + d * 55, 1116 - d * 13, 290, 0.1],
      ],
      0.74,
      12,
    );
    s.oval(0x07594d, 544 + 12 * d, 1145 - 3 * d, 314, 4, 5, 3);
  }
  s.oval(gold, 526, 1065, 315, 25, 32, 11, -0.26, 4);
  s.oval(0xffe550, 526, 1065, 324, 16, 22, 9, -0.26, 4);
}
