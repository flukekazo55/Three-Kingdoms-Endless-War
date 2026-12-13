import {
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  PlaneGeometry,
  type Scene,
  Vector3,
} from 'three';
import { ELEVATION } from './motion';

// A full pool can merge drops, so the value can change without the slot changing.
export const CRYSTALS = [
  { key: 'xp-sky', size: 1, glow: '#00ceff', light: 0x8affff, body: 0x03cbff, deep: 0x1351ef, shade: 0x122677 },
  { key: 'xp-jade', size: 1.14, glow: '#0affac', light: 0xc1ffcf, body: 0x06f798, deep: 0x039474, shade: 0x053556 },
  { key: 'xp-royal', size: 1.32, glow: '#ca64ff', light: 0xffd9ff, body: 0xe970ff, deep: 0x8031f5, shade: 0x330783 },
] as const;

export const crystalTier = (xp: number) => (xp >= 6 ? 2 : xp > 1 ? 1 : 0);
type Tier = ReturnType<typeof crystalTier>;
export const crystalHeight = (tier: Tier, phase: number) => CRYSTALS[tier].size * (16 + Math.sin(phase) * 1.8);
type Point = [number, number, number];
const pearl = 0xfaffff,
  gold = 0xffbe28,
  honey = 0xaa430d,
  gleam = 0xfff9b2;

/** Flat facets and a gilded lotus cup. The colour comes from the cut, even in the shade of a roof. */
export function crystalGeometry(tier: Tier): BufferGeometry {
  const { light, body, deep, shade } = CRYSTALS[tier];
  const positions: number[] = [];
  const colors: number[] = [];
  const color = new Color();
  function facet(a: Point, b: Point, c: Point, x: number, y: number, z: number) {
    positions.push(...a, ...b, ...c);
    for (const hex of [x, y, z]) {
      color.setHex(hex);
      colors.push(color.r, color.g, color.b);
    }
  }
  const step = Math.PI / 3;
  const point = (i: number, radius: number, height: number): Point => [Math.sin(step * i) * radius, height, Math.cos(step * i) * radius];
  const top: Point = [0, 12.4, 0],
    tip: Point = [0, -11.3, 0];
  for (let i = 0; i < 6; i++) {
    const a = point(i, 8.4, 3.1),
      b = point(i + 1, 8.4, 3.1);
    const c = point(i, 6.9, -3.8),
      d = point(i + 1, 6.9, -3.8);
    const bright = i % 2 === 0;
    facet(top, a, b, pearl, bright ? light : body, bright ? body : deep);
    facet(a, b, c, bright ? pearl : deep, bright ? light : body, bright ? body : shade);
    facet(b, c, d, bright ? body : light, deep, bright ? shade : body);
    facet(tip, c, d, shade, bright ? body : deep, light);
    // The larger stones grow an extra ring of prism points above the gold.
    if (tier && i % 2 === 0) {
      const end = point(i, tier === 2 ? 11.6 : 10.3, tier === 2 ? 7 : 3.9);
      const ridge = point(i, 9.3, -3.8);
      facet(tip, ridge, end, shade, body, pearl);
      facet(point(i + 0.46, 7.7, -4), ridge, end, deep, light, pearl);
    }
    const base = point(i + 0.5, 5.8, -7.2);
    const next = point(i - 0.5, 5.8, -7.2);
    const fold = point(i, 6.7, -6.8);
    const petal = point(i, 8.3 + tier * 1.23, -3.9 + tier * 1.7);
    facet(tip, next, fold, honey, gold, gleam);
    facet(tip, base, fold, honey, honey, gold);
    facet(next, fold, petal, gold, gleam, gleam);
    facet(base, fold, petal, honey, gold, gleam);
    if (tier === 2) {
      const peak = point(i + 0.5, 6.3, 8.8);
      facet(a, peak, point(i + 0.5, 7.8, 4.8), honey, gleam, gold);
      facet(b, peak, point(i + 0.5, 7.8, 4.8), gold, gleam, honey);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  return geometry;
}

function shimmer(glow: string): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const c = canvas.getContext('2d')!;
  const light = c.createRadialGradient(64, 64, 17, 64, 64, 64);
  light.addColorStop(0, glow + '00');
  light.addColorStop(0.31, glow + '5c');
  light.addColorStop(1, glow + '00');
  c.fillStyle = light;
  c.fillRect(0, 0, 128, 128);
  c.shadowColor = glow;
  c.shadowBlur = 6;
  c.fillStyle = '#ffffff';
  c.fill(
    new Path2D('M41 20 Q43 37 55 38 Q43 40 41 56 Q39 40 27 38 Q39 36 41 20 M91 65 L94 74 L101 76 L94 78 L91 87 L89 78 L82 76 L89 74 Z'),
  );
  return new CanvasTexture(canvas);
}

/** The renderer and offline exporter share the same model, lens angle and sparkle. */
export class Crystals {
  private readonly turn = new Matrix4();
  private readonly size = new Vector3();
  private readonly matrix = new Matrix4();
  private readonly batches;

  constructor(scene: Scene, capacity: number) {
    this.batches = CRYSTALS.map(({ glow }, index) => {
      const jewel = new InstancedMesh(
        crystalGeometry(index as Tier),
        new MeshBasicMaterial({ vertexColors: true, side: DoubleSide }),
        capacity,
      );
      const shine = new InstancedMesh(
        new PlaneGeometry(44, 44),
        new MeshBasicMaterial({
          map: shimmer(glow),
          transparent: true,
          depthWrite: false,
        }),
        capacity,
      );
      jewel.frustumCulled = shine.frustumCulled = false;
      jewel.count = shine.count = 0;
      scene.add(jewel, shine);
      return { jewel, shine };
    });
  }

  begin(): void {
    for (const batch of this.batches) batch.jewel.count = batch.shine.count = 0;
  }

  add(tier: Tier, x: number, z: number, phase: number, magnet: boolean): void {
    const { jewel, shine } = this.batches[tier]!;
    const scale = CRYSTALS[tier].size;
    const y = crystalHeight(tier, phase) + (magnet ? 7 : 0);
    // Keep the long axis visible from above as the prism rotates around it.
    this.turn.makeRotationY(phase * 0.54);
    this.matrix
      .makeRotationX(-ELEVATION + 0.18)
      .multiply(this.turn)
      .scale(this.size.setScalar(scale))
      .setPosition(x, y, z);
    jewel.setMatrixAt(jewel.count++, this.matrix);
    const pulse = scale * (1 + Math.cos(phase * 1.8) * 0.1 + (magnet ? 0.18 : 0));
    this.matrix
      .makeRotationX(-ELEVATION)
      .scale(this.size.setScalar(pulse))
      .setPosition(x, y + 9 * scale, z + 8.4 * scale);
    shine.setMatrixAt(shine.count++, this.matrix);
  }

  flush(): void {
    for (const { jewel, shine } of this.batches) {
      jewel.visible = shine.visible = jewel.count > 0;
      if (jewel.count) jewel.instanceMatrix.needsUpdate = shine.instanceMatrix.needsUpdate = true;
    }
  }
}
