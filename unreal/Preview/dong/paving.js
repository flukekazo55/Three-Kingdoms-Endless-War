import { extent, groundSize, landmarks, pads } from '../../luoyang.mjs';

// Bake one deterministic stone courtyard for the native, WebGL and sprite renderers.
export function courtyard() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = groundSize;
  const p = canvas.getContext('2d');
  const tile = (x, y, w, h, c) => {
    p.fillStyle = c;
    p.fillRect(x, y, w, h);
  };
  const path = (d, c, width) => {
    p.strokeStyle = c;
    p.lineWidth = width;
    p.stroke(new Path2D(d));
  };
  let seed = 191;
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  tile(0, 0, groundSize, groundSize, '#252033');
  p.translate(groundSize / 2, groundSize / 2);
  for (let y = -1600; y < 1600; y += 40) {
    for (let x = -1600 - (y % 80 ? 40 : 0); x < 1600; x += 80) {
      const v = Math.floor(rand() * 16) + 76;
      tile(x, y, 79, 39, 'rgb(' + v + ',' + (v - 1) + ',' + (v + 16) + ')');
      tile(x, y, 78, 1, '#e2d7d244');
      tile(x, y, 1, 39, '#fff4de20');
      tile(x + 2, y + 37, 77, 2, '#24193359');
      if (rand() < 0.14) {
        p.save();
        p.translate(x + Math.floor(rand() * 45), y);
        path('M0 0 L12 15 L9 20 L26 39 M12 15 L23 12', '#30293c73', 1.4);
        p.restore();
      }
    }
  }
  function inlay(r, width, c) {
    p.beginPath();
    p.arc(0, 0, r, 0, 2 * Math.PI);
    if (width) {
      p.lineWidth = width;
      p.strokeStyle = c;
      p.stroke();
    } else {
      p.fillStyle = c;
      p.fill();
    }
  }
  for (let i = 0; i < 4; i++) {
    p.rotate(Math.PI / 2);
    tile(-extent - 576, extent, groundSize, 576, '#121025b8');
    tile(-extent - 44, extent, 2 * extent + 88, 58, '#292639');
    for (let j = -extent; j < extent; j += 64) {
      tile(j, extent, 62, 47, '#655669');
      tile(j, extent + 3, 60, 4, '#bc9065');
      tile(j + 3, extent + 9, 54, 25, '#423849');
    }
    tile(-95, 0, 190, extent, '#6e193aad');
    for (const d of [-1, 1]) {
      tile(87 * d - 2, 0, 4, extent, '#b18755');
      tile(75 * d, 0, 1, extent, '#d4ad70');
      for (let j = 245; j < extent; j += 41) {
        p.save();
        p.translate(d * 64, j);
        p.scale(d, 1);
        path('M10 -21 L10 -12 L-2 0 L6 8 L10 4 L6 0 M10 9 L10 22', '#ac754f', 2.6);
        p.restore();
      }
    }
    for (const x of [-465, 465]) {
      tile(x - 4, 107, 8, extent - 140, '#383348');
      tile(x - 2, 107, 2, extent - 140, '#ab8772');
    }
  }
  inlay(267, 0, '#383041c4');
  inlay(261, 6, '#947250');
  inlay(250, 2, '#d6a776');
  inlay(230, 28, '#612238');
  inlay(210, 4, '#c49c64');
  inlay(188, 2, '#af8363');
  inlay(174, 9, '#514454');
  for (let i = 0; i < 24; i++) {
    p.rotate(Math.PI / 12);
    path('M-25 238 L-12 225 L0 237 L12 225 L25 238 M-8 220 L0 228 L8 220', '#dfae71', 3);
  }
  // Twin bronze horns and a fanged beast repeat the garrison standard.
  for (const d of [-1, 1]) {
    p.save();
    p.scale(d, 1);
    path(
      'M0 -70 Q42 -56 79 -89 L69 -52 Q120 -59 128 -112 Q148 -37 97 -9 L114 38 L72 32 L58 96 L30 46 L0 36 M94 44 L109 104 L65 80 M0 62 L29 71 L23 107 L0 135',
      '#a27d55',
      10,
    );
    path('M0 -39 L17 -15 L78 -40 L46 -1 L24 6 L0 -1 M0 16 L24 21', '#b58e5e', 11);
    p.restore();
  }
  for (const [key, x, y] of [...landmarks, ...pads.map(([x, y]) => ['inn', x, y - 46])]) {
    const large = key === 'hall' || key === 'inn' || key === 'gate';
    p.save();
    p.translate(x, y);
    p.scale(large ? 167 : 66, large ? 91 : 46);
    const g = p.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, '#170c23d9');
    g.addColorStop(1, '#170c2300');
    tile(-1, -1, 2, 2, g);
    p.restore();
    if (key === 'lantern' || key === 'standard') {
      const glow = p.createRadialGradient(x, y, 2, x, y, 106);
      glow.addColorStop(0, '#ff934371');
      glow.addColorStop(1, '#ff914000');
      tile(x - 106, y - 106, 212, 212, glow);
    }
  }
  return canvas;
}
