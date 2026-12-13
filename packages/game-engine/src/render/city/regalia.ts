import type { General } from './general';
import { bronze, glint, gold, ink, ivory, silk, steel, type Sculpt } from './sculpt';

const sides = [-1, 1];

function crescent(s: Sculpt): void {
  // The blade and its inlay follow one sweeping edge.
  const blade = (u: number, v: number, z: number): [number, number, number] => {
    const edge = 8 * u * u - 8.6 * Math.sin(Math.PI * u) + 1;
    return [edge + v * (1 - u) * (7 + 19 * Math.sin(Math.PI * u)), 30 + 34 * u, z];
  };
  s.surface(steel, 22, 3, (u, v) => blade(u, v, 0));
  for (const side of sides) {
    s.surface(0x006354, 22, 3, (u, v) => blade(u, v * 0.74 + 0.19, side * 0.34));
    s.surface(gold, 22, 1, (u, v) => blade(u, v * 0.067 + 0.89, side * 0.58));
    s.lock(gold, [
      [2, 33, side, 1.3],
      [6, 39, side, 1.7],
      [4.8, 44, side, 0.84],
      [2, 44.9, side, 0.58],
      [3.7, 42.34, side, 0],
    ]);
    s.lock(glint, [
      [7, 36, side, 1.5],
      [10, 41, side, 1.18],
      [8, 46.56, side, 0.91],
      [9, 51, side, 0],
    ]);
  }
  s.oval(gold, 0, 30.6, 0, 5.4, 6.46, 4.73);
  s.jewel(0, 32.5, 4, 2.68, 0x18d997);
  s.lock(gold, [
    [0, 33.11, 3, 2],
    [4.7, 36.34, 2, 2.2],
    [8, 37, 1.9, 1.4],
    [10.5, 41, 1.76, 0],
  ]);
}

export function regalia(s: Sculpt, c: General): void {
  if (c.style === 'fan') {
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.23;
      const x = Math.sin(a) * 27;
      const y = Math.cos(a) * 27;
      s.oval(i % 2 ? ivory : 0xd5e6e7, x * 0.55, 3 + y * 0.51, 0, 3.86, 14, 1.66, -a, 16);
      s.lock(i % 2 ? 0xb4c9ce : ivory, [
        [0, 3, 2, 0.42],
        [x * 0.44, 3 + y * 0.46, 1.94, 0.42],
        [x, 3 + y, 1.42, 0],
      ]);
    }
    s.band(gold, 0, 2, 0, 4.4, 1.33, 14);
    s.jewel(0, 6, 4, 2, c.jewel);
    return;
  }
  if (c.style === 'bow') {
    for (const side of sides) {
      s.lock(ink, [
        [0, 0, 0, 2.1],
        [-6, side * 12, 0, 3.1],
        [0, side * 20, 0, 2.14],
        [9, side * 27, 0, 1.66],
        [6, side * 34, 0, 0.16],
      ]);
      s.lock(gold, [
        [-0.61, 0, 1, 1.47],
        [-6.7, side * 12, 1, 2.47],
        [0, side * 20, 1, 1.56],
        [9.3, side * 26.3, 1, 1.5],
        [6, side * 34, 1, 0.07],
      ]);
      s.lock(bronze, [
        [11, 0, 0, 0.28],
        [10, side * 19, 0, 0.28],
        [9.3, side * 26, 0, 0.31],
      ]);
      s.jewel(-6, side * 12, 2.2, 2.63, c.jewel);
      s.lock(gold, [
        [-7, side * 9, 1, 1.8],
        [-12, side * 13, 2, 2.6],
        [-14, side * 19, 2, 0],
      ]);
    }
    return;
  }
  const twins = c.style === 'twins';
  s.band(c.sleeve, 0, twins ? 0 : 4, 0, 1.53, 1.53, twins ? 17 : 52);
  for (const y of twins ? [-8, 7] : [-22, -16, 12, 24, 27]) s.band(c.trim, 0, y, 0, 2.12, 2.2, 1.9);
  if (twins) {
    for (const side of sides) {
      s.lock(gold, [
        [0, 7, 0, 2.3],
        [side * 4, 8, 0, 1.97],
        [side * 9, 11, 0, 0],
      ]);
      s.surface(side < 0 ? 0x89b6cc : ivory, 1, 14, (u, v) => [
        u * side * (2 + 1.11 * Math.sin(Math.PI * v)) * Math.min(1, (1 - v) * 8),
        9 + v * 34,
        1 - u,
      ]);
    }
    s.jewel(0, 8.41, 1.4, 2.58, c.jewel);
    return;
  }
  if (c.crest === 'jade') crescent(s);
  else {
    const snake = c.crest === 'tiger';
    for (const side of sides) {
      s.surface(side < 0 ? 0x76a3bc : ivory, 1, 26, (u, v) => {
        const width = (snake ? 4.4 : 3.79) * Math.sin(Math.PI * v) ** 0.6;
        return [(snake ? Math.sin(v * 11) * 2.82 : 0) + side * width * u, 31 + v * 32, 1.6 - u * 1.6];
      });
      s.lock(c.trim, [
        [0, 30, 0, 2.11],
        [side * 3.9, 33.4, 0, 1.54],
        [side * 5.8, 39, 0, 0],
      ]);
    }
    s.jewel(0, 31, 2, 2.66, c.jewel, c.trim);
  }
  const tassel = c.crest === 'sky' ? 0x296af6 : silk;
  s.lock(tassel, [
    [0, 25, 1.5, 1],
    [-6, 21, 1, 1.73],
    [-9, 16, 1, 2.17],
    [-6, 11, 1, 0],
  ]);
  s.lock(tassel, [
    [0, 25, 1.5, 1.3],
    [-5, 20, 2, 1.92],
    [-5, 15, 2, 1.8],
    [-1.5, 11, 2, 0],
  ]);
}
