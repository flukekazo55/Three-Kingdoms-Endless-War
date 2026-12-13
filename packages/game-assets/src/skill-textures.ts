import type * as Phaser from 'phaser';

export const SKILL_ATLAS = 'fx-skills';
type Paint = CanvasRenderingContext2D;
const tau = Math.PI * 2;

// These are independent pieces. Their positions, rotation, reach and lifetimes are animated in world space.
function shape(c: Paint, path: string, color: string | CanvasGradient, edge?: string, line = 2): void {
  const p = new Path2D(path);
  c.fillStyle = color;
  c.fill(p);
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = line;
    c.stroke(p);
  }
}

function stroke(c: Paint, path: string, color: string, width: number): void {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke(new Path2D(path));
}

function ring(c: Paint, r: number, width: number, alpha: number): void {
  c.beginPath();
  c.arc(0, 0, r, 0, tau);
  c.strokeStyle = 'white';
  c.lineWidth = width;
  c.globalAlpha = alpha;
  c.stroke();
  c.globalAlpha = 1;
}

/** Head at three o'clock, tail wrapping clockwise towards it. White masks take per-cast tints. */
function sweep(c: Paint, thin: boolean): void {
  const ribbon = (r: number, span: number, width: number, offset: number, opacity: number) => {
    c.beginPath();
    for (let i = 0; i <= 160; i++) {
      const t = 1 - Math.abs(1 - i / 80);
      const angle = offset - span * t;
      const radius = r - 50 * t * t - (i > 80 ? Math.pow(Math.sin(t * Math.PI), 0.64) * width * (1 - t) : 0);
      c.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    c.closePath();
    c.globalAlpha = opacity;
    c.fillStyle = '#fff';
    c.fill();
  };
  if (thin) {
    ribbon(206, 3.52, 8, 0, 1);
    ribbon(198, 2.23, 2.5, -0.07, 0.72);
    ribbon(217, 1.62, 2.2, -0.19, 0.9);
  } else {
    c.shadowBlur = 14;
    c.shadowColor = '#fff';
    ribbon(207, 4.3, 49, 0, 0.87);
    c.shadowBlur = 0;
    ribbon(209, 3.25, 21, 0.02, 1);
    ribbon(189, 2.95, 16, -0.23, 0.74);
    ribbon(218, 2.7, 4, -0.1, 0.82);
    for (let i = 0; i < 15; i++) ribbon(185 + ((i * 17) % 36), 0.1 + (i % 3) * 0.12, 4 + (i % 4), -0.16 * i, 0.63);
  }
}

function seal(c: Paint, trigrams: boolean): void {
  ring(c, 211, 2, 0.85);
  ring(c, 205, 4, 0.46);
  ring(c, 155, 2, 0.72);
  ring(c, 148, 1.5, 0.55);
  c.fillStyle = 'white';
  for (let i = 0; i < 8; i++) {
    if (trigrams) {
      for (let row = 0; row < 3; row++) {
        const y = -196 + row * 12;
        if (i & (1 << row)) c.fillRect(-33, y, 66, 7);
        else {
          c.fillRect(-33, y, 28, 7);
          c.fillRect(5, y, 28, 7);
        }
      }
    } else {
      shape(c, 'M0 -222 L11 -189 L32 -178 L11 -172 L0 -141 L-11 -172 L-32 -178 L-11 -189Z M0 -200 L-6 -179 L0 -165 L6 -179Z', 'white');
      for (const side of [-1, 1]) {
        c.save();
        c.scale(side, 1);
        stroke(c, 'M13 -195 Q46 -192 67 -181 L58 -161 L39 -168 L44 -181 L54 -178 L52 -173', '#fff', 3);
        stroke(c, 'M16 -167 Q55 -160 76 -143 L77 -160', '#fff', 2);
        c.restore();
      }
    }
    c.rotate(tau / 8);
  }
}

/** A horned jade dragon in profile, facing along +X. */
function dragon(c: Paint): void {
  c.shadowColor = '#26ffbf';
  c.shadowBlur = 10;
  shape(
    c,
    'M-120 -44 Q-58 -39 -40 -63 L-16 -52 L-26 -89 Q14 -71 37 -34 L52 -26 L70 -4 L107 -4 L112 18 L86 25 L55 23 L35 39 L85 46 L106 29 Q98 74 41 62 L5 45 L-46 73 L-31 45 Q-87 65 -118 38 L-64 15 L-104 -4 L-57 -10Z',
    '#096c64',
    '#a8ffe2',
    4,
  );
  c.shadowBlur = 0;
  shape(
    c,
    'M-112 -86 L-56 -67 L-75 -106 L-19 -61 L28 -36 L15 -25 L-54 -47Z M-86 -3 L-15 -26 L-37 -3 L8 -15 L-42 34 L-31 7 L-100 27 L-45 -1Z',
    '#70ffc2',
    '#dbffe4',
    3,
  );
  shape(c, 'M-104 -86 L-48 -70 L-64 -107 L-17 -64 L28 -41 L10 -32 L-46 -53Z M-5 -84 L38 -50 L42 -26 L26 -39Z', '#ffc046', '#fff7b2', 3);
  shape(c, 'M-12 -37 L51 -23 L70 -4 L106 -8 L98 6 L67 12 L38 -3 L3 27 L16 1Z', '#22eab1', '#c1ffe3', 2);
  shape(c, 'M6 -26 L47 -15 L33 -2 L18 -7Z M35 22 L72 19 L62 36 L55 28 L42 36Z', '#041f39');
  shape(c, 'M17 -20 L43 -15 L29 -8Z M74 21 L88 21 L77 40Z M48 22 L61 22 L57 34Z', '#fff8aa');
  stroke(c, 'M95 6 Q107 20 72 15 Q19 9 10 44 Q1 84 -70 91 M74 14 Q38 16 20 58 Q-2 95 -38 82', '#ffd966', 4);
  stroke(c, 'M-74 33 L-28 15 L-39 36 L-1 18 L-15 38', '#57ffc8', 4);
}

/** Mirrored wing strokes and long, tapering tail feathers. */
function phoenix(c: Paint): void {
  c.shadowColor = '#ff7725';
  c.shadowBlur = 10;
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    shape(
      c,
      'M0 -1 Q21 -69 61 -59 Q98 -49 123 -114 Q116 -53 79 -32 L112 -43 Q89 -6 52 -8 L86 2 Q64 21 27 1 L14 21Z',
      '#fa5128',
      '#ffe779',
      3,
    );
    c.shadowBlur = 0;
    for (let i = 0; i < 4; i++) {
      c.save();
      c.translate(3 * i, 8 * i);
      c.scale(1 - 0.13 * i, 1 - 0.09 * i);
      shape(c, 'M6 -4 Q37 -62 69 -50 Q104 -45 119 -89 Q96 -35 62 -35 Q33 -35 6 -4Z', i % 2 ? '#ff9c1e' : '#fff6b1');
      c.restore();
    }
    shape(c, 'M1 -15 Q30 28 82 39 Q31 51 8 18 Q54 69 27 110 Q35 72 8 61 L0 93Z', '#ff8036', '#ffdf63', 3);
    c.restore();
  }
  shape(c, 'M-3 56 Q-22 12 -4 -31 L-12 -68 L1 -54 L12 -80 L12 -50 L29 -44 L9 -38 Q-4 -28 11 -4 L3 31Z', '#fffacf', '#ffbb45', 3);
}

function falcon(c: Paint): void {
  c.shadowColor = '#ff7c22';
  c.shadowBlur = 12;
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    shape(c, 'M0 -48 Q42 -43 65 -79 Q100 -39 119 78 L87 22 L99 82 L71 34 L72 71 L39 13 L6 -1Z', '#fa5e19', '#ffdd5d', 4);
    c.shadowBlur = 0;
    shape(c, 'M12 -36 L59 -62 L93 4 L63 -20 L86 31 L50 -4 L65 38 L32 1 L15 -8Z', '#fff2a1');
    shape(c, 'M0 -64 Q26 -58 13 23 L47 83 L13 64 L8 99 L0 70Z', '#ffba25', '#fff7ac', 3);
    c.restore();
  }
  shape(c, 'M-14 -48 Q-13 -75 1 -77 L7 -91 L11 -68 L21 -50 L11 -57 L0 -43 L-6 -58Z', '#fffef2');
  shape(c, 'M-4 -66 L5 -60 L-3 -58Z', '#8b3706');
}

function iceDragon(c: Paint): void {
  c.shadowColor = '#288fff';
  c.shadowBlur = 11;
  shape(
    c,
    'M118 -2 L70 21 L18 24 L-13 64 L-24 42 L-81 88 L-51 28 L-119 38 L-74 3 L-115 -42 L-53 -26 L-99 -94 L-14 -58 L11 -80 L52 -34Z',
    '#125cce',
    '#acefff',
    4,
  );
  c.shadowBlur = 0;
  shape(
    c,
    'M-104 -88 L2 -51 L32 -29 L-21 -37Z M-91 -31 L4 -20 L-51 10 L-38 -5Z M-84 27 L-18 3 L-35 27 L4 9 L-55 63 L-38 26Z',
    '#66e4ff',
    '#ecffff',
    3,
  );
  shape(c, 'M17 -71 L59 -29 L118 -2 L83 2 L37 -5 L-12 36 L15 -14 L-5 -21 L32 -21Z M40 13 L101 9 L54 26 L11 35Z', '#c9ffff');
  shape(c, 'M7 -27 L49 -23 L22 -9Z', '#09327a');
  shape(c, 'M17 -25 L42 -22 L24 -17Z', '#fff');
  stroke(c, 'M83 6 Q6 -5 -20 57 L-88 90 M67 5 Q-19 -3 -75 66', '#cfffff', 3);
}

function lion(c: Paint): void {
  c.shadowBlur = 9;
  c.shadowColor = '#ffb74e';
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    shape(c, 'M0 -101 L35 -69 L88 -99 L78 -56 L117 -39 L92 -17 L124 33 L83 26 L93 74 L46 57 L24 100 L0 115Z', '#bb3729', '#ffcf60', 4);
    c.shadowBlur = 0;
    shape(c, 'M0 -72 L28 -50 L76 -71 L57 -32 L94 -19 L65 -1 L91 28 L44 15 L41 50 L0 73Z', '#ffde8d', '#fffacc', 4);
    shape(c, 'M0 -38 Q38 -40 67 -23 L42 7 L16 13 L26 35 L0 39Z', '#8e3824');
    shape(c, 'M8 -22 L61 -32 L40 -9 L19 -5Z M12 40 L34 32 L26 66Z', '#ffffef');
    stroke(c, 'M5 -62 L16 -47 M55 24 L69 51 M22 70 L7 92', '#fffde1', 5);
    c.restore();
  }
  shape(c, 'M-22 16 L22 16 L0 35Z', '#511c31');
  shape(c, 'M0 -70 L12 -45 L0 -25 L-12 -45Z', '#fffde8');
}

function feather(c: Paint): void {
  shape(c, 'M-55 26 Q-16 -34 24 -18 L57 -28 Q31 6 3 10 L14 2 L-21 18 L-9 6Z', '#fff');
  stroke(c, 'M-58 28 Q-30 18 29 -14', '#fff', 3);
}

// Tips sit at x = 128 on the 320-pixel frame. Leave room for a small leading glint.
function missile(c: Paint, style: 'ice' | 'falcon' | 'wind' | 'starfall', evolved: boolean): void {
  const ice = style === 'ice';
  const sun = style === 'falcon';
  const wind = style === 'wind';
  const base = ice ? '#117dff' : sun ? '#ff4a0e' : wind ? '#00bda9' : '#8542ff';
  const high = ice ? '#83edff' : sun ? '#ffe853' : wind ? '#9dffe1' : '#ffb3f8';
  c.shadowBlur = 10;
  c.shadowColor = base;
  const beam = c.createLinearGradient(-147, 0, 128, 0);
  beam.addColorStop(0, base + '00');
  beam.addColorStop(0.48, base + 'bc');
  beam.addColorStop(0.85, high);
  beam.addColorStop(1, '#fff');
  shape(c, 'M-152 0 L73 -17 L130 0 L73 17Z', beam);
  if (wind) {
    for (const sign of [-1, 1]) {
      c.save();
      c.scale(1, sign);
      shape(c, 'M-138 14 Q-48 -19 22 6 Q79 28 120 0 Q103 39 15 20 Q-74 -4 -138 14Z', beam);
      shape(c, 'M-73 33 Q17 -2 43 5 Q125 15 79 -44 Q183 3 76 16 Q32 7 -73 33Z', '#efffff');
      c.restore();
    }
  } else {
    shape(c, 'M-145 0 L70 -4 L37 -16 L96 -10 L128 0 L96 10 L37 16 L70 4Z', '#fff', high, 2);
    shape(c, ice ? 'M42 -22 L119 0 L53 22 L82 0Z' : 'M54 -16 L129 0 L54 16 L76 0Z', base, high, 2);
    shape(c, 'M3 0 L80 -6 L128 0 L80 6Z', '#fff');
  }
  if (evolved) {
    for (const sign of [-1, 1]) {
      c.save();
      c.scale(1, sign);
      stroke(c, 'M-139 23 Q-19 -8 49 14 Q95 31 117 5', high, 2.8);
      if (sun) shape(c, 'M-56 8 Q3 12 30 37 L-11 23 L-3 35 L-71 19 L-95 33 L-60 10Z', '#ffac29', '#fff8ae');
      else if (ice) shape(c, 'M-35 17 L7 31 L71 12 L6 22Z M-101 24 L-77 32 L-47 20Z', high, '#fff');
      else if (wind) {
        c.translate(-30, 23);
        c.scale(0.84, 0.6);
        feather(c);
      } else shape(c, 'M23 3 L54 48 L72 8 L121 0 L63 5 L53 27Z', high, '#fff');
      c.restore();
    }
    shape(c, 'M51 0 L87 -6 L93 -31 L99 -6 L143 0 L99 6 L93 31 L87 6Z', '#ffffee');
  }
}

export function createSkillAtlas(scene: Phaser.Scene): void {
  if (scene.textures.exists(SKILL_ATLAS)) return;
  const tex = scene.textures.createCanvas(SKILL_ATLAS, 2048, 1536);
  if (!tex) return;
  const c = tex.getContext();
  let x = 0,
    y = 0,
    height = 0;
  const frame = (name: string, w: number, h: number, draw: (c: Paint) => void) => {
    if (x + w > 2048) {
      x = 0;
      y += height;
      height = 0;
    }
    if (y + h > 1536) throw new Error('Skill atlas overflow at ' + name);
    c.save();
    c.beginPath();
    c.rect(x + 1, y + 1, w - 2, h - 2);
    c.clip();
    c.translate(x + w / 2, y + h / 2);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    draw(c);
    c.restore();
    tex.add(name, 0, x, y, w, h);
    x += w;
    height = Math.max(height, h);
  };
  frame('sweep', 480, 480, (c) => sweep(c, false));
  frame('edge', 480, 480, (c) => sweep(c, true));
  frame('seal', 480, 480, (c) => seal(c, false));
  frame('gates', 480, 480, (c) => seal(c, true));
  frame('wave', 480, 480, (c) => {
    const fade = c.createRadialGradient(0, 0, 120, 0, 0, 224);
    fade.addColorStop(0, '#fff0');
    fade.addColorStop(0.65, '#ffffff29');
    fade.addColorStop(0.86, '#ffffffaa');
    fade.addColorStop(0.9, '#ffff');
    fade.addColorStop(1, '#fff0');
    c.fillStyle = fade;
    c.fillRect(-228, -228, 456, 456);
    ring(c, 216, 1.8, 0.82);
    ring(c, 187, 2, 0.4);
  });
  frame('cracks', 480, 480, (c) => {
    c.shadowColor = '#fff';
    c.shadowBlur = 6;
    for (let i = 0; i < 11; i++) {
      c.rotate(tau / 11);
      c.save();
      c.scale(i % 2 ? 1 : -1, 1 - ((i * 13) % 5) * 0.06);
      shape(
        c,
        'M14 -46 L-23 -116 L-3 -109 L-28 -166 L-18 -155 L-33 -220 L-8 -148 L-16 -152 L14 -91 L-7 -98Z M-12 -127 L-46 -143 L-40 -154 L-67 -180 L-34 -155 L-38 -145Z',
        '#fff',
      );
      c.restore();
    }
  });
  frame('claw', 480, 480, (c) => {
    c.shadowBlur = 6;
    c.shadowColor = 'white';
    shape(c, 'M167 -125 Q219 -62 210 0 Q202 -68 167 -125Z M163 -94 Q198 -48 196 -12 Q184 -53 163 -94Z', '#fff');
  });
  frame('dragon', 256, 256, dragon);
  frame('ice-dragon', 256, 256, iceDragon);
  frame('hawk', 256, 256, falcon);
  frame('phoenix', 256, 256, phoenix);
  frame('lion', 256, 256, lion);
  frame('feather', 128, 80, feather);
  frame('petal', 80, 80, (c) => shape(c, 'M-27 26 Q-29 -12 12 -29 L15 -17 L30 -20 Q22 22 -27 26Z', '#fff'));
  frame('glint', 128, 128, (c) => {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 60);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.34, '#ffffff55');
    g.addColorStop(1, '#ffffff00');
    c.fillStyle = g;
    c.fillRect(-60, -60, 120, 120);
    shape(c, 'M-62 0 C-6 -5 -6 -8 0 -62 C4 -7 9 -4 62 0 C7 4 5 7 0 62 C-6 5 -5 5 -62 0Z', '#fff');
  });
  frame('ray', 256, 48, (c) => {
    c.shadowColor = '#fff';
    c.shadowBlur = 7;
    shape(c, 'M-124 0 L61 -5 L123 0 L61 5Z', '#fff');
  });
  frame('bolt', 256, 96, (c) => {
    c.shadowColor = '#fff';
    c.shadowBlur = 7;
    shape(c, 'M-123 4 L-48 -13 L-57 4 L9 -25 L1 2 L43 -8 L64 2 L124 -3 L65 11 L43 -2 L-16 16 L-4 -12 L-67 16 L-58 -5Z', '#fff');
    stroke(c, 'M-21 -9L-9 17L23 17L45 34', '#fff', 2);
  });
  for (const style of ['ice', 'falcon', 'wind', 'starfall'] as const) {
    frame(style, 320, 112, (c) => missile(c, style, false));
    frame(style + '-evolved', 320, 112, (c) => missile(c, style, true));
  }
  frame('talisman', 192, 96, (c) => {
    // The red paper charm is centred on the collision point, three quarters across.
    const flame = c.createLinearGradient(-88, 0, 76, 0);
    flame.addColorStop(0, '#ff390000');
    flame.addColorStop(0.7, '#ff3000ee');
    flame.addColorStop(1, '#ffe65d');
    c.shadowColor = '#fd2400';
    c.shadowBlur = 9;
    shape(c, 'M-92 -22L6 -12L-41 -39L55 -24Q112 0 55 24L-49 35L-8 11L-92 17Z', flame);
    shape(c, 'M16 -19L74 -16L74 16L16 19L26 0Z', '#bc1420', '#ffe277', 4);
    c.shadowBlur = 0;
    stroke(c, 'M64 -10V10M56 -12V12M62 0H39L45 -8L34 -7M48 0L39 11H31', '#fff4ac', 4);
    shape(c, 'M70 0L78 -3L80 -14L82 -3L93 0L82 3L80 14L78 3Z', '#ffffe2');
  });
  // Canvas ignores sprite tint. Bake hostile colours into the masks so danger stays red on both renderers.
  const hostile = (name: string, mask: string, inner: string, outer: string) => {
    const src = tex.get(mask);
    frame(name, 192, 192, (ctx) => {
      ctx.drawImage(ctx.canvas, src.cutX, src.cutY, src.cutWidth, src.cutHeight, -96, -96, 192, 192);
      ctx.globalCompositeOperation = 'source-in';
      const fire = ctx.createRadialGradient(0, 0, 40, 0, 0, 88);
      fire.addColorStop(0, inner);
      fire.addColorStop(1, outer);
      ctx.fillStyle = fire;
      ctx.fillRect(-96, -96, 192, 192);
    });
  };
  hostile('contact', 'sweep', '#ff2222', '#ff9b48');
  hostile('slam', 'wave', '#ff8132', '#ff271a');
  hostile('shock', 'wave', '#ff5020', '#ffdf6c');
  hostile('fissures', 'cracks', '#ffcc61', '#ff2e17');
  tex.refresh();
}
