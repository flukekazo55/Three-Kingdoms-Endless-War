import { content, DEFAULT_STAGE_ID } from '@tks/game-content';
import { describe, expect, it } from 'vitest';
import { CHUNK, planChunk } from './decor-plan';
import layout from './taoyuan-layout.json';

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

  it('keeps the spawn courtyard open and places stable landmarks along its roads', () => {
    const town = [-1, 0].flatMap((cx) => [-1, 0].flatMap((cy) => planChunk(cx, cy, 1)));
    expect(town.some((d) => d.key === 'prop-valley-gate' && d.x > 0)).toBe(true);
    expect(town.some((d) => d.key === 'prop-valley-stall' && d.x < 0)).toBe(true);
    expect(town.some((d) => d.key === 'prop-valley-shrine')).toBe(true);
    const rails = town.filter((d) => d.key === 'prop-valley-bridge-rail');
    expect(rails).toHaveLength(2);
    expect(rails[0]!.x).toBe(rails[1]!.x);
    expect(rails[0]!.y).toBeLessThan(rails[1]!.y);
    expect(town.every((d) => Math.hypot(d.x, d.y) >= 150)).toBe(true);
    expect(planChunk(0, 0, 1)).toEqual(planChunk(0, 0, 42));
  });

  it('aligns the Blender inn anchors with the playable healing spots', () => {
    const taverns = content.stages[DEFAULT_STAGE_ID]!.taverns!;
    expect(layout.inns).toEqual(taverns.spots.map(({ x, y }) => [x, y - taverns.radius + 10]));
  });

  it('uses village, gate and orchard dressing in the outskirts', () => {
    const keys = new Set<string>();
    for (let cx = 2; cx < 30; cx++) for (const d of planChunk(cx, 5, 1)) keys.add(d.key);
    expect(keys.has('prop-valley-gate')).toBe(true);
    expect(keys.has('prop-valley-lantern')).toBe(true);
    expect(keys.has('prop-valley-shrine')).toBe(true);
    expect([...keys].some((k) => k.startsWith('prop-valley-house'))).toBe(true);
  });
});
