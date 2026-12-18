import * as T from 'three';
import { actor, setGoldenHair } from '../Preview/actors';
import { pose } from '../Preview/guan/general';
import { Motion } from '../../packages/game-engine/src/render/city/motion';
import { ambient } from '../Preview/guan/occlusion';
import { shade } from '../Preview/guan/finish';
import { recordRig, saveProp } from '../Preview/portable';
import { jadeDragon } from '../Preview/guan/dragon';
import { imugi } from '../Preview/zhang/imugi';
import { paintCross } from '../Preview/liu/wave';
import { paintGust } from '../Preview/zhuge/wind';
import { bluePhoenix } from '../Preview/cao/phoenix';
import { redTiger } from '../Preview/sun/tiger';
import { stormFrame } from '../Preview/lu/storm';
import { sculpt } from './faces';
import { dress } from './tailor';
import { inspect, inspectProp } from './studio';

const fx = {
  'guan-yu': () => ({ dragon: jadeDragon() }),
  'zhang-fei': () => ({ dragon: imugi() }),
  'liu-bei': () => ({ waveArt: paintCross(), waveName: 'phoenix_cross' }),
  'zhao-yun': () => ({}),
  'zhuge-liang': () => ({ waveArt: paintGust(), waveName: 'jade_gust' }),
  'cao-cao': () => ({ waveArt: bluePhoenix(), waveName: 'azure_phoenix' }),
  'sun-jian': () => ({ waveArt: redTiger(), waveName: 'red_tiger' }),
  'lu-bu': () => ({ waveArt: stormFrame(0), waveName: 'crimson_bolt' }),
};

// Twist at the waist, then counter-turn at the neck. Relax into the native
// keyed swings so both hands stay on the same weapon during the strike.
const poses = {
  'guan-yu': [0.08, -0.045, 0.035],
  'zhang-fei': [-0.1, 0.037, 0.072],
  'liu-bei': [-0.089, 0.052, 0.025],
  'zhao-yun': [0.085, -0.052, 0.05],
  'zhuge-liang': [-0.31, -0.073, 0.05],
  'cao-cao': [0.21, 0.074, 0.05],
  'sun-jian': [-0.27, -0.075, 0.086],
  'lu-bu': [0.19, 0.055, 0.105],
};
function gesture(arm, relax, upper, forearm, hand) {
  const q = (angle) => new T.Quaternion().setFromEuler(new T.Euler(...angle, 'YXZ'));
  const first = q(upper),
    second = q(forearm);
  arm.shoulder.quaternion.slerp(first, relax);
  arm.elbow.quaternion.slerp(first.invert().multiply(second), relax);
  arm.wrist.quaternion.slerp(second.invert().multiply(q(hand)), relax);
}
function stance(m, id, clip, phase) {
  const motion = new Motion();
  motion.stride = phase * Math.PI * 2;
  motion.gait = clip === 1 ? 1 : 0;
  const spin = clip === 2 && !['bow', 'fan'].includes(m.costume.style);
  pose(m, motion, motion.stride / 3.2, false, clip === 2 ? phase * 0.52 : 10, 0, spin, true);
  m.flush();
  const relaxed = clip === 1 ? 0.18 : clip === 2 ? Math.cos(Math.PI * phase) ** 2 : 1;
  const [turn, lean, stance] = poses[id];
  m.hips.position.y -= m.floorOffset;
  m.hips.rotation.y += turn * 0.3 * relaxed;
  m.torso.rotation.y += turn * 0.7 * relaxed;
  m.head.rotation.y -= turn * 0.55 * relaxed;
  m.head.rotation.z += lean * relaxed;
  for (const [n, leg] of m.legs.entries()) {
    const side = n ? 1 : -1;
    leg.thigh.rotation.z = side * stance * relaxed;
    leg.boot.rotation.z = -leg.thigh.rotation.z;
    leg.boot.rotation.y = side * 0.14 * relaxed;
  }
  const [right, left] = m.arms;
  if (id === 'zhuge-liang') {
    right.shoulder.rotation.z -= 0.23 * relaxed;
    right.wrist.rotateZ(0.23 * relaxed);
    gesture(left, relaxed, [0, 0.47, -0.88], [0.02, 1.36, -0.65], [0, 0.66, -0.8]);
  } else if (id === 'cao-cao') {
    right.shoulder.rotation.z -= 0.23 * relaxed;
    right.wrist.rotateZ(0.07 * relaxed);
    gesture(left, relaxed, [0, -0.36, -0.72], [0.2, -0.88, 0.28], [0.02, -0.96, 0.18]);
    left.palm.rotation.x += 2.58 * relaxed;
    left.fingers.rotation.z += 1.03 * relaxed;
    left.tips.rotation.z += 1.27 * relaxed;
    left.thumb.rotation.x -= 0.63 * relaxed;
  } else if (id === 'sun-jian') {
    right.shoulder.rotation.z -= 0.34 * relaxed;
    right.wrist.rotateZ(0.36 * relaxed);
    gesture(left, relaxed, [0, -0.21, -0.91], [0.02, -1.18, -1.03], [-0.92, -1.26, -1.15]);
    left.fingers.rotation.z += 0.29 * relaxed;
    left.tips.rotation.z += 0.33 * relaxed;
  } else if (id === 'lu-bu') {
    right.shoulder.rotation.z -= 0.24 * relaxed;
    right.wrist.rotateZ(0.61 * relaxed);
    gesture(left, relaxed, [0, -0.65, -0.82], [0.11, -1.81, -0.7], [-0.72, -0.54, -0.8]);
  }
  m.root.updateMatrixWorld(true);
}

export async function generate(id, revision = null) {
  const key = 'char-' + id;
  const { model: m } = actor(new T.Scene(), key, 1);
  sculpt(m, id);
  const animate = revision?.stance ?? stance;
  if (revision) revision.dress(m, id);
  else dress(m, id);
  if (m.costume.style !== 'saber' && id !== 'zhuge-liang') {
    pose(m, new Motion(), 0, false, 10, 0, false, true, true);
    m.flush();
  }
  shade(m, ambient(m), key);
  const rig = recordRig(m, fx[id]());
  for (let c = 0; c < 3; c++)
    for (let f = 0; f < 16; f++) {
      animate(m, id, c, f / 16);
      rig.sample(c, f / 16);
    }
  animate(m, id, 0, 0);
  m.head.rotation.x += 0.28;
  const save = window.writeAsset;
  const stats = [];
  if (revision) {
    const right = m.arms[0];
    const joint = right.sword ?? right.fan;
    const title = { 'zhuge-liang': 'jade-fan', 'sun-jian': 'tiger-dao', 'cao-cao': 'seven-star-sword', 'lu-bu': 'sky-halberd' }[id];
    await saveProp(m, joint, title);
    await inspectProp(m.parts[m.joints.indexOf(joint)], save);
  }
  await inspect(await window.readOriginal(), false, save, true, !!revision);
  window.writeAsset = async (name, data) => {
    const info = await inspect(data, name.includes('-gold.'), save, false, !!revision);
    stats.push(info);
    await save(name, data);
  };
  try {
    await rig.save(key);
    setGoldenHair(m, true);
    await rig.save(key + '-gold');
  } finally {
    window.writeAsset = save;
  }
  return stats;
}
