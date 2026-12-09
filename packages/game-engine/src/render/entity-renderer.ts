import { textureScale } from '@tks/game-assets';
import type { Simulation } from '@tks/game-core';
import * as Phaser from 'phaser';
import type { Quality } from '../settings';

const CULL_MARGIN = 96;

interface SlotSprite {
  img: Phaser.GameObjects.Image;
  seen: number;
  flashing: boolean;
  scale: number;
}

/** Pool of images keyed by simulation slot. Created lazily, never destroyed during a run. */
class SlotSprites {
  private readonly slots: (SlotSprite | undefined)[] = [];
  private readonly used: SlotSprite[] = [];

  constructor(private readonly scene: Phaser.Scene) {}

  get(slot: number, texture: string, frame: number): SlotSprite {
    let s = this.slots[slot];
    if (!s) {
      s = { img: this.scene.add.image(0, 0, texture), seen: 0, flashing: false, scale: textureScale(texture) };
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

  hideUnseen(frame: number): number {
    let visible = 0;
    for (const s of this.used) {
      if (s.seen !== frame) s.img.setVisible(false);
      else if (s.img.visible) visible++;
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
}

/** Syncs simulation state to Phaser objects each frame: the only place sim data meets sprites. */
export class EntityRenderer {
  readonly player: Phaser.GameObjects.Image;
  private readonly enemies: SlotSprites;
  private readonly projectiles: SlotSprites;
  private readonly gems: SlotSprites;
  private readonly effects: Effect[] = [];
  private readonly playerScale: number;
  private frame = 0;
  private time = 0;
  visibleSprites = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly sim: Simulation,
    private readonly quality: Quality,
  ) {
    this.enemies = new SlotSprites(scene);
    this.projectiles = new SlotSprites(scene);
    this.gems = new SlotSprites(scene);
    this.player = scene.add.image(0, 0, sim.character.sprite).setOrigin(0.5, 0.9);
    this.playerScale = textureScale(sim.character.sprite);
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
  }

  /** Arc weapon swing: crescent trail, plus the weapon art sweeping through the arc if it has art. */
  slash(texture: string, x: number, y: number, angle: number, radius: number, arcDeg: number): void {
    let e = this.effects[0]!;
    for (const fx of this.effects) if (fx.t >= fx.dur) e = fx;
    e.spin = arcDeg >= 360;
    e.t = 0;
    e.dur = e.spin ? 0.3 : 0.18;
    e.sweep = (Math.min(arcDeg, 360) * Math.PI) / 180;
    e.from = angle - e.sweep / 2;
    e.img
      .setTexture(e.spin ? 'fx-whirl' : 'fx-slash')
      .setPosition(x, y - 18)
      .setRotation(e.spin ? e.from : angle)
      .setScale(radius / 52)
      .setVisible(true)
      .setAlpha(1)
      .setDepth(y + 1e5);
    e.weapon.setVisible(false);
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

  render(dt: number, view: Phaser.Geom.Rectangle): void {
    const frame = ++this.frame;
    this.time += dt;
    const sim = this.sim;
    const p = sim.player;
    const bob = this.quality === 'high';
    const x0 = view.x - CULL_MARGIN;
    const y0 = view.y - CULL_MARGIN;
    const x1 = view.right + CULL_MARGIN;
    const y1 = view.bottom + CULL_MARGIN;

    this.player
      .setPosition(p.x, p.y)
      .setDepth(p.y)
      .setFlipX(p.facingX < 0)
      .setAlpha(p.invuln > 0 && Math.floor(this.time * 20) % 2 === 0 ? 0.5 : 1)
      .setScale(this.playerScale, this.playerScale * (bob && p.moving ? 1 + Math.sin(this.time * 14) * 0.05 : 1));

    for (const e of sim.enemies.list) {
      if (e.x < x0 || e.x > x1 || e.y < y0 || e.y > y1) continue;
      const s = this.enemies.get(e.slot, e.def.sprite, frame);
      const img = s.img;
      img
        .setVisible(true)
        .setPosition(e.x, e.y)
        .setDepth(e.y)
        .setOrigin(0.5, 0.9)
        .setFlipX(e.x > p.x);
      if (bob) img.setScale(s.scale, s.scale * (1 + Math.sin(this.time * 10 + e.slot) * 0.04));
      const flash = e.hitFlash > 0;
      if (flash !== s.flashing) {
        s.flashing = flash;
        if (flash) img.setTint(0xff9090);
        else img.clearTint();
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
      this.gems
        .get(g.slot, 'gem', frame)
        .img.setVisible(true)
        .setPosition(g.x, g.y - 4 + Math.sin(this.time * 4 + g.slot) * 2)
        .setDepth(g.y - 1000);
    }

    this.visibleSprites = this.enemies.hideUnseen(frame) + this.projectiles.hideUnseen(frame) + this.gems.hideUnseen(frame);

    for (const fx of this.effects) {
      if (fx.t >= fx.dur) continue;
      fx.t += dt;
      const k = Math.min(1, fx.t / fx.dur);
      fx.img.setAlpha(1 - k);
      if (fx.spin) fx.img.setRotation(fx.from + fx.sweep * k);
      if (fx.weapon.visible) fx.weapon.setRotation(fx.from + fx.sweep * k).setAlpha(k < 0.8 ? 1 : (1 - k) * 5);
      if (k >= 1) {
        fx.img.setVisible(false);
        fx.weapon.setVisible(false);
      }
    }
  }
}
