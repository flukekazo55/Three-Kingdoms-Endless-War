import type { CharacterDef, ContentDB } from './types';

/** Persistent progress between runs. Bump SAVE_VERSION and migrate in `normalizeSave` on change. */
export interface SaveData {
  version: 1;
  totalKills: number;
  runs: number;
  bestTimeSec: number;
  bossesDefeated: string[]; // stage ids
  unlockedCharacters: string[];
}

export const SAVE_VERSION = 1;

export interface RunResult {
  stageId: string;
  victory: boolean;
  timeSec: number;
  kills: number;
}

export function createSave(): SaveData {
  return { version: SAVE_VERSION, totalKills: 0, runs: 0, bestTimeSec: 0, bossesDefeated: [], unlockedCharacters: [] };
}

/** Accepts unknown stored data (trust boundary) and returns a valid save. */
export function normalizeSave(raw: unknown): SaveData {
  const base = createSave();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<SaveData>;
  const num = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : d);
  const strs = (v: unknown) => (Array.isArray(v) ? v.filter((s): s is string => typeof s === 'string') : []);
  return {
    version: SAVE_VERSION,
    totalKills: num(r.totalKills, 0),
    runs: num(r.runs, 0),
    bestTimeSec: num(r.bestTimeSec, 0),
    bossesDefeated: strs(r.bossesDefeated),
    unlockedCharacters: strs(r.unlockedCharacters),
  };
}

export function isCharacterUnlocked(def: CharacterDef, save: SaveData): boolean {
  const rule = def.unlock;
  if (!rule) return true;
  if (save.unlockedCharacters.includes(def.id)) return true;
  switch (rule.type) {
    case 'defeatBoss':
      return save.bossesDefeated.includes(rule.stageId);
    case 'totalKills':
      return save.totalKills >= rule.count;
  }
}

/** Pure: returns the new save plus ids of characters this run unlocked. */
export function applyRunResult(save: SaveData, result: RunResult, content: ContentDB): { save: SaveData; newlyUnlocked: string[] } {
  const next: SaveData = {
    ...save,
    totalKills: save.totalKills + result.kills,
    runs: save.runs + 1,
    bestTimeSec: Math.max(save.bestTimeSec, result.timeSec),
    bossesDefeated:
      result.victory && !save.bossesDefeated.includes(result.stageId) ? [...save.bossesDefeated, result.stageId] : save.bossesDefeated,
  };
  const newlyUnlocked: string[] = [];
  for (const def of Object.values(content.characters)) {
    if (def.unlock && !isCharacterUnlocked(def, save) && isCharacterUnlocked(def, next)) newlyUnlocked.push(def.id);
  }
  next.unlockedCharacters = [...save.unlockedCharacters, ...newlyUnlocked];
  return { save: next, newlyUnlocked };
}
