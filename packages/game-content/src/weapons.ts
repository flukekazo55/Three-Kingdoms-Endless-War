import type { WeaponDef, WeaponStats } from '@tks/game-core';

const zero: WeaponStats = { damage: 0, cooldown: 1, area: 0, arcDeg: 0, speed: 0, pierce: 0, count: 1, knockback: 0, lifetime: 0 };

/** Melee weapons spin a full 360° around the general (arcDeg 360), so levels add damage, reach and speed instead of extra swings. */
const spin = (stats: Partial<WeaponStats>): WeaponStats => ({ ...zero, arcDeg: 360, ...stats });

export const weapons: Record<string, WeaponDef> = {
  'green-dragon-blade': {
    id: 'green-dragon-blade',
    name: 'Green Dragon Crescent Blade',
    description: 'Spins the great blade in a full circle around you.',
    kind: 'arc',
    sprite: 'weapon-green-dragon-blade',
    base: spin({ damage: 14, cooldown: 1.2, area: 125, knockback: 260 }), // the ring art fills its frame, so area = ring size
    levels: [
      { damage: 6 },
      { area: 15 },
      { damage: 8 },
      { cooldown: -0.15 },
      { damage: 10, area: 15 },
      { cooldown: -0.15 },
      { damage: 14 },
    ],
  },
  'serpent-spear': {
    id: 'serpent-spear',
    name: 'Serpent Spear',
    description: 'Slow, heavy spinning sweep with huge knockback.',
    kind: 'arc',
    sprite: 'weapon-serpent-spear',
    evolvedFx: 'ring', // the ring art fills its frame, so the default effectScale (1) matches the hit area
    base: spin({ damage: 20, cooldown: 1.5, area: 105, knockback: 380 }),
    levels: [{ damage: 8 }, { area: 15 }, { damage: 10 }, { cooldown: -0.2 }, { damage: 12 }, { area: 20 }, { damage: 16 }],
  },
  'phoenix-twin-swords': {
    id: 'phoenix-twin-swords',
    name: 'Imperial Phoenix Twin Swords',
    description: 'Quick twin-blade whirl around you.',
    kind: 'arc',
    sprite: 'weapon-phoenix-twin-swords',
    effectScale: 1.125, // the ring is drawn small inside its frame; this lines it up with the hit area
    evolvedFx: 'ring',
    base: spin({ damage: 8, cooldown: 0.6, area: 90, knockback: 120 }),
    levels: [{ damage: 3 }, { cooldown: -0.08 }, { area: 12 }, { damage: 4 }, { cooldown: -0.08 }, { damage: 5, area: 10 }, { damage: 6 }],
  },
  'white-lion-spear': {
    id: 'white-lion-spear',
    offered: false, // no GIF effect yet: offer once its art lands
    name: 'White Lion Spear',
    description: 'Long-reaching spinning spear sweep.',
    kind: 'arc',
    sprite: 'weapon-white-lion-spear',
    base: spin({ damage: 12, cooldown: 0.95, area: 115, knockback: 200 }),
    levels: [{ damage: 5 }, { area: 15 }, { cooldown: -0.12 }, { damage: 6 }, { area: 15 }, { damage: 8 }, { cooldown: -0.12 }],
  },
  'dragon-spear': {
    id: 'dragon-spear',
    name: 'Silver Dragon Spear',
    description: 'Fast thrusts at the nearest enemy that pierce through several foes.',
    kind: 'projectile',
    sprite: 'weapon-silver-dragon-spear',
    effectScale: 0.6, // full flight length looked oversized
    base: { ...zero, damage: 10, cooldown: 0.8, area: 10, speed: 520, pierce: 3, knockback: 120, lifetime: 0.6 },
    levels: [{ pierce: 1 }, { damage: 5 }, { count: 1 }, { speed: 120, pierce: 2 }, { cooldown: -0.15 }, { damage: 8 }, { count: 1 }],
  },
  'falcon-bow': {
    id: 'falcon-bow',
    name: 'Heavenly Falcon Bow',
    description: 'Powerful arrows at the nearest enemy, piercing through ranks.',
    kind: 'projectile',
    sprite: 'fx-arrow', // own key: weapon effects are looked up by sprite, and the crossbow uses fx-bolt
    effectScale: 0.18, // the arrow GIF stretched over its ~900 px flight was a spear-sized streak
    base: { ...zero, damage: 18, cooldown: 1, area: 9, speed: 750, pierce: 2, knockback: 90, lifetime: 1.2 },
    levels: [{ damage: 6 }, { count: 1 }, { pierce: 1 }, { cooldown: -0.15 }, { damage: 8 }, { count: 1 }, { pierce: 2 }],
  },
  'feather-fan': {
    id: 'feather-fan',
    name: 'Celestial White Feather Fan',
    description: 'Gusts of wind that push enemies back.',
    kind: 'projectile',
    sprite: 'fx-wind',
    effectScale: 0.6, // the gust over its full 392 px flight looked oversized
    base: { ...zero, damage: 8, cooldown: 1.2, area: 22, speed: 280, pierce: 6, knockback: 420, lifetime: 1.4 },
    levels: [{ damage: 4 }, { area: 6 }, { count: 1 }, { knockback: 120, pierce: 3 }, { cooldown: -0.2 }, { damage: 6 }, { count: 1 }],
  },
  'repeating-crossbow': {
    id: 'repeating-crossbow',
    offered: false, // no GIF effect yet: offer once its art lands
    name: 'Repeating Crossbow',
    description: 'Fires bolts at the nearest enemy.',
    kind: 'projectile',
    sprite: 'fx-bolt',
    base: { ...zero, damage: 9, cooldown: 0.9, area: 8, speed: 600, pierce: 1, knockback: 60, lifetime: 1.1 },
    levels: [{ count: 1 }, { damage: 4 }, { cooldown: -0.15 }, { count: 1 }, { pierce: 1 }, { damage: 6 }, { count: 1 }],
  },
};

const evolutions: [string, string, string, string, Partial<WeaponStats>][] = [
  ['green-dragon-blade', 'banner', 'azure-dragon-blade', 'Azure Dragon Blade', { damage: 28, area: 48 }],
  ['serpent-spear', 'iron-armor', 'thunder-serpent', 'Thunder Serpent Spear', { damage: 32, area: 30, knockback: 290 }],
  ['phoenix-twin-swords', 'ginseng', 'immortal-phoenix', 'Immortal Phoenix Swords', { damage: 14, area: 25, cooldown: -0.08 }],
  ['white-lion-spear', 'swift-horse', 'white-lion-fang', 'White Lion Fang', { damage: 22, area: 35, cooldown: -0.1 }],
  ['dragon-spear', 'swift-horse', 'silver-dragon-fang', 'Silver Dragon Fang', { damage: 18, count: 2, pierce: 4 }],
  ['falcon-bow', 'war-drum', 'sunpiercer-bow', 'Sunpiercer Bow', { damage: 25, count: 2, speed: 100 }],
  ['feather-fan', 'art-of-war', 'eight-gates-fan', 'Eight Gates Fan', { damage: 12, area: 12, knockback: 250, count: 2 }],
  ['repeating-crossbow', 'lodestone', 'starfall-crossbow', 'Starfall Crossbow', { damage: 14, pierce: 4, count: 2 }],
];

for (const [sourceId, requiresPassive, into, name, bonus] of evolutions) {
  const source = weapons[sourceId]!;
  const base = { ...source.base };
  for (const delta of [...source.levels, bonus]) {
    for (const key of Object.keys(delta) as (keyof WeaponStats)[]) base[key] += delta[key]!;
  }
  weapons[into] = { ...source, id: into, name, base, description: `Evolution of ${source.name}.`, levels: [], offered: false };
  source.evolution = { requiresPassive, into };
}
