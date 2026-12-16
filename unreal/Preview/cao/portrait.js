import { CanvasTexture, SRGBColorSpace } from 'three';
import { paintedFace, facePaint } from '../court';
import { tau } from '../guan/forms';

export const neck = [544, 589, 15];
const ink = 0x242336,
  slate = 0x37344b,
  gold = 0xe99a18,
  light = 0xffc844;

export function caoFace() {
  return paintedFace(neck, expression);
}
function expression(blink) {
  const { canvas, p, wash, path, oval, glow } = facePaint();
  for (const d of [-1, 1]) {
    p.save();
    p.scale(d, 1);
    glow('#f67a516b', 104, 499, 53, 44);
    glow('#973e3573', 82, 451, 58, 46);
    path(wash(376, 73, '#403e54', '#211a2a'), 'M26 458 C49 424 104 417 133 381 Q128 413 114 421 Q65 441 26 458');
    path('#b76d55', 'M36 467 Q55 430 119 431 Q64 437 36 467');
    if (blink) path('#301928', 'M36 473 Q84 500 126 437 Q96 504 36 473');
    else {
      p.save();
      p.clip(new Path2D('M37 472 Q51 443 124 440 Q111 491 64 481 Q42 479 37 472'));
      p.fillStyle = wash(440, 38, '#744854', '#fff6ed', '#fff');
      p.fillRect(30, 427, 105, 75);
      oval('#312335', 74, 460, 23, 25);
      oval(wash(440, 43, '#130b24', '#544364', '#aca6bd', '#c3edce'), 74, 460, 21, 23);
      oval('#20182d', 73, 460, 9, 11);
      glow('#d2fedc', 77, 480, 17, 8);
      oval('#fff', 74 - 13 * d, 454, 3.6, 3.6);
      oval('#f0f7ff', 74 + 12 * d, 461, 2, 2);
      p.restore();
      path(wash(428, 55, '#180e1b', '#4a2022'), 'M35 475 Q48 436 113 435 L133 431 Q116 472 96 476 Q112 464 112 446 Q51 448 35 475');
    }
    p.restore();
  }
  path(wash(535, 39, '#631a1e', '#c64b42', '#ff8e70'), 'M-42 537 Q0 540 42 537 Q28 574 0 573 Q-29 574 -42 537');
  path(wash(555, 18, '#f66a61', '#ffac8c'), 'M-25 562 Q0 548 25 562 Q1 585 -25 562');
  path('#fffaf0', 'M-36 538 Q0 539 36 538 Q30 545 0 545 Q-32 545 -36 538');
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return map;
}

export function hair(s) {
  for (const d of [-1, 1]) {
    s.oval(0xf6a577, 544 + d * 153, 482, 76, 28, 43, 38, 0.38 * d, 28);
    s.oval(0xd27450, 544 + d * 160, 482, 108, 13, 26, 8, 0.38 * d, 18);
  }
  s.hair = true;
  s.oval(ink, 544, 366, -39, 188, 216, 174, 0, 52);
  for (const d of [-1, 1]) {
    // Swept sideburns, with a second layer turning behind the ears.
    for (let i = 0; i < 5; i++) {
      const y = 278 + 46 * i,
        span = 226 - 7 * i;
      s.stroke(
        i % 2 ? ink : slate,
        [
          [544 + 82 * d, y + 22, -148, 23],
          [544 + 151 * d, y + 45, -118, 48],
          [544 + span * d, y - 31, -48, 0.2],
        ],
        0.79,
        22,
        6,
        6,
      );
    }
    for (let i = 3; i >= 0; i--) {
      const y = 239 + i * 58,
        w = [226, 244, 248, 214][i];
      s.stroke(
        i % 2 ? ink : slate,
        [
          [544 + 92 * d, y + 29, 52, 20],
          [544 + 154 * d, y + 67, 91, 42 - i * 5],
          [544 + (w - 45) * d, y + 54, 82, 33 - i * 4],
          [544 + w * d, y, 25, 0.3],
        ],
        0.83,
        28,
        6,
        9,
      );
    }
    s.stroke(
      ink,
      [
        [544 + 160 * d, 354, 77, 22],
        [544 + 155 * d, 425, 89, 15],
        [544 + 131 * d, 515, 153, 0.2],
      ],
      0.65,
      20,
      6,
      5,
    );
    for (let i = 2; i >= 0; i--) {
      const w = 36 + i * 42;
      s.stroke(
        i === 1 ? ink : slate,
        [
          [544 + 49 * d, 145, -33, 26],
          [544 + (w + 18) * d, 213, 81, 61 - i * 4],
          [544 + (w + 14) * d, 273, 159 - i * 22, 55 - i * 4],
          [544 + (w - 18) * d, 346, 216 - i * 24, 0.2],
        ],
        0.75,
        26,
        6,
        10,
      );
    }
  }
  s.stroke(
    slate,
    [
      [544, 147, 14, 35],
      [544, 220, 136, 76],
      [544, 287, 197, 60],
      [544, 354, 222, 0.1],
    ],
    0.62,
    28,
    7,
    12,
  );
  for (let i = -3; i <= 3; i++) {
    const dx = i * 43;
    s.stroke(
      i % 2 ? ink : slate,
      [
        [544, 159, -42, 12],
        [544 + dx, 285, -200 + Math.abs(dx) * 0.41, 58],
        [544 + dx, 415, -215 + Math.abs(dx) * 0.38, 51],
        [544 + dx * 1.25, 553 - Math.abs(dx) * 0.16, -148 + Math.abs(dx) * 0.25, 0.3],
      ],
      0.62,
      22,
      5,
      6,
    );
  }
  s.hair = false;
}
export function whiskers(s) {
  s.hair = true;
  for (const d of [-1, 1]) {
    s.stroke(
      ink,
      [
        [544 + 27 * d, 526, 235, 0.3],
        [544 + 73 * d, 523, 221, 12],
        [544 + 113 * d, 521, 189, 8],
        [544 + 139 * d, 506, 136, 0.1],
      ],
      0.72,
      28,
      6,
      5,
    );
  }
  for (const i of [-1, 1, 0])
    s.stroke(
      ink,
      [
        [544 + i * 16, 583, 146, 2],
        [544 + i * 9, 599, 159, 11],
        [544, 626, 152, 0.1],
      ],
      0.83,
      20,
      5,
      4,
    );
  s.hair = false;
}
export function crown(s) {
  s.oval(0xc97e14, 544, 148, 13, 155, 85, 145, 0, 44);
  for (let i = -4; i <= 4; i++) {
    const a = (i * tau) / 9;
    s.oval(gold, 544 + 104 * Math.sin(a), 137, 17 + 98 * Math.cos(a), 55, 70, 53, 0.13 * i, 28);
  }
  for (const [y, r, w] of [
    [191, 133, 9],
    [212, 141, 17],
    [235, 137, 10],
  ]) {
    s.edge(y === 212 ? gold : light, (t) => [544 + r * Math.sin(t * tau), y, 28 + (r + 27) * Math.cos(t * tau)], w, 64, 16);
  }
  s.oval(light, 544, 41, 34, 31, 31, 31, 0, 30);
  s.stroke(
    light,
    [
      [544, 91, 154, 42],
      [544, 150, 165, 31],
      [544, 193, 176, 53],
    ],
    0.53,
    26,
    5,
  );
  s.oval(light, 544, 101, 178, 48, 44, 26, 0, 32);
  s.oval(gold, 544, 95, 203, 19, 17, 15, 0, 24);
  for (const d of [-1, 1]) {
    const X = (x) => 544 + d * x;
    s.stroke(
      gold,
      [
        [X(46), 23, 32, 0.2],
        [X(115), 57, 72, 26],
        [X(140), 111, 106, 34],
        [X(115), 170, 144, 39],
        [X(79), 212, 194, 12],
      ],
      0.68,
      30,
      7,
    );
    s.stroke(
      light,
      [
        [X(47), 24, 42, 0.1],
        [X(121), 51, 89, 10],
        [X(151), 104, 156, 17],
        [X(121), 146, 193, 21],
        [X(70), 180, 209, 13],
        [X(61), 216, 213, 2],
      ],
      0.73,
      24,
      7,
    );
    s.stroke(
      light,
      [
        [X(110), 183, 183, 16],
        [X(115), 209, 193, 12],
        [X(91), 224, 211, 13],
        [X(68), 206, 216, 11],
        [X(84), 188, 218, 10],
        [X(95), 201, 220, 7],
        [X(87), 204, 224, 0.5],
      ],
      0.89,
      20,
      6,
    );
    s.oval(light, X(78), 234, 207, 15, 15, 16, 0, 22);
  }
}
