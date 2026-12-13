import { content, DEFAULT_STAGE_ID } from '@tks/game-content';
import { Simulation } from '@tks/game-core';
import type * as Phaser from 'phaser';
import { describe, expect, it } from 'vitest';
import { SkillEffects } from './skill-effects';

// Record draw commands without a canvas. The headless tests care about timing and placement.
function setup(characterId: string) {
  const images: ReturnType<typeof makeImage>[] = [];
  function makeImage(_x: number, _y: number, _texture: string, frame: string) {
    return {
      frame: { name: frame, width: 480 },
      visible: false,
      x: 0,
      y: 0,
      angle: 0,
      scale: 0,
      setVisible(visible: boolean) {
        this.visible = visible;
        return this;
      },
      setFrame(name: string) {
        this.frame.name = name;
        return this;
      },
      setPosition(x: number, y: number) {
        this.x = x;
        this.y = y;
        return this;
      },
      setRotation(a: number) {
        this.angle = a;
        return this;
      },
      setTint() {
        return this;
      },
      setDepth() {
        return this;
      },
      setAlpha() {
        return this;
      },
      setFlipY() {
        return this;
      },
      setScale(scale: number) {
        this.scale = scale;
        return this;
      },
    };
  }
  const scene = {
    add: {
      image(...args: Parameters<typeof makeImage>) {
        const img = makeImage(...args);
        images.push(img);
        return img;
      },
    },
  } as unknown as Phaser.Scene;
  const sim = new Simulation({ content, characterId, stageId: DEFAULT_STAGE_ID, seed: 41 });
  const fx = new SkillEffects(scene, sim, 'low');
  sim.events.on('weaponFired', (e) => fx.fire(e));
  sim.step(1 / 60, { x: 0, y: 0, ultimate: true });
  return { sim, fx, images };
}

describe('skill effects', () => {
  it('keeps the boss slam centred and visible during a crowd of contact attacks', () => {
    const { fx, images } = setup('guan-yu');
    fx.update(3);
    const boss = { slot: 1, sprite: 'boss-zhang-jiao', x: 140, y: -40, radius: 150 };
    fx.enemySkill({ ...boss, skill: 'slam' });
    fx.enemySkill({ ...boss, skill: 'volley' });
    for (let i = 0; i < 20; i++) fx.contact(i, 50, 12, 1.2);
    fx.update(0.2);
    const waves = images.filter((img) => img.visible && (img.frame.name === 'slam' || img.frame.name === 'shock'));
    expect(waves).toHaveLength(2);
    for (const wave of waves) {
      expect([wave.x, wave.y]).toEqual([boss.x, boss.y]);
      expect(wave.scale * wave.frame.width * 0.45).toBeLessThanOrEqual(boss.radius);
    }
    expect(images.some((img) => img.visible && img.frame.name === 'contact')).toBe(true);
    fx.update(0.5);
    expect(images.some((img) => img.visible)).toBe(false);
  });

  it.each([
    ['guan-yu', 'dragon', 2],
    ['zhang-fei', 'bolt', 22],
    ['liu-bei', 'phoenix', 1],
    ['zhao-yun', 'ice-evolved', 7],
    ['ma-chao', 'lion', 3],
    ['huang-zhong', 'falcon-evolved', 11],
    ['zhuge-liang', 'gates', 1],
  ] as const)('keeps %s’s ultimate visible through overlapping attacks, then recycles it', (id, frame, count) => {
    const { fx, images } = setup(id);
    const initial = images.length;
    for (let i = 0; i < 12; i++) {
      fx.fire({ weaponId: 'white-lion-spear', sprite: 'weapon-white-lion-spear', x: 50, y: 0, angle: 1, radius: 180, arcDeg: 360 });
      fx.impact(i, 0);
    }
    fx.update(0.3);
    expect(images.length).toBe(initial);
    const visible = images.filter((img) => img.visible && img.frame.name === frame);
    expect(visible).toHaveLength(count);
    const frozen = visible.map((img) => [img.x, img.y, img.angle]);
    fx.update(0);
    expect(visible.map((img) => [img.x, img.y, img.angle])).toEqual(frozen);
    fx.update(5);
    expect(images.some((img) => img.visible)).toBe(false);
  });

  it('centres seven thrusts on the last movement direction and keeps their tips within reach', () => {
    const { fx, sim, images } = setup('zhao-yun');
    fx.update(1);
    const { radius, arcDeg } = sim.character.ultimate!;
    const angle = 2.9;
    fx.fire({ weaponId: 'ultimate', sprite: 'fx-slash', x: 100, y: 300, angle, radius, arcDeg });
    fx.update(0.32);
    const thrusts = images.filter((img) => img.visible && img.frame.name === 'ice-evolved');
    expect(thrusts).toHaveLength(7);
    for (const img of thrusts) {
      expect(Math.abs(img.angle - angle)).toBeLessThanOrEqual((arcDeg * Math.PI) / 360);
      const tip = Math.hypot(img.x - 100, img.y - 300) + img.scale * img.frame.width * 0.4;
      expect(tip).toBeLessThanOrEqual(radius);
      expect(tip).toBeGreaterThan(0.8 * radius);
    }
    expect(thrusts[3]!.angle).toBeCloseTo(angle);
  });
});
