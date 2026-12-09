import { describe, expect, it } from 'vitest';
import { MemoryStorage } from './storage';

describe('MemoryStorage', () => {
  it('round-trips copies, not references', async () => {
    const s = new MemoryStorage();
    const value = { a: [1] };
    await s.set('k', value);
    value.a.push(2);
    expect(await s.get('k')).toEqual({ a: [1] });
    expect(await s.get('missing')).toBeUndefined();
  });
});
