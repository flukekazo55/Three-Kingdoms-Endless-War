import { MathUtils, Quaternion } from 'three';
import { unit } from '../guan/forms';
import { dressSaber } from '../saber';
import * as head from './portrait';
import * as suit from './robe';

function club(s) {
  const gold = 0xf4ac3a,
    iron = 0x997589,
    silver = 0xf4d6d4,
    plum = 0x651039,
    pink = 0xb83c70;
  s.loft(plum, [
    [-662, 0, 1, 0, 1],
    [-588, 0, 95, 0, 92],
    [-497, 0, 97, 0, 93],
    [-192, 0, 49, 0, 50],
    [-156, 0, 32, 0, 30],
    [-140, 0, 27, 0, 27],
    [118, 0, 28, 0, 28],
    [129, 0, 3, 0, 3],
  ]);
  for (const y of [-165, 99, -402, -214]) {
    const r = y > 0 ? 38 : y === -402 ? 95 : 60;
    s.loft(y === 99 ? gold : iron, [
      [y - 16, 0, r - 5, 0, r - 4],
      [y, 0, r, 0, r],
      [y + 16, 0, r - 6, 0, r - 6],
    ]);
  }
  s.edge(0xbe8e91, (t) => [28 * Math.sin(t * 21), 90 - 230 * t, 28 * Math.cos(t * 21)], 6, 48);
  s.ring(iron, 0, 165, 0, 45, 48, 12);
  s.oval(gold, 0, 218, 0, 19, 26, 19);
  s.stroke(
    0x961163,
    [
      [0, 219, 0, 6],
      [0, 252, 0, 26],
      [0, 302, 0, 47],
    ],
    0.9,
    24,
    5,
    10,
  );
  for (let i = 0; i < 8; i++) {
    const t = (i * Math.PI) / 4;
    for (const [y, r] of [
      [-312, 76],
      [-190, 53],
      [-465, 96],
    ]) {
      const at = (k, w) => [k * Math.sin(t), y, k * Math.cos(t), w];
      if (y === -190 || i % 2 === 0) s.oval(silver, r * Math.sin(t), y, r * Math.cos(t), 14, 14, 14);
      else s.stroke(iron, [at(r - 12, 24), at(r + 6, 24), at(r + 52, 0.2)]);
    }
  }
  s.oval(0x82204e, 0, -549, 0, 113, 113, 99, 0, 32);
  s.oval(pink, 0, -583, 0, 109, 85, 98, 0, 32);
  s.oval(0x370d26, 0, -509, 92, 74, 39, 14);
  for (const d of [-1, 1]) {
    s.stroke(
      0xde657a,
      [
        [d * 56, -609, 3, 29],
        [d * 95, -665, 4, 33],
        [d * 89, -716, 10, 17],
        [d * 62, -756, 20, 0.5],
      ],
      1,
      18,
      5,
      6,
    );
    s.oval(plum, d * 49, -566, 83, 39, 26, 21);
    s.oval(0xff94a1, d * 46, -561, 102, 19, 10, 8);
    s.oval(0x260923, d * 44, -562, 108, 5, 8, 4);
    s.stroke(pink, [
      [d * 7, -551, 114, 5],
      [d * 35, -579, 108, 18],
      [d * 98, -596, 66, 12],
      [d * 119, -611, 31, 0.3],
    ]);
    s.stroke(0xffebd3, [
      [d * 57, -529, 99, 15],
      [d * 69, -499, 116, 14],
      [d * 65, -463, 119, 0.5],
    ]);
    s.stroke(iron, [
      [d * 64, -274, 22, 0.6],
      [d * 18, -318, 72, 13],
      [d * 56, -377, 62, 18],
      [d * 38, -387, 83, 14],
      [d * 29, -360, 95, 3],
    ]);
  }
  for (let i = -2; i <= 2; i++) s.oval(silver, i * 16, -524, 107, 9, 9, 8);
  s.oval(pink, 0, -543, 109, 31, 18, 20);
}
export function dressDong(m, mount) {
  dressSaber(m, mount, head, suit, club, 0x501c55);
}
const inverse = new Quaternion();
export function poseDong(m, move, time, hit, age, heading, radial, portrait) {
  const { gait, stride } = move,
    step = Math.sin(stride) * gait,
    breath = Math.sin(time * 3.2);
  const f = (age * 16) / 0.52,
    ease = MathUtils.smoothstep;
  const lift = ease(f, 0, 8) - ease(f, 9, 12),
    pound = ease(f, 9, 12) - ease(f, 12.7, 16);
  const leap = radial ? lift : 0,
    twist = (radial ? -0.68 : -0.35) * lift + 0.26 * pound;
  m.root.position.set(move.x, 0, move.z);
  m.root.rotation.y = f < 16 ? heading : move.yaw;
  m.hips.position.y = (m.portraitRig.floor - 841 + 136 * leap - 44 * pound + 13 * step * step) / unit;
  m.hips.rotation.set(0.04 * gait, 0.1 * step + 0.35 * twist, 0.025 * step);
  m.torso.position.y = 73 / unit + 0.46 * breath;
  m.torso.rotation.set(0.08 * gait - 0.19 * lift + 0.36 * pound - (hit ? 0.06 : 0), twist - 0.11 * step, 0.06 * lift - 0.09 * pound);
  m.head.rotation.set((portrait ? 0 : -0.28) + 0.016 * breath - 0.14 * pound, -twist, 0.017 * step);
  m.beard.rotation.x = 0.028 * breath - 0.17 * pound;
  m.cape.rotation.set(-0.05 - 0.08 * gait - 0.14 * leap, 0.06 * step, 0.07 * step + 0.17 * lift);
  for (let i = 0; i < 2; i++) {
    const d = 2 * i - 1,
      leg = m.legs[i],
      a = m.arms[i],
      knee = gait * Math.max(0, d * Math.cos(stride)) + 0.58 * leap;
    leg.thigh.rotation.x = 0.43 * d * step - 0.35 * knee;
    leg.shin.rotation.x = 0.63 * knee;
    leg.boot.rotation.x = -0.36 * d * step - 0.22 * knee;
    if (i === 0) {
      // Drive the head of the club down at sample 12, matching the hit in War.cpp.
      a.shoulder.rotation.set(0.02 * step, 0.19 + 0.1 * lift + 0.63 * pound, 0.94 - 1.76 * lift - 0.46 * pound + 0.05 * step, 'YXZ');
      a.elbow.rotation.set(0, 0.65 + 0.28 * lift + 0.67 * pound, 0.26 - 1.29 * lift - 0.37 * pound, 'YXZ');
      a.wrist.rotation.set(0.32 - 0.98 * lift + 1.68 * pound + 0.07 * step, -0.2 + 0.31 * pound, 0.19 + 0.4 * lift - 0.25 * pound, 'YXZ');
      a.wrist.quaternion.premultiply(inverse.copy(a.elbow.quaternion).invert());
      a.palm.rotation.set(1.57, 1.57, 0.43, 'ZYX');
      a.fingers.rotation.z = 1.49;
      a.tips.rotation.z = 1.52;
      a.thumb.rotation.set(0.27, -0.16, 1.03);
      a.sword.position.set(-23 / unit, -12 / unit, 33 / unit);
    } else {
      a.shoulder.rotation.set(0.2 * step, -0.51 + 0.69 * pound, -0.95 + 0.64 * lift + 0.45 * pound);
      a.elbow.rotation.set(0.02, -1.15 - 1.12 * pound, -0.25 + 0.09 * lift, 'YXZ');
      a.wrist.rotation.set(-0.12, -0.38, 0.17);
      a.palm.rotation.x = 0.4;
      a.fingers.rotation.z = -1.46;
      a.tips.rotation.z = -1.58;
      a.thumb.rotation.set(0.65, -0.34, -0.4);
    }
    a.elbow.quaternion.premultiply(inverse.copy(a.shoulder.quaternion).invert());
  }
  m.stamp(hit, false);
}
