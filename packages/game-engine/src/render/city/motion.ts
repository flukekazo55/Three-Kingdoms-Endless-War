/** Coordinates on the simulation's XY plane become XZ in the city. Zero yaw looks south. */
export const ELEVATION = Math.PI * 0.26;
export const FORESHORTEN = Math.sin(ELEVATION);
const TAU = Math.PI * 2;
const STRIDE = 72;

export function cameraZoom(width: number, height: number): number {
  return Math.max(0.72, Math.min(1.2, width / 540, height / 590));
}

export function turnDelta(from: number, to: number): number {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

/** One small state per simulation slot. A rig is shared by all units of the same model. */
export class Motion {
  yaw = 0;
  stride = 0;
  gait = 0;
  x = 0;
  z = 0;
  private prevX = 0;
  private prevZ = 0;
  private initialized = false;

  snapshot(x: number, z: number): void {
    this.prevX = x;
    this.prevZ = z;
  }

  update(dt: number, alpha: number, x: number, z: number, heading: number, scale: number, seed: number): void {
    // Teleports include a recycled pool slot. Never interpolate across the map.
    if (!this.initialized || Math.abs(x - this.x) + Math.abs(z - this.z) > 64) {
      this.initialized = true;
      this.snapshot(x, z);
      this.x = x;
      this.z = z;
      this.yaw = heading;
      this.stride = seed * 1.73;
      this.gait = 0;
    }
    if (dt <= 0) return;
    const nextX = this.prevX + (x - this.prevX) * alpha;
    const nextZ = this.prevZ + (z - this.prevZ) * alpha;
    const distance = Math.hypot(nextX - this.x, nextZ - this.z) / scale;
    this.x = nextX;
    this.z = nextZ;
    this.yaw += turnDelta(this.yaw, heading) * (1 - Math.exp(-18 * dt));
    // One cycle covers a full left and right step. Knockback should slide, not speed up the feet.
    this.stride = (this.stride + (Math.min(distance, dt * 290) * TAU) / STRIDE) % TAU;
    const weight = Math.min(1, distance / (dt * 54));
    this.gait += (weight - this.gait) * (1 - Math.exp(-16 * dt));
  }
}

/** Solve a pair of 12-unit leg bones for a planted heel, then lift it on the return stroke. */
export class LegPose {
  hip = 0;
  knee = 0;
  ankle = 0;

  solve(phase: number, gait: number, hipHeight: number): void {
    const swing = Math.max(0, Math.sin(phase));
    // During stance the heel moves backwards at ground speed. Ease the toe through the air.
    const cycle = (phase / TAU) % 1;
    const contact = Math.min(1, Math.max(-1, (0.75 - cycle) / 0.135));
    const advance = (cycle < 0.5 ? -Math.cos(phase) : contact) * STRIDE * 0.135 * gait;
    const drop = hipHeight - 4 - 8 * swing * swing * gait;
    const bend = Math.acos(Math.min(1, Math.hypot(drop, advance) / 24));
    this.hip = -Math.atan2(advance, drop) - bend;
    this.knee = 2 * bend;
    this.ankle = -this.hip - this.knee + swing * 0.28 * gait;
  }
}
