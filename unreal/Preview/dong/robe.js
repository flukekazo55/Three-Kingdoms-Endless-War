import { mask } from '../sun/portrait';
const gold = 0xe79926,
  light = 0xffc450,
  wine = 0x9a2846,
  purple = 0x602078,
  dark = 0x39123e;
export function jacket(s) {
  s.loft(purple, [
    [535, 544, 92, 0, 78],
    [630, 544, 186, 0, 118],
    [804, 544, 224, 0, 164],
    [892, 544, 193, 0, 168],
  ]);
  s.oval(0xffae78, 544, 707, 117, 102, 152, 53);
  for (const d of [-1, 1]) {
    s.oval(0xffbe8b, 544 + d * 44, 716, 152, 52, 49, 42);
    s.stroke(gold, [
      [544 + d * 83, 570, 71, 28],
      [544 + d * 111, 677, 120, 31],
      [544 + d * 116, 784, 152, 28],
      [544 + d * 81, 856, 152, 20],
    ]);
    s.stroke(light, [
      [544 + d * 85, 610, 124, 3],
      [544 + d * 98, 718, 161, 5],
      [544 + d * 80, 819, 166, 5],
    ]);
  }
}
export function mantle(s) {
  s.oval(dark, 544, 626, -76, 195, 73, 99);
  s.oval(gold, 544, 622, -142, 99, 53, 43);
}
export function skirt(s) {
  const pleat = ([x, y, z], a) => [x, y + 10 * Math.cos(14 * a), z + 6 * Math.cos(14 * a)];
  s.loft(
    0xe4bdd9,
    [
      [1144, 544, 260, 0, 170],
      [1241, 544, 356, 0, 242],
      [1256, 544, 349, 0, 240],
      [1257, 544, 5, 0, 5],
    ],
    pleat,
    96,
  );
  s.loft(wine, [
    [833, 544, 194, 0, 155],
    [991, 544, 272, 0, 199],
    [1190, 544, 351, 0, 239],
    [1212, 544, 349, 0, 239],
    [1214, 544, 1, 0, 1],
  ]);
  s.loft(dark, [
    [1180, 544, 349, 0, 239],
    [1210, 544, 360, 0, 246],
    [1219, 544, 349, 0, 239],
  ]);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    s.surface(i % 2 ? gold : light, 16, 7, (u, v) => {
      const t = a + (u - 0.5) * 0.485,
        h = (1 - v) * (108 * Math.abs(2 * u - 1) ** 0.65 - 167);
      return [544 + (368 + h * 0.355) * Math.sin(t), 1204 + h, (256 + h * 0.182) * Math.cos(t)];
    });
  }
  s.loft(0x613124, [
    [799, 544, 214, 0, 175],
    [864, 544, 228, 0, 182],
    [906, 544, 229, 0, 188],
  ]);
  for (const dy of [-42, 42])
    s.edge(gold, (t) => [544 + 227 * Math.sin(t * 6.283), 868 + dy - 40 * Math.cos(t * 6.283), 187 * Math.cos(t * 6.283)], 14, 54);
  for (const d of [-1, 1]) {
    s.oval(gold, 544 + d * 183, 902, 123, 87, 45, 55, -d * 0.41);
    s.oval(light, 544 + d * 162, 880, 147, 77, 32, 48, -d * 0.41);
    s.oval(0xe7c7bb, 544 + d * 104, 841, 183, 28, 28, 28);
  }
}
export function tabard(s) {
  s.loft(dark, [
    [855, 544, 58, 188, 18],
    [1016, 544, 89, 217, 20],
    [1039, 544, 4, 221, 3],
  ]);
  for (const d of [-1, 1])
    s.stroke(0xead6cf, [
      [544 + d * 51, 875, 217, 6],
      [544 + d * 72, 1006, 232, 8],
      [544, 1034, 240, 7],
    ]);
  mask(s, 544, 837, 207, 1.06);
  // Miniature emperor charm suspended from the right side of the sash.
  s.stroke(0x582745, [
    [355, 861, 111, 11],
    [293, 938, 165, 9],
    [269, 972, 203, 10],
  ]);
  s.oval(0x30202b, 263, 981, 194, 67, 63, 45);
  s.oval(0xffca88, 263, 998, 216, 61, 53, 47);
  s.oval(gold, 247, 930, 203, 41, 20, 32, -0.26);
  s.oval(light, 244, 919, 205, 48, 12, 32, -0.26);
  for (const d of [-1, 1]) s.edge(0x291926, (t) => [263 + d * (13 + 21 * t), 995 - 8 * Math.sin(Math.PI * t), 260 - 7 * t], 2.8, 9);
  s.oval(0x9c3535, 263, 1017, 260, 7, 4, 2);
  s.loft(gold, [
    [1037, 263, 33, 207, 24],
    [1123, 263, 52, 207, 32],
    [1125, 263, 1, 207, 2],
  ]);
  for (const d of [-1, 1]) s.oval(light, 263 + d * 31, 1070, 222, 22, 39, 19, d * 0.4);
}
export function shoulder(s, d) {
  s.oval(purple, 544 + d * 188, 668, 0, 120, 95, 95, 0, 28);
  s.oval(0x782b8f, 544 + d * 194, 649, 0, 97, 74, 87);
}
export function sleeve(s, d) {
  function rim(c, a, b, r, R) {
    s.surface(
      c,
      36,
      6,
      (u, v) => {
        const t = u * 2 * Math.PI,
          q = r + (R - r) * v;
        return [544 + d * (a + (b - a) * v), 663 + (q - 74) * 0.93 + q * Math.cos(t), 0.79 * q * Math.sin(t)];
      },
      true,
      d < 0,
    );
  }
  rim(purple, 220, 383, 76, 169);
  rim(gold, 303, 337, 125, 147);
  rim(wine, 337, 385, 147, 173);
  rim(dark, 386, 387, 172, 1);
  rim(light, 381, 388, 171, 172);
  for (let i = 0; i < 12; i++) {
    const t = (i * Math.PI) / 6;
    s.oval(light, 544 + d * 316, 721 + 137 * Math.cos(t), 109 * Math.sin(t), 22, 25, 23);
    s.oval(0x6d1838, 544 + d * 361, 743 + 161 * Math.cos(t), 128 * Math.sin(t), 13, 18, 15);
  }
}
export function boots(s, d) {
  const x = 544 + d * 190;
  s.oval(dark, x, 1310, 12, 97, 85, 107);
  s.oval(0x51205a, x, 1350, 53, 102, 62, 133);
  s.loft(0xc89e88, [
    [1375, x, 101, 53, 139],
    [1406, x, 103, 53, 137],
    [1413, x, 88, 53, 121],
    [1413, x, 1, 53, 1],
  ]);
  s.oval(gold, x, 1376, 181, 16, 12, 11);
}
