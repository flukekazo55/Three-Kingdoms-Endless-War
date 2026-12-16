import { Group, MathUtils } from 'three';
import { unit } from '../guan/forms';
import { finish } from '../guan/finish';
import { neck, hair, crown, beard } from './portrait';
import { robe, collar, stole, shoulder, sleeve, palm, thumb, fingers, shoe, tassel, beads } from './robe';

export function dressJiao(m, mount) {
  mount(m.hips, [532, 855, 0], robe);
  mount(m.torso, [532, 784, 0], collar);
  mount(m.head, neck, hair);
  mount(m.plume, [531, 259, 0], crown);
  mount(m.beard, [531, 559, 127], beard);
  m.hips.add(m.cape);
  mount(m.cape, [535, 834, 139], stole);
  for (const [i, d] of [-1, 1].entries()) {
    const arm = m.arms[i],
      leg = m.legs[i];
    mount(leg.thigh, [532 + d * 110, 898, 0], (s) => s.oval(0x623b27, 532 + d * 112, 1053, 0, 75, 164, 76));
    mount(leg.shin, [532 + d * 148, 1166, 0], (s) => s.oval(0x35201e, 532 + d * 163, 1261, 0, 64, 139, 76, d * 0.22));
    mount(leg.boot, [531 + d * 206, 1342, 0], shoe, d);
    leg.tassel = new Group();
    m.cape.add(leg.tassel);
    mount(leg.tassel, [535 + 177 * d, 1220, 193], tassel);
    mount(arm.shoulder, [531 + 191 * d, 671, 14], shoulder, d);
    mount(arm.elbow, [531 + 265 * d, 804, 67], sleeve, d);
    const grip = d > 0 ? [790, 648, 373] : [229, 985, 319];
    mount(arm.wrist, grip, palm, d);
    arm.thumb = new Group();
    arm.wrist.add(arm.thumb);
    mount(arm.thumb, [grip[0] + 52 * d, grip[1] - 6, grip[2] - 11], thumb, d);
    arm.fingers = new Group();
    arm.wrist.add(arm.fingers);
    mount(arm.fingers, [grip[0] - 14 * d, grip[1] - 12, grip[2] + 36], fingers, d);
    arm.bracelet = new Group();
    arm.elbow.add(arm.bracelet);
    const wrist = d > 0 ? [780, 741, 301] : [242, 919, 231];
    mount(arm.bracelet, wrist, beads, d);
    arm.charm = new Group();
    arm.bracelet.add(arm.charm);
    mount(arm.charm, [wrist[0] + 87 * d, wrist[1] + 86, wrist[2] + 49], tassel);
  }
  m.normal.setRGB(1, 1, 1);
  finish(m);
}

const ease = MathUtils.smoothstep;
export function poseJiao(m, move, time, hit, age, heading, right, portrait) {
  const { gait, stride } = move,
    step = Math.sin(stride) * gait,
    breath = Math.sin(time * 3.2);
  const f = Math.min(16, (age * 16) / 0.52);
  const gather = ease(f, 0, 4) - ease(f, 4, 7.5);
  const cast = ease(f, 4, 8) - ease(f, 9, 16);
  const trail = ease(f, 6, 10) - ease(f, 10, 16);
  const turn = (right ? -1 : 1) * (0.24 * gather - 0.34 * cast);
  m.root.position.set(move.x, 0, move.z);
  m.root.rotation.y = heading;
  m.hips.position.y = (1427 - 855) / unit + 1.2 * step * step - 1.12 * cast;
  m.hips.rotation.set(0.055 * gait, 0.082 * step + 0.22 * turn, -0.015 * step);
  m.torso.position.y = 71 / unit + 0.36 * breath;
  m.torso.rotation.set(0.07 * gait - 0.083 * gather + 0.17 * cast - (hit ? 0.08 : 0), -0.14 * step + turn, 0.036 * turn + 0.016 * breath);
  m.head.rotation.set(
    (portrait ? 0 : -0.29) + 0.019 * breath + 0.05 * cast,
    0.051 * step - 0.88 * turn,
    0.156 + 0.025 * breath - 0.07 * trail,
  );
  m.beard.rotation.set(-0.03 * breath - 0.13 * trail, 0.039 * step + 0.09 * turn, -0.035 * step);
  m.cape.rotation.set(-0.04 - 0.03 * breath - 0.16 * gait - 0.12 * trail, 0.048 * step, 0.04 * step);
  for (let i = 0; i < 2; i++) {
    const d = 2 * i - 1,
      leg = m.legs[i],
      arm = m.arms[i],
      lift = gait * Math.max(0, d * Math.cos(stride));
    leg.thigh.rotation.x = 0.34 * d * step - 0.23 * lift;
    leg.shin.rotation.x = 0.6 * lift;
    leg.boot.rotation.x = -0.31 * d * step - 0.29 * lift;
    leg.tassel.rotation.set(0.05 * breath + 0.25 * d * step - 0.18 * trail, 0, 0.085 * step + 0.17 * turn);
    // Keep the right fist low until the second throw. The left palm is open at rest.
    const active = right ? i === 0 : i === 1;
    const wind = active ? gather : 0,
      reach = active ? cast : 0,
      follow = active ? trail : 0;
    const liftArm = right && !i ? ease(f, 0, 5) - ease(f, 10, 16) : 0;
    arm.shoulder.rotation.set(
      0.051 * d * step - 0.12 * wind - 0.16 * reach,
      -d * (0.1 * reach - 0.18 * wind),
      d * (0.13 * wind - 0.21 * reach),
    );
    arm.elbow.rotation.set(0.025 * breath - 0.38 * wind + 0.32 * reach - liftArm * 1.24, -d * 0.14 * reach, d * 0.07 * wind);
    arm.wrist.rotation.set(
      (i ? -0.08 : 0.15 + 0.42 * liftArm) - 0.3 * wind + 0.29 * reach + 0.2 * follow,
      0.13 * d * reach,
      (i ? 0 : 3.05 * (1 - liftArm)) + 0.078 * d * breath - 0.36 * d * follow,
    );
    arm.thumb.rotation.set((i ? 0.12 : 0.73 * (1 - liftArm)) + 0.14 * reach, 0, (i ? 0.1 : -1.62 * (1 - liftArm)) + 0.09 * wind);
    arm.fingers.rotation.x = (i ? -0.17 : -1.11 + 0.98 * liftArm) - 0.48 * wind + 0.25 * reach;
    arm.bracelet.rotation.z = d * (0.05 * breath + 0.19 * reach);
    arm.charm.rotation.set(0.09 * breath + 0.36 * follow, 0.16 * step, d * (0.09 * step - 0.33 * follow));
  }
  m.stamp(hit, false);
}
