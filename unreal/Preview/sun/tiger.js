// Bake a bounding cycle in flight space. Each pair of paws lands half a stride apart.
export function redTiger(phase = 0) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 384;
  const p = canvas.getContext('2d');
  p.translate(192, 192);
  p.lineJoin = p.lineCap = 'round';
  const ember = '#ffcf54',
    cream = '#fff7c5',
    ink = '#550922';
  function fill(color, path, rim, width = 3) {
    const shape = new Path2D(path);
    p.fillStyle = color;
    p.fill(shape);
    if (rim) {
      p.strokeStyle = rim;
      p.lineWidth = width;
      p.stroke(shape);
    }
  }
  function fire(top, bottom) {
    const g = p.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, '#ff9e19');
    g.addColorStop(0.25, '#ff3611');
    g.addColorStop(0.62, '#ea001e');
    g.addColorStop(1, '#980528');
    return g;
  }
  const reach = Math.cos(phase),
    bounce = Math.sin(phase);
  const glow = p.createRadialGradient(0, 0, 3, 0, 0, 190);
  glow.addColorStop(0, '#ff5217ef');
  glow.addColorStop(0.54, '#ff240ab0');
  glow.addColorStop(1, '#ff001000');
  p.fillStyle = glow;
  p.fillRect(-192, -192, 384, 384);
  p.shadowColor = '#ff1608';
  p.shadowBlur = 11;
  p.save();
  p.rotate(0.09 * bounce);
  fill('#ff2016ce', 'M81 -46 Q-22 -80 -146 -63 L-90 -42 L-184 -36 L-100 -5 L-175 9 Q-95 18 -102 37 L-152 50 Q-36 47 72 24Z');
  fill(ember, 'M11 -24 Q-28 -57 -158 -44 Q-63 -32 -65 -16 L-127 -9 L-23 13Z');
  fill('#ff7009', 'M42 19 Q-45 38 -157 33 Q-24 14 -139 10 L-13 -7Z');
  p.restore();
  p.translate(0, -7 * reach);
  // A separate curling tail follows the hindquarters by a quarter beat.
  p.save();
  p.translate(-69, 1);
  p.rotate(0.2 * bounce);
  fill(
    fire(-99, 10),
    'M12 16 Q-56 23 -63 -38 C-65 -65 -101 -50 -108 -81 Q-84 -62 -63 -78 Q-77 -80 -77 -99 C-49 -76 -30 -91 -40 -42 Q-37 -6 9 -6Z',
    ember,
  );
  fill(ink, 'M-58 -29 L-42 -39 L-42 -25Z M-52 -13 L-33 -23 L-37 -10Z M-38 0 L-24 -14 L-26 3Z');
  p.restore();
  function legs(side) {
    const stride = Math.cos(phase + 0.58 * side);
    p.save();
    p.translate(-60, 10);
    p.rotate(0.45 * (1 - stride) + 0.22 * side);
    fill(fire(-22, 71), 'M12 -20 Q34 22 -13 43 L-58 46 Q-63 64 -83 57 L-98 52 L-85 37 L-69 35 L-32 16 Q-35 -31 12 -20Z', ember);
    fill(ink, 'M-24 -5 L-2 14 L-27 6Z M-30 19 L-14 26 L-42 26Z M-56 30 L-49 43 L-63 35Z');
    p.restore();
    p.save();
    p.translate(44, 11);
    p.rotate(0.39 * (1 - stride) + side * 0.18);
    fill(fire(-24, 67), 'M-16 -22 Q-43 32 10 58 Q38 68 80 45 Q114 54 126 31 Q119 7 86 14 L72 22 L34 22 L18 -21Z', ember, 4);
    fill(ink, 'M18 -13 L0 19 L25 7Z M34 23 L25 44 L52 23Z M61 22 L54 36 L74 22Z');
    fill(cream, 'M86 15 Q114 9 125 30 L111 25 L116 36 L102 31 L103 42 L85 36 L77 30Z');
    fill(ink, 'M96 24 L99 38 L93 38Z M107 20 L112 32 L105 30Z');
    p.restore();
  }
  legs(-1);
  p.save();
  p.scale(1, 1.04 - 0.1 * reach);
  fill(fire(-52, 43), 'M-96 3 Q-96 -45 -59 -46 Q-3 -58 61 -41 L84 15 L58 45 Q12 19 -29 31 Q-83 46 -96 3Z', ember, 4);
  fill('#ffcb58', 'M-76 26 Q-18 15 18 8 L40 25 L17 23 L30 34 Q-2 21 -76 26');
  fill(
    ink,
    'M-85 -28 L-61 -40 L-38 -8 L-70 -24 L-54 -1Z M-49 -46 L-22 -50 L-6 -9 L-22 -21 L-24 12Z M-11 -50 L19 -48 L14 -12Z M33 -47 L44 -42 L24 -14Z',
  );
  p.restore();
  legs(1);
  p.translate(86, -27 + 4 * bounce);
  p.rotate(0.045 * bounce);
  p.shadowBlur = 5;
  fill(
    fire(-58, 60),
    'M-12 -49 Q24 -62 50 -40 Q72 -29 71 1 L87 14 L71 28 L67 47 L44 62 L4 48 L-29 58 L-17 39 L-61 31 L-37 16 L-75 -3 L-46 -6 L-68 -35 L-32 -28 L-52 -58Z',
    ember,
    4,
  );
  fill(ink, 'M-34 -30 C-59 -75 -18 -84 1 -44 L-7 -22Z', ember);
  fill('#ffab69', 'M-30 -36 Q-38 -64 -11 -42 L-13 -30Z');
  fill(ink, 'M10 -49 L36 -50 L25 -25Z M48 -44 L60 -36 L45 -29Z M-38 -10 L-1 -9 L-21 2Z M-21 8 L4 4 L-3 15Z');
  fill(cream, 'M-29 20 L-2 23 L-12 7 L24 20 L64 9 L80 22 Q56 26 61 50 L45 58 L10 36 L-8 40Z');
  fill(ink, 'M20 19 L74 17 Q47 26 60 46 L44 48Z');
  fill(cream, 'M38 21 L50 23 L51 38Z M48 49 L53 38 L58 49Z');
  fill(ink, 'M-8 -27 L48 -9 L55 -25 L62 -4 L47 11 L14 5Z');
  p.shadowColor = '#ffea54';
  p.shadowBlur = 9;
  fill('#fffad3', 'M8 -15 L45 -5 Q31 10 8 -15');
  fill(ember, 'M48 10 L68 -1 L82 9 L73 21 L53 18 L41 23 L27 16Z');
  p.shadowBlur = 0;
  fill(ink, 'M67 5 L86 10 L77 18 L68 14Z');
  fill(cream, 'M-10 -31 L25 -26 L45 -14 L14 -20Z');
  return canvas;
}
