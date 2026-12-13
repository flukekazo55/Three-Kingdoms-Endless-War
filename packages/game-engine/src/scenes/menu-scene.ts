import { ART } from '@tks/game-assets';
import { isCharacterUnlocked, type CharacterDef, type ContentDB } from '@tks/game-core';
import { DEFAULT_STAGE_ID } from '@tks/game-content';
import * as Phaser from 'phaser';
import { Portrait } from '../render/city/portrait';
import type { GameServices } from '../services';
import { avatarFor, iconFor, menuExtras } from '../ui-model';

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
  private portrait?: Portrait;

  constructor(private readonly s: GameServices) {
    super('menu');
  }

  create(data: { title?: boolean }): void {
    this.events.once('shutdown', this.closePreview, this);
    if (data.title) this.showTitle();
    else this.showSelect();
  }

  override update(_time: number, delta: number): void {
    this.portrait?.update(Math.min(0.1, delta / 1000));
  }

  private closePreview(): void {
    this.portrait?.dispose();
    this.portrait = undefined;
  }

  private showTitle(): void {
    this.closePreview();
    this.s.ui.showTitle(() => this.showSelect(), ART['war-at-dusk']);
  }

  private showSelect(): void {
    const { content, save, ui } = this.s;
    ui.closeOverlay();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) this.portrait = Portrait.create();
    const cast = Object.values(content.characters).filter((def) => def.playable);
    const characters = cast.map((def) => {
      const unlocked = isCharacterUnlocked(def, save);
      return {
        id: def.id,
        name: def.name,
        title: def.title,
        description: def.signatureDescription ?? def.description,
        selectable: unlocked && def.playable,
        avatar: avatarFor(def),
        still: ART[def.sprite],
        weapon: { name: content.weapons[def.startingWeapon]!.name, ...iconFor(content, def.startingWeapon) },
        ultimate: def.ultimate && { name: def.ultimate.name, icon: ART[`icon-ultimate-${def.id}`], glyph: def.ultimate.name.charAt(0) },
        preview: () => this.portrait?.select(def.sprite),
        ...menuExtras(def, cast),
        note: !unlocked ? unlockHint(def, content) : !def.playable ? 'Coming soon' : undefined,
      };
    });

    ui.showMenu(
      {
        backdrop: ART['terrace'],
        stageName: content.stages[DEFAULT_STAGE_ID]!.name,
        characters,
        stats: `Runs ${save.runs} · Total defeated ${save.totalKills} · Best ${Math.floor(save.bestTimeSec)}s`,
      },
      (characterId) => {
        this.s.audio.unlock();
        ui.closeOverlay();
        this.scene.start('battle', { characterId });
      },
      () => this.showTitle(),
    );
  }
}
