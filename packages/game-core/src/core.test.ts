import { Rng } from '@tks/shared';
import { describe, expect, it } from 'vitest';
import { applyRunResult, createSave, isCharacterUnlocked, normalizeSave } from './meta';
import { Pool } from './pool';
import { computeDamage, weaponStatsAtLevel, xpToNext } from './rules';
import { SpatialHash } from './spatial-hash';
import type { ContentDB, WeaponDef } from './types';
import { rollUpgradeChoices } from './upgrades';

const weapon: WeaponDef = {
  id: 'w',
  name: 'W',
  description: '',
  kind: 'arc',
  effect: 'dragon',
  sprite: '',
  base: { damage: 10, cooldown: 1, area: 50, arcDeg: 90, speed: 0, pierce: 0, count: 1, knockback: 0, lifetime: 0 },
  levels: [{ damage: 5 }, { count: 1 }],
};

const content = {
  characters: {
    a: {
      id: 'a',
      name: 'A',
      title: '',
      role: 'warrior',
      faction: 'shu',
      description: '',
      startingWeapon: 'w',
      stats: {} as never,
      sprite: '',
      playable: true,
    },
    b: {
      id: 'b',
      name: 'B',
      title: '',
      role: 'lancer',
      faction: 'shu',
      description: '',
      startingWeapon: 'w',
      stats: {} as never,
      sprite: '',
      playable: true,
      unlock: { type: 'defeatBoss', stageId: 's' },
    },
  },
  weapons: { w: weapon },
  passives: { p: { id: 'p', name: 'P', description: '', stat: 'might', perLevel: 0.1, maxLevel: 1 } },
  enemies: {},
  stages: {},
  progression: { xpBase: 5, xpLinear: 10, xpExponent: 1, maxWeapons: 1, choicesPerLevel: 3, healChoiceAmount: 30 },
} satisfies ContentDB;

describe('Pool', () => {
  it('recycles objects with stable slots and respects capacity', () => {
    const pool = new Pool(2, (slot) => ({ slot, alive: false }));
    const a = pool.acquire()!;
    pool.acquire();
    expect(pool.acquire()).toBeUndefined();
    a.alive = false;
    pool.compact();
    expect(pool.size).toBe(1);
    expect(pool.acquire()).toBe(a);
  });
});

describe('SpatialHash', () => {
  it('finds nearby items and skips far ones', () => {
    const xs = [0, 10, 500];
    const ys = [0, 5, 500];
    const hash = new SpatialHash(64, 10);
    hash.build(
      3,
      (i) => xs[i]!,
      (i) => ys[i]!,
    );
    const out = hash.query(0, 0, 20, []);
    expect(out.sort()).toEqual([0, 1]);
  });
});

describe('rules', () => {
  it('xp curve grows with level', () => {
    expect(xpToNext(1, content.progression)).toBe(5);
    expect(xpToNext(3, content.progression)).toBe(25);
  });

  it('damage applies might then armor, minimum 1', () => {
    expect(computeDamage(10, 1.5, 3)).toBe(12);
    expect(computeDamage(1, 1, 99)).toBe(1);
  });

  it('weapon stats stack level deltas', () => {
    const s = weaponStatsAtLevel(weapon, 3, { ...weapon.base });
    expect(s.damage).toBe(15);
    expect(s.count).toBe(2);
    expect(weapon.base.damage).toBe(10); // base untouched
  });
});

describe('upgrades', () => {
  it('offers level-ups and passives, never beyond max', () => {
    const choices = rollUpgradeChoices(content, { weapons: new Map([['w', 1]]), passives: new Map() }, new Rng(1));
    expect(choices.map((c) => c.kind).sort()).toEqual(['passive', 'weapon-level']);
  });

  it('never offers a weapon marked offered: false as a new weapon', () => {
    const c = {
      ...content,
      weapons: { w: weapon, x: { ...weapon, id: 'x', offered: false } },
      progression: { ...content.progression, maxWeapons: 2 },
    };
    const choices = rollUpgradeChoices(c, { weapons: new Map([['w', 3]]), passives: new Map([['p', 1]]) }, new Rng(1));
    expect(choices.some((ch) => ch.id === 'x')).toBe(false);
  });

  it('falls back to heal when everything is maxed', () => {
    const choices = rollUpgradeChoices(content, { weapons: new Map([['w', 3]]), passives: new Map([['p', 1]]) }, new Rng(1));
    expect(choices).toEqual([expect.objectContaining({ kind: 'heal' })]);
  });
});

describe('meta progression', () => {
  it('unlocks a character after defeating the stage boss', () => {
    const { save, newlyUnlocked } = applyRunResult(createSave(), { stageId: 's', victory: true, timeSec: 60, kills: 10 }, content);
    expect(newlyUnlocked).toEqual(['b']);
    expect(isCharacterUnlocked(content.characters.b, save)).toBe(true);
    expect(save).toMatchObject({ runs: 1, totalKills: 10, bestTimeSec: 60 });
  });

  it('normalizes corrupt stored data', () => {
    expect(normalizeSave('garbage')).toEqual(createSave());
    expect(normalizeSave({ totalKills: -5, unlockedCharacters: ['a', 3] })).toMatchObject({ totalKills: 0, unlockedCharacters: ['a'] });
    expect(normalizeSave({}).musicVolume).toBe(1); // saves from before the setting
    expect(normalizeSave({ musicVolume: 4 }).musicVolume).toBe(1);
    expect(normalizeSave({ musicVolume: 0 }).musicVolume).toBe(0);
    expect(normalizeSave({}).sfxVolume).toBe(1);
    expect(normalizeSave({ sfxVolume: 0.25 }).sfxVolume).toBe(0.25);
  });
});
