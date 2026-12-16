// Keep new campaign-only weapons after the original catalogue and Wei equipment.
export const sun = {
  id: 'sun-jian',
  faction: 'Wu',
  name: 'Sun Jian',
  sprite: 'char-sun-jian',
  playable: true,
  startingWeapon: 'tiger-saber',
  stats: { maxHp: 120, moveSpeed: 176, might: 1, area: 1, cooldown: 1, pickupRadius: 150, armor: 1 },
  signature: { kind: 'movingDamage', multiplier: 1.25 },
  signatureDescription: 'Tiger of Jiangdong: +25% weapon damage while moving.',
  ultimate: { name: 'Five Tigers Charge', cooldown: 26, damage: 85, radius: 500, arcDeg: 64, knockback: 540 },
};

const saber = {
  id: sun.startingWeapon,
  name: 'Tiger Saber',
  effect: 'tiger',
  kind: 'projectile',
  base: { damage: 17, cooldown: 1, area: 32, speed: 500, pierce: 5, count: 1, knockback: 190, lifetime: 0.9 },
  levels: [{ damage: 5 }, { area: 5 }, { pierce: 3 }, { cooldown: -0.12 }, { damage: 8 }, { area: 5 }, { damage: 8 }],
  evolution: { into: 'blazing-tiger', requiresPassive: 'war-drum' },
};

export const wuGear = [
  saber,
  {
    id: saber.evolution.into,
    name: 'Blazing Tiger Saber',
    effect: saber.effect,
    kind: saber.kind,
    offered: false,
    base: { ...saber.base, damage: 64, cooldown: 0.65, area: 55, pierce: 14, knockback: 320 },
    levels: [],
  },
];
