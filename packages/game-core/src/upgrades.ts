import type { Rng } from '@tks/shared';
import { weaponMaxLevel } from './rules';
import type { ContentDB, WeaponDef } from './types';

export type UpgradeChoice =
  | { kind: 'weapon-new'; id: string; title: string; description: string }
  | { kind: 'weapon-level'; id: string; title: string; description: string; nextLevel: number }
  | { kind: 'passive'; id: string; title: string; description: string; nextLevel: number }
  | { kind: 'heal'; id: 'heal'; title: string; description: string };

export interface UpgradeOwnership {
  weapons: ReadonlyMap<string, number>; // id -> level
  passives: ReadonlyMap<string, number>;
}

function weaponDescription(content: ContentDB, weapon: WeaponDef): string {
  const recipe = weapon.evolution;
  if (!recipe) return weapon.description;
  return `${weapon.description} Evolve at Lv ${weaponMaxLevel(weapon)} with ${content.passives[recipe.requiresPassive]?.name ?? recipe.requiresPassive}.`;
}

/** Builds every currently valid upgrade, then picks up to `count` distinct ones at random. */
export function rollUpgradeChoices(
  content: ContentDB,
  owned: UpgradeOwnership,
  rng: Rng,
  count = content.progression.choicesPerLevel,
): UpgradeChoice[] {
  const pool: UpgradeChoice[] = [];

  for (const [id, level] of owned.weapons) {
    const def = content.weapons[id];
    if (def && level < weaponMaxLevel(def)) {
      pool.push({
        kind: 'weapon-level',
        id,
        title: `${def.name} Lv ${level + 1}`,
        description: weaponDescription(content, def),
        nextLevel: level + 1,
      });
    }
  }
  if (owned.weapons.size < content.progression.maxWeapons) {
    for (const def of Object.values(content.weapons)) {
      if (!owned.weapons.has(def.id) && def.offered !== false) {
        pool.push({ kind: 'weapon-new', id: def.id, title: `New: ${def.name}`, description: weaponDescription(content, def) });
      }
    }
  }
  for (const def of Object.values(content.passives)) {
    const level = owned.passives.get(def.id) ?? 0;
    if (level < def.maxLevel) {
      pool.push({ kind: 'passive', id: def.id, title: `${def.name} Lv ${level + 1}`, description: def.description, nextLevel: level + 1 });
    }
  }

  // Partial Fisher-Yates: first `count` entries become the random picks.
  const n = Math.min(count, pool.length);
  for (let i = 0; i < n; i++) {
    const j = i + rng.int(pool.length - i);
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  const picks = pool.slice(0, n);
  if (picks.length === 0) {
    const amount = content.progression.healChoiceAmount;
    picks.push({ kind: 'heal', id: 'heal', title: 'Field Rations', description: `Restore ${amount} HP` });
  }
  return picks;
}
