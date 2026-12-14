import { bronze, glint, gold, ivory, silk, type Sculpt } from './sculpt';

const garnet = 0xb8183a;
const sides = [-1, 1];

function circle(s: Sculpt, r: number, thickness: number, y: number, color: number): void {
  s.surface(color, 64, 8, (u, v) => {
    const a = u * 2 * Math.PI,
      b = v * 2 * Math.PI;
    const radius = r + Math.cos(b) * thickness;
    return [Math.sin(a) * radius, y + Math.cos(a) * radius, Math.sin(b) * thickness];
  });
}

/** An open wheel leaves space to read ground marks through the boss silhouette. */
export function sunWheel(s: Sculpt): void {
  circle(s, 40, 1.24, 0, gold);
  circle(s, 43.25, 0.52, 0, glint);
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const x = Math.sin(angle),
      y = Math.cos(angle);
    s.oval(bronze, 41 * x, 41 * y, 0, 3.84, 5.56, 1.94, -angle);
    s.oval(glint, 41 * x, 41 * y, 1.4, 3.17, 4.93, 1.55, -angle);
    s.oval(garnet, 41 * x, 41 * y, 2.66, 1.97, 3.22, 1.28, -angle);
    if (i % 2 === 0) {
      for (const side of sides)
        s.lock(
          gold,
          [
            [43 * x, 43 * y, 0, 2.56],
            [47 * x + side * y * 1.5, 47 * y - side * x * 1.5, 0, 1.63],
            [51 * x, 51 * y, 0, 0],
          ],
          0.5,
        );
    } else {
      const paper = (u: number, v: number, z: number): [number, number, number] => {
        const a = (u - 0.5) * 7 + Math.sin(v * 4) * 2.6;
        const r = 43 + v * 15;
        return [x * r + y * a, y * r - x * a, z + Math.sin(v * 6) * 1.67];
      };
      s.surface(0xffc656, 3, 12, (u, v) => paper(u, v, 0));
      for (const side of sides) {
        s.surface(silk, 1, 9, (u, v) => paper(0.435 + 0.13 * u, 0.18 + 0.68 * v, side * 0.2));
        for (const v of [0.16, 0.39, 0.79]) s.surface(silk, 5, 1, (u, w) => paper(0.18 + 0.64 * u, v + w * 0.09, side * 0.23));
      }
    }
  }
}

export function sunStaff(s: Sculpt): void {
  s.band(0x52233a, 0, 9, 0, 1.84, 1.44, 59);
  for (const y of [-19, -11, 10, 19, 30, 34]) s.band(gold, 0, y, 0, 2.3, 2.49, 2.51);
  circle(s, 10, 1.86, 44, gold);
  circle(s, 7, 0.8, 44, glint);
  s.jewel(0, 44, 0, 6.8, 0xf42447);
  for (const side of sides) {
    s.lock(
      gold,
      [
        [side * 6.7, 51, 0, 1.2],
        [side * 9, 55, 0, 2.64],
        [side * 8, 59, 0, 1.7],
        [side * 12, 62, 0, 0],
      ],
      0.7,
    );
    s.lock(
      garnet,
      [
        [side * 6.7, 51, 1.7, 0.4],
        [side * 9, 55, 1.7, 1.52],
        [side * 8, 59, 1, 0.78],
        [side * 11, 61, 1, 0],
      ],
      0.6,
    );
  }
  for (const side of sides) {
    s.lock(gold, [
      [0, 32, 0, 1.6],
      [side * 9, 35, 0, 2.81],
      [side * 14, 41, 0, 1.38],
      [side * 14, 48, 0, 0],
    ]);
    for (let i = 0; i < 4; i++) s.oval(i % 2 ? garnet : gold, side * 11, 35 - 3.56 * i, 0, 1.89, 1.89, 1.89);
    s.lock(silk, [
      [side * 11, 24, 0, 1.9],
      [side * 11, 20, 0, 2.3],
      [side * 13, 16, 0, 0],
    ]);
  }
  s.lock(ivory, [
    [0, 54, 0, 1.54],
    [0, 60, 0, 3.88],
    [0, 70, 0, 0],
  ]);
}
