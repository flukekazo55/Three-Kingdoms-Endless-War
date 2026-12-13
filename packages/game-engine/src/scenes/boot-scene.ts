import { normalizeSave } from '@tks/game-core';
import { ART, TEXTURE_KEYS, createSkillAtlas, generatePlaceholderTextures, loadArt } from '@tks/game-assets';
import * as Phaser from 'phaser';
import { loadCityKit, type CityKit } from '../render/city/city-kit';
import { SAVE_KEY, type GameServices } from '../services';

/** Builds textures and loads the save, then hands off to the menu. */
export class BootScene extends Phaser.Scene {
  private kit!: Promise<CityKit | undefined>;

  constructor(private readonly s: GameServices) {
    super('boot');
  }

  preload(): void {
    const progress = this.s.ui.showLoading(ART['war-at-dusk']);
    this.load.on('progress', progress);
    this.kit = loadCityKit();
    loadArt(this);
    this.load.on('loaderror', (file: { key: string }) => console.error(`[assets] failed to load ${file.key}`));
  }

  create(): void {
    generatePlaceholderTextures(this);
    createSkillAtlas(this);
    const known = new Set<string>(TEXTURE_KEYS);
    const c = this.s.content;
    for (const def of [...Object.values(c.characters), ...Object.values(c.enemies), ...Object.values(c.weapons)]) {
      if (!known.has(def.sprite)) console.warn(`[assets] missing texture "${def.sprite}" for ${def.id}`);
    }

    const save = this.s.storage.get(SAVE_KEY).catch((err) => {
      console.error('Failed to load save, starting fresh', err);
      return undefined;
    });
    Promise.all([save, this.kit]).then(([raw, kit]) => {
      this.s.cityKit = kit;
      this.s.save = normalizeSave(raw);
      this.s.audio.setMusicVolume(this.s.save.musicVolume);
      this.s.audio.setSfxVolume(this.s.save.sfxVolume);
      this.scene.start('menu', { title: true });
    });
  }
}
