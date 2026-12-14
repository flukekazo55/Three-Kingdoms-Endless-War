import type { General } from './general';
import { bronze, glint, gold, ink, ivory, silk, steel, type Sculpt } from './sculpt';

const sides = [-1, 1];
const faceZ = (x: number, y: number) => 3 + 16.5 * Math.sqrt(Math.max(0, 1 - (x / 18.5) ** 2 - ((y - 14) / 16.2) ** 2));

function eyes(s: Sculpt, c: General, side: number): void {
  const stern = c.crest === 'jade' || c.crest === 'archer' || c.crest === 'tiger';
  const rise = stern ? 3.2 : c.crest === 'imperial' ? 1.55 : 2.4;
  const height = stern ? 4.35 : 5.5;
  const iris = c.crest === 'sky' ? 0x146db5 : 0x8a3914;
  const hair = c.crest === 'archer' ? ivory : ink;
  // Curve the lids and iris over the cheek. The iris stops at the tilted upper lid.
  const point = (u: number, v: number, depth: number): [number, number, number] => {
    const x = side * (2.5 + u * 11.4);
    const y = 11.65 + rise * u + v;
    return [x, y, faceZ(x, y) + depth];
  };
  const lid = (u: number) => Math.sin(Math.PI * u) ** 0.72 * height;
  s.surface(ink, 18, 5, (u, v) => point(u, (v - 0.46) * (lid(u) + 0.75), 0.3), side < 0);
  s.surface(0xfff7ed, 18, 4, (u, v) => point(u, (v - 0.55) * lid(u), 0.56), side < 0);
  for (const pupil of [false, true]) {
    s.surface(
      pupil ? 0x1e1118 : iris,
      16,
      5,
      (u, v) => {
        const a = (u - 0.5) * 2;
        const f = 0.46 + a * (pupil ? 0.145 : 0.228);
        const b = Math.sqrt(1 - a * a) * (pupil ? 0.34 : 0.57) * height;
        const y = Math.max(-0.54 * lid(f), Math.min(0.44 * lid(f), b * (v * 2 - 1) + 0.28));
        return point(f, y, pupil ? 1 : 0.8);
      },
      side < 0,
    );
  }
  const [px, py, pz] = point(0.46 - side * 0.075, 0.63, 1.3);
  s.oval(0xffffff, px, py, pz, 0.64, 0.73, 0.33, 0, 8);
  const [hx, hy, hz] = point(0.52, -1.35, 1.24);
  s.oval(c.crest === 'sky' ? 0x64efff : 0xffb14e, hx, hy, hz, 0.59, 0.37, 0.15, 0, 6);
  s.lock(ink, [
    [...point(0, 0, 0.74), 0.18],
    [...point(0.44, height * 0.49, 1.1), 0.6],
    [...point(0.89, height * 0.32, 0.83), 0.72],
    [...point(1.12, 1.65, 0.57), 0],
  ]);
  const brow = stern ? 1.96 : 1.28;
  s.lock(
    hair,
    [
      [1.25 * side, stern ? 15.9 : 17, 19.8, 0.28],
      [4 * side, stern ? 16.7 : 17.9, 19.4, brow * 0.85],
      [10.5 * side, 19.7, 16.2, brow],
      [14 * side, 20.65, 12.1, brow * 0.55],
      [16.2 * side, 21.6, 9.7, 0],
    ],
    0.7,
  );
  if (stern)
    s.lock(hair, [
      [side * 7, 18.2, 18.3, 0.31],
      [side * 12, 20.8, 15.3, 0.64],
      [side * 14.5, 22.8, 12, 0],
    ]);
  if (c.crest === 'archer') {
    for (const y of [10, 11.2])
      s.lock(0xbb572d, [
        [side * 10.4, y, 16.3, 0],
        [side * 12, y + 0.4, 15.2, 0.17],
        [side * 14, y + 1.8, 13.7, 0],
      ]);
  }
}

export function face(s: Sculpt, c: General, loose: Sculpt): void {
  const tiger = c.crest === 'tiger';
  const young = c.crest === 'sky' || c.crest === 'imperial';
  const white = c.crest === 'lion' || c.crest === 'archer';
  s.oval(c.hair, 0, 17, -2, 20, 20, 18, 0, 26);
  s.oval(c.skin, 0, 14, 3, 18.5, 16.2, 16.5, 0, 40);
  for (const side of sides) {
    s.oval(c.skin, side * 18.7, 10, 1.6, 3.55, 4.8, 3, side * -0.29);
    s.oval(0xb75433, side * 19.4, 10, 4, 1.9, 2.9, 1, side * -0.4);
    s.oval(c.skin, side * 18.7, 9.3, 4.8, 0.84, 1.7, 0.4, side * -0.35);
    eyes(s, c, side);
    // Layer the nape behind the ear so the free ends read against the bright scarf from above.
    const length = young || c.crest === 'scholar' ? 18 : tiger ? 8 : 12;
    for (let i = 0; i < 3; i++) {
      const spread = 17 + i * 1.8;
      loose.lock(
        i === 1 ? (white ? 0xe3c6b8 : 0x392434) : c.hair,
        [
          [side * 12, 17, -9, 3.8],
          [side * (spread - 2), 11 - i, -10 - i * 2, 3.7],
          [side * spread, 5 - length * 0.38 + i, -12 - i * 3, 2.5],
          [side * (spread + 2), 5 - length * 0.84 + i * 2, -17 - i * 4, 1.3],
          [side * (spread + 5), 5 - length + i * 3, -24 - i * 4, 0],
        ],
        0.72,
      );
    }
    loose.lock(
      c.hair,
      [
        [side * 12, 28, 9, 4],
        [side * 16.8, 20, 8.9, 3.3],
        [side * 17.8, 13, 8.2, 1.9],
        [side * 16.5, 6.4, 10, 0],
      ],
      0.69,
    );
    loose.lock(white ? 0xedceb7 : 0x4d2926, [
      [side * 16.2, 21.2, 12, 0],
      [side * 16.8, 18, 11.4, 0.45],
      [side * 17.1, 10, 9.8, 0],
    ]);
    if (c.crest === 'jade' || c.crest === 'archer' || tiger) {
      s.lock(c.hair, [
        [side * 17, 14, 7, 1.3],
        [side * 15.5, 6, 11, 3],
        [side * 11, 2, 14, 3.6],
        [side * 4, -1.6, 18, 2.1],
      ]);
      s.lock(
        c.hair,
        [
          [side * 0.2, 8.2, 19.9, 0.2],
          [side * 3.7, 8.4, 20, 1.36],
          [side * 8.5, tiger ? 9 : 6.1, 19.1, 1.54],
          [side * 12, tiger ? 10 : 3, 17.8, 0.98],
          [side * 14.7, tiger ? 13 : -1.6, 16.8, 0],
        ],
        0.8,
      );
    }
    if (c.crest === 'scholar') {
      s.lock(ink, [
        [side * 0.2, 7.1, 18.7, 0.14],
        [side * 3.8, 7.2, 18.9, 0.64],
        [side * 6.6, 6.4, 18, 0.45],
        [side * 8.5, 7.1, 17, 0],
      ]);
    }
    if (young || c.crest === 'scholar') {
      loose.lock(c.hair, [
        [side * 14, 26, 12, 2.7],
        [side * 17, 19, 11, 1.35],
        [side * 16, 9, 13, 0.84],
        [side * 18, 3, 14, 0.38],
        [side * 17, -1, 15, 0],
      ]);
    }
  }
  s.oval(c.skin, 0, 10.5, 19.1, tiger ? 2.85 : 1.69, tiger ? 1.95 : 1.22, 1.42, 0, 14);
  s.lock(0xad492b, [
    [-1.25, 10.25, 20, 0],
    [-0.25, 9.93, 20.35, 0.24],
    [0.87, 10, 20.27, 0],
  ]);
  if (tiger) {
    s.oval(0x571722, 0, 4.6, 17.91, 6.83, 3.86, 2.31);
    s.oval(0xe85a54, 0, 2.74, 19.33, 4.04, 1.45, 0.73);
    s.oval(ivory, 0, 6.15, 19.55, 5.84, 1.06, 0.91, 0.05);
  } else {
    s.lock(0x752b20, [
      [-4, young ? 5.66 : 4.5, 17.3, 0],
      [-1.4, 5.23, 17.6, 0.32],
      [2, 5.36, 17.59, 0.34],
      [4.55, young ? 6.45 : 5, 17.12, 0],
    ]);
  }
}

export function whiskers(s: Sculpt, c: General): void {
  const grey = c.crest === 'archer';
  const small = c.crest === 'scholar';
  const length = small ? 12 : grey ? 20 : 24;
  const width = small ? 3 : 11;
  const light = grey ? ivory : 0x473036;
  if (c.crest === 'tiger') {
    for (let i = -4; i <= 4; i++) {
      const t = i / 4;
      s.lock(c.hair, [
        [12 * t, 2 + 4 * t * t, 15 - 3 * t * t, 3.4],
        [13 * t, -2 + 3 * t * t, 17 - 4 * t * t, 3.2],
        [18 * t, -8 + 5 * t * t, 16 - 6 * t * t, 0],
      ]);
    }
    return;
  }
  for (let i = -4; i <= 4; i++) {
    const t = i / 4;
    const x = t * width;
    const drop = length * (1 - t * t * 0.38 + Math.sin(i * 3.6) * 0.074);
    const z = small ? 0 : 6;
    const drift = small ? 1.6 : grey ? 4 : 7.5;
    const tip = x * 0.87 - drift + Math.cos(i * 2.23) * drift * 0.6;
    s.lock(
      i % 2 ? c.hair : grey ? 0xe8dbd1 : 0x271c22,
      [
        [x, 1.8 + 2 * t * t, 15.6 - 1.3 * t * t, width * 0.32],
        [x * 0.96, -drop * 0.28, 18 + z * 0.25, width * 0.39],
        [x * 0.79 - drift * 0.46, -drop * 0.59, 18 + z * 0.91, width * 0.28],
        [x * 0.89 - drift, -drop * 0.86, 18 + z * 1.52, width * 0.096],
        [tip, -drop, 18 + z * 1.89 + (i % 2) * 2, 0],
      ],
      0.89,
    );
    if (!small)
      s.lock(light, [
        [x, 1.4, 18.4 - 1 * t * t, 0],
        [x * 0.91, -drop * 0.32, 23.75, 0.42],
        [x * 0.79 - drift * 0.45, -drop * 0.59, 26.3, 0.3],
        [x * 0.89 - drift, -drop * 0.86, 28.12, 0],
      ]);
  }
}

function wings(s: Sculpt, side: number, base: number, rim: number): void {
  for (let i = 0; i < 3; i++) {
    s.lock(
      i === 1 ? base : rim,
      [
        [side * 17, 20, 9, 2.7],
        [side * 21, 20.4 + i * 1.25, 7, 2.8],
        [side * (24 + i * 0.83), 21 + i * 2.55, 2, 2.1],
        [side * (26.8 + i), 22 + i * 4.9, -2.8, 0],
      ],
      0.62,
    );
  }
  s.jewel(side * 19.1, 21.6, 10.4, 2.56, base, rim);
  s.lock(rim, [
    [side * 18.2, 21.4, 12.54, 0.16],
    [side * 19.6, 19.1, 12.23, 0.54],
    [side * 22.7, 20.4, 10.3, 0.68],
    [side * 24.6, 23.8, 8.79, 0.12],
  ]);
}

function mane(s: Sculpt, c: General, side: number): void {
  const white = c.crest === 'lion';
  for (let i = 0; i < 6; i++) {
    const x = side * (10 + i * 1.6);
    const y = 26 - i * 5;
    s.lock(
      i % 2 ? c.hair : white ? 0xf8eadd : 0x35202a,
      [
        [x, y, -2, 5.3],
        [side * 19, y + 4, -4, 5],
        [side * (23 + (i % 3) * 2), y + 5, -8, 3.2],
        [side * (24 + (i % 2) * 3), y + 11, -15, 0],
      ],
      0.81,
    );
    if (!white)
      s.lock(0x251820, [
        [side * (3 + i * 2.4), 25, 0, 6.2],
        [x, 33, -1, 5.8],
        [x + side * 4, 38 - i * 1.6, -6, 3.2],
        [x + side * 8, 45 - i * 1.65, -8, 0],
      ]);
  }
}

export function headdress(s: Sculpt, c: General, loose: Sculpt): void {
  const { crest, hair, jewel, trim } = c;
  const sky = crest === 'sky';
  const lion = crest === 'lion';
  const tiger = crest === 'tiger';
  const royal = crest === 'imperial';
  const scholar = crest === 'scholar';
  const base = crest === 'archer' ? 0x962326 : scholar ? 0x202745 : crest === 'jade' ? 0x09634b : sky ? 0x27449c : silk;
  if (royal || sky) {
    s.oval(hair, 0, 32, -5, 12, 7, 12);
    s.oval(hair, 0, 40, -6, 8, 8, 8);
    s.band(trim, 0, 37, -4, 8.8, 9.5, 6);
    s.band(bronze, 0, 34.6, -4, 9.3, 9.5, 1);
    s.oval(trim, 0, 36, -4, 15, 0.94, 0.95, 0.1);
    s.jewel(0, 37.8, 5.5, 3.2, jewel, trim);
    for (const side of sides) {
      for (let i = 0; i < 3; i++)
        s.lock(i === 0 ? c.hair : 0x382632, [
          [0, 23 + i, 17.25, 0.75],
          [side * 8, 27 + i * 1.5, 15 - i, 3.28],
          [side * 15, 28 + i * 1.42, 8 - i, 3.22],
          [side * 10, 33 + i, -6, 0.88],
        ]);
      loose.lock(royal ? 0x83a83c : 0x174eae, [
        [9 * side, 36, -5, 1],
        [side * 13, 29, -15, 1.8],
        [side * 18, 24, -23, 1.9],
        [side * 19, 20, -29, 0],
      ]);
    }
    if (royal) return;
  }
  if (tiger || lion) {
    for (const side of sides) mane(loose, c, side);
    if (lion) {
      s.oval(ivory, 0, 31, -1, 21, 11.2, 20, 0, 24);
      for (const side of sides) {
        s.oval(gold, side * 16, 35, 0, 5.5, 5, 3);
        s.oval(bronze, side * 16.2, 34.9, 2.35, 3.5, 3.4, 2.2);
        s.oval(ink, side * 7.7, 29.92, 17.8, 4.77, 1.84, 1.64, side * 0.32);
        s.oval(gold, side * 7.1, 29.54, 19.05, 1.8, 1.54, 0.58);
        s.lock(ivory, [
          [side * 1, 29, 20, 1.33],
          [side * 8, 32.8, 17, 3.35],
          [side * 15, 35, 12, 2.54],
          [side * 23, 42, 5, 0],
        ]);
        s.oval(ivory, side * 3.8, 25.5, 19, 5.5, 3.8, 4.7);
        s.lock(ivory, [
          [side * 6.4, 24.7, 21, 1.8],
          [side * 7, 22.2, 21.6, 1.34],
          [side * 6.7, 19.6, 21.12, 0],
        ]);
      }
      s.oval(0x56241d, 0, 27, 22, 3.5, 2.21, 2.55);
      s.jewel(0, 34.8, 18.74, 3.51, jewel);
      return;
    }
  } else if (scholar) {
    s.band(base, 0, 31.4, -1, 19.5, 19, 20, 0.92);
    s.oval(base, 0, 41, -1, 20, 4.32, 18, 0, 22);
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.52;
      const x = Math.sin(a) * 19.5,
        z = Math.cos(a) * 18;
      s.lock(gold, [
        [x, 22, z - 1, 0.54],
        [x * 1.026, 39, z - 0.75, 0.54],
        [x * 0.85, 43, z * 0.83, 0.54],
        [x * 0.5, 44.8, z * 0.47, 0.04],
      ]);
    }
  } else if (!sky) {
    s.oval(base, 0, 23, -1, 21, 15.5, 20.7, 0, 28);
    for (const side of sides) {
      s.lock(trim, [
        [side * 17, 23, 12, 0.5],
        [side * 14, 33, 8, 0.57],
        [side * 5, 38, 0, 0.75],
        [0, 38, -4, 0.54],
      ]);
    }
    s.band(trim, 0, 38.8, -3, 4, 6.25, 5);
    s.jewel(0, 38.3, 2.2, 2.25, jewel);
    for (const d of sides) {
      s.lock(trim, [
        [0, 38, 4, 1.16],
        [d * 4.9, 39.45, 1.65, 1.16],
        [d * 6.9, 43.1, -1.28, 0],
      ]);
      loose.lock(
        base,
        [
          [d * 17, 20, -9, 2.1],
          [d * 20, 12, -14, 2.33],
          [d * 24, 8, -26, 1.5],
          [d * 31, 9, -31, 0],
        ],
        0.49,
      );
    }
  }
  if (tiger) {
    for (let i = -2; i <= 2; i++) {
      loose.lock(hair, [
        [i * 3.3, 25, 10, 4.1],
        [i * 4.26, 33.7, 8.1, 4.5],
        [i * 4.83 + 5, 40 - i * i, 4, 3.5],
        [i * 5 + 10, 47 - i * i * 1.44, -4, 0],
      ]);
    }
    s.band(silk, 0, 23.85, -0.5, 23.38, 21.59, 4.83, 0.942);
  } else s.band(trim, 0, 23.8, -0.5, 20.85, 21.3, 4.1, 0.964);
  if (tiger) {
    for (const side of sides)
      loose.lock(
        silk,
        [
          [side * 19, 23, -3, 2.4],
          [side * 23, 21, -8, 2.33],
          [side * 23, 17, -14, 1.92],
          [side * 33, 17, -22, 0],
        ],
        0.5,
      );
  }
  s.band(tiger ? 0x940f17 : bronze, 0, 21.8, -0.5, 21.34, 21.28, 0.72, 0.961);
  if (!tiger) s.band(base, 0, 24.22, -0.5, 21.11, 21.46, 2.2, 0.967);
  for (const side of sides) {
    if (!tiger && !scholar) wings(s, side, jewel, trim);
    s.lock(trim, [
      [0, 22, 21.5, 1.8],
      [side * 6, 25.1, 20, 1.6],
      [side * 12.7, 26.6, 16.4, 1.17],
      [side * 15, 29.9, 12.22, 0],
    ]);
    if (!tiger && !sky) {
      s.lock(glint, [
        [side * 5, 26.34, 20.62, 0.43],
        [side * 8, 29.8, 18.87, 0.8],
        [side * 12, 29.2, 16.88, 0.65],
        [side * 11.2, 27.5, 17.6, 0.45],
        [side * 9.4, 28.67, 18.9, 0],
      ]);
    }
    if (sky) {
      s.lock(steel, [
        [0, 20.2, 22, 0.56],
        [side * 8, 26.45, 20, 1.8],
        [side * 16, 32, 12, 2.9],
        [side * 23, 37.45, 4, 0],
      ]);
      s.lock(hair, [
        [side * 4.3, 30, 16, 2.7],
        [side * 12, 33, 15, 3.25],
        [side * 18, 28.85, 14, 2.2],
        [side * 23.6, 24.77, 13, 0],
      ]);
    }
  }
  if (tiger) {
    s.oval(gold, 0, 26.5, 20.73, 6.8, 4.22, 3.7);
    for (const side of sides) {
      s.oval(bronze, side * 3.6, 26, 24, 2.25, 0.93, 0.5, side * 0.4);
      s.oval(glint, side * 3.58, 26.3, 24.3, 0.62, 0.42, 0.35);
      s.lock(gold, [
        [side * 2, 27, 23, 1.58],
        [side * 5, 29.5, 22.7, 1.23],
        [side * 7, 32, 21, 0],
      ]);
    }
    s.oval(bronze, 0, 24.2, 24.35, 1.85, 1.34, 0.83);
  } else {
    s.jewel(0, sky ? 25.96 : 24.85, 21, sky ? 4.35 : 3.79, jewel, trim);
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.185;
      if (Math.abs(i) > 1) s.oval(glint, Math.sin(a) * 21.64, 23.8, Math.cos(a) * 20.74, 0.49, 0.49, 0.54, 0, 7);
    }
  }
}

/** Separate streaming locks keep a split silhouette against the skyline. */
export function plume(s: Sculpt, c: General): void {
  const sky = c.crest === 'sky';
  for (let i = -2; i <= 2; i++) {
    const long = i % 2 === 0;
    const color = i === 0 ? c.plume! : i < 0 ? (sky ? 0x183ba7 : 0xa51020) : sky ? 0x488bff : 0xf52c33;
    s.lock(
      color,
      [
        [0, -2, 0, 2],
        [4 + i * 1.4, 8 - i * 0.25, -9, 3.4],
        [14 + i * 1.8, 5 + i * 2.11, -19, 3.8],
        [25 + i * 2, -6 + i * 1.18, -29, 3.2],
        [long ? 36 + i : 32 + i, -8 + i * 2.19, -33, 1.72],
        [long ? 43 + i : 36 + i, -3 + i * 3.05, -38, 0],
      ],
      0.73,
    );
  }
  for (let i = 0; i < 4; i++) {
    const off = i * 1.25;
    s.lock(i % 2 ? (sky ? 0x2254d8 : 0xb31624) : sky ? 0x71a6ff : 0xff5d3a, [
      [-2, -1, 0, 0.48],
      [2 + i, 8.8 + off, -6, 0.57],
      [18 + i, 3.5 + off * 1.26, -18, 0.66],
      [32 + i, -9 + off * 1.72, -25, 0.51],
      [42 + i, -9 + off * 2, -33, 0.33],
      [48 + i, -2 + off * 3.2, -37, 0],
    ]);
  }
}
