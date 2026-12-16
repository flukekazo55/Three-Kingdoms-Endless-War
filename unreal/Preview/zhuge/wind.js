// Local +X is the flight direction. Leave room behind the crest for the curled wake.
export function paintGust() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const c = canvas.getContext('2d');
  c.translate(256, 256);
  const air = c.createLinearGradient(-200, 0, 155, 0);
  for (const [offset, color] of [
    [0, '#00845700'],
    [0.46, '#06b346a0'],
    [0.85, '#43ff86'],
    [1, '#ddff97'],
  ])
    air.addColorStop(offset, color);
  function path(color, d) {
    c.fillStyle = color;
    c.fill(new Path2D(d));
  }
  for (let i = 0; i < 2; i++) {
    c.save();
    c.translate(-91 * i, 13 * i);
    c.scale(1 - 0.29 * i, 1 - 0.32 * i);
    c.globalAlpha = i ? 0.76 : 1;
    c.shadowColor = '#00ff54';
    c.shadowBlur = 24;
    path(
      air,
      'M-170 -210 C118 -199 251 -38 112 114 Q51 176 -142 211 C60 121 46 104 -117 88 Q57 62 -107 24 Q66 6 -150 -60 Q53 -49 -170 -210',
    );
    path('#07c94d', 'M-163 -212 C319 -132 236 171 -156 216 C279 108 148 -111 -163 -212');
    path('#b5ff6c', 'M-155 -208 C229 -146 260 143 -136 211 C195 90 199 -112 -155 -208');
    c.shadowBlur = 0;
    path('#ffffed', 'M-153 -208 C159 -143 284 87 -120 207 C219 64 176 -108 -153 -208');
    path('#7cffa9', 'M-85 -227 Q161 -178 180 -37 Q113 -175 -85 -227 M-128 177 Q41 149 72 62 Q42 172 -128 177');
    path(
      '#ddffcf',
      'M-149 -118 C14 -100 57 59 -65 57 C-143 57 -131 -43 -68 -31 C-39 -25 -42 14 -74 7 C-54 3 -60 -19 -78 -16 C-115 -10 -96 43 -51 29 Q29 -18 -149 -118',
    );
    c.restore();
  }
  return canvas;
}
