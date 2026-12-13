import type { ContentDB, SkillEffect, WeaponKind } from './types';

// Only projectile families have a sprite that can travel independently of the caster.
const effectKind: Record<SkillEffect, WeaponKind> = {
  dragon: 'arc',
  thunder: 'arc',
  phoenix: 'arc',
  lion: 'arc',
  ice: 'projectile',
  falcon: 'projectile',
  wind: 'projectile',
  starfall: 'projectile',
};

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
    if (ch.ultimate) {
      const ult = ch.ultimate;
      check(
        ult.cooldown > 0 && ult.damage > 0 && ult.radius > 0 && ult.arcDeg > 0 && ult.arcDeg <= 360,
        `character ${ch.id}: invalid ultimate stats`,
      );
    }
    if (ch.unlock?.type === 'defeatBoss') check(ch.unlock.stageId in c.stages, `character ${ch.id}: unknown unlock stage`);
  }
  for (const [key, w] of Object.entries(c.weapons)) {
    check(key === w.id, `weapon key ${key} != id ${w.id}`);
    check(effectKind[w.effect] === w.kind, `weapon ${w.id}: invalid effect for ${w.kind}`);
    check(w.base.cooldown > 0, `weapon ${w.id}: cooldown must be > 0`);
    if (w.evolution) {
      const target = c.weapons[w.evolution.into];
      check(target?.effect === w.effect, `weapon ${w.id}: evolution must share its effect family`);
      check(Object.hasOwn(c.passives, w.evolution.requiresPassive), `weapon ${w.id}: unknown evolution passive`);
      check(
        target?.offered === false && !target.evolution && target.id !== w.id,
        `weapon ${w.id}: invalid evolution target ${w.evolution.into}`,
      );
    }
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
    for (const guard of s.patrol ?? []) {
      check(guard.enemyId in c.enemies, `stage ${s.id}: unknown patrol enemy ${guard.enemyId}`);
      check(Number.isFinite(guard.x) && Number.isFinite(guard.y), `stage ${s.id}: invalid patrol position`);
    }
    for (const b of s.foundations ?? []) {
      check(Number.isFinite(b.x) && Number.isFinite(b.y) && Number.isFinite(b.radius) && b.radius > 0, `stage ${s.id}: invalid foundation`);
    }
    if (s.taverns) {
      const { spots, radius, healPerSec, maxHp, damageTakenMultiplier, rebuildSec } = s.taverns;
      check(
        [radius, healPerSec, maxHp, damageTakenMultiplier, rebuildSec].every((v) => Number.isFinite(v) && v > 0),
        `stage ${s.id}: invalid taverns`,
      );
      check(spots.length > 0 && spots.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)), `stage ${s.id}: invalid tavern spots`);
    }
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
