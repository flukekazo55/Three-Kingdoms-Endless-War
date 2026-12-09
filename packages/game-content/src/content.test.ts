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
