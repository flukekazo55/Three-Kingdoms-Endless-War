import type { StageDef } from '@tks/game-core';

export const stages: Record<string, StageDef> = {
  'yellow-turban': {
    id: 'yellow-turban',
    name: 'Yellow Turban Rebellion',
    description: 'Grassland villages overrun by rebels. Survive until Zhang Jiao shows himself, then defeat him.',
    durationSec: 10 * 60,
    bossId: 'zhang-jiao',
    tavern: { x: 0, y: -110, radius: 56, healPerSec: 20 },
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
