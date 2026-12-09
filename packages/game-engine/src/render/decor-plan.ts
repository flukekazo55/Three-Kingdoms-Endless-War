import { Rng } from '@tks/shared';

/** World chunk size in px; each chunk gets one layout template (docs/ENVIRONMENT_CONCEPT.md). */
export const CHUNK = 1024;

export interface DecorItem {
  key: string;
  x: number;
  y: number;
  /** Tall props are depth-sorted with units; flat decals lie under everything. */
  tall: boolean;
  flip: boolean;
}

export type Template = 'open' | 'village' | 'gate';

/** Mixes chunk coords into the run seed so a run's scenery is reproducible but varied. Visual only: separate from the sim's Rng. */
function chunkRng(cx: number, cy: number, seed: number): Rng {
  let h = (seed ^ Math.imul(cx, 0x9e3779b1) ^ Math.imul(cy, 0x85ebca77)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  return new Rng(h ^ (h >>> 13));
}

export function templateFor(cx: number, cy: number, rng: Rng): Template {
  if (Math.abs(cx) <= 1 && Math.abs(cy) <= 1) return 'open'; // the player starts in open ground
  const r = rng.next();
  return r < 0.7 ? 'open' : r < 0.88 ? 'village' : 'gate';
}

export function planChunk(cx: number, cy: number, seed: number): DecorItem[] {
  const rng = chunkRng(cx, cy, seed);
  const ox = cx * CHUNK;
  const oy = cy * CHUNK;
  const out: DecorItem[] = [];
  const add = (key: string, x: number, y: number, tall: boolean) => out.push({ key, x: ox + x, y: oy + y, tall, flip: rng.next() < 0.5 });
  const template = templateFor(cx, cy, rng);

  const decals = 10 + rng.int(6);
  for (let i = 0; i < decals; i++)
    add(rng.next() < 0.7 ? 'decal-flowers' : 'decal-stones', rng.range(40, CHUNK - 40), rng.range(40, CHUNK - 40), false);

  if (template === 'open') {
    if (rng.next() < 0.25)
      add(rng.next() < 0.5 ? 'prop-tree-peach' : 'prop-tree-round', rng.range(150, CHUNK - 150), rng.range(150, CHUNK - 150), true);
  } else if (template === 'village') {
    // one cluster in a corner, leaving the rest of the chunk open for the fight
    const bx = rng.next() < 0.5 ? 200 : CHUNK - 360;
    const by = rng.next() < 0.5 ? 240 : CHUNK - 300;
    add(rng.next() < 0.5 ? 'prop-house' : 'prop-house-jade', bx, by, true);
    add(rng.next() < 0.5 ? 'prop-house' : 'prop-house-jade', bx + 190, by + 60, true);
    add('prop-tree-peach', bx - 110, by + 40, true);
    add(rng.next() < 0.5 ? 'prop-pine' : 'prop-bamboo', bx + 300, by - 10, true);
    add('prop-banner', bx + 90, by + 70, true);
    add('prop-fence', bx + 20, by + 120, true);
    add(rng.next() < 0.5 ? 'prop-hay' : 'prop-jar', bx + 140, by + 130, true);
    for (let i = 0; i < 3; i++) add('decal-path', bx + 40 + i * 110, by + 90, false);
  } else {
    const gx = CHUNK / 2;
    const gy = CHUNK / 2;
    add('prop-gate', gx, gy, true);
    for (const dx of [-170, -120, 120, 170]) add('prop-banner', gx + dx, gy + 40, true);
    for (let i = -3; i <= 3; i++) if (i !== 0) add('decal-path', gx + i * 120, gy + 30, false);
  }
  return out;
}
