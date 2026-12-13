import { Emitter, Rng } from '@tks/shared';
import type { RunResult } from './meta';
import { Pool, type Pooled } from './pool';
import { applyPassives, computeDamage, weaponMaxLevel, weaponStatsAtLevel, xpToNext } from './rules';
import { SpatialHash } from './spatial-hash';
import type { CharacterDef, ContentDB, EnemyDef, PlayerStats, StageDef, WeaponDef, WeaponStats } from './types';
import { rollUpgradeChoices, type UpgradeChoice } from './upgrades';

export type RunStatus = 'running' | 'levelup' | 'paused' | 'victory' | 'defeat';

/** Normalized movement intent, length <= 1. Produced by any input source. */
export interface MoveInput {
  x: number;
  y: number;
  ultimate?: boolean;
}

export interface Player {
  x: number;
  y: number;
  facingX: number;
  facingY: number;
  moving: boolean;
  hp: number;
  readonly radius: number;
  invuln: number;
  readonly stats: PlayerStats;
}

export interface Enemy extends Pooled {
  def: EnemyDef;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  kx: number; // knockback velocity
  ky: number;
  hitFlash: number;
  /** Seconds until each skill is ready again. */
  slamT: number;
  volleyT: number;
}

/** Hostile bolt from an enemy skill; hurts the player. */
export interface Bolt extends Pooled {
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  radius: number;
  life: number;
  maxLife: number;
  /** Sprite of the enemy that fired it. */
  sprite: string;
}

export interface Projectile extends Pooled {
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  radius: number;
  knockback: number;
  pierceLeft: number;
  life: number;
  /** Retain the launch identity even if the weapon evolves before impact. */
  weaponId: string;
  maxLife: number;
  sprite: string;
  readonly hits: Int32Array;
  hitCount: number;
}

export interface Gem extends Pooled {
  x: number;
  y: number;
  value: number;
  magnet: boolean;
}

export interface WeaponInstance {
  readonly def: WeaponDef;
  level: number;
  timer: number;
  readonly stats: WeaponStats;
}

export interface SimEvents {
  /** Reused per attack. Read it in the handler. */
  weaponFired: { weaponId: string; sprite: string; x: number; y: number; angle: number; radius: number; arcDeg: number };
  playerHurt: { hp: number; damage: number };
  /** One object reused for every hit (no allocation in the step loop): read it in the handler, don't keep it. */
  enemyHit: { x: number; y: number; radius: number; damage: number };
  /** Reused per cast. `slot` is the caster's enemy slot. */
  enemySkill: { slot: number; sprite: string; skill: 'slam' | 'volley'; x: number; y: number; radius: number };
  levelUp: { level: number; choices: UpgradeChoice[] };
  bossSpawned: { enemyId: string };
  /** `index` into `Simulation.taverns`; the payload object is reused. */
  tavernBroken: { index: number };
  tavernRebuilt: { index: number };
  runEnded: RunResult;
}

export interface SimOptions {
  content: ContentDB;
  characterId: string;
  stageId: string;
  /** Required so runs are reproducible; pass e.g. Date.now() from the engine. */
  seed: number;
  /** Overrides the stage duration (e.g. short test runs). Waves scale with it. */
  durationSec?: number;
  maxEnemies?: number;
  maxProjectiles?: number;
  maxGems?: number;
  /** Stress test: keep at least this many enemies alive. */
  stressEnemies?: number;
}

const MAX_PROJECTILE_HITS = 16;
const GEM_MAGNET_SPEED = 520;
const GEM_COLLECT_RADIUS = 18;
const PLAYER_INVULN_SEC = 0.45;
const DEFAULT_SPAWN_RADIUS = 720;

function alreadyHit(pr: Projectile, slot: number): boolean {
  for (let i = 0; i < pr.hitCount; i++) if (pr.hits[i] === slot) return true;
  return false;
}

/**
 * The whole run as pure, deterministic TypeScript: no rendering, no DOM, no timers.
 * Drive it with `step(dt, input)` at a fixed timestep; read state to render it.
 */
export class Simulation {
  readonly events = new Emitter<SimEvents>();
  private readonly fireEvent: SimEvents['weaponFired'] = { weaponId: '', sprite: '', x: 0, y: 0, angle: 0, radius: 0, arcDeg: 0 };
  private readonly hitEvent: SimEvents['enemyHit'] = { x: 0, y: 0, radius: 0, damage: 0 };
  private readonly skillEvent: SimEvents['enemySkill'] = { slot: 0, sprite: '', skill: 'slam', x: 0, y: 0, radius: 0 };
  readonly content: ContentDB;
  readonly character: CharacterDef;
  readonly stage: StageDef;
  readonly durationSec: number;

  readonly player: Player;
  readonly enemies: Pool<Enemy>;
  readonly projectiles: Pool<Projectile>;
  readonly gems: Pool<Gem>;
  readonly bolts: Pool<Bolt>;
  readonly weapons = new Map<string, WeaponInstance>();
  readonly passives = new Map<string, number>();

  status: RunStatus = 'running';
  elapsed = 0;
  kills = 0;
  level = 1;
  xp = 0;
  xpNext: number;
  pendingChoices: UpgradeChoice[] = [];
  bossSpawned = false;
  /** Inside an intact inn's circle: a truce, nothing hits the player and the player attacks nothing. */
  inSafeZone = false;
  /** Live state of each inn in `stage.taverns.spots` order. `rebuild` > 0: broken, seconds until it stands again. */
  readonly taverns: { x: number; y: number; hp: number; rebuild: number }[];
  private readonly tavernEvent = { index: 0 };
  ultimateCooldown = 0;
  itemCooldown = 0;
  spawnRadius = DEFAULT_SPAWN_RADIUS;

  private readonly rng: Rng;
  private readonly hash: SpatialHash;
  private readonly near: number[] = [];
  private readonly waveAcc: number[];
  private readonly maxEnemyRadius: number;
  private readonly stressEnemies: number;
  private readonly enemyX = (i: number) => this.enemies.list[i]!.x;
  private readonly enemyY = (i: number) => this.enemies.list[i]!.y;
  private pendingLevelUps = 0;
  private bossKilled = false;

  constructor(opts: SimOptions) {
    const { content } = opts;
    const character = content.characters[opts.characterId];
    const stage = content.stages[opts.stageId];
    if (!character) throw new Error(`Unknown character: ${opts.characterId}`);
    if (!stage) throw new Error(`Unknown stage: ${opts.stageId}`);
    this.content = content;
    this.character = character;
    this.stage = stage;
    this.durationSec = opts.durationSec ?? stage.durationSec;
    this.rng = new Rng(opts.seed);
    this.stressEnemies = opts.stressEnemies ?? 0;
    this.xpNext = xpToNext(1, content.progression);
    this.waveAcc = stage.waves.map(() => 0);
    this.maxEnemyRadius = Math.max(...Object.values(content.enemies).map((e) => e.radius));

    const maxEnemies = Math.max(opts.maxEnemies ?? 600, this.stressEnemies + 50);
    const anyEnemy = Object.values(content.enemies)[0]!;
    this.enemies = new Pool(maxEnemies, (slot) => ({
      slot,
      alive: false,
      def: anyEnemy,
      x: 0,
      y: 0,
      hp: 0,
      maxHp: 0,
      kx: 0,
      ky: 0,
      hitFlash: 0,
      slamT: 0,
      volleyT: 0,
    }));
    this.projectiles = new Pool(opts.maxProjectiles ?? 300, (slot) => ({
      slot,
      alive: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      damage: 0,
      radius: 0,
      knockback: 0,
      pierceLeft: 0,
      life: 0,
      maxLife: 0,
      sprite: '',
      weaponId: '',
      hits: new Int32Array(MAX_PROJECTILE_HITS),
      hitCount: 0,
    }));
    this.bolts = new Pool(120, (slot) => ({
      slot,
      alive: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      damage: 0,
      radius: 0,
      life: 0,
      maxLife: 0,
      sprite: '',
    }));
    this.gems = new Pool(opts.maxGems ?? 400, (slot) => ({ slot, alive: false, x: 0, y: 0, value: 0, magnet: false }));
    this.hash = new SpatialHash(64, maxEnemies);

    const inns = this.stage.taverns;
    this.taverns = inns ? inns.spots.map((p) => ({ x: p.x, y: p.y, hp: inns.maxHp, rebuild: 0 })) : [];

    const stats = { ...character.stats };
    this.player = { x: 0, y: 0, facingX: 1, facingY: 0, moving: false, hp: stats.maxHp, radius: 14, invuln: 0, stats };
    this.addWeapon(character.startingWeapon);
    for (const guard of stage.patrol ?? []) this.spawnEnemy(content.enemies[guard.enemyId]!, false, guard);
  }

  // ---------------------------------------------------------------- public API

  step(dt: number, input: MoveInput): void {
    if (this.status !== 'running') return;
    this.elapsed += dt;

    this.updatePlayer(dt, input);
    this.spawn(dt);
    this.hash.build(this.enemies.list.length, this.enemyX, this.enemyY);
    this.updateAbilities(dt, input.ultimate === true);
    this.updateEnemies(dt);
    this.updateTaverns(dt);
    this.updateWeapons(dt);
    this.updateProjectiles(dt);
    this.updateBolts(dt);
    this.updateGems(dt);

    this.enemies.compact();
    this.projectiles.compact();
    this.gems.compact();
    this.bolts.compact();

    if (this.player.hp <= 0) return this.finish(false);
    if (this.bossKilled) return this.finish(true);
    if (this.pendingLevelUps > 0) this.openLevelUp();
  }

  chooseUpgrade(index: number): void {
    if (this.status !== 'levelup') return;
    const choice = this.pendingChoices[index];
    if (!choice) return;
    switch (choice.kind) {
      case 'weapon-new':
        this.addWeapon(choice.id);
        break;
      case 'weapon-level': {
        const w = this.weapons.get(choice.id);
        if (w) weaponStatsAtLevel(w.def, ++w.level, w.stats);
        break;
      }
      case 'passive':
        this.passives.set(choice.id, choice.nextLevel);
        this.recomputeStats();
        break;
      case 'heal':
        this.player.hp = Math.min(this.player.stats.maxHp, this.player.hp + this.content.progression.healChoiceAmount);
        break;
    }
    this.evolveWeapons();
    this.pendingLevelUps--;
    this.pendingChoices = [];
    this.status = 'running';
    if (this.pendingLevelUps > 0) this.openLevelUp();
  }

  pause(): void {
    if (this.status === 'running') this.status = 'paused';
  }

  resume(): void {
    if (this.status === 'paused') this.status = 'running';
  }

  /** Remaining stage time shown on the HUD. */
  get timeLeft(): number {
    return Math.max(0, this.durationSec - this.elapsed);
  }

  /** Debug / test helper. */
  grantXp(amount: number): void {
    this.addXp(amount);
    if (this.status === 'running' && this.pendingLevelUps > 0) this.openLevelUp();
  }

  // ---------------------------------------------------------------- systems

  private updatePlayer(dt: number, input: MoveInput): void {
    const p = this.player;
    const s = p.stats;
    p.moving = input.x !== 0 || input.y !== 0;
    if (p.moving) {
      const fromX = p.x;
      const fromY = p.y;
      p.x += input.x * s.moveSpeed * dt;
      p.y += input.y * s.moveSpeed * dt;
      this.slidePastBuildings(p, p.radius, 0);
      p.moving = Math.abs(p.x - fromX) + Math.abs(p.y - fromY) > 1e-6;
      const len = Math.hypot(input.x, input.y);
      p.facingX = input.x / len;
      p.facingY = input.y / len;
    }
    if (p.invuln > 0) p.invuln -= dt;
    let regen = s.regen;
    this.inSafeZone = false;
    const inns = this.stage.taverns;
    if (inns) {
      for (const t of this.taverns) {
        if (t.rebuild <= 0 && (p.x - t.x) ** 2 + (p.y - t.y) ** 2 <= inns.radius ** 2) this.inSafeZone = true;
      }
      if (this.inSafeZone) regen += inns.healPerSec;
    }
    if (regen > 0) p.hp = Math.min(s.maxHp, p.hp + regen * dt);
  }

  private spawn(dt: number): void {
    const t = this.elapsed / this.durationSec;
    const waves = this.stage.waves;
    for (let i = 0; i < waves.length; i++) {
      const w = waves[i]!;
      if (t < w.from || t >= w.to) continue;
      let acc = this.waveAcc[i]! + w.rate * dt;
      while (acc >= 1) {
        acc -= 1;
        this.spawnEnemy(this.content.enemies[w.enemyId]!);
      }
      this.waveAcc[i] = acc;
    }
    if (this.stressEnemies > 0) {
      const def = this.content.enemies[waves[0]!.enemyId]!;
      while (this.enemies.size < this.stressEnemies && this.spawnEnemy(def));
    }
    if (!this.bossSpawned && this.elapsed >= this.durationSec) {
      this.bossSpawned = true;
      this.spawnEnemy(this.content.enemies[this.stage.bossId]!, true);
      this.events.emit('bossSpawned', { enemyId: this.stage.bossId });
    }
  }

  private spawnEnemy(def: EnemyDef, force = false, position?: { x: number; y: number }): boolean {
    let e = this.enemies.acquire();
    if (!e && force) {
      // Recycle any non-boss enemy so the boss always appears.
      const victim = this.enemies.list.find((x) => !x.def.boss);
      if (victim) {
        victim.def = def;
        e = victim;
      }
    }
    if (!e) return false;
    const a = position ? 0 : this.rng.next() * Math.PI * 2;
    const minutes = this.elapsed / 60;
    e.def = def;
    e.x = position?.x ?? this.player.x + Math.cos(a) * this.spawnRadius;
    e.y = position?.y ?? this.player.y + Math.sin(a) * this.spawnRadius;
    e.maxHp = e.hp = def.hp * (1 + this.stage.hpGrowthPerMin * minutes);
    e.kx = e.ky = 0;
    e.hitFlash = 0;
    e.slamT = (def.skills?.slam?.cooldown ?? 0) * 0.5;
    e.volleyT = (def.skills?.volley?.cooldown ?? 0) * 0.5;
    return true;
  }

  private updateEnemies(dt: number): void {
    const p = this.player;
    const list = this.enemies.list;
    const near = this.near;
    const damp = Math.exp(-8 * dt);
    for (let i = 0; i < list.length; i++) {
      const e = list[i]!;
      if (!e.alive) continue;
      const r = e.def.radius;
      let dx = p.x - e.x;
      let dy = p.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      dx /= dist;
      dy /= dist;
      e.x += (dx * e.def.speed + e.kx) * dt;
      e.y += (dy * e.def.speed + e.ky) * dt;
      e.kx *= damp;
      e.ky *= damp;
      if (e.hitFlash > 0) e.hitFlash -= dt;

      // Separation: push out of overlapping neighbours so hordes spread instead of stacking.
      this.hash.query(e.x, e.y, r + this.maxEnemyRadius, near);
      for (let k = 0; k < near.length; k++) {
        const o = list[near[k]!]!;
        if (o === e || !o.alive) continue;
        const ox = e.x - o.x;
        const oy = e.y - o.y;
        const min = r + o.def.radius;
        const d2 = ox * ox + oy * oy;
        if (d2 >= min * min || d2 === 0) continue;
        const d = Math.sqrt(d2);
        const push = ((min - d) / d) * 0.5 * (e.def.boss ? 0.1 : 1);
        e.x += ox * push;
        e.y += oy * push;
      }

      this.slidePastBuildings(e, r, e.def.speed * dt);
      if (e.def.skills) this.useSkills(e, dist, dt);

      // Contact damage.
      if (dist < r + p.radius) this.hurtPlayer(e.def.damage);
    }
  }

  private slidePastBuildings(unit: { x: number; y: number }, radius: number, chaseStep: number): void {
    const buildings = this.stage.foundations;
    if (!buildings) return;
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i]!;
      const limit = b.radius + radius;
      const dx = unit.x - b.x;
      const dy = unit.y - b.y;
      const d2 = dx * dx + dy * dy;
      if (d2 >= limit * limit) continue;

      // Enemies approaching head-on need a tangent to get around the building even on a perfect centre line.
      const cross = dx * (this.player.y - b.y) - dy * (this.player.x - b.x);
      const tangent = (cross < 0 ? -chaseStep : chaseStep) / limit;
      const x = dx - dy * tangent;
      const y = dy + dx * tangent;
      const length = Math.hypot(x, y);
      unit.x = b.x + (length ? (x / length) * limit : limit);
      unit.y = b.y + (length ? (y / length) * limit : 0);
    }
  }

  private useSkills(e: Enemy, dist: number, dt: number): void {
    const p = this.player;
    const { slam, volley } = e.def.skills!;
    if (slam) {
      e.slamT -= dt;
      if (e.slamT <= 0 && dist < slam.radius + p.radius) {
        e.slamT = slam.cooldown;
        this.emitSkill(e, 'slam', slam.radius);
        this.hurtPlayer(slam.damage);
      }
    }
    if (volley) {
      e.volleyT -= dt;
      if (e.volleyT <= 0 && dist < volley.range) {
        e.volleyT = volley.cooldown;
        const base = Math.atan2(p.y - e.y, p.x - e.x);
        const step = volley.count > 1 ? (volley.spreadDeg * Math.PI) / 180 / (volley.count - 1) : 0;
        for (let c = 0; c < volley.count; c++) {
          const b = this.bolts.acquire();
          if (!b) break;
          const a = base + (c - (volley.count - 1) / 2) * step;
          b.x = e.x;
          b.y = e.y;
          b.vx = Math.cos(a) * volley.speed;
          b.vy = Math.sin(a) * volley.speed;
          b.damage = volley.damage;
          b.radius = volley.radius;
          b.life = b.maxLife = volley.lifetime;
          b.sprite = e.def.sprite;
        }
        this.emitSkill(e, 'volley', volley.range);
      }
    }
  }

  private emitSkill(e: Enemy, skill: 'slam' | 'volley', radius: number): void {
    const ev = this.skillEvent;
    ev.slot = e.slot;
    ev.sprite = e.def.sprite;
    ev.skill = skill;
    ev.x = e.x;
    ev.y = e.y;
    ev.radius = radius;
    this.events.emit('enemySkill', ev);
  }

  /** Any damage to the player: armour (and a low-health armour signature) applies; invulnerability frames and the tavern block it. */
  /** Enemies on an inn's circle batter the inn; a broken inn counts down and stands again at full HP. */
  private updateTaverns(dt: number): void {
    const inns = this.stage.taverns;
    if (!inns) return;
    const reach = inns.radius + 20;
    for (let i = 0; i < this.taverns.length; i++) {
      const t = this.taverns[i]!;
      if (t.rebuild > 0) {
        t.rebuild -= dt;
        if (t.rebuild <= 0) {
          t.hp = inns.maxHp;
          this.tavernEvent.index = i;
          this.events.emit('tavernRebuilt', this.tavernEvent);
        }
        continue;
      }
      let dps = 0;
      for (const k of this.hash.query(t.x, t.y, reach, this.near)) {
        const e = this.enemies.list[k]!;
        if (e.alive && (e.x - t.x) ** 2 + (e.y - t.y) ** 2 <= reach * reach) dps += e.def.damage;
      }
      if (dps === 0) continue;
      t.hp -= dps * inns.damageTakenMultiplier * dt;
      if (t.hp <= 0) {
        t.hp = 0;
        t.rebuild = inns.rebuildSec;
        this.tavernEvent.index = i;
        this.events.emit('tavernBroken', this.tavernEvent);
      }
    }
  }

  private hurtPlayer(base: number): void {
    const p = this.player;
    if (p.invuln > 0 || this.inSafeZone) return;
    const signature = this.character.signature;
    const bonus = signature?.kind === 'lowHealthArmor' && p.hp <= p.stats.maxHp / 2 ? signature.armor : 0;
    const damage = computeDamage(base, 1, p.stats.armor + bonus);
    p.hp -= damage;
    p.invuln = PLAYER_INVULN_SEC;
    this.events.emit('playerHurt', { hp: p.hp, damage });
  }

  private updateBolts(dt: number): void {
    const p = this.player;
    for (const b of this.bolts.list) {
      if (!b.alive) continue;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      const dx = b.x - p.x;
      const dy = b.y - p.y;
      const min = b.radius + p.radius;
      if (p.invuln <= 0 && dx * dx + dy * dy < min * min) {
        this.hurtPlayer(b.damage);
        b.alive = false;
      } else if (b.life <= 0) b.alive = false;
    }
  }

  private updateAbilities(dt: number, useUltimate: boolean): void {
    this.itemCooldown = Math.max(0, this.itemCooldown - dt);
    this.ultimateCooldown = Math.max(0, this.ultimateCooldown - dt);
    const p = this.player;
    const item = this.content.emergencyItem;
    if (item && !this.inSafeZone && this.itemCooldown === 0 && this.countNearby(item.radius, item.nearbyEnemies) >= item.nearbyEnemies) {
      this.itemCooldown = item.cooldown;
      p.invuln = Math.max(p.invuln, item.guard);
      this.sweep('emergency-item', 'fx-slash', item.radius, 360, 0, item.knockback, Math.atan2(p.facingY, p.facingX));
    }

    const ult = this.character.ultimate;
    if (!ult || !useUltimate || this.ultimateCooldown > 0 || this.inSafeZone) return;
    this.ultimateCooldown = ult.cooldown;
    if (ult.heal) p.hp = Math.min(p.stats.maxHp, p.hp + ult.heal);
    if (ult.guard) p.invuln = Math.max(p.invuln, ult.guard);
    this.sweep(
      'ultimate',
      'fx-slash',
      ult.radius,
      ult.arcDeg,
      computeDamage(ult.damage, p.stats.might),
      ult.knockback,
      Math.atan2(p.facingY, p.facingX),
    );
    if (ult.magnet) for (const gem of this.gems.list) gem.magnet = true;
  }

  private countNearby(radius: number, limit: number): number {
    const p = this.player;
    const near = this.hash.query(p.x, p.y, radius, this.near);
    let count = 0;
    for (const i of near) {
      const e = this.enemies.list[i]!;
      if (e.alive && (e.x - p.x) ** 2 + (e.y - p.y) ** 2 <= radius ** 2 && ++count >= limit) break;
    }
    return count;
  }

  private updateWeapons(dt: number): void {
    const p = this.player;
    for (const w of this.weapons.values()) {
      const signature = this.character.signature;
      w.timer -= signature?.kind === 'movingCooldown' && p.moving ? dt / signature.multiplier : dt;
      if (w.timer > 0 || this.inSafeZone) continue; // in the tavern the cooldown still runs, so it fires on the way out
      const fired = w.def.kind === 'arc' ? this.fireArc(w) : this.fireProjectiles(w);
      // No target: retry next tick instead of wasting the cooldown.
      w.timer = fired ? Math.max(0.1, w.stats.cooldown * p.stats.cooldown) : 0;
    }
  }

  private fireArc(w: WeaponInstance): boolean {
    const p = this.player;
    const s = w.stats;
    const radius = s.area * p.stats.area;
    const damage = this.weaponDamage(s.damage, radius);
    const knockback = this.weaponKnockback(s.knockback);
    const facing = Math.atan2(p.facingY, p.facingX);
    for (let c = 0; c < s.count; c++) {
      const angle = facing + (c * Math.PI * 2) / s.count;
      this.sweep(w.def.id, w.def.sprite, radius, s.arcDeg, damage, knockback, angle);
    }
    return true;
  }

  private sweep(weaponId: string, sprite: string, radius: number, arcDeg: number, damage: number, knockback: number, angle: number): void {
    const p = this.player;
    const half = (arcDeg * Math.PI) / 360;
    const list = this.enemies.list;
    const near = this.near;
    this.hash.query(p.x, p.y, radius + this.maxEnemyRadius, near);
    for (let k = 0; k < near.length; k++) {
      const e = list[near[k]!]!;
      if (!e.alive) continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist > radius + e.def.radius) continue;
      let diff = Math.atan2(dy, dx) - angle;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      if (Math.abs(diff) > half && dist > e.def.radius + p.radius) continue;
      if (damage > 0) this.hitEnemy(e, damage, dx / (dist || 1), dy / (dist || 1), knockback);
      else this.pushEnemy(e, dx / (dist || 1), dy / (dist || 1), knockback);
    }
    this.emitFire(weaponId, sprite, angle, radius, arcDeg);
  }

  private weaponDamage(base: number, radius: number): number {
    const signature = this.character.signature;
    const p = this.player;
    if (
      signature &&
      ((signature.kind === 'movingDamage' && p.moving) ||
        (signature.kind === 'stillDamage' && !p.moving) ||
        (signature.kind === 'crowdDamage' && this.countNearby(radius, signature.enemies) >= signature.enemies))
    )
      base *= signature.multiplier;
    return computeDamage(base, p.stats.might);
  }

  private weaponKnockback(base: number): number {
    const signature = this.character.signature;
    return signature?.kind === 'knockback' ? base * signature.multiplier : base;
  }

  private fireProjectiles(w: WeaponInstance): boolean {
    const p = this.player;
    const s = w.stats;
    const distance = s.speed * s.lifetime;
    const radius = s.area * p.stats.area;
    let target: Enemy | undefined;
    let best = Infinity;
    for (const e of this.enemies.list) {
      if (!e.alive) continue;
      const d2 = (e.x - p.x) ** 2 + (e.y - p.y) ** 2;
      if (d2 < best && d2 <= (distance + radius + e.def.radius) ** 2) {
        best = d2;
        target = e;
      }
    }
    if (!target) return false;
    const base = Math.atan2(target.y - p.y, target.x - p.x);
    const spread = 0.18;
    const damage = this.weaponDamage(s.damage, 160);
    const knockback = this.weaponKnockback(s.knockback);
    for (let c = 0; c < s.count; c++) {
      const pr = this.projectiles.acquire();
      if (!pr) break;
      const angle = base + (c - (s.count - 1) / 2) * spread;
      pr.x = p.x;
      pr.y = p.y;
      pr.vx = Math.cos(angle) * s.speed;
      pr.vy = Math.sin(angle) * s.speed;
      pr.damage = damage;
      pr.radius = radius;
      pr.knockback = knockback;
      pr.pierceLeft = Math.max(1, s.pierce);
      pr.life = s.lifetime;
      pr.maxLife = s.lifetime;
      pr.sprite = w.def.sprite;
      pr.weaponId = w.def.id;
      pr.hitCount = 0;
      // radius = how far it flies, arcDeg 0 marks a projectile
      this.emitFire(w.def.id, w.def.sprite, angle, distance, 0);
    }
    return true;
  }

  private updateProjectiles(dt: number): void {
    const list = this.enemies.list;
    const near = this.near;
    for (const pr of this.projectiles.list) {
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;
      if (pr.life <= 0) {
        pr.alive = false;
        continue;
      }
      this.hash.query(pr.x, pr.y, pr.radius + this.maxEnemyRadius, near);
      for (let k = 0; k < near.length && pr.alive; k++) {
        const e = list[near[k]!]!;
        if (!e.alive || alreadyHit(pr, e.slot)) continue;
        const dx = e.x - pr.x;
        const dy = e.y - pr.y;
        const min = pr.radius + e.def.radius;
        if (dx * dx + dy * dy > min * min) continue;
        const speed = Math.hypot(pr.vx, pr.vy) || 1;
        this.hitEnemy(e, pr.damage, pr.vx / speed, pr.vy / speed, pr.knockback);
        if (pr.hitCount < MAX_PROJECTILE_HITS) pr.hits[pr.hitCount++] = e.slot;
        if (--pr.pierceLeft <= 0) pr.alive = false;
      }
    }
  }

  private updateGems(dt: number): void {
    const p = this.player;
    const pickup = p.stats.pickupRadius;
    for (const g of this.gems.list) {
      const dx = p.x - g.x;
      const dy = p.y - g.y;
      const dist = Math.hypot(dx, dy);
      if (dist < GEM_COLLECT_RADIUS) {
        g.alive = false;
        this.addXp(g.value);
        continue;
      }
      if (!g.magnet && dist < pickup) g.magnet = true;
      if (g.magnet) {
        const step = Math.min(dist, (GEM_MAGNET_SPEED + p.stats.moveSpeed) * dt);
        g.x += (dx / dist) * step;
        g.y += (dy / dist) * step;
      }
    }
  }

  // ---------------------------------------------------------------- helpers

  private emitFire(weaponId: string, sprite: string, angle: number, radius: number, arcDeg: number): void {
    const event = this.fireEvent;
    event.weaponId = weaponId;
    event.sprite = sprite;
    event.x = this.player.x;
    event.y = this.player.y;
    event.angle = angle;
    event.radius = radius;
    event.arcDeg = arcDeg;
    this.events.emit('weaponFired', event);
  }

  private hitEnemy(e: Enemy, damage: number, nx: number, ny: number, knockback: number): void {
    e.hp -= damage;
    e.hitFlash = 0.1;
    const ev = this.hitEvent;
    ev.x = e.x;
    ev.y = e.y;
    ev.radius = e.def.radius;
    ev.damage = damage;
    this.events.emit('enemyHit', ev);
    this.pushEnemy(e, nx, ny, knockback);
    if (e.hp > 0) return;
    e.alive = false;
    this.kills++;
    const signature = this.character.signature;
    if (signature?.kind === 'healOnKill') {
      const p = this.player;
      p.hp = Math.min(p.stats.maxHp, p.hp + signature.hp);
    }
    this.dropGem(e.x, e.y, e.def.xp);
    if (e.def.boss) this.bossKilled = true;
  }

  private pushEnemy(e: Enemy, nx: number, ny: number, knockback: number): void {
    const k = knockback * (1 - e.def.weight);
    e.kx += nx * k;
    e.ky += ny * k;
  }

  private dropGem(x: number, y: number, value: number): void {
    const g = this.gems.acquire();
    if (g) {
      g.x = x;
      g.y = y;
      g.value = value;
      g.magnet = false;
      return;
    }
    // Pool full: merge the value into an existing gem so no XP is lost.
    const list = this.gems.list;
    if (list.length > 0) list[this.rng.int(list.length)]!.value += value;
  }

  private addXp(amount: number): void {
    this.xp += amount;
    while (this.xp >= this.xpNext) {
      this.xp -= this.xpNext;
      this.level++;
      this.xpNext = xpToNext(this.level, this.content.progression);
      this.pendingLevelUps++;
    }
  }

  private openLevelUp(): void {
    this.pendingChoices = rollUpgradeChoices(this.content, { weapons: this.levelsOf(), passives: this.passives }, this.rng);
    this.status = 'levelup';
    this.events.emit('levelUp', { level: this.level, choices: this.pendingChoices });
  }

  private levelsOf(): Map<string, number> {
    const m = new Map<string, number>();
    for (const [id, w] of this.weapons) m.set(id, w.level);
    return m;
  }

  private addWeapon(id: string): void {
    const def = this.content.weapons[id];
    if (!def || this.weapons.has(id)) return;
    this.weapons.set(id, { def, level: 1, timer: 0.5, stats: weaponStatsAtLevel(def, 1, { ...def.base }) });
  }

  private evolveWeapons(): void {
    for (const [id, weapon] of this.weapons) {
      const recipe = weapon.def.evolution;
      if (!recipe || weapon.level < weaponMaxLevel(weapon.def) || !this.passives.has(recipe.requiresPassive)) continue;
      const def = this.content.weapons[recipe.into];
      if (!def || this.weapons.has(def.id)) continue;
      this.weapons.delete(id);
      this.weapons.set(def.id, { def, level: 1, timer: weapon.timer, stats: { ...def.base } });
    }
  }

  private recomputeStats(): void {
    const p = this.player;
    const oldMax = p.stats.maxHp;
    applyPassives(this.character.stats, this.passives, this.content.passives, p.stats);
    p.hp += Math.max(0, p.stats.maxHp - oldMax);
  }

  private finish(victory: boolean): void {
    this.status = victory ? 'victory' : 'defeat';
    this.events.emit('runEnded', { stageId: this.stage.id, victory, timeSec: this.elapsed, kills: this.kills });
  }
}
