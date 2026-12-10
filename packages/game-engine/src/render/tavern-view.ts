import { PROP_FOOT, textureScale } from '@tks/game-assets';
import type { StageDef } from '@tks/game-core';
import type * as Phaser from 'phaser';

type Tavern = NonNullable<StageDef['tavern']>;

const PAD_DEPTH = -1e8 + 1; // just above the flat decals, under every unit
/** The heal textures draw the area's edge at r = 60 of their 128 px (1x) frame. */
const PAD_EDGE = 60;

/** The healing inn: the building behind a glowing heal area, and sparks on the player while they heal. */
export class TavernView {
  private readonly inn: Phaser.GameObjects.Image;
  private readonly sparks: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor(
    scene: Phaser.Scene,
    private readonly tavern: Tavern,
    player: Phaser.GameObjects.Image,
  ) {
    const { x, y, radius, healPerSec } = tavern;
    const pad = (key: string) =>
      scene.add
        .image(x, y, key)
        .setScale((textureScale(key) * radius) / PAD_EDGE)
        .setDepth(PAD_DEPTH);
    const glow = pad('decal-heal');
    scene.tweens.add({ targets: glow, alpha: { from: 0.65, to: 1 }, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    scene.tweens.add({ targets: pad('decal-heal-runes'), angle: 360, duration: 18000, repeat: -1 });
    scene.add
      .text(x, y + radius + 12, `+${healPerSec} HP/s`, {
        // below the rim: the player stands on the centre
        fontFamily: 'ui-rounded, "SF Pro Rounded", Nunito, system-ui, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#eaffea',
        stroke: '#1d6b43',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(PAD_DEPTH + 1);

    // the doorstep touches the back of the heal area, so walking out of the door lands in it
    const foot = y - radius + 10;
    const h = scene.textures.getFrame('prop-inn').height;
    this.inn = scene.add
      .image(x, foot, 'prop-inn')
      .setOrigin(0.5, 1 - PROP_FOOT / textureScale('prop-inn') / h)
      .setScale(textureScale('prop-inn'))
      .setDepth(foot);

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
    this.sparks.startFollow(player).setDepth(1e5);
  }

  /** Per frame: sparks while the player heals here, and fade the inn while the player walks behind it. */
  update(px: number, py: number, healing: boolean): void {
    const { x, y, radius } = this.tavern;
    const dx = px - x;
    const dy = py - y;
    const inside = healing && dx * dx + dy * dy <= radius * radius;
    if (inside !== this.sparks.emitting) {
      if (inside) this.sparks.start();
      else this.sparks.stop();
    }
    const inn = this.inn;
    const behind = py < inn.y - 4 && py > inn.y - inn.displayHeight && Math.abs(px - inn.x) < inn.displayWidth * 0.45;
    inn.setAlpha(behind ? 0.45 : 1);
  }
}
