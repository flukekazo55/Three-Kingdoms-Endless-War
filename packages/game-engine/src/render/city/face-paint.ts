import { BufferAttribute, CanvasTexture, MeshBasicMaterial, SphereGeometry, SRGBColorSpace } from 'three';
import type { General } from './general';
import type { Rebel } from './rebels';

type Subject = General | Rebel;
type Pen = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
const hex = (color: number) => '#' + color.toString(16).padStart(6, '0');

function fill(p: Pen, color: Paint, path: string): void {
  p.fillStyle = color;
  p.fill(new Path2D(path));
}

function oval(p: Pen, color: Paint, x: number, y: number, rx: number, ry: number): void {
  p.beginPath();
  p.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  p.fillStyle = color;
  p.fill();
}

// Paths are authored from the bridge of the nose out toward the temple, then mirrored.
// The two glints stay on the same side of the pupil even when the lids are reflected.
function eye(p: Pen, c: Subject, side: number): void {
  const role = 'crest' in c ? c.crest : c.rank;
  const brow = hex(c.hair);
  const ink = '#281725';
  if (role === 'jade') {
    fill(p, '#922b3060', 'M19 203 Q65 161 133 185 Q63 177 19 203');
    fill(p, ink, 'M19 206 Q50 171 139 178 Q102 182 85 187 L118 185 Q65 192 19 206');
    fill(p, ink, 'M9 158 C24 127 74 107 146 98 C91 111 58 140 31 154 L36 143 Z');
    fill(p, '#923835', 'M2 164 L16 182 L15 171 Z M39 212 Q67 202 88 200 Q59 201 39 212');
    return;
  }
  const fierce = role === 'tiger' || role === 'captain' || role === 'footpad';
  const wry = role === 'oracle' || role === 'archer' || role === 'runner';
  const noble = role === 'imperial';
  const sage = role === 'scholar';
  const opening = fierce
    ? 'M20 185 Q68 172 125 135 C148 218 83 238 20 185'
    : wry
      ? 'M27 197 Q75 163 128 177 C114 207 64 216 27 197'
      : 'M27 194 Q66 137 129 150 C127 226 58 244 27 194';
  const white = p.createLinearGradient(0, 147, 0, 214);
  white.addColorStop(0, '#b99aa4');
  white.addColorStop(0.55, '#fffbf4');
  white.addColorStop(1, '#fff');
  fill(p, '#713638', opening);
  p.save();
  p.clip(new Path2D(opening));
  p.fillStyle = white;
  p.fillRect(8, 125, 150, 94);
  const x = (fierce ? 62 : wry ? 71 : 77) - side * (noble ? 9 : role === 'sky' ? 5 : 2);
  const y = fierce ? 181 : wry ? 181 : 178;
  const r = fierce ? 23 : wry ? 20 : sage ? 32 : 36;
  const iris = p.createLinearGradient(0, y - 12, 0, y + r);
  iris.addColorStop(0, '#180f23');
  iris.addColorStop(0.6, 'iris' in c ? hex(c.iris) : '#903c14');
  iris.addColorStop(1, wry || fierce ? '#ff9b44' : '#ecff97');
  oval(p, ink, x, y, r + 3, r + 6);
  oval(p, iris, x, y, r, r + 3);
  oval(p, '#181023', x, y - 5, r * 0.58, r * 0.79);
  oval(p, '#fffffd', x - side * r * 0.46, y - 6, r * 0.24, r * 0.25);
  oval(p, '#fffdf7', x + side * r * 0.44, y + 0.52 * r, r * 0.095, r * 0.095);
  p.restore();
  if (fierce) {
    fill(p, '#522635', 'M21 184 Q83 167 129 130 L128 143 Q62 184 21 189 M32 206 Q95 239 123 194 Q99 242 32 206');
    fill(p, brow, 'M9 170 Q27 160 49 144 L39 146 Q103 107 155 91 Q111 143 62 168 Q25 185 9 170');
    fill(p, '#b64c33', 'M4 174 L14 192 L18 190 Z M84 222 Q111 219 117 208 L114 216 Z');
  } else if (wry) {
    fill(p, ink, 'M24 200 Q66 153 140 176 L125 181 Q72 176 24 200 M51 207 Q108 212 130 184 Q109 215 51 207');
    fill(
      p,
      role === 'runner' ? brow : role === 'oracle' ? '#67412d' : '#a37053',
      'M14 153 Q50 106 101 110 L93 104 Q126 112 145 142 Q116 127 87 133 Q53 139 14 153',
    );
    if (role === 'archer') fill(p, '#fff3df', 'M11 149 Q49 92 105 108 L95 100 L155 131 Q88 104 11 149');
    fill(p, '#9a4337', 'M72 218 L108 213 L94 218 Z M109 200 L143 207 L120 205 Z M128 196 L146 193 L133 199');
  } else {
    fill(p, ink, 'M25 198 C46 150 81 144 105 140 L142 130 L134 141 L147 138 Q135 161 127 163 L119 154 Q66 148 25 198');
    fill(p, '#753346', 'M36 206 Q84 251 122 185 Q94 250 36 206');
    fill(p, '#aa5244', 'M30 176 Q61 129 119 130 Q68 130 30 176');
    fill(
      p,
      role === 'lion' ? '#995641' : brow,
      noble
        ? 'M15 138 Q103 75 148 109 Q105 102 54 130 Q34 139 15 138'
        : 'M19 144 Q102 95 141 91 L129 100 L143 99 Q111 103 75 127 Q45 145 19 144',
    );
  }
}

function expression(p: Pen, c: Subject): void {
  const role = 'crest' in c ? c.crest : c.rank;
  const hair = hex(c.hair);
  const lip = '#692533';
  fill(p, '#bf573c', 'M193 226 L207 221 L200 228 Z');
  oval(p, '#fff4db', 199, 219, 4, 2);
  if (role === 'oracle') {
    fill(p, lip, 'M136 260 Q194 258 264 236 Q239 296 136 260');
    fill(p, '#fff7ee', 'M146 261 Q192 261 255 243 Q238 278 146 261');
  } else if (role === 'tiger' || role === 'captain' || role === 'footpad') {
    fill(p, lip, 'M133 255 Q178 237 259 240 Q276 263 226 283 Q164 307 133 255');
    fill(p, '#fa7967', 'M157 273 Q214 254 239 271 Q198 298 157 273');
    fill(p, '#fffbee', 'M141 256 Q197 241 257 245 L247 257 Q208 256 151 267');
    if (role === 'footpad') fill(p, lip, 'M185 247 L197 246 L195 262 L185 264 Z');
  } else if (role === 'imperial' || role === 'scholar') {
    fill(p, lip, 'M155 245 Q195 256 243 240 C227 287 176 297 155 245');
    fill(p, '#ff7c71', 'M170 263 Q189 252 222 268 Q195 291 170 263');
    fill(p, '#fff', 'M161 248 Q194 256 237 244 L227 253 Q194 262 165 254');
  } else if (role === 'jade' || role === 'archer') {
    fill(p, lip, 'M164 273 Q194 250 236 268 Q194 261 164 273');
  } else {
    fill(p, lip, role === 'sky' ? 'M151 260 Q193 271 246 244 Q211 275 151 260' : 'M155 260 Q193 241 241 253 Q197 251 155 260');
  }
  for (const side of [-1, 1]) {
    p.save();
    p.translate(200, 0);
    p.scale(side, 1);
    const blush = p.createRadialGradient(110, 233, 1, 110, 233, 61);
    blush.addColorStop(0, '#ff686b73');
    blush.addColorStop(1, '#ff656500');
    oval(p, blush, 110, 233, 62, 42);
    p.save();
    if (role === 'scholar') {
      p.translate(0, 54);
      p.scale(1, 0.7);
    }
    eye(p, c, side);
    p.restore();
    if (role === 'jade' || role === 'archer') {
      fill(p, hair, 'M3 248 C37 208 84 219 128 269 L90 308 Q56 242 3 248');
    } else if (role === 'tiger' || role === 'captain' || role === 'oracle') {
      fill(p, hair, 'M4 239 Q106 232 159 205 L123 237 L132 237 Q113 260 48 240 Z');
    }
    p.restore();
  }
  if (role === 'footpad') fill(p, '#8c3632', 'M292 214 L322 274 L302 246 L293 251 L298 241 Z');
}

function paint(c: Subject): CanvasTexture | undefined {
  if (typeof document === 'undefined') return;
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 360;
  const p = canvas.getContext('2d');
  if (!p) return;
  const skin = p.createRadialGradient(190, 199, 24, 200, 178, 192);
  skin.addColorStop(0, 'crest' in c && c.crest === 'jade' ? '#ffceba' : '#ffeace');
  skin.addColorStop(0.66, hex(c.skin));
  skin.addColorStop(1, '#a74e39');
  p.fillStyle = skin;
  p.fillRect(0, 0, 400, 360);
  const shadow = p.createLinearGradient(0, 68, 0, 159);
  shadow.addColorStop(0.12, '#67253390');
  shadow.addColorStop(1, '#8f2b3200');
  p.fillStyle = shadow;
  p.fillRect(0, 0, 400, 160);
  expression(p, c);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** Project the ink onto the front of a rounded head. The covered back gets plain skin. */
export function createFace(c: Subject) {
  const general = 'crest' in c;
  const geometry = new SphereGeometry(1, general ? 44 : 20, general ? 30 : 12);
  const pos = geometry.getAttribute('position'),
    uv = geometry.getAttribute('uv');
  const colors = new BufferAttribute(new Float32Array(pos.count * 3), 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const jaw = 1 - 0.19 * Math.min(y + 0.15, 0) ** 2;
    pos.setXYZ(i, x * jaw * (general ? 18.9 : 19.6), y * (general ? 16.4 : 17.3) + (general ? 14 : 11), 3 + z * (general ? 16.6 : 17.8));
    uv.setXY(i, 0.5 + 0.47 * x * jaw, z < -0.01 ? 0.96 : 0.5 + 0.456 * y);
    // Instance tint also carries hit reactions. Balance the unlit pigment against the costume exposure.
    const shade = 0.64 + 0.08 * y - 0.11 * x * x;
    colors.setXYZ(i, shade, shade, shade);
  }
  geometry.setAttribute('color', colors);
  geometry.computeVertexNormals();
  const material = new MeshBasicMaterial({ map: paint(c) ?? null, vertexColors: true });
  return { geometry, material };
}
