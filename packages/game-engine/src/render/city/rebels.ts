import type { BufferGeometry, Object3D } from 'three';
import type { Costume, Model } from './model';
import { Sculpt, bronze, glint, gold, ink, ivory, silk, steel } from './sculpt';

export interface Rebel extends Costume {
  rank: 'footpad' | 'runner' | 'captain';
  skin: number;
}

const saffron = 0xffbf12;
const ochre = 0xc76510;
const sash = 0xffd631;
const hide = 0x542c26;
const sides = [-1, 1];
export const REBELS: Record<string, Rebel> = {
  'enemy-yt-soldier': {
    rank: 'footpad',
    cloth: 0x99502e,
    sleeve: 0x552332,
    hair: 0x291b21,
    skin: 0xe89664,
    trim: saffron,
    style: 'saber',
    scale: 0.74,
  },
  'enemy-yt-zealot': {
    rank: 'runner',
    cloth: 0x9e2625,
    sleeve: 0x36263c,
    hair: 0x452425,
    skin: 0xffb982,
    trim: saffron,
    style: 'twins',
    scale: 0.65,
  },
  'enemy-yt-armored': {
    rank: 'captain',
    cloth: 0x435871,
    sleeve: 0x272239,
    hair: 0x271c21,
    skin: 0xc67b52,
    trim: saffron,
    style: 'crescent',
    scale: 0.89,
  },
};

function turban(s: Sculpt, c: Rebel): void {
  const heavy = c.rank === 'captain';
  const runner = c.rank === 'runner';
  s.oval(c.hair, 0, 15, -3, 21.1, 19, 19.6, 0, 14);

  for (const side of sides) {
    s.oval(c.skin, side * 19.2, 9, 2, 3.32, 4.8, 3.18);
    s.oval(c.hair, side * 17, 13, 9, 2.4, 9, 3.35, -side * 0.13);
  }
  if (runner) {
    s.oval(c.sleeve, 0, 2.5, 12, 17.33, 9, 10, -0.09, 12);
    s.lock(silk, [
      [-15, 5, 15, 1.55],
      [-3, 2, 21.52, 1.54],
      [12, 3, 17.36, 1.28],
    ]);
  } else {
    if (heavy) {
      s.oval(c.hair, 0, -5, 8, 16.6, 7.34, 10.95, 0, 10);
    } else {
      s.oval(c.hair, 0, -4, 15.16, 4.6, 3.71, 3.52);
    }
  }
  // All ranks keep the yellow wrap visible from the high battle camera.
  s.oval(c.trim, 0, 24, -1, 22.63, 13.74, 21.54, 0, 16);
  s.oval(ochre, 0, 22, -0.45, 23.03, 6.34, 22.15, 0.095, 16);
  s.oval(sash, 0, 23.56, -0.41, 23.38, 6.28, 22.4, -0.12, 16);
  s.oval(c.trim, 0, 27.7, -1.3, 21.92, 5.8, 21.65, 0.14, 14);
  s.oval(ochre, 0, 21, -20, 6.32, 6.52, 4.94);
  if (heavy) {
    s.band(bronze, 0, 30, -1, 15, 18.6, 4.7, 0.99);
    s.band(gold, 0, 31, -1, 14, 15, 1.42);
    s.jewel(0, 23, 22.15, 4.22, 0xb92025, gold);
  } else {
    s.oval(c.hair, 0, 35, -6, runner ? 6 : 8, runner ? 6 : 8, 7.6, 0, 10);
    s.band(hide, 0, 35, -5, 7.35, 8.63, 2.6);
    if (runner)
      s.lock(c.hair, [
        [0, 37, -6, 5.2],
        [0, 41, -12, 6.22],
        [0, 36, -23, 5.41],
        [0, 21, -30, 0],
      ]);
    else s.oval(c.sleeve, 0, 22.13, 21.9, 2.36, 3.24, 1.06, 0.6);
  }
}

function equipment(s: Sculpt, c: Rebel): void {
  const short = c.rank === 'runner';
  const heavy = c.rank === 'captain';
  s.band(hide, 0, heavy ? 4 : 0, 0, 1.72, 1.83, heavy ? 57 : 16);
  if (heavy) {
    s.oval(bronze, 0, 30, 0, 6.41, 6.5, 4);
    for (const side of sides) {
      s.lock(
        steel,
        [
          [0, 31, 0, 3.9],
          [side * 6, 32, 0, 5.1],
          [side * 10, 34, 0, 7],
          [side * 14, 39, 0, 0],
        ],
        0.53,
      );
      s.lock(
        ivory,
        [
          [side * 14, 39, 0, 0.22],
          [side * 13, 30, 0, 2.4],
          [side * 8, 23, 0, 0],
        ],
        0.48,
      );
    }
    s.jewel(0, 30, 3, 2.77, 0xc9341d);
  } else {
    s.oval(gold, 0, 6, 0, 6.86, 1.82, 3.46);
    s.lock(
      steel,
      [
        [0, 7, 0, 3],
        [1, short ? 14 : 21, 0, 4.27],
        [-2, short ? 22 : 34, 0, 0],
      ],
      0.42,
    );
    s.lock(
      ivory,
      [
        [2.52, 7, 0, 0.72],
        [4.68, short ? 14 : 21, 0, 0.87],
        [-2, short ? 22 : 34, 0, 0],
      ],
      0.28,
    );
  }
}

/** Shared low-detail joints for the crowd. Only the tied ends of the head wrap trail behind. */
export function dressRebel(m: Model, c: Rebel, knot: Object3D, put: (joint: Object3D, mesh: BufferGeometry) => void): void {
  const s = new Sculpt('crowd');
  const finish = (joint: Object3D) => put(joint, s.take());
  const heavy = c.rank === 'captain',
    runner = c.rank === 'runner';
  if (heavy) m.hips.scale.set(1.14, 1, 1.09);
  if (runner) m.hips.scale.set(0.9, 1, 0.95);
  m.head.position.y = 21;
  s.band(c.sleeve, 0, -1, 0, 13.6, 16.9, 14, 0.82);
  s.band(c.trim, 0, -7, 0, 16.9, 17, 1.41, 0.82);
  if (heavy)
    for (const x of [-1, 0, 1]) {
      s.oval(bronze, x * 9, -3, 12 - x * x * 3, 5.34, 7.3, 2);
      s.oval(c.cloth, x * 9, -3, 13 - x * x * 3, 4.28, 6.14, 2.17);
    }
  finish(m.hips);
  s.band(c.cloth, 0, 8, 0, 17, 12, 19, 0.81);
  for (const side of sides) s.oval(heavy ? steel : c.sleeve, side * 5, 9, 11, 2.73, 12.17, 2.31, -side * 0.75);
  if (heavy) for (const y of [6, 10, 14]) s.oval(c.cloth, 0, y, 12, 12.62, 2.64, 2.56);
  s.band(hide, 0, 1, 0, 14.63, 14.33, 4.54, 0.91);
  s.band(runner ? silk : c.trim, 0, 16.75, 0, 16.2, 16.37, 4.8, 0.87);
  s.jewel(0, 1, 13, 2.98, bronze, glint);
  finish(m.torso);
  turban(s, c);
  finish(m.head);
  for (const x of sides)
    s.lock(
      x > 0 ? sash : c.trim,
      [
        [0, 0, 0, 2.7],
        [x * 6, -2, -8, 3.52],
        [x * 12, runner ? -9 : -6, -16, 2.8],
        [x * 19, -7, runner ? -29 : -22, 0],
      ],
      0.41,
    );
  finish(knot);
  for (let i = 0; i < 2; i++) {
    const leg = m.legs[i]!,
      arm = m.arms[i]!;
    s.band(c.sleeve, 0, -5, 0, 6.4, 5, 12);
    finish(leg.thigh);
    s.band(hide, 0, -5, 0, 5.61, 4.45, 13);
    s.band(c.trim, 0, -4, 0, 5.9, 6, 1.8);
    finish(leg.shin);
    s.oval(ink, 0, 0, 2, 6.44, 4.35, 9.45, 0, 8);
    finish(leg.boot);
    s.band(c.skin, 0, -5, 0, 6, 5, 13);
    s.oval(c.cloth, 0, 0, 0, heavy ? 10 : 7.3, 7, 8.5);
    s.band(heavy ? gold : c.trim, 0, -3, 0, heavy ? 10 : 7.5, heavy ? 10 : 7.5, 1.72);
    finish(arm.shoulder);
    s.band(hide, 0, -4, 0, 5.74, 5, 9);
    s.band(heavy ? steel : c.trim, 0, -6, 0, 5.92, 5.78, 1.72);
    s.oval(c.skin, 0, -10, 0, 4.75, 4.73, 4.75, 0, 8);
    finish(arm.elbow);
    if (i === 1 || runner) {
      equipment(s, c);
      finish(arm.wrist);
    }
  }
}
