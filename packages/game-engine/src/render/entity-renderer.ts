import { ART_ANIM, FRAME, textureScale, type ArtAnim } from '@tks/game-assets';
import type { Simulation } from '@tks/game-core';
import * as Phaser from 'phaser';
import type { Quality } from '../settings';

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
      s = { img: this.scene.add.image(0, 0, texture), seen: 0, flashing: false, scale: textureScale(texture), x: NaN, y: NaN }; // NaN: no previous position, so no false death puff
      s.img.setScale(s.scale);
      this.slots[slot] = s;
      this.used.push(s);
    } else if (s.img.texture.key !== texture) {
      s.img.setTexture(texture);
      s.scale = textureScale(texture);
      s.img.setScale(s.scale);
    }
    s.seen = frame;
    return s;
  }

  /** Hides sprites not drawn this frame; `onGone` gets those that vanished from inside `view` (deaths). */
  hideUnseen(frame: number, view?: Phaser.Geom.Rectangle, onGone?: (s: SlotSprite) => void): number {
    let visible = 0;
    for (const s of this.used) {
      if (s.seen !== frame) {
        if (onGone && s.seen === frame - 1 && view!.contains(s.x, s.y)) onGone(s);
        s.img.setVisible(false);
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
  private readonly effects: Effect[] = [];
  private readonly ghosts: Ghost[] = [];
  private readonly playerScale: number;
  private readonly gemFrames = ART_ANIM['gem']?.frames ?? 1;
  /** Hand-animated strips (`<sprite>-idle`, `<sprite>-attack`); when present they replace the procedural motion. */
  private readonly idleKey: string;
  private readonly idle?: ArtAnim;
  private readonly attackKey: string;
  private readonly attack?: ArtAnim;
  /** Weapon whose swing the attack animation already shows, so its separate weapon sprite is hidden. */
  private readonly ownWeaponSprite: string;
  private readonly effectKey: string;
  private readonly effect?: ArtAnim;
  private attackT = Infinity;
  private idleT = 0;
  private flip = false;
  /** 0..1, eases in and out so starting and stopping a walk never snaps. */
  private walkAmt = 0;
  private lean = 0;
  /** Second image drawn over the player with the next frame, faded in by the frame's progress. */
  private readonly playerBlend: Phaser.GameObjects.Image;
  private readonly playerImgs: Phaser.GameObjects.Image[];
  private playerKey = '';
  private frame = 0;
  private time = 0;
  /** -1..1, eases toward the facing direction so turning reads as a quick spin. */
  private turn = 1;
  private walkPhase = 0;
  /** 1 right after a swing, decays to 0: a small lunge. */
  private punch = 0;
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
    const sprite = sim.character.sprite;
    this.idleKey = `${sprite}-idle`;
    this.idle = ART_ANIM[this.idleKey];
    this.attackKey = `${sprite}-attack`;
    this.attack = ART_ANIM[this.attackKey];
    this.effectKey = `${sprite}-effect`;
    this.effect = ART_ANIM[this.effectKey];
    this.ownWeaponSprite = sim.content.weapons[sim.character.startingWeapon]?.sprite ?? '';
    this.player = scene.add.image(0, 0, sprite).setOrigin(0.5, 0.9);
    this.playerBlend = scene.add
      .image(0, 0, sprite)
      .setOrigin(0.5, 0.9)
      .setVisible(this.idle !== undefined);
    this.playerImgs = [this.player, this.playerBlend];
    this.playerScale = textureScale(sprite);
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
    const maxGhosts = quality === 'low' ? 6 : 24;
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
      .setTexture(s.img.texture.key)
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

  /** Arc weapon swing: crescent trail, plus the weapon art sweeping through the arc if it has art. */
  slash(texture: string, x: number, y: number, angle: number, radius: number, arcDeg: number): void {
    this.punch = 1;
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
    const own = texture === this.ownWeaponSprite;
    if (own && this.effect) {
      // The drawing fills its square frame edge to edge, so the frame spans the weapon's reach (2 × radius).
      e.anim = this.effect;
      e.spin = false;
      e.dur = (this.effect.frames * this.effect.ms) / 1000;
      e.img
        .setTexture(this.effectKey, FRAME[0])
        .setPosition(x, y - 30)
        .setRotation(0)
        .setScale((radius * 2) / this.scene.textures.getFrame(this.effectKey, FRAME[0]).width)
        .setBlendMode(Phaser.BlendModes.NORMAL);
    }
    if (own && this.attack) {
      this.attackT = 0; // the general's own spin animation shows the weapon
      this.idleT = 0; // idle resumes from its first frame, which matches the attack's last
      return;
    }
    if (texture === 'fx-slash') return;
    const w = this.scene.textures.get(texture).getSourceImage().width;
    e.weapon
      .setTexture(texture)
      .setPosition(x, y - 18)
      .setRotation(e.from)
      .setScale((radius * 0.95) / w)
      .setVisible(true)
      .setAlpha(1)
      .setDepth(y + 1e5 + 1);
  }

  /**
   * Hand-animated general: the GIF frames carry the motion, so the renderer only adds what they can't:
   * a cross-fade to the next frame (smooth even at 7 fps), a gentle walk bob, an eased lean and facing.
   */
  private renderAnimatedPlayer(dt: number, tint: number): void {
    const p = this.sim.player;
    const attacking = this.attack !== undefined && this.attackT * 1000 < this.attack.frames * this.attack.ms;
    if (!attacking) this.idleT += dt;
    const anim = attacking ? this.attack! : this.idle!;
    const key = attacking ? this.attackKey : this.idleKey;
    if (key !== this.playerKey) {
      this.playerKey = key;
      this.player.setTexture(key);
      this.playerBlend.setTexture(key);
    }
    const t = ((attacking ? this.attackT : this.idleT) * 1000) / anim.ms;
    const i = Math.floor(t);
    const last = anim.frames - 1;
    const cur = attacking ? Math.min(i, last) : i % anim.frames;
    const next = attacking ? Math.min(i + 1, last) : (i + 1) % anim.frames;

    // Facing flips at once, but not mid-spin, so the attack never jumps.
    if (!attacking) this.flip = p.facingX < 0;
    const ease = Math.min(1, dt * 8);
    this.walkAmt += ((p.moving ? 1 : 0) - this.walkAmt) * ease;
    if (this.walkAmt > 0.01) this.walkPhase += dt * 9;
    else this.walkPhase = 0;
    this.lean += ((p.moving && !attacking ? p.facingX * 0.05 : 0) - this.lean) * ease;
    const lift = this.walkAmt * (1 - Math.cos(this.walkPhase * 2)) * 1.5; // 0..3 px, no hard landing

    for (const img of this.playerImgs) {
      img
        .setPosition(p.x, p.y - lift)
        .setRotation(this.lean)
        .setFlipX(this.flip)
        .setTint(tint)
        .setScale(this.playerScale);
    }
    this.player.setFrame(FRAME[cur]!).setDepth(p.y);
    this.playerBlend
      .setFrame(FRAME[next]!)
      .setDepth(p.y + 0.01)
      .setAlpha(cur === next ? 0 : t - i);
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
      .setDepth(p.y)
      .setRotation(tilt)
      .setTint(tint)
      .setScale(this.playerScale * sx * (Math.abs(this.turn) < 0.2 ? 0.2 * Math.sign(this.turn || 1) : this.turn), this.playerScale * sy);
  }

  render(dt: number, view: Phaser.Geom.Rectangle): void {
    const frame = ++this.frame;
    this.time += dt;
    const sim = this.sim;
    const p = sim.player;
    const bob = true; // animation is a few setters per visible sprite: cheap enough for phones (low quality) too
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
      const s = this.enemies.get(e.slot, e.def.sprite, frame);
      if (s.seen === frame && Math.abs(s.x - e.x) + Math.abs(s.y - e.y) > RESPAWN_JUMP && s.img.visible && view.contains(s.x, s.y)) {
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
      if (bob) {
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
    }

    for (const pr of sim.projectiles.list) {
      if (pr.x < x0 || pr.x > x1 || pr.y < y0 || pr.y > y1) continue;
      this.projectiles
        .get(pr.slot, pr.sprite, frame)
        .img.setVisible(true)
        .setPosition(pr.x, pr.y - 20)
        .setRotation(Math.atan2(pr.vy, pr.vx))
        .setDepth(pr.y + 1e5);
    }

    for (const g of sim.gems.list) {
      if (g.x < x0 || g.x > x1 || g.y < y0 || g.y > y1) continue;
      const img = this.gems.get(g.slot, 'gem', frame).img;
      // Each gem starts at a different frame so the sparkles don't flash in unison.
      if (this.gemFrames > 1) img.setFrame(FRAME[(Math.floor(this.time / 0.12) + g.slot) % this.gemFrames]!);
      img
        .setVisible(true)
        .setPosition(g.x, g.y - 4 + Math.sin(this.time * 4 + g.slot) * 2)
        .setDepth(g.y - 1000);
    }

    this.visibleSprites =
      this.enemies.hideUnseen(frame, view, bob ? this.onEnemyGone : undefined) +
      this.projectiles.hideUnseen(frame) +
      this.gems.hideUnseen(frame);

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
