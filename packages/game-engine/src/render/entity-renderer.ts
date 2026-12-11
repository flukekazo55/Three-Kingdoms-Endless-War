import { ART_ANIM, FRAME, textureScale, type ArtAnim } from '@tks/game-assets';
import type { Simulation } from '@tks/game-core';
import * as Phaser from 'phaser';
import type { Quality } from '../settings';

/** The player draws above every effect (depth y + 1e5) so his own swings never hide him. Numbers stay on top at 1e7. */
const PLAYER_DEPTH = 2e5;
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
  /** Texture key asked for; the image may show another (an enemy's attack strip). */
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

/** GIF-animated enemy: `idle` is its walk loop, `attack` plays on contact with `effect` around it. */
interface EnemyAnim {
  walkKey: string;
  walk: ArtAnim;
  attackKey: string;
  attack?: ArtAnim;
  effectKey: string;
  effect?: ArtAnim;
  /** false when a slam skill already shows effect.gif, so touching the player doesn't play it twice. */
  contactFx: boolean;
}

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

  /** Hides sprites not drawn this frame; `onGone` gets those that vanished from inside `view` (deaths). */
  /** The sprite of `slot`, if it was ever drawn. */
  at(slot: number): SlotSprite | undefined {
    return this.slots[slot];
  }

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

interface Effect {
  img: Phaser.GameObjects.Image;
  /** Weapon art swung through the arc, when the weapon has art. */
  weapon: Phaser.GameObjects.Image;
  t: number;
  dur: number;
  from: number;
  sweep: number;
  /** Full-circle swing: the trail spins with the weapon. */
  spin: boolean;
  /** Hand-drawn effect strip playing frame by frame instead of the procedural trail. */
  anim?: ArtAnim;
}

/** Syncs simulation state to Phaser objects each frame: the only place sim data meets sprites. */
export class EntityRenderer {
  readonly player: Phaser.GameObjects.Image;
  private readonly enemies: SlotSprites;
  private readonly projectiles: SlotSprites;
  private readonly gems: SlotSprites;
  private readonly bolts: SlotSprites;
  /** Enemy sprite → its effect2.gif, drawn on each hostile bolt. */
  private readonly boltFx: Record<string, { key: string; anim: ArtAnim }> = {};
  private readonly effects: Effect[] = [];
  private readonly ghosts: Ghost[] = [];
  private readonly playerScale: number;
  private readonly gemFrames = ART_ANIM['gem']?.frames ?? 1;
  /** Hand-animated strips (`<sprite>-idle`, `<sprite>-attack`); when present they replace the procedural motion. */
  private readonly idleKey: string;
  private readonly idle?: ArtAnim;
  /** Attack strip in use: switches to `-attack-evolved` once the signature weapon has evolved. */
  private attackKey: string;
  private attack?: ArtAnim;
  private readonly baseAttackKey: string;
  private readonly evoAttackKey: string;
  /** Weapons that are an evolution of another (they also play the owner's effect-evolved.gif). */
  private readonly evolvedIds = new Set<string>();
  private readonly ultimateKey: string;
  private readonly ultimate?: ArtAnim;
  /** Weapon whose swing the attack animation already shows, so its separate weapon sprite is hidden. */
  private readonly ownWeaponSprite: string;
  /** Weapon sprite → its owner's effect.gif, so a weapon picked up from another general shows his effect. */
  private readonly weaponFx: Record<
    string,
    { key: string; anim: ArtAnim; scale: number; evoKey: string; evo?: ArtAnim; evoId: string; evoRing: boolean }
  > = {};
  private attackT = Infinity;
  private idleT = 0;
  private flip = false;
  private playerKey = '';
  private frame = 0;
  private time = 0;
  /** -1..1, eases toward the facing direction so turning reads as a quick spin. */
  private turn = 1;
  private walkPhase = 0;
  /** 1 right after a swing, decays to 0: a small lunge. */
  private punch = 0;
  private readonly enemyAnims: Record<string, EnemyAnim> = {};
  private readonly damageNums: DamageNum[] = [];
  private nextDamageNum = 0;
  private readonly onEnemyGone = (s: SlotSprite) => this.spawnGhost(s);
  visibleSprites = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly sim: Simulation,
    private readonly quality: Quality,
  ) {
    this.enemies = new SlotSprites(scene);
    this.projectiles = new SlotSprites(scene);
    this.gems = new SlotSprites(scene);
    this.bolts = new SlotSprites(scene);
    const sprite = sim.character.sprite;
    this.idleKey = `${sprite}-idle`;
    this.idle = ART_ANIM[this.idleKey];
    this.baseAttackKey = this.attackKey = `${sprite}-attack`;
    this.attack = ART_ANIM[this.attackKey];
    this.evoAttackKey = `${sprite}-attack-evolved`;
    this.ultimateKey = `${sprite}-ultimate`;
    this.ultimate = ART_ANIM[this.ultimateKey];
    for (const w of Object.values(sim.content.weapons)) if (w.evolution) this.evolvedIds.add(w.evolution.into);
    for (const ch of Object.values(sim.content.characters)) {
      const weapon = sim.content.weapons[ch.startingWeapon];
      const key = `${ch.sprite}-effect`;
      const anim = ART_ANIM[key];
      const evoKey = `${ch.sprite}-effect-evolved`;
      if (weapon && anim) {
        this.weaponFx[weapon.sprite] = {
          key,
          anim,
          scale: weapon.effectScale ?? 1,
          evoKey,
          evo: ART_ANIM[evoKey],
          evoId: weapon.evolution?.into ?? '',
          evoRing: weapon.evolvedFx === 'ring',
        };
      }
    }
    this.ownWeaponSprite = sim.content.weapons[sim.character.startingWeapon]?.sprite ?? '';
    this.player = scene.add.image(0, 0, sprite).setOrigin(0.5, 0.9);
    this.playerScale = textureScale(sprite);
    for (const def of Object.values(sim.content.enemies)) {
      const fx2 = ART_ANIM[`${def.sprite}-effect2`];
      if (fx2) this.boltFx[def.sprite] = { key: `${def.sprite}-effect2`, anim: fx2 };
      const walk = ART_ANIM[`${def.sprite}-idle`];
      if (!walk) continue;
      const attackKey = `${def.sprite}-attack`;
      const effectKey = `${def.sprite}-effect`;
      this.enemyAnims[def.sprite] = {
        walkKey: `${def.sprite}-idle`,
        walk,
        attackKey,
        attack: ART_ANIM[attackKey],
        effectKey,
        effect: ART_ANIM[effectKey],
        contactFx: !def.skills?.slam,
      };
    }
    const maxEffects = quality === 'low' ? 4 : 12;
    for (let i = 0; i < maxEffects; i++) {
      this.effects.push({
        img: scene.add.image(0, 0, 'fx-slash').setVisible(false).setBlendMode(Phaser.BlendModes.ADD),
        weapon: scene.add.image(0, 0, 'fx-slash').setVisible(false).setOrigin(0.12, 0.5),
        t: 0,
        dur: 0,
        from: 0,
        sweep: 0,
        spin: false,
      });
    }
    const maxNums = quality === 'low' ? 16 : 48;
    for (let i = 0; i < maxNums; i++) {
      const digits: Phaser.GameObjects.Image[] = [];
      for (let d = 0; d < 4; d++) digits.push(scene.add.image(0, 0, 'fx-digits', FRAME[0]).setVisible(false).setDepth(1e7));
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
      d.digits[i]!.setFrame(FRAME[n % 10]!)
        .setTint(tint)
        .setVisible(true);
      n = Math.floor(n / 10);
    }
    for (let i = d.len; i < 4; i++) d.digits[i]!.setVisible(false);
  }

  /** An enemy used a skill: it plays attack.gif; a slam also plays effect.gif over the hit area. */
  enemySkill(slot: number, sprite: string, skill: 'slam' | 'volley', x: number, y: number, radius: number): void {
    const s = this.enemies.at(slot);
    if (s) s.atkT = 0;
    const a = this.enemyAnims[sprite];
    if (skill === 'slam' && a?.effect) this.playEffect(a.effectKey, a.effect, x, y - 20, radius * 2 * 1.125); // ring drawn ~0.9 of its frame
  }

  /** Plays a GIF effect strip once, centred at (x, y) and `size` px wide. Skipped when every effect is busy. */
  private playEffect(key: string, anim: ArtAnim, x: number, y: number, size: number, rotation = 0): void {
    let e: Effect | undefined;
    for (const fx of this.effects) if (fx.t >= fx.dur) e = fx;
    if (!e) return;
    e.anim = anim;
    e.spin = false;
    e.t = 0;
    e.dur = (anim.frames * anim.ms) / 1000;
    e.weapon.setVisible(false);
    e.img
      .setTexture(key, FRAME[0])
      .setPosition(x, y)
      .setRotation(rotation)
      .setScale(size / this.scene.textures.getFrame(key, FRAME[0]).width)
      .setVisible(true)
      .setAlpha(1)
      .setDepth(y + 1e5)
      .setBlendMode(Phaser.BlendModes.NORMAL);
  }

  /**
   * A projectile weapon fired. The effect rides the projectile (the evolved effect, once evolved); an evolved shot
   * also lays the first effect along its path so both show. The owner plays attack.gif facing the target.
   */
  thrust(weaponId: string, texture: string, x: number, y: number, angle: number, reach: number): void {
    const evolved = this.evolvedIds.has(weaponId);
    const fx = this.weaponFx[texture];
    if (evolved && fx?.evo) {
      const len = reach * fx.scale;
      this.playEffect(fx.key, fx.anim, x + (Math.cos(angle) * len) / 2, y - 30 + (Math.sin(angle) * len) / 2, len, angle);
    }
    if (texture !== this.ownWeaponSprite) return;
    this.startAttack(evolved);
    this.flip = Math.cos(angle) < 0; // face the target for the whole attack
  }

  /** Id of the general's evolved signature weapon if he holds it, else ''. */
  private ownEvolvedId(): string {
    const into = this.sim.content.weapons[this.sim.character.startingWeapon]?.evolution?.into ?? '';
    return this.sim.weapons.has(into) ? into : '';
  }

  /** Plays the general's attack.gif from the start (the evolved one after his weapon evolved). */
  private startAttack(evolved: boolean): void {
    const key = evolved && ART_ANIM[this.evoAttackKey] ? this.evoAttackKey : this.baseAttackKey;
    this.attackKey = key;
    this.attack = ART_ANIM[key];
    if (!this.attack) return;
    this.attackT = 0;
    this.idleT = 0;
  }

  /** Arc weapon swing: crescent trail, plus the weapon art sweeping through the arc if it has art. */
  slash(weaponId: string, texture: string, x: number, y: number, angle: number, radius: number, arcDeg: number): void {
    this.punch = 1;
    if (weaponId === 'ultimate' && this.ultimate) {
      // The drawing fills its frame, so a frame of 2 × radius puts its edge on the hit edge.
      // Rotated to the facing: a ring looks the same, a directional slash points where he looks.
      this.playEffect(this.ultimateKey, this.ultimate, x, y - 30, radius * 2, angle);
      this.startAttack(this.evolvedIds.has(this.ownEvolvedId()));
      return;
    }
    const fx = this.weaponFx[texture];
    if (fx) {
      // The drawing fills its square frame edge to edge, so the frame spans the weapon's reach (2 × radius).
      this.playEffect(fx.key, fx.anim, x, y - 30, radius * 2 * fx.scale);
      const evolved = this.evolvedIds.has(weaponId);
      if (evolved && fx.evo) {
        // After evolving, the first effect still plays and effect-evolved.gif plays on top: centred if it is a ring,
        // otherwise (drawn pointing right) riding out the way he faces.
        const len = radius * 2 * fx.scale;
        if (fx.evoRing) this.playEffect(fx.evoKey, fx.evo, x, y - 30, len);
        else this.playEffect(fx.evoKey, fx.evo, x + (Math.cos(angle) * len) / 3, y - 30 + (Math.sin(angle) * len) / 3, len, angle);
      }
      if (texture === this.ownWeaponSprite) this.startAttack(evolved);
      return; // the GIF is the whole swing: no light ring, no spinning weapon
    }
    let e = this.effects[0]!;
    for (const fx of this.effects) if (fx.t >= fx.dur) e = fx;
    e.spin = arcDeg >= 360;
    e.t = 0;
    e.dur = e.spin ? 0.3 : 0.18;
    e.anim = undefined;
    e.sweep = (Math.min(arcDeg, 360) * Math.PI) / 180;
    e.from = angle - e.sweep / 2;
    e.img
      .setTexture(e.spin ? 'fx-whirl' : 'fx-slash')
      .setPosition(x, y - 18)
      .setRotation(e.spin ? e.from : angle)
      .setScale(radius / 52)
      .setVisible(true)
      .setAlpha(1)
      .setDepth(y + 1e5)
      .setBlendMode(Phaser.BlendModes.ADD);
    e.weapon.setVisible(false);
    if (texture === 'fx-slash') return;
    const evolvedTexture = this.evolvedIds.has(weaponId) ? `weapon-${weaponId}` : undefined;
    const weaponTexture = evolvedTexture && this.scene.textures.exists(evolvedTexture) ? evolvedTexture : texture;
    const w = this.scene.textures.get(weaponTexture).getSourceImage().width;
    e.weapon
      .setTexture(weaponTexture)
      .setPosition(x, y - 18)
      .setRotation(e.from)
      .setScale((radius * 0.95) / w)
      .setVisible(true)
      .setAlpha(1)
      .setDepth(y + 1e5 + 1);
  }

  /** Hand-animated general: plays the GIF frames as they are; the code only flips to face the move. */
  private renderAnimatedPlayer(dt: number, tint: number): void {
    const p = this.sim.player;
    const attacking = this.attack !== undefined && this.attackT * 1000 < this.attack.frames * this.attack.ms;
    if (!attacking) this.idleT += dt;
    const anim = attacking ? this.attack! : this.idle!;
    const key = attacking ? this.attackKey : this.idleKey;
    if (key !== this.playerKey) {
      this.playerKey = key;
      this.player.setTexture(key);
    }
    const i = Math.floor(((attacking ? this.attackT : this.idleT) * 1000) / anim.ms);
    const cur = attacking ? Math.min(i, anim.frames - 1) : i % anim.frames;
    if (!attacking) this.flip = p.facingX < 0; // no flip mid-swing
    this.player
      .setFrame(FRAME[cur]!)
      .setPosition(p.x, p.y)
      .setRotation(0)
      .setFlipX(this.flip)
      .setTint(tint)
      .setScale(this.playerScale)
      .setDepth(PLAYER_DEPTH + p.y);
  }

  /** Single still image: procedural hop and waddle, breathing, spin to turn, lunge on each swing. */
  private renderStillPlayer(dt: number, tint: number): void {
    const p = this.sim.player;
    const facing = p.facingX < 0 ? -1 : 1;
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
      .setDepth(PLAYER_DEPTH + p.y)
      .setRotation(tilt)
      .setTint(tint)
      .setScale(this.playerScale * sx * (Math.abs(this.turn) < 0.2 ? 0.2 * Math.sign(this.turn || 1) : this.turn), this.playerScale * sy);
  }

  render(dt: number, view: Phaser.Geom.Rectangle): void {
    const frame = ++this.frame;
    this.time += dt;
    const sim = this.sim;
    const p = sim.player;
    const detailed = this.quality === 'high';
    const timeMs = this.time * 1000;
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
    if (this.idle) this.renderAnimatedPlayer(dt, tint);
    else this.renderStillPlayer(dt, tint);

    for (const e of sim.enemies.list) {
      if (e.x < x0 || e.x > x1 || e.y < y0 || e.y > y1) continue;
      const a = this.enemyAnims[e.def.sprite];
      const s = this.enemies.get(e.slot, a ? a.walkKey : e.def.sprite, frame);
      if (detailed && Math.abs(s.x - e.x) + Math.abs(s.y - e.y) > RESPAWN_JUMP && s.img.visible && view.contains(s.x, s.y)) {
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
      if (a) {
        // GIF frames only, no procedural motion. Attack once on touching the player, then walk again.
        const atk = a.attack;
        const atkDur = atk ? (atk.frames * atk.ms) / 1000 : 0;
        if (atk && s.atkT >= atkDur) {
          const dx = e.x - p.x;
          const dy = e.y - p.y;
          const reach = e.def.radius + p.radius + 6;
          if (dx * dx + dy * dy < reach * reach) {
            s.atkT = 0;
            // effect.gif is drawn pointing right: turn it toward the player (a ring looks the same either way)
            if (a.effect && a.contactFx)
              this.playEffect(a.effectKey, a.effect, e.x, e.y - e.def.radius * 1.5, e.def.radius * 5, Math.atan2(-dy, -dx));
          }
        }
        s.atkT += dt;
        const attacking = atk && s.atkT < atkDur;
        const key = attacking ? a.attackKey : a.walkKey;
        const animFrame = attacking
          ? FRAME[Math.min(atk.frames - 1, Math.floor((s.atkT * 1000) / atk.ms))]!
          : FRAME[(Math.floor(timeMs / a.walk.ms) + e.slot) % a.walk.frames]!;
        if (img.texture.key !== key) img.setTexture(key, animFrame);
        else if (img.frame.name !== animFrame) img.setFrame(animFrame);
      } else if (detailed) {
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
      img
        .setVisible(true)
        .setPosition(e.x, e.y - lift)
        .setDepth(e.y)
        .setOrigin(0.5, 0.9)
        .setRotation(tilt)
        .setScale(s.scale * ex, s.scale * ey)
        .setFlipX(e.x > p.x);
      if (flash !== s.flashing) {
        s.flashing = flash;
        if (flash) img.setTint(0x5a5a5a).setTintMode(Phaser.TintModes.ADD);
        else img.setTint(0xffffff).setTintMode(Phaser.TintModes.MULTIPLY);
      }
      // Low quality keeps boss health readable without two extra draws for every wounded soldier.
      if (e.hp < e.maxHp && (detailed || e.def.boss)) {
        if (!s.bar) {
          s.barBg = this.scene.add.image(0, 0, 'fx-px').setTint(0x2a1a10).setAlpha(0.85);
          s.bar = this.scene.add.image(0, 0, 'fx-px').setTint(0xe0443a).setOrigin(0, 0.5);
        }
        const w = Math.max(28, Math.min(90, e.def.radius * 2.4));
        const by = e.y - e.def.radius * 1.5 - 48; // just above the head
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
      const fx = this.weaponFx[pr.sprite];
      const angle = Math.atan2(pr.vy, pr.vx);
      if (fx) {
        // effect.gif (drawn pointing right) flies with the projectile, its frames spread over the whole flight
        const speed = Math.hypot(pr.vx, pr.vy);
        const size = speed * pr.maxLife * fx.scale;
        const evo = fx.evo !== undefined && sim.weapons.has(fx.evoId); // shortcut: a weapon held both ways rides the evolved art
        const anim = evo ? fx.evo! : fx.anim;
        const key = evo ? fx.evoKey : fx.key;
        const f = Math.min(anim.frames - 1, Math.floor((1 - pr.life / pr.maxLife) * anim.frames));
        const img = this.projectiles.get(pr.slot, key, frame).img;
        img
          .setTexture(key, FRAME[f])
          .setVisible(true)
          .setPosition(pr.x - (pr.vx / speed) * size * 0.3, pr.y - 30 - (pr.vy / speed) * size * 0.3) // head leads
          .setRotation(angle)
          .setScale(size / img.frame.width)
          .setDepth(pr.y + 1e5);
        continue;
      }
      this.projectiles
        .get(pr.slot, pr.sprite, frame)
        .img.setVisible(true)
        .setPosition(pr.x, pr.y - 20)
        .setRotation(angle)
        .setDepth(pr.y + 1e5);
    }

    for (const b of sim.bolts.list) {
      if (b.x < x0 || b.x > x1 || b.y < y0 || b.y > y1) continue;
      const fx = this.boltFx[b.sprite];
      const angle = Math.atan2(b.vy, b.vx);
      if (fx) {
        const f = Math.min(fx.anim.frames - 1, Math.floor((1 - b.life / b.maxLife) * fx.anim.frames * 2) % fx.anim.frames); // loops twice per flight
        const img = this.bolts.get(b.slot, fx.key, frame).img;
        img
          .setTexture(fx.key, FRAME[f])
          .setVisible(true)
          .setPosition(b.x, b.y - 30)
          .setRotation(angle)
          .setScale((b.radius * 6) / img.frame.width)
          .setDepth(b.y + 1e5);
      } else {
        this.bolts
          .get(b.slot, 'fx-bolt', frame)
          .img.setVisible(true)
          .setPosition(b.x, b.y - 30)
          .setRotation(angle)
          .setDepth(b.y + 1e5);
      }
    }

    for (const g of sim.gems.list) {
      if (g.x < x0 || g.x > x1 || g.y < y0 || g.y > y1) continue;
      const img = this.gems.get(g.slot, 'gem', frame).img;
      // Each gem starts at a different frame so the sparkles don't flash in unison.
      if (this.gemFrames > 1) {
        const animFrame = FRAME[(Math.floor(this.time / 0.12) + g.slot) % this.gemFrames]!;
        if (img.frame.name !== animFrame) img.setFrame(animFrame);
      }
      img
        .setVisible(true)
        .setPosition(g.x, g.y - 4 + Math.sin(this.time * 4 + g.slot) * 2)
        .setDepth(g.y - 1000);
    }

    this.visibleSprites =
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

    for (const fx of this.effects) {
      if (fx.t >= fx.dur) continue;
      fx.t += dt;
      const k = Math.min(1, fx.t / fx.dur);
      if (fx.anim) fx.img.setFrame(FRAME[Math.min(fx.anim.frames - 1, Math.floor((fx.t * 1000) / fx.anim.ms))]!);
      else fx.img.setAlpha(1 - k);
      if (fx.spin) fx.img.setRotation(fx.from + fx.sweep * k);
      if (fx.weapon.visible) fx.weapon.setRotation(fx.from + fx.sweep * k).setAlpha(k < 0.8 ? 1 : (1 - k) * 5);
      if (k >= 1) {
        fx.img.setVisible(false);
        fx.weapon.setVisible(false);
      }
    }
  }
}
