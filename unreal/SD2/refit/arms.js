import { Forms, curve, tau } from '../../Preview/guan/forms';
import { mask } from '../../Preview/sun/portrait';

const gold = 0xffb736,
  light = 0xffda77,
  bronze = 0xa85418,
  ink = 0x22213e,
  steel = 0xa5b6d6,
  silver = 0xe1edff;
const sides = [-1, 1];

// All four weapons share a cylindrical grip on local Y. The handle passes
// through the origin, so the palm never has to chase a rotating blade.
function collar(s, y, r, h, c = gold) {
  s.loft(
    c,
    [
      [y - h, 0, r * 0.84, 0, r * 0.84],
      [y - h * 0.63, 0, r, 0, r],
      [y + h * 0.63, 0, r, 0, r],
      [y + h, 0, r * 0.84, 0, r * 0.84],
    ],
    null,
    24,
    2,
  );
  s.oval(light, 0, y - h * 0.6, 0, r + 1, 2, r + 1);
}
function handle(s, c, wrap) {
  s.stroke(c, [
    [0, 133, 0, 18],
    [0, 0, 0, 19],
    [0, -89, 0, 20],
  ]);
  for (let i = -3; i < 5; i++) s.edge(wrap, (t) => [18.5 * Math.sin(tau * t), i * 24 + t * 24, 18.5 * Math.cos(tau * t)], 4.5, 22, 8);
  for (const y of [-71, 113]) collar(s, y, 26, 11);
}
function cabochon(s, x, y, z, d, r, c) {
  s.oval(bronze, x, y, z, r * 1.27, r * 1.43, r * 0.69);
  s.ring(light, x, y, z + d * r * 0.59, r, r * 1.13, r * 0.19);
  s.oval(c, x, y, z + d * r * 0.66, r * 0.84, r, r * 0.65);
  s.oval(0xfff6d9, x - d * r * 0.21, y - r * 0.48, z + d * r * 1.22, r * 0.19, r * 0.2, r * 0.08);
}

// Cross sections share the cutting edges exactly, with a narrow ridge,
// a recessed fuller and a separate glint along the bevel on either face.
function blade(s, profile, bands) {
  const sample = (u, v, d) => {
    const [y, l, r, thickness] = curve(profile, v);
    const height = 1 - Math.abs(2 * u - 1);
    const z = thickness * (0.75 * Math.sin(Math.PI * u) + 0.25 * height);
    return [l + (r - l) * u, y, d * z, 0.87 + 0.16 * Math.sin(3.4 * v + 0.7 * u) + 0.12 * Math.sin(11 * v + 2 * u)];
  };
  const ascending = profile.at(-1)[0] < profile[0][0];
  for (const d of sides)
    for (const [start, end, c] of bands)
      s.surface(c, 5, 54, (u, v) => sample(start + u * (end - start), v, d), false, ascending ? d > 0 : d < 0);
  return sample;
}

function stars(s) {
  handle(s, 0x251343, 0x793497);
  const face = blade(
    s,
    [
      [-98, -47, 47, 15],
      [-155, -59, 59, 20],
      [-271, -53, 53, 19],
      [-476, -42, 42, 16],
      [-562, -31, 31, 12],
      [-666, -0.2, 0.2, 0.1],
    ],
    [
      [0, 0.06, 0xf8fcff],
      [0.06, 0.19, steel],
      [0.19, 0.245, 0x65d8ff],
      [0.245, 0.5, 0x3b85da],
      [0.5, 0.755, 0x214297],
      [0.755, 0.81, 0x368ee7],
      [0.81, 0.94, silver],
      [0.94, 1, 0xf9ffff],
    ],
  );
  for (const d of sides) {
    // The seven gold star settings follow the surface, including the taper.
    let prior;
    for (const [i, u] of [0.32, 0.62, 0.66, 0.36, 0.37, 0.58, 0.47].entries()) {
      const [x, y, z] = face(u, 0.232 + i * 0.093, d);
      const p = [x, y, z + d * 4];
      if (prior) s.edge(light, (t) => curve([prior, p], t), 2.2, 9, 7);
      prior = p;
      s.oval(gold, x, y, z + d * 3, 10.3, 10.3, 5);
      s.oval(0xc6fcff, x, y, z + d * 7, 6.8, 6.8, 4);
      for (const a of sides)
        s.stroke(
          0xfff4ad,
          [
            [x, y, z + d * 9, 3],
            [x, y + a * 15, z + d * 4, 0.1],
          ],
          0.6,
          7,
        );
    }
    for (const side of sides) {
      const feather = (x, y, w) => [x * side, y, d * 18, w];
      for (let i = 0; i < 3; i++)
        s.stroke(
          i === 1 ? 0xd07e24 : gold,
          [
            feather(8, -94, 14),
            feather(47 + i * 6, -87 - i * 15, 21 - i * 2),
            feather(92 + i * 4, -104 - i * 23, 13 - i),
            feather(111 - i * 4, -135 - i * 28, 0.2),
          ],
          0.64,
          18,
          6,
          3,
        );
      s.stroke(light, [feather(15, -86, 9), feather(58, -79, 9), feather(96, -98, 6), feather(108, -124, 0.3)], 0.85, 14);
      s.stroke(
        gold,
        [
          [0, -114, d * 28, 17],
          [side * 32, -146, d * 24, 14],
          [side * 35, -204, d * 20, 0.25],
        ],
        0.56,
        14,
      );
    }
    cabochon(s, 0, -111, 28 * d, d, 30, 0x127bea);
    cabochon(s, 0, 141, 15 * d, d, 17, 0x278ff7);
  }
  s.oval(gold, 0, 141, 0, 31, 32, 24);
  s.stroke(gold, [
    [0, 158, 0, 18],
    [0, 186, 0, 0.1],
  ]);
}

function tiger(s) {
  handle(s, 0x780f18, 0xb92827);
  s.oval(gold, 0, 141, 0, 34, 30, 29);
  for (const d of sides)
    s.stroke(
      light,
      [
        [0, 143, d * 16, 13],
        [17 * d, 136, d * 16, 11],
        [25 * d, 153, d * 16, 8],
        [0, 168, d * 16, 0.3],
      ],
      0.78,
    );
  // Turn the blade around the grip axis without rotating the wrist or hilt.
  const bladeStart = s.parts.length;
  const face = blade(
    s,
    [
      [-103, -47, 49, 16],
      [-198, -44, 63, 20],
      [-339, -42, 83, 24],
      [-440, -56, 101, 27],
      [-516, -70, 88, 22],
      [-596, -62, 39, 17],
      [-658, -79, -28, 8],
      [-701, -111, -110, 0.1],
    ],
    [
      [0, 0.09, light],
      [0.09, 0.15, bronze],
      [0.15, 0.62, 0xffa422],
      [0.62, 0.72, 0xffbf39],
      [0.72, 0.79, 0x825342],
      [0.79, 0.95, steel],
      [0.95, 1, 0xfff8ed],
    ],
  );
  for (const d of sides) {
    for (let i = 0; i < 6; i++) {
      const h = 0.112 + i * 0.119;
      s.surface(
        0x542010,
        18,
        5,
        (u, v) => {
          const [x, y, z] = face(0.14 + 0.58 * u, h + 0.075 * u + 0.012 * Math.sin(tau * u) + (v - 0.5) * 0.06 * u, d);
          return [x, y, z + d * 1.8];
        },
        false,
        d > 0,
      );
    }
    s.stroke(
      light,
      [
        [0, -116, 0, 22],
        [d * 65, -96, 0, 20],
        [d * 95, -122, 0, 15],
        [d * 84, -153, 0, 9],
        [d * 67, -151, 0, 0.3],
      ],
      0.87,
      20,
      6,
    );
    s.ring(gold, d * 85, -77, 0, 14, 19, 5);
    s.oval(gold, d * 85, -52, 0, 12, 12, 12);
    s.stroke(
      0xf7a721,
      [
        [d * 85, -48, 0, 6],
        [d * 90, -30, 0, 15],
        [d * 95, -4, 1, 17],
      ],
      0.81,
      22,
      5,
      6,
    );
  }
  const first = s.parts.length;
  mask(s, 0, -128, 18, 0.61);
  for (const m of s.parts.slice(first)) s.parts.push(m.clone().rotateY(Math.PI));
  s.stroke(
    light,
    [
      [-65, -443, 6, 2],
      [-44, -490, 19, 13],
      [-14, -493, 29, 20],
      [-8, -466, 31, 12],
      [-31, -466, 28, 0.5],
    ],
    0.62,
  );
  for (const piece of s.parts.slice(bladeStart)) piece.rotateY(Math.PI);
}

function fan(s) {
  handle(s, 0x6d391a, 0xb87937);
  s.oval(gold, 0, 134, 0, 23, 19, 23);
  s.ring(gold, 0, 157, 0, 10, 12, 4);
  s.oval(0x13955c, 0, 177, 0, 13, 16, 13);
  // Nested ranks of broad, cambered goose feathers. Use the same curved
  // centre line for the shaft and both webs so there are no detached veins.
  for (const [layer, count] of [11, 9, 6].entries()) {
    for (let i = 0; i < count; i++) {
      const t = (2 * i) / (count - 1) - 1;
      const angle = t * (0.89 + layer * 0.094);
      const length = [408, 316, 191][layer] * (1 - 0.21 * t * t + 0.026 * Math.sin(4 * i));
      const w = [46, 44, 37][layer];
      const x = (v) => length * v * Math.sin(angle) + 18 * Math.sin(Math.PI * v);
      const y = (v) => -100 - length * v * Math.cos(angle);
      const z = (v) => layer * 31 - 19 + Math.sin(v * 3.1) * 21 - 46 * t * t * v + i * 1.45;
      const vane = (v, k, face = 1) => {
        const width = w * Math.pow(Math.max(0, Math.sin(Math.PI * v)), 0.73) * (0.72 + 0.61 * v);
        return [
          x(v) + k * width * Math.cos(angle),
          y(v) + k * width * Math.sin(angle),
          z(v) + width * 0.34 * (1 - k * k) * face,
          0.97 + 0.04 * Math.cos(v * 72 - k * 5),
        ];
      };
      const tint = layer === 2 ? (i % 2 ? 0x4ca933 : 0x82cd48) : i % 2 ? 0xfff6de : 0xfffdfa;
      for (const side of sides) s.surface(tint, 12, 29, (u, v) => vane(v, u * 2 - 1, side), false, side > 0);
      s.edge(layer === 2 ? 0xc1e55c : 0xe5cbae, (v) => vane(0.05 + 0.92 * v, 0), 2.6, 20, 7);
      for (const d of sides) s.edge(layer === 2 ? 0x397639 : 0xe8e0d1, (v) => vane(v, d), 1.25, 20, 6);
    }
  }
  for (const d of sides) {
    for (let i = -2; i <= 2; i++) {
      const a = i * 0.61;
      s.stroke(
        i % 2 ? gold : light,
        [
          [0, -101, d * 51, 11],
          [64 * Math.sin(a), -104 - 56 * Math.cos(a), d * 61, 22],
          [106 * Math.sin(a + 0.12), -107 - 104 * Math.cos(a + 0.12), d * 57, 0.2],
        ],
        0.55,
        20,
      );
    }
    cabochon(s, 0, -109, d * 67, d, 33, 0x0baf69);
  }
  s.oval(bronze, 0, -104, 0, 54, 41, 70);
}

function halberd(s) {
  s.stroke(
    0x21192c,
    [
      [0, 501, 0, 21],
      [0, 190, 0, 20],
      [0, -178, 0, 20],
      [0, -495, 0, 22],
    ],
    1,
    26,
  );
  for (let i = -5; i <= 5; i++) s.edge(0x72333c, (t) => [20 * Math.sin(t * tau), i * 27 + t * 27, 20 * Math.cos(t * tau)], 3, 20, 7);
  for (const y of [-143, 159, 405, 481, -287, -411, -563]) collar(s, y, y === 159 || y === -143 ? 23 : 35, 14);
  for (const [a, b] of [
    [-559, -417],
    [-405, -287],
    [405, 481],
  ]) {
    s.loft(
      ink,
      [
        [a, 0, 31, 0, 31],
        [b, 0, 31, 0, 31],
      ],
      null,
      20,
    );
    for (let j = 0; j < 6; j++)
      s.edge(steel, (t) => [32 * Math.sin(t * 3 + (j * tau) / 6), a + (b - a) * t, 32 * Math.cos(t * 3 + (j * tau) / 6)], 3.6, 14, 7);
  }
  s.loft(
    gold,
    [
      [487, 0, 27, 0, 27],
      [521, 0, 20, 0, 20],
      [593, 0, 0.1, 0, 0.1],
    ],
    null,
    10,
    3,
  );
  blade(
    s,
    [
      [-565, -29, 29, 18],
      [-615, -56, 56, 29],
      [-661, -48, 48, 24],
      [-709, -53, 53, 24],
      [-851, -21, 21, 12],
      [-939, -0.1, 0.1, 0.1],
    ],
    [
      [0, 0.1, silver],
      [0.1, 0.23, steel],
      [0.23, 0.47, ink],
      [0.47, 0.53, silver],
      [0.53, 0.77, 0x4a4a65],
      [0.77, 0.9, steel],
      [0.9, 1, 0xfafaff],
    ],
  );
  for (const d of sides) {
    for (let i = 0; i < 3; i++) {
      const y = -618 - i * 48;
      for (const sign of sides)
        s.stroke(
          light,
          [
            [0, y, 25 * d, 2],
            [sign * (19 - i * 3), y - 13, 22 * d, 5],
            [sign * (20 - i * 4), y - 34, 19 * d, 0.1],
          ],
          0.71,
        );
    }
    cabochon(s, 0, -608, 24 * d, d, 15, 0xe11932);
  }
  for (const y of [-535, -427]) {
    s.stroke(
      steel,
      [
        [0, y, 0, 18],
        [-59, y, 0, 20],
        [-109, y + (-480 - y) * 0.24, 0, 24],
      ],
      0.82,
      18,
    );
    collar(s, y, 39, 17);
    for (let j = 0; j < 8; j++) s.oval(light, 39 * Math.sin((j * tau) / 8), y, 39 * Math.cos((j * tau) / 8), 6, 7, 6, 0, 10);
  }
  const moon = blade(
    s,
    [
      [-679, -223, -222, 0.2],
      [-616, -176, -120, 15],
      [-542, -136, -65, 20],
      [-481, -131, -52, 25],
      [-414, -139, -65, 22],
      [-350, -169, -111, 14],
      [-281, -223, -222, 0.1],
    ],
    [
      [0, 0.15, silver],
      [0.15, 0.35, steel],
      [0.35, 0.67, 0x494063],
      [0.67, 0.78, gold],
      [0.78, 0.94, steel],
      [0.94, 1, 0xfbffff],
    ],
  );
  for (const d of sides) s.edge(light, (t) => moon(0.38, t, d), 2, 46, 7);
  for (const d of sides)
    s.stroke(
      0xc21b28,
      [
        [0, -321, 0, 14],
        [d * 35, -279, 1, 26],
        [d * 54, -222, -10, 19],
        [d * 81, -194, -31, 0.3],
      ],
      0.45,
      22,
      6,
      6,
    );
  collar(s, -316, 37, 17);
}

export function weapon(id) {
  const s = new Forms([0, 0, 0]);
  ({ 'zhuge-liang': fan, 'cao-cao': stars, 'sun-jian': tiger, 'lu-bu': halberd })[id](s);
  return s.finish();
}
