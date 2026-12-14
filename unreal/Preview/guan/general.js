import { GENERALS, isRobe, dressGeneral as dressRoster } from '../../../packages/game-engine/src/render/city/general';
import { pose as rosterPose } from '../../../packages/game-engine/src/render/city/pose';
import { turnDelta } from '../../../packages/game-engine/src/render/city/motion';
import { finish } from './finish';
import { Forms, unit } from './forms';
import { head, beard, plume, neck } from './portrait';
import * as suit from './uniform';
import { regalia } from './regalia';

export { GENERALS, isRobe };
export function dressGeneral(m, c, put) {
  if (c.crest !== 'jade') return dressRoster(m, c, put);
  const anchors = new Map([[m.root, [544, 1364, 0]]]);
  function mount(joint, xyz, make, sign) {
    const [x, y, z] = anchors.get(joint.parent);
    joint.position.set((xyz[0] - x) / unit, (y - xyz[1]) / unit, (xyz[2] - z) / unit);
    anchors.set(joint, xyz);
    const forms = new Forms(xyz);
    make(forms, sign);
    put(joint, forms.finish());
  }
  mount(m.hips, [548, 946, 0], suit.skirt);
  mount(m.torso, [548, 888, 0], suit.tunic);
  mount(m.head, neck, head);
  mount(m.head, neck, suit.headCloth);
  mount(m.plume, [506, 189, 48], plume);
  mount(m.beard, [510, 569, 163], beard);
  mount(m.cape, [541, 596, -118], suit.cloak);
  mount(m.pole, [491, 777, 253], regalia);
  for (const [i, d] of [-1, 1].entries()) {
    const { thigh, shin, boot } = m.legs[i],
      { shoulder, elbow, wrist } = m.arms[i];
    mount(thigh, [545 + d * 141, 1019, 0], suit.leg, d);
    mount(shin, [545 + d * 192, 1218, 0], suit.shin, d);
    mount(boot, [545 + d * 203, 1282, 0], suit.boot, d);
    mount(shoulder, d < 0 ? [346, 673, 21] : [690, 674, 30], suit.pauldron, d);
    mount(elbow, d < 0 ? [283, 782, 65] : [750, 755, 100], suit.sleeve, d);
    // The palms stay on the rigid grip while the roomy cuffs hide the moving joint.
    m.pole.add(wrist);
    mount(wrist, d < 0 ? [321, 932, 253] : [638, 647, 253], suit.hand, d);
  }
  m.normal.setRGB(1, 1, 1);
  finish(m);
  m.material.shininess = 30;
  m.material.specular.setHex(0x332429);
}

export function pose(m, move, time, hit, age, heading, spin, hero, portrait = false) {
  if (m.costume.crest !== 'jade') return rosterPose(m, move, time, hit, age, heading, spin, hero, portrait);
  const { gait, stride, yaw } = move;
  const phase = Math.min(1, Math.max(0, age / 0.52)),
    swipe = Math.sin(Math.PI * phase) ** 2;
  const breath = Math.sin(time * 3.2),
    step = Math.sin(stride) * gait;
  const twist = spin ? 2 * Math.PI * phase * phase * (3 - 2 * phase) : turnDelta(yaw, heading) * swipe;
  m.root.position.set(move.x, 0, move.z);
  m.root.rotation.y = yaw + twist;
  m.hips.position.y = 418 / unit + 1.55 * step * step - 0.81 * swipe;
  m.hips.rotation.y = 0.115 * step;
  m.torso.position.y = 58 / unit + 0.38 * breath;
  m.torso.rotation.set(0.115 * gait + 0.07 * swipe - (hit ? 0.09 : 0), -0.18 * step + 0.27 * swipe, -0.034 * step);
  m.head.rotation.set((portrait ? 0 : -0.29) + 0.016 * breath - 0.05 * step, 0.042 * step, 0.018 * breath);
  m.beard.rotation.set(-0.018 * breath - 0.078 * swipe, 0.05 * step, 0.024 * step);
  m.plume.rotation.z = -0.047 * breath - 0.08 * step;
  m.cape.rotation.set(0.05 * breath + 0.42 * gait + 0.25 * swipe, 0.1 * step - 0.22 * swipe, 0.03 * breath);
  m.pole.rotation.set(-0.03 * swipe, 0.04 * step, 0.018 * breath + 0.041 * step - 0.115 * swipe);
  for (let i = 0; i < 2; i++) {
    const d = 2 * i - 1,
      leg = m.legs[i];
    const lift = gait * Math.max(0, d * Math.cos(stride));
    leg.thigh.rotation.x = 0.63 * d * step - 0.38 * lift;
    leg.shin.rotation.x = 0.85 * lift;
    leg.boot.rotation.x = -0.54 * d * step - 0.29 * lift;
    m.arms[i].elbow.rotation.z = 0.05 * swipe - 0.018 * step;
  }
  m.stamp(hit, hero);
}
