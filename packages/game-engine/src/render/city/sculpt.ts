import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, SphereGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

type Point = [number, number, number];
export type Knot = [...Point, number];
type Surface = (u: number, v: number) => Point;

export const gold = 0xf5b94f;
export const bronze = 0x9a5025;
export const glint = 0xffe8a0;
export const ink = 0x1c1019;
export const silk = 0xc52026;
export const ivory = 0xfff2da;
export const steel = 0xc5e4fa;

/** All components of a joint share an indexed mesh and a vertex-colour material. */
export class Sculpt {
  private readonly parts: BufferGeometry[] = [];

  constructor(private readonly kind: 'solid' | 'strands' | 'crowd' = 'solid') {}

  take(): BufferGeometry {
    const mesh = mergeGeometries(this.parts);
    this.parts.length = 0;
    return mesh;
  }

  private add(mesh: BufferGeometry, hex: number): void {
    mesh.deleteAttribute('uv');
    const normals = mesh.getAttribute('normal');
    const colors = new BufferAttribute(new Float32Array(normals.count * 3), 3);
    const pigment = new Color(hex);
    // Warm reflected light on gilt edges, deep shadows under the layered rims.
    const metal = hex === gold || hex === bronze || hex === glint || hex === steel;
    for (let i = 0; i < colors.count; i++) {
      const y = normals.getY(i);
      const shade = metal ? 0.81 + y * 0.48 + 0.5 * Math.max(0, Math.sin(8 * y)) : 0.96 + y * 0.22;
      colors.setXYZ(i, pigment.r * shade, pigment.g * shade, pigment.b * shade);
    }
    this.parts.push(mesh.setAttribute('color', colors));
  }

  oval(
    color: number,
    x: number,
    y: number,
    z: number,
    rx: number,
    ry: number,
    rz: number,
    angle = 0,
    segments = this.kind === 'crowd' ? 6 : 12,
  ): void {
    this.add(
      new SphereGeometry(1, segments, Math.max(this.kind === 'crowd' ? 3 : 5, segments / 2))
        .scale(rx, ry, rz)
        .rotateZ(angle)
        .translate(x, y, z),
      color,
    );
  }

  band(color: number, x: number, y: number, z: number, top: number, base: number, height: number, depth = 1): void {
    this.add(
      new CylinderGeometry(top, base, height, this.kind === 'crowd' ? 8 : top + base > 18 ? 32 : 14).scale(1, 1, depth).translate(x, y, z),
      color,
    );
  }

  /** A curved sheet for folds, inlays and facial features. */
  surface(color: number, columns: number, rows: number, at: Surface, reverse = false): void {
    const mesh = new BufferGeometry();
    const positions = new Float32Array((columns + 1) * (rows + 1) * 3);
    const indices: number[] = [];
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= columns; i++) {
        const a = (columns + 1) * j + i;
        positions.set(at(i / columns, j / rows), a * 3);
        if (i === columns || j === rows) continue;
        const b = a + columns + 1;
        if (reverse) indices.push(a, b, a + 1, b, b + 1, a + 1);
        else indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    mesh.setAttribute('position', new BufferAttribute(positions, 3));
    if (this.kind === 'strands') {
      // Every vertex on a ring follows the same point on the strand, even on curling locks.
      const along = new Float32Array((columns + 1) * (rows + 1));
      for (let j = 0; j <= rows; j++) along.fill(j / rows, j * (columns + 1), (j + 1) * (columns + 1));
      mesh.setAttribute('along', new BufferAttribute(along, 1));
    }
    mesh.setIndex(indices);
    mesh.computeVertexNormals();
    this.add(mesh, color);
  }

  /** Radius is specified along the centreline, so hair and silk can taper to a point. */
  lock(color: number, knots: Knot[], depth = 1, sides = this.kind === 'crowd' ? 4 : 7): void {
    const line = new CatmullRomCurve3(knots.map(([x, y, z]) => new Vector3(x, y, z)));
    const steps = this.kind === 'crowd' ? 2 : 4;
    const sections = (knots.length - 1) * steps;
    const p = new Vector3(),
      tangent = new Vector3();
    const across = new Vector3(),
      out = new Vector3(0, 0, 1);
    if (Math.abs(line.getTangent(0).z) > 0.94) out.set(0, 1, 0);
    const rings: Point[][] = [];
    for (let i = 0; i <= sections; i++) {
      const f = i / steps;
      const k = Math.min(knots.length - 2, Math.floor(f));
      const r = Math.max(0.018, knots[k]![3] * (1 - f + k) + knots[k + 1]![3] * (f - k));
      line.getPoint(i / sections, p);
      line.getTangent(i / sections, tangent);
      across.crossVectors(tangent, out).normalize();
      out.crossVectors(across, tangent).normalize();
      const ring: Point[] = [];
      for (let j = 0; j <= sides; j++) {
        const a = (j * Math.PI * 2) / sides;
        const w = r * Math.cos(a),
          d = r * Math.sin(a) * depth;
        ring.push([p.x + across.x * w + out.x * d, p.y + across.y * w + out.y * d, p.z + across.z * w + out.z * d]);
      }
      rings.push(ring);
    }
    this.surface(color, sides, sections, (u, v) => rings[Math.round(v * sections)]![Math.round(u * sides)]!, true);
  }

  jewel(x: number, y: number, z: number, radius: number, color: number, rim = gold): void {
    this.oval(bronze, x, y - 0.3, z, radius * 1.18, radius * 1.28, radius * 0.55);
    this.oval(rim, x, y, z + 0.28, radius * 1.12, radius * 1.2, radius * 0.56);
    this.oval(color, x, y, z + radius * 0.44, radius * 0.8, radius * 0.91, radius * 0.55);
    this.oval(ivory, x - radius * 0.23, y + radius * 0.4, z + radius * 0.91, radius * 0.17, radius * 0.22, radius * 0.07, -0.5, 6);
  }
}
