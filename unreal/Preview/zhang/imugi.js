import { Forms, unit } from '../guan/forms';

const obsidian = 0x171321,
  slate = 0x362738,
  crimson = 0xab0616,
  scarlet = 0xff2616,
  ember = 0xff9727;
const metres = unit * 0.002;
function finish(s) {
  return s.finish().scale(metres, metres, metres);
}

// The snout points along local +Z. Keep the hood wide enough to read behind
// the eyes in front view and carry the red chevrons around both sides.
function hood() {
  const s = new Forms([0, 0, 0]);
  s.oval(obsidian, 0, 0, -94, 173, 138, 60, 0, 30);
  s.oval(crimson, 0, 8, -70, 153, 130, 63, 0, 30);
  s.oval(obsidian, 0, -30, 0, 124, 93, 129, 0, 32);
  s.oval(slate, 0, -57, 40, 98, 72, 96, 0, 26);
  s.oval(0x730d22, 0, 36, 115, 82, 73, 57);
  s.oval(0x280e23, 0, 39, 133, 72, 55, 49);
  s.oval(obsidian, 0, 94, 100, 79, 31, 93, 0, 24);
  s.oval(crimson, 0, 84, 141, 70, 21, 64);
  s.oval(obsidian, 0, -9, 121, 90, 47, 81, 0, 28);
  s.oval(slate, 0, -13, 174, 64, 33, 36, 0, 24);
  s.stroke(
    scarlet,
    [
      [0, 69, 166, 14],
      [0, 62, 206, 11],
      [0, 66, 229, 7],
    ],
    0.45,
  );
  for (const d of [-1, 1]) {
    const p = (x, y, z, r) => [d * x, y, z, r];
    const stripe = (c, pts) => s.stroke(c, pts, 0.85, 14, 4);
    stripe(obsidian, [p(61, -124, -99, 24), p(152, -88, -87, 50), p(166, -16, -78, 42), p(118, 81, -73, 35), p(59, 154, -78, 0.1)]);
    stripe(scarlet, [p(54, -107, -59, 6), p(143, -94, -37, 19), p(173, -53, -43, 12), p(196, -14, -60, 0.1)]);
    for (let i = 0; i < 3; i++) {
      const x = 183 - i * 20,
        y = -21 + i * 51;
      stripe(i === 1 ? scarlet : crimson, [p(94, y + 27, -6, 16), p(x - 19, y, -31, 16), p(x + 8, y + 4, -52, 0.1)]);
      stripe(scarlet, [p(86, y + 18, -134, 7), p(x - 28, y - 4, -132, 15), p(x + 10, y + 4, -87, 0.1)]);
    }
    // Recessed amber eyes, slit pupils and a bright red brow ridge.
    s.oval(0x090817, d * 80, -42, 94, 43, 34, 26, -d * 0.57, 22);
    s.oval(ember, d * 81, -42, 104, 35, 24, 23, -d * 0.57, 22);
    s.oval(0xffef68, d * 78, -38, 115, 25, 18, 17, -d * 0.57);
    s.oval(obsidian, d * 76, -40, 127, 7, 19, 8);
    s.oval(0xffffff, d * 81, -49, 134, 5, 6, 3);
    stripe(crimson, [p(13, -42, 130, 11), p(65, -79, 103, 23), p(102, -98, 55, 20), p(121, -109, -43, 0.1)]);
    stripe(scarlet, [p(22, -45, 136, 6), p(74, -76, 121, 12), p(121, -99, 45, 0.1)]);
    stripe(scarlet, [p(54, 15, 170, 9), p(88, 6, 115, 13), p(123, -22, 48, 12), p(131, -52, -18, 0.1)]);
    s.oval(obsidian, d * 26, -16, 205, 5, 12, 5, -d * 0.5);
    stripe(0xffefc9, [p(54, 15, 172, 14), p(59, 44, 187, 10), p(57, 69, 171, 0.1)]);
    stripe(crimson, [p(0, 19, 198, 6), p(43, 11, 191, 9), p(76, 1, 159, 0.1)]);
    stripe(scarlet, [p(0, 66, 227, 7), p(15, 77, 236, 5), p(40, 103, 238, 0.1)]);
  }
  s.oval(crimson, 0, -96, 101, 24, 44, 16, 0, 6);
  s.oval(scarlet, 0, -98, 115, 13, 33, 8, 0, 6);
  return finish(s);
}

function scale() {
  const s = new Forms([0, 0, 0]);
  s.oval(obsidian, 0, 0, 0, 86, 84, 116, 0, 20);
  s.oval(crimson, 0, 55, 0, 64, 34, 96);
  for (const d of [-1, 1]) {
    s.stroke(scarlet, [
      [0, -78, -32, 9],
      [d * 56, -63, -5, 12],
      [d * 82, 1, 32, 15],
      [d * 61, 49, 44, 6],
      [d * 22, 77, 31, 0.1],
    ]);
    s.stroke(crimson, [
      [0, -74, 49, 6],
      [d * 49, -51, 59, 10],
      [d * 65, -9, 76, 0.1],
    ]);
  }
  return finish(s);
}

export function imugi() {
  return [hood(), ...Array(11).fill(scale())];
}
