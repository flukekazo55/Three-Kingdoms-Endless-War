import { carryPole } from './grip';
import type { Model } from './model';
import { LegPose, turnDelta, type Motion } from './motion';

const leg = new LegPose();
const ease = (t: number) => t * t * (3 - 2 * t);

/** Sample the shared skeleton, then stamp the joint transforms into this frame's instance buffers. */
export function pose(
  model: Model,
  move: Motion,
  clock: number,
  hit: boolean,
  attackTime: number,
  aim: number,
  spin: boolean,
  hero: boolean,
  portrait = false,
): void {
  const { stride, gait, yaw } = move;
  const style = model.costume.style;
  const t = Math.min(1, attackTime / (hero ? (style === 'twins' ? 0.34 : 0.52) : 0.62));
  const attack = Math.sin(Math.PI * ease(t));
  const reach = Math.sin(Math.PI * Math.min(1, t * 1.26));
  const wind = Math.sin(stride);
  const breath = Math.sin(clock * 3.2);
  const height = 25 + (wind * wind * 2.4 - 1.15) * gait - attack * 1.6;
  const pivot = spin ? Math.PI * 2 * ease(t) : turnDelta(yaw, aim) * reach;
  // Let the feet turn under long shots instead of twisting the spine to face backwards.
  const twist = spin ? attack * 0.25 : pivot * 0.27 + attack * 0.22;
  model.root.position.set(move.x, 0, move.z);
  model.root.rotation.y = yaw + (spin ? pivot : pivot * 0.73);
  model.hips.position.set(wind * gait, height, 0);
  model.hips.rotation.y = Math.cos(stride) * 0.13 * gait;
  model.torso.position.y = 4 + breath * (1 - gait) * 0.8;
  model.torso.rotation.set(0.13 * gait + reach * 0.14 - (hit ? 0.1 : 0), twist - model.hips.rotation.y * 1.8, -wind * gait * 0.055, 'YXZ');
  const general = model.general;
  const breeze = general ? Math.sin(clock * 2.1) : 0;
  const idle = (1 - gait) * (1 - attack);
  const proud = general?.crest === 'tiger' ? 0.035 : general?.crest === 'imperial' ? 0.055 : 0;
  const nod = general?.crest === 'scholar' ? -0.055 : general?.crest === 'sky' ? 0.05 : 0;
  const pitch = general ? (portrait ? -0.125 : -0.36) : -0.32;
  model.head.rotation.set(
    pitch - gait * 0.08 + breath * (general ? 0.022 : 0.035) - proud * idle,
    model.hips.rotation.y * 0.9 - (portrait && general ? Math.sin(yaw) * 0.28 : 0),
    wind * 0.04 * gait + nod * idle,
  );
  const cloth = model.drapery;
  if (general && cloth) {
    const sway = Math.sin(stride - 1.1) * gait;
    cloth.update(clock, model.root.rotation.y + twist, gait, stride, attack);
    const { lift, swing } = cloth;
    if (model.halo) {
      model.halo.rotation.z = clock * 0.31 + attack * 0.38;
      model.halo.position.y = 29 + 1.45 * breeze;
    }
    model.cape.rotation.set(0.3 + 0.55 * lift + 0.07 * breath + attack * 0.24, -0.13 * swing, 0.14 + breeze * 0.064 - sway * 0.04);
    model.hem.rotation.set(0.13 + sway * 0.13 + attack * 0.19, -twist * 0.75 - swing * 0.22, 0.06 + 0.09 * Math.sin(clock * 2.1 - 0.7));
    if (general.beard) model.beard.rotation.set(-0.02 * breath - attack * 0.11, breeze * 0.033 - twist * 0.14, -0.05 * sway);
    if (general.plume)
      model.plume.rotation.set(0.04 * breath + 0.13 * lift + 0.06 * sway, -twist - 0.12 * sway - 0.21 * swing, -0.05 + breeze * 0.062);
  } else if (model.headTie) {
    const flutter = Math.sin(clock * (style === 'twins' ? 5.6 : 3.2));
    model.headTie.rotation.set(0.07 * breath + 0.13 * gait * wind - attack * 0.4, flutter * 0.2 + wind * gait * 0.24, 0.08 * flutter);
    model.head.rotation.z += 0.064 * flutter * (1 - gait);
  }
  for (let i = 0; i < 2; i++) {
    const side = i === 0 ? -1 : 1;
    const lower = model.legs[i]!;
    leg.solve(stride + i * Math.PI, gait, height);
    lower.thigh.rotation.x = leg.hip;
    if (general) {
      lower.thigh.rotation.z = side * (1 - gait) * (model.pole ? 0.32 : 0.19);
      lower.boot.rotation.y = side * (1 - gait) * 0.18;
    }
    lower.shin.rotation.x = leg.knee;
    lower.boot.rotation.x = leg.ankle;

    if (model.pole) continue;
    const arm = model.arms[i]!;
    const restPose = general?.arms?.[i];
    // Keep the inverted spear in front of the coat as the hand lifts it into the attack.
    if (general?.crest === 'sky' && i === 0 && restPose) {
      arm.shoulder.rotation.set(restPose[2] + gait * 0.1 * wind + reach * 0.54, 0, -restPose[0], 'ZXY');
      arm.elbow.rotation.x = restPose[1] + reach * 0.38;
      arm.wrist.rotation.set(
        -arm.elbow.rotation.x - arm.shoulder.rotation.x,
        -1.39 * reach,
        general.stance + attack * 0.99 + gait * 0.26 + breath * 0.024,
        'XYZ',
      );
      continue;
    }
    const swing = side * Math.cos(stride) * gait * (1 - attack);
    const leading = i === (general ? 0 : 1) || style === 'twins';
    const lift = leading ? (spin ? 0.92 : 1.3) : style === 'bow' ? 0.8 : -0.32;
    const spread = general && leading ? 0.44 : 0.32;
    const bend = general && leading ? -0.89 : -0.54;
    const shoulder = restPose ? 0.2 + (restPose[2] - 0.2 + breath * 0.026) * idle : 0.2;
    const outward = restPose ? spread + (restPose[0] - spread + breeze * 0.021) * idle : spread;
    const elbow = restPose ? bend + (restPose[1] - bend) * idle : bend;
    arm.shoulder.rotation.set(shoulder + swing * 0.61 - reach * lift, 0, side * (outward + (spin ? 0.95 : 0.15) * attack), 'ZXY');
    arm.elbow.rotation.x = elbow - gait * 0.31 - breath * 0.06 + reach * 0.28;
    // Counter-rotate the hand so the carried prop follows the swing without passing through the legs.
    const tilt = style === 'bow' ? 0 : style === 'fan' ? 0.55 : 1.32;
    const hold = general ? (style === 'bow' ? 0.03 : 0.08) : 0.12;
    const rest = general && style === 'twins' && i === 1 ? 2.37 : (general?.stance ?? 0.83);
    arm.wrist.rotation.set(
      hold - arm.elbow.rotation.x - arm.shoulder.rotation.x + attack * (tilt - hold) + 0.09 * swing,
      0,
      -side * (rest + attack * ((spin ? 2.02 : 0.67) - rest)),
      'XZY',
    );
  }
  if (model.pole) carryPole(model, model.pole, gait, wind, breath, reach, attack, spin);
  model.stamp(hit, hero);
}
