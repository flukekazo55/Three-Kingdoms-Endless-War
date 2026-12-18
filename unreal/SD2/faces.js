import { CanvasTexture, SRGBColorSpace } from 'three';
import { facePaint } from '../Preview/court';
import { unit } from '../Preview/guan/forms';

// Eye openings follow the eyelids. Irises are clipped against the sclera,
// and both catchlights point towards the same softbox, even on mirrored eyes.
const features = {
  'zhuge-liang': {
    jaw: 0.026,
    cheek: 0.065,
    chin: 1,
    bridge: 0.7,
    eyes: [72, 457, 33, 35],
    tint: ['#103642', '#109e91', '#8affda'],
    hair: '#314125',
    opening: 'M23 466 Q37 417 121 431 Q111 501 60 493 Q31 490 23 466',
    lash: 'M21 471 Q27 425 96 425 Q119 425 133 414 L120 436 Q115 458 107 464 L110 438 Q47 427 21 471',
    brow: 'M24 427 C31 410 72 400 117 384 Q86 411 24 427',
  },
  'cao-cao': {
    jaw: 0.098,
    cheek: 0.017,
    chin: 4,
    bridge: 1.22,
    eyes: [72, 464, 30, 29],
    tint: ['#24162e', '#775094', '#d4bcff'],
    hair: '#292238',
    opening: 'M27 475 Q39 449 121 437 C110 481 89 492 62 488 Q37 485 27 475',
    lash: 'M23 477 Q38 441 98 435 L132 427 Q121 452 107 465 L111 445 Q51 450 23 477',
    brow: 'M22 447 Q40 418 85 401 L122 379 Q118 405 99 414 Q48 431 22 447',
  },
  'sun-jian': {
    jaw: 0.047,
    cheek: 0.087,
    chin: -4,
    bridge: 0.85,
    eyes: [71, 457, 36, 37],
    tint: ['#192d12', '#5da428', '#d5ff76'],
    hair: '#692d16',
    opening: 'M24 467 C30 421 89 413 116 430 Q116 489 72 495 Q33 497 24 467',
    lash: 'M21 467 C29 423 81 406 124 421 L133 416 Q121 436 113 462 L111 435 Q51 414 21 467',
    brow: 'M22 425 Q46 392 87 380 L112 387 Q82 391 22 425',
  },
  'lu-bu': {
    jaw: 0.066,
    cheek: 0.032,
    chin: 3,
    bridge: 1.15,
    eyes: [72, 464, 31, 30],
    tint: ['#3c0c21', '#de1c27', '#ffad56'],
    hair: '#642214',
    opening: 'M24 471 Q65 442 119 432 Q108 491 69 490 Q37 489 24 471',
    lash: 'M21 473 Q51 441 122 423 L134 412 Q119 454 106 464 L110 440 Q66 446 21 473',
    brow: 'M18 449 Q53 417 115 376 L100 404 Q62 430 18 449',
  },
};
function expression(id, shape) {
  const { p, canvas, glow, oval, path, wash } = facePaint();
  const [cx, cy, w, h] = shape.eyes;
  for (const d of [-1, 1]) {
    p.save();
    p.scale(d, 1);
    glow('#ec67547f', 110, 505, 59, 32);
    glow('#a13c2766', 79, 437, 69, 36);
    path(wash(427, 61, '#aa7370', '#fff8ee', '#fffefd'), shape.opening);
    p.save();
    p.clip(new Path2D(shape.opening));
    oval('#26131b', cx, cy, w + 2, h + 1);
    oval(wash(cy - h, h * 2, ...shape.tint), cx, cy, w, h);
    oval('#0d111cdc', cx, cy - 5, w * 0.51, h * 0.69);
    glow('#ffffc0a0', cx, cy + h * 0.74, w * 0.72, 8);
    oval('#fffefb', cx - d * w * 0.47, cy - h * 0.36, 6.4, 6.9);
    oval('#fffbdd', cx + d * w * 0.62, cy + h * 0.45, 2.4, 2.2);
    p.restore();
    path(wash(416, 60, '#39141c', '#160d14', '#863825'), shape.lash);
    path(wash(380, 64, shape.hair, '#30181c'), shape.brow);
    if (id === 'sun-jian') for (let i = 0; i < 3; i++) path('#ae482e', 'M92 ' + (501 + i * 12) + ' l42 ' + (-6 + i * 6) + ' l-2 4 Z');
    if (id === 'zhuge-liang') for (let i = 0; i < 3; i++) path('#ed8e6c8c', 'M' + (100 + i * 8) + ' 504 l5 -6 l-2 6 Z');
    p.restore();
  }
  glow('#fff9df', -2, 505, 5, 6);
  if (id === 'lu-bu') path('#8d3e2d', 'M-27 548 Q0 532 27 548 Q0 540 -27 548');
  else if (id === 'sun-jian') path('#923e27', 'M-35 530 Q-29 543 0 534 Q29 543 35 530 Q34 548 0 538 Q-34 548 -35 530');
  else {
    if (id === 'cao-cao') {
      p.translate(1, 8);
      p.rotate(-0.028);
    }
    path(wash(531, 36, '#7a241a', '#e6584f'), 'M-35 530 Q-1 533 36 528 C28 577 -29 580 -35 530');
    path('#fff9ed', 'M-29 532 Q0 534 29 530 Q25 541 -26 538Z');
    path('#ff9381', 'M-21 555 Q-2 542 22 553 Q4 573 -21 555');
  }
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}
const bell = (x, w) => Math.exp(-(x * x) / (w * w));
export function sculpt(model, id) {
  const face = model.parts.at(-1),
    p = face.attributes.position;
  const f = features[id];
  if (!f) {
    // Keep the four painted portraits and their native UV layouts.
    const width = { 'guan-yu': 1.052, 'zhang-fei': 1.06, 'liu-bei': 1.027, 'zhao-yun': 1.026 }[id];
    face.scale(width, 1, 1.015);
    return;
  }
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) * unit,
      y = 589 - p.getY(i) * unit,
      z = p.getZ(i) * unit;
    const eye = bell(Math.abs(x) - f.eyes[0], 43) * bell(y - f.eyes[1], 28);
    const cheek = bell(y - 506, 37),
      chin = bell(y - 585, 31),
      bridge = bell(x, 17) * bell(y - 504, 20);
    const widen = 1 + f.jaw * bell(y - 555, 33) + f.cheek * cheek;
    const relief = 125 * f.cheek * cheek * bell(Math.abs(x) - 96, 34) + 13 * (f.bridge - 1) * bridge - 5 * eye;
    p.setXYZ(i, (x * widen) / unit, (589 - y - f.chin * chin) / unit, (z + relief * Math.max(0, z / 230)) / unit);
  }
  face.computeVertexNormals();
  model.faceMaterial.map = expression(id, f);
}
