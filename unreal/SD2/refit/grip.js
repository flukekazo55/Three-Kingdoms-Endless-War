import { Forms, unit } from '../../Preview/guan/forms';
import { weapon } from './arms';

const skin = 0xffbc91;
function replace(m, joint, draw) {
  const i = m.joints.indexOf(joint);
  const s = new Forms([0, 0, 0]);
  draw(s);
  const g = s.finish();
  m.batches[i].geometry = m.parts[i] = g;
}

// A relaxed open hand in the source T-pose is a poor fit for a cylindrical
// weapon. Keep the finger, tip and thumb bones, but curl their meshes around
// the actual 19–21 unit radius. The knuckles follow a shallow arc.
export function makeGrip(m, id) {
  const arm = m.arms[0],
    prop = arm.sword ?? arm.fan;
  const k = m.joints.indexOf(prop);
  m.batches[k].geometry = m.parts[k] = weapon(id);
  prop.scale.setScalar(1);
  if (id === 'lu-bu') m.parts[k].scale(0.94, 0.94, 0.94);
  const free = m.arms[1];
  // A soft knuckle silhouette even when the off hand is seen end-on.
  for (const joint of [free.fingers, free.tips]) {
    const g = m.parts[m.joints.indexOf(joint)];
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i) * unit;
      const arc = 1 - (z / 38) ** 2;
      p.setXYZ(i, p.getX(i) * (1 + 0.115 * arc), p.getY(i) * 1.16 - 0.17 * arc, p.getZ(i) * 1.08);
    }
    g.computeVertexNormals();
  }
  arm.palm.position.set(-26 / unit, 0, 43 / unit);
  arm.palm.add(prop);
  arm.fingers.position.set(-28 / unit, 0, -18 / unit);
  arm.tips.position.set(13 / unit, 0, 49 / unit);
  arm.thumb.position.set(32 / unit, 28 / unit, -17 / unit);
  replace(m, arm.wrist, (s) => {
    s.oval(skin, 0, 0, 0, 34, 36, 34, 0, 24);
    s.oval(skin, -17, 2, 10, 35, 39, 29, -0.18, 24);
  });
  replace(m, arm.palm, (s) => {
    s.oval(skin, -3, 0, -37, 48, 52, 22, 0, 26);
    s.oval(skin, -33, 0, -18, 22, 50, 26, -0.09, 24);
    s.oval(skin, 30, -15, -26, 21, 34, 24, 0.26, 24);
  });
  replace(m, arm.fingers, (s) => {
    for (let i = 0; i < 4; i++) {
      const y = -37 + i * 25,
        r = [16.5, 17.5, 16, 14][i],
        x = Math.pow(i - 1, 2) * 2;
      s.stroke(
        skin,
        [
          [x - 5, y + 4, 0, r],
          [x - 12, y + 3, 18, r + 1],
          [x - 5, y - 2, 38, r],
          [x + 15, y, 49, r - 0.5],
        ],
        1,
        18,
        5,
      );
    }
  });
  replace(m, arm.tips, (s) => {
    for (let i = 0; i < 4; i++) {
      const y = -37 + i * 25,
        r = [16, 16.5, 15, 13][i],
        x = Math.pow(i - 1, 2) * 2;
      s.stroke(
        skin,
        [
          [x - 6, y, -2, r - 0.5],
          [10, y + 1, 5, r],
          [28 - i * 1.7, y + 4, 3, r],
          [39 - i * 2.1, y + 5, -4, r - 3],
          [43 - i * 2, y, -9, 1],
        ],
        1,
        18,
        4,
      );
    }
  });
  replace(m, arm.thumb, (s) => {
    s.stroke(
      0xffc396,
      [
        [0, 2, 0, 20],
        [10, -5, 24, 20],
        [5, -10, 46, 19],
        [-9, -4, 57, 17],
        [-20, 2, 58, 2],
      ],
      0.98,
      20,
      6,
    );
  });
}

export function wrapGrip(arm) {
  const prop = arm.sword ?? arm.fan;
  arm.palm.quaternion.identity();
  arm.thumb.quaternion.identity();
  arm.fingers.quaternion.identity();
  arm.tips.quaternion.identity();
  prop.position.set(0, 0, 0);
  prop.quaternion.identity();
}
