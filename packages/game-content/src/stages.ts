import type { StageDef } from '@tks/game-core';
import layout from './taoyuan-layout.json';

// The map anchors are front steps. Keep the foundations behind them and the lanes between shops open.
const foundations = layout.inns.map(([x, y]) => ({ x: x!, y: y! - 94, radius: 91 }));
for (const site of layout.landmarks) {
  if (site.name !== 'hall' && site.name !== 'house') continue;
  const offset = site.name === 'hall' ? 34 : -30;
  foundations.push({ x: site.x + (site.flip ? -offset : offset), y: site.y - 89, radius: 74 });
}

export const stages: Record<string, StageDef> = {
  'yellow-turban': {
    id: 'yellow-turban',
    name: 'Yellow Turban Rebellion',
    foundations,
    patrol: [
      { enemyId: 'yt-soldier', x: -380, y: 61 },
      { enemyId: 'yt-soldier', x: 408, y: 70 },
      { enemyId: 'yt-soldier', x: 14, y: 397 },
    ],
    description: 'Taoyuan’s market streets are overrun by rebels. Survive until Zhang Jiao shows himself, then defeat him.',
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
