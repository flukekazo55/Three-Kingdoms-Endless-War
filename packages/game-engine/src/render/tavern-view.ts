import { PROP_FOOT, textureScale } from '@tks/game-assets';
import type { Simulation, TavernsDef } from '@tks/game-core';
import type * as Phaser from 'phaser';

const PAD_DEPTH = -1e8 + 1; // just above the flat decals, under every unit
/** The heal textures draw the area's edge at r = 60 of their 128 px (1x) frame. */
const PAD_EDGE = 60;
const BAR_W = 120;
const BAR_H = 8;
const BROKEN_TINT = 0x6f6a66;
const HIT_TINT = 0xffb0a0;

interface Inn {
  building?: Phaser.GameObjects.Image;
  pad: Phaser.GameObjects.Image[];
  label: Phaser.GameObjects.Text;
  barBg: Phaser.GameObjects.Rectangle;
  bar: Phaser.GameObjects.Rectangle;
  lastHp: number;
  /** Whole seconds shown in the rebuild label, so the text only changes once a second. */
  shownSec: number;
}

/**
 * The healing inns: each building stands behind its glowing truce circle, with an HP bar once it is hit and a rebuild
 * countdown while broken. Sparks rise from the player while they heal.
 */
export class TavernView {
  private readonly inns: Inn[] = [];
  private readonly sparks: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly dust: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly sim: Simulation,
    private readonly def: TavernsDef,
    player: Phaser.GameObjects.Image,
    city: boolean,
  ) {
    const { radius } = def;
    const buildingKey = scene.textures.exists('prop-valley-inn') ? 'prop-valley-inn' : 'prop-inn';
    const frameH = scene.textures.getFrame(buildingKey).height;
    for (const t of sim.taverns) {
      const label = scene.add
        .text(t.x, city ? t.y - radius - 18 : t.y + radius + 12, this.healText(), {
          fontFamily: 'system-ui, sans-serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#baffe1',
          stroke: '#092930',
          strokeThickness: 3,
        })
        .setOrigin(0.5)
        .setDepth(1e7); // over the player (drawn above everything): he often stands on the rim

      // the doorstep touches the back of the circle, so walking out of the door lands in it
      const foot = t.y - radius + 10;
      let building: Phaser.GameObjects.Image | undefined;
      const pads: Phaser.GameObjects.Image[] = [];
      if (city) {
        label.setScale(1, 1.35);
      } else {
        building = scene.add
          .image(t.x, foot, buildingKey)
          .setOrigin(0.5, 1 - PROP_FOOT / textureScale(buildingKey) / frameH)
          .setScale(textureScale(buildingKey))
          .setDepth(foot);
        const pad = (key: string) =>
          scene.add
            .image(t.x, t.y, key)
            .setScale((textureScale(key) * radius) / PAD_EDGE)
            .setDepth(PAD_DEPTH);
        const glow = pad('decal-heal');
        const runes = pad('decal-heal-runes');
        // a gentle pulse: the pad is a solid jade dais, so it should never fade to see-through
        scene.tweens.add({ targets: glow, alpha: { from: 0.85, to: 1 }, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
        scene.tweens.add({ targets: runes, angle: 360, duration: 18000, repeat: -1 });
        pads.push(glow, runes);
      }
      const barY = foot - (building?.displayHeight ?? 355) - 8;
      const barBg = scene.add
        .rectangle(t.x, barY, BAR_W + 4, BAR_H + 4, 0x2a1a12, 0.85)
        .setStrokeStyle(2, 0xf2c230)
        .setDepth(1e7)
        .setVisible(false);
      const bar = scene.add
        .rectangle(t.x - BAR_W / 2, barY, BAR_W, BAR_H, 0x5fd08f)
        .setOrigin(0, 0.5)
        .setDepth(1e7)
        .setVisible(false);
      this.inns.push({ building, pad: pads, label, barBg, bar, lastHp: t.hp, shownSec: -1 });
    }

    this.sparks = scene.add.particles(0, 0, 'fx-heal', {
      x: { min: -22, max: 22 },
      y: { min: -70, max: -20 },
      speedY: { min: -70, max: -40 },
      lifespan: 800,
      scale: { start: textureScale('fx-heal') * 1.2, end: 0 },
      alpha: { start: 1, end: 0 },
      frequency: 90,
      emitting: false,
    });
    this.sparks.startFollow(player).setDepth(3e5); // over the player (2e5 + y)
    this.dust = scene.add
      .particles(0, 0, 'fx-poof', {
        speed: { min: 60, max: 200 },
        angle: { min: 180, max: 360 },
        lifespan: 900,
        scale: { start: 1.6, end: 0.2 },
        alpha: { start: 0.9, end: 0 },
        tint: 0xd8c8a8,
        emitting: false,
      })
      .setDepth(1e5);
  }

  /** The inn collapses: dust and a shake; the circle goes dark until it is rebuilt. */
  broken(index: number): void {
    const inn = this.inns[index];
    if (!inn) return;
    const t = this.sim.taverns[index]!;
    this.dust.explode(28, t.x, t.y - this.def.radius - 50);
    this.scene.cameras.main.shake(220, 0.01);
  }

  rebuilt(index: number): void {
    const inn = this.inns[index];
    if (!inn) return;
    inn.label.setText(this.healText());
    inn.shownSec = -1;
  }

  /** Per frame: HP bars, hit flash, broken state, heal sparks, and fading an inn the player walks behind. */
  update(px: number, py: number, healing: boolean): void {
    if (healing !== this.sparks.emitting) {
      if (healing) this.sparks.start();
      else this.sparks.stop();
    }
    const { maxHp, rebuildSec } = this.def;
    for (let i = 0; i < this.inns.length; i++) {
      const inn = this.inns[i]!;
      const t = this.sim.taverns[i]!;
      const broken = t.rebuild > 0;
      const hit = t.hp < inn.lastHp;
      inn.lastHp = t.hp;
      const b = inn.building;
      const showBar = broken || t.hp < maxHp;
      inn.barBg.setVisible(showBar);
      inn.bar.setVisible(showBar);
      if (showBar) {
        // intact: HP left, green to red; broken: rebuild progress in stone grey
        const ratio = broken ? 1 - t.rebuild / rebuildSec : t.hp / maxHp;
        inn.bar.width = BAR_W * Math.max(0, Math.min(1, ratio));
        inn.bar.fillColor = broken ? 0xb8b2a6 : ratio > 0.5 ? 0x5fd08f : ratio > 0.25 ? 0xf2c230 : 0xe2412e;
      }
      for (const pad of inn.pad) pad.setVisible(!broken);
      if (broken) {
        const sec = Math.ceil(t.rebuild);
        if (sec !== inn.shownSec) {
          inn.shownSec = sec;
          inn.label.setText(`Rebuilding… ${sec}s`);
        }
      }
      if (!b) {
        // Keep the label clear of the hero's head when they stand in the healing circle.
        const inside = Math.abs(px - t.x) < 105 && py < t.y + 75 && py > t.y - 265;
        inn.label.setY(t.y - this.def.radius - (inside ? 132 : 18));
        continue;
      }
      const labelY = t.y + this.def.radius + 12;
      const coversHero = Math.abs(px - t.x) < 100 && py > labelY - 12 && py < labelY + 110;
      inn.label.setY(coversHero ? t.y - this.def.radius - 18 : labelY);
      b.setTint(broken ? BROKEN_TINT : hit ? HIT_TINT : 0xffffff);
      const behind = py < b.y - 4 && py > b.y - b.displayHeight && Math.abs(px - b.x) < b.displayWidth * 0.45;
      b.setAlpha(behind ? 0.45 : broken ? 0.85 : 1);
    }
  }

  private healText(): string {
    return `Inn  +${this.def.healPerSec} HP/s`;
  }
}
