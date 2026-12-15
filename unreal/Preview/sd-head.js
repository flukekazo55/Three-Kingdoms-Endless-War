import * as classic from '../../packages/game-engine/src/render/city/visage';
import { gold, bronze, glint, ivory, steel } from '../../packages/game-engine/src/render/city/sculpt';

// Midtone, silk sheen and ink. Keep these separate from the costume palette.
const hair = {
  jade: [0x25263e, 0x485577, 0x181830],
  tiger: [0x7e3024, 0xc05631, 0x431c29],
  imperial: [0x893046, 0xde6c59, 0x521e38],
  sky: [0x23365c, 0x4478ab, 0x141632],
  lion: [0xffedd4, 0xfff8ef, 0xbd8585],
  archer: [0xe3dfed, 0xfffaf1, 0x917488],
  scholar: [0x233442, 0x467073, 0x141930],
};
const sides = [-1, 1];
const mirrored = (sign, points) => points.map(([x, y, z, r]) => [x * sign, y, z, r]);

// A dark underside, broad taper and a narrow painted reflection travel with the same strand.
function curl(s, palette, points, depth = 0.69) {
  const [base, glow, ink] = palette;
  const facing = points[1][2] < 0 ? -1 : 1;
  s.lock(
    ink,
    points.map(([x, y, z, r]) => [x, y - 0.28, z - 0.55 * facing, r * 1.04]),
    depth,
    9,
  );
  s.lock(base, points, depth, 10);
  s.lock(
    glow,
    points.map(([x, y, z, r], i) => [
      x - r * 0.18,
      y + 0.12,
      z + facing * depth * r * 0.93,
      i === 0 || i === points.length - 1 ? 0 : r * (i === 1 ? 0.22 : 0.075),
    ]),
    0.36,
  );
}

// Broad interlocking sections wrap the occiput. Keep the nape clear of the cape joint.
function nape(s, loose, c, colors) {
  const swept = c.crest === 'imperial' || c.crest === 'scholar';
  const wild = c.crest === 'sky' || c.crest === 'lion' || c.crest === 'tiger';
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.37;
    const at = (r, y, w, shift = 0) => [Math.sin(a) * r + shift, y, -2 - Math.cos(a) * r, w];
    const drop = (i % 2 === 0 ? 1 : 3) + Math.abs(i) * 0.9;
    const mid = 19 + Math.cos(i * 3) * 0.5;
    const locks = [at(5, 35, 3), at(13.8, 29, 5.3), at(mid, 18, 5), at(17, 10.3, 4.45), at(wild ? 21 : 15, drop, 0, i * 0.61)];
    curl(loose, colors, locks, 0.73);
    if (wild) curl(loose, colors, [at(9, 30, 3), at(16.3, 26, 4.4), at(21, 18.7, 4.18), at(25.4, 14 + (i % 2) * 2, 0, i * 0.9)], 0.64);
  }
  if (swept) {
    for (const d of sides) {
      s.oval(c.scarf, 5 * d, 12, -23, 5.4, 3.1, 2.57, d * 0.51);
      s.oval(c.trim, 6 * d, 12.5, -25, 1.3, 2.5, 0.61, d * 0.5);
      loose.lock(
        c.scarf,
        mirrored(d, [
          [0, 11, -24, 1.9],
          [5, 4, -24, 2.5],
          [8, -3, -25, 1.5],
          [11, -6, -26, 0],
        ]),
        0.51,
      );
    }
    s.oval(c.trim, 0, 10.6, -25, 2.7, 2.8, 2);
    for (let i = -1; i <= 1; i++) {
      curl(loose, colors, [
        [i, 11, -22, 1.8],
        [i * 2.7, 6, -22, 3.1],
        [i * 3.9 + 1, -2, -22, 3.6],
        [i * 4 + 6, -11 + i, -25, 0],
      ]);
    }
  }
}

export function face(s, c, loose) {
  const colors = hair[c.crest];
  if (!colors) return classic.face(s, c, loose);
  s.oval(colors[2], 0, 17, -2, 20.85, 19.7, 18.6, 0, 32);
  s.oval(colors[0], 0, 20, -3, 21.22, 18.2, 18.5, 0, 32);
  nape(s, loose, c, colors);
  const short = c.beard || c.crest === 'lion';
  for (const d of sides) {
    s.oval(c.skin, 19 * d, 10, 2.6, 3.65, 4.4, 3.3, -d * 0.41, 18);
    s.oval(0xdf7863, 19.6 * d, 10, 5.3, 1.86, 2.6, 0.83, -d * 0.45);
    s.oval(0xffcaa6, 19 * d, 9, 6, 0.84, 1.36, 0.5, -d * 0.35);
    for (let i = 0; i < 3; i++) {
      const end = short ? 2 + i * 3 : -9 + i * 4;
      const offset = 2 * i;
      curl(
        loose,
        colors,
        mirrored(d, [
          [12, 20, -10, 5],
          [16 + offset, 14, -10, 5],
          [18 + offset, end + 6, -12, 3.7],
          [24 + offset, end, -18, 0],
        ]),
      );
    }
    if (!short) {
      s.oval(gold, 20 * d, 6, 5, 1.3, 1.35, 1.2);
      s.oval(c.jewel, 20 * d, 3.8, 5, 1.08, 1.7, 1.12);
    }
    if (c.beard)
      curl(
        loose,
        colors,
        mirrored(d, [
          [17, 12, 8, 1.7],
          [15, 6, 12, 2],
          [11, 2.1, 14, 2],
          [5, 0.6, 17, 0],
        ]),
      );
  }
}

function fringe(loose, crest) {
  const colors = hair[crest];
  const wild = crest === 'sky' || crest === 'tiger' || crest === 'lion';
  const swept = crest === 'imperial' || crest === 'scholar';
  for (const d of sides) {
    // The outer layer curves around the temple and ends behind the cheek.
    curl(
      loose,
      colors,
      mirrored(d, [
        [10, 30, 7, 4.6],
        [18.4, 22, 9, 4.2],
        [18.3, 14, 9, 2.9],
        [16.8, swept ? 1 : 6, 11, 0],
      ]),
    );
    if (crest !== 'jade') {
      const end = swept ? 4 : 13;
      curl(
        loose,
        colors,
        mirrored(d, [
          [4, 34, 10, 5],
          [13, 28, 15, 5.2],
          [16, 19, 14, 3.5],
          [15.5, end, 14, 0],
        ]),
      );
      curl(
        loose,
        colors,
        mirrored(d, [
          [3, 30, 10, 6],
          [11, 33, 9, 5.6],
          [17, 29, 7, 4.6],
          [wild ? 27 : 21, 27 + (wild ? 8 : 0), 0, 0],
        ]),
      );
    }
    if (wild)
      for (let i = 0; i < 3; i++) {
        const y = 23 - i * 5.1;
        const tip = crest === 'tiger' ? 29 : 26;
        curl(
          loose,
          colors,
          mirrored(d, [
            [13, y, 0, 4],
            [19, y + 1, 0, 4.2],
            [23, y + 0.6, -3, 2.7],
            [tip + (i % 2), y + 4 - i * 2, -8, 0],
          ]),
        );
      }
  }
  if (crest === 'jade') {
    for (const d of sides)
      curl(
        loose,
        colors,
        mirrored(d, [
          [11, 26, 10, 3.4],
          [15, 22, 13, 2.4],
          [17.4, 17, 12, 1.3],
          [16, 14, 14, 0],
        ]),
      );
  } else if (crest === 'imperial' || crest === 'tiger') {
    curl(loose, colors, [
      [5, 34, 11, 5],
      [5, 30, 17, 6.5],
      [-3.5, 25, 19, 4.7],
      [-5, 21, 20, 2.6],
      [-2, 17.1, 21, 0],
    ]);
    curl(loose, colors, [
      [-4, 32, 12, 4.5],
      [-9, 28, 16, 5.2],
      [-11, 23, 17, 3.1],
      [-15, 19, 15, 0],
    ]);
    curl(loose, colors, [
      [1, 31, 14, 2],
      [8, 28, 17, 4.8],
      [12, 25, 17, 2.7],
      [16, 17, 12, 0],
    ]);
  } else if (crest === 'scholar') {
    curl(loose, colors, [
      [8, 33, 12, 3.2],
      [2, 28, 18, 4.6],
      [-5, 24, 19, 3.2],
      [-12, 21, 17, 0],
    ]);
    curl(loose, colors, [
      [4, 33, 12, 3],
      [10, 28, 16, 4.2],
      [13, 23, 16, 2.4],
      [12, 16.3, 17, 0],
    ]);
  } else {
    curl(loose, colors, [
      [-8, 30, 12, 3.4],
      [-7, 25, 17, 4.4],
      [-9, 21, 18, 3.2],
      [-14, 15, 16, 0],
    ]);
    curl(loose, colors, [
      [6, 30, 12, 4],
      [9, 24, 17, 4.2],
      [10, 20, 18, 2.1],
      [8, 17, 20, 0],
    ]);
  }
}

function circlet(s, c, base, rim) {
  const at = (u, v, r) => {
    const a = (u - 0.5) * Math.PI * 2;
    const h = 22 + 3.4 * Math.abs(Math.sin(a)) + v * (5.6 + Math.cos(4 * a));
    const back = (1 - Math.cos(a)) * 0.5;
    const radius = r + 1.2 * back + (c.crest === 'jade' ? 1.12 : 0) * Math.sin(a) ** 2;
    return [radius * Math.sin(a), h - 3 * back, radius * Math.cos(a) - 0.6 - 1.36 * back];
  };
  s.surface(base, 80, 5, (u, v) => at(u, v, 21.72));
  for (const t of [0, 0.86]) s.surface(rim, 80, 2, (u, v) => at(u, t + v * 0.14, 21.94));
  for (const d of sides) {
    for (let i = 0; i < 2; i++) {
      const x = 4 + i * 5;
      s.lock(
        rim,
        mirrored(d, [
          [x - 3, 24 + i, 22 - i * 1.4, 1.15],
          [x + 2, 26 + i, 21.9 - i * 1.9, 1.66],
          [x + 4, 29 + i, 20.2 - i * 2, 1.3],
          [x + 6, 32, 17 - i * 2.4, 0],
        ]),
        0.52,
      );
    }
    s.oval(glint, d * 8, 25, 20.2, 1, 1, 0.7);
  }
  s.jewel(0, 25.3, 22.4, 3.86, c.jewel, rim);
}

function knot(s, c, y) {
  const palette = hair[c.crest];
  s.oval(palette[2], 0, y, -5, 9.7, 8.1, 9.5, 0, 22);
  for (let i = -2; i <= 2; i++) {
    s.oval(palette[0], i * 2.7, y + 1, -4, 3.4, 7.9 - i * i * 0.41, 8.5, i * 0.11, 16);
  }
  s.band(c.scarf, 0, y - 5, -5, 9.4, 10.3, 3.65);
  s.band(gold, 0, y - 4, -5, 10, 9.9, 1.4);
  s.oval(gold, 0, y - 3.6, -4, 15, 0.93, 1.2, 0.1);
  for (const d of sides) s.jewel(14 * d, y - 3.6 + 1.4 * d, -4, 1.92, c.jewel);
}

// Side silhouettes and crest colours stay visible in the small roster portraits.
function ornaments(s, c) {
  for (const side of sides) {
    const tuft = (color, points) => s.lock(color, mirrored(side, points), 0.58, 10);
    switch (c.crest) {
      case 'tiger':
        tuft(gold, [
          [1, 35, 15, 1],
          [5, 36.5, 15.5, 1.7],
          [8, 40, 11, 1.2],
          [9, 43, 8, 0],
        ]);
        tuft(0xb6371f, [
          [2, 34, 15, 1],
          [6, 34, 16, 1.4],
          [10, 37, 12, 0],
        ]);
        s.oval(glint, 5 * side, 34.7, 16.8, 0.68, 0.68, 0.5);
        break;
      case 'imperial':
        tuft(gold, [
          [9, 33, 14, 0.5],
          [15, 35, 12, 1.2],
          [21, 36, 7, 0.75],
          [22, 35, 5, 0],
        ]);
        s.jewel(side * 18, 35, 9, 1.75, 0x1cd7a1);
        for (let i = 0; i < 3; i++) s.oval(i === 2 ? 0x2bca94 : gold, 19 * side, 33 - i * 1.9, 9, 0.71, 1, 0.71);
        break;
      case 'sky':
        for (let k = 0; k < 2; k++)
          tuft(k ? c.scarf : steel, [
            [13, 26, 16, 1],
            [17, 27 + k * 2, 14, 2],
            [21, 29 + k * 3, 11, 1.6],
            [24 - k, 33 + k * 4, 4, 0],
          ]);
        s.jewel(16 * side, 26, 15, 1.84, c.jewel, steel);
        break;
      case 'lion':
        tuft(gold, [
          [2, 26, 23, 0.6],
          [6, 30, 20, 1.7],
          [10, 31, 18, 1.7],
          [12, 34, 16, 0],
        ]);
        s.oval(bronze, 7 * side, 30, 21, 2, 1.27, 0.88, 0.35 * side);
        s.oval(ivory, 6.7 * side, 30.1, 22, 0.78, 0.68, 0.47);
        break;
      case 'archer':
        for (let k = 0; k < 3; k++)
          tuft([gold, 0xe66122, ivory][k], [
            [15, 23, 14, 1],
            [19, 25 + k * 2, 11, 2.1],
            [23, 26 + k * 2, 7, 1.6],
            [26 - k, 29 + k * 4, 3, 0],
          ]);
        s.jewel(17 * side, 25, 15, 2.2, c.jewel);
        break;
      case 'scholar':
        tuft(gold, [
          [2, 33, 15, 0.8],
          [6, 35, 13, 1],
          [9, 39, 9, 0.7],
          [9, 42, 6, 0],
        ]);
        tuft(c.scarf, [
          [4, 34, 14, 0.4],
          [10, 36, 10, 1.3],
          [17, 40, 5, 0],
        ]);
        s.oval(ivory, 7 * side, 36.5, 13, 0.95, 1.15, 0.85);
        break;
    }
  }
}

export function headdress(s, c, loose) {
  const { crest, scarf } = c;
  const palette = hair[crest];
  if (!palette) return classic.headdress(s, c, loose);
  fringe(loose, crest);
  ornaments(s, c);
  if (crest === 'jade') {
    s.oval(0x10504a, 0, 25, -2, 22.65, 13, 21.9, 0, 36);
    s.oval(0x138565, 0, 29, -3, 21.7, 11.4, 20.8, 0.08, 36);
    s.oval(0x2aa070, 1, 33, -5, 17.8, 8, 17, -0.12, 32);
    s.oval(0xe0a13e, 0, 23, -25.4, 4.4, 4.4, 1.5);
    s.oval(c.jewel, 0, 23, -26.3, 3.2, 3.5, 1.5);
    s.band(gold, 0, 39, -4, 6.7, 8.3, 2.2);
    for (const d of sides) {
      curl(
        loose,
        [scarf, 0x5cd892, 0x104744],
        mirrored(d, [
          [14, 28, -12, 4],
          [21, 19, -12, 4.7],
          [24, 17, -19, 3.3],
          [33, 22, -29, 0],
        ]),
        0.43,
      );
      s.lock(
        gold,
        mirrored(d, [
          [0, 28, 21, 1.8],
          [2.8, 32, 20, 2.2],
          [0, 37, 15, 0],
        ]),
        0.6,
      );
    }
    circlet(s, c, 0x115f52, gold);
  } else if (crest === 'tiger' || crest === 'imperial' || crest === 'scholar') {
    knot(s, c, 39);
    if (crest === 'tiger') {
      for (const d of sides) {
        curl(
          loose,
          palette,
          mirrored(d, [
            [7, 31, 8, 4.5],
            [14, 34, 8, 5.3],
            [18, 39, 5, 3.3],
            [17, 44, 2, 0],
          ]),
        );
        s.oval(gold, 14 * d, 34.3, 13, 1.74, 4.5, 1.2, -0.55 * d);
      }
      s.jewel(0, 35, 13, 3.3, c.jewel);
    } else if (crest === 'imperial') {
      for (const d of sides) {
        for (let i = 0; i < 3; i++) {
          const x = 4 + i * 4;
          s.lock(
            gold,
            mirrored(d, [
              [x * 0.6, 32, 14, 1.4],
              [x, 36, 14 - i, 2.8],
              [x + 1, 41 - i, 11 - i, 1.65],
              [x + 3, 46 - i * 2, 8, 0],
            ]),
            0.66,
          );
          s.lock(
            glint,
            mirrored(d, [
              [x * 0.6, 33, 15, 0],
              [x, 36, 16 - i, 0.58],
              [x + 1, 40 - i, 12.4 - i, 0],
            ]),
          );
        }
        s.lock(
          gold,
          mirrored(d, [
            [0, 32, 15, 1.3],
            [6, 33, 15, 1.6],
            [15, 32, 12, 0],
          ]),
        );
      }
      s.jewel(0, 35.1, 15.6, 4.2, c.jewel);
    } else {
      for (const d of sides) {
        for (let i = 0; i < 3; i++)
          s.lock(
            i === 0 ? steel : ivory,
            mirrored(d, [
              [7, 33, -1, 2.7],
              [15, 34 + i * 2, 0, 3],
              [25 - i * 4, 34 + i * 6, -3, 0],
            ]),
            0.5,
          );
        loose.lock(
          scarf,
          mirrored(d, [
            [9, 35, -4, 2],
            [18, 23, -12, 2.6],
            [23, 13, -22, 2],
            [33, 18, -30, 0],
          ]),
          0.5,
        );
      }
      s.oval(0x143754, 0, 35, 12, 5.8, 8, 3);
      s.jewel(0, 34, 14.1, 3.4, c.jewel);
    }
  } else if (crest === 'archer') {
    s.oval(0xb02c37, 0, 32, -3, 19, 10, 18, 0.17, 28);
    s.band(gold, 0, 40, -4, 6.5, 8, 2);
    circlet(s, c, 0x8a2937, gold);
  } else {
    const sky = crest === 'sky';
    for (let i = -2; i <= 2; i++) {
      const x = 6 * i;
      curl(loose, palette, [
        [x * 0.7, 27, 8, 4.5],
        [x, 33 - i * i, 11, 5.4],
        [x * 1.3 + 1, 37 - i * i, 8, 3.6],
        [x * 1.55 + 5, 44 - i * i * 2, 1, 0],
      ]);
    }
    if (!sky) {
      for (const d of sides) {
        s.oval(bronze, 16 * d, 35, 9, 6, 6.2, 3, 0, 20);
        s.oval(gold, 16 * d, 35, 10, 5.7, 5.9, 3, 0, 20);
        s.oval(0x993145, 16 * d, 35, 12, 3.7, 4, 2);
        s.oval(0xf59377, 16 * d, 34.4, 13, 2.9, 2.6, 1.4);
      }
    }
    circlet(s, c, sky ? 0x13427b : 0xa33040, sky ? steel : gold);
  }
}

export function whiskers(loose, c) {
  if (!hair[c.crest]) return classic.whiskers(loose, c);
  const tiger = c.crest === 'tiger';
  for (let i = -2; i <= 2; i++) {
    const x = i * 4.6;
    const drop = (tiger ? 7 : 12) - i * i * 1.3;
    const drift = c.crest === 'jade' ? -5 : 1;
    curl(
      loose,
      hair[c.crest],
      [
        [x, 1 + i * i * 0.66, 13 - i * i * 0.2, 3],
        [x, -0.8 + i * i * 0.47, 16.4 - i * i * 0.65, 3.8],
        [x * 0.91 + drift * 0.5, -0.55 * drop, 18 - i * i * 0.8, 3.05],
        [x * 0.92 + drift, -drop, 20 - i * i, 0],
      ],
      0.84,
    );
  }
}

export function plume(loose, c) {
  if (c.crest !== 'jade') return classic.plume(loose, c);
  curl(
    loose,
    [0xc6233d, 0xff7951, 0x921935],
    [
      [0, -4, 4, 2.5],
      [0, 0.8, 5, 4.1],
      [1.7, 4, 3, 2.8],
      [4, 7, -1, 0],
    ],
  );
}
