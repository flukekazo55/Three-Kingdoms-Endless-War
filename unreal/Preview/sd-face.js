// A separate expression atlas per general. Co-ordinates are in the 400 x 360 face projection.
import { BufferAttribute, CanvasTexture, MeshBasicMaterial, SphereGeometry, SRGBColorSpace } from 'three';
import { dongFace } from './dong/portrait';
import { jiaoFace } from './jiao/portrait';
import { luFace } from './lu/portrait';
import { sunFace } from './sun/portrait';
import { caoFace } from './cao/portrait';
import { zhugeFace } from './zhuge/portrait';
import { liuFace } from './liu/face';
import { zhaoFace } from './zhao/portrait';
import { zhangFace } from './zhang/portrait';
import { guanFace } from './guan/portrait';
import { createFace as baseFace } from '../../packages/game-engine/src/render/city/face-paint';

// iris, reflected light, ink, brow slope, eye height, skin, cheek shadow
const paint = {
  jade: ['#137570', '#b8fa9e', '#25243a', 16, 0.88, '#ffceb1', '#d97c73'],
  tiger: ['#ba4724', '#ffd25a', '#602332', 24, 0.85, '#ffc797', '#cf6855'],
  imperial: ['#328d52', '#e2ff87', '#702c39', 3, 1.04, '#ffe1bd', '#e08976'],
  sky: ['#087fab', '#73fffa', '#23233c', 14, 0.99, '#ffdbb9', '#dc8680'],
  lion: ['#bd5e17', '#ffec75', '#804646', 8, 1.06, '#ffe0c3', '#e68f79'],
  archer: ['#9c4b31', '#ffca56', '#985744', 6, 0.83, '#ffcfab', '#cd7963'],
  scholar: ['#1b888a', '#baffe6', '#2b263b', 1, 0.87, '#ffe5c8', '#de8b7a'],
};

function expression(role, happy) {
  const [iris, light, brow, tilt, height, skin, shadow] = paint[role];
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 720;
  const p = canvas.getContext('2d');
  p.scale(2, 2);
  const path = (ink, d) => {
    p.fillStyle = ink;
    p.fill(new Path2D(d));
  };
  const oval = (ink, x, y, w, h) => {
    p.fillStyle = ink;
    p.beginPath();
    p.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    p.fill();
  };
  const gradient = (g, ...stops) => {
    stops.forEach(([t, color]) => g.addColorStop(t, color));
    return g;
  };
  const ink = '#3a1b2a';
  p.fillStyle = gradient(p.createRadialGradient(193, 216, 26, 200, 181, 180), [0, '#fff0d5'], [0.65, skin], [1, shadow]);
  p.fillRect(0, 0, 400, 360);
  p.fillStyle = gradient(p.createLinearGradient(0, 60, 0, 161), [0, '#6f2c43ad'], [1, '#a7313500']);
  p.fillRect(0, 0, 400, 165);
  for (const sign of [-1, 1]) {
    p.save();
    p.translate(200, 0);
    p.scale(sign, 1);
    p.save();
    p.translate(115, 239);
    p.scale(1, 0.53);
    const rose = gradient(p.createRadialGradient(0, 0, 1, 0, 0, 52), [0, happy ? '#ff6177db' : '#ff767aaf'], [1, '#ff697400']);
    oval(rose, 0, 0, 54, 54);
    p.restore();
    for (let j = 0; j < 3; j++) {
      const x = 97 + j * 11;
      path('#ee656d95', `M${x} 244 l5 -10 q3 -3 3 1 l-5 10 q-4 4 -3 -1`);
    }
    oval('#fff4dcaf', 119, 230, 6, 2.5);
    p.save();
    p.translate(0, 193);
    p.scale(1, height);
    p.translate(0, -193);
    const a = 135 - tilt;
    const b = 117 + tilt * 0.6;
    path(brow, `M23 ${b} Q65 ${a - 24} 129 ${a - 7} Q91 ${a - 12} 53 ${b + 3} Q30 ${b + 10} 23 ${b}`);
    if (role === 'tiger') path(brow, 'M18 136 Q43 128 69 111 L61 110 Q93 95 140 99 Q85 105 46 137 Q25 149 18 136');
    if (role === 'archer') path('#fff6dc', 'M17 117 Q68 72 136 119 Q76 104 55 125 L58 118 Q30 131 17 117');
    if (happy) {
      path(ink, 'M30 206 Q69 135 130 195 L143 194 Q132 209 120 203 Q74 174 30 211');
    } else {
      const outer = 151 - tilt * 0.58;
      const eye = `M28 199 C35 151 77 ${outer - 6} 124 ${outer + 6} C137 206 112 235 72 233 Q38 232 28 199`;
      path('#b9595366', `M23 197 Q43 ${outer - 35} 128 ${outer - 3} Q53 ${outer - 17} 23 197`);
      p.save();
      p.clip(new Path2D(eye));
      p.fillStyle = gradient(p.createLinearGradient(0, 149, 0, 218), [0, '#aa839a'], [0.42, '#fff5ec'], [1, '#ffffff']);
      p.fillRect(16, 129, 128, 116);
      const x = 75 - sign * (role === 'imperial' ? 6 : 2);
      const glass = gradient(p.createLinearGradient(0, 153, 0, 232), [0, '#21142a'], [0.38, '#382338'], [0.7, iris], [1, light]);
      oval('#2e1727', x, 185, 41, 50);
      oval(glass, x, 185, 37, 46);
      oval('#211527', x, 178, 24, 35);
      path(light + 'bb', `M${x - 27} 208 q26 24 54 -3 q-25 39 -54 3`);
      oval('#ffffff', x - sign * 16, 170, 10.8, 12);
      oval('#fff', x - sign * 2, 161, 4, 4);
      oval('#fff9ca', x + sign * 21, 207, 4.8, 5.8);
      p.restore();
      path(
        ink,
        `M25 202 C30 156 74 ${outer - 17} 119 ${outer - 3} L141 ${outer - 8} L132 ${outer + 3} L145 ${outer} Q134 ${outer + 15} 126 170 Q123 191 120 187 L116 ${outer + 14} Q52 ${outer - 3} 25 202`,
      );
      path('#823647', 'M37 218 Q73 246 112 212 Q84 251 37 218');
    }
    p.restore();
    if (role === 'tiger') path('#a44327aa', 'M113 236 L137 221 L130 233 Z M123 244 L144 230 L136 242 Z');
    if (role === 'archer') {
      path('#fff3df', 'M16 268 Q38 244 62 257 Q85 271 98 258 Q80 289 56 271 Q35 257 16 268');
    }
    p.restore();
  }
  oval('#db736250', 200, 231, 6, 2.4);
  oval('#fff9dd', 199, 228, 4, 2.2);
  if (happy || role === 'tiger' || role === 'imperial') {
    path('#752a3e', 'M168 253 Q198 263 232 251 C227 301 177 301 168 253');
    path('#ff8583', 'M180 274 Q197 263 219 274 Q199 295 180 274');
    path('#fff9e4', 'M173 256 Q200 263 227 255 L223 262 Q200 269 176 262');
    if (role === 'tiger') path('#fff9e4', 'M179 259 L184 271 L190 260');
  } else if (role === 'sky') {
    path('#783343', 'M172 256 Q193 263 232 245 Q205 270 172 256');
  } else if (role === 'lion') {
    path('#783343', 'M168 253 Q183 270 199 253 Q213 269 231 251 Q217 275 199 260 Q178 275 168 253');
  } else {
    path('#803441', 'M173 254 Q199 269 228 250 Q202 279 173 254');
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function createFace(costume) {
  if (costume.crest === 'tiger') return zhangFace();
  if (costume.crest === 'jade') return guanFace();
  if (costume.crest === 'sky') return zhaoFace();
  if (costume.crest === 'tyrant') return dongFace();
  if (costume.crest === 'oracle') return jiaoFace();
  if (costume.crest === 'storm') return luFace();
  if (costume.crest === 'wu') return sunFace();
  if (costume.crest === 'wei') return caoFace();
  if (costume.crest === 'scholar') return zhugeFace();
  if (costume.crest === 'imperial') return liuFace();
  if (!paint[costume.crest]) return baseFace(costume);
  const geometry = new SphereGeometry(1, 48, 32);
  const { position, uv } = geometry.attributes;
  const color = new BufferAttribute(new Float32Array(position.count * 3), 3);
  geometry.setAttribute('color', color);
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    const cheek = Math.exp(-((y + 0.38) ** 2) / 0.12);
    const jaw = 1 - 0.19 * Math.min(y + 0.15, 0) ** 2;
    const x = position.getX(i) * 18.9 * jaw * (1 + 0.064 * cheek);
    // Full cheeks, a shallow chin and a slightly flatter surface across the eyes.
    const z = position.getZ(i);
    position.setXYZ(i, x, 14 + 16.9 * y, 3 + (z > 0 ? Math.pow(z, 0.81) * 17.9 : 16.6 * z));
    uv.setXY(i, 0.5 + x / 40.5, z < -0.01 ? 0.96 : 0.5 + 0.456 * y);
    const value = 0.66 + 0.03 * y - 0.06 * (x / 19) ** 2;
    color.setXYZ(i, value, value, value);
  }
  geometry.computeVertexNormals();
  const open = expression(costume.crest, false);
  const smile = expression(costume.crest, true);
  const material = new MeshBasicMaterial({ map: open, vertexColors: true });
  material.userData.smile = smile;
  // Model.dispose releases the active map. Release the other expression here.
  material.addEventListener('dispose', () => (material.map === open ? smile : open).dispose());
  return { geometry, material };
}
