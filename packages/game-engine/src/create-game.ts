import { createSave } from '@tks/game-core';
import { content } from '@tks/game-content';
import { GameUI } from '@tks/game-ui';
import { CombinedInput, KeyboardInput, VirtualJoystick, WebAudioManager, createStorage, detectPlatform } from '@tks/platform-adapter';
import * as Phaser from 'phaser';
import { BattleScene } from './scenes/battle-scene';
import { BootScene } from './scenes/boot-scene';
import { MenuScene } from './scenes/menu-scene';
import type { GameServices } from './services';
import { readSettings } from './settings';

export interface CreateGameOptions {
  /** Element that hosts the canvas and the DOM UI. */
  parent: HTMLElement;
  /** Development build: exposes the console debug hook. */
  dev: boolean;
}

/** Composition root: wires platform adapters, content and scenes into a Phaser game. */
export function createGame({ parent, dev }: CreateGameOptions): { game: Phaser.Game; services: GameServices } {
  const platform = detectPlatform();
  const settings = readSettings(location.search, { debug: false, mobile: platform.isMobile });
  const ui = new GameUI(parent);

  const services: GameServices = {
    content,
    settings,
    platform,
    storage: createStorage(),
    audio: new WebAudioManager(),
    input: new CombinedInput([new KeyboardInput(), new VirtualJoystick(ui.touchZone)]),
    ui,
    save: createSave(),
  };

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    transparent: true, // World geometry is drawn under Phaser's combat effects.
    banner: false,
    scale: { mode: Phaser.Scale.RESIZE, width: parent.clientWidth, height: parent.clientHeight },
    render: {
      antialias: settings.quality === 'high',
      // Sprite edges already come from texture alpha. Avoid multisampling the full canvas.
      antialiasGL: false,
      pixelArt: false,
      powerPreference: 'high-performance',
    },
    // Input comes from @tks/platform-adapter and audio from WebAudioManager.
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    audio: { noAudio: true },
    scene: [new BootScene(services), new MenuScene(services), new BattleScene(services)],
  });

  if (dev || settings.debug) installDebugHook(services);
  return { game, services };
}

/** Read-only state + test helpers on window for e2e tests and console debugging. */
function installDebugHook(s: GameServices): void {
  (window as unknown as { __TKS__: unknown }).__TKS__ = {
    state() {
      const sim = s.currentSim;
      if (!sim) return null;
      return {
        status: sim.status,
        motion: s.currentMotion && { yaw: s.currentMotion.yaw, stride: s.currentMotion.stride, gait: s.currentMotion.gait },
        elapsed: sim.elapsed,
        level: sim.level,
        xp: sim.xp,
        hp: sim.player.hp,
        x: sim.player.x,
        y: sim.player.y,
        enemies: sim.enemies.size,
        kills: sim.kills,
      };
    },
    grantXp: (n: number) => s.currentSim?.grantXp(n),
    save: () => s.save,
  };
}
