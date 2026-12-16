// The same feather silhouette is used for the flying arc, the ultimate and the portable clip.
// Paint in flight space (+x forward) so the canvas clients can rotate it to the shot's velocity.
export function bluePhoenix(phase = 0) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 416;
  const p = canvas.getContext('2d');
  p.translate(208, 208);
  p.lineJoin = p.lineCap = 'round';
  const fill = (color, path, stroke, width = 1.8) => {
    const shape = new Path2D(path);
    p.fillStyle = color;
    p.fill(shape);
    if (stroke) {
      p.lineWidth = width;
      p.strokeStyle = stroke;
      p.stroke(shape);
    }
  };
  const wash = (x, y, w, h, ...colors) => {
    const g = p.createLinearGradient(x, y, x + w, y + h);
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
    return g;
  };
  function halo(x, y, r, color) {
    const g = p.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, '#004bff00');
    p.fillStyle = g;
    p.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const pulse = Math.sin(phase);
  halo(28, 0, 179, '#056dffeb');
  halo(88, 0, 108, '#37f4ffdf');
  const tail = wash(-193, 0, 229, 0, '#2f47ff00', '#1749fea0', '#00ceff', '#e7ffff');
  for (const d of [-1, 1]) {
    p.save();
    p.scale(1, d);
    p.rotate(0.09 * pulse * d);
    p.shadowBlur = 14;
    p.shadowColor = '#1473ff';
    fill(tail, 'M34 6 C-29 17 -96 98 -190 47 Q-132 120 -54 68 L-93 97 Q-21 71 34 6');
    fill(tail, 'M16 -11 Q-23 36 -200 23 Q-117 57 -85 38 L-112 55 Q-10 46 16 -11');
    fill('#a8ffff', 'M5 18 Q-70 79 -151 68 Q-68 87 5 18');
    fill('#ffffff', 'M-7 4 Q-90 34 -161 30 Q-72 46 -7 4');
    p.restore();
  }
  fill(tail, 'M11 -27 Q-78 1 -204 -6 Q-56 28 11 27');
  for (const d of [-1, 1]) {
    p.save();
    p.scale(1, d);
    p.transform(1, 0, 0.12 * pulse, 0.78 + 0.22 * Math.cos(phase), 0, 0);
    const wing = wash(75, 13, -140, 155, '#f4ffff', '#28dcff', '#0766f9', '#26269b', '#06acff');
    p.shadowBlur = 18;
    p.shadowColor = '#009aff';
    fill(wing, 'M68 0 C120 106 7 166 -106 185 L-98 161 L-146 147 L-107 130 L-157 108 Q-55 83 6 0Z', '#54dbff', 4);
    p.shadowBlur = 0;
    for (let i = 6; i >= 0; --i) {
      const y = 46 + 18 * i,
        x = 59 - 4 * i;
      const end = -142 + 1.9 * i * i,
        tip = 76 + 18 * i;
      fill(wing, `M${x} ${y - 43} Q${end + 76} ${tip + 8} ${end} ${tip - 9} Q${end + 54} ${tip + 36} ${x} ${y - 4}`, '#56deff', 3);
      fill('#8cecff', `M${x} ${y - 35} Q${end + 76} ${tip + 11} ${end + 16} ${tip - 4} Q${end + 74} ${tip + 19} ${x} ${y - 35}`);
    }
    fill(wing, 'M66 -4 Q141 120 -65 181 Q32 131 28 106 L-57 137 Q-6 91 -1 71 L-75 92 Q-21 46 -4 14Z', '#bbffff', 4);
    fill('#15a5ff', 'M71 2 C109 96 35 113 9 132 L17 99 L-49 119 Q17 57 7 47 L-46 62 L9 13Z');
    fill('#e4ffff', 'M74 8 C110 91 51 108 26 125 Q72 76 59 54 Q43 81 -13 100 Q30 64 33 43 L-30 65 Q24 19 45 9Z');
    fill('#ffd560', 'M71 21 Q91 73 43 102 Q72 74 60 50 L19 72 L56 23Z');
    p.restore();
  }
  const body = wash(0, -32, 0, 66, '#f3fcff', '#4aecff', '#0685ff', '#1742ca', '#27dfff');
  fill(
    body,
    'M143 0 C105 -27 71 -17 45 -25 L63 -39 Q-7 -39 -39 -16 L-14 -15 L-65 0 L-14 15 L-39 16 Q-7 39 63 39 L45 25 Q86 24 143 0',
    '#8ffaff',
    3,
  );
  fill('#d4ffff', 'M109 -4 Q47 -20 -20 0 Q39 17 109 3 L70 0Z');
  for (const d of [-1, 1]) {
    p.save();
    p.scale(1, d);
    fill('#0064ed', 'M160 0 Q136 30 114 18 L94 31 L101 13 L64 18 L97 0Z');
    fill('#fff1ab', 'M160 0 L131 20 L143 3Z');
    fill('#fff3a3', 'M144 11 Q100 14 66 58 Q115 27 141 23Z');
    fill('#fff', 'M153 7 L122 8 Q142 23 153 7');
    p.restore();
  }
  // Crown, curved neck and bright eye stay legible at the smallest battle scale.
  fill('#0d3bb0', 'M82 4 Q126 49 161 11 Q170 -27 131 -27 L80 -57 L105 -24 L77 -27 L109 -6Z', '#98fbff', 3);
  fill('#24bfff', 'M66 2 Q93 30 134 23 Q113 12 149 13 L162 -7 Q147 -25 117 -23 L78 -47 L113 -9Z');
  fill('#e1ffff', 'M72 12 Q125 59 155 14 Q127 26 118 14 Q128 12 135 3 Q106 16 72 12');
  fill('#fff5b0', 'M164 -9 Q137 -41 63 -67 Q99 -32 130 -26 L98 -29 Q113 -15 164 -9');
  fill('#ffb628', 'M152 -9 Q192 -7 190 20 Q186 11 168 13 L151 9Z');
  fill('#ffffda', 'M154 -10 Q183 -8 189 11 Q178 1 152 3Z');
  fill('#0c1d57', 'M155 -3 Q141 16 116 -12Z');
  fill('#fff', 'M149 -2 Q137 11 126 -8Z');
  fill('#fff', 'M116 0 L86 -8 L49 0 L86 8Z');
  return canvas;
}
