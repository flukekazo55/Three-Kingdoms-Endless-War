import { SKILL_ATLAS } from '@tks/game-assets';
import type { Bolt, Projectile, SimEvents, SkillEffect, Simulation } from '@tks/game-core';
import type * as Phaser from 'phaser';
import type { Quality } from '../settings';

const TAU = Math.PI * 2;
const GOLD = 0xffdb79;
const WHITE = 0xffffee;
type Fire = SimEvents['weaponFired'];
interface Palette {
  main: number;
  accent: number;
  light: number;
}
const palette: Record<SkillEffect, Palette> = {
  dragon: { main: 0x00e796, accent: 0x08bace, light: 0xbaffd8 },
  thunder: { main: 0xff5129, accent: 0xb165ff, light: 0xffea92 },
  phoenix: { main: 0xff7332, accent: 0xffbf38, light: 0xfff1ac },
  lion: { main: 0xffb532, accent: 0xff4040, light: 0xfffce5 },
  ice: { main: 0x298bff, accent: 0x65deff, light: 0xcfedff },
  falcon: { main: 0xff5824, accent: 0xffbf1c, light: 0xfffbd2 },
  wind: { main: 0x14dec7, accent: 0x50adff, light: 0xd2ffec },
  starfall: { main: 0xb877ff, accent: 0xff93cf, light: 0xe3d3ff },
};

/** Width is in world units. Polar motion lets a head and its ribbons share an exact orbit. */
class Layer {
  readonly image: Phaser.GameObjects.Image;
  age = 0;
  duration = 0;
  x = 0;
  y = 0;
  bearing = 0;
  orbit = 0;
  from = 0;
  travel = 0;
  angle = 0;
  spin = 0;
  width = 0;
  growth = 0;
  opacity = 1;

  constructor(scene: Phaser.Scene, depth: number) {
    this.image = scene.add.image(0, 0, SKILL_ATLAS, 'glint').setVisible(false).setDepth(depth);
  }

  move(bearing: number, from: number, to: number, orbit = 0): this {
    this.bearing = bearing;
    this.from = from;
    this.travel = to - from;
    this.orbit = orbit;
    return this;
  }

  update(dt: number, alpha: number): void {
    if (this.age >= this.duration) return;
    this.age += dt;
    if (this.age < 0) return;
    if (this.age >= this.duration) {
      this.image.setVisible(false);
      return;
    }
    const t = this.age / this.duration;
    const sweep = t * (1.65 - 0.65 * t);
    const expand = 1 - (1 - t) ** 3;
    const r = this.from + this.travel * expand;
    const a = this.bearing + this.orbit * sweep;
    const fade = Math.min(1, (1 - t) * 2.35);
    this.image
      .setVisible(true)
      .setPosition(this.x + r * Math.cos(a), this.y + r * Math.sin(a))
      .setRotation(this.angle + this.spin * sweep)
      .setScale((this.width + this.growth * expand) / this.image.frame.width)
      .setAlpha(alpha * this.opacity * fade * fade * (3 - 2 * fade));
  }
}

/** One bounded pool per priority. A volley or crowded explosion cannot recycle the ultimate. */
class Layers {
  private readonly slots: Layer[] = [];
  private cursor = 0;
  x = 0;
  y = 0;

  constructor(scene: Phaser.Scene, count: number, depth: number) {
    for (let i = 0; i < count; i++) this.slots.push(new Layer(scene, depth));
  }

  add(
    frame: string,
    tint: number,
    width: number,
    endWidth: number,
    angle: number,
    spin: number,
    duration: number,
    delay = 0,
    opacity = 1,
  ): Layer {
    const part = this.slots[this.cursor]!;
    this.cursor = (this.cursor + 1) % this.slots.length;
    part.x = this.x;
    part.y = this.y;
    part.move(0, 0, 0);
    part.width = width;
    part.growth = endWidth - width;
    part.angle = angle;
    part.spin = spin;
    part.duration = duration;
    part.age = -delay;
    part.opacity = opacity;
    part.image
      .setVisible(false)
      .setFrame(frame)
      .setTint(tint)
      .setFlipY(spin < 0 && (frame === 'sweep' || frame === 'edge'));
    return part;
  }

  update(dt: number, alpha = 1): void {
    for (const part of this.slots) part.update(dt, alpha);
  }
}

/** A cast stays where damage was resolved. Only the active guard and live missiles follow their owners. */
export class SkillEffects {
  private readonly regular: Layers;
  private readonly ultimate: Layers;
  private readonly sparks: Layers;
  private readonly contacts: Layers;
  private readonly boss: Layers;
  private readonly high: boolean;
  private readonly evolved = new Set<string>();
  private readonly missiles: Record<string, string> = {};
  private readonly guard: Phaser.GameObjects.Image;
  private readonly signature: SkillEffect;
  private guardTime = 0;
  private ultimateTime = 0;

  private get regularAlpha(): number {
    return 1 - Math.min(0.58, this.ultimateTime * 2);
  }
  constructor(
    scene: Phaser.Scene,
    private readonly sim: Simulation,
    quality: Quality,
  ) {
    this.high = quality === 'high';
    this.regular = new Layers(scene, this.high ? 64 : 36, -1e7);
    this.ultimate = new Layers(scene, this.high ? 80 : 56, -1e7 + 1);
    this.sparks = new Layers(scene, this.high ? 42 : 16, 1e6);
    this.contacts = new Layers(scene, this.high ? 12 : 5, 1e5);
    this.boss = new Layers(scene, 6, 1e5 + 1);
    this.guard = scene.add
      .image(0, 0, SKILL_ATLAS, 'seal')
      .setVisible(false)
      .setDepth(-1e7 + 2)
      .setTint(GOLD);
    const signature = sim.content.weapons[sim.character.startingWeapon]!;
    this.signature = signature.effect;

    for (const weapon of Object.values(sim.content.weapons)) {
      if (weapon.evolution) this.evolved.add(weapon.evolution.into);
    }
    for (const weapon of Object.values(sim.content.weapons)) {
      if (weapon.kind === 'projectile') this.missiles[weapon.id] = weapon.effect + (this.evolved.has(weapon.id) ? '-evolved' : '');
    }
  }

  contact(x: number, y: number, radius: number, angle: number): void {
    const fx = this.contacts;
    fx.x = x;
    fx.y = y;
    fx.add('contact', WHITE, radius * 3, radius * 5.4, angle - 0.75, 1.85, 0.25, 0, 0.87);
  }

  enemySkill(e: SimEvents['enemySkill']): void {
    const fx = this.boss;
    fx.x = e.x;
    fx.y = e.y;
    if (e.skill === 'volley') {
      fx.y -= 35;
      fx.add('glint', 0xff9753, 98, 6, 0, 2, 0.3);
      return;
    }
    // The wave mask's outer ring spans 90% of its width.
    const diameter = (e.radius * 2) / 0.9;
    fx.add('fissures', WHITE, diameter * 0.7, diameter, 0, 0, 0.6, 0, 0.86);
    fx.add('slam', WHITE, diameter * 0.65, diameter, 0, 0, 0.49);
    fx.add('shock', WHITE, diameter * 0.4, diameter, 0, 0, 0.36, 0.04);
    if (this.high) fx.add('seal', 0xff6935, diameter * 0.86, diameter, 0, -0.5, 0.55, 0, 0.7);
  }

  bolt(img: Phaser.GameObjects.Image, b: Bolt): void {
    const pulse = Math.sin((b.maxLife - b.life) * 18 + b.slot);
    if (img.frame.name !== 'talisman') img.setFrame('talisman').setOrigin(0.75, 0.5);
    img
      .setVisible(true)
      .setPosition(b.x, b.y - 22)
      .setRotation(Math.atan2(b.vy, b.vx))
      .setScale((b.radius * 5) / img.frame.width, (b.radius * (2.6 + pulse * 0.18)) / img.frame.height)
      .setDepth(1e5 + b.y);
  }

  fire(e: Fire): void {
    const ult = e.weaponId === 'ultimate';
    const fx = ult ? this.ultimate : this.regular;
    fx.x = e.x;
    fx.y = e.y;
    if (ult) {
      this.ultimateTime = 0.75;
      this.guardTime = this.sim.character.ultimate?.guard ?? 0;
      this.finisher(fx, this.signature, e);
      return;
    }
    if (e.weaponId === 'emergency-item') {
      fx.add('wave', 0xc6b3ff, 50, e.radius * 2.3, 0, 0, 0.45);
      fx.add('wave', WHITE, 12, e.radius * 2, 0, 0, 0.48, 0.06, 0.55);
      return;
    }
    const style = this.sim.content.weapons[e.weaponId]!.effect;
    const evolved = this.evolved.has(e.weaponId);
    if (e.arcDeg === 0) {
      const color = palette[style];
      fx.y -= 25;
      fx.add('glint', color.light, 32, evolved ? 74 : 44, e.angle, 1.4, 0.22).move(e.angle, 20, 47);
      if (evolved) fx.add('ray', color.main, 22, 130, e.angle, 0, 0.23).move(e.angle, 17, 67);
    } else this.swing(fx, style, e.angle, e.radius, evolved);
  }

  /** The head of the texture marks the simulated projectile, including when its weapon has since evolved. */
  projectile(img: Phaser.GameObjects.Image, pr: Projectile, dt: number): void {
    const style = this.sim.content.weapons[pr.weaponId]!.effect;
    const color = palette[style];
    const evolved = this.evolved.has(pr.weaponId);
    const age = pr.maxLife - pr.life;
    const angle = Math.atan2(pr.vy, pr.vx);
    const wave = Math.sin(age * 21 + pr.slot);
    const width = style === 'ice' ? 134 : style === 'wind' ? 128 + pr.radius : style === 'falcon' ? 100 : 85;
    const scale = (width * (evolved ? 1.23 : 1)) / 320;
    // A new trail must not stretch behind the caster while the head is still leaving the hand.
    const travel = age * Math.hypot(pr.vx, pr.vy);
    const length = Math.min(1, Math.max(0.12, travel / (scale * 288)));
    const frame = this.missiles[pr.weaponId]!;
    if (img.frame.name !== frame) img.setFrame(frame).setOrigin(0.9, 0.5);
    img
      .setVisible(true)
      .setPosition(pr.x, pr.y - 25)
      .setRotation(angle)
      .setScale(scale * length, scale * (1 + wave * 0.13))
      .setAlpha(this.regularAlpha * Math.min(1, travel / 40))
      .setDepth(pr.y + 2);
    const frequency = this.high ? 17 : 9;
    if (dt > 0 && travel > width * 0.5 && Math.floor(age * frequency) !== Math.floor((age - dt) * frequency)) {
      const side = wave * pr.radius;
      this.sparks.x = pr.x - Math.cos(angle) * width * 0.46 - Math.sin(angle) * side;
      this.sparks.y = pr.y - 25 - Math.sin(angle) * width * 0.46 + Math.cos(angle) * side;
      if (evolved && style === 'wind') this.sparks.add('feather', color.light, 23, 6, angle, wave * 3, 0.38);
      else this.sparks.add(evolved ? 'glint' : 'ray', evolved ? color.light : color.accent, evolved ? 23 : 16, 1, angle, wave * 0.8, 0.24);
    }
  }

  impact(x: number, y: number): void {
    this.sparks.x = x;
    this.sparks.y = y;
    this.sparks.add('glint', WHITE, 42, 6, 0.4, 1, 0.18);
    if (this.high) this.sparks.add('ray', GOLD, 32, 8, -0.85, 0, 0.22).move(-0.85, 6, 33);
  }

  update(dt: number): void {
    this.ultimateTime = Math.max(0, this.ultimateTime - dt);
    this.regular.update(dt, this.regularAlpha);
    this.ultimate.update(dt);
    this.sparks.update(dt);
    this.contacts.update(dt);
    this.boss.update(dt);
    if (this.guardTime > 0) {
      this.guardTime = Math.max(0, this.guardTime - dt);
      const player = this.sim.player;
      this.guard
        .setPosition(player.x, player.y)
        .setRotation(this.guardTime * 1.7)
        .setScale(0.23)
        .setAlpha(Math.min(0.58, this.guardTime * 2))
        .setVisible(this.guardTime > 0);
    }
  }

  private ribbon(fx: Layers, hue: number, light: number, r: number, angle: number, spin: number, life: number, delay = 0): void {
    // The painted outer edge is 206 px from the centre of the 480 px frame.
    const size = (r * 480) / 206;
    fx.add('sweep', hue, size * 0.86, size, angle, spin, life, delay, 0.94);
    fx.add('edge', light, size * 0.86, size, angle, spin, life, delay);
  }

  private scatter(fx: Layers, frame: string, tint: number, r: number, count: number, inward = false): void {
    const n = this.high ? count : Math.ceil(count * 0.55);
    for (let i = 0; i < n; i++) {
      const angle = i * 2.4;
      const a = r * (0.39 + 0.047 * (i % 5));
      const b = r * (0.82 + 0.03 * (i % 7));
      const size = (frame === 'feather' ? 31 : 19) + (i % 4) * 3;
      fx.add(frame, tint, size, 3, angle, i % 2 ? 2 : -2, 0.44 + 0.11 * (i % 4), 0.033 * (i % 6)).move(
        angle,
        inward ? b : a,
        inward ? a * 0.54 : b,
        inward ? -1.25 : 0.36,
      );
    }
  }

  private swing(fx: Layers, style: SkillEffect, aim: number, r: number, evolved: boolean): void {
    const c = palette[style];
    const angle = aim - 1.4;
    const life = style === 'phoenix' ? 0.34 : style === 'thunder' ? 0.56 : 0.46;
    const spin = style === 'thunder' ? -5.6 : 5.85;
    this.ribbon(fx, c.main, c.light, r, angle, spin, life);
    if (style === 'phoenix') {
      this.ribbon(fx, c.accent, WHITE, r, angle + Math.PI, spin, life);
      if (evolved) {
        for (let i = 0; i < 2; i++) {
          const a = angle + i * Math.PI;
          fx.add('phoenix', WHITE, r * 0.35, r * 0.52, a + Math.PI, spin, 0.41).move(a, r * 0.69, r * 0.87, spin);
        }
        this.scatter(fx, 'feather', GOLD, r, 7);
      }
    } else if (style === 'thunder') {
      fx.add('cracks', evolved ? c.accent : c.main, r * 1.18, r * 2.14, angle, 0.05, life, 0.04, 0.9);
      if (evolved) {
        fx.add('wave', c.accent, r * 0.55, r * 2.3, 0, 0, life);
        this.lightning(fx, r, angle, 6);
      }
    } else if (style === 'lion') {
      fx.add('edge', WHITE, r * 1.65, r * 1.97, angle - 0.17, spin, life);
      if (evolved) {
        this.ribbon(fx, c.accent, c.light, r * 0.84, angle + Math.PI, spin, life);
        for (let i = 0; i < 3; i++) fx.add('edge', GOLD, r * 1.2, r * (1.44 + i * 0.19), angle + i * 0.17, -4.7, life, 0.055);
        fx.add('lion', WHITE, r * 0.4, r * 0.69, 0, 0, life, 0.015).move(aim, r * 0.3, r * 0.73);
      }
    } else if (evolved) {
      this.ribbon(fx, c.accent, GOLD, r * 0.8, angle + 3.14, spin, life + 0.09);
      fx.add('dragon', WHITE, r * 0.48, r * 0.7, angle + Math.PI / 2, spin, life).move(angle, r * 0.76, r * 0.92, spin);
      this.scatter(fx, 'glint', c.light, r, 8);
    }
    if (evolved) fx.add('wave', c.light, r * 1.64, r * 2.26, 0, 0, life, 0.04, 0.62);
    else if (this.high) this.scatter(fx, 'glint', c.light, r, 4);
  }

  private lightning(fx: Layers, r: number, start: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = start + (TAU * i) / count;
      const delay = (i % 3) * 0.055;
      fx.add('bolt', 0x9b51ff, 24, r * 0.8, a, 0, 0.38, delay).move(a, r * 0.34, r * 0.59);
      fx.add('bolt', 0xffeafa, 24, r * 0.79, a, 0.025, 0.27, delay + 0.035).move(a, r * 0.34, r * 0.59);
    }
  }

  private finisher(fx: Layers, style: SkillEffect, e: Fire): void {
    const c = palette[style];
    const r = e.radius;
    const aim = e.angle;
    const spread = (e.arcDeg * Math.PI) / 180;
    if (e.arcDeg < 360) {
      this.fan(fx, style, aim, spread, r);
      return;
    }

    fx.add('wave', c.main, r * 0.42, r * 2.28, 0, 0, 0.55);
    fx.add('wave', c.light, r * 0.76, r * 2.24, 0, 0, 0.73, 0.12, 0.73);
    if (style === 'dragon') {
      fx.add('seal', GOLD, r * 1.34, r * 2.05, 0, 0.82, 0.96, 0.02, 0.85);
      for (let i = 0; i < 2; i++) {
        const a = aim + i * Math.PI;
        const spin = TAU * 1.14;
        this.ribbon(fx, i ? c.accent : c.main, c.light, r * 0.94, a, spin, 0.94);
        fx.add('edge', GOLD, r * 1.33, r * 1.86, a - 0.12, spin, 0.94);
        fx.add('dragon', WHITE, r * 0.4, r * 0.68, a + Math.PI / 2, spin, 0.94).move(a, r * 0.67, r * 0.86, spin);
      }
      this.scatter(fx, 'glint', GOLD, r, 16);
    } else if (style === 'thunder') {
      fx.add('cracks', c.main, r * 1.2, r * 2.12, aim, 0, 0.92);
      fx.add('cracks', c.light, r * 1.2, r * 2.12, aim, 0, 0.42, 0.1);
      this.lightning(fx, r, aim, 11);
      for (let i = 0; i < 3; i++) {
        const delay = i * 0.126;
        fx.add('wave', i === 1 ? c.light : c.accent, r * 0.3, r * 2.3, 0, 0, 0.54, delay);
        this.ribbon(fx, c.main, c.light, r, aim + (i * TAU) / 3, -3, 0.59, delay);
      }
      this.scatter(fx, 'ray', c.light, r, 18);
    } else if (style === 'phoenix') {
      for (let i = 0; i < 3; i++) {
        const a = (i * TAU) / 3;
        this.ribbon(fx, i === 1 ? c.accent : c.main, WHITE, r, a, 4.1, 0.73);
      }
      fx.add('phoenix', WHITE, r * 0.42, r * 1.06, 0, 0, 0.89).move(-Math.PI / 2, r * 0.52, r * 0.79);
      fx.add('seal', GOLD, r * 2.15, r * 0.85, 0, -1.35, 1, 0.04, 0.73);
      this.scatter(fx, 'petal', 0xffadc2, r, 19, true);
      this.scatter(fx, 'feather', c.light, r, 10, true);
    } else if (style === 'wind') {
      fx.add('gates', 0xc9ffff, r * 1.72, r * 2.24, 0, 1.04, 1.16);
      fx.add('seal', GOLD, r * 1.3, r * 1.5, 0.8, -1.6, 1, 0.12, 0.83);
      for (let i = 0; i < 4; i++) {
        this.ribbon(fx, i % 2 ? c.main : c.accent, c.light, r * (0.53 + i * 0.12), (i * Math.PI) / 2, -5.8, 0.93, i * 0.045);
      }
      this.scatter(fx, 'feather', WHITE, r, 20, true);
    }
  }

  /** Fan rays use the simulation's facing and aperture. Their tips stop at the hit radius. */
  private fan(fx: Layers, style: SkillEffect, aim: number, spread: number, r: number): void {
    const c = palette[style];
    const count = style === 'ice' ? 7 : style === 'lion' ? 3 : 11;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const a = aim + (t - 0.5) * spread * (style === 'lion' ? 0.78 : 0.93);
      const delay = style === 'falcon' ? i * 0.026 : Math.abs(t - 0.5) * 0.18;
      if (style === 'lion') {
        for (let j = -1; j <= 1; j++) {
          const ray = a + j * 0.12;
          fx.add('ray', j ? GOLD : WHITE, r * 0.32, r * 0.85, ray, 0, 0.56, delay).move(ray, r * 0.2, r * 0.55);
        }
        fx.add('lion', WHITE, r * 0.21, r * 0.52, (t - 0.5) * 0.5, 0, 0.72, delay).move(a, r * 0.15, r * 0.81);
        fx.add('glint', WHITE, 24, 85, 0, 1, 0.46, delay + 0.19).move(a, r * 0.88, r * 0.95);
      } else {
        const frame = style === 'ice' ? 'ice-evolved' : 'falcon-evolved';
        const len = style === 'ice' ? r * 0.8 : r * 0.54;
        fx.add('ray', c.main, r * 0.32, r * 1.04, a, 0, 0.63, delay, 0.82).move(a, r * 0.2, r * 0.53);
        fx.add(frame, WHITE, len * 0.46, len, a, 0, 0.54, delay).move(a, r * 0.18, r - len * 0.4);
        fx.add('glint', c.light, 25, 75, a, 1.8, 0.46, delay + 0.2).move(a, r * 0.81, r * 0.95);
      }
    }
    if (style === 'falcon') {
      fx.add('hawk', WHITE, r * 0.27, r * 0.56, aim + Math.PI / 2, 0, 0.78).move(aim, r * 0.16, r * 0.62);
    } else if (style === 'ice') {
      fx.add('ice-dragon', WHITE, r * 0.27, r * 0.5, aim, 0, 0.69, 0.07).move(aim, r * 0.1, r * 0.77);
    }
    if (style === 'lion') {
      for (let j = 0; j < 3; j++) {
        const a = aim - spread / 2 + 0.65;
        const radius = r * (0.84 + j * 0.07);
        fx.add('claw', j === 1 ? GOLD : WHITE, radius * 2, radius * 2.3, a, spread - 0.65, 0.4, 0.05 + j * 0.046, 0.95);
      }
    }
  }
}
