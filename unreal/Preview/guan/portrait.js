import * as T from 'three';
import { Forms, unit, skin, ink, leaf, gold, light, bronze, red, tau } from './forms';

export const neck = [509, 599, 24];
function paint(smile) {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 720;
  const p = canvas.getContext('2d');
  p.setTransform(2, 0, 0, 2, -612, -592);
  const path = (c, d) => {
    p.fillStyle = c;
    p.fill(new Path2D(d));
  };
  function glow(x, y, w, h, c) {
    p.save();
    p.translate(x, y);
    p.scale(w, h);
    const g = p.createRadialGradient(0, 0, 0.02, 0, 0, 1);
    g.addColorStop(0, c);
    g.addColorStop(1, c.slice(0, 7) + '00');
    p.fillStyle = g;
    p.fillRect(-1, -1, 2, 2);
    p.restore();
  }
  p.fillStyle = '#ce7254';
  p.fillRect(306, 296, 400, 360);
  glow(508, 491, 183, 154, '#ffd6af');
  glow(502, 494, 151, 123, '#ffe1bf');
  const shade = p.createLinearGradient(0, 391, 0, 452);
  shade.addColorStop(0, '#662419e6');
  shade.addColorStop(1, '#ae422300');
  p.fillStyle = shade;
  p.fillRect(306, 296, 400, 156);
  for (const d of [-1, 1]) {
    glow(509 + d * 113, 526, 66, 48, '#ff865ebd');
    glow(509 + d * 100, 538, 51, 36, '#ffdfc199');
    glow(509 + d * 75, 480, 70, 38, '#ce5c328a');
  }
  glow(506, 539, 22, 15, '#ab4b2a77');
  glow(506, 528, 15, 14, '#ffdec0');
  glow(506, 528, 5, 6, '#fff8e7');
  glow(514, 576, 29, 6, '#e99670');
  path('#c76e49', smile ? 'M487 571 Q510 584 536 569 Q514 590 487 571' : 'M490 580 Q512 564 541 578 Q516 569 490 580');
  const black = '#281c1e';
  p.shadowColor = '#7b301c88';
  p.shadowBlur = 12;
  p.shadowOffsetY = 5;
  path(black, 'M376 433 Q407 420 456 451 Q472 461 483 478 C446 464 409 444 376 433');
  path(black, 'M524 474 Q541 430 599 414 Q614 410 624 414 Q578 439 524 474');
  path(black, 'M383 479 C406 495 449 473 475 504 Q443 495 395 503 L401 499 Q392 495 383 479');
  path(black, 'M540 499 C558 463 607 482 631 461 L615 484 L620 487 Q567 485 540 499');
  p.shadowColor = 'transparent';
  path('#573b32', 'M390 431 Q432 430 472 466 Q429 434 390 431 M534 459 Q577 411 614 414 Q573 419 534 459');
  path('#75422fa3', 'M405 483 Q457 474 470 497 Q450 477 405 483 M550 484 Q568 469 603 470 Q569 466 550 484');
  path('#fce1c6', 'M412 504 Q444 496 463 503 Q442 502 412 504 M554 496 Q579 485 608 489 Q578 489 554 496');
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
export function guanFace() {
  const s = new Forms(neck);
  const geometry = s.loft(
    0xffffff,
    [
      [307, 510, 1, 32, 1],
      [356, 509, 120, 32, 106],
      [410, 509, 148, 37, 133],
      [470, 510, 141, 42, 141],
      [515, 509, 137, 49, 134],
      [550, 510, 126, 57, 119],
      [582, 511, 103, 62, 94],
      [607, 511, 54, 61, 62],
      [615, 513, 0.2, 62, 0.2],
    ],
    ([x, y, z], a) => {
      const nose = 12 * Math.exp(-(((x - 506) / 14) ** 2 + ((y - 532) / 16) ** 2));
      const cheeks = 11 * Math.exp(-(((Math.abs(x - 509) - 94) / 46) ** 2 + ((y - 539) / 38) ** 2));
      return [x, y, z + Math.max(0, Math.cos(a)) * (nose + cheeks)];
    },
    64,
    6,
  );
  const { position, color } = geometry.attributes;
  const uv = new T.BufferAttribute(new Float32Array(position.count * 2), 2);
  for (let i = 0; i < position.count; i++) {
    const x = neck[0] + position.getX(i) * unit,
      y = neck[1] - position.getY(i) * unit;
    const back = position.getZ(i) < 0;
    uv.setXY(i, (x - 306) / 400, back ? 0.1 : 1 - (y - 296) / 360);
    const tint = 1 - 0.16 * ((x - 509) / 143) ** 2;
    color.setXYZ(i, tint, tint, tint);
  }
  geometry.setAttribute('uv', uv);
  const open = paint(false),
    smile = paint(true);
  const material = new T.MeshBasicMaterial({ map: open, vertexColors: true });
  material.userData.smile = smile;
  material.addEventListener('dispose', () => (material.map === open ? smile : open).dispose());
  return { geometry, material };
}

function coronet(s) {
  // Raised rolled borders follow the same curve as the fitted band.
  const band = (u, v) => {
    const a = (u - 0.5) * tau;
    return [507 + 197 * Math.sin(a), 367 + 54 * v - 13 * Math.sin(a) + 9 * Math.sin(3 * a) - 11 * Math.cos(a), -9 + 188 * Math.cos(a)];
  };
  s.surface(gold, 76, 6, band, true);
  for (const v of [0, 1])
    s.surface(v ? gold : light, 88, 12, (u, w) => {
      const [x, y, z] = band(u, v),
        a = (u - 0.5) * tau;
      return [x + 7 * Math.sin(a) * Math.sin(tau * w), y - 7 * Math.cos(tau * w), z + 7 * Math.cos(a) * Math.sin(tau * w)];
    });
  s.loft(
    gold,
    [
      [246, 484, 0.2, 173, 0.2],
      [282, 489, 48, 171, 20],
      [312, 491, 84, 162, 29],
      [352, 494, 129, 140, 51],
      [392, 494, 144, 141, 48],
      [411, 494, 8, 156, 5],
    ],
    null,
    46,
  );
  s.stroke(light, [
    [484, 246, 173, 0.1],
    [486, 291, 192, 3],
    [488, 316, 195, 0.1],
  ]);
  s.stroke(
    light,
    [
      [493, 397, 191, 10],
      [492, 345, 201, 31],
      [489, 314, 192, 20],
      [487, 306, 192, 0.1],
    ],
    0.52,
    18,
  );
  for (const d of [-1, 1]) {
    const point = (x, y, z, r) => [493 + d * x, y - d * x * 0.058, z, r];
    const vine = (pts, c = gold) =>
      s.stroke(
        c,
        pts.map((a) => point(...a)),
        0.74,
        16,
        5,
      );
    vine([
      [5, 299, 190, 6],
      [30, 282, 195, 10],
      [44, 299, 199, 9],
      [31, 310, 201, 9],
      [23, 302, 202, 7],
      [29, 297, 204, 3],
    ]);
    vine(
      [
        [62, 266, 178, 0.1],
        [69, 293, 191, 13],
        [56, 318, 200, 17],
        [31, 343, 209, 18],
        [36, 365, 216, 14],
        [51, 364, 217, 12],
        [49, 354, 218, 9],
        [43, 356, 219, 2],
      ],
      light,
    );
    vine([
      [42, 384, 190, 6],
      [72, 352, 189, 15],
      [116, 331, 165, 14],
      [135, 311, 143, 0.1],
    ]);
    vine(
      [
        [46, 390, 181, 4],
        [90, 384, 178, 12],
        [119, 365, 162, 9],
        [130, 350, 149, 0.1],
      ],
      light,
    );
    vine([
      [69, 341, 187, 4],
      [85, 315, 176, 11],
      [78, 280, 163, 0.1],
    ]);
    for (const [x, y, r] of [
      [43, 399, 12],
      [76, 384, 13],
    ])
      s.oval(light, ...point(x, y, 203 - x * 0.21, r), r, r);
    const x = 505 + d * 162,
      y = 388 - 13 * d;
    s.oval(bronze, x, y, 99, 35, 38, 23);
    s.oval(gold, x, y, 108, 31, 35, 25);
    s.oval(bronze, x, y, 129, 16, 21, 9);
    s.oval(light, x, y, 135, 10, 15, 7);
  }
  s.oval(bronze, 493, 396, 200, 32, 32, 17);
  s.ring(light, 493, 393, 214, 25, 25, 4);
  s.oval(gold, 493, 392, 215, 23, 24, 17, 0, 26);
}

export function head(s) {
  s.hair = true;
  s.oval(ink, 509, 441, -19, 176, 158, 139, 0, 36);
  for (const d of [-1, 1]) {
    s.hair = false;
    const x = 518 + 149 * d,
      y = 515 - 9 * d;
    s.oval(skin, x, y, 64, 31, 44, 31, d * 0.32, 26);
    s.oval(0xce6848, x + d * 4, y, 87, 18, 29, 11, d * 0.29);
    s.oval(0xe88968, x - d * 3, y + 9, 94, 7, 14, 5, d * 0.29);
    s.hair = true;
    for (let i = 0; i < 4; i++) {
      s.stroke(
        ink,
        [
          [508 + d * 139, 397, 72, 15],
          [509 + d * (151 + i * 3), 434 + i * 3, 66, 14],
          [509 + d * 134, 467 + i * 9, 88, 8],
          [509 + d * 127, 527, 92, 0.2],
        ],
        0.8,
        16,
      );
    }
    s.stroke(
      ink,
      [
        [508 + 140 * d, 451, 61, 13],
        [509 + 140 * d, 522, 77, 13],
        [509 + 136 * d, 590, 102, 20],
        [509 + 168 * d, 635, 103, 0.2],
      ],
      0.9,
      18,
      4,
      5,
    );
  }
  // Three gathered layers of olive silk over a tied bun.
  s.hair = false;
  s.oval(leaf, 509, 208, -48, 135, 107, 129, 0, 40);
  const folds = [
    [184, 498, 1, -23, 1],
    [199, 510, 91, -19, 101],
    [226, 509, 132, -14, 133],
    [265, 504, 164, -13, 159],
    [320, 504, 184, -12, 171],
    [369, 503, 190, -9, 178],
    [386, 503, 173, -11, 165],
    [394, 510, 3, -5, 4],
  ];
  s.loft(leaf, folds, ([x, y, z], a, v) => [x, y + 9 * Math.sin(3 * a + 3 * v) + 14 * Math.sin(a), z + 4 * Math.sin(4 * a + 6 * v)], 64, 5);
  s.stroke(
    leaf,
    [
      [357, 261, 33, 0.1],
      [396, 219, 80, 13],
      [494, 198, 115, 14],
      [592, 207, 84, 17],
      [670, 281, 34, 0.1],
    ],
    1,
    18,
  );
  s.stroke(
    leaf,
    [
      [315, 379, 2, 5],
      [340, 323, 93, 19],
      [405, 287, 138, 23],
      [493, 268, 144, 20],
      [596, 296, 133, 23],
      [672, 338, 74, 20],
      [695, 377, 11, 4],
    ],
    1,
    22,
    6,
  );
  coronet(s);
}
export function plume(s) {
  s.loft(
    red,
    [
      [68, 511, 2, 45, 2],
      [91, 509, 17, 48, 15],
      [132, 505, 41, 55, 34],
      [164, 505, 47, 55, 40],
      [190, 504, 31, 51, 32],
      [199, 505, 1, 47, 2],
    ],
    ([x, y, z], a) => [x, y, z + 5 * Math.cos(3 * a + (y - 94) * 0.021)],
    34,
  );
  s.stroke(
    0xe63120,
    [
      [511, 70, 48, 0.1],
      [505, 118, 87, 20],
      [499, 159, 91, 24],
      [495, 193, 79, 2],
    ],
    0.68,
    20,
    5,
  );
}
export function beard(s) {
  s.hair = true;
  const locks = [
    [
      [407, 559, 100, 20],
      [392, 612, 138, 33],
      [352, 659, 155, 45],
      [328, 711, 176, 30],
      [341, 775, 164, 1],
    ],
    [
      [601, 556, 107, 20],
      [615, 633, 132, 51],
      [583, 726, 150, 47],
      [501, 790, 145, 1],
    ],
    [
      [485, 588, 97, 12],
      [459, 632, 153, 68],
      [422, 713, 160, 96],
      [420, 789, 161, 48],
      [383, 852, 155, 1],
    ],
    [
      [456, 586, 137, 4],
      [421, 647, 175, 34],
      [359, 693, 187, 44],
      [351, 761, 197, 35],
      [372, 823, 195, 18],
      [353, 855, 183, 0.4],
    ],
    [
      [562, 586, 124, 12],
      [550, 658, 172, 66],
      [479, 724, 197, 64],
      [421, 778, 212, 38],
      [400, 842, 210, 0.1],
    ],
    [
      [519, 585, 143, 2],
      [516, 603, 167, 30],
      [492, 643, 191, 48],
      [400, 697, 212, 54],
      [379, 766, 212, 42],
      [383, 825, 207, 24],
      [368, 850, 202, 12],
      [345, 855, 193, 7],
      [330, 839, 187, 0.1],
    ],
  ];
  for (const [i, line] of locks.entries()) s.stroke(i % 2 ? 0x39292a : ink, line, 0.89, 34, 6, 10);
  s.stroke(
    ink,
    [
      [493, 551, 181, 0.1],
      [455, 567, 184, 14],
      [429, 604, 193, 17],
      [395, 632, 197, 0.3],
    ],
    0.8,
    28,
    6,
    7,
  );
  s.stroke(
    ink,
    [
      [530, 548, 181, 0.1],
      [571, 563, 182, 17],
      [596, 600, 178, 21],
      [617, 647, 168, 0.3],
    ],
    0.8,
    28,
    6,
    7,
  );
}
