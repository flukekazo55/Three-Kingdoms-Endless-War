import { taoyuanLayout as layout } from '@tks/game-content';
import { Rng } from '@tks/shared';

export const CHUNK = 1024;

export interface DecorItem {
  key: string;
  x: number;
  y: number;
  flip: boolean;
}

/** Mixes chunk coords into the run seed, independently of the simulation RNG. */
function chunkRng(cx: number, cy: number, seed: number): Rng {
  let h = (seed ^ Math.imul(cx, 0x9e3779b1) ^ Math.imul(cy, 0x85ebca77)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  return new Rng(h ^ (h >>> 13));
}

export function planChunk(cx: number, cy: number, seed: number): DecorItem[] {
  const rng = chunkRng(cx, cy, seed);
  const ox = cx * CHUNK;
  const oy = cy * CHUNK;
  const out: DecorItem[] = [];
  const add = (name: string, x: number, y: number) =>
    out.push({ key: `prop-valley-${name}`, x: ox + x, y: oy + y, flip: rng.next() < 0.5 });
  for (const { name, x, y, flip = false } of layout.landmarks) {
    if (x >= ox && x < ox + CHUNK && y >= oy && y < oy + CHUNK) out.push({ key: `prop-valley-${name}`, x, y, flip });
  }
  // The valley tiles already have authored scenery. Seeded groups carry the same kit beyond the river valley.
  if (cx >= -2 && cx <= 1 && cy >= -2 && cy <= 1) return out;

  const x = rng.range(165, CHUNK - 345);
  const y = rng.range(195, CHUNK - 335);
  const style = rng.next();
  if (style < 0.24) {
    add('rocks', x, y);
  } else if (style < 0.59) {
    add('peach', x, y);
    add('peach', x + 94, y + 57);
    add('pine', x + 171, y - 49);
    add('rocks', x + 210, y + 95);
  } else if (style < 0.83) {
    add('house', x, y);
    add('hall', x + 208, y + 53);
    add('stall', x + 112, y + 149);
    add('peach', x - 76, y + 90);
    add('lantern', x + 110, y + 90);
  } else {
    add('gate', x + 106, y);
    add('lantern', x - 11, y + 67);
    add('lantern', x + 221, y + 71);
    add('shrine', x + 275, y - 16);
    add('pine', x + 251, y - 62);
  }
  return out;
}
