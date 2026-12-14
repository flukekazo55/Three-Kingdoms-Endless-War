import type { General } from './general';
import { sunStaff } from './oracle';
import { bronze, glint, gold, ink, ivory, silk, steel, type Sculpt } from './sculpt';

const sides = [-1, 1];
const jade = 0x047469;
const vermilion = 0xe43426;
const blue = 0x33638c;

function crescent(s: Sculpt): void {
  // A single curved profile keeps the lacquer, bevel and bright rim parallel at the point.
  const ribbon = (u: number, v: number, z: number): [number, number, number] => {
    const crest = Math.sin(u * Math.PI);
    const spine = -2 + 5 * crest - 15 * u ** 4;
    const width = (1 - u) ** 0.7 * (8 + 24 * crest);
    return [spine + width * (v - 0.35), 31 + u * 36 + v * crest * 2, z * (1 - u ** 5)];
  };
  s.surface(steel, 25, 3, (u, v) => ribbon(u, v, 0));
  for (const side of sides) {
    s.surface(ivory, 25, 2, (u, v) => ribbon(u, 0.83 + v * 0.17, side * 0.23));
    s.surface(0x1b3544, 25, 3, (u, v) => ribbon(u, v * 0.75, side * 0.58));
    s.surface(gold, 25, 2, (u, v) => ribbon(u, v * 0.63 + 0.07, side * 0.91));
    s.surface(jade, 25, 2, (u, v) => ribbon(u, v * 0.48 + 0.17, side * 1.21));
    s.lock(glint, [
      [0, 32, side * 2, 1.45],
      [6, 43, side * 2, 1.9],
      [8, 48, side * 2, 0.78],
      [4, 50, side * 2, 1.1],
      [4, 47, side * 2, 0],
    ]);
    s.lock(gold, [
      [0, 30, side * 2, 1.9],
      [-6, 35, side * 2, 2.45],
      [-10, 42, side * 2, 1.45],
      [-15, 45, side * 2, 0],
    ]);
    s.lock(gold, [
      [1, 30, side * 2, 1.8],
      [8, 33, side * 2, 2.68],
      [11, 38, side * 2, 1.24],
      [16, 41, side * 2, 0],
    ]);
    s.lock(gold, [
      [3, 36, side * 2, 1.1],
      [6, 40, side * 2, 1.08],
      [3, 44, side * 2, 0.74],
      [2, 48, side * 2, 0],
    ]);
  }
  s.oval(bronze, 0, 31, 0, 7, 5.6, 4.7);
  s.jewel(0, 31, 4, 4.76, 0x12d38a);
  s.lock(glint, [
    [-6, 31, 4, 0.67],
    [-8, 36, 3, 1.45],
    [-11, 37, 3, 0],
  ]);
  s.lock(gold, [
    [4, 30, 3, 1.3],
    [12, 29, 3, 1.06],
    [14, 25, 2, 0.95],
    [11, 24, 2, 0.57],
    [10, 26, 2, 0],
  ]);
}

// Paired facets give the long points a silver ridge from both camera directions.
function point(s: Sculpt, base: number, span: number, width: number, inlay: number): void {
  for (const side of sides) {
    const band = (u: number, v: number, depth: number): [number, number, number] => {
      const r = Math.min(0.42 + v * 2.56, 1) * (1 - v ** 1.32);
      return [side * width * u * r, base + v * span, ((1 - u) * 2.64 + depth) * r];
    };
    for (const face of sides) {
      const panel = (u: number, v: number, depth: number): [number, number, number] => {
        const [x, y, z] = band(u, v, depth);
        return [x, y, z * face];
      };
      s.surface(side === face ? ivory : steel, 2, 17, (u, v) => panel(u, v, 0));
      s.surface(side === face ? gold : blue, 2, 15, (u, v) => panel(0.69 * u, v * 0.81, 0.16));
      s.surface(inlay, 1, 12, (u, v) => panel(0.5 * u, v * 0.71, 0.32));
    }
  }
}

function tempest(s: Sculpt): void {
  point(s, 30, 34, 7.6, vermilion);
  for (const side of sides) {
    const x = side * 10;
    s.lock(
      ink,
      [
        [0, 31, 0, 5.4],
        [x * 0.91, 36, 0, 4.73],
        [x, 46, 0, 3.67],
        [x * 1.74, 55, 0, 0],
      ],
      0.48,
    );
    s.lock(
      steel,
      [
        [0, 31, 0.7, 4.85],
        [x * 0.91, 36, 0.7, 4.36],
        [x, 46, 0.7, 3.23],
        [x * 1.74, 55, 0.7, 0],
      ],
      0.51,
    );
    s.lock(
      gold,
      [
        [0, 32, 2, 3.98],
        [x * 0.83, 36, 2, 3.21],
        [x, 46, 2, 2.56],
        [x * 1.54, 53, 1, 0],
      ],
      0.36,
    );
    s.lock(
      silk,
      [
        [0, 32, 3, 2.66],
        [x * 0.83, 36, 3, 2.32],
        [x, 46, 3, 1.81],
        [x * 1.45, 51, 2.35, 0],
      ],
      0.36,
    );
    s.jewel(x * 0.87, 37.36, 3.12, 1.97, glint);
    s.lock(gold, [
      [0, 28, 1, 2.11],
      [side * 7, 29, 1, 1.9],
      [x, 33, 1, 0],
    ]);
  }
  s.jewel(0, 32, 3, 4.2, 0xff560a);
}

function lance(s: Sculpt, c: General): void {
  const sky = c.crest === 'sky';
  const enamel = sky ? jade : 0xab1737;
  point(s, 26, sky ? 35 : 32, sky ? 6.35 : 8.7, enamel);
  for (const side of sides) {
    for (let i = 0; i < (sky ? 3 : 1); i++) {
      const x = side * (12 - i * 2);
      const y = 24 + i * 3.1;
      const base = sky ? steel : gold;
      s.lock(
        base,
        [
          [0, y, 1, 2.16],
          [x * 0.62, y + 2, 1, 2.66],
          [x, y + 6, 1, 1.94],
          [x + side * 1.25, y + 12 + i * -1.55, 1, 0],
        ],
        0.58,
      );
      s.lock(
        i === 1 ? ivory : enamel,
        [
          [0, y, 2.67, 1],
          [x * 0.63, y + 2, 2.67, 1.52],
          [x, y + 6, 2, 0.88],
          [x + side, y + 10 - i, 1.62, 0],
        ],
        0.58,
      );
    }
    if (!sky) {
      s.lock(gold, [
        [side * 3, 24, 2, 1.5],
        [side * 9, 19, 2, 2.11],
        [side * 12, 25, 2, 0],
      ]);
      s.lock(gold, [
        [side * 2, 27, 1, 2.3],
        [side * 7, 33, 1, 2.21],
        [side * 10, 41, 1, 1.33],
        [side * 7, 46, 1, 0],
      ]);
      s.oval(ivory, side * 5.57, 29, 2.36, 3.7, 3.83, 2.63);
      s.oval(ink, side * 5.57, 29, 4.72, 1.84, 0.83, 0.56, side * 0.4);
      s.lock(ivory, [
        [side * 6, 28, 2, 2.5],
        [side * 7, 25, 3, 1.73],
        [side * 5, 21, 3, 0],
      ]);
    }
  }
  s.jewel(0, 27, 3.8, 4.26, c.jewel, c.trim);
  s.lock(sky ? steel : gold, [
    [0, 22, 2, 1.7],
    [0, 17.3, 1.87, 1.03],
    [0, 14.18, 1.9, 0],
  ]);
}

function twins(s: Sculpt, c: General): void {
  s.band(c.sleeve, 0, 0, 0, 1.75, 1.66, 19);
  point(s, 8, 38, 5.34, 0x167675);
  for (const side of sides) {
    s.lock(gold, [
      [0, 8, 0, 2.68],
      [side * 6, 8.4, 0, 2.76],
      [side * 10, 13, 0, 1.36],
      [side * 14, 14, 0, 0],
    ]);
    s.lock(glint, [
      [side * 2, 7, 2, 1],
      [side * 6, 9.26, 2.3, 1.21],
      [side * 9, 14, 1.32, 0],
    ]);
    s.lock(jade, [
      [side * 1, 9, 2, 1.74],
      [side * 5, 12, 1.84, 1.93],
      [side * 7, 17, 1.11, 0],
    ]);
  }
  s.jewel(0, 9, 3, 3.4, c.jewel);
  s.oval(gold, 0, -8, 0, 3.2, 3.2, 3);
  s.lock(silk, [
    [0, -10, 0, 0.93],
    [1, -14, 0, 1.46],
    [4, -17, 0, 2.23],
    [4, -22, 0, 0],
  ]);
}

function fan(s: Sculpt, c: General): void {
  s.band(gold, 0, 3, 0, 3, 1.6, 21);
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.25,
      x = Math.sin(a),
      y = Math.cos(a);
    const length = 34 - i * i * 0.51;
    const z = 2 - Math.abs(i) * 0.86;
    const feather = (u: number, v: number, d: number): [number, number, number] => {
      const w = 5.65 * u * Math.sin(Math.PI * v) ** 0.67 * (1 + v * 0.32);
      return [x * length * v + y * w, 6 + y * length * v - x * w, z + d + v * v * 1.53 - u * u * 0.59];
    };
    s.surface(i % 2 ? 0xb3d4cc : steel, 5, 16, (u, v) => feather(u * 2 - 1, v, 0));
    s.surface(ivory, 5, 16, (u, v) => feather(u * 1.78 - 0.89, v, 0.48));
    s.surface(0x72ac97, 1, 14, (u, v) => feather((u - 0.5) * 0.16, v, 0.76));
    for (const side of sides)
      for (let v = 0.34; v < 0.82; v += 0.16) {
        s.surface(0xc0d9cf, 2, 1, (u, w) => feather(side * u * 0.88, v + u * 0.11 + w * 0.03, 0.64));
      }
  }
  for (const side of sides)
    s.lock(jade, [
      [0, 6, 3, 2.11],
      [side * 6, 9, 3, 2.7],
      [side * 10, 16, 2.88, 0],
    ]);
  s.jewel(0, 8, 4, 3.78, c.jewel);
}

function bow(s: Sculpt, c: General): void {
  s.band(ink, 0, 0, 0, 2.11, 2.11, 17);
  for (const side of sides) {
    s.lock(ink, [
      [0, side * 5, 0, 2.36],
      [-7, side * 13, 0, 3.76],
      [-3, side * 21, 0, 3.29],
      [10, side * 31, 0, 2.27],
      [9, side * 40, 0, 0],
    ]);
    s.lock(gold, [
      [0, side * 5, 1, 1.96],
      [-7, side * 13, 1, 3.3],
      [-3, side * 21, 1, 2.54],
      [10, side * 31, 1, 2.1],
      [9, side * 40, 1, 0],
    ]);
    s.lock(vermilion, [
      [0, side * 6, 3, 0.54],
      [-7, side * 13, 3, 2.12],
      [-3, side * 21, 3, 1.81],
      [10, side * 31, 3, 0.83],
      [9, side * 39, 2, 0],
    ]);
    s.lock(glint, [
      [14, 0, 0, 0.36],
      [13, side * 23, 0, 0.36],
      [11, side * 34, 0, 0.36],
    ]);
    for (let i = 0; i < 3; i++) {
      s.lock(
        i === 1 ? silk : gold,
        [
          [-5, side * 11, 2, 2.73],
          [-14 + i * 3, side * (15 + i * 2), 1, 2.34],
          [-19 + i * 3, side * (21 + i * 2), 1, 1.56],
          [-18 + i * 3, side * (27 + i * 2), 1, 0],
        ],
        0.56,
      );
    }
    s.jewel(-7, side * 14, 4, 3.81, c.jewel);
  }
}

export function regalia(s: Sculpt, c: General): void {
  if (c.crest === 'oracle') return sunStaff(s);
  if (c.style === 'fan') return fan(s, c);
  if (c.style === 'bow') return bow(s, c);
  if (c.style === 'twins') return twins(s, c);
  const jadeCrest = c.crest === 'jade',
    long = jadeCrest || c.crest === 'tiger';
  const bottom = long ? -41 : -24;
  const color = jadeCrest ? 0x90202b : c.crest === 'tiger' ? jade : c.sleeve;
  s.band(color, 0, (bottom + 32) / 2, 0, 1.94, 2.12, 32 - bottom);
  for (let y = bottom + 4; y < 23; y += 6.52) s.band(y > 0 ? bronze : ink, 0, y, 0, 2.18, 2.18, 1.11);
  for (const y of [bottom, bottom + 4, 19, 23, 26]) s.band(c.trim, 0, y, 0, 2.74, 2.72, 2.37);
  s.oval(c.trim, 0, bottom - 2, 0, 3.91, 4.27, 3.84);
  s.lock(gold, [
    [0, bottom - 2, 0, 3],
    [0, bottom - 7, 0, 2.1],
    [0, bottom - 11, 0, 0],
  ]);
  for (let i = -1; i <= 1; i++) {
    const color = c.crest === 'sky' ? 0x026eca : i === 0 ? vermilion : silk;
    if (long)
      s.lock(
        color,
        [
          [0, 28, 1, 1.8],
          [5 + i, 26, 1, 2.1],
          [11 + 2 * i, 24 + i, 1, 2.2],
          [17 + i * 2, 20 + i * 2, 2, 0],
        ],
        0.6,
      );
    else
      s.lock(
        color,
        [
          [0, 24, 2, 1],
          [-4 - i, 21, 3, 2.34],
          [-8 - 3 * i, 16 + i * 2, 3, 2.74],
          [-8 - 5 * i, 9 + i * 2, 2, 0],
        ],
        0.56,
      );
  }
  if (jadeCrest) crescent(s);
  else if (c.crest === 'tiger') tempest(s);
  else lance(s, c);
}
