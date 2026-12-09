import { ART } from '@tks/game-assets';
import { isCharacterUnlocked, type CharacterDef, type ContentDB } from '@tks/game-core';
import { DEFAULT_STAGE_ID } from '@tks/game-content';
import * as Phaser from 'phaser';
import type { GameServices } from '../services';

function unlockHint(def: CharacterDef, content: ContentDB): string | undefined {
  const rule = def.unlock;
  if (!rule) return undefined;
  if (rule.type === 'defeatBoss') {
    const stage = content.stages[rule.stageId];
    return `Unlock: defeat the boss of ${stage?.name ?? rule.stageId}`;
  }
  return `Unlock: defeat ${rule.count} enemies in total`;
}

export class MenuScene extends Phaser.Scene {
  private ground?: Phaser.GameObjects.TileSprite;

  constructor(private readonly s: GameServices) {
    super('menu');
  }

  create(): void {
    const { content, save, ui } = this.s;
    const ground = (this.ground = this.add.tileSprite(0, 0, this.scale.width, this.scale.height, 'ground').setOrigin(0));
    const onResize = (size: Phaser.Structs.Size) => ground.setSize(size.width, size.height);
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => this.scale.off('resize', onResize));

    const characters = Object.values(content.characters).map((def) => {
      const unlocked = isCharacterUnlocked(def, save);
      return {
        id: def.id,
        name: def.name,
        title: def.title,
        description: def.description,
        selectable: unlocked && def.playable,
        portrait: ART[def.sprite],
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

  override update(_time: number, deltaMs: number): void {
    if (this.ground) this.ground.tilePositionX += deltaMs * 0.02;
  }
}
