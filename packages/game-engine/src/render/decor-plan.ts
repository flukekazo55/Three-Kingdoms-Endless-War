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

type Template = 'meadow' | 'orchard' | 'village' | 'gate';
type Landmark = readonly [key: string, x: number, y: number, flip?: boolean];

// Taoyuan's gates and roadside settlements anchor the layout across runs.
const LANDMARKS: readonly Landmark[] = [
  // Stone square with angled shopfronts, a guardian and staggered garden edges.
  ['prop-house', -328, -65],
  ['prop-house-jade', 312, -58],
  ['prop-house-jade', -525, -162],
  ['prop-tree-round', -429, -47],
  ['prop-tree-round', 339, 30],
  ['prop-tree-peach', 416, -156],
  ['prop-bamboo', 211, -170, true],
  ['prop-stone-guardian', -184, 82],
  ['prop-lantern-post', 183, 91, true],
  ['prop-lantern-post', -332, 29],
  ['prop-market-cart', -336, 142],
  ['prop-market-cart', 319, 158, true],
  ['prop-jar', -270, 123],
  ['prop-jar', 263, 161],
  ['prop-well', 432, -114],
  ['prop-lantern-post', 511, -120, true],
  // East gate and its rice fields
  ['prop-gate', 665, 45],
  ['prop-banner', 504, 84],
  ['prop-banner', 824, 123, true],
  ['prop-bamboo', 801, -5, true],
  ['prop-fence', 594, 167],
  ['prop-fence', 725, 214],
  ['prop-hay', 681, 444],
  ['prop-house', 1240, 256],
  ['prop-tree-round', 1330, 303],
  ['prop-lantern-post', 1190, 385],
  ['prop-house-jade', 1845, 750],
  // West orchard and farm road
  ['prop-tree-peach', -486, 89],
  ['prop-tree-peach', -587, 95, true],
  ['prop-tree-peach', -533, -40],
  ['prop-tree-peach', -745, 215],
  ['prop-tree-peach', -825, 171, true],
  ['prop-tree-round', -889, 311],
  ['prop-market-cart', -467, 281, true],
  ['prop-fence', -733, 483],
  ['prop-well', -1003, 451],
  ['prop-house', -1110, 514, true],
  ['prop-pine', -1215, 550],
  ['prop-house-jade', -1696, 790],
  ['prop-lantern-post', -1689, 984],
  // Northern passes and south fields
  ['prop-gate', -601, -663, true],
  ['prop-bamboo', -437, -673],
  ['prop-pine', -722, -686],
  ['prop-pine', -735, -795, true],
  ['prop-banner', -468, -545],
  ['prop-house-jade', -931, -1034],
  ['prop-tree-peach', -1458, -1410],
  ['prop-gate', 492, -781],
  ['prop-lantern-post', 404, -738],
  ['prop-pine', 635, -789, true],
  ['prop-pine', 659, -875],
  ['prop-house', 1125, -1270],
  ['prop-bamboo', 1239, -1230, true],
  ['prop-fence', -143, 458],
  ['prop-well', -159, 389],
  ['prop-hay', -365, 549],
  ['prop-market-cart', 193, 625],
  ['prop-house-jade', 515, 829, true],
  ['prop-tree-round', 570, 843],
];

/** Mixes chunk coords into the run seed so a run's scenery is reproducible but varied. Visual only: separate from the sim's Rng. */
function chunkRng(cx: number, cy: number, seed: number): Rng {
  let h = (seed ^ Math.imul(cx, 0x9e3779b1) ^ Math.imul(cy, 0x85ebca77)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  return new Rng(h ^ (h >>> 13));
}

export function templateFor(cx: number, cy: number, rng: Rng): Template {
  const r = rng.next();
  if (Math.abs(cx) <= 2 && Math.abs(cy) <= 2) return 'meadow';
  return r < 0.47 ? 'meadow' : r < 0.7 ? 'orchard' : r < 0.89 ? 'village' : 'gate';
}

export function planChunk(cx: number, cy: number, seed: number): DecorItem[] {
  const rng = chunkRng(cx, cy, seed);
  const ox = cx * CHUNK;
  const oy = cy * CHUNK;
  const out: DecorItem[] = [];
  const add = (key: string, x: number, y: number, tall: boolean) => out.push({ key, x: ox + x, y: oy + y, tall, flip: rng.next() < 0.5 });
  const template = templateFor(cx, cy, rng);

  const decals = 10 + rng.int(6);
  for (let i = 0; i < decals; i++) {
    const key = rng.next() < 0.7 ? 'decal-flowers' : 'decal-stones';
    const x = rng.range(40, CHUNK - 40);
    const y = rng.range(40, CHUNK - 40);
    // Keep meadow clutter off the fieldstone courtyard.
    if (((ox + x) / 375) ** 2 + ((oy + y) / 235) ** 2 >= 1) add(key, x, y, false);
  }

  for (const [key, x, y, flip = false] of LANDMARKS) {
    if (x >= ox && x < ox + CHUNK && y >= oy && y < oy + CHUNK) out.push({ key, x, y, tall: true, flip });
  }

  if (template === 'orchard') {
    const x = rng.range(155, CHUNK - 330);
    const y = rng.range(215, CHUNK - 330);
    add('prop-tree-peach', x, y, true);
    add('prop-tree-peach', x + 92, y + 65, true);
    add('prop-tree-round', x + 155, y - 54, true);
    add('prop-bamboo', x + 257, y + 75, true);
    add('prop-well', x + 163, y + 130, true);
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
  } else if (template === 'gate') {
    const gx = CHUNK / 2;
    const gy = CHUNK / 2;
    add('prop-gate', gx, gy, true);
    for (const dx of [-170, -120, 120, 170]) add('prop-banner', gx + dx, gy + 40, true);
    for (let i = -3; i <= 3; i++) if (i !== 0) add('decal-path', gx + i * 120, gy + 30, false);
  }
  return out;
}
