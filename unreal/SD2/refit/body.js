import * as T from 'three';
import { Motion } from '../../../packages/game-engine/src/render/city/motion';
import { pose } from '../../Preview/guan/general';
import { unit } from '../../Preview/guan/forms';
import { makeGrip, wrapGrip } from './grip';
import { tailor } from './costume';

// Head width and height, flared hem width, distance from waist to floor,
// shoulder spread, boot width, and splay. Avoid widening the head by
// scaling only the skull: sideburns and the crown have their own pivots.
const patterns = {
  'zhuge-liang': [1.16, 1.11, 1.09, 0.96, 1.04, 1.13, 0.027],
  'cao-cao': [1.145, 1.105, 1.055, 0.958, 1.08, 1.135, 0.029],
  'sun-jian': [1.205, 1.14, 1.05, 0.935, 1.1, 1.15, 0.055],
  'lu-bu': [1.148, 1.105, 1.055, 0.975, 1.13, 1.145, 0.071],
};

export function dress(m, id) {
  tailor(m, id);
  const [width, height, hem, legLength, shoulders, boots] = patterns[id];
  const fitted = (joint, x, y, z) => m.parts[m.joints.indexOf(joint)].scale(x, y, z);
  m.head.scale.setScalar(height);
  for (const [i, joint] of m.joints.entries()) {
    if (joint === m.head || joint.parent === m.head) {
      m.parts[i].scale(width / height, 1, 1.035);
      if (joint.parent === m.head) joint.position.x *= width / height;
    }
  }
  m.floorOffset = ((m.portraitRig.floor - 841) * (1 - legLength)) / unit;
  fitted(m.hips, hem, legLength, 1.055);
  fitted(m.cape, hem, legLength, 1.055);
  fitted(m.torso, shoulders, 1.028, 1.095);
  if (m.mantle) fitted(m.mantle, id === 'cao-cao' ? 0.975 : 1.04, 1, 1.03);
  for (const leg of m.legs) {
    for (const part of [leg.thigh, leg.shin, leg.boot]) {
      part.position.y *= legLength;
      fitted(part, part === leg.boot ? boots : 1.02, legLength, 1.04);
    }
  }
  for (const arm of m.arms) {
    arm.shoulder.position.x *= shoulders;
    arm.elbow.position.x *= 1.045;
    arm.wrist.position.x *= 1.065;
    fitted(arm.shoulder, 1.055, 1.065, 1.08);
    fitted(arm.elbow, 1.083, 1.055, 1.08);
  }
  makeGrip(m, id);
  wrapGrip(m.arms[0]);
  // Separate the prop from the face and sleeve for the contact shadow bake.
  (m.arms[0].sword ?? m.arms[0].fan).position.z = 480 / unit;
}

// Aim each segment in chest space. Interpolate the swing using quaternions
// so the blade has no roll discontinuity when passing the target.
const swordPoses = {
  'zhuge-liang': [
    [0.88, 0.56, 0.09, 1.25, 0.04, 0.1, 0.6],
    [0.51, 0.31, -0.28, 1.13, -0.14, 0.13, 0.88],
    [0.69, 1.27, 0.08, 1.87, 0.82, -0.31, -0.09],
    [0.98, 1.14, 0.36, 1.75, 0.65, -0.22, -0.81],
  ],
  'cao-cao': [
    [0.81, 0.39, 0.19, 1.12, 0.26, 0.02, 0.53],
    [0.42, 0.08, -0.33, 0.71, -0.32, -0.28, 0.89],
    [0.58, 1.13, 0.11, 1.88, 1.22, -0.25, 0.03],
    [1.02, 1.12, 0.41, 1.77, 1.54, -0.19, -0.71],
  ],
  'sun-jian': [
    [1, 0.49, 0.43, 1.02, 0.53, -0.24, 0.49],
    [0.54, 0.28, -0.38, 0.87, -0.16, -0.13, 0.89],
    [0.58, 1.1, 0.17, 1.84, 1.39, -0.48, -0.06],
    [0.95, 1.17, 0.6, 1.69, 1.65, -0.39, -0.82],
  ],
  'lu-bu': [
    [0.55, 0.36, 0.4, 1.02, 0.025, -0.12, 0.079],
    [0.92, 0.19, -0.26, 0.39, 0.77, -0.24, 0.55],
    [0.57, 0.86, 0.02, 1.19, 1.43, -0.32, -0.14],
    [0.79, 0.88, 0.14, 1.28, 1.24, -0.26, -0.03],
  ],
};
const rest = {
  'zhuge-liang': [-0.22, -0.043, [0, 0.51, -0.89], [0, 1.6, -0.47], [0, 0.66, -0.88]],
  'cao-cao': [0.055, 0.02, [0, -0.38, -0.83], [0.2, -1.15, 0.21], [0.14, -1.21, 0.08]],
  'sun-jian': [-0.11, -0.046, [0, -0.29, -1.03], [0, -1.02, -1.08], [-0.57, -1.48, -1.27]],
  'lu-bu': [-0.09, 0.029, [0, -0.33, -0.85], [0, -1.86, -0.58], [-0.73, -1.15, -0.94]],
};
const q = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ'));
function aim(arm, upper, lower, hand) {
  arm.shoulder.quaternion.copy(upper);
  arm.elbow.quaternion.copy(upper).invert().multiply(lower);
  arm.wrist.quaternion.copy(lower).invert().multiply(hand);
}
function swing(arm, id, frame, step, breath) {
  const keys = swordPoses[id];
  const times = [0, 4.1, 8.4, 11.1, 16];
  const i = times.findIndex((t) => t > frame) - 1;
  function key(k) {
    const [roll, yaw, tilt, reach, x, y, z] = keys[k % 4];
    return [
      q(-0.04 * step, yaw, roll + 0.025 * breath),
      q(0.024 * breath, reach, tilt + 0.09 * step),
      q(x + 0.07 * step, y, z + 0.024 * breath),
    ];
  }
  const start = key(i),
    end = key(i + 1);
  const t = T.MathUtils.smoothstep(frame, times[i], times[i + 1]);
  aim(arm, ...start.map((a, j) => a.slerp(end[j], t)));
  // Roll the hand and weapon together. Keep the bevel leading during
  // the stroke and the crescent visible as the shaft levels out.
  const roll = T.MathUtils.smoothstep(frame, 4, 8) - T.MathUtils.smoothstep(frame, 11, 16);
  const bank = { 'sun-jian': -1.07, 'cao-cao': -0.94, 'lu-bu': -1.08, 'zhuge-liang': -0.23 };
  arm.wrist.rotateY(roll * bank[id]);
  wrapGrip(arm);
  if (id === 'lu-bu') {
    const reach = T.MathUtils.smoothstep(frame, 3, 8) - T.MathUtils.smoothstep(frame, 11, 15);
    arm.sword.position.y = (112 * reach) / unit;
  }
}
export function stance(m, id, clip, phase) {
  const move = new Motion();
  move.stride = phase * 2 * Math.PI;
  move.gait = clip === 1 ? 1 : 0;
  pose(m, move, move.stride / 3.2, false, clip === 2 ? phase * 0.52 : 10, 0, clip === 2 && id !== 'zhuge-liang', true);
  m.flush();
  const step = move.gait * Math.sin(move.stride),
    breath = Math.sin(move.stride);
  const relaxed = clip === 1 ? 0.4 : clip === 2 ? Math.cos(phase * Math.PI) ** 2 : 1;
  const [turn, tilt, upper, forearm, wrist] = rest[id];
  m.hips.position.y -= m.floorOffset;
  m.hips.rotation.y += turn * 0.33 * relaxed;
  m.torso.rotation.y += turn * 0.67 * relaxed;
  m.head.rotation.y -= turn * 0.64 * relaxed;
  m.head.rotation.z += tilt * relaxed;
  for (const [i, leg] of m.legs.entries()) {
    const side = i ? 1 : -1;
    leg.thigh.rotation.z = side * patterns[id][6] * relaxed;
    leg.boot.rotation.z = -leg.thigh.rotation.z;
    leg.boot.rotation.y = side * 0.12 * relaxed;
  }
  const [right, left] = m.arms;
  swing(right, id, clip === 2 ? phase * 16 : 0, step, breath);
  aim(
    left,
    q(upper[0] + 0.19 * step, upper[1] + 0.16 * (1 - relaxed), upper[2] + 0.035 * breath),
    q(forearm[0], forearm[1] + 0.28 * step, forearm[2] + 0.08 * step),
    q(...wrist),
  );
  if (id === 'cao-cao') {
    left.palm.rotation.x = 2.95;
    left.fingers.rotation.z = -0.36;
    left.tips.rotation.z = -0.4;
    left.thumb.rotation.x = 0.1;
  } else if (id === 'sun-jian') {
    left.fingers.rotation.z = -0.93;
    left.tips.rotation.z = -0.76;
  }
  m.root.updateMatrixWorld(true);
}
