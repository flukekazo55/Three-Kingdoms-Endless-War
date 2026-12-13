/// <reference types="node" />
import { Simulation, validateContent } from '@tks/game-core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_STAGE_ID, content } from './index';

const DT = 1 / 60;
const idle = { x: 0, y: 0 };
const newSim = (extra: Partial<ConstructorParameters<typeof Simulation>[0]> = {}) =>
  new Simulation({ content, characterId: 'guan-yu', stageId: DEFAULT_STAGE_ID, seed: 7, ...extra });

const run = (sim: Simulation, seconds: number, input = idle) => {
  for (let i = 0; i < seconds / DT && sim.status === 'running'; i++) sim.step(DT, input);
};

describe('content', () => {
  it('has no broken references', () => {
    expect(validateContent(content)).toEqual([]);
  });

  it('rejects a projectile effect on a sweep and a mismatched evolution', () => {
    const blade = content.weapons['green-dragon-blade']!;
    const errors = validateContent({ ...content, weapons: { ...content.weapons, [blade.id]: { ...blade, effect: 'ice' } } });
    expect(errors).toContain('weapon green-dragon-blade: invalid effect for arc');
    expect(errors).toContain('weapon green-dragon-blade: evolution must share its effect family');
  });
});

describe('gameplay loop (headless)', () => {
  it('moves the player with input', () => {
    const sim = newSim();
    run(sim, 1, { x: 1, y: 0 });
    expect(sim.player.x).toBeCloseTo(content.characters['guan-yu']!.stats.moveSpeed, 0);
  });

  it('stops at the inn door, can slide around it and can still reach the healing circle', () => {
    const sim = newSim();
    run(sim, 1.5, { x: 0, y: -1 });
    expect(sim.inSafeZone).toBe(true);
    expect(sim.player.y).toBeGreaterThan(sim.stage.taverns!.spots[0]!.y - sim.stage.taverns!.radius);
    expect(sim.player.moving).toBe(false);
    run(sim, 1.5, { x: 0.7, y: -0.7 });
    expect(sim.player.x).toBeGreaterThan(115);
    expect(sim.player.y).toBeLessThan(-210);
    expect(sim.inSafeZone).toBe(false);
  });

  it('opens with a patrol outside melee range, even on a very wide screen', () => {
    const sim = newSim();
    sim.spawnRadius = 2500;
    expect(sim.enemies.size).toBe(3);
    run(sim, 1);
    expect(sim.kills).toBe(0);
    run(sim, 5);
    expect(sim.kills).toBeGreaterThan(0);
  });

  it('routes a head-on pursuer around the inn and back into attack range', () => {
    const sim = newSim({ stressEnemies: 1 });
    sim.step(DT, idle);
    const e = sim.enemies.list[0]!;
    e.x = 0;
    e.y = -375;
    const b = sim.stage.foundations![0]!;
    for (let i = 0; i < 10 * 60 && e.alive; i++) {
      sim.step(DT, idle);
      expect(Math.hypot(e.x - b.x, e.y - b.y)).toBeGreaterThanOrEqual(b.radius + e.def.radius - 1e-6);
    }
    expect(sim.kills).toBeGreaterThan(0);
    expect(e.alive).toBe(false);
  });

  it('heals only while inside the tavern during active combat and caps health', () => {
    const sim = newSim();
    const tavern = sim.taverns[0]!;
    const { radius, healPerSec } = sim.stage.taverns!;
    const maxHp = sim.player.stats.maxHp;
    sim.player.hp = maxHp - 10;
    sim.step(DT, idle);
    expect(sim.player.hp).toBe(maxHp - 10);

    sim.player.x = tavern.x;
    sim.player.y = tavern.y;
    sim.pause();
    sim.step(DT, idle);
    expect(sim.player.hp).toBe(maxHp - 10);
    sim.resume();
    sim.step(DT, idle);
    expect(sim.player.hp).toBeCloseTo(maxHp - 10 + healPerSec * DT);
    run(sim, 0.5);
    expect(sim.player.hp).toBe(maxHp);

    sim.player.y = tavern.y + radius + 1;
    sim.player.hp = maxHp - 10;
    sim.step(DT, idle);
    expect(sim.player.hp).toBe(maxHp - 10);
  });

  it('is a truce inside the tavern: no damage taken, no attacks made', () => {
    const sim = newSim();
    const tavern = sim.taverns[0]!;
    tavern.hp = 1e9; // this test is about the truce, not about the inn breaking
    let fired = 0;
    let hurt = 0;
    sim.events.on('weaponFired', () => fired++);
    sim.events.on('playerHurt', () => hurt++);
    sim.player.x = tavern.x;
    sim.player.y = tavern.y;
    run(sim, 20); // enemies arrive and crowd the circle
    expect(sim.inSafeZone).toBe(true);
    expect(hurt).toBe(0);
    expect(fired).toBe(0);
    expect(sim.player.hp).toBe(sim.player.stats.maxHp);
    sim.step(DT, { x: 0, y: 0, ultimate: true });
    expect(sim.ultimateCooldown).toBe(0); // the ultimate is held too

    sim.player.y = tavern.y + sim.stage.taverns!.radius + 40; // step out into the crowd
    run(sim, 3);
    expect(sim.inSafeZone).toBe(false);
    expect(fired).toBeGreaterThan(0);
    while (sim.status === 'levelup') sim.chooseUpgrade(0);
    const e = sim.enemies.list.find((en) => en.alive)!;
    e.x = sim.player.x;
    e.y = sim.player.y;
    sim.player.invuln = 0;
    sim.step(DT, idle);
    expect(hurt).toBeGreaterThan(0); // and the player can be hit again
  });

  it('places a few inns, each with its own HP', () => {
    const sim = newSim();
    expect(sim.taverns.length).toBeGreaterThan(1);
    expect(sim.taverns.length).toBeLessThanOrEqual(6); // several, but not a crowd of them
    for (const t of sim.taverns) expect(t.hp).toBe(sim.stage.taverns!.maxHp);
  });

  it('enemies on the circle batter the inn; broken, it gives no shelter until rebuilt', () => {
    const sim = newSim();
    const inns = sim.stage.taverns!;
    const t = sim.taverns[0]!;
    const broken: number[] = [];
    const rebuilt: number[] = [];
    sim.events.on('tavernBroken', (e) => broken.push(e.index));
    sim.events.on('tavernRebuilt', (e) => rebuilt.push(e.index, sim.taverns[e.index]!.hp));
    sim.player.x = t.x;
    sim.player.y = t.y;
    for (let i = 0; i < 90 / DT && broken.length === 0; i++) sim.step(DT, idle);
    expect(broken).toEqual([0]);
    expect(t.hp).toBe(0);
    expect(sim.taverns[1]!.hp).toBe(inns.maxHp); // the others are untouched

    sim.step(DT, idle);
    expect(sim.inSafeZone).toBe(false); // standing on the rubble: no truce, no healing
    const hp = sim.player.hp;
    sim.player.hp = Math.min(hp, sim.player.stats.maxHp - 20);
    const before = sim.player.hp;
    sim.step(DT, idle);
    expect(sim.player.hp).toBeLessThanOrEqual(before + sim.player.stats.regen * DT + 1e-9);

    sim.player.invuln = 1e9; // outlive the wait: a broken inn shelters nobody
    for (let i = 0; i < (inns.rebuildSec + 1) / DT; i++) {
      if (sim.status === 'levelup') sim.chooseUpgrade(0); // fighting resumed on the rubble, so levels come
      sim.step(DT, idle);
    }
    expect(rebuilt).toEqual([0, inns.maxHp]); // stands again at full HP (the crowd may start on it again)
  });

  it('spawns enemies that close in on the player', () => {
    const sim = newSim();
    run(sim, 2);
    expect(sim.enemies.size).toBeGreaterThan(0);
    const e = sim.enemies.list[0]!;
    const d0 = Math.hypot(e.x, e.y);
    sim.step(DT, idle);
    expect(Math.hypot(e.x, e.y)).toBeLessThan(d0);
  });

  it('auto attacks kill enemies, drop XP, and trigger a level-up that halts the sim', () => {
    const sim = newSim();
    const levelUps: number[] = [];
    sim.events.on('levelUp', (e) => levelUps.push(e.level));
    run(sim, 60);
    expect(sim.kills).toBeGreaterThan(0);
    expect(sim.status).toBe('levelup');
    expect(levelUps).toEqual([2]);
    expect(sim.pendingChoices.length).toBeGreaterThan(0);

    const t = sim.elapsed;
    sim.step(DT, idle);
    expect(sim.elapsed).toBe(t); // halted while choosing

    sim.chooseUpgrade(0);
    expect(sim.status).toBe('running');
  });

  // Hidden generals stay runnable so they can return as soon as their art is ready.
  it.each(Object.keys(content.characters))('%s can run and their weapon kills enemies', (characterId) => {
    const sim = newSim({ characterId });
    sim.player.stats.maxHp = sim.player.hp = 1e9;
    for (let i = 0; i < 60 * 40 && sim.kills === 0; i++) {
      if (sim.status === 'levelup') sim.chooseUpgrade(0);
      sim.step(DT, idle);
    }
    expect(sim.kills).toBeGreaterThan(0);
  });

  it('the boss slams up close and fires talisman volleys from afar', () => {
    const sim = newSim({ durationSec: 1 });
    const skills: string[] = [];
    let hurt = 0;
    sim.events.on('enemySkill', (e) => skills.push(e.skill));
    sim.events.on('playerHurt', () => hurt++);
    run(sim, 1.2); // boss spawns at the end of the (1 s) stage, far away
    let sawBolts = false;
    for (let i = 0; i < 20 / DT && (sim.status === 'running' || sim.status === 'levelup'); i++) {
      sim.step(DT, idle);
      if (sim.bolts.size > 0) sawBolts = true;
      if (sim.status === 'levelup') sim.chooseUpgrade(0);
    }
    expect(skills).toContain('volley');
    expect(skills).toContain('slam'); // it walks in and slams
    expect(sawBolts).toBe(true);
    expect(hurt).toBeGreaterThan(0);
  });

  it('reports every hit, including killing blows, for damage numbers', () => {
    const sim = newSim();
    let hits = 0;
    let total = 0;
    sim.events.on('enemyHit', (e) => {
      hits++;
      total += e.damage;
    });
    run(sim, 20);
    expect(hits).toBeGreaterThanOrEqual(sim.kills);
    expect(sim.kills).toBeGreaterThan(0);
    expect(total).toBeGreaterThan(0);
  });

  it('melee arcs hit enemies behind the player (360°)', () => {
    const sim = newSim({ stressEnemies: 1 });
    sim.step(DT, idle);
    const e = sim.enemies.list[0]!;
    // Player faces right; put the enemy directly behind, within reach.
    e.x = -40;
    e.y = 0;
    const hp = e.hp;
    sim.weapons.get('green-dragon-blade')!.timer = 0;
    sim.step(DT, idle);
    expect(e.hp < hp || !e.alive).toBe(true);
  });

  it('picks up XP from the edge of Guan Yu’s starting sweep while idle', () => {
    const sim = newSim({ stressEnemies: 1 });
    sim.step(DT, idle);
    const blade = sim.weapons.get(sim.character.startingWeapon)!;
    sim.enemies.list[0]!.x = blade.stats.area;
    sim.enemies.list[0]!.y = 0;
    blade.timer = 0;

    run(sim, 0.5);

    expect(sim.kills).toBe(1);
    expect(sim.xp).toBe(1);
  });

  it('holds Zhao Yun’s spear until an enemy is within flight range', () => {
    const sim = newSim({ characterId: 'zhao-yun', stressEnemies: 1 });
    sim.step(DT, idle);
    const spear = sim.weapons.get(sim.character.startingWeapon)!;
    const enemy = sim.enemies.list[0]!;
    enemy.x = 500;
    enemy.y = 0;
    spear.timer = 0;

    sim.step(DT, idle);
    expect(sim.projectiles.size).toBe(0);
    expect(spear.timer).toBe(0);

    enemy.x = 200;
    sim.step(DT, idle);
    expect(sim.projectiles.size).toBe(1);
    expect(spear.timer).toBeGreaterThan(0);
  });

  it('retains the launch effect when a weapon evolves with a projectile in flight', () => {
    const sim = newSim({ characterId: 'zhao-yun' });
    const spear = sim.weapons.get(sim.character.startingWeapon)!;
    const recipe = spear.def.evolution!;
    const enemy = sim.enemies.list[0]!;
    enemy.x = 250;
    enemy.y = 0;
    spear.timer = 0;
    sim.step(DT, idle);
    const first = sim.projectiles.list[0]!;
    expect(first.weaponId).toBe(spear.def.id);

    spear.level = 7;
    sim.passives.set(recipe.requiresPassive, 1);
    sim.grantXp(sim.xpNext);
    sim.pendingChoices = [{ kind: 'weapon-level', id: spear.def.id, title: '', description: '', nextLevel: 8 }];
    sim.chooseUpgrade(0);
    sim.weapons.get(recipe.into)!.timer = 0;
    sim.step(DT, idle);

    expect(first.alive).toBe(true);
    expect(first.weaponId).toBe(spear.def.id);
    expect(sim.projectiles.list[1]!.weaponId).toBe(recipe.into);
  });

  it('pause and resume', () => {
    const sim = newSim();
    sim.pause();
    sim.step(DT, idle);
    expect(sim.elapsed).toBe(0);
    sim.resume();
    sim.step(DT, idle);
    expect(sim.elapsed).toBeGreaterThan(0);
  });

  it('spawns the boss at the end of a shortened stage and ends the run', () => {
    const sim = newSim({ durationSec: 5 });
    let ended: boolean | undefined;
    sim.events.on('runEnded', (r) => (ended = r.victory));
    for (let i = 0; i < 60 * 120 && (sim.status === 'running' || sim.status === 'levelup'); i++) {
      if (sim.status === 'levelup') sim.chooseUpgrade(0);
      else sim.step(DT, idle);
    }
    expect(sim.bossSpawned).toBe(true);
    expect(ended).toBeDefined();
  });

  it('dies eventually when standing still with a weak character', () => {
    const sim = newSim({ durationSec: 30 });
    sim.player.stats.maxHp = sim.player.hp = 5;
    sim.weapons.clear();
    run(sim, 60);
    expect(sim.status).toBe('defeat');
  });

  it('stress: 500 enemies tick without errors (timing is informational)', () => {
    const sim = newSim({ stressEnemies: 500, seed: 3 });
    sim.player.stats.maxHp = sim.player.hp = 1e9;
    const steps = 120;
    const t0 = performance.now();
    for (let i = 0; i < steps; i++) {
      if (sim.status === 'levelup') sim.chooseUpgrade(0);
      sim.step(DT, { x: 0.5, y: 0.5 });
    }
    const ms = (performance.now() - t0) / steps;
    console.info(`[stress] ${sim.enemies.size} enemies, ${ms.toFixed(3)} ms / step`);
    expect(sim.enemies.size).toBeGreaterThanOrEqual(450);
  });
});

describe('combat abilities', () => {
  it.each(['weapon first', 'passive first'])('evolves the blade in one slot (%s)', (order) => {
    const sim = newSim();
    const blade = sim.weapons.get('green-dragon-blade')!;
    const { into, requiresPassive } = blade.def.evolution!;
    blade.level = order === 'weapon first' ? 7 : 8;
    if (order === 'weapon first') sim.passives.set(requiresPassive, 1);
    sim.grantXp(sim.xpNext);
    sim.pendingChoices =
      order === 'weapon first'
        ? [{ kind: 'weapon-level', id: blade.def.id, title: '', description: '', nextLevel: 8 }]
        : [{ kind: 'passive', id: requiresPassive, title: '', description: '', nextLevel: 1 }];
    sim.chooseUpgrade(0);
    expect([...sim.weapons.keys()]).toEqual([into]);
    expect(sim.weapons.get(into)!.stats.damage).toBeGreaterThan(blade.stats.damage);
  });

  it('triggers the smoke bomb only when surrounded and recharges in combat', () => {
    const sim = newSim({ stressEnemies: 8 });
    sim.step(DT, idle);
    const enemies = sim.enemies.list;
    for (let i = 0; i < 7; i++) {
      const angle = (i * Math.PI) / 4;
      enemies[i]!.x = Math.cos(angle) * 105;
      enemies[i]!.y = Math.sin(angle) * 105;
    }
    sim.step(DT, idle);
    expect(sim.itemCooldown).toBe(0);
    enemies[7]!.x = 75;
    enemies[7]!.y = -75;
    sim.step(DT, idle);
    expect(sim.itemCooldown).toBe(content.emergencyItem!.cooldown);
    expect(sim.player.invuln).toBe(content.emergencyItem!.guard);
    expect(enemies[7]!.ky).toBeLessThan(0);
    sim.step(DT, idle);
    expect(sim.itemCooldown).toBeLessThan(content.emergencyItem!.cooldown);
  });

  it('applies Guan Yu’s crowd bonus and deals ultimate damage only when ready', () => {
    const sim = newSim({ stressEnemies: 3 });
    sim.step(DT, idle);
    for (let i = 0; i < 3; i++) {
      const e = sim.enemies.list[i]!;
      e.x = 40 + i * 20;
      e.y = 0;
      e.hp = 1000;
    }
    let damage = 0;
    sim.events.on('enemyHit', (e) => {
      damage = e.damage;
    });
    sim.weapons.get('green-dragon-blade')!.timer = 0;
    sim.step(DT, idle);
    expect(damage).toBeCloseTo(14 * 1.1 * 1.35);

    sim.step(DT, { ...idle, ultimate: true });
    expect(damage).toBeCloseTo(sim.character.ultimate!.damage * 1.1);
    expect(sim.ultimateCooldown).toBe(sim.character.ultimate!.cooldown);
    damage = 0;
    sim.step(DT, { ...idle, ultimate: true });
    expect(damage).toBe(0);
  });
});
