// Pre-bake eight phases of a forked discharge. The light filament lives inside
// a black channel with a crimson corona, readable against both grass and stone.
export function stormFrame(frame, aura = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = aura ? 512 : 256;
  const p = canvas.getContext('2d');
  const phase = (frame * Math.PI) / 4;
  const pulse = (i) => Math.sin(phase + 2.27 * i) * 0.68 + Math.cos(phase * 2 - i * 4.63) * 0.32;
  function halo(x, y, w, h, colour) {
    p.save();
    p.translate(x, y);
    p.scale(w, h);
    const gradient = p.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, colour);
    gradient.addColorStop(1, '#eb002000');
    p.fillStyle = gradient;
    p.fillRect(-1, -1, 2, 2);
    p.restore();
  }
  function bolt(pts, scale) {
    const path = new Path2D();
    path.moveTo(...pts[0]);
    for (const v of pts.slice(1)) path.lineTo(...v);
    p.lineJoin = 'miter';
    p.miterLimit = 3;
    p.lineCap = 'round';
    for (const [ink, w, blur] of [
      ['#ff002c', 24, 20],
      ['#130518', 19, 0],
      ['#630519', 10, 0],
      ['#ff1128', 7, 3],
      ['#fff4c6', 2.4, 0],
    ]) {
      p.strokeStyle = ink;
      p.lineWidth = w * scale;
      p.shadowBlur = blur * scale;
      p.shadowColor = '#ff001f';
      p.stroke(path);
    }
  }
  function spark(x, y, w, h) {
    p.save();
    p.translate(x, y);
    p.fillStyle = '#fff2af';
    p.beginPath();
    p.moveTo(-w, 0);
    for (const [dx, dy] of [
      [-0.12, -0.14],
      [0, -1],
      [0.12, -0.14],
      [1, 0],
      [0.12, 0.14],
      [0, 1],
      [-0.12, 0.14],
    ])
      p.lineTo(dx * w, dy * h);
    p.fill();
    p.restore();
  }
  if (!aura) {
    halo(312, 128, 209, 102, '#ff0020ce');
    for (const d of [-1, 1]) {
      const jitter = pulse(d) * 16;
      bolt(
        [
          [349, 128],
          [274, 128 + d * 48],
          [248, 128 + d * 33],
          [169, 128 + d * (74 + jitter)],
          [139, 128 + d * 59],
          [46, 128 + d * (82 - jitter)],
        ],
        0.42,
      );
      bolt(
        [
          [237, 131],
          [202, 129 + d * (37 - jitter)],
          [159, 126 + d * 28],
          [115, 129 + d * (47 + jitter)],
        ],
        0.28,
      );
      bolt(
        [
          [428, 128],
          [383, 128 + d * 34],
          [361, 128 + d * 26],
          [315, 128 + d * (70 + jitter)],
          [269, 128 + d * 82],
        ],
        0.49,
      );
      for (let i = 0; i < 10; i++) {
        const t = ((frame + i * 3.73) % 8) / 8;
        const x = 430 - 395 * t,
          y = 128 + d * (18 + Math.abs(pulse(i)) * 72);
        halo(x, y, 26, 7, '#ff143fd9');
        spark(x, y, 11 * (1 - t), 4 * (1 - t));
      }
    }
    bolt(
      [
        [21, 125 + pulse(1) * 23],
        [143, 116 + pulse(2) * 21],
        [123, 145 + pulse(4) * 22],
        [242, 108 + pulse(3) * 21],
        [216, 151 + pulse(5) * 20],
        [338, 93 + pulse(6) * 18],
        [316, 149 + pulse(7) * 13],
        [422, 128],
        [474, 128],
      ],
      1.15,
    );
    halo(430, 128, 69, 50, '#ff1900');
    spark(430, 128, 74, 32);
  } else {
    // Keep a clear window over the face, with the lower forks crossing at boot height.
    halo(256, 415, 235, 64, '#eb0013b3');
    for (const d of [-1, 1]) {
      const X = (x) => 256 + d * x;
      halo(X(138), 274, 84, 201, '#ff001f99');
      const side = (x, y, i) => [X(x + pulse(i * d) * 25), y + 14 * pulse(i + 3 * d)];
      bolt(
        [
          [241 + d * 15, 411],
          side(138, 415, 1),
          side(120, 375, 2),
          side(191, 332, 3),
          side(139, 311, 5),
          side(178, 225, 6),
          side(135, 249, 7),
          side(147, 147, 8),
          side(89, 63, 9),
        ],
        0.82,
      );
      bolt([side(178, 225, 6), side(201, 168, 10), side(175, 148, 11), side(194, 88, 12)], 0.37);
      bolt([side(139, 311, 5), side(110, 340, 13), side(90, 330, 14), [X(63), 385]], 0.34);
      bolt(
        [
          [256, 414],
          [X(43), 429 + 9 * pulse(7 * d)],
          [X(71), 410],
          [X(110), 421],
          [X(197), 399],
        ],
        0.47,
      );
      for (let i = 0; i < 12; i++) {
        const t = ((i * 3.61 + frame) % 8) / 8;
        const x = X(108 + 61 * Math.abs(pulse(i * d))),
          y = 408 - 367 * t;
        halo(x, y, 12, 25, '#ff031ade');
        spark(x, y, 4, 13);
      }
    }
  }
  return canvas;
}
