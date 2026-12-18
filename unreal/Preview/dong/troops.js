import { REBELS as base, dressRebel as dress } from '../../../packages/game-engine/src/render/city/rebels';
import { Sculpt } from '../../../packages/game-engine/src/render/city/sculpt';

export const REBELS = {
  ...base,
  'enemy-liang-guard': { ...base['enemy-yt-soldier'], liang: true, cloth: 0x743596, sleeve: 0x301e56, trim: 0xe9aa53 },
  'enemy-liang-raider': { ...base['enemy-yt-zealot'], liang: true, cloth: 0xad204e, sleeve: 0x3b1737, trim: 0xed4672 },
  'enemy-liang-sentinel': { ...base['enemy-yt-armored'], liang: true, cloth: 0x422775, sleeve: 0x211c34, trim: 0xffb337 },
};
export function dressRebel(m, c, knot, put) {
  if (!c.liang) return dress(m, c, knot, put);
  const heavy = c.rank === 'captain',
    fast = c.rank === 'runner',
    s = new Sculpt('crowd');
  // Preserve each rank's gait and proportions. Replace the scarves with armour on the same joints.
  dress(m, c, knot, (joint, mesh) => {
    if (joint !== knot && joint !== m.head) return put(joint, mesh);
    mesh.dispose();
    if (joint === knot) {
      s.lock(
        fast ? 0xfc2346 : heavy ? 0xff9634 : 0xb836bc,
        [
          [0, 10, 13, 4],
          [0, fast ? 23 : 19, 4, 7],
          [0, 13, -12, 6],
          [0, fast ? 9 : 1, fast ? -29 : -16, 0],
        ],
        0.77,
      );
    } else {
      s.oval(c.cloth, 0, 21, -2, 23, 17, 22, 0, 14);
      s.band(0x261a3b, 0, 21, -1, 23, 24, 7, 0.96);
      s.band(c.trim, 0, 18, -1, 24, 24, 2, 0.96);
      s.lock(c.trim, [
        [0, 16, 22, 1],
        [0, 24, 22, 5],
        [0, 34, 13, 3],
        [0, 37, -7, 2],
      ]);
      for (const d of [-1, 1]) {
        s.oval(c.cloth, d * 19, 10, -1, 5, 15, 15, -d * 0.19);
        s.oval(c.trim, d * 21, 12, 10, 3, 5, 5);
        if (heavy)
          s.lock(c.trim, [
            [d * 13, 21, 12, 4],
            [d * 26, 27, 10, 6],
            [d * 30, 44, 4, 0.1],
          ]);
      }
      if (fast) s.oval(c.sleeve, 0, 1, 13, 17, 9, 10);
    }
    put(joint, s.take());
  });
  if (heavy) {
    s.oval(c.trim, -4, 2, 10, 16, 21, 4, 0, 8);
    s.oval(c.sleeve, -4, 2, 12, 14, 18, 4, 0, 8);
    s.oval(c.trim, -4, 2, 16, 6, 7, 3, 0, 6);
    put(m.arms[0].wrist, s.take());
  }
}
