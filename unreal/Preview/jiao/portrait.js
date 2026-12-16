import { BufferAttribute, CanvasTexture, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { Forms, tau, unit, gold, light, bronze } from '../guan/forms';

export const neck = [531, 589, 12];
const walnut = 0x583424,
  chestnut = 0x79462c,
  umber = 0x3a211d;

function expression(blink) {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 720;
  const p = canvas.getContext('2d');
  p.setTransform(2, 0, 0, 2, 400, -456);
  function path(c, d) {
    p.fillStyle = c;
    p.fill(new Path2D(d));
  }
  function oval(c, x, y, w, h) {
    p.beginPath();
    p.ellipse(x, y, w, h, 0, 0, tau);
    p.fillStyle = c;
    p.fill();
  }
  function glow(c, x, y, w, h) {
    p.save();
    p.translate(x, y);
    p.scale(w, h);
    const g = p.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, c);
    g.addColorStop(1, c.slice(0, 7) + '00');
    oval(g, 0, 0, 1, 1);
    p.restore();
  }
  function wash(y, h, ...colors) {
    const g = p.createLinearGradient(0, y, 0, y + h);
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
    return g;
  }
  p.fillStyle = wash(228, 360, '#90462e', '#ffbc89', '#cf7557');
  p.fillRect(-200, 228, 400, 360);
  glow('#ffe1bc', -4, 411, 172, 173);
  glow('#ffdfb8', -27, 436, 132, 132);
  glow('#ffca99', 28, 497, 100, 90);
  glow('#ffe8c8', -18, 369, 107, 82);
  for (const d of [-1, 1]) {
    p.save();
    p.scale(d, 1);
    glow('#eb69488f', 116, 463, 54, 46);
    glow('#a53a266a', 86, 394, 67, 28);
    path('#b76a4b', 'M39 414Q66 369 124 394Q72 375 39 414');
    path('#cb6f4d', 'M12 394Q21 388 20 376Q24 389 12 394');
    if (blink) path('#471a17', 'M40 419Q70 442 124 407Q91 443 40 419');
    else {
      p.save();
      p.clip(new Path2D('M40 419Q52 392 119 400Q117 426 70 426Q45 426 40 419'));
      p.fillStyle = wash(398, 28, '#592c2a', '#f9e9de', '#fff7f6');
      p.fillRect(36, 392, 93, 44);
      oval('#240f0d', 81, 406, 20, 20);
      oval(wash(402, 21, '#210d0d', '#623425', '#c4794f'), 81, 407, 18, 17);
      oval('#1d0c0b', 80, 405, 9, 9);
      oval('#fffdf0', 81 - d * 10, 406, 3, 3);
      p.restore();
      path('#341314', 'M39 420Q46 389 124 397L118 405Q69 397 39 420');
    }
    p.restore();
  }
  glow('#e98559', 0, 478, 25, 11);
  glow('#fff1ce', -5, 465, 5, 15);
  for (const d of [-1, 1]) glow('#a5472c', d * 11, 480, 6, 3);
  path(wash(503, 41, '#47111c', '#a12633', '#ff8b76'), 'M-54 508Q-3 514 55 501C53 543 -36 563 -54 508');
  path('#ff8c82', 'M-37 532Q-15 517 31 528Q2 550 -37 532');
  path('#fff9f1', 'M-50 508Q4 512 53 501L48 509L43 508Q35 518 -37 519L-39 516Q-48 517 -50 508');
  path('#fff0d6', 'M-38 535Q-2 554 38 528Q0 561 -38 535');
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return map;
}

export function jiaoFace() {
  const s = new Forms(neck);
  const geometry = s.loft(
    0xffffff,
    [
      [202, 531, 1, 28, 1],
      [250, 531, 137, 32, 149],
      [335, 531, 179, 51, 177],
      [414, 531, 166, 61, 170],
      [474, 531, 154, 69, 153],
      [519, 531, 133, 68, 134],
      [550, 531, 91, 78, 110],
      [570, 531, 34, 82, 69],
      [573, 531, 1, 81, 1],
    ],
    ([x, y, z], a) => {
      const nose = 21 * Math.exp(-(((x - 531) / 18) ** 2 + ((y - 469) / 23) ** 2));
      const cheek = 11 * Math.exp(-(((Math.abs(x - 531) - 107) / 41) ** 2 + ((y - 465) / 36) ** 2));
      return [x, y, z + Math.max(0, Math.cos(a)) * (nose + cheek)];
    },
    80,
    6,
  );
  const { position, color } = geometry.attributes;
  const uv = new BufferAttribute(new Float32Array(position.count * 2), 2);
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i) * unit,
      y = neck[1] - position.getY(i) * unit;
    uv.setXY(i, 0.5 + x / 400, position.getZ(i) < 0 ? 0.04 : 1 - (y - 228) / 360);
    const k = 1 - 0.17 * (x / 179) ** 2;
    color.setXYZ(i, k, k, k);
  }
  geometry.setAttribute('uv', uv);
  const open = expression(false),
    closed = expression(true);
  const material = new MeshBasicMaterial({ map: open, vertexColors: true });
  material.userData.smile = closed;
  material.addEventListener('dispose', () => (material.map === open ? closed : open).dispose());
  return { geometry, material };
}

export function hair(s) {
  for (const d of [-1, 1]) {
    s.oval(0xffb587, 531 + 165 * d, 451, 48, 38, 45, 30, 0.3 * d);
    s.oval(0xcf7150, 531 + 177 * d, 453, 73, 21, 29, 13, 0.3 * d);
  }
  s.hair = true;
  s.oval(umber, 531, 340, -51, 214, 222, 198, 0, 40);
  for (const d of [-1, 1]) {
    // Swept temples and long tiered locks behind each ear.
    for (let i = 0; i < 6; i++) {
      const y = 304 + i * 50,
        end = [278, 347, 368, 348, 300, 226][i];
      s.stroke(
        [walnut, umber, walnut, 0x653921, 0x4d291c, walnut][i],
        [
          [531 + 79 * d, y - 113, -115, 12],
          [531 + 154 * d, y - 64, -124, 78],
          [531 + (end - 103) * d, y - 1, -101, 66],
          [531 + (end - 51) * d, y + 29, -72, 33],
          [531 + d * end, y + 12, -48, 0.1],
        ],
        0.87,
        28,
        5,
        6,
      );
    }
    for (let i = 0; i < 3; i++) {
      const y = 307 + 69 * i;
      s.stroke(
        i === 0 ? chestnut : walnut,
        [
          [531 + 141 * d, y - 89, 26, 26],
          [531 + 175 * d, y - 12, 67, 40],
          [531 + 202 * d, y + 42, 73, 35],
          [531 + (261 - i * 14) * d, y + 54 + i * 5, 71, 0.2],
        ],
        0.76,
        28,
        5,
        7,
      );
    }
    s.stroke(
      walnut,
      [
        [531 + 150 * d, 283, 101, 37],
        [531 + 157 * d, 372, 107, 24],
        [531 + 147 * d, 481, 114, 21],
        [531 + 138 * d, 533, 101, 2],
      ],
      0.92,
      22,
      5,
      6,
    );
    s.stroke(
      walnut,
      [
        [531 + 27 * d, 385, 232, 1],
        [531 + 56 * d, 374, 225, 13],
        [531 + 112 * d, 360, 194, 16],
        [531 + 146 * d, 366, 160, 9],
        [531 + 163 * d, 382, 129, 0.3],
      ],
      0.66,
      24,
      5,
      5,
    );
    s.stroke(
      0x5f361f,
      [
        [531 + 31 * d, 492, 226, 0.5],
        [531 + 75 * d, 491, 221, 14],
        [531 + 119 * d, 490, 211, 16],
        [531 + 166 * d, 476, 177, 0.1],
      ],
      0.88,
      24,
      5,
      7,
    );
  }
  for (let i = -4; i <= 4; i++) {
    const x = 531 + i * 40;
    s.stroke(
      i % 2 ? walnut : 0x44261c,
      [
        [x, 221, -159 + 5 * i * i, 23],
        [x, 366, -243 + 6 * i * i, 49],
        [x + i * 8, 523, -188 + 5 * i * i, 40],
        [x + i * 16, 612 - 3 * i * i, -146, 1],
      ],
      0.88,
      20,
      4,
      5,
    );
  }
}
export function beard(s) {
  s.hair = true;
  s.oval(umber, 531, 569, 99, 163, 67, 104);
  for (let i = -5; i <= 5; i++) {
    const v = Math.abs(i),
      x = 531 + i * 29;
    const y = 552 - 2 * v * v,
      z = 190 - 3 * v * v;
    s.stroke(
      v % 2 ? walnut : chestnut,
      [
        [x, y + 2, z - 14, 9],
        [x + i * 1.8, y + 28, z + 7, 40],
        [x + i * 3.2, y + 63, z + 16, 37],
        [x + i * 4.4, y + 125 - 7 * v, z + 23, 0.1],
      ],
      0.97,
      24,
      5,
      v < 3 ? 7 : 5,
    );
  }
}
export function crown(s) {
  // Curved gilt circlet, purple silk inlay and three raised lotus finials.
  s.loft(
    0x572046,
    [
      [84, 531, 0.5, -15, 0.5],
      [101, 531, 53, -12, 54],
      [161, 531, 131, -10, 123],
      [206, 531, 198, 0, 170],
      [289, 531, 210, 0, 184],
    ],
    undefined,
    48,
    4,
  );
  const circlet = (u, v) => {
    const a = (u - 0.5) * tau;
    return [531 + 221 * Math.sin(a), 220 + 60 * v + 38 * (1 - Math.cos(a)), 13 + 220 * Math.cos(a)];
  };
  s.surface(gold, 72, 8, circlet, true);
  for (const v of [0, 0.5, 1]) s.edge(v === 0.5 ? bronze : light, (t) => circlet(t, v), v === 0.5 ? 5 : 9, 72);
  s.stroke(light, [
    [327, 270, 43, 10],
    [351, 184, 91, 14],
    [447, 169, 138, 11],
    [531, 98, 150, 12],
    [615, 169, 138, 11],
    [711, 184, 91, 14],
    [735, 270, 43, 10],
  ]);
  for (const d of [-1, 0, 1]) {
    const x = 531 + 171 * d,
      y = d ? 194 : 112,
      z = d ? 100 : 157;
    s.stroke(
      gold,
      [
        [x + 58 * d, y - 107, z, 1],
        [x + 19 * d, y - 56, z + 8, 53],
        [x, y - 11, z + 9, 72],
        [x - 6 * d, y + 30, z + 13, 55],
        [x - 9 * d, y + 61, z + 24, 3],
      ],
      0.54,
      26,
      5,
    );
    s.stroke(
      d ? 0xea9220 : 0x68204c,
      [
        [x + 36 * d, y - 64, z + 45, 1],
        [x + 12 * d, y - 21, z + 45, 35],
        [x, y + 8, z + 48, 31],
        [x - 4 * d, y + 26, z + 50, 1],
      ],
      0.45,
      20,
    );
    if (d) {
      s.stroke(light, [
        [x + d * 22, y - 35, z + 54, 0.1],
        [x, y - 13, z + 60, 12],
        [x - 6 * d, y + 13, z + 64, 17],
        [x + d * 9, y + 17, z + 62, 9],
        [x + d * 6, y + 6, z + 65, 1],
      ]);
      s.stroke(gold, [
        [x + 25 * d, 284, 96, 18],
        [x + 60 * d, 276, 112, 33],
        [x + 107 * d, 265, 114, 0.1],
      ]);
      s.oval(light, x + 43 * d, 276, 139, 16, 15, 13);
    }
  }
  s.oval(bronze, 531, 232, 213, 108, 76, 42, 0, 36);
  s.oval(gold, 531, 229, 213, 101, 70, 41, 0, 36);
  s.ring(light, 531, 229, 230, 98, 65, 8);
  s.oval(light, 531, 220, 258, 52, 35, 24, 0, 28);
  s.oval(gold, 531, 180, 258, 18, 16, 14);
  s.stroke(
    gold,
    [
      [442, 219, 235, 5],
      [469, 249, 261, 22],
      [531, 261, 266, 27],
      [593, 249, 261, 22],
      [620, 219, 235, 5],
    ],
    0.74,
    20,
  );
  s.stroke(light, [
    [446, 218, 243, 1],
    [481, 234, 274, 6],
    [531, 237, 284, 7],
    [581, 234, 274, 6],
    [616, 218, 243, 1],
  ]);
}
