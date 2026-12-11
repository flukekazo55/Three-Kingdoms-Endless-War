import type { PassiveDef } from '@tks/game-core';

export const passives: Record<string, PassiveDef> = {
  'war-drum': { id: 'war-drum', name: 'War Drum', description: '+10% damage', stat: 'might', perLevel: 0.1, maxLevel: 5 },
  'swift-horse': {
    id: 'swift-horse',
    name: 'Swift Horse',
    description: '+12 px/s move speed',
    stat: 'moveSpeed',
    perLevel: 12,
    maxLevel: 5,
  },
  'iron-armor': { id: 'iron-armor', name: 'Iron Armor', description: '+1 armor', stat: 'armor', perLevel: 1, maxLevel: 5 },
  'jade-seal': { id: 'jade-seal', name: 'Jade Seal', description: '+20 max HP', stat: 'maxHp', perLevel: 20, maxLevel: 5 },
  'art-of-war': {
    id: 'art-of-war',
    name: 'Art of War',
    description: '-8% weapon cooldown',
    stat: 'cooldown',
    perLevel: -0.08,
    maxLevel: 5,
  },
  banner: { id: 'banner', name: 'Battle Banner', description: '+10% attack area', stat: 'area', perLevel: 0.1, maxLevel: 5 },
  ginseng: { id: 'ginseng', name: 'Ginseng', description: '+0.3 HP regen / s', stat: 'regen', perLevel: 0.3, maxLevel: 5 },
  lodestone: { id: 'lodestone', name: 'Lodestone', description: '+20 px pickup range', stat: 'pickupRadius', perLevel: 20, maxLevel: 5 },
};
