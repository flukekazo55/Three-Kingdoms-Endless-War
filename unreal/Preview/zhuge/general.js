import { Group, MathUtils, Quaternion } from 'three';
import { turnDelta } from '../../../packages/game-engine/src/render/city/motion';
import { finish } from '../guan/finish';
import { unit } from '../guan/forms';
import { neck, hair, forelock, ribbons } from './portrait';
import { jacket, skirt, tabard, shoulder, sleeve, shoe } from './robe';
import { mountHand } from '../court';
import { featherFan } from './fan';

export function dressZhuge(m, mount) {
  mount(m.hips, [548, 841, 0], skirt);
  mount(m.torso, [548, 768, 0], jacket);
  mount(m.head, neck, hair);
  mount(m.plume, [525, 300, 255], forelock);
  m.ribbons = new Group();
  m.head.add(m.ribbons);
  mount(m.ribbons, [421, 174, -64], ribbons);
  m.hips.add(m.cape);
  mount(m.cape, [548, 841, 148], tabard);
  for (const [i, d] of [-1, 1].entries()) {
    const leg = m.legs[i],
      arm = m.arms[i];
    mount(leg.thigh, [544 + d * 72, 904, 0], (s) => s.oval(0xe6d4b9, 544 + d * 80, 1038, 0, 58, 152, 67, 0.13 * d));
    mount(leg.shin, [544 + d * 110, 1131, 0], (s) => s.oval(0x273b21, 544 + d * 115, 1231, 0, 49, 112, 54, 0.07 * d));
    mount(leg.boot, [544 + d * 121, 1300, 0], shoe, d);
    mount(arm.shoulder, [544 + 125 * d, 667, 0], shoulder, d);
    mount(arm.elbow, [544 + 249 * d, 667, 0], sleeve, d);
    mountHand(arm, mount, d);
    if (d < 0) {
      arm.fan = new Group();
      arm.wrist.add(arm.fan);
      mount(arm.fan, [349, 812, 375], featherFan);
      // Keep the prop clear of the fingers during the contact-shadow bake.
      arm.fan.position.set(-23 / unit, 0, 465 / unit);
      arm.fan.scale.setScalar(0.9);
    }
  }
  m.normal.setRGB(1, 1, 1);
  finish(m);
}

const ease = MathUtils.smoothstep;
const inverse = new Quaternion();

// Restore the construction pose for turnarounds and the unarmed rig.
export function restZhuge(m) {
  m.root.traverse((joint) => joint.quaternion.identity());
  m.hips.position.y = (m.portraitRig.floor - 841) / unit;
  m.torso.position.y = 73 / unit;
  m.batches[m.joints.indexOf(m.arms[0].fan)].visible = false;
  m.stamp(false, true);
}
export function poseZhuge(m, move, time, hit, age, heading, hero, portrait) {
  const { yaw, stride, gait } = move;
  const f = Math.min(16, Math.max(0, (age / 0.52) * 16));
  const gather = ease(f, 0, 4) - ease(f, 4, 7.5);
  const flick = ease(f, 4.8, 9) - ease(f, 10, 16);
  const trail = ease(f, 7, 11) - ease(f, 11, 16);
  const breath = Math.sin(time * 3.2),
    step = Math.sin(stride) * gait;
  const twist = -0.23 * gather + 0.31 * flick;
  m.root.position.set(move.x, 0, move.z);
  m.root.rotation.y = yaw + turnDelta(yaw, heading) * (ease(f, 0, 5) - ease(f, 11, 16));
  m.hips.position.y = (m.portraitRig.floor - 841) / unit + 1.52 * step * step - 0.82 * flick;
  m.hips.rotation.set(0.043 * gait, 0.09 * step + 0.26 * twist, 0.019 * step);
  m.torso.position.y = 73 / unit + 0.36 * breath;
  m.torso.rotation.set(
    0.11 * gait - 0.08 * gather + 0.14 * flick - (hit ? 0.09 : 0),
    -0.16 * step + twist,
    0.027 * step - 0.04 * gather + 0.045 * flick,
  );
  m.head.rotation.set((portrait ? 0 : -0.28) + 0.018 * breath - 0.04 * step + 0.06 * flick, 0.05 * step - 0.93 * twist, 0.015 * breath);
  m.plume.rotation.set(0.048 * gait + 0.023 * breath, 0, 0.094 * trail);
  m.ribbons.rotation.set(0.19 * gait + 0.12 * trail + 0.056 * breath, 0.14 * step - 0.22 * trail, 0.084 * breath + 0.07 * step);
  m.cape.rotation.set(-0.023 * (1 + breath) - 0.14 * gait - 0.11 * trail, 0.068 * step, 0.048 * step + 0.04 * trail);
  for (let i = 0; i < 2; i++) {
    const d = 2 * i - 1,
      leg = m.legs[i],
      arm = m.arms[i],
      lift = gait * Math.max(0, d * Math.cos(stride));
    leg.thigh.rotation.x = 0.37 * d * step - 0.19 * lift;
    leg.shin.rotation.x = 0.57 * lift;
    leg.boot.rotation.x = -0.32 * d * step - 0.2 * lift;
    // Keep the bell cuffs hanging down as the arms turn inward. Convert their
    // torso-space orientation back to elbow-local space before skinning.
    if (!i) {
      arm.shoulder.rotation.set(
        -0.09 * step,
        0.54 - 0.21 * gather + 0.27 * flick,
        1.05 - 0.3 * gather + 0.05 * flick + 0.04 * breath,
        'YXZ',
      );
      arm.elbow.rotation.set(0.03 * breath, 2.03 - 0.21 * gather + 0.18 * flick, 0.31 - 0.38 * gather + 0.19 * flick, 'YXZ');
      arm.wrist.rotation.set(
        0.05 * breath + 0.18 * flick,
        -0.17 * gather - 0.24 * trail,
        0.04 * step + 0.46 * gather - 1.12 * flick,
        'YXZ',
      );
      arm.wrist.quaternion.premultiply(inverse.copy(arm.elbow.quaternion).invert());
      arm.palm.rotation.set(1.57, 1.57, 0.43, 'ZYX');
      arm.fingers.rotation.z = 1.45 + 0.06 * gather;
      arm.tips.rotation.z = 1.46 + 0.09 * flick;
      arm.thumb.rotation.set(0.27, -0.16, 1.03);
      arm.fan.position.set(-23 / unit, -12 / unit, 33 / unit);
      arm.fan.rotation.set(0.04 * breath + 0.49 * flick, 0.2 * gather - 0.56 * trail, 0.075 + 0.04 * breath - 0.31 * trail, 'YXZ');
    } else {
      arm.shoulder.rotation.set(0.09 * step, -0.54 - 0.09 * gather, -1.02 - 0.05 * breath + 0.05 * step);
      arm.elbow.rotation.set(0.03 * breath, -1.91 + 0.09 * flick, -0.47 + 0.04 * step, 'YXZ');
      arm.wrist.rotation.set(-0.23, -0.49 + 0.08 * breath, 0.16 + 0.11 * trail);
      arm.palm.rotation.x = 0.36;
      arm.fingers.rotation.z = -1.46 + 0.08 * breath;
      arm.tips.rotation.z = -1.6;
      arm.thumb.rotation.set(0.66, -0.34, -0.44);
    }
    arm.elbow.quaternion.premultiply(inverse.copy(arm.shoulder.quaternion).invert());
  }
  m.stamp(hit, hero);
}
