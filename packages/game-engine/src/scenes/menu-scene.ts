import { ART, ART_ANIM, FRAME, PROP_FOOT, textureScale, type ArtAnim } from '@tks/game-assets';
import { isCharacterUnlocked, type CharacterDef, type ContentDB } from '@tks/game-core';
import { DEFAULT_STAGE_ID } from '@tks/game-content';
import { Rng } from '@tks/shared';
import * as Phaser from 'phaser';
import type { GameServices } from '../services';
import { menuExtras } from '../ui-model';

function unlockHint(def: CharacterDef, content: ContentDB): string | undefined {
  const rule = def.unlock;
  if (!rule) return undefined;
  if (rule.type === 'defeatBoss') {
    const stage = content.stages[rule.stageId];
    return `Unlock: defeat the boss of ${stage?.name ?? rule.stageId}`;
  }
  return `Unlock: defeat ${rule.count} enemies in total`;
}

// Key visual (docs/ART_DIRECTION.md#key-visual): designed at 1280×720 around the bottom centre.
const W = 1280;
const H = 720;
/** Heroes on the title, [sprite, x, y, scale]. Only Guan Yu has the new animated art so far; he stands alone. */
const HEROES: [string, number, number, number][] = [['char-guan-yu', 0, -10, 3.2]];

export class MenuScene extends Phaser.Scene {
  private world!: Phaser.GameObjects.Container;
  private heroes!: Phaser.GameObjects.Container;
  private animated: { img: Phaser.GameObjects.Image; blend: Phaser.GameObjects.Image; anim: ArtAnim }[] = [];
  private animMs = 0;
  private clouds: Phaser.GameObjects.Graphics[] = [];
  private petals: Phaser.GameObjects.Ellipse[] = [];

  constructor(private readonly s: GameServices) {
    super('menu');
  }

  create(data: { title?: boolean }): void {
    this.clouds = [];
    this.petals = [];
    this.animated = [];
    this.buildKeyVisual();
    const onResize = (size: Phaser.Structs.Size) => this.layout(size.width, size.height);
    this.layout(this.scale.width, this.scale.height);
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => this.scale.off('resize', onResize));

    if (data.title) this.s.ui.showTitle(() => this.showSelect());
    else this.showSelect();
  }

  private showSelect(): void {
    const { content, save, ui } = this.s;
    ui.closeOverlay();
    const cast = Object.values(content.characters).filter((def) => def.playable);
    const characters = cast.map((def) => {
      const unlocked = isCharacterUnlocked(def, save);
      return {
        id: def.id,
        name: def.name,
        title: def.title,
        description: def.description,
        selectable: unlocked && def.playable,
        portrait: ART[`${def.sprite}-idle`] ?? ART[def.sprite],
        portraitAnim: this.stripInfo(`${def.sprite}-idle`),
        ...menuExtras(def, cast),
        note: !unlocked ? unlockHint(def, content) : !def.playable ? 'Coming soon' : undefined,
      };
    });

    ui.showMenu(
      {
        stageName: content.stages[DEFAULT_STAGE_ID]!.name,
        characters,
        stats: `Runs ${save.runs} · Total defeated ${save.totalKills} · Best ${Math.floor(save.bestTimeSec)}s`,
      },
      (characterId) => {
        this.s.audio.unlock();
        ui.closeOverlay();
        this.scene.start('battle', { characterId });
      },
    );
  }

  private buildKeyVisual(): void {
    const world = (this.world = this.add.container(0, 0));
    const g = this.add.graphics();
    world.add(g);
    // sky
    g.fillGradientStyle(0x7ec8f0, 0x7ec8f0, 0xdff3ff, 0xdff3ff, 1).fillRect(-W, -H * 1.6, W * 2, H * 1.6);
    g.fillStyle(0xfff6c8, 0.35).fillCircle(-430, -600, 120);
    g.fillStyle(0xfff6c8, 0.6).fillCircle(-430, -600, 70);
    // far and near mountains with mist
    this.ridge(g, -560, 0xa9cfe0, 9, 150);
    g.fillStyle(0xffffff, 0.35).fillRect(-W, -470, W * 2, 30);
    this.ridge(g, -470, 0x8fc2b6, 13, 110);
    g.fillStyle(0xffffff, 0.3).fillRect(-W, -400, W * 2, 24);
    // rolling hills
    g.fillStyle(0x7cc35e, 1).fillEllipse(-420, -330, 900, 260).fillEllipse(480, -320, 1000, 240);
    g.fillStyle(0x8fd06e, 1).fillEllipse(0, -200, 1900, 300);
    g.fillStyle(0x86c86a, 1).fillRect(-W, -170, W * 2, 170);
    for (let i = 0; i < 6; i++) this.clouds.push(this.cloud(world, -700 + i * 260, -660 + (i % 3) * 50, 0.7 + (i % 2) * 0.3));

    // village: temple on the hill, gate in the middle, houses and banners either side
    const prop = (key: string, x: number, y: number, scale = 1, flip = false) =>
      world.add(
        this.add
          .image(x, y, key)
          .setOrigin(0.5, 1 - PROP_FOOT / this.textures.getFrame(key).height)
          .setScale(scale * textureScale(key))
          .setFlipX(flip),
      );
    prop('prop-pine', -470, -390, 0.6);
    prop('prop-house-jade', -400, -380, 0.6);
    prop('prop-pine', -330, -385, 0.55);
    prop('prop-pine', 520, -380, 0.6);
    prop('prop-tree-round', 330, -330, 0.8);
    prop('prop-house', -380, -190, 1);
    prop('prop-house-jade', 400, -195, 1, true);
    prop('prop-tree-peach', -560, -170, 1.1);
    prop('prop-tree-peach', 560, -160, 1.1);
    prop('prop-gate', 0, -230, 1.15);
    for (const x of [-250, -190, 190, 250]) prop('prop-banner', x, -150, 1, x > 0);
    prop('prop-fence', -470, -110, 1);
    prop('prop-hay', 470, -100, 1);
    prop('decal-path', 0, -60, 2.2);

    // heroes, in their own container so they stay framed on tall phones
    const heroes = (this.heroes = this.add.container(0, 0));
    for (const [sprite, x, y, scale] of [...HEROES].sort((a, b) => a[2] - b[2])) {
      const anim = ART_ANIM[`${sprite}-idle`];
      const key = anim ? `${sprite}-idle` : sprite;
      if (!this.textures.exists(key)) continue;
      const img = this.add
        .image(x, y, key)
        .setOrigin(0.5, 0.9)
        .setScale(scale * textureScale(key));
      heroes.add(img);
      if (anim) {
        // next frame faded in on top, so a 7 fps idle still moves smoothly
        const blend = this.add.image(x, y, key).setOrigin(0.5, 0.9).setScale(img.scaleX);
        heroes.add(blend);
        this.animated.push({ img, blend, anim });
      }
    }

    // drifting peach petals
    const rng = new Rng(7);
    for (let i = 0; i < 24; i++) {
      const p = this.add.ellipse(rng.range(-W / 2, W / 2), rng.range(-H, 0), 7, 4, i % 3 ? 0xf7a8c4 : 0xffffff, 0.9);
      p.setRotation(rng.range(0, 3));
      world.add(p);
      this.petals.push(p);
    }
  }

  private ridge(g: Phaser.GameObjects.Graphics, baseY: number, color: number, peaks: number, height: number): void {
    const pts: Phaser.Math.Vector2[] = [new Phaser.Math.Vector2(-W, 0)];
    for (let i = 0; i <= peaks; i++) {
      const x = -W + (i / peaks) * W * 2;
      pts.push(new Phaser.Math.Vector2(x, baseY - (i % 2 ? height : height * 0.35) * (0.7 + ((i * 37) % 10) / 30)));
    }
    pts.push(new Phaser.Math.Vector2(W, 0));
    g.fillStyle(color, 1).fillPoints(pts, true);
  }

  private cloud(world: Phaser.GameObjects.Container, x: number, y: number, s: number): Phaser.GameObjects.Graphics {
    const c = this.add.graphics({ x, y });
    c.fillStyle(0xffffff, 0.95)
      .fillEllipse(0, 0, 160 * s, 50 * s)
      .fillCircle(-30 * s, -14 * s, 30 * s)
      .fillCircle(20 * s, -22 * s, 38 * s);
    c.fillStyle(0xdcefff, 1).fillEllipse(0, 14 * s, 140 * s, 16 * s);
    world.add(c);
    return c;
  }

  /** Cover the screen, anchored bottom-centre; heroes fit separately so tall phones keep all four. */
  private layout(w: number, h: number): void {
    this.world.setPosition(w / 2, h).setScale(Math.max(w / W, h / H));
    // the bottom strip stays clear for the begin button
    this.heroes.setPosition(w / 2, h - Math.min(96, h * 0.14)).setScale(Math.min(w / 620, h / H, 1.6));
  }

  /** Frame count, timing and aspect of an animated strip, for the CSS-animated menu portrait. */
  private stripInfo(key: string): { frames: number; ms: number; aspect: number } | undefined {
    const anim = ART_ANIM[key];
    if (!anim || !this.textures.exists(key)) return undefined;
    const f = this.textures.getFrame(key, FRAME[0]);
    return { ...anim, aspect: f.width / f.height };
  }

  override update(_time: number, deltaMs: number): void {
    const dt = deltaMs / 1000;
    this.animMs += deltaMs;
    for (const { img, blend, anim } of this.animated) {
      const t = this.animMs / anim.ms;
      const i = Math.floor(t);
      img.setFrame(FRAME[i % anim.frames]!);
      blend.setFrame(FRAME[(i + 1) % anim.frames]!).setAlpha(t - i);
    }
    for (const c of this.clouds) {
      c.x += dt * 12;
      if (c.x > W * 0.75) c.x = -W * 0.75;
    }
    for (let i = 0; i < this.petals.length; i++) {
      const p = this.petals[i]!;
      p.x += dt * (30 + (i % 5) * 8);
      p.y += dt * (24 + (i % 4) * 6);
      p.rotation += dt * 1.5;
      if (p.y > 0 || p.x > W / 2) {
        p.x = -W / 2 + ((i * 97) % W) * 0.6;
        p.y = -H;
      }
    }
  }
}
