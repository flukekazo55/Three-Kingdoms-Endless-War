import { BufferAttribute, BufferGeometry } from 'three';
import { turnDelta } from './motion';

const clamp = (x: number) => Math.max(-1, Math.min(1, x));
const fall = (x: number) => Math.max(0, Math.min(1, x)) ** 1.6;

/** The two travelling-wave shapes are a quarter cycle apart. Only the four weights change at runtime. */
class Fold {
  readonly weights = [0, 0, 0, 0];

  set(lift: number, side: number, phase: number, strength: number): void {
    this.weights[0] = lift;
    this.weights[1] = side;
    this.weights[2] = strength * Math.sin(phase);
    this.weights[3] = strength * Math.cos(phase);
  }
}

/** One per playable rig. Advance from the game clock so a paused scene holds the exact same folds. */
export class Drapery {
  readonly cape = new Fold();
  readonly ribbons = new Fold();
  readonly coat = new Fold();
  readonly ties = new Fold();
  readonly sleeve = new Fold();
  readonly hair = new Fold();
  readonly plume = new Fold();
  readonly beard = new Fold();

  private lastTime = -1;
  private lastYaw = 0;
  private phase = 0;
  private liftSpeed = 0;
  private swingSpeed = 0;
  lift = 0;
  swing = 0;

  update(time: number, yaw: number, gait: number, stride: number, attack: number): void {
    const dt = time - this.lastTime;
    if (dt === 0) return;
    if (this.lastTime < 0 || dt < 0 || dt > 0.25) {
      this.lift = gait;
      this.swing = this.liftSpeed = this.swingSpeed = 0;
      this.phase = time * 3.6;
    } else {
      // Spread the angular impulse over small steps, including when rendering at 30 Hz.
      const steps = Math.ceil(dt * 120);
      const h = dt / steps;
      const turn = clamp(turnDelta(this.lastYaw, yaw) / (dt * 14));
      for (let i = 0; i < steps; i++) {
        this.swingSpeed += (190 * (turn - this.swing) - 18 * this.swingSpeed) * h;
        this.liftSpeed += (140 * (gait + attack * 0.45 - this.lift) - 17 * this.liftSpeed) * h;
        this.swing += this.swingSpeed * h;
        this.lift += this.liftSpeed * h;
        this.phase += h * (3.6 + this.lift * 4);
      }
    }
    this.lastTime = time;
    this.lastYaw = yaw;
    const gust = Math.sin(time * 1.72) * 0.23 + Math.sin(time * 2.87) * 0.12;
    const side = this.swing + gust;
    const step = Math.cos(stride - 0.32) * gait;
    const lift = this.lift;
    const phase = this.phase;
    this.cape.set(lift, side, phase, 0.78 + lift * 0.38 + gust * 0.38);
    this.ribbons.set(lift, side, phase * 1.26 - 1.5, 0.88 + lift * 0.45);
    this.coat.set(lift, step, phase - 0.7, 0.68 + lift * 0.45);
    this.ties.set(lift, side - step * 0.33, phase * 1.47, 0.85 + lift * 0.51);
    this.sleeve.set(lift, side, phase * 1.08 + 1.4, 0.7 + lift * 0.32);
    this.hair.set(lift, side - step * 0.15, phase * 1.15 + 0.6, 0.72 + lift * 0.45);
    this.plume.set(lift, side, phase * 1.23, 0.9 + lift * 0.31);
    this.beard.set(lift, -side - step * 0.16, phase * 0.93 - 1.3, 0.73 + lift * 0.36);
  }
}

export type Fabric = 'cape' | 'ribbons' | 'coat' | 'ties' | 'sleeve' | 'hair' | 'plume' | 'beard';

/** Bake displacement and lighting normals once. The trim shares the cloth's coordinates. */
export function tailor(mesh: BufferGeometry, part: Fabric, robe: boolean): void {
  const rest = mesh.getAttribute('position');
  const along = mesh.getAttribute('along');
  const shape = () => new BufferAttribute(new Float32Array(rest.count * 3), 3);
  const lift = shape(),
    side = shape(),
    ripple = shape(),
    curl = shape();
  for (let i = 0; i < rest.count; i++) {
    const x = rest.getX(i),
      y = rest.getY(i),
      z = rest.getZ(i);
    const t = along ? along.getX(i) : 0;
    let weight = fall(t);
    let delay = 4.5 * t + x * 0.05;
    let dx = 0,
      dy = 0,
      dz = 0;
    switch (part) {
      case 'cape': {
        const drop = Math.max(0, -y / 38);
        weight = fall(drop);
        delay = drop * 5.6 + x * 0.071;
        lift.setXYZ(i, -11 * weight, 2 * weight, -5 * weight);
        side.setXYZ(i, 14 * weight, -0.09 * x * weight, x * 0.26 * weight);
        dy = 4.4;
        dz = -4.1;
        break;
      }
      case 'coat': {
        const length = robe ? 17 : 12;
        weight = fall((2 - y) / length) * (robe ? 1 : 0.62);
        const leg = clamp(x / 9);
        delay = x * 0.12 - y * 0.2;
        lift.setXYZ(i, x * 0.14 * weight, 2.3 * weight, z * 0.14 * weight);
        side.setXYZ(i, -weight, leg * weight * 1.6, leg * weight * 3.2);
        dx = 1.6;
        dy = 0.9;
        dz = 0.75;
        break;
      }
      case 'sleeve':
        weight = fall((-y - 9) / 11);
        delay = z * 0.19 + x * 0.12;
        lift.setXYZ(i, x * 0.12 * weight, 2 * weight, -4 * weight);
        side.setXYZ(i, 3.4 * weight, 0, 0);
        dx = 1.45;
        dy = 1;
        dz = 1.8;
        break;
      case 'ties':
        weight = fall((1 - y) / 13);
        delay = -y * 0.34 + x * 0.1;
        lift.setXYZ(i, x * 0.22 * weight, 2.5 * weight, 1.2 * weight);
        side.setXYZ(i, -4.4 * weight, 0, 0);
        dx = 2.1;
        dy = 0.95;
        dz = 0.8;
        break;
      case 'ribbons':
        lift.setXYZ(i, -Math.sign(x) * 5 * weight, 2 * weight, -7 * weight);
        side.setXYZ(i, 5 * weight, 0, Math.sign(x) * 6 * weight);
        dy = 4.6;
        dz = 3.7;
        break;
      case 'plume':
        lift.setXYZ(i, -4 * weight, 4 * weight, -4 * weight);
        side.setXYZ(i, 7 * weight, 0, 9 * weight);
        dy = 5.5;
        dz = 1.8;
        break;
      case 'hair': {
        // Wisps beside the eyes stay clear of the face. Longer locks stream behind the collar.
        const front = Math.max(0, clamp((z - 3) / 5));
        weight *= 1 - front * 0.54;
        delay += y * 0.044;
        lift.setXYZ(i, clamp(x / 6) * 1.6 * weight, 2.4 * weight, (front - 1) * 4.2 * weight);
        side.setXYZ(i, (5.4 - front * 7.5) * weight, 0, 0);
        dx = 1.7;
        dy = 2.4;
        dz = (1 - front) * 1.2;
        break;
      }
      case 'beard':
        weight *= Math.min(1, Math.max(0, -y / 12));
        lift.setXYZ(i, -1.5 * weight, 1.4 * weight, -1.2 * weight);
        side.setXYZ(i, 4.8 * weight, 0, 0);
        dx = 2.7;
        dy = 1.1;
        dz = 0.85;
        break;
    }
    const a = weight * Math.cos(delay),
      b = -weight * Math.sin(delay);
    ripple.setXYZ(i, dx * a, dy * a, dz * a);
    curl.setXYZ(i, dx * b, dy * b, dz * b);
  }
  mesh.deleteAttribute('along');
  mesh.morphTargetsRelative = true;
  mesh.morphAttributes.position = [lift, side, ripple, curl];
  const sample = new BufferGeometry().setIndex(mesh.index);
  sample.setAttribute('position', rest);
  sample.computeVertexNormals();
  const normal = sample.getAttribute('normal').clone();
  mesh.morphAttributes.normal = mesh.morphAttributes.position.map((offset) => {
    const bent = shape();
    for (let i = 0; i < bent.array.length; i++) bent.array[i] = rest.array[i]! + offset.array[i]!;
    sample.setAttribute('position', bent);
    sample.computeVertexNormals();
    const delta = sample.getAttribute('normal').clone();
    for (let i = 0; i < delta.array.length; i++) delta.array[i] = delta.array[i]! - normal.array[i]!;
    return delta;
  });
}
