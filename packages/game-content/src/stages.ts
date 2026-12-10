import type { StageDef } from '@tks/game-core';

export const stages: Record<string, StageDef> = {
  'yellow-turban': {
    id: 'yellow-turban',
    name: 'Yellow Turban Rebellion',
    description: 'Grassland villages overrun by rebels. Survive until Zhang Jiao shows himself, then defeat him.',
    durationSec: 10 * 60,
    bossId: 'zhang-jiao',
    // five inns: one by the spawn, four a long walk out in different directions
    taverns: {
      spots: [
        { x: 0, y: -110 },
        { x: 1550, y: 650 },
        { x: -1450, y: 900 },
        { x: 950, y: -1500 },
        { x: -1200, y: -1350 },
      ],
      radius: 56,
      healPerSec: 20,
      maxHp: 800,
      damageTakenMultiplier: 3,
      rebuildSec: 30,
    },
    hpGrowthPerMin: 0.12,
    // from/to are fractions of the duration, so a 60 s test run still sees every wave.
    waves: [
      { from: 0, to: 1, enemyId: 'yt-soldier', rate: 1.6 },
      { from: 0.1, to: 1, enemyId: 'yt-soldier', rate: 2.4 },
      { from: 0.25, to: 1, enemyId: 'yt-zealot', rate: 1.5 },
      { from: 0.4, to: 1, enemyId: 'yt-armored', rate: 0.35 },
      { from: 0.6, to: 1, enemyId: 'yt-soldier', rate: 4 },
      { from: 0.8, to: 1, enemyId: 'yt-armored', rate: 0.8 },
    ],
  },
};
