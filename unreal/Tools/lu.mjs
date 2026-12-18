export const lu = {
  id: 'lu-bu',
  faction: 'Independent',
  name: 'Lu Bu',
  sprite: 'char-lu-bu',
  playable: true,
  startingWeapon: 'sky-halberd',
  stats: { maxHp: 125, moveSpeed: 175, might: 1, area: 1, cooldown: 1, pickupRadius: 150, armor: 1 },
  signature: { kind: 'unrivaled', multiplier: 1.3 },
  signatureDescription: 'Unrivaled: +30% damage with every weapon.',
  ultimate: { name: 'Crimson Storm', cooldown: 28, auraSeconds: 8, speedBonus: 0.45, damageBonus: 0.6 },
};

const halberd = {
  id: lu.startingWeapon,
  name: 'Sky Halberd',
  effect: 'lightning',
  kind: 'projectile',
  base: { damage: 16, cooldown: 1, area: 27, speed: 690, pierce: 6, count: 1, knockback: 135, lifetime: 0.75 },
  levels: [{ damage: 4 }, { pierce: 3 }, { area: 6 }, { cooldown: -0.12 }, { damage: 7 }, { area: 5 }, { damage: 9 }],
  evolution: { into: 'thunder-halberd', requiresPassive: 'swift-horse' },
};

export const luGear = [
  halberd,
  {
    id: halberd.evolution.into,
    name: 'Thunder Halberd',
    effect: halberd.effect,
    kind: halberd.kind,
    offered: false,
    base: { ...halberd.base, damage: 48, cooldown: 0.72, area: 39, pierce: 12, count: 3, knockback: 210 },
    levels: [],
  },
];
