import { Group, MathUtils, Quaternion } from 'three';
import { turnDelta } from '../../packages/game-engine/src/render/city/motion';
import { finish } from './guan/finish';
import { unit } from './guan/forms';
import { mountHand } from './court';

export function dressSaber(m, mount, head, suit, sword, bootSilk) {
  const { neck, hair, whiskers, sideLocks, crown } = head;
  mount(m.hips, [544, 841, 0], suit.skirt);
  mount(m.torso, [544, 768, 0], suit.jacket);
  mount(m.head, neck, hair);
  mount(m.beard, [544, 529, 198], whiskers ?? sideLocks);
  mount(m.plume, [544, 221, 0], crown);
  m.mantle = new Group();
  m.torso.add(m.mantle);
  mount(m.mantle, [544, 630, -45], suit.mantle);
  m.hips.add(m.cape);
  mount(m.cape, [544, 841, 168], suit.tabard);
  for (const [i, d] of [-1, 1].entries()) {
    const leg = m.legs[i],
      arm = m.arms[i],
      x = 544 + d * 143;
    mount(leg.thigh, [544 + 92 * d, 918, 0], (s) => s.oval(bootSilk, x, 1110, 0, 99, 177, 95, 0.16 * d, 30));
    mount(leg.shin, [x, 1140, 0], (s) => s.oval(bootSilk, x, 1210, 0, 106, 72, 100, 0.19 * d, 26));
    mount(leg.boot, [544 + d * 154, 1280, 0], suit.boots, d);
    mount(arm.shoulder, [544 + d * 125, 667, 0], suit.shoulder, d);
    mount(arm.elbow, [544 + d * 249, 667, 0], suit.sleeve, d);
    mountHand(arm, mount, d);
    if (!i) {
      arm.sword = new Group();
      arm.wrist.add(arm.sword);
      mount(arm.sword, [0, 0, 0], sword);
      arm.sword.position.set(-23 / unit, 0, 454 / unit);
    }
  }
  m.normal.setRGB(1, 1, 1);
  finish(m);
}
const ease = MathUtils.smoothstep,
  inverse = new Quaternion();

export function restSaber(m) {
  m.root.traverse((j) => j.quaternion.identity());
  m.hips.position.y = (m.portraitRig.floor - 841) / unit;
  m.torso.position.y = 73 / unit;
  m.batches[m.joints.indexOf(m.arms[0].sword)].visible = false;
  m.stamp(false, true);
}

export function poseSaber(m, move, time, hit, age, heading, hero, portrait) {
  const { yaw, gait, stride } = move;
  const f = MathUtils.clamp((age * 16) / 0.52, 0, 16);
  const draw = ease(f, 0, 4) - ease(f, 4, 7.8);
  const cut = ease(f, 4.5, 9) - ease(f, 10, 16);
  const release = ease(f, 6, 8) - ease(f, 8, 11);
  const trail = ease(f, 7, 11) - ease(f, 11, 16);
  const twist = -0.34 * draw + 0.42 * cut,
    breath = Math.sin(3.2 * time),
    step = Math.sin(stride) * gait;
  m.root.position.set(move.x, 0, move.z);
  m.root.rotation.y = yaw + turnDelta(yaw, heading) * (ease(f, 0, 5) - ease(f, 11, 16));
  m.hips.position.y = (m.portraitRig.floor - 841) / unit + 1.38 * step * step - 1.25 * cut;
  m.hips.rotation.set(0.05 * gait, 0.1 * step + 0.24 * twist, 0.02 * step);
  m.torso.position.y = 73 / unit + 0.38 * breath;
  m.torso.rotation.set(
    0.09 * gait - 0.085 * draw + 0.12 * cut - (hit ? 0.09 : 0),
    -0.18 * step + twist,
    0.04 * step - 0.07 * draw + 0.055 * trail,
  );
  m.head.rotation.set((portrait ? 0 : -0.28) + 0.012 * breath + 0.045 * cut, 0.058 * step - 0.96 * twist, 0.014 * breath);
  const storm = m.costume.crest === 'storm';
  if (storm) m.plume.rotation.set(0.025 * breath + 0.14 * gait + 0.11 * trail, 0.09 * step, 0.04 * step + 0.04 * draw);
  m.beard.rotation.x = 0.016 * breath - 0.036 * trail;
  m.mantle.rotation.set(0.034 * breath + 0.1 * gait + 0.09 * trail, 0.065 * step - 0.11 * trail, 0.019 * step);
  m.cape.rotation.set(-0.036 * (1 + breath) - 0.13 * gait - 0.15 * trail, 0.068 * step, 0.033 * step + 0.07 * trail);
  for (let i = 0; i < 2; i++) {
    const d = i * 2 - 1,
      leg = m.legs[i],
      arm = m.arms[i],
      lift = gait * Math.max(0, d * Math.cos(stride));
    leg.thigh.rotation.x = 0.39 * d * step - 0.2 * lift;
    leg.shin.rotation.x = 0.56 * lift;
    leg.boot.rotation.x = -0.36 * d * step - 0.24 * lift;
    // Set the wrist in chest space first. Undo the two parent rotations so the
    // grip follows the right forearm without doubling its turn.
    if (!i) {
      arm.shoulder.rotation.set(-0.07 * step, 0.5 - 0.62 * draw + 0.58 * cut, 1.12 - 0.82 * draw - 0.34 * cut + 0.03 * breath, 'YXZ');
      arm.elbow.rotation.set(0.03 * breath, 1.22 - 0.57 * draw + 0.75 * cut, 0.32 - 0.79 * draw - 0.33 * release + 0.31 * trail, 'YXZ');
      arm.wrist.rotation.set(
        0.05 * breath + 0.52 * release + 0.19 * trail,
        0.22 * draw - 0.49 * cut,
        0.45 - 0.66 * draw - 1.58 * cut + 0.05 * step,
        'YXZ',
      );
      if (storm) {
        // Lift the shaft on the backswing and drive it forward as the bolt leaves.
        arm.shoulder.rotation.y -= 0.64 * cut;
        arm.elbow.rotation.y -= 0.42 + 0.63 * cut;
        arm.wrist.rotation.set(0.25 - 0.17 * draw + 1.23 * cut, 0.1 * draw - 0.14 * cut, 0.012 - 0.03 * draw + 0.16 * cut, 'YXZ');
      }
      arm.wrist.quaternion.premultiply(inverse.copy(arm.elbow.quaternion).invert());
      arm.palm.rotation.set(1.57, 1.57, 0.43, 'ZYX');
      arm.fingers.rotation.z = 1.49 + 0.06 * draw;
      arm.tips.rotation.z = 1.52 + 0.07 * cut;
      arm.thumb.rotation.set(0.27, -0.16, 1.03);
      arm.sword.position.set(-23 / unit, -12 / unit, 33 / unit);
      arm.sword.rotation.set(0.05 + 0.56 * release + 0.26 * trail, 0.16 * draw - 0.4 * cut, 0.045 * breath - 0.36 * trail, 'YXZ');
      if (storm) {
        // Feed the long shaft through the palm before the thrust to clear the cape.
        const reach = ease(f, 3, 7) - ease(f, 11, 15);
        arm.fingers.rotation.z -= 0.15 * reach;
        arm.sword.position.y += (205 * reach) / unit;
        arm.sword.rotation.set(0, 0.16, 0);
      }
      if (m.costume.crest === 'wu') {
        // Pitch the curved tip forward and keep the silver side leading through the wrist flick.
        arm.sword.rotateX(0.68 - 0.52 * release - 0.18 * cut);
        arm.sword.rotateY(-2.34 + 0.55 * cut);
      }
    } else {
      arm.shoulder.rotation.set(0.12 * step, -0.45 - 0.17 * draw, -1.15 - 0.035 * breath + 0.28 * cut + 0.08 * step);
      arm.elbow.rotation.set(0.04 * breath, -1.31 + 0.41 * cut, -0.51 - 0.17 * draw + 0.11 * step, 'YXZ');
      arm.wrist.rotation.set(-0.22, -0.52 + 0.08 * breath, 0.18 + 0.13 * trail);
      arm.palm.rotation.x = 0.38;
      arm.fingers.rotation.z = -1.46 + 0.14 * cut;
      arm.tips.rotation.z = -1.58;
      arm.thumb.rotation.set(0.65, -0.34, -0.4);
    }
    arm.elbow.quaternion.premultiply(inverse.copy(arm.shoulder.quaternion).invert());
  }
  m.stamp(hit, hero);
}
