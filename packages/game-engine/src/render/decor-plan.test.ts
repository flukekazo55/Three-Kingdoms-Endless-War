import { describe, expect, it } from 'vitest';
import { CHUNK, planChunk } from './decor-plan';

describe('decor plan', () => {
  it('is reproducible from the seed and varies with it', () => {
    expect(planChunk(3, -2, 42)).toEqual(planChunk(3, -2, 42));
    expect(planChunk(3, -2, 42)).not.toEqual(planChunk(3, -2, 43));
  });

  it('keeps every item inside its chunk', () => {
    for (let cx = -4; cx <= 4; cx++) {
      for (let cy = -4; cy <= 4; cy++) {
        for (const d of planChunk(cx, cy, 7)) {
          expect(d.x).toBeGreaterThanOrEqual(cx * CHUNK);
          expect(d.x).toBeLessThan((cx + 1) * CHUNK);
          expect(d.y).toBeGreaterThanOrEqual(cy * CHUNK);
          expect(d.y).toBeLessThan((cy + 1) * CHUNK);
        }
      }
    }
  });

  it('leaves the spawn area free of tall props except a lone tree, and uses every template somewhere', () => {
    const tallAt = (cx: number, cy: number) => planChunk(cx, cy, 1).filter((d) => d.tall);
    expect(tallAt(0, 0).length).toBeLessThanOrEqual(1);
    const keys = new Set<string>();
    for (let cx = 2; cx < 30; cx++) for (const d of planChunk(cx, 5, 1)) keys.add(d.key);
    expect(keys.has('prop-gate')).toBe(true);
    expect(keys.has('prop-banner')).toBe(true);
    expect([...keys].some((k) => k.startsWith('prop-house'))).toBe(true);
  });
});
