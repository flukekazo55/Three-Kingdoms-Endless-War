// Additional content for the 3D campaign. Append gear to keep all existing item IDs stable.
export const cao = {
  id: 'cao-cao',
  faction: 'Wei',
  name: 'Cao Cao',
  sprite: 'char-cao-cao',
  playable: true,
  startingWeapon: 'seven-star-sword',
  stats: { maxHp: 105, moveSpeed: 170, might: 1, area: 1, cooldown: 1, pickupRadius: 155, armor: 1 },
  signature: { kind: 'stillDamage', multiplier: 1.25 },
  signatureDescription: 'Wei Command: +25% weapon damage while standing still.',
  ultimate: { name: 'Glacial Crown', cooldown: 30, damage: 96, radius: 260, arcDeg: 360, knockback: 500, magnet: true },
};

const blade = {
  id: cao.startingWeapon,
  name: 'Seven-Star Sword',
  effect: 'frost',
  kind: 'projectile',
  base: { damage: 16, cooldown: 1, area: 32, speed: 460, pierce: 5, count: 1, knockback: 175, lifetime: 0.96 },
  levels: [{ damage: 5 }, { area: 6 }, { pierce: 3 }, { cooldown: -0.12 }, { damage: 9 }, { area: 6 }, { damage: 8 }],
  evolution: { into: 'glacial-star-blade', requiresPassive: 'jade-seal' },
};

export const weiGear = [
  blade,
  {
    id: blade.evolution.into,
    name: 'Glacial Star Blade',
    effect: blade.effect,
    kind: blade.kind,
    offered: false,
    base: { ...blade.base, damage: 44, cooldown: 0.8, area: 45, count: 3, pierce: 10, knockback: 260 },
    levels: [],
  },
];
