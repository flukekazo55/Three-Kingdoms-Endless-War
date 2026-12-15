import { BufferAttribute, CanvasTexture, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { Forms, tau, unit } from '../guan/forms';

export const neck = [553, 603, 16];

function texture(blink) {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 720;
  const p = canvas.getContext('2d');
  p.setTransform(2, 0, 0, 2, -700, -552);
  const fill = (color, path) => {
    p.fillStyle = color;
    p.fill(new Path2D(path));
  };
  const oval = (color, x, y, w, h, angle = 0) => {
    p.fillStyle = color;
    p.beginPath();
    p.ellipse(x, y, w, h, angle, 0, tau);
    p.fill();
  };
  function glow(x, y, w, h, c) {
    p.save();
    p.translate(x, y);
    p.scale(w, h);
    const g = p.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, c);
    g.addColorStop(1, c.slice(0, 7) + '00');
    oval(g, 0, 0, 1, 1);
    p.restore();
  }
  function wash(x, y, h, colors) {
    const g = p.createLinearGradient(x, y, x, y + h);
    colors.forEach(([t, c]) => g.addColorStop(t, c));
    return g;
  }
  p.fillStyle = '#ba5e4f';
  p.fillRect(350, 276, 400, 360);
  glow(539, 469, 189, 172, '#ffd3ae');
  glow(518, 486, 151, 155, '#ffebcc');
  glow(499, 527, 118, 92, '#fff1d5');
  glow(553, 545, 120, 93, '#ffeacb');
  glow(510, 602, 91, 24, '#ffc09790');
  for (const [x, y, w] of [
    [423, 520, 39],
    [624, 554, 62],
  ]) {
    glow(x, y, w, 34, '#ff886794');
    glow(x - 4, y - 6, w * 0.56, 21, '#ffe4bf9f');
    for (let i = -1; i <= 1; i++) oval('#ed8a765e', x + 6 * i, y - 3, 1.3, 2.1, 0.6);
  }
  glow(486, 531, 11, 13, '#f6bc9094');
  glow(482, 530, 5, 8, '#fff5dc');
  glow(484, 527, 2, 3, '#ffffff');
  p.fillStyle = wash(510, 327, 90, [
    [0, '#743022ab'],
    [1, '#af501800'],
  ]);
  p.fillRect(350, 277, 400, 143);
  glow(501, 370, 64, 77, '#bc503c68');
  fill('#67282c', 'M399 406 Q417 389 463 436 L474 458 Q422 403 399 406 M537 466 Q605 419 664 450 Q626 442 537 466');
  fill('#a54041', 'M404 403 Q428 400 459 435 Q424 405 404 403 M549 460 Q605 426 652 446 Q611 438 549 460');
  const eyes = [
    [
      439,
      476,
      22,
      'M405 442 Q441 436 466 480 Q466 518 434 511 Q409 504 405 442',
      'M395 437 Q428 426 460 459 L469 483 Q442 444 410 449 Q405 465 414 493 Q403 479 395 437',
      'M404 433 Q440 426 467 466 Q438 431 404 433',
    ],
    [
      599,
      501,
      32,
      'M553 495 Q581 455 651 480 Q648 531 609 538 Q552 547 553 495',
      'M547 498 Q557 478 575 473 L557 478 Q603 450 665 483 L658 488 Q650 515 628 530 Q645 509 643 487 Q588 462 547 498',
      'M550 486 Q582 446 647 471 Q589 451 550 486',
    ],
  ];
  for (const [cx, cy, r, shape, lash, crease] of eyes) {
    glow(cx, cy - 27, 1.8 * r, 38, '#ad524573');
    fill('#aa6252', crease);
    if (blink) {
      fill('#401418', cx < 500 ? 'M400 457 Q436 510 464 485 Q443 523 400 457' : 'M550 506 Q615 530 654 488 Q620 549 550 506');
      continue;
    }
    p.save();
    p.clip(new Path2D(shape));
    p.fillStyle = wash(cx, cy - 32, 65, [
      [0, '#7b5256'],
      [0.45, '#fffaf5'],
      [1, '#ffffff'],
    ]);
    p.fillRect(cx - 64, cy - 51, 128, 101);
    oval('#122012', cx, cy, r + 1.5, 41, 0.08);
    const iris = wash(cx, cy - 31, 69, [
      [0, '#06080c'],
      [0.52, '#122b14'],
      [0.8, '#3f761e'],
      [1, '#badd36'],
    ]);
    oval(iris, cx, cy, r - 1, 38, 0.08);
    glow(cx, cy + 32, r * 0.94, 10, '#bff541eb');
    oval('#07130f', cx - 2, cy + 1, r * 0.45, 22, 0.06);
    oval('#ffffff', cx + 0.59 * r, cy - (cx < 500 ? 1 : 9), 0.18 * r, 0.18 * r);
    oval('#f4fff7', cx - 0.77 * r, cy + 15, 4.6, 2.2, -0.31);
    p.restore();
    fill('#351010', lash);
    fill('#1d0d0c', cx < 500 ? 'M398 438 Q446 425 466 476 Q441 440 406 448 Z' : 'M553 492 Q584 447 659 482 Q618 464 579 482 Z');
  }
  const mouth = 'M473 560 Q507 561 536 569 C547 586 525 604 502 599 Q474 594 473 560';
  glow(507, 588, 49, 21, '#ea946d8c');
  p.save();
  p.clip(new Path2D(mouth));
  fill(
    wash(510, 559, 42, [
      [0, '#7b2423'],
      [0.5, '#b64443'],
      [1, '#ffada1'],
    ]),
    mouth,
  );
  oval(
    wash(508, 572, 29, [
      [0, '#f26369'],
      [1, '#ffa495'],
    ]),
    511,
    592,
    30,
    18,
    0.08,
  );
  fill('#fffdf5', 'M476 559 L538 566 Q531 572 476 559');
  p.restore();
  fill('#fff6e6', 'M476 578 Q501 617 535 587 Q507 620 476 578');
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return map;
}

export function liuFace() {
  const s = new Forms(neck);
  const geometry = s.loft(
    0xffffff,
    [
      [288, 562, 0.2, 45, 0.2],
      [329, 551, 137, 44, 135],
      [393, 551, 157, 50, 172],
      [466, 551, 157, 59, 179],
      [518, 550, 152, 65, 165],
      [551, 547, 143, 65, 155],
      [582, 542, 112, 68, 125],
      [607, 530, 69, 74, 90],
      [618, 519, 24, 90, 38],
      [619, 519, 0.1, 92, 0.1],
    ],
    ([x, y, z], a) => {
      const nose = 10 * Math.exp(-(((x - 483) / 12) ** 2 + ((y - 529) / 14) ** 2));
      const cheek = 12 * Math.exp(-(((x - 609) / 58) ** 2 + ((y - 550) / 43) ** 2));
      return [x, y, z + Math.max(0, Math.cos(a)) * (nose + cheek - 0.23 * (x - 550))];
    },
    80,
    6,
  );
  const { position, color } = geometry.attributes;
  const uv = new BufferAttribute(new Float32Array(position.count * 2), 2);
  for (let i = 0; i < position.count; i++) {
    const x = neck[0] + position.getX(i) * unit,
      y = neck[1] - position.getY(i) * unit;
    uv.setXY(i, (x - 350) / 400, position.getZ(i) < 0 ? 0.065 : 1 - (y - 276) / 360);
    const k = 1 - 0.13 * ((x - 525) / 166) ** 2;
    color.setXYZ(i, k, k, k);
  }
  geometry.setAttribute('uv', uv);
  const open = texture(false),
    closed = texture(true);
  const material = new MeshBasicMaterial({ map: open, vertexColors: true });
  material.userData.smile = closed;
  material.addEventListener('dispose', () => (material.map === open ? closed : open).dispose());
  return { geometry, material };
}
