import { Group, BufferAttribute, MeshBasicMaterial } from 'three';
import { Forms, unit, tau } from './guan/forms';
import { hand, thumb, fingers, tips } from './zhuge/robe';

// Shared open-hand bind pose for the sword and fan rigs.
export function mountHand(arm, mount, d) {
  arm.palm = new Group();
  arm.fingers = new Group();
  arm.tips = new Group();
  arm.thumb = new Group();
  arm.wrist.add(arm.palm);
  arm.palm.add(arm.fingers, arm.thumb);
  arm.fingers.add(arm.tips);
  mount(arm.wrist, [544 + 389 * d, 667, 0], (s) => s.oval(0xffbe94, 544 + 392 * d, 668, 0, 20, 23, 27));
  mount(arm.palm, [544 + 389 * d, 667, 0], hand, d);
  mount(arm.fingers, [544 + 443 * d, 666, 0], fingers, d);
  mount(arm.tips, [544 + 480 * d, 666, 0], tips, d);
  mount(arm.thumb, [544 + 406 * d, 668, 26], thumb, d);
}

export function paintedFace(neck, expression) {
  const [cx] = neck;
  const s = new Forms(neck);
  const geometry = s.loft(
    0xffffff,
    [
      [242, cx, 1, 39, 1],
      [297, cx, 132, 38, 141],
      [373, cx, 162, 43, 183],
      [461, cx, 159, 52, 188],
      [509, cx, 143, 61, 175],
      [541, cx, 120, 70, 157],
      [568, cx, 77, 81, 128],
      [586, cx, 29, 92, 85],
      [591, cx, 1, 96, 1],
    ],
    ([x, y, z], a) => {
      const nose = 10 * Math.exp(-(((x - cx) / 13) ** 2 + ((y - 507) / 13) ** 2));
      const cheek = 12 * Math.exp(-(((Math.abs(x - cx) - 106) / 50) ** 2 + ((y - 510) / 40) ** 2));
      return [x, y, z + Math.max(0, Math.cos(a)) * (nose + cheek)];
    },
    72,
    6,
  );
  const { position, color } = geometry.attributes;
  const uv = new BufferAttribute(new Float32Array(position.count * 2), 2);
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i) * unit,
      y = neck[1] - position.getY(i) * unit;
    uv.setXY(i, 0.5 + x / 400, position.getZ(i) < 0 ? 0.04 : 1 - (y - 256) / 360);
    const k = 1 - 0.11 * (x / 160) ** 2 - 0.085 * Math.exp(-(((x + 52) / 24) ** 2 + ((y - 358) / 56) ** 2));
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

export function facePaint() {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 720;
  const p = canvas.getContext('2d');
  p.setTransform(2, 0, 0, 2, 400, -512);
  function wash(y, height, ...colors) {
    const g = p.createLinearGradient(0, y, 0, y + height);
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
    return g;
  }
  function path(color, shape) {
    p.fillStyle = color;
    p.fill(new Path2D(shape));
  }
  function oval(c, x, y, w, h) {
    p.fillStyle = c;
    p.beginPath();
    p.ellipse(x, y, w, h, 0, 0, tau);
    p.fill();
  }
  function glow(color, x, y, w, h) {
    p.save();
    p.translate(x, y);
    p.scale(w, h);
    const g = p.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + '00');
    oval(g, 0, 0, 1, 1);
    p.restore();
  }
  p.fillStyle = wash(256, 360, '#b96745', '#ffc38e', '#da7b53');
  p.fillRect(-200, 256, 400, 360);
  glow('#ffe2be', -9, 437, 196, 232);
  glow('#fff1d9', -9, 430, 163, 157);
  glow('#fff0d3', 7, 512, 151, 104);
  glow('#d56c438e', 0, 514, 10, 10);
  glow('#fffcde', -2, 505, 4, 6);
  return { canvas, p, wash, path, oval, glow };
}
