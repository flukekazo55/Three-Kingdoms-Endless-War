import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Work in the frontal drawing's coordinates. Convert to the live joint's local space once.
export const unit = 11.65;
export const gold = 0xe6a243,
  light = 0xffc762,
  bronze = 0xb56528,
  leaf = 0x647e36,
  dark = 0x364922,
  red = 0xbd2426,
  wine = 0x78181e,
  leather = 0x613c32,
  ink = 0x302329,
  skin = 0xffb68f;
export const mix = (a, b, t) => a + (b - a) * t;
export const tau = 2 * Math.PI;
export function curve(points, t) {
  const last = points.length - 1,
    k = Math.min(last - 1, Math.floor(Math.max(0, t) * last)),
    f = Math.min(1, t * last - k);
  const a = points[Math.max(0, k - 1)],
    b = points[k],
    c = points[k + 1],
    d = points[Math.min(k + 2, last)];
  return b.map((x, i) => x + 0.5 * f * (c[i] - a[i] + f * (2 * a[i] - 5 * x + 4 * c[i] - d[i] + f * (3 * (x - c[i]) + d[i] - a[i]))));
}

export class Forms {
  parts = [];
  hair = false;
  hairRanges = [];
  constructor(origin) {
    this.origin = origin;
  }
  finish() {
    const merged = mergeGeometries(this.parts);
    let first = 0;
    for (const part of this.parts) {
      const end = first + part.attributes.position.count;
      if (part.userData.hairRed) this.hairRanges.push({ first, end, red: part.userData.hairRed });
      first = end;
    }
    this.parts.length = 0;
    return merged;
  }
  surface(paint, cols, rows, at, loop = false, flip = false) {
    const g = new T.BufferGeometry();
    const n = (cols + 1) * (rows + 1);
    const pos = new T.BufferAttribute(new Float32Array(n * 3), 3);
    const colors = new T.BufferAttribute(new Float32Array(n * 3), 3);
    const color = new T.Color(paint);
    if (this.hair) g.userData.hairRed = color.r;
    const [ox, oy, oz] = this.origin;
    const indices = [];
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const k = j * (cols + 1) + i,
          l = k + cols + 1;
        const [x, y, z, tint = 1] = at(i / cols, j / rows);
        pos.setXYZ(k, (x - ox) / unit, (oy - y) / unit, (z - oz) / unit);
        colors.setXYZ(k, color.r * tint, color.g * tint, color.b * tint);
        if (j < rows && i < cols) {
          if (flip) indices.push(k, k + 1, l, l, k + 1, l + 1);
          else indices.push(k, l, k + 1, l, l + 1, k + 1);
        }
      }
    g.setAttribute('position', pos);
    g.setAttribute('color', colors);
    g.setIndex(indices);
    g.computeVertexNormals();
    if (loop) {
      const normal = g.attributes.normal,
        a = new T.Vector3(),
        b = new T.Vector3();
      for (let k = 0; k < n; k += cols + 1) {
        a.fromBufferAttribute(normal, k)
          .add(b.fromBufferAttribute(normal, k + cols))
          .normalize();
        for (const q of [k, k + cols]) normal.setXYZ(q, a.x, a.y, a.z);
      }
    }
    this.parts.push(g);
    return g;
  }
  oval(c, x, y, z, w, h, d, roll = 0, n = 18) {
    const cs = Math.cos(roll),
      sn = Math.sin(roll);
    return this.surface(
      c,
      n,
      Math.ceil(n * 0.6),
      (u, v) => {
        const b = (v - 0.5) * 3.1414,
          a = (u - 0.5) * tau;
        const i = w * Math.sin(a) * Math.cos(b),
          j = h * Math.sin(b);
        return [x + i * cs - j * sn, y + i * sn + j * cs, z + d * Math.cos(b) * Math.cos(a)];
      },
      true,
    );
  }
  // Profile rows specify height, lateral centre, width, depth centre and radius.
  loft(c, profile, warp, n = 36, steps = 4) {
    let row, previous;
    return this.surface(
      c,
      n,
      (profile.length - 1) * steps,
      (u, v) => {
        if (v !== previous) {
          row = curve(profile, v);
          previous = v;
        }
        const [y, x, w, z, d] = row,
          a = (u - 0.5) * tau;
        const p = [x + Math.sin(a) * Math.max(w, 0.1), y, z + Math.cos(a) * Math.max(d, 0.1)];
        return warp ? warp(p, a, v) : p;
      },
      true,
    );
  }
  // Tapered, flattened locks and rolled hems. The local frame follows the spine in depth.
  stroke(c, points, depth = 1, sides = 12, steps = 4, grooves = 0) {
    // Round cut ends without a separate cap or a visible open tube.
    if (steps > 1) {
      const cap = (a, b) => a.map((x, i) => (i === 3 ? 0.08 : x + (x - b[i]) * Math.min(0.06, 3 / (Math.abs(x - b[i]) + 1))));
      if (points[0][3] > 1) points = [cap(points[0], points[1]), ...points];
      if (points.at(-1)[3] > 1) points = [...points, cap(points.at(-1), points.at(-2))];
    }
    let previous, center, width;
    const axis = new T.Vector3(),
      right = new T.Vector3(),
      front = new T.Vector3();
    if (grooves >= 7) sides = 104;
    return this.surface(
      c,
      sides,
      steps * (points.length - 1),
      (u, v) => {
        if (previous !== v) {
          previous = v;
          center = curve(points, v);
          width = Math.max(0.09, center[3]);
          const a = curve(points, Math.max(0, v - 0.001)),
            b = curve(points, Math.min(1, v + 0.001));
          axis.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
          right.set(-axis.y, axis.x, 0).normalize();
          if (!right.lengthSq()) right.x = 1;
          front.crossVectors(axis, right).normalize();
        }
        const angle = u * tau;
        const strand = grooves ? Math.cos(angle * grooves + Math.sin(v * 4) * 0.6) : 0;
        const fiber = grooves >= 7 ? 0.069 * Math.sin(angle * 42 + v * 3) + 0.04 * Math.cos(angle * 29 - v * 4) : 0;
        const r = width * (1 + 0.009 * strand);
        const s = r * Math.cos(angle),
          t = r * depth * Math.sin(angle);
        return [
          center[0] + right.x * s + front.x * t,
          center[1] + right.y * s + front.y * t,
          center[2] + front.z * t,
          1 + 0.09 * strand + fiber,
        ];
      },
      true,
    );
  }
  edge(c, path, radius, steps = 28, sides = 10) {
    const pts = Array.from({ length: steps + 1 }, (_, i) => [...path(i / steps).slice(0, 3), radius]);
    if (Math.hypot(...pts[0].slice(0, 3).map((x, i) => x - pts.at(-1)[i])) > 0.2)
      for (const tip of [pts[0], pts.at(-1)]) this.oval(c, ...tip, radius, radius, 0, 12);
    return this.stroke(c, pts, 1, sides, 1);
  }
  ring(c, x, y, z, w, h, r) {
    this.edge(c, (t) => [x + w * Math.cos(t * tau), y + h * Math.sin(t * tau), z], r, 40, 12);
  }
}
