import { describe, expect, it, vi } from 'vitest';
import { Emitter, Rng, clampUnit } from './index';

describe('shared', () => {
  it('Rng is deterministic per seed', () => {
    const a = new Rng(42);
    const b = new Rng(42);
    for (let i = 0; i < 5; i++) expect(a.next()).toBe(b.next());
  });

  it('Emitter delivers and unsubscribes', () => {
    const e = new Emitter<{ hit: number }>();
    const fn = vi.fn();
    const off = e.on('hit', fn);
    e.emit('hit', 3);
    off();
    e.emit('hit', 4);
    expect(fn).toHaveBeenCalledExactlyOnceWith(3);
  });

  it('clampUnit normalizes diagonal input', () => {
    const v = clampUnit({ x: 0, y: 0 }, 1, 1);
    expect(Math.hypot(v.x, v.y)).toBeCloseTo(1);
  });
});
