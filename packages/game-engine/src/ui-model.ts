import { ART } from '@tks/game-assets';
import type { CharacterDef, ContentDB, PlayerStats, Simulation, UpgradeChoice } from '@tks/game-core';
import type { Avatar, IconRef, LoadoutItem, MenuCharacter } from '@tks/game-ui';

// Positions in the painted sheet stay fixed even if the playable roster is reordered.
const faces = ['guan-yu', 'zhang-fei', 'liu-bei', 'zhao-yun', 'ma-chao', 'huang-zhong', 'zhuge-liang', 'zhang-jiao'];

export function avatarFor(def: CharacterDef): Avatar {
  const index = faces.indexOf(def.id);
  const sheet = ART['general-faces'];
  return index >= 0 && sheet ? { sheet, index } : { still: ART[def.sprite] };
}

// Fallback when a passive has no 3D icon: one Chinese character per stat reads well in a 32 px slot.
const STAT_GLYPH: Record<keyof PlayerStats, string> = {
  might: '力',
  moveSpeed: '速',
  armor: '甲',
  maxHp: '命',
  cooldown: '智',
  area: '旗',
  regen: '参',
  pickupRadius: '磁',
};

export function iconFor(content: ContentDB, id: string): IconRef {
  const w = content.weapons[id];
  // 3D icon (`pnpm icons`) first; a weapon without one falls back to its flat sprite
  if (w)
    return {
      icon: ART[`icon-${id}`] ?? ART[`weapon-${id}`] ?? (w.sprite.startsWith('weapon-') ? ART[w.sprite] : undefined),
      glyph: w.name.charAt(0),
    };
  const p = content.passives[id];
  if (p) return { icon: ART[`icon-${id}`], glyph: STAT_GLYPH[p.stat] };
  return { icon: ART['icon-heal'], glyph: '桃' }; // heal: peach of longevity
}

export const choiceIcon = (content: ContentDB) => (c: UpgradeChoice) => iconFor(content, c.id);

export function loadoutOf(sim: Simulation): LoadoutItem[] {
  const items: LoadoutItem[] = [];
  for (const [id, w] of sim.weapons) {
    const recipe = w.def.evolution;
    const passive = recipe && sim.content.passives[recipe.requiresPassive];
    items.push({
      id,
      name: w.def.name,
      kind: 'weapon',
      level: w.def.levels.length ? w.level : undefined,
      description: passive ? `Evolve at Lv ${w.def.levels.length + 1} with ${passive.name}` : w.def.description,
      ...iconFor(sim.content, id),
    });
  }
  for (const [id, level] of sim.passives) {
    items.push({ id, name: sim.content.passives[id]?.name ?? id, kind: 'passive', level, ...iconFor(sim.content, id) });
  }
  return items;
}

const ROLE: Record<CharacterDef['role'], string> = { warrior: 'Warrior', lancer: 'Lancer', archer: 'Archer', strategist: 'Strategist' };

/** Role tag and stat bars, normalised against the strongest in the cast. */
export function menuExtras(def: CharacterDef, cast: CharacterDef[]): Pick<MenuCharacter, 'role' | 'bars'> {
  const max = (k: keyof PlayerStats) => Math.max(...cast.map((c) => c.stats[k]));
  return {
    role: ROLE[def.role],
    bars: [
      { label: 'HP', display: String(def.stats.maxHp), value: def.stats.maxHp / max('maxHp') },
      { label: 'SPD', display: String(def.stats.moveSpeed), value: def.stats.moveSpeed / max('moveSpeed') },
      { label: 'ATK', display: `${Math.round(def.stats.might * 100)}%`, value: def.stats.might / max('might') },
    ],
  };
}
