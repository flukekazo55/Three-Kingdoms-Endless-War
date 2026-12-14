import { content } from '@tks/game-content';
import { type BufferGeometry, InstancedMesh, Scene } from 'three';
import { describe, expect, it } from 'vitest';
import { Drapery } from './drapery';
import { COSTUMES, Model } from './model';
import { LegPose, Motion, turnDelta } from './motion';
import { pose } from './pose';

describe('city movement', () => {
  it('interpolates the same stride between ticks regardless of refresh rate', () => {
    const walk = (samples: number) => {
      const m = new Motion();
      m.update(0, 1, 0, 0, 0, 1, 0);
      for (let i = 1; i <= 20; i++) {
        m.snapshot(2 * i - 2, 0);
        for (let j = 1; j <= samples; j++) m.update(1 / (60 * samples), j / samples, 2 * i, 0, Math.PI / 2, 1, 0);
      }
      return m;
    };
    const full = walk(1);
    const half = walk(2);
    expect(half.x).toBe(40);
    expect(half.gait).toBeGreaterThan(0.98);
    expect(half.stride).toBeCloseTo(full.stride);
    expect(half.yaw).toBeCloseTo(full.yaw);
    half.snapshot(40, 0);
    half.update(0, 1, 48, 0, 0, 1, 0);
    expect(half.x).toBe(40);
    expect(half.stride).toBeCloseTo(full.stride);
    half.update(0.3, 1, 40, 0, 0, 1, 0);
    expect(half.gait).toBeLessThan(0.01);
  });

  it('turns the short way across north and never slides a recycled slot across the city', () => {
    expect(turnDelta(Math.PI - 0.1, -Math.PI + 0.1)).toBeCloseTo(0.2);
    const m = new Motion();
    m.update(0.01, 1, 0, 0, 0, 1, 1);
    m.update(0.01, 0.5, -125, 250, 2, 1, 1);
    expect([m.x, m.z, m.yaw, m.gait]).toEqual([-125, 250, 2, 0]);
  });

  it('plants one foot while the opposite knee lifts', () => {
    const leg = new LegPose();
    const heel = (phase: number) => {
      leg.solve(phase, 1, 25);
      return 25 - 12 * (Math.cos(leg.hip) + Math.cos(leg.hip + leg.knee));
    };
    expect(heel(1.5 * Math.PI)).toBeCloseTo(4);
    expect(leg.hip + leg.knee + leg.ankle).toBeCloseTo(0);
    expect(heel(0.5 * Math.PI)).toBeCloseTo(12);
  });

  it('lets the plume and hem move independently from the head and shoulders', () => {
    const model = new Model(new Scene(), 'char-guan-yu', 1);
    const move = new Motion();
    move.gait = 1;
    move.stride = 2;
    pose(model, move, 0.3, false, 0.22, 0.5, true, true);
    expect(model.hem.parent).toBe(model.cape);
    expect(model.plume.parent).toBe(model.head);
    expect(model.hem.rotation.y).toBeLessThan(0);
    expect(model.plume.rotation.y).toBeLessThan(model.hem.rotation.y);
    expect(model.beard.parent).toBe(model.head);
    const angle = model.beard.rotation.y;
    model.flush();
    pose(model, move, 1.3, false, 0.22, 0.5, true, true);
    expect(model.beard.rotation.y).not.toBeCloseTo(angle);
    model.dispose();
  });

  it('lets cloth settle after a turn and freezes the whole wave when the clock stops', () => {
    const run = (hz: number) => {
      const cloth = new Drapery();
      cloth.update(0, Math.PI - 0.5, 0, 0, 0);
      for (let i = 1; i <= hz / 2; i++) {
        const yaw = Math.PI - 0.5 + (i * 4) / hz;
        cloth.update(i / hz, yaw > Math.PI ? yaw - 2 * Math.PI : yaw, 1, 0, 0);
      }
      return cloth;
    };
    const cloth = run(30);
    const fast = run(120);
    expect(cloth.swing).toBeGreaterThan(0.2);
    expect(cloth.swing).toBeCloseTo(fast.swing);
    expect(cloth.lift).toBeCloseTo(fast.lift);
    const frozen = [...cloth.cape.weights];
    cloth.update(0.5, 0, 0, 0, 0);
    expect(cloth.cape.weights).toEqual(frozen);
    cloth.update(0.55, 1.5 - Math.PI, 0, 0, 0);
    expect(cloth.lift).toBeGreaterThan(0.6);
    for (let i = 12; i <= 30; i++) cloth.update(i / 20, 1.5 - Math.PI, 0, 0, 0);
    expect(cloth.lift).toBeCloseTo(0);
    expect(cloth.swing).toBeCloseTo(0);
  });

  it('keeps the hair, coat and cape anchored while their tips ripple independently at rest', () => {
    const scene = new Scene();
    const model = new Model(scene, 'char-zhuge-liang', 1);
    const move = new Motion();
    pose(model, move, 0, false, Infinity, 0, false, true, true);
    model.flush();
    const cloth = model.drapery!;
    const folds = [cloth.hair, cloth.coat, cloth.cape, cloth.ties, cloth.ribbons, cloth.sleeve];
    const before = folds.map((part) => [...part.weights]);
    pose(model, move, 0.15, false, Infinity, 0, false, true, true);
    model.flush();
    for (const [index, part] of folds.entries()) {
      const batch = scene.children.find((m) => m instanceof InstancedMesh && m.morphTargetInfluences === part.weights);
      if (!(batch instanceof InstancedMesh)) throw new Error('Missing fabric mesh');
      expect(batch.morphTexture?.version).toBeGreaterThan(0);
      expect(part.weights).not.toEqual(before[index]);
      const geometry: BufferGeometry = batch.geometry;
      const shapes = geometry.morphAttributes.position!;
      const pinned = (vertex: number) => shapes.every((s) => !s.getX(vertex) && !s.getY(vertex) && !s.getZ(vertex));
      expect(pinned(0)).toBe(true);
      expect(shapes[2]!.array.some((d) => Math.abs(d) > 0.1)).toBe(true);
    }
    expect(cloth.hair.weights).not.toEqual(cloth.cape.weights);
    model.dispose();
  });

  it('gives each general a distinct stance and releases the entire costume when switching', () => {
    const scene = new Scene();
    const poses = new Set<string>();
    for (const def of Object.values(content.characters)) {
      if (!def.playable) continue;
      const model = new Model(scene, def.sprite, 1);
      expect(model.general).toBeDefined();
      pose(model, new Motion(), 0, false, Infinity, 0, false, true, true);
      model.flush();
      const angles = model.arms.flatMap(({ shoulder, elbow, wrist }) => [shoulder.rotation.z, elbow.rotation.x, wrist.rotation.z]);
      poses.add(angles.map((a) => a.toFixed(2)).join(','));
      for (const mesh of scene.children) {
        if (!(mesh instanceof InstancedMesh)) continue;
        const geometry: BufferGeometry = mesh.geometry;
        const position = geometry.getAttribute('position');
        expect(position.count).toBe(geometry.getAttribute('color').count);
        expect(position.array.every(Number.isFinite)).toBe(true);
        for (const group of Object.values(geometry.morphAttributes)) {
          for (const shape of group) expect(shape.array.every(Number.isFinite)).toBe(true);
        }
      }
      model.dispose();
      expect(scene.children).toHaveLength(0);
    }
    expect(poses.size).toBe(Object.values(content.characters).filter((c) => c.playable).length);
  });

  it('poses each shipped model and clears its instances on the next empty frame', () => {
    for (const unit of [...Object.values(content.characters), ...Object.values(content.enemies)]) {
      expect(COSTUMES[unit.sprite]).toBeDefined();
      const scene = new Scene();
      const model = new Model(scene, unit.sprite, 1);
      const move = new Motion();
      move.gait = 1;
      move.stride = 1.3;
      pose(model, move, 1, false, 0.2, 0.6, false, 'startingWeapon' in unit);
      model.flush();
      expect(model.legs[0]!.shin.rotation.x).not.toBeCloseTo(model.legs[1]!.shin.rotation.x);
      expect(model.arms[0]!.shoulder.rotation.x).not.toBeCloseTo(model.arms[1]!.shoulder.rotation.x);
      expect(scene.children.length).toBeGreaterThanOrEqual(14);
      for (const batch of scene.children) {
        expect(batch).toBeInstanceOf(InstancedMesh);
        if (batch instanceof InstancedMesh) {
          expect(batch.count).toBe(1);
          expect(batch.instanceMatrix.array.every(Number.isFinite)).toBe(true);
        }
      }
      model.flush();
      expect(scene.children.every((b) => b instanceof InstancedMesh && b.count === 0)).toBe(true);
    }
  });
});
