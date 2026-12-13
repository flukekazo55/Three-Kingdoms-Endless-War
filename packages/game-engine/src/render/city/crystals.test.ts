import { describe, expect, it } from 'vitest';
import { CRYSTALS, crystalGeometry, crystalTier } from './crystals';

describe('experience crystals', () => {
  it('changes the cut and fallback texture as the same drop accumulates XP', () => {
    const key = (value: number) => CRYSTALS[crystalTier(value)].key;
    expect([1, 2, 5, 6, 100].map(key)).toEqual(['xp-sky', 'xp-jade', 'xp-jade', 'xp-royal', 'xp-royal']);
  });

  it('has distinct silhouettes at each tier even without colour', () => {
    let width = 0;
    for (const tier of [0, 1, 2] as const) {
      const shape = crystalGeometry(tier);
      const vertices = shape.getAttribute('position');
      expect(vertices.count).toBe(shape.getAttribute('color').count);
      expect(vertices.array.every(Number.isFinite)).toBe(true);
      shape.computeBoundingBox();
      const next = shape.boundingBox!.max.x - shape.boundingBox!.min.x;
      expect(next).toBeGreaterThan(width);
      width = next;
      shape.dispose();
    }
  });
});
