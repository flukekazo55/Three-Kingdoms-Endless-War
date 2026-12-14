import type { General } from './general';
import { bronze, glint, gold, ink, ivory, silk, steel, type Sculpt } from './sculpt';

const sides = [-1, 1];

export function face(s: Sculpt, c: General, loose: Sculpt): void {
  const tiger = c.crest === 'tiger';
  const young = c.crest === 'sky' || c.crest === 'imperial';
  const white = c.crest === 'lion' || c.crest === 'archer';
  s.oval(c.hair, 0, 17, -2, 20, 20, 18, 0, 26);
  for (const side of sides) {
    s.oval(c.skin, side * 18.7, 10, 1.6, 3.55, 4.8, 3, side * -0.29);
    s.oval(0xb75433, side * 19.4, 10, 4, 1.9, 2.9, 1, side * -0.4);
    s.oval(c.skin, side * 18.7, 9.3, 4.8, 0.84, 1.7, 0.4, side * -0.35);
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
    if (c.crest === 'jade' || c.crest === 'archer' || c.crest === 'oracle' || tiger) {
      s.lock(c.hair, [
        [side * 17, 14, 7, 1.3],
        [side * 15.5, 6, 11, 3],
        [side * 11, 2, 14, 3.6],
        [side * 4, -1.6, 18, 2.1],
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
}

export function whiskers(s: Sculpt, c: General): void {
  const grey = c.crest === 'archer';
  const small = c.crest === 'oracle';
  const length = small ? 13 : grey ? 18 : 17;
  const width = small ? 12 : 10.8;
  const light = grey ? ivory : 0x465272;
  if (c.crest === 'tiger') {
    for (let i = -4; i <= 4; i++) {
      const t = i / 4;
      s.lock(c.hair, [
        [12 * t, 0.1 + 4 * t * t, 15 - 3 * t * t, 3.4],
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
    const z = small ? 0 : grey ? 4 : 2;
    const drift = small ? 1.6 : grey ? 4 : 7.5;
    const tip = x * 0.87 - drift + Math.cos(i * 2.23) * drift * 0.6;
    s.lock(
      i % 2 ? c.hair : grey ? 0xd6cbcf : small ? 0x613941 : 0x22283b,
      [
        [x, 0.35 + 2 * t * t, 15.6 - 1.3 * t * t, width * 0.32],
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
        [x * 0.91, -drop * 0.32, 18 + z * 0.25 + 4.18, 0.42],
        [x * 0.79 - drift * 0.45, -drop * 0.59, 18 + z * 0.91 + 2.9, 0.3],
        [x * 0.89 - drift, -drop * 0.86, 18 + z * 1.52 + 1, 0],
      ]);
  }
}

/** Hair sweeps back from the parting in overlapping tufts. Only their tips follow the wind. */
function sweptHair(s: Sculpt, loose: Sculpt, c: General): void {
  const { crest, hair } = c;
  const wild = crest === 'tiger' || crest === 'sky' || crest === 'lion' || crest === 'oracle';
  const silver = crest === 'archer' || crest === 'lion';
  const light = silver
    ? ivory
    : crest === 'scholar'
      ? 0x345450
      : crest === 'imperial'
        ? 0xac4b43
        : crest === 'oracle'
          ? 0x714043
          : 0x874332;
  for (const side of sides) {
    for (let i = 0; i < 4; i++) {
      const t = i * 2.6;
      s.lock(
        hair,
        [
          [side * (2 + t), 24 + t * 0.78, 16 - t * 0.48, 2.7],
          [side * (8 + t * 0.6), 29 + t * 0.7, 14 - t * 0.54, 4.2],
          [side * (16 + t * 0.23), 28 + t * 0.5, 6 - t * 0.34, 4.75],
          [side * 16, 24 + t * 0.27, -10 - t * 0.41, 3.1],
          [side * 5, 27, -18, 0],
        ],
        0.8,
      );
    }
    if (wild) {
      for (let i = 0; i < 5; i++) {
        const y = 27 - i * 4.62;
        const spike = crest === 'oracle' ? 8 : crest === 'tiger' ? 6 : 3;
        loose.lock(
          i % 2 ? light : hair,
          [
            [side * 13, y, 0, 4.1],
            [side * 18.5, y + 1, -1, 5.33],
            [side * (22 + (i % 2)), y + 2, -5, 3.7],
            [side * (24 + spike - (i % 2) * 3), y + 5 + (i % 3) * 2, -9, 0],
          ],
          0.93,
        );
      }
    }
    if (crest === 'sky' || crest === 'lion' || crest === 'imperial' || crest === 'scholar') {
      const long = crest === 'sky' || crest === 'lion';
      for (let i = 0; i < 2; i++) {
        const x = side * ((crest === 'sky' ? 12.3 : 13) + 3 * i);
        loose.lock(
          i === 0 ? light : hair,
          [
            [x * 0.52, 33, 11, 3.2],
            [x * 0.96, 28, 14, 4.4],
            [x + side * 2, 19, 14.08, 3.55],
            [x + side * 3, 13 - i, 11.66, 2.14],
            [x + side * (long ? (i === 0 ? 0.2 : 7) : 8), long ? 2 + i * 5 : 10 + i * 5, long ? 14 : 4, 0],
          ],
          0.68,
        );
      }
    }
  }
  if (crest === 'sky' || crest === 'tiger') {
    loose.lock(
      light,
      [
        [-7, 32, 13, 4.62],
        [-5, 28, 17, 3.95],
        [-1, 24.28, 20.2, 2.42],
        [-3.1, 18.7, 20.8, 0],
      ],
      0.63,
    );
    for (let i = 0; i < 3; i++) {
      loose.lock(
        i === 1 ? light : hair,
        [
          [5, 32, 12 - i * 1.5, 3.55],
          [10 + i * 2, 35, 11 - i * 2, 4.23],
          [16 + i * 2, 37 - i * 3, 7, 2.74],
          [23 + i, 41 - i * 5, 3, 0],
        ],
        0.75,
      );
    }
  }
  if (crest === 'sky' || crest === 'tiger' || crest === 'lion') {
    for (let i = -3; i <= 3; i++) {
      const point = (crest === 'tiger' ? 38 : 40) + Math.sin(4 * i) * 2.6 - i * i * 0.68;
      const x = i * 5;
      loose.lock(
        i % 2 ? light : hair,
        [
          [x * 0.65, 27, 9, 4.2],
          [x * 0.89, 33 - i * i * 0.44, 10, 5.1],
          [1.1 * x + 1, point - 4, 7, 4.05],
          [x * 1.5 + 4, point + 4 - i * i * 0.34, -1, 0],
        ],
        0.9,
      );
    }
  }
}

function coronet(s: Sculpt, c: General): void {
  const { crest, trim, jewel } = c;
  const sky = crest === 'sky';
  const imperial = crest === 'oracle' || crest === 'imperial';
  const height = imperial ? 12 : sky ? 6.9 : 8.2;
  const shade = sky ? 0x105c78 : crest === 'archer' ? silk : trim;
  const arc = (u: number, v: number, d: number): [number, number, number] => {
    const a = (u - 0.5) * 3.9;
    const scallop = Math.cos(a * 7) * 0.5 + 0.5;
    const r = 21.12 + d + Math.cos(a * 3) * 0.31;
    return [Math.sin(a) * r, 21.2 + Math.abs(Math.sin(a)) * 2.78 + v * (height - 2 + scallop * 2), Math.cos(a) * r - 0.2];
  };
  s.surface(shade, 48, 4, (u, v) => arc(u, v, 0));
  for (const v of [0, 0.85]) s.surface(sky ? 0x11bbb5 : bronze, 48, 1, (u, w) => arc(u, v + 0.15 * w, 0.21));
  if (sky) {
    for (const side of sides) {
      s.lock(0x102548, [
        [0, 19.2, 21.5, 0.4],
        [side * 5, 21.5, 21.65, 1.3],
        [side * 12, 23, 19.6, 1.3],
        [side * 16, 24, 15, 0],
      ]);
      s.lock(0x18cbb8, [
        [side * 3, 25, 22, 1],
        [side * 7, 27.54, 21.6, 1.11],
        [side * 11.5, 26, 19.2, 0.89],
        [side * 9, 23.8, 20.7, 0.79],
        [side * 7.3, 25, 21, 0],
      ]);
    }
    s.jewel(0, 24.2, 22, 3.36, jewel, 0x0a7a81);
    return;
  }
  for (const side of sides) {
    for (let i = 0; i < 3; i++) {
      const x = side * (4 + i * 4);
      const z = 21.4 - i * i * 0.85;
      const y = 23.8 + i * 0.67;
      s.lock(
        i === 0 ? glint : trim,
        [
          [x * 0.62, y - 1, z, 1.08],
          [x, y + 1, z + 0.3, 1.61],
          [x + side * 3, y + 2.7, z - 1.4, 1.05],
          [x + side * 4, y + (imperial ? 8.4 : 4.56) - i * 0.37, z - 3.4, 0],
        ],
        0.72,
      );
    }
    if (imperial || crest === 'lion') {
      s.lock(
        trim,
        [
          [side * 18, 24, 7, 2.7],
          [side * 21, 29, 5, 3],
          [side * 24, 36, 0, 1.63],
          [side * 22, 39, -4, 0],
        ],
        0.75,
      );
      s.jewel(side * 20, 26, 9, 1.97, jewel);
    }
  }
  s.jewel(0, 25.5, 21.75, imperial ? 4.96 : 3.35, jewel, trim);
}

export function headdress(s: Sculpt, c: General, loose: Sculpt): void {
  const { crest, hair, trim } = c;
  if (crest === 'jade') {
    s.oval(0x156248, 0, 25, -2, 21.3, 13.4, 20, 0, 32);
    for (let i = 0; i < 3; i++)
      s.oval(i === 1 ? 0x319361 : 0x257c51, 0, 27 + i * 3, -2, 21 - i * 2.9, 6.1, 20 - i * 2.5, (1 - i) * 0.23, 28);
    s.oval(0x155e4a, 0, 37, -5, 10, 6, 10);
    s.band(gold, 0, 38, -4, 5.7, 7.5, 2);
    for (const side of sides) {
      s.lock(
        gold,
        [
          [0, 23, 20.9, 1.9],
          [side * 3.1, 29, 20.1, 3.33],
          [side * 3.6, 33, 18.8, 1.83],
          [0, 37, 15.2, 0],
        ],
        0.58,
      );
      s.lock(gold, [
        [side * 6, 25, 20.27, 1.32],
        [side * 10, 28, 18.23, 1.92],
        [side * 13, 32, 15.5, 0.97],
        [side * 16, 34, 10, 0],
      ]);
      s.lock(bronze, [
        [side * 1.3, 25, 22, 0.48],
        [side * 4.7, 30, 21.5, 0.57],
        [side * 2, 35, 18, 0],
      ]);
    }
    for (const side of sides)
      loose.lock(
        c.scarf,
        [
          [side * 15, 24, -12, 4.5],
          [side * 19, 17, -15, 4.5],
          [side * 22, 13, -24, 3.09],
          [side * 32, 16, -33, 0],
        ],
        0.56,
      );
  } else sweptHair(s, loose, c);
  if (crest === 'tiger' || crest === 'scholar' || crest === 'imperial') {
    const scholar = crest === 'scholar';
    s.oval(hair, 0, 35, -5, 11, 6, 10);
    if (crest === 'tiger') {
      s.oval(hair, 0, 43, -4, 12, 6, 11, 0, 18);
      for (let i = -2; i <= 2; i++)
        s.lock(i % 2 ? hair : 0x76362a, [
          [i * 2, 38, 0, 3.2],
          [i * 3.5, 44, 5, 4.53],
          [i * 5, 47, 2, 2.95],
          [i * 6 + 2, 50 - i * i, -1, 0],
        ]);
      for (let i = -1; i <= 1; i++)
        s.lock(0x9b8d37, [
          [i * 2, 42, -2, 2],
          [i * 4, 47, -1, 3.66],
          [i * 8, 52 - i * i * 3, -4, 0],
        ]);
      s.band(gold, 0, 40, 0, 9.8, 9.3, 3);
    } else s.oval(hair, 0, 41, -6, 8.45, 6.8, 8);
    s.band(scholar ? c.scarf : trim, 0, 37, -5, 9.4, 10.2, 5);
    s.band(trim, 0, 35, -5, 10.5, 10.5, 1.4);
    for (const side of sides) {
      s.oval(trim, side * 9, 38, -4, 6.9, 0.97, 1.2, side * 0.09);
      s.jewel(14 * side, 38.4, -3, 1.62, c.jewel);
      if (scholar) {
        for (let i = 0; i < 3; i++)
          s.lock(
            i === 0 ? steel : ivory,
            [
              [side * 8, 35, -1, 2.57],
              [side * 15, 36 + i * 1.8, -2, 2.75],
              [side * (23 - i * 2), 34 + i * 4, -5, 0],
            ],
            0.52,
          );
        loose.lock(
          c.scarf,
          [
            [10 * side, 36, -6, 1.7],
            [side * 18, 26, -12, 2.11],
            [side * 22, 15, -26, 2.1],
            [side * 31, 18, -33, 0],
          ],
          0.55,
        );
      }
    }
    if (scholar || crest === 'imperial') {
      for (let i = -1; i <= 1; i++)
        s.lock(crest === 'imperial' ? trim : hair, [
          [3 * i, 31, 11, 2.66],
          [5 * i, 36, 8, 3],
          [6 * i, 42, 6, 2],
          [8 * i + 1, 46 - i * i * 2, 3, 0],
        ]);
      s.jewel(0, 36, 10, 3.12, c.jewel);
      loose.lock(
        hair,
        [
          [1, 31, 13, 2.55],
          [-1.6, 27, 17.6, 2.4],
          [-1, 24.5, 19, 1.85],
          [1.25, 20.5, 19.96, 0],
        ],
        0.6,
      );
      return;
    }
    loose.lock(
      0x793c2b,
      [
        [-5, 34, 9, 4.7],
        [1, 28, 17, 4.3],
        [-1, 21, 19, 3.1],
        [-5, 16, 19.8, 0],
      ],
      0.62,
    );
    return;
  }
  if (crest === 'archer') {
    s.oval(0xa23628, 0, 30, -4, 14.5, 10, 14.1);
    s.band(trim, 0, 38, -4, 5.7, 7.4, 3);
  }
  if (crest === 'lion') {
    for (const side of sides) {
      s.oval(gold, side * 14, 33.86, 12, 5.33, 5.1, 3);
      s.oval(0x8a4230, side * 14, 33, 14, 3.3, 3.2, 2);
      s.oval(ink, side * 5.9, 31.8, 18.4, 3.67, 1.47, 1.64, side * 0.4);
      s.oval(glint, side * 5.5, 31.8, 19.9, 1.3, 1.02, 0.54);
    }
    s.oval(gold, 0, 31, 18.04, 3.33, 2.22, 2.31);
  }
  if (crest === 'oracle') {
    s.oval(0x492043, 0, 32, -3, 18, 9.2, 16.6);
    for (let i = -2; i <= 2; i++) {
      const x = i * 7;
      s.lock(
        gold,
        [
          [x, 27, 14, 3.1],
          [x, 34 - i * i * 1.26, 12, 4.06],
          [x * 1.26, 43 - i * i, 7, 1.93],
          [x * 1.47, 47 - i * i * 1.87, -3, 0],
        ],
        0.64,
      );
      s.jewel(x, 33 - i * i, 15, 1.93, i === 0 ? c.jewel : 0x78203b);
    }
  }
  coronet(s, c);
}

export function plume(s: Sculpt, c: General): void {
  const sky = c.crest === 'sky';
  if (c.crest === 'jade') {
    s.lock(
      silk,
      [
        [0, -4, 12, 2.3],
        [0, -1, 12, 3.36],
        [-0.4, 2, 11, 2.6],
        [0.2, 5, 9, 0],
      ],
      0.74,
    );
    s.lock(0xff8051, [
      [-1.8, -1, 14.4, 0],
      [-1, 0.6, 14, 0.46],
      [0, 3, 11, 0],
    ]);
    return;
  }
  const archer = c.crest === 'archer';
  for (let i = -2; i <= 2; i++) {
    const tint = sky ? 0x1169b1 : archer ? 0xe86a14 : 0xd23c2f;
    s.lock(
      i % 2 ? tint : c.plume!,
      [
        [0, -3, 0, 1.9],
        [3 + i * 1.2, sky ? -2 : 3, -8, 2.48],
        [9 + i * 2, sky ? -7 : 1.15 + i, -15, 3.26],
        [17 + i * 2, -6 + i * 1.36, -26, 2.13],
        [23 + i * 2, -10 + i * 1.97, -31, 1.24],
        [30 + i * 2, -6 + i * 2.6, -34, 0],
      ],
      0.69,
    );
  }
}
