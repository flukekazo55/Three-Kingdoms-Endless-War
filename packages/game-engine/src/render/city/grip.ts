import { Quaternion, Vector3, type Group } from 'three';
import type { Model } from './model';

const down = new Vector3(0, -1, 0);
const target = new Vector3();
const axis = new Vector3();
const upper = new Vector3();
const elbowHint = new Vector3();
const inverse = new Quaternion();

/** Solve in torso space, so a turn, lean or spin carries both hands and the prop together. */
export function carryPole(
  model: Model,
  pole: Group,
  gait: number,
  wind: number,
  breath: number,
  reach: number,
  attack: number,
  spin: boolean,
): void {
  const sway = gait * wind;
  const tiger = model.general?.crest === 'tiger';
  const angle = model.general!.stance + sway * 0.07 + breath * 0.025 + attack * (spin ? 0.59 : 0.48);
  pole.rotation.set(0, -0.1 - reach * (spin ? 0.04 : 0.39), -angle, 'YXZ');
  pole.position.set((tiger ? -0.5 : 1.5) + sway * 1.6 + reach * 3, 8.8 + breath * 0.46 - sway * 0.73 + reach * 2, 15.25 - reach * 1.3);
  const grip = 14.5 - reach * 3;
  for (let i = 0; i < 2; i++) {
    const { shoulder, elbow, wrist } = model.arms[i]!;
    const side = i === 0 ? -1 : 1;
    target
      .set(0, side * grip, 0)
      .applyQuaternion(pole.quaternion)
      .add(pole.position)
      .sub(shoulder.position);
    const length = target.length();
    axis.copy(target).divideScalar(length);
    const a = -elbow.position.y,
      b = -wrist.position.y;
    const along = (a * a - b * b + length * length) / (2 * length);
    // Project the outward bend onto the elbow circle perpendicular to the reach.
    elbowHint.set(side, -0.83, -0.23);
    elbowHint.addScaledVector(axis, -elbowHint.dot(axis)).normalize();
    upper
      .copy(axis)
      .multiplyScalar(along)
      .addScaledVector(elbowHint, Math.sqrt(Math.max(0, a * a - along * along)));
    target.sub(upper);
    shoulder.quaternion.setFromUnitVectors(down, upper.normalize());
    target.applyQuaternion(inverse.copy(shoulder.quaternion).invert());
    elbow.quaternion.setFromUnitVectors(down, target.normalize());
  }
}
