// The garrison, spawn points and solid foundations share one map in both renderers.
export const extent = 1024;
export const groundSize = 2 * (extent + 576);
export const troops = [
  { id: 'guard', sprite: 'enemy-liang-guard', hp: 17, speed: 77, damage: 8, radius: 16, xp: 1, weight: 0.15 },
  { id: 'raider', sprite: 'enemy-liang-raider', hp: 12, speed: 138, damage: 7, radius: 12, xp: 2, weight: 0.04 },
  { id: 'sentinel', sprite: 'enemy-liang-sentinel', hp: 88, speed: 59, damage: 16, radius: 21, xp: 6, weight: 0.76 },
  { id: 'dong-zhuo', sprite: 'boss-dong-zhuo', hp: 4600, speed: 228, damage: 35, radius: 34, xp: 150, weight: 1, boss: true },
];
export const waves = [
  [0, 1, 1.9, 'guard'],
  [0.08, 0.55, 1.1, 'raider'],
  [0.18, 1, 2.1, 'guard'],
  [0.3, 1, 0.42, 'sentinel'],
  [0.55, 1, 2.3, 'raider'],
  [0.65, 1, 3.3, 'guard'],
  [0.8, 1, 0.88, 'sentinel'],
];
export const patrol = [
  [-363, 28, 'guard'],
  [364, 0, 'guard'],
  [0, 352, 'raider'],
  [30, -385, 'guard'],
];
export const slam = { trigger: 211, radius: 315, arc: 160, damage: 70, ring: 258, followDamage: 56, cooldown: 3.65, seconds: 1.2 };
export const pads = [
  [0, -550],
  [-760, -650],
  [760, -650],
  [-785, 810],
  [785, 810],
];
export const landmarks = [
  ['gate', 0, -891],
  ['gate', 0, 945],
  ['hall', 0, 690],
  ['lantern', -128, 680],
  ['lantern', 128, 680],
];
export const buildings = pads.map(([x, y]) => [x, y - 125, 82]);
buildings.push([0, 605, 78]);
for (const d of [-1, 1]) {
  for (const y of [-284, 340]) {
    landmarks.push(['hall', d * 465, y, d > 0], ['standard', d * 304, y + 30, d > 0], ['lantern', d * 601, y + 13]);
    buildings.push([d * 460, y - 85, 80]);
  }
  for (const y of [-420, 0, 462]) landmarks.push(['gate', d * 910, y], ['standard', d * 808, y + 19]);
  for (const y of [-830, 896]) landmarks.push(['standard', d * 205, y], ['pine', d * 550, y]);
  landmarks.push(['shrine', d * 614, 98, d < 0], ['rocks', d * 662, 155], ['standard', d * 214, -170], ['standard', d * 228, 202]);
}
