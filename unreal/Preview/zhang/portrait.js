import { BufferAttribute, CanvasTexture, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { Forms, gold, light, tau, unit } from '../guan/forms';

export const neck = [545, 618, 18];

function texture(blink) {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 720;
  const p = canvas.getContext('2d');
  p.setTransform(2, 0, 0, 1.8, -690, -495);
  function fill(c, d) {
    p.fillStyle = c;
    p.fill(new Path2D(d));
  }
  function oval(c, x, y, w, h) {
    p.fillStyle = c;
    p.beginPath();
    p.ellipse(x, y, w, h, 0, 0, tau);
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
  function ramp(a, b, ...colors) {
    const g = p.createLinearGradient(0, a, 0, b);
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
    return g;
  }
  p.fillStyle = '#d17a4b';
  p.fillRect(345, 275, 400, 400);
  glow('#ffc283', 545, 470, 180, 182);
  glow('#ffe5ae', 545, 422, 148, 174);
  glow('#fff0c6', 545, 478, 89, 91);
  glow('#ffe1a5', 545, 600, 132, 58);
  glow('#ffc896', 545, 533, 142, 61);
  for (const d of [-1, 1]) {
    p.save();
    p.translate(545, 0);
    p.scale(d, 1);
    glow('#ff945b', 104, 521, 62, 49);
    glow('#ffe5ac', 109, 509, 49, 37);
    glow('#b95421b8', 76, 451, 73, 67);
    glow('#7e291bb0', 23, 457, 24, 35);
    fill('#bf642d85', 'M8 476 Q14 438 75 418 L123 392 Q68 462 8 476');
    if (blink) {
      fill('#4d251d', 'M42 471 Q80 445 128 464 Q90 438 42 461 Z');
    } else {
      const eye = 'M43 461 Q93 442 123 416 C143 462 114 505 68 495 Q37 491 43 461';
      fill('#57261c', 'M37 458 Q90 437 139 412 L130 432 Q131 472 113 482 Q103 417 37 468');
      fill('#b76a44', 'M44 464 Q115 438 116 425 C145 462 109 509 66 496 Q37 490 44 464');
      p.save();
      p.clip(new Path2D(eye));
      p.fillStyle = ramp(424, 485, '#b2978a', '#f4eae6', '#fffefd');
      p.fillRect(28, 407, 115, 103);
      oval('#2d1914', 70, 464, 19, 19);
      oval(ramp(447, 482, '#1a1011', '#4c2b21', '#9b5236'), 70, 464, 17, 17);
      oval('#160f10', 70, 462, 10, 12);
      oval('#fff', 70 - d * 8, 457, 3.4, 3.4);
      oval('#ffc898', 70 + d * 10, 473, 2.2, 1.8);
      p.restore();
      fill('#3c2018', 'M33 464 Q103 432 130 409 L121 432 Q105 436 33 464');
    }
    fill('#b55d36', 'M114 495 q4 -7 7 1 q-5 -3 -7 -1');
    glow('#a14f2c', 22, 522, 20, 14);
    glow('#fff3bd', 22, 514, 13, 9);
    fill('#8b432b', 'M13 530 Q22 520 27 528 Q23 526 13 530');
    p.restore();
  }
  glow('#bf622d', 545, 530, 25, 13);
  glow('#ffe1a7', 545, 508, 32, 33);
  glow('#fff1c0', 539, 512, 18, 11);
  glow('#a34927', 545, 552, 103, 39);
  const grin = 'M474 543 Q545 539 617 539 C625 584 597 600 546 600 C495 600 471 584 474 543';
  fill('#ffdbac', 'M465 544 Q476 612 555 605 Q616 603 621 543 Z');
  p.save();
  p.clip(new Path2D(grin));
  fill(ramp(541, 591, '#50211a', '#922c22', '#ce493c'), grin);
  oval(ramp(562, 588, '#ff7663', '#ffada0'), 545, 581, 53, 17);
  fill(ramp(540, 558, '#a08b74', '#fdf6eb'), 'M481 536 L609 535 Q609 559 595 555 Q544 560 496 555 Q483 560 481 536');
  fill(ramp(574, 597, '#c2a899', '#fff7ef'), 'M476 579 Q484 569 497 578 Q545 597 595 578 Q607 566 618 579 L605 605 H477 Z');
  p.restore();
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return map;
}

export function zhangFace() {
  const s = new Forms(neck);
  const geometry = s.loft(
    0xffffff,
    [
      [278, 545, 0.1, 15, 0.1],
      [317, 545, 133, 21, 133],
      [385, 545, 161, 42, 151],
      [462, 545, 154, 44, 159],
      [517, 545, 152, 47, 154],
      [569, 545, 147, 51, 140],
      [609, 545, 124, 54, 119],
      [638, 545, 68, 53, 94],
      [651, 545, 0.1, 53, 0.1],
    ],
    ([x, y, z], a) => {
      const bump = (cx, cy, w, h) => Math.exp(-(((Math.abs(x - 545) - cx) / w) ** 2 + ((y - cy) / h) ** 2));
      const shape =
        30 * bump(0, 513, 27, 23) +
        14 * bump(0, 478, 15, 49) +
        11 * bump(26, 518, 11, 13) +
        15 * bump(98, 515, 47, 28) -
        9 * bump(74, 457, 53, 33);
      return [x, y, z + Math.max(0, Math.cos(a)) * shape];
    },
    96,
    7,
  );
  const { position, color } = geometry.attributes;
  const uv = new BufferAttribute(new Float32Array(position.count * 2), 2);
  for (let i = 0; i < position.count; i++) {
    const x = neck[0] + position.getX(i) * unit,
      y = neck[1] - position.getY(i) * unit;
    uv.setXY(i, (x - 345) / 400, position.getZ(i) < 0 ? 0.07 : 1 - (y - 275) / 400);
    const t = 1 - 0.12 * ((x - 545) / 158) ** 2;
    color.setXYZ(i, t, t, t);
  }
  geometry.setAttribute('uv', uv);
  const open = texture(false),
    closed = texture(true);
  const material = new MeshBasicMaterial({ map: open, vertexColors: true });
  material.userData.smile = closed;
  material.addEventListener('dispose', () => (material.map === open ? closed : open).dispose());
  return { geometry, material };
}

const base = 0x52281f,
  brown = 0x723420,
  auburn = 0x87402a;
function lock(s, c, points, depth = 0.76) {
  // Fine streaks follow each lock. Keep the ends darker than the crest.
  const sides = 48;
  const g = s.stroke(c, points, depth, sides, 5, 6);
  const { color } = g.attributes;
  for (let i = 0; i < color.count; i++) {
    const a = ((i % (sides + 1)) * tau) / sides,
      v = i / color.count;
    const glint = 0.77 + 0.21 * Math.sin(Math.PI * v) + 0.105 * Math.sin(17 * a + v * 2) + 0.077 * Math.cos(11 * a - v * 3);
    color.setXYZ(i, color.getX(i) * glint, color.getY(i) * glint, color.getZ(i) * glint * 1.34);
  }
}
export function mane(s) {
  s.hair = true;
  s.oval(base, 545, 415, -52, 218, 239, 166, 0, 40);
  s.oval(brown, 545, 287, -2, 187, 132, 141, 0, 36);
  for (const d of [-1, 1]) {
    const p = (x, y, z, r) => [545 + d * x, y, z, r];
    // Long locks swept into the knot at the back.
    for (let i = 0; i < 5; i++) {
      const w = 24 + 41 * i;
      lock(s, i % 2 ? brown : 0x622c1d, [
        p(12 + 13 * i, 157, -71, 19),
        p(w * 0.72, 268, -179 + 4 * i * i, 46),
        p(w, 409, -210 + 6 * i * i, 53),
        p(w * 0.91, 539, -173 + 5 * i * i, 49),
        p(w * 0.66, 657 - i * 15, -80, 0.2),
      ]);
    }
    // The mane widens at the cheekbones, then fans down to meet the beard.
    const tips = [
      [214, 263],
      [255, 342],
      [280, 432],
      [259, 521],
      [238, 565],
      [242, 618],
      [205, 667],
    ];
    for (const [i, [x, y]] of tips.entries()) {
      const root = 369 + i * 38,
        mid = (y + root) * 0.5;
      lock(s, i % 2 ? 0x682e1c : 0x7e3a21, [
        p(122, root, -5, 28),
        p(166, root, 24, 43),
        p(x * 0.45 + 94, mid + 18, 33, 39),
        p(x - 16, y + (i === 0 ? 52 : i < 3 ? 22 : 7), 33, 19),
        p(x, y, 22, 0.1),
      ]);
    }
    for (let i = 0; i < 4; i++) {
      const x = 22 + i * 39;
      lock(s, i % 2 ? brown : auburn, [
        p(x - 12, 329 + i * 2, 135 - i * 14, 0.1),
        p(x + 25, 288 + i * 5, 144 - 6 * i * i, 43 - i * 2),
        p(x + 44, 237 + i * 12, 131 - 6 * i * i, 32),
        p(x + 45, 189 + i * 10, 116 - 6 * i * i, 0.1),
      ]);
    }
    // Raised brows taper into a double point at each temple.
    s.hair = false;
    lock(s, brown, [p(26, 462, 205, 5), p(41, 450, 200, 14), p(88, 420, 183, 21), p(134, 384, 142, 13), p(167, 337, 81, 0.1)]);
    lock(s, 0x804026, [p(40, 455, 208, 0.3), p(88, 415, 195, 14), p(113, 385, 169, 10), p(123, 343, 138, 0.1)]);
    s.hair = true;
    lock(s, 0x662b19, [p(20, 536, 211, 0.3), p(61, 530, 202, 12), p(98, 524, 177, 13), p(142, 517, 152, 7), p(181, 509, 106, 0.1)], 0.7);
  }
  lock(s, auburn, [
    [544, 139, 76, 30],
    [545, 189, 124, 55],
    [545, 240, 141, 50],
    [545, 312, 155, 0.1],
  ]);
  lock(s, 0x813c21, [
    [553, 334, 151, 8],
    [534, 295, 186, 40],
    [509, 313, 201, 32],
    [509, 369, 213, 18],
    [528, 406, 217, 0.1],
  ]);
}
export function topknot(s) {
  s.hair = true;
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.42,
      x = Math.sin(a),
      y = Math.cos(a),
      r = i % 2 ? 173 : 188;
    lock(s, i % 2 ? 0x6a2e1c : 0x7d3a21, [
      [545, 191, -38, 23],
      [545 + x * 79, 188 - y * 76, -20, 52],
      [554 + x * (r - 47), 193 - y * (r - 48), -14, 41],
      [548 + 35 * y + x * r, 195 - y * r, -2, 0.1],
    ]);
  }
  s.hair = false;
  s.loft(
    gold,
    [
      [112, 545, 6, 1, 2],
      [120, 545, 90, 2, 117],
      [132, 545, 105, 2, 129],
      [168, 545, 105, 2, 131],
      [177, 545, 98, 2, 124],
      [181, 545, 10, 2, 4],
    ],
    ([x, y, z], a) => [x, y - 19 * Math.cos(a), z],
    56,
    3,
  );
  for (const d of [-1, 1]) {
    s.oval(light, 545 + d * 78, 143, 97, 9, 20, 10, 0, 18);
    s.stroke(light, [
      [545, 143, 137, 6],
      [545 + d * 26, 131, 129, 8],
      [545 + d * 43, 138, 122, 0.1],
    ]);
  }
  s.oval(light, 545, 127, 132, 28, 27, 14, 0, 8);
  s.oval(gold, 545, 128, 147, 15, 13, 9);
}
export function beard(s) {
  s.hair = true;
  s.oval(base, 545, 618, 39, 164, 81, 110, 0, 28);
  for (const d of [-1, 1]) {
    const p = (x, y, z, r) => [545 + d * x, y, z, r];
    for (let i = 0; i < 3; i++) {
      lock(s, i % 2 ? brown : 0x79351e, [
        p(135, 545 + i * 20, 59, 10),
        p(161 - i * 15, 580 + i * 17, 97, 33),
        p(186 - i * 25, 609 + i * 34, 102, 28),
        p(205 - i * 45, 645 + i * 35, 98, 0.1),
      ]);
    }
  }
  for (let i = -3; i <= 3; i++) {
    const w = 38 * i,
      a = Math.abs(i),
      z = 162 - i * i * 4;
    lock(s, i % 2 ? 0x79321c : auburn, [
      [545 + w, 610 - i * i * 3, z + 7, 0.1],
      [545 + w, 644 - i * i * 3, z + 6, 34],
      [545 + w * 1.11, 684 - i * i * 3, z + 7, 36],
      [545 + w * 1.06, 761 - a * 17, z - 11, 0.2],
    ]);
  }
}
