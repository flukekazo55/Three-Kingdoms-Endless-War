import { CanvasTexture, SRGBColorSpace } from 'three';
import { paintedFace, facePaint } from '../court';
import { mask } from '../sun/portrait';

export const neck = [544, 589, 15];
const gold = 0xf8ad31,
  brass = 0xba6717,
  sable = 0x391a1a,
  walnut = 0x532926;

export function dongFace() {
  return paintedFace(neck, (blink) => {
    const { canvas, p, wash, path, glow, oval } = facePaint();
    glow('#ef6c42a6', 0, 501, 38, 22);
    for (const d of [-1, 1]) {
      p.save();
      p.scale(d, 1);
      glow('#de532e93', 106, 491, 55, 45);
      glow('#7d261ab0', 72, 434, 80, 56);
      path('#41161a', 'M23 453 Q71 433 121 414 C119 497 41 488 23 453');
      if (!blink) {
        p.save();
        p.clip(new Path2D('M28 454 Q69 439 114 425 C115 488 43 484 28 454'));
        p.fillStyle = wash(434, 38, '#a47672', '#fff4ea', '#fff');
        p.fillRect(19, 420, 105, 62);
        oval('#230c0a', 65, 451, 23, 23);
        oval(wash(437, 33, '#190c09', '#833e21'), 65, 451, 20, 20);
        oval('#180e0f', 64, 449, 13, 15);
        oval('#fff', 63 - d * 9, 445, 5, 5);
        oval('#ffd5af', 65 + d * 7, 462, 2.2, 2.2);
        p.restore();
      }
      path('#a95533', 'M8 443 Q9 421 21 415 Q14 429 8 443');
      path('#843221', 'M27 463 Q57 491 99 472 Q62 500 27 463');
      path('#a94927', 'M7 506 Q18 497 27 505 Q16 503 7 506');
      p.restore();
    }
    path('#501016', 'M-70 551 Q-66 521 -43 524 L42 524 Q70 523 70 554 Q65 567 50 558 Q0 549 -52 559 Q-72 568 -70 551');
    path(wash(526, 13, '#b8806c', '#fff9eb'), 'M-52 527 L52 527 L44 540 L-44 540 Z');
    path('#fff3de', 'M-55 555 Q-51 545 -40 546 L40 546 Q53 546 55 555 Q0 547 -55 555');
    const tex = new CanvasTexture(canvas);
    tex.colorSpace = SRGBColorSpace;
    return tex;
  });
}
export function hair(s) {
  s.oval(sable, 544, 380, -40, 211, 202, 169, 0, 36);
  for (let i = -3; i <= 3; i++) {
    const x = 544 + 49 * i,
      z = -188 + i * i * 6;
    s.stroke(
      i % 2 ? sable : walnut,
      [
        [x, 310, z + 20, 21],
        [x, 392, z, 43],
        [x, 490, z + 6, 47],
        [x + 13 * i, 560 - 8 * Math.abs(i), z + 11, 0.5],
      ],
      0.82,
      16,
      5,
      6,
    );
  }
  for (const d of [-1, 1]) {
    const x = (n) => 544 + d * n;
    for (let i = 0; i < 6; i++) {
      const y = 324 + i * 46,
        r = 222 + 47 * Math.sin(i * 0.72);
      s.stroke(
        i % 2 ? sable : walnut,
        [
          [x(112), y - 52, -34, 20],
          [x(171), y, 4, 62],
          [x(r - 37), y + 14, 15, 38],
          [x(r), y - 9 + i * 7, 12, 0.6],
        ],
        1.7,
        18,
        4,
        6,
      );
    }
    s.oval(0xffac77, x(151), 481, 105, 35, 50, 28, d * 0.23);
    s.oval(0xc36543, x(157), 481, 129, 19, 29, 7);
    s.stroke(
      sable,
      [
        [x(112), 313, 87, 18],
        [x(154), 374, 101, 27],
        [x(144), 472, 138, 9],
        [x(133), 507, 152, 1],
      ],
      1.4,
    );
    // Swept eyebrows sit above the eyelids when he blinks.
    s.stroke(
      sable,
      [
        [x(13), 447, 242, 3],
        [x(31), 434, 245, 15],
        [x(76), 415, 215, 22],
        [x(94), 392, 201, 21],
        [x(85), 360, 196, 1],
      ],
      0.9,
      18,
      5,
      4,
    );
    s.stroke(
      0x251316,
      [
        [x(24), 443, 245, 3],
        [x(92), 419, 216, 12],
        [x(116), 391, 193, 0.3],
      ],
      0.8,
    );
  }
  s.oval(0xffb07d, 544, 495, 243, 32, 19, 14);
  for (const d of [-1, 1]) s.oval(0x87381e, 544 + d * 15, 503, 253, 5, 3, 2);
}
export function whiskers(s) {
  s.oval(sable, 544, 597, 115, 186, 73, 105, 0, 36);
  for (const d of [-1, 1]) {
    const x = (n) => 544 + d * n;
    s.stroke(
      sable,
      [
        [x(7), 518, 248, 2],
        [x(52), 515, 240, 10],
        [x(103), 539, 212, 15],
        [x(153), 536, 184, 12],
        [x(171), 515, 178, 0.3],
      ],
      1.1,
      16,
      5,
      4,
    );
    for (let i = 0; i < 4; i++) {
      const u = 43 + i * 34,
        y = 592 - i * 15,
        z = 189 - i * 25;
      s.stroke(
        i % 2 ? sable : walnut,
        [
          [x(u - 12), y - 27, z, 6],
          [x(u), y + 12, z, 36],
          [x(u + 30), y + 42, z + 3, 33],
          [x(u + 55), y + 74 - i * 6, z + 22, 0.3],
        ],
        1.32,
        20,
        5,
        7,
      );
    }
  }
  s.stroke(
    walnut,
    [
      [544, 559, 196, 2],
      [544, 604, 213, 60],
      [544, 654, 231, 47],
      [544, 700, 250, 0.3],
    ],
    0.87,
    24,
    6,
    8,
  );
}
export function crown(s) {
  s.loft(0x722250, [
    [112, 544, 12, 0, 9],
    [166, 544, 141, 0, 132],
    [249, 544, 206, 0, 202],
    [322, 544, 206, 0, 207],
  ]);
  for (const [y, r] of [
    [254, 217],
    [317, 221],
  ])
    s.loft(gold, [
      [y - 12, 544, r - 4, 0, r - 15],
      [y, 544, r + 5, 0, r - 7],
      [y + 12, 544, r - 4, 0, r - 15],
    ]);
  s.oval(brass, 544, 212, 147, 119, 98, 43);
  s.oval(gold, 544, 204, 156, 113, 97, 44);
  for (const d of [-1, 1]) {
    s.oval(brass, 544 + d * 67, 139, 145, 26, 34, 22, d * 0.46);
    s.oval(gold, 544 + d * 67, 139, 154, 21, 29, 17, d * 0.46);
    s.stroke(
      gold,
      [
        [544 + d * 72, 231, 150, 20],
        [544 + d * 128, 211, 110, 40],
        [544 + d * 155, 161, 93, 1],
      ],
      1.12,
    );
    s.stroke(0xffcb5e, [
      [544 + d * 74, 277, 205, 11],
      [544 + d * 89, 207, 185, 22],
      [544 + d * 55, 138, 172, 13],
      [544, 117, 167, 3],
    ]);
  }
  mask(s, 544, 207, 201, 0.91);
}
