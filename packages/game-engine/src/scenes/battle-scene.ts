import { ART, MUSIC, textureScale } from '@tks/game-assets';
import { applyRunResult, Simulation, type MoveInput } from '@tks/game-core';
import { DEFAULT_STAGE_ID } from '@tks/game-content';
import { watchLifecycle } from '@tks/platform-adapter';
import * as Phaser from 'phaser';
import { BattleWorld } from '../render/city/battle-world';
import { DecorLayer } from '../render/decor-layer';
import { CHUNK } from '../render/decor-plan';
import { EntityRenderer } from '../render/entity-renderer';
import { TavernView } from '../render/tavern-view';
import { persistSave, type GameServices } from '../services';
import { avatarFor, choiceIcon, loadoutOf } from '../ui-model';

const STEP = 1 / 60;
const MAX_STEPS_PER_FRAME = 5;

/**
 * Owns one run. Phaser only provides the frame clock and drawing; all rules live in Simulation,
 * advanced here at a fixed timestep so behaviour doesn't depend on frame rate.
 */
export class BattleScene extends Phaser.Scene {
  private sim!: Simulation;
  private view!: EntityRenderer;
  private decor?: DecorLayer;
  private world?: BattleWorld;
  private tavern?: TavernView;
  private ground?: Phaser.GameObjects.TileSprite;
  private characterId = '';
  private acc = 0;
  private readonly move: MoveInput = { x: 0, y: 0 };
  private stepMs = 0;
  private debugTimer = 0;

  constructor(private readonly s: GameServices) {
    super('battle');
  }

  init(data: { characterId: string }): void {
    this.characterId = data.characterId;
    this.acc = 0;
    this.move.ultimate = false;
  }

  create(): void {
    const { s } = this;
    const seed = s.settings.seed ?? Date.now();
    const sim = (this.sim = new Simulation({
      content: s.content,
      characterId: this.characterId,
      stageId: DEFAULT_STAGE_ID,
      seed,
      durationSec: s.settings.durationSec,
      stressEnemies: s.settings.stressEnemies,
    }));
    s.currentSim = sim;

    this.world = BattleWorld.create(this, s.cityKit, sim, seed, s.settings.quality);
    s.currentMotion = this.world?.player;
    this.ground = undefined;
    this.decor = undefined;
    if (!this.world) {
      const groundKey = this.textures.exists('valley-meadow') ? 'valley-meadow' : 'ground';
      this.ground = this.add
        .tileSprite(0, 0, this.scale.width, this.scale.height, groundKey)
        .setOrigin(0)
        .setScrollFactor(0)
        .setDepth(-1e9)
        .setTileScale(groundKey === 'valley-meadow' ? CHUNK / this.textures.getFrame(groundKey).width : textureScale(groundKey));
      this.decor = new DecorLayer(this, seed, sim.stage.taverns?.spots);
    }
    this.view = new EntityRenderer(this, sim, s.settings.quality, this.world);
    this.tavern = sim.stage.taverns && new TavernView(this, sim, sim.stage.taverns, this.view.player, !!this.world);
    sim.events.on('tavernBroken', (e) => this.tavern?.broken(e.index));
    sim.events.on('tavernRebuilt', (e) => this.tavern?.rebuilt(e.index));
    this.cameras.main.startFollow(this.view.player, false, 0.15, 0.15);
    this.onResize(this.scale.gameSize);
    this.scale.on('resize', this.onResize, this);

    sim.events.on('weaponFired', (e) => {
      this.view.fire(e);
      s.audio.play('hit');
    });
    sim.events.on('enemyHit', (e) => this.view.hit(e.x, e.y, e.radius, e.damage));
    sim.events.on('enemySkill', (e) => {
      this.view.enemySkill(e);
      if (e.skill === 'slam') this.cameras.main.shake(140, 0.008);
    });
    sim.events.on('playerHurt', (e) => {
      this.view.damageNumber(sim.player.x, sim.player.y - 105, e.damage, 0xff4d3d); // red: damage taken
      s.audio.play('hurt');
      this.cameras.main.shake(80, 0.004);
    });
    sim.events.on('levelUp', (e) => {
      s.input.reset();
      s.audio.play('levelup');
      s.ui.showLevelUp(
        e.level,
        e.choices,
        (i) => {
          sim.chooseUpgrade(i);
          s.ui.setLoadout(loadoutOf(sim));
          if (sim.status === 'running') s.ui.closeOverlay();
        },
        choiceIcon(s.content),
      );
    });
    // no boss.mp3: the battle track keeps playing rather than restarting
    sim.events.on('bossSpawned', () => {
      if (MUSIC['boss']) s.audio.music(MUSIC['boss']);
    });
    sim.events.on('runEnded', (r) => {
      s.input.reset();
      s.audio.music(undefined);
      s.audio.play(r.victory ? 'victory' : 'defeat');
      const { save, newlyUnlocked } = applyRunResult(s.save, r, s.content);
      s.save = save;
      persistSave(s);
      s.ui.showEnd(
        {
          victory: r.victory,
          icon: ART[r.victory ? 'icon-victory' : 'icon-defeat'],
          timeSec: r.timeSec,
          kills: r.kills,
          level: sim.level,
          unlocked: newlyUnlocked.map((id) => s.content.characters[id]?.name ?? id),
        },
        { onRetry: () => this.restartRun(), onMenu: () => this.toMenu() },
      );
    });

    s.ui.showHud(() => this.pauseRun(), s.platform.isTouch, avatarFor(sim.character), {
      name: sim.character.name,
      ultimate: sim.character.ultimate,
      item: sim.content.emergencyItem,
      icons: {
        ultimate: ART[`icon-ultimate-${sim.character.id}`],
        item: ART['icon-smoke-bomb'],
        pause: ART['icon-pause'],
        kills: ART['icon-kills'],
        xp: ART['xp-sky'],
      },
      onUltimate: this.requestUltimate,
    });
    s.ui.setLoadout(loadoutOf(sim));
    window.addEventListener('keydown', this.onKey);
    const stopLifecycle = watchLifecycle({ onPause: () => this.pauseRun() });
    s.audio.music(MUSIC['battle']);

    this.events.once('shutdown', () => {
      s.input.reset();
      window.removeEventListener('keydown', this.onKey);
      this.scale.off('resize', this.onResize, this);
      stopLifecycle();
      s.audio.music(undefined);
      sim.events.clear();
      s.ui.setDebug(null);
      s.currentMotion = undefined;
      s.currentSim = undefined;
      this.world = undefined;
    });
  }

  override update(_time: number, deltaMs: number): void {
    const { sim, s } = this;
    s.input.read(this.move);

    const t0 = performance.now();
    this.acc += Math.min(deltaMs / 1000, 0.25);
    let steps = 0;
    while (this.acc >= STEP && steps < MAX_STEPS_PER_FRAME) {
      if (this.acc < STEP * 2 || steps === MAX_STEPS_PER_FRAME - 1) this.world?.snapshot();
      sim.step(STEP, this.move);
      this.move.ultimate = false;
      this.acc -= STEP;
      steps++;
    }
    if (steps === MAX_STEPS_PER_FRAME) this.acc = 0; // drop time instead of spiralling
    if (steps > 0) this.stepMs = this.stepMs * 0.9 + ((performance.now() - t0) / steps) * 0.1;

    const cam = this.cameras.main;
    const dt = sim.status === 'running' ? Math.min(deltaMs / 1000, 0.1) : 0;
    if (this.world) cam.setLerp(1 - Math.exp(-11 * dt));
    this.view.render(dt, cam.worldView, this.acc / STEP);
    // tilePosition is in texture pixels, so a 2x tile scrolls twice as many of them
    this.ground?.setTilePosition(cam.scrollX / this.ground.tileScaleX, cam.scrollY / this.ground.tileScaleY);
    this.decor?.update(cam.worldView, sim.player.x, sim.player.y);
    this.tavern?.update(sim.player.x, sim.player.y, sim.status === 'running' && sim.inSafeZone && sim.player.hp < sim.player.stats.maxHp);

    s.ui.updateHud({
      hp: sim.player.hp,
      maxHp: sim.player.stats.maxHp,
      xp: sim.xp,
      xpNext: sim.xpNext,
      level: sim.level,
      timeLeft: sim.timeLeft,
      kills: sim.kills,
      bossActive: sim.bossSpawned,
      ultimateCooldown: sim.ultimateCooldown,
      itemCooldown: sim.itemCooldown,
    });

    if (s.settings.debug && (this.debugTimer -= deltaMs) <= 0) {
      this.debugTimer = 250;
      s.ui.setDebug(
        `FPS ${this.game.loop.actualFps.toFixed(0)}  step ${this.stepMs.toFixed(2)}ms\n` +
          `enemies ${sim.enemies.size}  proj ${sim.projectiles.size}  gems ${sim.gems.size}\n` +
          `units drawn ${this.view.visibleSprites}  quality ${s.settings.quality}  ${this.world ? '3D' : this.game.renderer.type === Phaser.WEBGL ? 'WebGL' : 'Canvas'}`,
      );
    }
  }

  private onResize(size: Phaser.Structs.Size): void {
    this.ground?.setSize(size.width, size.height);
    const cam = this.cameras.main;
    this.world?.resize(size.width, size.height, cam);
    const lookAhead = Math.min(size.height * 0.12, 88) / cam.zoomY;
    cam.setFollowOffset(0, lookAhead);
    cam.centerOn(this.sim.player.x, this.sim.player.y - lookAhead);
    this.sim.spawnRadius = Math.hypot(size.width / (2 * cam.zoomX), size.height / (2 * cam.zoomY) + lookAhead) + 60;
  }

  private requestUltimate = (): void => {
    if (this.sim.status === 'running') this.move.ultimate = true;
  };

  private onKey = (e: KeyboardEvent): void => {
    if (e.code === 'Space' && this.sim.status === 'running' && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      if (!e.repeat) this.requestUltimate();
    }
    if ((e.key === 'Escape' || e.key === 'p') && this.sim.status === 'running') this.pauseRun();
    if (e.key === 'F3' || e.key === '`') {
      this.s.settings.debug = !this.s.settings.debug;
      if (!this.s.settings.debug) this.s.ui.setDebug(null);
    }
  };

  private pauseRun(): void {
    if (this.sim.status !== 'running') return;
    this.move.ultimate = false;
    this.s.input.reset();
    this.sim.pause();
    this.s.audio.setMusicPaused(true);
    this.s.ui.showPause(
      {
        onResume: () => {
          this.s.ui.closeOverlay();
          this.s.audio.setMusicPaused(false);
          this.sim.resume();
        },
        onRestart: () => this.restartRun(),
        onMenu: () => this.toMenu(),
      },
      [
        { label: 'Level', value: String(this.sim.level) },
        { label: 'Defeated', value: String(this.sim.kills) },
        { label: 'Time', value: `${Math.floor(this.sim.elapsed / 60)}:${String(Math.floor(this.sim.elapsed % 60)).padStart(2, '0')}` },
      ],
      [
        {
          id: 'music',
          icon: ART['icon-music'],
          label: 'Music',
          volume: this.s.save.musicVolume,
          onChange: (v) => {
            this.s.save.musicVolume = v;
            this.s.audio.setMusicVolume(v);
          },
          onCommit: () => persistSave(this.s),
        },
        {
          id: 'sfx',
          icon: ART['icon-effects'],
          label: 'Effects',
          volume: this.s.save.sfxVolume,
          onChange: (v) => {
            this.s.save.sfxVolume = v;
            this.s.audio.setSfxVolume(v);
            this.s.audio.play('pickup'); // a sample blip so the new level can be heard while paused
          },
          onCommit: () => persistSave(this.s),
        },
      ],
    );
  }

  private restartRun(): void {
    this.s.ui.closeOverlay();
    this.scene.restart({ characterId: this.characterId });
  }

  private toMenu(): void {
    this.s.ui.closeOverlay();
    this.s.ui.hideHud();
    this.scene.start('menu');
  }
}
