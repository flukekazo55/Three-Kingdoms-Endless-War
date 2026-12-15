import { gold, light } from '../guan/forms';
import { grip } from '../guan/regalia';
import { hand as gripHand } from '../guan/uniform';
import { neck, mane, beard, topknot } from './portrait';
import * as suit from './uniform';

export { upper, cuff } from './uniform';

export function dressZhang(m, mount) {
  mount(m.hips, [548, 946, 0], suit.waist);
  mount(m.torso, [548, 888, 0], suit.tunic);
  mount(m.head, neck, mane);
  mount(m.plume, [545, 155, 0], topknot);
  mount(m.beard, [545, 593, 145], beard);
  m.hips.add(m.cape);
  mount(m.cape, [540, 943, 160], suit.panel);
  for (const [i, leg] of m.legs.entries()) {
    const d = 2 * i - 1;
    mount(leg.thigh, [i ? 667 : 375, 1033, 0], suit.leg, d);
    mount(leg.shin, [i ? 703 : 334, 1254, 0], suit.shin, d);
    mount(leg.boot, [i ? 712 : 330, 1327, 0], suit.boot, d);
  }
}

export function hand(s, d) {
  gripHand(s, d, 0x272729);
}

const sable = 0x251d2a,
  cinnabar = 0xde3421;
export function serpentSpear(s) {
  grip(s);
  // A silver-edged wave and the little guardian share the Imugi's colours.
  const blade = [
    [814, 482, 253, 26],
    [851, 412, 253, 41],
    [930, 355, 253, 39],
    [934, 276, 253, 33],
    [1000, 220, 253, 23],
    [1043, 114, 253, 0.1],
  ];
  s.stroke(0xd6dfef, blade, 0.49, 20, 6);
  for (const face of [-1, 1]) {
    for (const [color, z, width] of [
      [sable, 0.23, 0.75],
      [cinnabar, 0.49, 0.29],
      [light, 0.6, 0.065],
    ]) {
      s.stroke(
        color,
        blade.map(([x, y, depth, r]) => [x, y, depth + face * r * z, r * width]),
        0.52,
        18,
        6,
      );
    }
  }
  for (const d of [-1, 1]) {
    const p = (x, y, z, r) => [795 + x + d * y, 509 - 0.89 * x + d * y, z, r];
    for (let i = 0; i < 3; i++)
      s.stroke(
        i === 1 ? 0xa11923 : cinnabar,
        [p(0, 6, 255, 13), p(-30, 22 + i * 9, 255, 20), p(-66, 28 + i * 11, 261, 16), p(-103, d > 0 ? 48 + i * 13 : 10 + i * 6, 260, 0.2)],
        0.82,
        16,
        4,
        5,
      );
    s.stroke(gold, [p(-16, 0, 258, 25), p(17, 41, 256, 30), p(62, 51, 253, 16), p(92, 78, 253, 0.1)]);
    s.stroke(sable, [p(-14, 4, 271, 18), p(23, 44, 271, 24), p(63, 53, 265, 13), p(88, 74, 253, 0.1)]);
    s.stroke(cinnabar, [p(3, 19, 289, 9), p(31, 41, 287, 11), p(67, 58, 274, 0.1)]);
  }
  // Raised hood, amber eyes and a forked tongue, visible from either side.
  for (const face of [-1, 1]) {
    const point = (x, y, z, r) => [803 + x * 0.75 + y * 0.66, 501 - x * 0.66 + y * 0.75, 253 + face * z, r];
    const gem = (c, x, y, z, w, h, r) => s.oval(c, ...point(x, y, z, w), h, r, -0.72, 22);
    gem(gold, 0, 0, 34, 69, 56, 19);
    gem(sable, 3, 0, 47, 63, 49, 26);
    gem(0x48101d, 42, 0, 55, 41, 30, 13);
    for (const d of [-1, 1]) {
      const p = (x, y, z, r) => point(x, d * y, z, r);
      s.stroke(cinnabar, [p(-59, 12, 46, 1), p(-26, 34, 63, 12), p(15, 37, 62, 8), p(50, 21, 56, 0.1)]);
      gem(0xffb732, 7, d * 24, 68, 14, 10, 9);
      gem(sable, 8, d * 24, 77, 8, 3, 3);
      s.stroke(gold, [p(-26, 39, 57, 0.2), p(-5, 29, 76, 8), p(17, 13, 80, 6), p(28, 12, 72, 0.1)]);
      s.stroke(0xfff5c7, [p(47, 17, 70, 6), p(61, 20, 65, 4), p(73, 14, 58, 0.2)]);
      s.stroke(cinnabar, [p(65, 0, 65, 4), p(83, 0, 57, 4), p(106, 10, 42, 0.1)]);
    }
    gem(sable, 39, 0, 72, 31, 23, 15);
    gem(cinnabar, -18, 0, 75, 14, 9, 6);
  }
}
