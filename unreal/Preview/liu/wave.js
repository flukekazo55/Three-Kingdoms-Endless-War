// The battle sprite and the portable rig share one transparent, unlit effect.
export function paintCross() {
  const paper = document.createElement('canvas');
  paper.width = paper.height = 512;
  const c = paper.getContext('2d');
  c.translate(256, 256);
  function glow(r, core, edge) {
    const gradient = c.createRadialGradient(0, 0, 0, 0, 0, r);
    gradient.addColorStop(0, core);
    gradient.addColorStop(0.53, edge);
    gradient.addColorStop(1, '#00dba200');
    c.fillStyle = gradient;
    c.fillRect(-r, -r, r * 2, r * 2);
  }
  function shape(color, path) {
    c.fillStyle = color;
    c.fill(new Path2D(path));
  }
  glow(250, '#00ffbfae', '#00bb9360');
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 2);
    c.shadowColor = '#03e1af';
    c.shadowBlur = 26;
    shape('#007b6cc0', 'M-13 26 Q32 -90 219 -208 Q137 -118 87 -50 L101 -79 Q53 -12 -13 26');
    shape('#19fcc4', 'M-27 27 Q36 -77 218 -208 Q125 -127 83 -65 Q54 -21 -27 27');
    c.shadowBlur = 0;
    shape('#cffff8', 'M-20 22 Q66 -85 210 -201 Q161 -157 93 -82 Q52 -26 -20 22');
    shape('#ffffff', 'M-8 8 Q86 -107 203 -190 Q75 -68 -8 8');
    shape('#ffdd71', 'M-4 -28 Q83 -155 185 -185 Q117 -161 78 -101 L96 -131 Q62 -106 -4 -28');
    shape('#a8fff1', 'M35 -5 Q101 -65 171 -154 Q123 -72 35 -5 M78 -34 L126 -77 L103 -51 Z');
    shape(
      '#fff9ba',
      'M108 -149 l7 -20 5 17 20 4 -20 4 -5 19 -5 -19 -15 -3 Z M165 -103 l18 -23 -9 22 -16 11 Z M51 -102 l8 -13 4 11 -10 9 Z',
    );
  }
  glow(98, 'white', '#fff8a5a0');
  shape('#fffbd0', 'M0 -102 L10 -13 89 0 10 12 0 98 -10 13 -92 0 -10 -12Z');
  glow(41, 'white', '#ffffffdc');
  return paper;
}
