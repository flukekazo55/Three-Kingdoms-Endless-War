import sharp from 'sharp';

// Keep the luminous edges in the sprites so Canvas and the native HUD use the same artwork.
const gradient = (id, colors, radial = false) => {
  const tag = radial ? 'radialGradient' : 'linearGradient';
  const stops = colors.map((c, i) => {
    const [color, opacity = 1] = c.split('/');
    return `<stop offset="${i / (colors.length - 1)}" stop-color="${color}" stop-opacity="${opacity}"/>`;
  });
  return `<${tag} id="${id}">${stops.join('')}</${tag}>`;
};
const paint = (id, d, stroke = 'none', width = 1) =>
  `<path d="${d}" fill="${id.startsWith('#') ? id : 'url(#' + id + ')'}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
const mirror = (art) => art + '<g transform="scale(-1 1)">' + art + '</g>';
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const gold = gradient('gold', ['#ff8b26', '#ffe66f', '#fffde3', '#ffb32a']);
const jade = gradient('jade', ['#026c64', '#12e7a4', '#baffd8', '#ffe577']);
const fire = gradient('fire', ['#850834', '#f4241f', '#ff902e', '#fff4a0']);
const ice = gradient('ice', ['#344bff/0', '#146fff/0.4', '#09e6ff', '#faffff']);

export async function bakeUltimates(file) {
  // All rotations pivot on the centre of the transparent sheet.
  async function sprite(key, w, h, body, blur = 0, prefix = 'ult-') {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${-w / 2} ${-h / 2} ${w} ${h}"><defs>${gold + jade + fire + ice}</defs>${body}</svg>`;
    const png = await sharp(Buffer.from(svg)).png().toBuffer();
    const layer = sharp(png);
    if (blur) layer.blur(blur).composite([{ input: png }]);
    await layer.png().toFile(file(prefix + key));
  }
  // A separate seal for each trigram, from three unbroken lines to three split lines.
  for (let gate = 0; gate < 8; gate++) {
    const bars = repeat(3, (i) => {
      const row = gate & (1 << i) ? 'M-33 0H-6 M6 0H33' : 'M-33 0H33';
      return '<path transform="translate(0 ' + (i - 1) * 17 + ')" d="' + row + '" stroke="#fffcc4" stroke-width="10"/>';
    });
    await sprite(
      'gate-' + gate,
      144,
      144,
      paint('jade', 'M0 -66L54 -34L54 34L0 66L-54 34L-54 -34Z', '#b1ff80', 3) +
        paint('#075039', 'M0 -56L46 -29L46 29L0 56L-46 29L-46 -29Z', '#ffe781', 3) +
        bars,
      6,
    );
  }
  await sprite(
    'leaf',
    96,
    48,
    paint('jade', 'M-42 19Q-19 -24 17 -13L13 -9L43 -17Q14 27 -42 19', '#cbff91', 2) +
      paint('#defb68', 'M-41 18Q-19 -24 17 -13L13 -9L43 -17Q-12 -5 -41 18') +
      paint('#ffffff', 'M-43 20Q-9 -5 35 -14Q1 -3 -43 20'),
    2,
    'wind-',
  );
  await sprite(
    'vortex',
    512,
    512,
    gradient('current', ['#b8ff38/0', '#52f88a/.52', '#00ba65/.83', '#13ffc1/.1']) +
      paint('current', 'M-236 33C-195 -198 74 -280 204 -126C87 -178 -32 -125 -86 -45L-70 -96Q-167 -70 -236 33') +
      paint('#e6ffbe', 'M-211 -29Q-21 -311 203 -126Q-8 -280 -211 -29') +
      paint('#76ff6f', 'M-89 -43Q-20 -148 106 -139Q-11 -124 -89 -43') +
      paint('current', 'M-217 18Q-100 -207 89 -122Q-112 -165 -217 18') +
      paint('#fffbd4', 'M-121 -170Q-24 -260 109 -220Q-27 -241 -121 -170'),
    6,
  );
  await sprite(
    'shade',
    192,
    192,
    gradient('night', ['#0f0c29/0', '#160e33/0.36', '#141337/0.86', '#141337/0.66', '#171230/0'], true) +
      '<circle r="96" fill="url(#night)"/>',
  );
  for (const [key, color] of [
    ['spark', '#ffa60c'],
    ['frost', '#00bfff'],
  ]) {
    await sprite(
      key,
      96,
      96,
      gradient('light', ['#ffffff', color + '/0.85', color + '/0.25', color + '/0'], true) +
        '<circle r="48" fill="url(#light)"/>' +
        paint('#ffffff', 'M-43 0Q-4 -4 0 -46Q3 -3 43 0Q3 2 0 46Q-3 2 -43 0') +
        paint('#fffde2', 'M-18 -18L0 -3L18 -18L3 0L18 18L0 3L-18 18L-3 0Z'),
    );
  }

  // Tapered calligraphy strokes behind the two dragon heads.
  await sprite(
    'jade',
    512,
    512,
    paint('jade', 'M-229 14C-205 -231 89 -330 230 -51C141 -212 -100 -220 -196 -37L-161 -126Q-206 -79 -229 14') +
      paint('#e9ffef', 'M-211 -64C-138 -253 129 -269 227 -53C120 -252 -127 -233 -211 -64') +
      paint('gold', 'M-243 -22C-203 -211 20 -312 186 -154C78 -249 -138 -253 -235 -44Z') +
      paint('jade', 'M-181 -12C-142 -192 115 -199 183 -55C61 -197 -134 -106 -181 -12') +
      paint('#fffee7', 'M-164 -55Q-42 -211 137 -99Q-53 -202 -164 -55') +
      repeat(
        13,
        (i) =>
          `<g transform="rotate(${i * 9 - 63}) translate(0 ${-157 - 6 * Math.sin(i)}) scale(${0.5 + 0.25 * Math.cos(i * 2)})">${paint('gold', 'M-20 1L-1 -8L25 0L-1 5Z')}</g>`,
      ),
    7,
  );

  // Branching fractures radiating from the stomp. The dark shapes are exposed rock.
  const fissures = repeat(12, (i) => {
    const a = i * 30 + 5 * Math.sin(5 * i);
    const tip = 210 + 27 * Math.cos(i * 5);
    return `<g transform="rotate(${a})">
      ${paint('#201327', 'M45 -2L74 -18L115 -10L150 -26L136 -6L188 6L169 29L99 18L85 33Z')}
      ${paint('#64152e', 'M93 -14L121 -46L143 -28L115 -12ZM143 23L166 43L125 28Z')}
      ${paint('fire', `M31 0L92 -14L85 2L127 -9L153 10L${tip} -7L160 22L124 5L64 17L74 4Z`, '#ff4926', 2)}
      ${paint('#fff9a9', `M41 0L85 -7L75 9L127 -5L156 14L${tip} -7L155 17L125 0L72 13L79 -3Z`)}
      ${paint('#ffbd38', 'M118 1L153 -25L187 -20L205 -40L188 -16L154 -20L128 2Z')}
    </g>`;
  });
  await sprite(
    'rupture',
    512,
    512,
    gradient('lava', ['#ffdf54/0', '#ff6c10/0.48', '#cb1433/0.87', '#350d2a/0.75', '#350d2a/0'], true) +
      gradient('edge', ['#000000', '#000000', '#111111', '#ba7855', '#ffffff'], true) +
      '<mask id="opening"><rect x="-256" y="-256" width="512" height="512" fill="white"/><ellipse cy="-32" rx="66" ry="96" fill="url(#edge)"/></mask>' +
      '<g mask="url(#opening)"><circle r="256" fill="url(#lava)"/>' +
      fissures +
      '</g>',
    6,
  );
  await sprite(
    'flame',
    128,
    192,
    paint('#990e31', 'M-1 86Q-53 60 -46 -35L-22 0Q-10 -30 -19 -87Q27 -60 19 -1L49 -44Q49 40 0 86') +
      paint('fire', 'M-6 76Q-33 58 -41 -8L-15 24Q-24 -4 -8 -53Q18 -19 11 20L42 -20Q34 43 0 81') +
      paint('#fff9a2', 'M0 78Q-26 38 -7 3L0 31L28 5Q17 56 0 78'),
    5,
  );
  // A mirrored guardian mask with swept brows, burning whiskers and gold tusks.
  const mane =
    paint(
      '#711031',
      'M0 -79Q-88 -100 -121 -158Q-133 -96 -104 -58L-197 -112L-166 -24L-213 -32Q-166 39 -117 35L-160 73L-87 61L-49 111L0 127Z',
      '#ff5417',
      5,
    ) +
    paint(
      'fire',
      'M-31 -67Q-101 -78 -114 -137Q-116 -61 -69 -46L-176 -86Q-147 -14 -95 -8L-180 -17Q-129 30 -85 14L-137 62L-59 35L-24 96L-7 -34Z',
    ) +
    paint('#ffd43c', 'M-85 -44L-164 -72Q-103 -16 -57 -23L-33 -42L-105 -97L-69 -51Z') +
    paint('#ff6930', 'M-78 -54Q-82 -89 -45 -122L-42 -88L0 -147V-52Z', '#ffc24a', 4);
  const jaw =
    paint('#320f2c', 'M0 -103L-55 -69L-98 -70L-75 -17L-105 15L-64 27L-62 80L-17 119L0 119Z', '#ff7827', 4) +
    paint('#a42332', 'M0 -91L-29 -41L-15 -9L0 -2L-70 -5L-95 15L-58 21L-41 0L0 14Z') +
    paint('gold', 'M-10 -46Q-35 -84 -98 -75L-58 -67L-116 -40Q-40 -56 -14 -27Z') +
    paint('#fffbc9', 'M-12 -18Q-41 -45 -89 -39Q-64 -12 -24 -13Z', '#ff7f11', 4) +
    paint('#ff5319', 'M-50 -38L-44 -13L-34 -30Z') +
    paint('#f24627', 'M-61 13Q-59 65 -94 68L-63 64L-45 100L0 117L0 97Q-34 95 -47 45Z') +
    paint('gold', 'M-58 11Q-57 57 -31 70L-41 18L-19 25L-14 43L-6 29L0 31V7Z') +
    paint('#ffda79', 'M-36 80L-28 62L-21 81L-11 74L-7 87H0V96Z') +
    paint('gold', 'M-25 3Q-63 -21 -105 10T-193 14Q-151 49 -98 24T-27 15Z');
  await sprite(
    'roar',
    464,
    368,
    mirror(mane) +
      mirror(jaw) +
      paint('gold', 'M0 -111L16 -77L0 -51L-16 -77Z') +
      paint('#510e23', 'M-22 2Q0 -7 22 2L0 18Z', '#ffb426', 3) +
      paint('#fb4d37', 'M-29 72Q0 41 29 72L0 82Z'),
    7,
  );

  // Each petal opens on its own hinge at the flower's centre.
  await sprite(
    'petal',
    192,
    256,
    gradient('rose', ['#ff75a5', '#fff3e6', '#fffbe4', '#ff9db9', '#ed437c']) +
      paint('rose', 'M0 113C-116 15 -109 -112 -22 -114L0 -93L22 -114C109 -112 116 15 0 113Z', '#fff3bf', 4) +
      mirror(
        paint('#f88497', 'M0 105Q-19 31 -62 0Q-23 46 0 105M0 108Q-22 30 -24 -58Q-15 43 0 108') +
          paint('#ffda81', 'M-2 78Q-50 25 -34 -4Q-44 12 -2 78') +
          '<circle cx="-35" cy="-4" r="6" fill="#fff2ad" stroke="#ed9339" stroke-width="2"/>',
      ),
    5,
  );
  await sprite(
    'leaf',
    144,
    256,
    paint('jade', 'M0 113Q-117 41 0 -117Q117 41 0 113', '#ffe384', 3) + paint('#e4ffc7', 'M-4 83L0 -100L4 73L35 19L0 96L-30 27Z'),
    5,
  );
  await sprite(
    'ray',
    128,
    256,
    gradient('sun', ['#7df7a5/0', '#ffefb6/0.9', '#fffedb/0']) + '<path d="M0 -128Q70 -38 8 128H-8Q-70 -38 0 -128" fill="url(#sun)"/>',
    8,
  );

  // A long blue wake, forked lightning and a faceted white point, facing right.
  await sprite(
    'lance',
    512,
    144,
    paint('ice', 'M-250 -6L45 -28L93 -20L57 -55L166 -29L241 0L76 46L105 18L-237 29L85 1Z') +
      paint('ice', 'M-240 8L-87 -13L-110 -31L100 -7L23 -3L167 0L-90 26L-65 6Z') +
      paint('#b2ffff', 'M-212 -27L-116 -16L-124 -32L-5 -18L-36 -43L96 -20L44 -22L-20 -37L7 -14L-117 -27L-106 -13Z') +
      paint('#ffffff', 'M-234 0L93 -7L118 -16L215 0L106 12L89 5Z') +
      paint('#1586eb', 'M83 0L140 -24L236 0L140 24Z', '#80faff', 4) +
      paint('#ffffff', 'M94 0L140 -19L236 0L136 4Z') +
      paint('#80fbff', 'M133 0L225 0L141 20Z') +
      mirrorFin() +
      '<circle cx="105" cy="0" r="9" fill="#ffffff"/>',
    5,
  );
}
function mirrorFin() {
  const fin = paint('#1af2ff', 'M68 0L40 -31L123 -10L110 0Z', '#ecffff', 2);
  return fin + '<g transform="scale(1 -1)">' + fin + '</g>';
}
