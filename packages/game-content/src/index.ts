import type { ContentDB } from '@tks/game-core';
import { characters } from './characters';
import { enemies } from './enemies';
import { passives } from './passives';
import { stages } from './stages';
import { weapons } from './weapons';

export const content: ContentDB = {
  characters,
  weapons,
  passives,
  enemies,
  stages,
  emergencyItem: { name: 'Smoke Bomb', nearbyEnemies: 8, radius: 145, cooldown: 45, knockback: 900, guard: 2 },
  progression: { xpBase: 5, xpLinear: 5.5, xpExponent: 1.1, maxWeapons: 4, choicesPerLevel: 3, healChoiceAmount: 30 },
};

export const DEFAULT_STAGE_ID = 'yellow-turban';

export { default as taoyuanLayout } from './taoyuan-layout.json';
