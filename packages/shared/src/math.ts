export interface Vec2 {
  x: number;
  y: number;
}

export const clamp = (v: number, min: number, max: number): number => (v < min ? min : v > max ? max : v);

/** Scales (x, y) into `out` so its length is at most 1. */
export function clampUnit(out: Vec2, x: number, y: number): Vec2 {
  const len2 = x * x + y * y;
  const s = len2 > 1 ? 1 / Math.sqrt(len2) : 1;
  out.x = x * s;
  out.y = y * s;
  return out;
}
