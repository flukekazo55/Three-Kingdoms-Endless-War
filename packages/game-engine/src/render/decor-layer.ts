import { PROP_FOOT, textureScale } from '@tks/game-assets';
import type * as Phaser from 'phaser';
import { CHUNK, planChunk } from './decor-plan';

const DECAL_DEPTH = -1e8; // above the ground tile (-1e9), below every unit (depth = y)
const TERRAIN_DEPTH = DECAL_DEPTH - 1;
const CLEAR_R = 220;
const KEY_OFFSET = 1 << 20;
const chunkKey = (cx: number, cy: number) => (cx + KEY_OFFSET) * KEY_OFFSET * 2 + (cy + KEY_OFFSET);

/**
 * Visual-only scenery streamed in by chunk around the camera. Chunk bookkeeping runs only when the
 * camera crosses a chunk edge; the per-frame pass is a loop over pooled images with no allocation.
 */
export class DecorLayer {
  private readonly chunks = new Map<number, Phaser.GameObjects.Image[]>();
  private readonly free: Phaser.GameObjects.Image[] = [];
  /** Every image in use, for the per-frame cull and fade pass. */
  private readonly active: Phaser.GameObjects.Image[] = [];
  private x0 = NaN;
  private y0 = NaN;
  private x1 = NaN;
  private y1 = NaN;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly seed: number,
    /** Spots kept free of scenery (inns), so random props never cover them. */
    private readonly clear: readonly { x: number; y: number }[] = [],
  ) {}

  private blocked(x: number, y: number): boolean {
    for (const c of this.clear) if ((x - c.x) ** 2 + (y - c.y) ** 2 < CLEAR_R * CLEAR_R) return true;
    return false;
  }

  update(view: Phaser.Geom.Rectangle, px: number, py: number): void {
    const x0 = Math.floor((view.x - CHUNK / 2) / CHUNK);
    const y0 = Math.floor((view.y - CHUNK / 2) / CHUNK);
    const x1 = Math.floor((view.right + CHUNK / 2) / CHUNK);
    const y1 = Math.floor((view.bottom + CHUNK / 2) / CHUNK);
    if (x0 !== this.x0 || y0 !== this.y0 || x1 !== this.x1 || y1 !== this.y1) this.restream(x0, y0, x1, y1);

    const left = view.x - 160;
    const right = view.right + 160;
    const top = view.y - 260;
    const bottom = view.bottom + 60;
    for (let i = 0; i < this.active.length; i++) {
      const img = this.active[i]!;
      if (img.depth === TERRAIN_DEPTH) {
        const half = CHUNK / 2;
        img.setVisible(img.x + half > view.x && img.x - half < view.right && img.y + half > view.y && img.y - half < view.bottom);
        continue;
      }
      const visible = img.x > left && img.x < right && img.y > top && img.y < bottom;
      img.setVisible(visible);
      if (!visible || img.depth === DECAL_DEPTH) continue;
      // tall prop in front of the player: fade it so the player is never hidden
      const behind = py < img.y - 4 && py > img.y - img.displayHeight && Math.abs(px - img.x) < img.displayWidth * 0.4;
      img.setAlpha(behind ? 0.45 : 1);
    }
  }

  private restream(x0: number, y0: number, x1: number, y1: number): void {
    this.x0 = x0;
    this.y0 = y0;
    this.x1 = x1;
    this.y1 = y1;
    for (const [key, imgs] of this.chunks) {
      const cx = Math.floor(key / (KEY_OFFSET * 2)) - KEY_OFFSET;
      const cy = (key % (KEY_OFFSET * 2)) - KEY_OFFSET;
      if (cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1) continue;
      for (const img of imgs) {
        img.setVisible(false);
        this.free.push(img);
      }
      this.chunks.delete(key);
    }
    for (let cx = x0; cx <= x1; cx++) {
      for (let cy = y0; cy <= y1; cy++) {
        const key = chunkKey(cx, cy);
        if (this.chunks.has(key)) continue;
        const imgs: Phaser.GameObjects.Image[] = [];
        const terrain = `terrain-taoyuan-${cx}-${cy}`;
        if (this.scene.textures.exists(terrain)) {
          const tile = this.free.pop() ?? this.scene.add.image(0, 0, terrain);
          tile
            .setTexture(terrain)
            .setPosition((cx + 0.5) * CHUNK, (cy + 0.5) * CHUNK)
            .setOrigin(0.5)
            .setDisplaySize(CHUNK, CHUNK)
            .setFlipX(false)
            .setAlpha(1)
            .setDepth(TERRAIN_DEPTH);
          imgs.push(tile);
        }
        for (const d of planChunk(cx, cy, this.seed)) {
          if (d.tall && this.blocked(d.x, d.y)) continue;
          const frame = this.scene.textures.getFrame(d.key);
          if (!frame) continue;
          const img = this.free.pop() ?? this.scene.add.image(0, 0, d.key);
          img
            .setTexture(d.key)
            .setPosition(d.x, d.y)
            .setOrigin(0.5, d.tall ? 1 - PROP_FOOT / textureScale(d.key) / frame.height : 0.5) // PROP_FOOT is 1x px
            .setScale(textureScale(d.key))
            .setFlipX(d.flip)
            .setAlpha(1)
            .setDepth(d.tall ? d.y : DECAL_DEPTH);
          imgs.push(img);
        }
        this.chunks.set(key, imgs);
      }
    }
    this.active.length = 0;
    for (const imgs of this.chunks.values()) for (const img of imgs) this.active.push(img);
  }
}
