import { DIGIT_FRAMES, SKILL_ATLAS, textureScale } from '@tks/game-assets';
import type { SimEvents, Simulation } from '@tks/game-core';
import * as Phaser from 'phaser';
import type { BattleWorld } from './city/battle-world';
import { CRYSTALS, crystalTier } from './city/crystals';
import type { Quality } from '../settings';
import { SkillEffects } from './skill-effects';

const CULL_MARGIN = 96;
/** A slot whose sprite jumps further than this in one frame was reused by a new enemy. */
const RESPAWN_JUMP = 48;

interface SlotSprite {
  img: Phaser.GameObjects.Image;
  seen: number;
  flashing: boolean;
  scale: number;
  /** Last drawn position, to spot deaths (slot not seen again while it was on screen). */
  x: number;
  y: number;
  key: string;
  /** Seconds since this enemy's attack started (Infinity: not attacking). */
  atkT: number;
  /** HP bar, made the first time this slot's enemy is hurt. */
  barBg?: Phaser.GameObjects.Image;
  bar?: Phaser.GameObjects.Image;
}

/** Floating damage number: up to 4 digit images rising and fading. */
interface DamageNum {
  digits: Phaser.GameObjects.Image[];
  len: number;
  x: number;
  y: number;
  t: number;
}
const DMG_DUR = 0.65;
const DIGIT_STEP = 11; // px between digit centres; the outlines overlap a little
const BAR_H = 4;

/** Death animation: the enemy flattens and fades while a puff expands. */
interface Ghost {
  img: Phaser.GameObjects.Image;
  puff: Phaser.GameObjects.Image;
  t: number;
  scale: number;
}
const GHOST_DUR = 0.22;

/** Pool of images keyed by simulation slot. Created lazily, never destroyed during a run. */
class SlotSprites {
  private readonly slots: (SlotSprite | undefined)[] = [];
  private readonly used: SlotSprite[] = [];

  constructor(private readonly scene: Phaser.Scene) {}

  get(slot: number, texture: string, frame: number): SlotSprite {
    let s = this.slots[slot];
    if (!s) {
      // NaN: no previous position, so no false death puff
      s = {
        img: this.scene.add.image(0, 0, texture),
        seen: 0,
        flashing: false,
        scale: textureScale(texture),
        x: NaN,
        y: NaN,
        key: texture,
        atkT: Infinity,
      };
      s.img.setScale(s.scale);
      this.slots[slot] = s;
      this.used.push(s);
    } else if (s.key !== texture) {
      s.key = texture;
      s.atkT = Infinity;
      s.img.setTexture(texture);
      s.scale = textureScale(texture);
      s.img.setScale(s.scale);
    }
    s.seen = frame;
    return s;
  }

  /** The sprite of `slot`, if it was ever drawn. */
  at(slot: number): SlotSprite | undefined {
    return this.slots[slot];
  }

  /** Hides sprites not drawn this frame; `onGone` gets those that vanished from inside `view` (deaths). */
  hideUnseen(frame: number, view?: Phaser.Geom.Rectangle, onGone?: (s: SlotSprite) => void): number {
    let visible = 0;
    for (const s of this.used) {
      if (s.seen !== frame) {
        if (onGone && s.seen === frame - 1 && view!.contains(s.x, s.y)) onGone(s);
        s.img.setVisible(false);
        s.barBg?.setVisible(false);
        s.bar?.setVisible(false);
      } else if (s.img.visible) visible++;
    }
    return visible;
  }
}

/** Syncs simulation state to Phaser objects each frame: the only place sim data meets sprites. */
export class EntityRenderer {
  readonly player: Phaser.GameObjects.Image;
  private readonly enemies: SlotSprites;
  private readonly projectiles: SlotSprites;
  private readonly gems: SlotSprites;
  private readonly bolts: SlotSprites;
  private readonly skills: SkillEffects;
  private readonly ghosts: Ghost[] = [];
  private readonly playerScale: number;
  private readonly ownWeaponSprite: string;
  private attackT = Infinity;
  private frame = 0;
  private time = 0;
  /** Stills face left. Ease the signed scale through zero for a quick spin on turns. */
  private turn = -1;
  private walkPhase = 0;
  /** 1 right after a swing, decays to 0: a small lunge. */
  private punch = 0;
  private readonly damageNums: DamageNum[] = [];
  private nextDamageNum = 0;
  private readonly onEnemyGone = (s: SlotSprite) => this.spawnGhost(s);
  visibleSprites = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly sim: Simulation,
    private readonly quality: Quality,
    private readonly world?: BattleWorld,
  ) {
    this.enemies = new SlotSprites(scene);
    this.projectiles = new SlotSprites(scene);
    this.gems = new SlotSprites(scene);
    this.bolts = new SlotSprites(scene);
    const sprite = sim.character.sprite;
    this.skills = new SkillEffects(scene, sim, quality);
    this.ownWeaponSprite = sim.content.weapons[sim.character.startingWeapon]?.sprite ?? '';
    this.player = scene.add.image(0, 0, sprite).setOrigin(0.5, 0.9);
    if (world) this.player.setVisible(false);
    this.playerScale = textureScale(sprite);
    const maxNums = quality === 'low' ? 16 : 48;
    for (let i = 0; i < maxNums; i++) {
      const digits: Phaser.GameObjects.Image[] = [];
      for (let d = 0; d < 4; d++) digits.push(scene.add.image(0, 0, 'fx-digits', DIGIT_FRAMES[0]).setVisible(false).setDepth(1e7));
      this.damageNums.push({ digits, len: 0, x: 0, y: 0, t: DMG_DUR });
    }
    const maxGhosts = quality === 'low' ? 0 : 24;
    for (let i = 0; i < maxGhosts; i++) {
      this.ghosts.push({
        img: scene.add.image(0, 0, 'fx-poof').setVisible(false).setOrigin(0.5, 0.9),
        puff: scene.add.image(0, 0, 'fx-poof').setVisible(false),
        t: GHOST_DUR,
        scale: 1,
      });
    }
  }

  private spawnGhost(s: SlotSprite): void {
    let g: Ghost | undefined;
    for (const c of this.ghosts) if (c.t >= GHOST_DUR) g = c;
    if (!g) return; // all busy: skip rather than allocate
    g.t = 0;
    g.scale = s.scale;
    if (!this.world)
      g.img
        .setTexture(s.img.texture.key, s.img.frame.name)
        .setFlipX(s.img.flipX)
        .setPosition(s.x, s.y)
        .setDepth(s.y)
        .setTint(0x707070)
        .setTintMode(Phaser.TintModes.ADD)
        .setVisible(true);
    g.puff
      .setPosition(s.x, s.y - 14)
      .setDepth(s.y + 1)
      .setVisible(true);
  }

  /** Shows `damage` rising from (x, y) in `tint`. Reuses the oldest number when all are in flight. */
  damageNumber(x: number, y: number, damage: number, tint: number): void {
    const d = this.damageNums[this.nextDamageNum]!;
    this.nextDamageNum = (this.nextDamageNum + 1) % this.damageNums.length;
    let n = Math.min(9999, Math.max(1, Math.round(damage)));
    d.len = n >= 1000 ? 4 : n >= 100 ? 3 : n >= 10 ? 2 : 1;
    d.x = x + ((this.nextDamageNum % 5) - 2) * 7; // stagger so numbers from one swing don't stack exactly
    d.y = y;
    d.t = 0;
    for (let i = d.len - 1; i >= 0; i--) {
      d.digits[i]!.setFrame(DIGIT_FRAMES[n % 10]!)
        .setTint(tint)
        .setVisible(true);
      n = Math.floor(n / 10);
    }
    for (let i = d.len; i < 4; i++) d.digits[i]!.setVisible(false);
  }

  enemySkill(e: SimEvents['enemySkill']): void {
    const s = this.enemies.at(e.slot);
    if (s) s.atkT = 0;
    this.skills.enemySkill(e);
  }

  fire(e: SimEvents['weaponFired']): void {
    this.skills.fire(e);
    if (e.weaponId !== 'ultimate' && e.sprite !== this.ownWeaponSprite) return;
    this.world?.attack(e.angle, e.arcDeg >= 360);
    this.attackT = 0;
    this.punch = 1;
  }

  hit(x: number, y: number, radius: number, damage: number): void {
    this.skills.impact(x, y - radius * 1.45);
    this.damageNumber(x, y - 58 - radius * 1.5, damage, 0xffd75a);
  }

  /** Single still image: procedural hop and waddle, breathing, spin to turn, lunge on each swing. */
  private renderStillPlayer(dt: number, tint: number): void {
    const p = this.sim.player;
    const facing = p.facingX < 0 ? 1 : -1;
    this.turn += (facing - this.turn) * Math.min(1, dt * 14);
    let sx: number;
    let sy: number;
    let lift = 0;
    let tilt = 0;
    if (p.moving) {
      this.walkPhase += dt * 11;
      const hop = Math.abs(Math.sin(this.walkPhase));
      lift = hop * 5;
      sy = 1 + (hop - 0.35) * 0.1; // stretch in the air, squash on landing
      sx = 2 - sy;
      tilt = Math.sin(this.walkPhase) * 0.07 + p.facingX * 0.05;
    } else {
      this.walkPhase = 0;
      const breathe = Math.sin(this.time * 3);
      sy = 1 + breathe * 0.025;
      sx = 1 - breathe * 0.015;
    }
    sx *= 1 + this.punch * 0.12;
    sy *= 1 - this.punch * 0.08;
    this.player
      .setPosition(p.x, p.y - lift)
      .setDepth(p.y + 1)
      .setRotation(tilt)
      .setTint(tint)
      .setScale(this.playerScale * sx * (Math.abs(this.turn) < 0.2 ? 0.2 * Math.sign(this.turn || 1) : this.turn), this.playerScale * sy);
  }

  render(dt: number, view: Phaser.Geom.Rectangle, alpha: number): void {
    const frame = ++this.frame;
    this.time += dt;
    const sim = this.sim;
    const p = sim.player;
    const detailed = this.quality === 'high';
    const x0 = view.x - CULL_MARGIN;
    const y0 = view.y - CULL_MARGIN;
    const x1 = view.right + CULL_MARGIN;
    const y1 = view.bottom + CULL_MARGIN;

    this.punch = Math.max(0, this.punch - dt * 7);
    this.attackT += dt;
    // Hurt: a smooth red pulse instead of a hard blink.
    const hurt = p.invuln > 0 ? 0.5 + 0.5 * Math.sin(this.time * 25) : 0;
    const gb = Math.round(255 - 120 * hurt);
    const tint = 0xff0000 | (gb << 8) | gb;
    if (this.world) {
      this.world.begin(dt, alpha, this.attackT);
      this.player.setPosition(this.world.player.x, this.world.player.z);
    } else this.renderStillPlayer(dt, tint);

    let models = 0;
    for (const e of sim.enemies.list) {
      if (e.x < x0 || e.x > x1 || e.y < y0 || e.y > y1) continue;
      const s = this.enemies.get(e.slot, e.def.sprite, frame);
      if (detailed && Math.abs(s.x - e.x) + Math.abs(s.y - e.y) > RESPAWN_JUMP && view.contains(s.x, s.y)) {
        this.spawnGhost(s); // slot reused by a new enemy in the same frame the old one died
      }
      s.x = e.x;
      s.y = e.y;
      const img = s.img;
      const flash = e.hitFlash > 0;
      let ex = 1;
      let ey = 1;
      let lift = 0;
      let tilt = 0;
      // Contact motion uses the same cadence on both renderers, independently of the skill cooldowns.
      if (dt > 0 && s.atkT >= 0.72) {
        const dx = p.x - e.x;
        const dy = p.y - e.y;
        const reach = e.def.radius + p.radius + 6;
        if (dx * dx + dy * dy < reach * reach) {
          s.atkT = 0;
          if (!e.def.skills?.slam) this.skills.contact(e.x, e.y - e.def.radius * 1.5, e.def.radius, Math.atan2(dy, dx));
        }
      }
      s.atkT += dt;
      if (!this.world && detailed) {
        // Hop speed follows walk speed; the slot offsets the phase so a crowd never moves in lockstep.
        const phase = this.time * e.def.speed * 0.13 + e.slot * 1.7;
        const hop = Math.abs(Math.sin(phase));
        lift = hop * 3;
        ey = 1 + (hop - 0.35) * 0.08;
        ex = 2 - ey;
        tilt = Math.sin(phase) * 0.1 + Math.max(-0.35, Math.min(0.35, e.kx * 0.002));
        if (flash) {
          ex *= 1.18;
          ey *= 0.84;
        }
      }
      if (this.world) {
        this.world.enemy(e, s.atkT);
        img.setVisible(false);
        models++;
      } else {
        img
          .setVisible(true)
          .setPosition(e.x, e.y - lift)
          .setDepth(e.y)
          .setOrigin(0.5, 0.9)
          .setRotation(tilt)
          .setScale(s.scale * ex, s.scale * ey)
          .setFlipX(e.x < p.x);
        if (flash !== s.flashing) {
          s.flashing = flash;
          if (flash) img.setTint(0x5a5a5a).setTintMode(Phaser.TintModes.ADD);
          else img.setTint(0xffffff).setTintMode(Phaser.TintModes.MULTIPLY);
        }
      }
      // Low quality keeps boss health readable without two extra draws for every wounded soldier.
      if (e.hp < e.maxHp && (detailed || e.def.boss)) {
        if (!s.bar) {
          s.barBg = this.scene.add.image(0, 0, 'fx-px').setTint(0x2a1a10).setAlpha(0.85);
          s.bar = this.scene.add.image(0, 0, 'fx-px').setTint(0xe0443a).setOrigin(0, 0.5);
        }
        const w = Math.max(28, Math.min(90, e.def.radius * 2.4));
        const by = e.y - (this.world ? e.def.radius * 4.7 + 16 : e.def.radius * 1.5 + 48); // just above the head
        s.barBg!.setVisible(true)
          .setPosition(e.x, by)
          .setDisplaySize(w + 2, BAR_H + 2)
          .setDepth(5e4 + e.y);
        s.bar
          .setVisible(true)
          .setPosition(e.x - w / 2, by)
          .setDisplaySize(Math.max(1, (w * e.hp) / e.maxHp), BAR_H)
          .setDepth(5e4 + e.y + 0.5);
      } else if (s.bar?.visible) {
        s.bar.setVisible(false);
        s.barBg!.setVisible(false);
      }
    }

    for (const pr of sim.projectiles.list) {
      if (pr.x < x0 || pr.x > x1 || pr.y < y0 || pr.y > y1) continue;
      const img = this.projectiles.get(pr.slot, SKILL_ATLAS, frame).img;
      this.skills.projectile(img, pr, dt);
    }

    for (const b of sim.bolts.list) {
      if (b.x < x0 || b.x > x1 || b.y < y0 || b.y > y1) continue;
      const img = this.bolts.get(b.slot, SKILL_ATLAS, frame).img;
      this.skills.bolt(img, b);
    }
    this.skills.update(dt);

    for (const g of sim.gems.list) {
      if (g.x < x0 || g.x > x1 || g.y < y0 || g.y > y1) continue;
      const tier = crystalTier(g.value);
      const phase = this.time * 3.2 + g.slot * 2.4;
      if (this.world) {
        this.world.crystals.add(tier, g.x, g.y, phase, g.magnet);
        models++;
        continue;
      }
      const { key, size } = CRYSTALS[tier];
      const img = this.gems.get(g.slot, key, frame).img;
      const scale = (44 / img.width) * size;
      img
        .setVisible(true)
        .setPosition(g.x, g.y - size * (11 + Math.sin(phase) * 2) - (g.magnet ? 6 : 0))
        .setScale(scale * (0.97 + Math.cos(phase) * 0.07), scale)
        .setRotation(Math.sin(phase * 0.6) * 0.1)
        .setDepth(g.y - 1000);
    }

    this.visibleSprites =
      models +
      this.enemies.hideUnseen(frame, view, detailed ? this.onEnemyGone : undefined) +
      this.projectiles.hideUnseen(frame) +
      this.gems.hideUnseen(frame) +
      this.bolts.hideUnseen(frame);

    for (const g of this.ghosts) {
      if (g.t >= GHOST_DUR) continue;
      g.t += dt;
      const k = Math.min(1, g.t / GHOST_DUR);
      g.img.setScale(g.scale * (1 + k * 0.4), g.scale * (1 - k * 0.9)).setAlpha(0.8 * (1 - k));
      g.puff.setScale(0.4 + k * 0.6).setAlpha(0.6 * (1 - k));
      if (k >= 1) {
        g.img.setVisible(false);
        g.puff.setVisible(false);
      }
    }

    for (const d of this.damageNums) {
      if (d.t >= DMG_DUR) continue;
      d.t += dt;
      const k = Math.min(1, d.t / DMG_DUR);
      const rise = 28 * (1 - (1 - k) * (1 - k));
      const scale = 0.65 * (k < 0.12 ? 1.5 - (k / 0.12) * 0.5 : 1); // pop in, then settle
      const alpha = k < 0.6 ? 1 : (1 - k) / 0.4;
      for (let i = 0; i < d.len; i++) {
        d.digits[i]!.setPosition(d.x + (i - (d.len - 1) / 2) * DIGIT_STEP * scale * 2, d.y - rise)
          .setScale(scale)
          .setAlpha(alpha)
          .setVisible(k < 1);
      }
    }
  }
}
