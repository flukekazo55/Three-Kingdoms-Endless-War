import type { PassiveDef, PlayerStats, ProgressionDef, WeaponDef, WeaponStats } from './types';

/** XP needed to go from `level` to `level + 1`. */
export function xpToNext(level: number, p: ProgressionDef): number {
  return Math.round(p.xpBase + p.xpLinear * Math.pow(Math.max(0, level - 1), p.xpExponent));
}

/** Outgoing damage after the attacker's might, then the defender's flat armor. Never below 1. */
export function computeDamage(base: number, might: number, armor = 0): number {
  return Math.max(1, base * might - armor);
}

export function weaponMaxLevel(def: WeaponDef): number {
  return def.levels.length + 1;
}

/** Writes the weapon's stats at `level` (base + deltas of levels 2..level) into `out`. */
export function weaponStatsAtLevel(def: WeaponDef, level: number, out: WeaponStats): WeaponStats {
  Object.assign(out, def.base);
  const upTo = Math.min(level - 1, def.levels.length);
  for (let i = 0; i < upTo; i++) {
    const delta = def.levels[i]!;
    for (const k in delta) {
      const key = k as keyof WeaponStats;
      out[key] += delta[key] ?? 0;
    }
  }
  return out;
}

/** Character base stats with passive levels applied. */
export function applyPassives(
  base: PlayerStats,
  passiveLevels: ReadonlyMap<string, number>,
  passives: Record<string, PassiveDef>,
  out: PlayerStats,
): PlayerStats {
  Object.assign(out, base);
  for (const [id, level] of passiveLevels) {
    const def = passives[id];
    if (!def) continue;
    out[def.stat] += def.perLevel * level;
  }
  return out;
}
