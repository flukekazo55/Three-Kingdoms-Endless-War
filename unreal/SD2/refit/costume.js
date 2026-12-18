import { attach } from '../tailor';
import { curve } from '../../Preview/guan/forms';

const gold = 0xf4aa32,
  gilt = 0xffd771;

function pendant(s, x, y, z, c, r) {
  s.oval(gold, x, y, z, r * 1.3, r * 1.5, 14);
  s.ring(gilt, x, y, z + 10, r, r * 1.16, 4);
  s.oval(c, x, y, z + 13, r * 0.84, r, 10);
  s.oval(0xffffda, x - r * 0.29, y - r * 0.42, z + 22, 3, 3, 2);
}
function scholar(m) {
  // Broaden the swept shoulders with short, overlapping down feathers.
  attach(m, m.torso, [548, 768, 0], (s) => {
    for (const d of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const x = 548 + d * (104 + i * 30);
        s.stroke(
          i % 2 ? 0xfff1dc : 0xfff8ee,
          [
            [x, 626, 65, 7],
            [x + 20 * d, 657, 87 - i * 6, 21],
            [x + d * (40 + i * 8), 711 - i * 10, 79 - i * 4, 0.4],
          ],
          0.52,
          16,
          6,
          4,
        );
      }
      s.stroke(
        gilt,
        [
          [548 + 109 * d, 595, 68, 4],
          [548 + 126 * d, 635, 109, 10],
          [548 + 157 * d, 664, 113, 6],
          [548 + 179 * d, 663, 100, 0.4],
        ],
        0.84,
      );
      pendant(s, 548 + d * 132, 639, 110, 0x1fbb78, 16);
    }
    pendant(s, 548, 841, 198, 0x159665, 21);
  });
}
function regent(m) {
  // Stoles follow the outer edge of the robe rather than the bell sleeves.
  attach(m, m.hips, [544, 841, 0], (s) => {
    for (const d of [-1, 1]) {
      const border = (u, v) => {
        const [x, y, z, w] = curve(
          [
            [117, 749, 80, 15],
            [124, 834, 108, 21],
            [160, 956, 141, 29],
            [207, 1049, 144, 34],
            [261, 1111, 112, 39],
          ],
          v,
        );
        return [544 + d * (x + w * (u * 2 - 1)), y - (u - 0.5) * 42, z + 9 * Math.sin(u * 3.14) - 25 * u, 0.72 + 0.3 * Math.sin(3.14 * u)];
      };
      s.surface(0xffe9f1, 10, 32, border, false, d < 0);
      for (const side of [0, 1]) s.edge(side ? 0xe0bdd0 : 0xfff9f0, (t) => border(side, t), 5);
      s.edge(gold, (t) => border(t, 1), 6);
    }
  });
  attach(m, m.torso, [544, 768, 0], (s) => pendant(s, 544, 822, 183, 0x9233ca, 20));
}
function tiger(m) {
  // Fill the gap between the tall hairline and the nape with a second,
  // smaller row of swept locks. They receive the same evolution tint.
  attach(m, m.head, [544, 589, 15], (s) => {
    s.hair = true;
    for (const d of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const x = 544 + d * (26 + 40 * i);
        s.stroke(
          i % 2 ? 0x74331b : 0x883a1c,
          [
            [x, 311, -163 + 16 * i, 18],
            [x + d * 10, 407, -188 + i * 22, 39],
            [x + 12 * d, 484 - 8 * i, -143 + i * 16, 32],
            [x + 35 * d, 545 - i * 15, -71, 0.2],
          ],
          0.85,
          24,
          6,
          8,
        );
      }
  });
  attach(m, m.torso, [544, 768, 0], (s) => {
    for (const d of [-1, 1]) {
      s.stroke(
        0x431537,
        [
          [544 + d * 67, 574, 51, 28],
          [544 + d * 102, 597, 3, 30],
          [544 + d * 145, 620, -40, 4],
        ],
        0.84,
      );
      for (let i = 0; i < 3; i++)
        s.stroke(
          0xffe8cb,
          [
            [544 + d * (157 + i * 22), 639, 40, 12],
            [544 + d * (186 + i * 19), 659, 85, 17],
            [544 + d * (216 + i * 23), 679 - i * 7, 89, 0.1],
          ],
          0.71,
          17,
          5,
          4,
        );
      s.stroke(
        gilt,
        [
          [544 + d * 124, 654, 89, 4],
          [544 + d * 163, 682, 119, 8],
          [544 + d * 192, 679, 98, 7],
          [544 + d * 228, 643, 77, 1],
        ],
        0.86,
      );
    }
  });
}
function warlord(m) {
  attach(m, m.torso, [544, 768, 0], (s) => {
    for (const d of [-1, 1]) {
      for (let row = 1; row >= 0; row--) {
        const plate = (u, v) => [
          544 + d * (123 + u * (147 - 11 * row)),
          605 + row * 38 + v * 68 + 31 * Math.sin(u * 2.92) - u * 31,
          92 - 57 * u * u - 7 * row + 24 * Math.sin(v * 2.71),
          0.8 + 0.2 * Math.sin(3.14 * v),
        ];
        s.surface(row ? 0x1e2f69 : 0x324599, 24, 10, plate, false, d < 0);
        s.edge(gold, (t) => plate(t, 1), 7.5);
        s.edge(gilt, (t) => plate(1, t), 5);
        for (let i = 1; i < 5; i++) s.oval(gilt, ...plate(i / 5, 0.59).slice(0, 3), 5, 6, 5, 0, 12);
      }
      pendant(s, 544 + 137 * d, 659, 102, 0xc41d40, 16);
    }
  });
}
export function tailor(m, id) {
  ({ 'zhuge-liang': scholar, 'cao-cao': regent, 'sun-jian': tiger, 'lu-bu': warlord })[id](m);
  // Taper the trouser cuffs before the boot lip and give each boot a toe
  // instead of widening the entire shin to match the foot.
  for (const leg of m.legs) {
    const g = m.parts[m.joints.indexOf(leg.boot)];
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const front = Math.min(1, Math.max(0, p.getZ(i) / 12));
      p.setXYZ(i, p.getX(i) * (1 + front * 0.08), p.getY(i), p.getZ(i) * (1 + front * 0.08));
    }
    g.computeVertexNormals();
  }
}
