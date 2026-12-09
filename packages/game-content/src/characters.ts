import type { CharacterDef, PlayerStats } from '@tks/game-core';

const baseStats: PlayerStats = {
  maxHp: 100,
  moveSpeed: 160,
  might: 1,
  area: 1,
  cooldown: 1,
  pickupRadius: 70,
  armor: 0,
  regen: 0,
};

/** Generals with finished idle/attack animations; the rest stay defined but hidden until their art is redone. */
const READY = new Set(['guan-yu', 'zhao-yun', 'liu-bei', 'zhang-fei', 'zhuge-liang']);

const shu = (def: Omit<CharacterDef, 'faction' | 'playable'>): CharacterDef => ({ ...def, faction: 'shu', playable: READY.has(def.id) });

export const characters: Record<string, CharacterDef> = {
  'guan-yu': shu({
    id: 'guan-yu',
    name: 'Guan Yu',
    title: 'God of War',
    role: 'warrior',
    description: 'Spins the Green Dragon Crescent Blade in a full circle. Excels at area damage.',
    startingWeapon: 'green-dragon-blade',
    stats: { ...baseStats, maxHp: 130, armor: 1, might: 1.1 },
    sprite: 'char-guan-yu',
  }),
  'zhang-fei': shu({
    id: 'zhang-fei',
    name: 'Zhang Fei',
    title: 'Match for Ten Thousand',
    role: 'warrior',
    description: 'Slow, crushing sweeps of the Serpent Spear that hurl enemies away. Very tough.',
    startingWeapon: 'serpent-spear',
    stats: { ...baseStats, maxHp: 150, moveSpeed: 150, armor: 2, might: 1.15 },
    sprite: 'char-zhang-fei',
  }),
  'liu-bei': shu({
    id: 'liu-bei',
    name: 'Liu Bei',
    title: 'Benevolent Lord',
    role: 'warrior',
    description: 'Rapid twin-sword whirls. Recovers health and draws in experience from afar.',
    startingWeapon: 'phoenix-twin-swords',
    stats: { ...baseStats, maxHp: 110, regen: 0.4, pickupRadius: 100 },
    sprite: 'char-liu-bei',
  }),
  'zhao-yun': shu({
    id: 'zhao-yun',
    name: 'Zhao Yun',
    title: 'Dragon of Changshan',
    role: 'lancer',
    description: 'Fast and relentless. Piercing spear thrusts cut through enemy lines.',
    startingWeapon: 'dragon-spear',
    stats: { ...baseStats, moveSpeed: 190 },
    sprite: 'char-zhao-yun',
  }),
  'ma-chao': shu({
    id: 'ma-chao',
    name: 'Ma Chao',
    title: 'Splendid Horseman',
    role: 'lancer',
    description: 'Swift cavalry general. Long-reaching White Lion Spear sweeps all around him.',
    startingWeapon: 'white-lion-spear',
    stats: { ...baseStats, moveSpeed: 185, might: 1.05 },
    sprite: 'char-ma-chao',
  }),
  'huang-zhong': shu({
    id: 'huang-zhong',
    name: 'Huang Zhong',
    title: 'Veteran Archer',
    role: 'archer',
    description: 'Powerful long-range arrows at the nearest enemy, piercing through ranks.',
    startingWeapon: 'falcon-bow',
    stats: { ...baseStats, maxHp: 95, moveSpeed: 150, might: 1.2 },
    sprite: 'char-huang-zhong',
  }),
  'zhuge-liang': shu({
    id: 'zhuge-liang',
    name: 'Zhuge Liang',
    title: 'Sleeping Dragon',
    role: 'strategist',
    description: 'Gusts from the feather fan pierce and blast enemies back. Fragile but controls the field.',
    startingWeapon: 'feather-fan',
    stats: { ...baseStats, maxHp: 85, area: 1.15, cooldown: 0.9 },
    sprite: 'char-zhuge-liang',
  }),
};
