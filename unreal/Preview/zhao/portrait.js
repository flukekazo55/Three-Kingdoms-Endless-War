import { BufferAttribute, CanvasTexture, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { Forms, tau, unit } from '../guan/forms';

export const neck = [599, 638, 10];
const jade = 0x24b8a6,
  blue = 0x14769d,
  ocean = 0x123761,
  silver = 0xdad6ea;
function expression(blink) {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 720;
  const p = canvas.getContext('2d');
  p.setTransform(2, 0, 0, 2, -820, -640);
  const paint = (color, d) => {
    p.fillStyle = color;
    p.fill(new Path2D(d));
  };
  const dot = (color, x, y, w, h) => {
    p.fillStyle = color;
    p.beginPath();
    p.ellipse(x, y, w, h, 0, 0, tau);
    p.fill();
  };
  function glow(x, y, w, h, c) {
    p.save();
    p.translate(x, y);
    p.scale(w, h);
    const g = p.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, c);
    g.addColorStop(1, c.slice(0, 7) + '00');
    dot(g, 0, 0, 1, 1);
    p.restore();
  }
  p.fillStyle = '#c46648';
  p.fillRect(410, 320, 400, 360);
  glow(617, 534, 205, 153, '#ffd4af');
  glow(626, 550, 175, 128, '#ffe9ce');
  glow(638, 617, 97, 55, '#ffe0bf');
  for (const [x, y] of [
    [532, 596],
    [729, 577],
  ]) {
    glow(x, y, 53, 39, '#fa835fa6');
    glow(x - 6, y - 5, 34, 21, '#ffdcad66');
  }
  const shadow = p.createLinearGradient(612, 449, 618, 515);
  shadow.addColorStop(0, '#793316c4');
  shadow.addColorStop(1, '#c4632600');
  p.fillStyle = shadow;
  p.fillRect(410, 320, 400, 241);
  glow(628, 599, 21, 13, '#e9845c7c');
  glow(629, 590, 11, 12, '#fff4d9');
  glow(629, 590, 3, 4, '#ffffff');
  glow(636, 631, 36, 6, '#ffead2');
  paint('#a74d33', 'M600 621 C611 629 652 625 666 614 C662 625 610 633 600 621');
  paint('#4a251a', 'M476 459 Q551 469 584 513 Q538 491 476 459 M659 504 Q672 463 750 435 Q706 475 659 504');
  paint('#7c4328', 'M493 464 Q555 480 575 504 Q537 477 493 464 M666 495 Q685 466 731 445 Q687 471 666 495');
  // The near and far eye have slightly different foreshortening.
  const eyes = [
    [
      542,
      547,
      'M490 517 Q549 502 581 548 Q582 583 546 581 Q509 581 490 517',
      'M470 508 C507 510 556 491 582 547 Q545 509 495 524 Q503 559 532 580 Q506 575 484 530 Z',
      'M497 505 Q548 494 578 533 Q547 500 497 505',
    ],
    [
      708,
      528,
      'M669 535 Q692 481 755 490 Q750 564 703 563 Q667 566 669 535',
      'M668 538 Q689 475 775 477 Q762 510 748 537 L727 558 Q749 531 751 496 Q697 488 668 538',
      'M670 521 Q698 474 757 473 Q698 468 670 521',
    ],
  ];
  for (const [x, y, shape, lash, crease] of eyes) {
    glow(x, y - 21, 74, 60, '#ad452e93');
    paint('#733725ae', crease);
    if (blink) {
      paint('#281517', x < 610 ? 'M487 526 Q525 572 580 549 Q529 584 487 526' : 'M669 540 Q726 552 761 500 Q732 563 669 540');
      continue;
    }
    p.save();
    p.clip(new Path2D(shape));
    const white = p.createLinearGradient(x, y - 37, x, y + 24);
    white.addColorStop(0, '#564044');
    white.addColorStop(0.65, '#fffafa');
    white.addColorStop(1, '#fffdf6');
    p.fillStyle = white;
    p.fillRect(x - 70, y - 60, 140, 110);
    const iris = p.createLinearGradient(x, y - 32, x, y + 38);
    for (const [t, c] of [
      [0, '#07080c'],
      [0.43, '#14211c'],
      [0.76, '#3c693f'],
      [1, '#a1d27c'],
    ])
      iris.addColorStop(t, c);
    dot('#101816', x, y - 2, 30, 42);
    dot(iris, x, y - 2, 27.5, 40);
    glow(x, y + 27, 20, 13, '#a6f48794');
    dot('#0c1711', x + 1, y - 2, 14, 23);
    dot('#ffffff', x + 14, y - 13, 6, 6);
    dot('#ddfbbd8c', x - 13, y + 18, 2.2, 2.2);
    p.restore();
    paint('#180e10', lash);
  }
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

export function zhaoFace() {
  const s = new Forms(neck);
  const geometry = s.loft(
    0xffffff,
    [
      [331, 602, 1, 41, 2],
      [373, 605, 174, 42, 153],
      [440, 610, 197, 46, 176],
      [509, 617, 184, 56, 181],
      [562, 622, 172, 64, 171],
      [599, 624, 151, 73, 143],
      [636, 625, 109, 86, 104],
      [658, 627, 47, 92, 54],
      [665, 629, 0.2, 95, 0.2],
    ],
    ([x, y, z], a) => {
      const nose = 13 * Math.exp(-(((x - 628) / 13) ** 2 + ((y - 590) / 17) ** 2));
      const cheek = 14 * Math.exp(-(((Math.abs(x - 627) - 99) / 54) ** 2 + ((y - 581) / 44) ** 2));
      return [x, y, z + Math.max(0, Math.cos(a)) * (nose + cheek)];
    },
    72,
    6,
  );
  const { position, color } = geometry.attributes;
  const uv = new BufferAttribute(new Float32Array(position.count * 2), 2);
  for (let i = 0; i < position.count; i++) {
    const x = neck[0] + position.getX(i) * unit,
      y = neck[1] - position.getY(i) * unit;
    uv.setXY(i, (x - 410) / 400, position.getZ(i) < 0 ? 0.07 : 1 - (y - 320) / 360);
    const t = 1 - 0.12 * ((x - 622) / 181) ** 2;
    color.setXYZ(i, t, t, t);
  }
  geometry.setAttribute('uv', uv);
  const open = expression(false),
    blink = expression(true);
  const material = new MeshBasicMaterial({ map: open, vertexColors: true });
  material.userData.smile = blink;
  material.addEventListener('dispose', () => (material.map === open ? blink : open).dispose());
  return { geometry, material };
}

function diadem(s) {
  const base = (x) => 58 + 201 * Math.sqrt(Math.max(0, 1 - ((x - 607) / 222) ** 2));
  function band(u, v) {
    const a = (u - 0.5) * tau,
      dx = 222 * Math.sin(a),
      k = Math.max(0, Math.cos(a));
    return [
      607 + dx,
      353 - 0.121 * dx - 42 * (1 - Math.cos(a)) + v * (109 + 23 * Math.exp(-Math.abs(dx) / 41) * k + 8 * k),
      58 + 201 * Math.cos(a),
    ];
  }
  s.surface(ocean, 104, 8, band, true);
  for (const v of [0, 1]) s.edge(jade, (t) => band(t, v), 8.4, 128);
  const scroll = (d, points, c) =>
    s.stroke(
      c,
      points.map(([x, y, r]) => {
        const px = 607 + x * d;
        return [px, y - 0.12 * x * d, base(px) + (c === blue ? -4 : 13), r];
      }),
      0.65,
      14,
    );
  for (const d of [-1, 1]) {
    scroll(
      d,
      [
        [6, 439, 15],
        [57, 430, 21],
        [114, 420, 23],
        [173, 421, 9],
      ],
      blue,
    );
    scroll(
      d,
      [
        [4, 382, 4],
        [39, 386, 12],
        [74, 414, 14],
        [105, 406, 10],
        [108, 393, 7],
        [99, 394, 0.3],
      ],
      d < 0 ? jade : 0x2aaed1,
    );
    scroll(
      d,
      [
        [48, 398, 6],
        [73, 375, 9],
        [110, 374, 10],
        [144, 398, 8],
        [176, 392, 2],
      ],
      0x39ccb7,
    );
    scroll(
      d,
      [
        [51, 418, 2],
        [66, 434, 9],
        [52, 450, 11],
        [22, 464, 1],
      ],
      0x4dd2cb,
    );
    scroll(
      d,
      [
        [110, 415, 6],
        [127, 407, 9],
        [153, 421, 9],
        [174, 421, 3],
      ],
      jade,
    );
  }
  s.oval(0x303a58, 607, 407, 275, 37, 40, 15, 0, 8);
  s.ring(silver, 607, 406, 285, 31, 32, 5);
  s.oval(0x0d9055, 607, 406, 289, 26, 27, 21, 0, 30);
  s.oval(0xcdffdd, 599, 395, 307, 5, 5, 3);
}
const copper = 0x904327,
  auburn = 0x713120,
  umber = 0x57251d;
function lock(s, c, points) {
  // Fine warm fibres run along each tapered lock, independent of the viewer.
  const g = s.stroke(c, points, 0.7, 76, 6, 6);
  const { color } = g.attributes;
  for (let i = 0; i < color.count; i++) {
    const a = ((i % 77) / 76) * tau,
      v = Math.floor(i / 77) / (color.count / 77 - 1);
    const gloss = Math.exp(-(((v - 0.46 + 0.06 * Math.sin(a * 2)) / 0.129) ** 2)) * 0.58;
    const t = 0.79 + 0.081 * Math.cos(a * 32 + v * 2) + 0.054 * Math.sin(a * 17 - v * 5) + gloss;
    color.setXYZ(i, color.getX(i) * t, color.getY(i) * t * (1 + gloss * 0.67), color.getZ(i) * t * (1 + gloss * 0.63));
  }
}

export function crown(s) {
  s.hair = true;
  s.oval(umber, 593, 335, -32, 234, 222, 215, 0, 48);
  s.oval(auburn, 582, 274, -25, 217, 172, 193, 0, 36);
  for (const d of [-1, 1])
    lock(s, auburn, [
      [584, 174, 95, 52],
      [580 + d * 110, 159, 28, 83],
      [598 + d * 161, 234, -73, 65],
      [581 + d * 216, 271, -128, 1],
    ]);
  s.oval(umber, 596, 486, -72, 190, 160, 137, 0, 32);
  s.hair = false;
  for (const d of [-1, 1]) {
    s.oval(0xf5a278, 614 + 183 * d, 527, 36, 31, 52, 30, d * 0.36);
    s.oval(0xc4694e, 614 + 190 * d, 528, 55, 17, 29, 18, d * 0.36);
    s.oval(silver, 610 + d * 171, 580, 46, 13, 18, 13);
    s.stroke(
      silver,
      [
        [610 + d * 171, 577, 53, 0.2],
        [610 + d * 171, 612, 56, 20],
        [610 + d * 171, 643, 60, 0.1],
      ],
      0.88,
      7,
      3,
    );
  }
  // Layered locks behind the head wrap around the nape.
  s.hair = true;
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.33,
      sn = Math.sin(a),
      cs = Math.cos(a),
      f = i % 2 === 0 ? 1 : -1;
    lock(s, i % 2 ? auburn : 0x974329, [
      [582 + sn * 61, 104 - 7 * f, -28 - 84 * cs, 32],
      [590 + sn * 175, 223 - 18 * f, -44 - 176 * cs, 86],
      [599 + sn * 218, 361, -44 - 196 * cs, 77],
      [602 + sn * 208, 502, -49 - 145 * cs, 66],
      [580 + sn * 236, 613 + f * 22, -27 - 108 * cs, 0.3],
    ]);
  }
  lock(s, auburn, [
    [633, 294, -44, 58],
    [536, 248, -64, 103],
    [413, 218, 33, 78],
    [336, 127, 32, 0.2],
  ]);
  lock(s, auburn, [
    [656, 306, -26, 64],
    [739, 254, -22, 90],
    [866, 242, -12, 66],
    [945, 173, 1, 0.2],
  ]);
  lock(s, 0x74311f, [
    [602, 300, 58, 41],
    [707, 251, 70, 82],
    [812, 250, 77, 51],
    [886, 192, 71, 0.1],
  ]);
  lock(s, 0x74311f, [
    [529, 341, -65, 41],
    [445, 429, -86, 82],
    [429, 543, -72, 53],
    [402, 632, -69, 0.2],
  ]);
  lock(s, 0x793621, [
    [502, 314, -31, 41],
    [406, 410, -30, 89],
    [397, 548, -8, 46],
    [335, 590, -7, 0.1],
  ]);
  lock(s, 0x773320, [
    [696, 303, 0, 61],
    [788, 407, -12, 62],
    [809, 518, -20, 51],
    [872, 571, -19, 0.1],
  ]);
  lock(s, 0x9d4524, [
    [448, 415, 11, 24],
    [453, 536, 17, 57],
    [485, 625, 38, 30],
    [477, 704, 54, 0.1],
  ]);
  lock(s, auburn, [
    [661, 315, 40, 41],
    [774, 332, 43, 81],
    [854, 380, 40, 48],
    [936, 418, 50, 0.1],
  ]);
  lock(s, copper, [
    [532, 285, 38, 21],
    [449, 334, 46, 89],
    [378, 463, 101, 59],
    [267, 566, 208, 0.1],
  ]);
  lock(s, copper, [
    [672, 270, 55, 40],
    [784, 325, 76, 75],
    [826, 455, 91, 52],
    [909, 506, 102, 0.1],
  ]);
  s.hair = false;
  diadem(s);
  s.hair = true;
  lock(s, 0x974227, [
    [589, 343, 101, 45],
    [576, 220, 122, 79],
    [624, 145, 79, 68],
    [600, 96, 8, 2],
  ]);
  lock(s, 0x914328, [
    [610, 302, 128, 45],
    [670, 221, 155, 75],
    [722, 125, 131, 50],
    [671, 6, 83, 0.2],
  ]);
  lock(s, copper, [
    [606, 309, 120, 39],
    [575, 184, 160, 93],
    [484, 110, 113, 59],
    [444, 4, 69, 0.2],
  ]);
  lock(s, 0x8e3f24, [
    [608, 303, 171, 23],
    [519, 252, 176, 58],
    [413, 277, 196, 54],
    [330, 370, 207, 40],
    [243, 372, 223, 0.1],
  ]);
  lock(s, 0x944126, [
    [554, 294, 149, 17],
    [456, 305, 191, 54],
    [411, 429, 202, 55],
    [451, 540, 202, 43],
    [530, 608, 187, 0.1],
  ]);
  lock(s, 0x884022, [
    [628, 332, 160, 41],
    [721, 287, 186, 53],
    [789, 350, 156, 45],
    [805, 465, 153, 31],
    [849, 543, 148, 0.2],
  ]);
  lock(s, 0x73301c, [
    [749, 343, 93, 31],
    [794, 425, 106, 53],
    [783, 523, 108, 33],
    [734, 584, 136, 0.2],
  ]);
}
export function bangs(s) {
  s.hair = true;
  lock(s, 0xa94b25, [
    [610, 344, 192, 18],
    [552, 290, 237, 42],
    [494, 310, 263, 41],
    [466, 391, 273, 30],
    [506, 482, 256, 0.1],
  ]);
  lock(s, 0x974429, [
    [617, 341, 189, 21],
    [667, 287, 228, 47],
    [727, 312, 259, 40],
    [752, 398, 267, 27],
    [717, 477, 246, 0.2],
  ]);
}
