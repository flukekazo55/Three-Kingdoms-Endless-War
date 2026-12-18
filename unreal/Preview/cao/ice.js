// Bake the same faceted ice into the portable attack clip and both game clients.
function panel(size = 416) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const p = canvas.getContext('2d');
  p.translate(size / 2, size / 2);
  p.lineJoin = p.lineCap = 'round';
  return p;
}

function fill(p, color, path, edge, width = 2) {
  const shape = new Path2D(path);
  p.fillStyle = color;
  p.fill(shape);
  if (edge) {
    p.strokeStyle = edge;
    p.lineWidth = width;
    p.stroke(shape);
  }
}

function halo(p, x, y, r, light) {
  const glow = p.createRadialGradient(x, y, 0, x, y, r);
  glow.addColorStop(0, light);
  glow.addColorStop(0.54, '#168dff65');
  glow.addColorStop(1, '#245dff00');
  p.fillStyle = glow;
  p.fillRect(x - r, y - r, r * 2, r * 2);
}

function glint(p, x, y, size) {
  p.save();
  p.translate(x, y);
  p.scale(size, size);
  fill(p, '#ffffff', 'M0 -1.4 L.15 -.17 1 0 .15 .17 0 1.4 -.15 .17 -1 0 -.15 -.17Z');
  p.restore();
}

// Local origin at the foot of each prism, tip pointing up.
function prism(p, x, y, length, width, angle) {
  p.save();
  p.translate(x, y);
  p.rotate(angle);
  p.scale(width / 100, length / 200);
  const facet = p.createLinearGradient(0, -188, 0, 0);
  for (const [i, color] of ['#ffffff', '#89ffff', '#16bffd', '#1261de', '#372290'].entries()) facet.addColorStop(i / 4, color);
  fill(p, facet, 'M0 -200 L49 -122 36 -20 4 0 -39 -18 -50 -135Z', '#d5ffff', 4);
  fill(p, '#0042bfb3', 'M0 -200 L49 -122 36 -20 14 -47 23 -102Z');
  fill(p, '#5beeff', 'M0 -200 L49 -122 23 -102Z');
  fill(p, '#efffff', 'M0 -200 L-50 -135 -21 -111Z');
  fill(p, '#84faff', 'M-50 -135 L-21 -111 -17 -42 -39 -18Z');
  fill(p, '#ffffffcb', 'M-19 -112 L-7 -156 0 -166 -4 -90 -18 -64Z');
  fill(p, '#baedff', 'M-38 -18 L-17 -42 4 0Z M23 -102 L36 -20 14 -47Z');
  fill(p, '#dfffffbd', 'M-21 -67 L22 -110 21 -91 -20 -54Z M-14 -45 L26 -80 10 -57Z');
  fill(p, '#ffffff', 'M-1 -196 L4 -176 24 -102 13 -113Z M-50 -135 L-39 -18 -40 -109Z');
  p.restore();
}

// +X is the velocity axis. The scythe stays on the hitbox while the shards blow back.
export function iceWave(frame = 0) {
  const p = panel();
  const phase = (frame * Math.PI) / 4;
  halo(p, 16, 0, 188, '#00efffe6');
  const trail = p.createLinearGradient(-204, 0, 100, 0);
  trail.addColorStop(0, '#145fff00');
  trail.addColorStop(0.5, '#0651eeb3');
  trail.addColorStop(1, '#a4ffff');
  for (const side of [-1, 1]) {
    p.save();
    p.scale(1, side);
    fill(p, trail, 'M98 -8 Q83 140 -117 183 L-33 108 -192 135 -61 68 -213 47 -103 27 -209 -11Z');
    fill(p, '#7feaff', 'M-186 18 L63 5 -91 26Z M-140 92 L9 55 -60 81Z');
    for (let i = 0; i < 8; ++i) {
      const t = (i * 0.373 + frame / 8 + 0.15 * side + 1) % 1;
      const y = 16 + ((i * 39) % 100) + t * 27;
      const size = Math.sin(t * Math.PI);
      prism(p, 26 - 211 * t, y, 48 * size, 24 * size, 1.22 + 0.35 * Math.sin(i + phase));
    }
    p.restore();
  }
  const edge = p.createLinearGradient(-83, 0, 121, 0);
  edge.addColorStop(0, '#2765ef');
  edge.addColorStop(0.5, '#0b479f');
  edge.addColorStop(0.8, '#00d4ff');
  edge.addColorStop(1, '#ffffff');
  fill(p, edge, 'M-110 -189 Q218 0 -110 189 Q51 2 -110 -189Z', '#aeffff', 6);
  for (const side of [-1, 1]) {
    p.save();
    p.scale(1, side);
    fill(p, '#f3ffff', 'M51 -2 Q56 89 -110 189 Q116 99 112 -2Z');
    fill(p, '#55ddff', 'M-110 189 Q80 92 67 0 L98 0 Q89 88 -110 189');
    prism(p, -52, 64, 157, 47, 1.17);
    prism(p, -91, 110, 124, 34, 1.06);
    p.restore();
  }
  prism(p, -48, 0, 224, 85, Math.PI / 2);
  glint(p, 114, 10 * Math.cos(phase), 19 + 8 * Math.sin(phase));
  glint(p, -17, -129, 13 - 6 * Math.sin(phase));
  return p.canvas;
}

export function glacier() {
  const p = panel();
  halo(p, 0, 37, 175, '#199dffdf');
  for (const d of [-1, 1]) {
    prism(p, d * 55, 133, 232, 89, d * 0.53);
    prism(p, d * 32, 125, 260, 80, d * 0.31);
  }
  prism(p, 0, 158, 352, 133, -0.04);
  for (const d of [-1, 1]) {
    prism(p, d * 32, 148, 133, 65, d * 0.53);
    prism(p, d * 73, 143, 110, 54, d * 0.99);
    prism(p, d * 139, 8, 43, 22, d * 0.15);
  }
  halo(p, 0, 142, 73, '#caffffeb');
  glint(p, -63, -80, 29);
  glint(p, 95, 27, 22);
  glint(p, 33, 103, 14);
  return p.canvas;
}

export function frostCracks() {
  const p = panel(768);
  const field = p.createRadialGradient(0, 0, 35, 0, 0, 380);
  field.addColorStop(0, '#082a5600');
  field.addColorStop(0.54, '#047fea87');
  field.addColorStop(0.8, '#37d6ff7a');
  field.addColorStop(1, '#58ffff00');
  p.fillStyle = field;
  p.fillRect(-384, -384, 768, 768);
  p.shadowColor = '#0bd9ff';
  p.shadowBlur = 11;
  for (let i = 0; i < 7; ++i) {
    p.save();
    p.scale(i % 2 ? -1 : 1, 1);
    fill(p, '#e4ffff', 'M0 -43 L-28 -148 -18 -195 -60 -265 -29 -241 -11 -296 -6 -356 1 -290 -21 -233 -9 -197 -19 -145Z');
    fill(p, '#86faff', 'M-10 -192 L37 -213 57 -267 45 -207Z M-21 -138 L-86 -169 -112 -225 -82 -173Z');
    for (let j = 0; j < 5; ++j) glint(p, -108 + j * 43, -204 - 98 * Math.sin(j * 3.7 + i), 5 + j * 2);
    p.restore();
    p.rotate((Math.PI * 2) / 7);
  }
  return p.canvas;
}
