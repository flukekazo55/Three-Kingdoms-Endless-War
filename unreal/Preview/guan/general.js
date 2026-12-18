import { MathUtils, Quaternion, Vector3 } from 'three';
import { GENERALS as baseGenerals, isRobe, dressGeneral as dressRoster } from '../../../packages/game-engine/src/render/city/general';
import { pose as rosterPose } from '../../../packages/game-engine/src/render/city/pose';
import { turnDelta } from '../../../packages/game-engine/src/render/city/motion';
import { finish } from './finish';
import { Forms, unit } from './forms';
import { head, beard, plume, neck } from './portrait';
import * as suit from './uniform';
import { regalia } from './regalia';
import * as zhang from '../zhang/general';
import { dressLiu, poseLiu } from '../liu/general';
import { dressJiao, poseJiao } from '../jiao/general';
import { dressZhuge, poseZhuge } from '../zhuge/general';
import { dressZhao, poseZhao } from '../zhao/general';

import { dressCao } from '../cao/general';
import { dressDong, poseDong } from '../dong/general';
import { dressLu } from '../lu/general';
import { dressSun } from '../sun/general';
import { poseSaber } from '../saber';

export { isRobe };
export const GENERALS = {
  ...baseGenerals,
  'boss-dong-zhuo': { crest: 'tyrant', style: 'saber', scale: 1.32 },
  'char-lu-bu': { crest: 'storm', style: 'saber', scale: 1.1 },
  'char-sun-jian': { crest: 'wu', style: 'saber', scale: 1.1 },
  'char-cao-cao': { crest: 'wei', style: 'saber', scale: 1.1 },
};
// Orthographic framing for the custom rigs, measured in the 1086 x 1448 drawing.
const frames = {
  tyrant: { floor: 1414, zoom: 0.88, shadow: 1.25, blink: true },
  storm: { floor: 1414, zoom: 0.916, shadow: 1.04, blink: true },
  wu: { floor: 1414, zoom: 0.916, shadow: 1.04, blink: true },
  wei: { floor: 1414, zoom: 0.916, shadow: 1.04, blink: true },
  jade: { floor: 1364, zoom: 0.98, shadow: 1, blink: false },
  tiger: { floor: 1427, zoom: 0.923, shadow: 1, blink: true },
  sky: { floor: 1395, zoom: 0.946, shadow: 1.52, blink: true },
  oracle: { floor: 1427, zoom: 0.918, shadow: 1.1, blink: true },
  scholar: { floor: 1395, zoom: 0.936, shadow: 1.06, blink: true },
  imperial: { floor: 1429, zoom: 0.923, shadow: 1.28, blink: true },
};
export function dressGeneral(m, c, put) {
  const frame = frames[c.crest];
  if (!frame) return dressRoster(m, c, put);
  m.portraitRig = frame;
  m.hairParts = [];
  const anchors = new Map([[m.root, [544, frame.floor, 0]]]);
  function mount(joint, xyz, make, sign) {
    const [x, y, z] = anchors.get(joint.parent);
    joint.position.set((xyz[0] - x) / unit, (y - xyz[1]) / unit, (xyz[2] - z) / unit);
    anchors.set(joint, xyz);
    const forms = new Forms(xyz);
    make(forms, sign);
    const geometry = forms.finish();
    if (forms.hairRanges.length) m.hairParts.push({ geometry, ranges: forms.hairRanges });
    put(joint, geometry);
    return geometry;
  }
  if (c.crest === 'tyrant') return dressDong(m, mount);
  if (c.crest === 'storm') return dressLu(m, mount);
  if (c.crest === 'wu') return dressSun(m, mount);
  if (c.crest === 'wei') return dressCao(m, mount);
  if (c.crest === 'oracle') return dressJiao(m, mount);
  if (c.crest === 'scholar') return dressZhuge(m, mount);
  if (c.crest === 'imperial') return dressLiu(m, mount);
  if (c.crest === 'sky') return dressZhao(m, mount);
  const tiger = c.crest === 'tiger';
  if (tiger) zhang.dressZhang(m, mount);
  else {
    mount(m.hips, [548, 946, 0], suit.skirt);
    mount(m.torso, [548, 888, 0], suit.tunic);
    mount(m.head, neck, head);
    mount(m.head, neck, suit.headCloth);
    mount(m.plume, [506, 189, 48], plume);
    mount(m.beard, [510, 569, 163], beard);
    mount(m.cape, [541, 596, -118], suit.cloak);
  }
  mount(m.pole, [491, 777, 253], tiger ? zhang.serpentSpear : regalia);
  for (const [i, d] of [-1, 1].entries()) {
    if (!tiger) {
      const { thigh, shin, boot } = m.legs[i];
      mount(thigh, [545 + d * 141, 1019, 0], suit.leg, d);
      mount(shin, [545 + d * 192, 1218, 0], suit.shin, d);
      mount(boot, [545 + d * 203, 1282, 0], suit.boot, d);
    }
    const { shoulder, elbow, wrist } = m.arms[i];
    mount(shoulder, d < 0 ? [346, 673, 21] : [690, 674, 30], tiger ? zhang.upper : suit.pauldron, d);
    mount(elbow, d < 0 ? [283, 782, 65] : [750, 755, 100], tiger ? zhang.cuff : suit.sleeve, d);
    // The palms stay on the rigid grip while the roomy cuffs hide the moving joint.
    m.pole.add(wrist);
    mount(wrist, d < 0 ? [321, 932, 253] : [638, 647, 253], tiger ? zhang.hand : suit.hand, d);
  }
  m.poleRest = m.pole.position.clone();
  // The sleeve ends inside each cuff. Keep that point on the grip as it moves.
  m.cuffs = m.arms.map(({ shoulder, elbow, wrist }, i) => {
    const socket = new Vector3(...(i ? [59, -60, -35] : [-44, 71, -45])).divideScalar(unit).add(wrist.position);
    const forearm = socket.clone().add(m.pole.position).sub(shoulder.position).sub(elbow.position);
    return { socket, forearm, axis: forearm.clone().normalize(), rest: elbow.position.clone() };
  });
  m.normal.setRGB(1, 1, 1);
  finish(m);
  m.material.shininess = 30;
  m.material.specular.setHex(0x332429);
}

const ease = MathUtils.smoothstep;
const target = new Vector3(),
  axis = new Vector3(),
  rotation = new Quaternion();

function followGrip(arm, cuff, pole, weight) {
  const { shoulder, elbow } = arm;
  elbow.position.copy(cuff.rest);
  if (!weight) return;
  target.copy(cuff.socket).applyQuaternion(pole.quaternion).add(pole.position).sub(shoulder.position);
  target.applyQuaternion(rotation.copy(shoulder.quaternion).invert()).sub(cuff.rest);
  rotation.setFromUnitVectors(cuff.axis, axis.copy(target).normalize());
  elbow.quaternion.slerp(rotation, weight);
  // Share any remaining displacement between the two overlapping sleeve seams.
  target.sub(axis.copy(cuff.forearm).applyQuaternion(elbow.quaternion));
  elbow.position.addScaledVector(target, 0.53 * weight);
}

export function pose(m, move, time, hit, age, heading, spin, hero, portrait = false) {
  if (m.costume.crest === 'tyrant') return poseDong(m, move, time, hit, age, heading, spin, portrait);
  if (m.portraitRig && m.costume.style === 'saber') return poseSaber(m, move, time, hit, age, heading, hero, portrait);
  if (m.costume.crest === 'oracle') return poseJiao(m, move, time, hit, age, heading, spin, portrait);
  if (m.costume.crest === 'scholar') return poseZhuge(m, move, time, hit, age, heading, hero, portrait);
  if (m.costume.crest === 'imperial') return poseLiu(m, move, time, hit, age, heading, spin, hero, portrait);
  if (m.costume.crest === 'sky') return poseZhao(m, move, time, hit, age, heading, spin, hero, portrait);
  if (m.costume.crest !== 'jade' && m.costume.crest !== 'tiger') return rosterPose(m, move, time, hit, age, heading, spin, hero, portrait);
  const { gait, stride, yaw } = move;
  const phase = Math.min(1, Math.max(0, age / 0.52)),
    swipe = Math.sin(Math.PI * phase) ** 2;
  const breath = Math.sin(time * 3.2),
    step = Math.sin(stride) * gait;
  // Match the sixteen native samples. Let the cape lag behind the turn and
  // bring the grip back along a lower arc after the main swing.
  const frame = phase * 16;
  const wind = ease(frame, 0, 4) - ease(frame, 4, 7.5);
  const cut = ease(frame, 4, 9) - ease(frame, 10, 16);
  const trail = ease(frame, 6, 10) - ease(frame, 10, 16);
  const recover = ease(frame, 10, 13) - ease(frame, 13, 16);
  const turn = 0.24 * wind - 0.81 * cut;
  m.root.position.set(move.x, 0, move.z);
  m.root.rotation.y = yaw + turnDelta(yaw, heading) * swipe + turn;
  const tiger = m.costume.crest === 'tiger';
  m.hips.position.y = (m.portraitRig.floor - 946) / unit + 1.55 * step * step - 0.8 * cut;
  m.hips.rotation.y = 0.115 * step + 0.19 * wind - 0.41 * cut;
  m.torso.position.y = 58 / unit + 0.38 * breath;
  m.torso.rotation.set(
    0.115 * gait - 0.075 * wind + 0.17 * cut - (hit ? 0.09 : 0),
    -0.18 * step + 0.37 * wind - 0.71 * cut,
    -0.034 * step + 0.08 * wind - 0.09 * cut,
    'YXZ',
  );
  m.head.rotation.set(
    (portrait ? 0 : -0.29) + 0.016 * breath - 0.05 * step + 0.085 * cut,
    0.042 * step - 0.48 * wind + 0.97 * cut,
    0.018 * breath,
  );
  m.beard.rotation.set(-0.018 * breath - 0.16 * cut, 0.05 * step + 0.21 * trail, 0.024 * step - 0.1 * trail);
  m.plume.rotation.z = -0.047 * breath - 0.08 * step + 0.18 * trail;
  if (tiger) m.cape.rotation.set(-0.018 * breath - 0.25 * gait - 0.24 * trail, 0.06 * step + 0.18 * trail, 0.024 * breath);
  else
    m.cape.rotation.set(0.05 * breath + 0.42 * gait + 0.37 * trail, 0.1 * step - 0.14 * wind + 0.43 * trail, 0.03 * breath - 0.12 * trail);
  m.pole.position
    .set(24 * (wind + cut), 5 * wind + 18 * cut - 32 * recover, 24 * wind + 54 * cut)
    .divideScalar(unit)
    .add(m.poleRest);
  m.pole.rotation.set(
    0.12 * wind + 0.08 * cut,
    0.04 * step + 0.05 * wind - 0.57 * cut,
    0.018 * breath + 0.041 * step + 0.17 * wind - 1.23 * cut - 0.34 * recover,
    'YXZ',
  );
  for (let i = 0; i < 2; i++) {
    const d = 2 * i - 1,
      leg = m.legs[i];
    const lift = gait * Math.max(0, d * Math.cos(stride));
    const bend = (0.18 + d * 0.065) * cut;
    leg.thigh.rotation.x = 0.63 * d * step - 0.38 * lift - bend;
    leg.shin.rotation.x = 0.85 * lift + 2 * bend;
    leg.boot.rotation.x = -0.54 * d * step - 0.29 * lift - bend;
    const arm = m.arms[i];
    arm.shoulder.rotation.set(0.025 * breath + 0.044 * step, -d * 0.16 * cut, 0.045 * step + 0.12 * wind - 0.29 * cut);
    arm.elbow.rotation.set(-0.034 * breath, -0.048 * d * step, -0.018 * step);
    followGrip(arm, m.cuffs[i], m.pole, Math.min(1, wind + cut + swipe));
  }
  m.stamp(hit, hero);
}
