import type { ContentDB } from './types';

/** Returns a list of broken references / invalid values. Empty means the content is usable. */
export function validateContent(c: ContentDB): string[] {
  const errors: string[] = [];
  const check = (ok: boolean, msg: string) => {
    if (!ok) errors.push(msg);
  };

  for (const [key, ch] of Object.entries(c.characters)) {
    check(key === ch.id, `character key ${key} != id ${ch.id}`);
    check(ch.startingWeapon in c.weapons, `character ${ch.id}: unknown weapon ${ch.startingWeapon}`);
    check(ch.stats.maxHp > 0 && ch.stats.moveSpeed > 0, `character ${ch.id}: maxHp and moveSpeed must be > 0`);
    if (ch.unlock?.type === 'defeatBoss') check(ch.unlock.stageId in c.stages, `character ${ch.id}: unknown unlock stage`);
  }
  for (const [key, w] of Object.entries(c.weapons)) {
    check(key === w.id, `weapon key ${key} != id ${w.id}`);
    check(w.base.cooldown > 0, `weapon ${w.id}: cooldown must be > 0`);
    check(w.base.count >= 1, `weapon ${w.id}: count must be >= 1`);
  }
  for (const [key, p] of Object.entries(c.passives)) {
    check(key === p.id, `passive key ${key} != id ${p.id}`);
    check(p.maxLevel >= 1, `passive ${p.id}: maxLevel must be >= 1`);
  }
  for (const [key, e] of Object.entries(c.enemies)) {
    check(key === e.id, `enemy key ${key} != id ${e.id}`);
    check(e.hp > 0 && e.radius > 0, `enemy ${e.id}: hp and radius must be > 0`);
  }
  for (const [key, s] of Object.entries(c.stages)) {
    check(key === s.id, `stage key ${key} != id ${s.id}`);
    check(s.bossId in c.enemies, `stage ${s.id}: unknown boss ${s.bossId}`);
    for (const w of s.waves) {
      check(w.enemyId in c.enemies, `stage ${s.id}: unknown wave enemy ${w.enemyId}`);
      check(w.from >= 0 && w.to <= 1 && w.from < w.to, `stage ${s.id}: wave ${w.enemyId} has invalid from/to`);
    }
  }
  check(
    Object.values(c.characters).some((ch) => ch.playable && !ch.unlock),
    'need at least one playable starter character',
  );
  return errors;
}
