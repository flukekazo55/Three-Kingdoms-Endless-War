import type { BufferGeometry, Object3D } from 'three';
import type { Fabric } from './drapery';
import type { Costume, Model } from './model';
import { bronze, glint, gold, ink, ivory, silk, steel, Sculpt } from './sculpt';
import { face, headdress, plume, whiskers } from './visage';
import { regalia } from './regalia';
import { sunWheel } from './oracle';

type ArmPose = [spread: number, elbow: number, swing: number];

export interface General extends Costume {
  crest: 'jade' | 'tiger' | 'imperial' | 'sky' | 'lion' | 'archer' | 'scholar' | 'oracle';
  skin: number;
  iris: number;
  scarf: number;
  jewel: number;
  /** Resting angles for each arm, blended out as the character runs or attacks. */
  arms?: [ArmPose, ArmPose];
  /** Rest angle of the prop at the wrist or between the two hands. */
  stance: number;
}

export const GENERALS: Record<string, General> = {
  'char-guan-yu': {
    crest: 'jade',
    cloth: 0x187857,
    sleeve: 0x164243,
    trim: 0xf5be4c,
    hair: 0x172037,
    scarf: 0x1d9163,
    skin: 0xfda482,
    jewel: 0xf04d33,
    iris: 0x3a5940,
    style: 'crescent',
    beard: true,
    plume: 0xdb1423,
    scale: 1.14,
    stance: 0.965,
  },
  'char-zhang-fei': {
    crest: 'tiger',
    cloth: 0x246771,
    sleeve: 0x49272c,
    trim: 0xecb04a,
    hair: 0x532622,
    scarf: 0x9e2925,
    skin: 0xe0996a,
    jewel: 0xfb6a24,
    iris: 0x88421c,
    style: 'lance',
    beard: true,
    scale: 1.24,
    stance: 1.11,
  },
  'char-liu-bei': {
    crest: 'imperial',
    cloth: 0x028069,
    sleeve: 0x134244,
    trim: 0xf8bd46,
    hair: 0x802c34,
    scarf: 0x27a762,
    skin: 0xffc799,
    jewel: 0x1edf91,
    iris: 0x409352,
    style: 'twins',
    scale: 1.1,
    stance: 1.47,
    arms: [
      [0.45, -0.98, 0.12],
      [0.94, -0.99, -0.14],
    ],
  },
  'char-zhao-yun': {
    crest: 'sky',
    cloth: 0x215993,
    sleeve: 0x1f305e,
    trim: 0xbceaff,
    hair: 0x542932,
    scarf: 0x00a4a0,
    skin: 0xffd0ad,
    jewel: 0x21e3c9,
    iris: 0x159879,
    style: 'lance',
    plume: 0x00aeab,
    scale: 1.12,
    stance: -2.03,
    arms: [
      [0.46, -1.46, -1.21],
      [0.16, -1.81, 0.24],
    ],
  },
  'char-ma-chao': {
    crest: 'lion',
    cloth: 0xf6ebdc,
    sleeve: 0x472539,
    trim: 0xf2b94f,
    hair: 0xf2ece7,
    scarf: 0xb42c46,
    skin: 0xffc595,
    jewel: 0xd23054,
    iris: 0x9c590f,
    style: 'lance',
    scale: 1.14,
    stance: 1.26,
    arms: [
      [0.53, -0.75, 0.07],
      [0.47, -1.46, -0.42],
    ],
  },
  'char-huang-zhong': {
    crest: 'archer',
    cloth: 0xda701b,
    sleeve: 0x43263a,
    trim: 0xf9c34d,
    hair: 0xebe9ef,
    scarf: 0xa52534,
    skin: 0xf4a579,
    jewel: 0xf2502c,
    iris: 0x894736,
    style: 'bow',
    beard: true,
    plume: 0xae0920,
    scale: 1.12,
    stance: 1.37,
    arms: [
      [1.04, -1.33, -0.45],
      [0.16, -1.44, 0.05],
    ],
  },
  'char-zhuge-liang': {
    crest: 'scholar',
    cloth: 0xf5f4da,
    sleeve: 0x173951,
    trim: 0xf9c95a,
    hair: 0x193640,
    scarf: 0x1b9f86,
    skin: 0xffd1a7,
    jewel: 0x40dca7,
    iris: 0x07a7aa,
    style: 'fan',
    scale: 1.12,
    stance: 1.13,
    arms: [
      [0.38, -1.43, -0.22],
      [0.21, -0.66, 0.81],
    ],
  },
  'boss-zhang-jiao': {
    crest: 'oracle',
    cloth: 0xd27822,
    sleeve: 0x39203f,
    trim: 0xffc653,
    hair: 0x3a2437,
    scarf: 0x782646,
    skin: 0xe9a073,
    jewel: 0xf32450,
    iris: 0xd43228,
    style: 'staff',
    beard: true,
    scale: 1.72,
    stance: 1.07,
    arms: [
      [0.72, -1.1, 0.12],
      [0.98, -1.37, -0.42],
    ],
  },
};

const sides = [-1, 1];

export function isRobe(c: General): boolean {
  return c.crest === 'imperial' || c.crest === 'scholar' || c.crest === 'oracle';
}

function mantle(s: Sculpt, c: General): void {
  // Keep a continuous surface from the shoulders to the border, even during a turn.
  const fold = (u: number, t: number, offset: number): [number, number, number] => {
    const x = u * 2 - 1;
    const end = t * t;
    return [
      x * (13 + 23 * t) + end * 23,
      -36 * t + end * (1.2 * x + 2.4 * x * x + 1.2 * Math.cos(x * 3 * Math.PI)),
      -3 - t * 3 - end * 4 + Math.sin(4 * Math.PI * x) * (1.7 + t * 1.2) + 2 * x * x + offset,
    ];
  };
  s.surface(c.scarf, 40, 20, (u, v) => fold(u, v, 0), true);
  for (const sign of sides) {
    for (const edge of [0.04, 0.96]) s.surface(c.trim, 3, 20, (w, v) => fold(edge + w * 0.025 - 0.012, v, sign * 0.3));
    for (const v of [0.893, 0.97]) s.surface(c.trim, 40, 1, (u, w) => fold(u, v + w * 0.021, sign * 0.32));
    for (let k = 0; k < 4; k++) {
      const u = 0.64 + k * 0.084;
      s.lock(c.trim, [
        [...fold(u, 0.85, sign * 0.62), 0.1],
        [...fold(u + 0.02, 0.73, sign * 0.62), 0.51],
        [...fold(u + 0.05, 0.74, sign * 0.62), 0.58],
        [...fold(u + 0.048, 0.81, sign * 0.62), 0.36],
        [...fold(u + 0.033, 0.78, sign * 0.62), 0],
      ]);
    }
  }
}

function streamers(s: Sculpt, c: General): void {
  for (const side of sides) {
    s.lock(
      c.crest === 'jade' ? silk : c.scarf,
      [
        [side * 10, -1, 1, 2.5],
        [side * 17, -4, 2, 2.3],
        [side * 26, -7, 3, 2.1],
        [side * 42, -6, -2, 1.95],
        [side * 52, -12, -3, 0],
      ],
      0.31,
    );
  }
}

function coat(s: Sculpt, c: General): void {
  if (isRobe(c)) {
    const oracle = c.crest === 'oracle';
    const skirt = (u: number, t: number, d: number): [number, number, number] => {
      const a = (u - 0.5) * Math.PI * 2;
      const fold = Math.cos(a * 8);
      const r = 12.7 + (oracle ? 14 : 10) * t + t * 1.25 * fold + d;
      return [Math.sin(a) * r, 3 - (21.6 + 1.4 * fold - 3 * Math.cos(a)) * t, 0.74 * Math.cos(a) * r];
    };
    s.surface(c.cloth, 72, 10, (u, v) => skirt(u, v, 0), true);
    for (const v of [0.875, 0.97]) s.surface(v > 0.9 ? c.trim : c.scarf, 72, 1, (u, w) => skirt(u, v + w * 0.03, 0.27), true);
    for (const sign of sides) {
      const lapel = (u: number, t: number, d: number) => skirt(0.5 + sign * (0.006 + u * 0.082 + t * 0.054), t, d);
      s.surface(c.trim, 10, 10, (u, v) => lapel(u, v, 0.29), true);
      s.surface(oracle ? c.sleeve : c.scarf, 10, 10, (u, v) => lapel(0.095 + u * 0.8, v * 0.96, 0.56), true);
      for (const t of [0.36, 0.6, 0.83]) {
        const [x, y, z] = lapel(0.48, t, 0.71);
        s.oval(c.trim, x, y, z, 1.25, 1.86, 0.87, sign * 0.34);
      }
    }
    return;
  }
  const drop = c.crest === 'tiger' ? 9 : 11.3;
  s.band(c.sleeve, 0, -2, 0, 12.1, 15.8, 14, 0.73);
  s.band(c.trim, 0, -8.54, 0, 15.8, 15.92, 1.4, 0.74);
  for (let i = -2; i <= 2; i++) {
    const angle = i * 0.71;
    const flap = (u: number, v: number, depth: number): [number, number, number] => {
      const a = angle + (u - 0.5) * 0.66;
      const r = 13.9 + v * 6.48 + depth;
      return [Math.sin(a) * r, 3 - (drop + 3.2 - Math.abs(i) * 1.48) * v + Math.cos(u * Math.PI * 2) * 0.68 * v, Math.cos(a) * r * 0.77];
    };
    s.surface(c.trim, 8, 5, (u, v) => flap(u, v, 0), true);
    s.surface(c.cloth, 8, 5, (u, v) => flap(u * 0.84 + 0.08, v * 0.87, 0.2), true);
    if (c.crest === 'sky' || c.crest === 'archer') {
      for (let j = 0; j < 3; j++) {
        const [x, y, z] = flap(0.5, 0.24 + j * 0.21, 0.42);
        s.oval(c.crest === 'sky' ? steel : c.sleeve, x, y, z, 3.23, 1.79, 0.8, i * 0.18);
        s.oval(c.scarf, x, y + 0.34, z + 0.18, 2.63, 1.31, 0.79, i * 0.18);
      }
    } else {
      for (let j = 0; j < 3; j++)
        for (let k = -1; k <= 1; k++) {
          const [x, y, z] = flap(0.5 + k * 0.257, 0.27 + j * 0.21, 0.38);
          s.oval(j === 2 ? c.trim : c.sleeve, x, y, z, 1.66, 1.94, 1.04, i * 0.09, 8);
          s.oval(c.crest === 'jade' ? glint : c.cloth, x, y + 0.19, z + 0.09, 1.49, 1.72, 1.13, i * 0.09, 8);
        }
    }
  }
}

function cuirass(s: Sculpt, c: General): void {
  const robe = isRobe(c);
  s.band(c.sleeve, 0, 9, 0, 15.4, 11.1, 19, 0.78);
  s.oval(c.cloth, 0, 12, 0, 15.48, 9.36, 12, 0, 18);
  s.band(c.scarf, 0, 18.8, 0, 12.3, 15.3, 5.9, 0.89);
  if (c.crest === 'oracle') {
    for (let i = -7; i <= 7; i++) {
      const a = i * 0.22;
      s.oval(i === 0 ? gold : 0xba1635, Math.sin(a) * 18.5, 11.7 - 6.9 * Math.cos(a), Math.cos(a) * 15.5, 2.57, 2.57, 2.57);
    }
  }
  if (c.crest === 'imperial' || c.crest === 'scholar') {
    for (let i = -6; i <= 6; i++) {
      const a = i * 0.28;
      s.oval(i % 2 ? ivory : 0xf1dfc9, Math.sin(a) * 15.84, 17 - 3.4 * Math.cos(a), Math.cos(a) * 12.6, 3.5, 3.62, 3.12);
    }
  }
  for (const side of sides) {
    s.lock(c.trim, [
      [side * 11, 18, 4, 1.6],
      [side * 8, 15, 10, 1.5],
      [side * 3, 11, 12, 0.91],
      [-side * 6, 6, 10.6, 0.9],
    ]);
    s.lock(robe ? c.scarf : c.sleeve, [
      [side * 10, 18, 5, 1.8],
      [side * 6.7, 16, 10.56, 1.95],
      [side * 2, 13, 12.25, 1.78],
      [-side * 8, 7, 10.2, 1.81],
    ]);
    for (let i = 0; i < 4; i++) s.oval(c.trim, side * (2.6 + i * 2.47), 6.4, 11.1 - i * i * 0.29, 0.6, 0.64, 0.7, 0, 6);
    s.lock(c.scarf, [
      [side * 2, 16, 11, 1.8],
      [side * 12, 18, 6, 3.2],
      [side * 14, 19, -3, 3],
      [side * 8, 16, -11, 3],
    ]);
    s.jewel(side * 11.5, 15.92, 9.2, 2.23, c.jewel, c.trim);
  }
  s.band(ink, 0, 2, 0, 13.73, 13.56, 5.84, 0.86);
  s.band(c.trim, 0, 4.66, 0, 13.95, 13.86, 0.72, 0.87);
  s.band(c.trim, 0, -0.6, 0, 13.88, 13.96, 0.82, 0.87);
  s.jewel(0, 2, 12.26, 3.67, c.jewel, c.trim);
  for (const side of sides) {
    const tie = robe ? c.scarf : silk;
    s.lock(tie, [
      [side * 4, 2.3, 12, 0.95],
      [side * 7, 2, 11.7, 1.32],
      [side * 9, 0, 12.6, 1.1],
      [side * 9.6, -3, 14, 1.23],
      [side * 12, -5.29, 13.7, 0.79],
    ]);
    s.oval(c.trim, side * 12, -5.44, 13.76, 1.35, 1.4, 1.27);
    s.lock(tie, [
      [side * 12, -6.4, 13.8, 0.95],
      [side * 13.6, -8.66, 13.8, 2.05],
      [side * 15.27, -11.64, 14.75, 0.2],
    ]);
  }
}

function sleeve(s: Sculpt, c: General, side: number): void {
  // Longer under the elbow so the hand can emerge through the short side of the cuff.
  const cuff = (u: number, t: number): [number, number, number] => {
    const a = u * 2 * Math.PI;
    const back = (1 - Math.cos(a)) / 2;
    const depth = c.crest === 'scholar' ? 11 : 7;
    const radius = 5.7 + t * (3.7 + 0.63 * Math.cos(5 * a));
    return [Math.sin(a) * radius + side * t * 1.7, -5.5 - t * (5.6 + back * depth), Math.cos(a) * radius - t * (2 + back * 3)];
  };
  s.surface(c.cloth, 32, 8, (u, v) => cuff(u, v * 0.83));
  s.surface(c.scarf, 32, 2, (u, v) => cuff(u, 0.83 + v * 0.1));
  s.surface(c.trim, 32, 1, (u, v) => cuff(u, 0.93 + v * 0.07));
}

function pauldron(s: Sculpt, c: General, side: number): void {
  const trim = c.trim;
  if (isRobe(c)) {
    s.oval(c.cloth, side, 0, 0, 8.4, 7.7, 8.3);
    s.band(c.trim, 0, -4, 0, 8.23, 8.41, 1.44);
    if (c.crest === 'imperial') {
      for (let i = 0; i < 7; i++) {
        const a = i * 0.53;
        s.oval(i % 2 ? ivory : 0xf8e4cb, Math.sin(a) * side * 7, 2, Math.cos(a) * 7.34, 3.73, 4.44, 3.69);
      }
    } else if (c.crest === 'scholar') {
      for (let i = 0; i < 4; i++) {
        s.lock(
          i % 2 ? ivory : steel,
          [
            [0, 1, 6, 2.77],
            [side * 7, 2 + i * 0.48, 5 - i * 3, 3.38],
            [side * (13 - i), 7 + i * 2.15, 1 - i * 3, 0],
          ],
          0.68,
        );
      }
    } else {
      s.oval(c.sleeve, side * 2, 1, 0, 10.4, 9.51, 10);
      for (let i = 0; i < 3; i++)
        s.lock(trim, [
          [side * 2, 1, 8 - i * 4, 3],
          [side * 9, 3 + i * 2, 5 - i * 5, 3.67],
          [side * 16, 9 + i * 3, -2 - i * 4, 0],
        ]);
      s.jewel(side * 3, 1.7, 9, 3.7, c.jewel);
    }
    return;
  }
  if (c.crest === 'tiger' && side > 0) {
    s.oval(c.skin, 0, -3, 0, 7.75, 9, 7.6);
    s.band(c.sleeve, 0, -6, 0, 8, 7.54, 2.77);
    s.band(trim, 0, -7, 0, 7.84, 7.92, 1.16);
    s.jewel(0, -6, 7, 2.7, c.jewel);
    return;
  }
  s.band(c.sleeve, 0, -5, 0, 5.7, 5.32, 12, 0.94);
  s.oval(c.cloth, side * 1.5, 0, 0, 8.7, 6.5, 8.25);
  for (let i = 0; i < 2; i++) {
    s.band(i === 1 ? c.cloth : c.sleeve, side, -2 - i * 3.41, 0, 7.23 - i, 8.94 - i, 4.5, 1.03);
    s.band(trim, side, -4 - i * 3.41, 0, 9.1 - i, 9.31 - i, 0.88, 1.03);
  }
  if (c.crest === 'archer') {
    s.oval(c.scarf, side * 1.34, 2, 0, 9.2, 5.46, 9.5);
    for (let i = 0; i < 4; i++) s.oval(trim, side * (i * 3 - 3), 1, 8.65, 1.1, 1.14, 0.88);
    return;
  }
  if (c.crest === 'sky' || c.crest === 'lion') {
    for (let i = 0; i < 3; i++) {
      s.lock(c.crest === 'sky' ? steel : ivory, [
        [side * 2, 0, 0, 2],
        [side * 7, 1 - i * 2, 0, 2.3],
        [side * 10, 4 - i * 3, -4, 1.35],
        [side * (12 + i), 7 - i * 3, -7, 0],
      ]);
    }
  }
  for (let i = -1; i <= 1; i++) s.oval(trim, side * 2.66 + i * 2.89, -5.22, 7.7, 0.71, 0.71, 0.73, 0, 6);
  if (c.crest === 'sky') {
    s.jewel(side * 2, 1.1, 8.12, 3.7, c.jewel, steel);
    return;
  }
  // A raised guardian mask sits over each row of shoulder plates.
  s.oval(trim, side * 2.8, 1.7, 5, 6.29, 4.85, 4.23);
  for (const d of sides) {
    const x = side * 2.8 + d * 2.3;
    s.lock(trim, [
      [x, 3.4, 7.9, 1.67],
      [x + d * 2, 5.11, 6.8, 1.8],
      [x + d * 4.3, 6.9, 3.5, 0],
    ]);
    s.oval(bronze, x, 2.13, 8.6, 2.17, 0.99, 0.83, d * 0.35);
    s.oval(c.jewel, x, 2.1, 9.13, 0.92, 0.72, 0.58);
    s.oval(trim, x, -0.46, 8.72, 2.5, 1.62, 1.74);
    s.lock(ivory, [
      [x, -0.96, 8.96, 0.86],
      [x + d * 0.54, -2.38, 9.1, 0.48],
      [x + d * 0.3, -3.69, 8.79, 0],
    ]);
  }
  s.oval(glint, side * 2.8, 0.25, 10.08, 1.72, 1.08, 0.86);
}

export function dressGeneral(m: Model, c: General, put: (joint: Object3D, mesh: BufferGeometry, fabric?: Fabric) => void): void {
  const s = new Sculpt();
  const loose = new Sculpt('strands');
  const finish = (node: Object3D, part?: Fabric) => put(node, s.take(), part);
  m.head.position.y = 22.8;
  const broad = c.crest === 'tiger' || c.crest === 'oracle';
  m.head.scale.setScalar(c.crest === 'jade' ? 1.12 : broad ? 1.08 : 1.16);
  if (broad) m.hips.scale.set(1.12, 1, 1.05);
  if (m.halo) {
    sunWheel(s);
    finish(m.halo);
  }
  coat(s, c);
  finish(m.hips, 'coat');
  cuirass(s, c);
  finish(m.torso, 'ties');
  mantle(s, c);
  finish(m.cape, 'cape');
  streamers(loose, c);
  put(m.hem, loose.take(), 'ribbons');
  face(s, c, loose);
  headdress(s, c, loose);
  finish(m.head);
  put(m.head, loose.take(), 'hair');
  if (c.beard) {
    whiskers(loose, c);
    put(m.beard, loose.take(), 'beard');
  }
  if (c.plume) {
    plume(loose, c);
    put(m.plume, loose.take(), 'plume');
  }
  for (let i = 0; i < 2; i++) {
    const side = sides[i]!;
    const leg = m.legs[i]!;
    leg.thigh.position.x = side * 8.5;
    s.band(c.sleeve, 0, -5, 0, 6.2, 5.2, 13);
    finish(leg.thigh);
    s.band(ink, 0, -5.56, 0, 5.96, 3.9, 12.5);
    s.band(c.trim, 0, -9.3, 0, 4.9, 4.8, 1.37);
    s.band(c.trim, 0, -1, 0, 6.4, 6.24, 2);
    s.oval(c.cloth, 0, -4.22, 4.65, 3.4, 4, 1.5);
    s.oval(c.trim, 0, -4, 5.96, 1.7, 2.84, 0.44);
    finish(leg.shin);
    s.oval(0x35202a, 0, 0.53, 2.8, 5.6, 4.17, 8.17);
    s.oval(0x27162a, 0, -2.04, 3, 5.8, 1.83, 8.72);
    s.oval(c.trim, 0, -1.38, 3.78, 5.98, 1.12, 8.69);
    s.oval(bronze, 0, 0.17, 8.72, 4.62, 2.29, 3.08);
    finish(leg.boot);
    const arm = m.arms[i]!;
    pauldron(s, c, side);
    const robe = isRobe(c);
    if (robe) sleeve(s, c, side);
    finish(arm.shoulder, robe ? 'sleeve' : undefined);
    if (c.crest === 'oracle') {
      for (let j = 0; j < 9; j++)
        s.oval(j === 0 ? gold : 0xba1635, Math.sin(j * 0.698) * 6.83, -5, Math.cos(j * 0.698) * 6.83, 2.13, 2.13, 2.13);
    }
    s.band(c.sleeve, 0, -4.1, 0, 5.76, 4.45, 8.87);
    for (const y of [-1, -6.74]) s.band(c.trim, 0, y, 0, 5.98 + y * 0.13, 5.97 + y * 0.13, 1.44);
    s.oval(c.trim, 0, -3.82, 4.78, 2.66, 2.52, 0.94);
    s.oval(c.skin, 0, -10, 0, 4.5, 4.63, 4.87);
    for (let n = 0; n < 3; n++) s.oval(c.skin, side * (n * 1.94 - 2), -10.36, 3.25, 1.34, 2.89, 1.71, 0, 8);
    s.oval(c.skin, -side * 3.07, -9, 3.52, 2.07, 2.76, 1.88, side * 0.47);
    finish(arm.elbow);
    if (i === 0 || c.style === 'twins') {
      regalia(s, c);
      const prop = s.take();
      // Zhao Yun carries his spear point down, with the balance point above his hand.
      if (c.crest === 'sky') prop.translate(0, -11, 0);
      put(m.pole ?? arm.wrist, prop);
    }
  }
}
