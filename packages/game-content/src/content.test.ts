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
});

describe('gameplay loop (headless)', () => {
  it('moves the player with input', () => {
    const sim = newSim();
    run(sim, 1, { x: 1, y: 0 });
    expect(sim.player.x).toBeCloseTo(content.characters['guan-yu']!.stats.moveSpeed, 0);
  });

  it('heals only while inside the tavern during active combat and caps health', () => {
    const sim = newSim();
    const tavern = sim.stage.tavern!;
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
    expect(sim.player.hp).toBeCloseTo(maxHp - 10 + tavern.healPerSec * DT);
    run(sim, 0.5);
    expect(sim.player.hp).toBe(maxHp);

    sim.player.y = tavern.y + tavern.radius + 1;
    sim.player.hp = maxHp - 10;
    sim.step(DT, idle);
    expect(sim.player.hp).toBe(maxHp - 10);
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
