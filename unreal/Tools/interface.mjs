// Render the same ornaments and cropped in-engine portraits for both Canvas clients.
import { readdirSync, copyFileSync, mkdirSync } from 'node:fs';
import sharp from 'sharp';
import { activeArt, roster } from '../roster.mjs';
import { bakeSelection } from './selection.mjs';
import { bakeSmoke } from './smoke.mjs';
import { bakeUltimates } from './ultimates.mjs';
import { bakeBlessings } from './blessings.mjs';
import { resolve } from 'node:path';

const out = resolve('unreal/Content/Runtime');
const assets = resolve('packages/game-assets/assets');
mkdirSync(out, { recursive: true });
const file = (name) => out + '/ui-' + name + '.png';
const gradient = (key, ...colors) =>
  '<linearGradient id="' +
  key +
  '" x2="0" y2="1">' +
  colors.map((c, i) => '<stop offset="' + i / (colors.length - 1) + '" stop-color="' + c + '"/>').join('') +
  '</linearGradient>';
const defs = [
  gradient('gold', '#fff9ab', '#f7ba43', '#cb681c', '#ffe08b', '#ffb131'),
  gradient('wood', '#9b4917', '#683018', '#bc6123', '#5a291d'),
  gradient('paper', '#fff2c5', '#fff9e4', '#fff6d6', '#fae2a8'),
  gradient('jade', '#53c6a0', '#138c74', '#076353', '#084539'),
  gradient('sun', '#ffd569', '#ff9e1d', '#f5770f', '#b43a0b'),
  gradient('fire', '#ff9943', '#fb6120', '#e43b10', '#b82b0d'),
  gradient('night', '#354b50', '#142e34', '#0e2227'),
  gradient('tea', '#fff4be', '#ffe291', '#f5be5e'),
  gradient('peach', '#fff1c6', '#ff9f7d', '#ef6161'),
  '<pattern id="silk" width="20" height="12" patternUnits="userSpaceOnUse"><path d="M0 6 Q5 -1 10 6T20 6 M0 10 Q5 3 10 10T20 10" stroke="#fdcc63" fill="none" stroke-width="1.5"/></pattern>',
].join('');
const svg = (w, h, art) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${2 * w}" height="${2 * h}" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${art}</svg>`,
  );
const render = (key, w, h, art) =>
  sharp(svg(w, h, art))
    .png({ palette: true, colours: 256 })
    .toFile(file(key));
const rect = (w, h, i, r, paint, line = 'none', width = 1) =>
  `<rect x="${i}" y="${i}" width="${w - 2 * i}" height="${h - 2 * i}" rx="${r}" fill="${paint}" stroke="${line}" stroke-width="${width}"/>`;
const group = (x, y, s, t, body) => `<g transform="translate(${x} ${y}) scale(${s} ${t})">${body}</g>`;
const mirrored = (x, y, k, body) => group(x, y, k, k, body) + group(x, y, -k, k, body);
const blossom =
  Array.from(
    { length: 5 },
    (_, i) =>
      `<path transform="rotate(${i * 72})" d="M0 0 Q-24 -22 -9 -31 Q-4 -34 0 -28 Q5 -34 10 -31 Q22 -20 0 0" fill="url(#peach)" stroke="#fff9cb" stroke-width="2"/>`,
  ).join('') + '<circle r="7" fill="#ffd041" stroke="#ae5215" stroke-width="2"/>';
const curled =
  '<path d="M0 0 Q19 8 39 -4 Q49 -14 45 -21 C36 -36 16 -25 22 -13 Q27 -6 31 -14 Q35 -20 38 -15 C39 -1 15 0 0 0 M37 -2 Q62 -5 73 -27 Q78 -3 37 -2" fill="url(#gold)" stroke="#9f4b14" stroke-width="1.2"/>';
function frame(w, h, tone = 'paper', r = 27) {
  return (
    rect(w, h, 2, r, 'url(#wood)', '#542413', 3) +
    rect(w, h, 6, r - 3, 'url(#gold)', '#ffef9a', 2) +
    rect(w, h, 11, r - 7, 'url(#' + tone + ')', '#8c3a0e', 2) +
    rect(w, h, 16, r - 11, 'none', '#ecbb62', 1.6)
  );
}
const corner =
  '<path d="M0 59 V37 H13 V23 H0 V9 Q0 0 9 0 H23 V13 H37 V0 H59 M0 44 H20 V20 H44 V0" stroke="#d48a2e" stroke-width="3.5" fill="none"/><path d="M5 5 H17 V17 H5 Z" fill="#b9481c"/>';
function paper(w, h) {
  let art = frame(w, h);
  for (const x of [1, -1]) for (const y of [1, -1]) art += group(x === 1 ? 17 : w - 17, y === 1 ? 17 : h - 17, x, y, corner);
  return art;
}
function button(w, h, tone) {
  const r = Math.min(24, h * 0.4);
  return (
    rect(w, h, 2, r, 'url(#wood)', '#552313', 3) +
    rect(w, h - 3, 5, r - 3, 'url(#gold)', '#fff39a', 1.3) +
    rect(w, h - 3, 9, r - 5, 'url(#' + tone + ')', '#9b4819', 2) +
    rect(w, h - 3, 11, r - 6, 'none', '#ffed9d', 1) +
    `<path d="M20 15 H${w - 20} Q${w - 12} 17 ${w - 13} ${h * 0.42} Q${w * 0.52} ${h * 0.22} 13 ${h * 0.42} Q13 18 20 15" fill="#ffffff" opacity=".18"/>`
  );
}
await bakeSelection({ render, gradient, group, mirrored, blossom, curled, frame });
await render(
  'slam-shard',
  40,
  40,
  '<path fill="#3e2439" stroke="#ffbc74" stroke-width="2" d="M3 13 21 3 37 12 31 32 17 38 6 26Z"/><path fill="#ba615a" d="M5 13 21 4 36 12 19 20Z"/><path fill="#784459" d="M5 14 19 21 17 36 7 25Z"/>',
);
await render('paper', 550, 580, paper(550, 580));
await render('blessing', 366, 285, paper(366, 285));
await bakeBlessings(file);
await render(
  'scroll',
  500,
  82,
  mirrored(250, 44, 1, '<path d="M157 -11 L242 -23 L224 0 L244 31 L152 22 Z" fill="url(#sun)" stroke="#813215" stroke-width="4"/>') +
    group(52, 1, 1, 1, button(396, 78, 'jade')) +
    group(57, 40, 0.7, 0.7, blossom) +
    group(444, 40, 0.7, 0.7, blossom),
);
await render('action', 384, 86, button(384, 86, 'fire') + group(19, 56, 0.77, 0.77, curled) + group(365, 56, -0.77, 0.77, curled));
for (const [key, tone] of [
  ['tab', 'tea'],
  ['active', 'jade'],
  ['small', 'jade'],
  ['confirm', 'fire'],
  ['muted', 'night'],
]) {
  const w = key === 'tab' || key === 'active' ? 150 : 260;
  await render(key, w, 58, button(w, 58, tone));
}
await render(
  'rack',
  702,
  120,
  frame(702, 120, 'sun') + rect(702, 120, 13, 17, 'url(#silk)', '#ffcd4e', 1).replace('<rect ', '<rect opacity=".45" '),
);
await render(
  'stats',
  460,
  66,
  rect(460, 66, 1, 15, '#f7dfa3', '#eab85b', 2) +
    rect(460, 66, 4, 12, 'none', '#fff4ca', 2) +
    '<path d="M154 12 V54 M306 12 V54" stroke="#d39749" stroke-width="1.5"/>',
);
await render('line', 450, 16, mirrored(225, 8, 1, '<path d="M0 7 L-7 0 L0 -7 L7 0 Z M14 0 L29 -3 L218 0 L29 3 Z" fill="#d29539"/>'));
await render(
  'focus',
  100,
  120,
  group(
    0,
    20,
    1,
    1,
    rect(100, 100, 3, 22, 'none', '#703316', 6) + rect(100, 100, 4, 22, 'none', '#fff047', 5) + rect(100, 100, 8, 18, 'none', '#fff9d2', 3),
  ) +
    '<path d="M34 6 H66 L50 22 Z" fill="#ffcb24" stroke="#762c12" stroke-width="4" stroke-linejoin="round"/><path d="M37 8 H63 L50 17 Z" fill="#fff58e"/>',
);
const orb =
  '<circle cx="34" cy="34" r="31" fill="url(#gold)" stroke="#773812" stroke-width="4"/><circle cx="34" cy="34" r="25" fill="url(#jade)" stroke="#fff3ae" stroke-width="2"/>';
for (const [key, d] of [
  ['left', 1],
  ['right', -1],
])
  await render(
    key,
    68,
    68,
    orb +
      group(
        34,
        34,
        d,
        1,
        '<path d="M7 -14 L-10 0 L7 14" fill="none" stroke="#fff3b5" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>',
      ),
  );
await render('petal', 24, 24, '<path d="M4 20 Q0 7 12 3 L13 7 L19 4 Q24 16 4 20" fill="url(#peach)" stroke="#ffeed7"/>');
// Bake the glow, facets and glint into one sprite per XP tier for crowded battles.
for (const [tier, light, core, shade] of [
  ['blue', '#73faff', '#069bff', '#163ca9'],
  ['jade', '#beff78', '#12e7a3', '#007458'],
  ['violet', '#ffafff', '#c451ff', '#5617ba'],
]) {
  await render(
    'xp-' + tier,
    48,
    48,
    `<defs>
       ${gradient('facet', '#ffffff', light, core, shade)}
       <radialGradient id="halo"><stop stop-color="${light}"/><stop offset=".55" stop-color="${core}" stop-opacity=".7"/>
       <stop offset="1" stop-color="${core}" stop-opacity="0"/></radialGradient>
     </defs>
     <ellipse cx="24" cy="43" rx="11" ry="3.2" fill="#18102b" opacity=".45"/>
     <circle cx="24" cy="24" r="24" fill="url(#halo)"/>
     <path d="M24 5L37 15V26L24 42L11 26V15Z" fill="#fff3b1" stroke="#372348" stroke-width="2.5" stroke-linejoin="round"/>
     <path d="M24 7L35 16V25L24 39L13 25V16Z" fill="url(#facet)"/>
     <path d="M24 7L30 18L35 16V25L24 39L29 25L30 18Z" fill="${shade}"/>
     <path d="M13 16L19 18L20 26L24 39L13 25Z" fill="${light}"/>
     <path d="M24 7L19 18L13 16Z" fill="white"/>
     <path d="M19 18L30 18L24 27Z" fill="${core}"/>
     <path d="M13 25L24 27L35 25L24 35Z" fill="${light}" opacity=".61"/>
     <path d="M17 8Q18 15 25 16Q18 17 17 24Q16 17 9 16Q16 15 17 8" fill="white"/>`,
  );
}
await render('hud', 354, 98, rect(354, 98, 3, 27, 'url(#night)', '#72310e', 6) + rect(354, 98, 4, 25, 'none', 'url(#gold)', 3));
await render('plaque', 312, 58, rect(312, 58, 3, 24, 'url(#night)', '#713413', 5) + rect(312, 58, 4, 22, 'none', 'url(#gold)', 3));
await render('tip', 680, 48, rect(680, 48, 2, 21, 'url(#night)', '#ffc863', 2));
await render(
  'heart',
  44,
  44,
  '<path d="M22 39 C-18 11 12 -3 22 12 C32 -3 62 11 22 39" fill="url(#fire)" stroke="#972814" stroke-width="3"/><ellipse cx="13" cy="15" rx="5" ry="3" fill="#ffe5d1" transform="rotate(-33 13 15)"/>',
);
// The seal stays readable at battle scale. Its leading edge points along local +X.
for (const golden of [false, true]) {
  const edge = golden ? '#ffed72' : '#ff7459';
  const paper = golden ? 'url(#gold)' : '#f9d996';
  const ink = golden ? '#763104' : '#b41127';
  const glow = golden ? '#ffc000' : '#f73d30';
  await render(
    golden ? 'talisman-gold' : 'talisman',
    128,
    84,
    '<radialGradient id="flare"><stop stop-color="' +
      glow +
      '"/><stop offset="1" stop-color="' +
      glow +
      '" stop-opacity="0"/></radialGradient>' +
      '<ellipse cx="69" cy="42" rx="59" ry="41" fill="url(#flare)"/>' +
      '<path d="M3 15L85 33V52L2 65L29 45L12 39L36 31Z" fill="' +
      glow +
      '" opacity=".55"/>' +
      '<path d="M6 21L65 30L61 37ZM9 61L52 44L58 53Z" fill="' +
      edge +
      '"/>' +
      '<g transform="translate(73 42) rotate(90)">' +
      '<path d="M-23 -37L20 -38Q28 -4 20 39L-22 39Q-13 0 -23 -37" fill="' +
      paper +
      '" stroke="' +
      ink +
      '" stroke-width="4"/>' +
      '<path d="M-20 -34L17 -35Q24 -4 18 36L-19 36Q-11 0 -20 -34Z" fill="none" stroke="#fff9cc" stroke-width="2"/>' +
      '<path d="M-11 -23L0 -29L12 -23 M-10 -17H11 M0 -25L3 6L-8 17L11 13L0 28 M-10 -8L-1 -2L12 -9 M-9 1L10 6" stroke="' +
      ink +
      '" fill="none" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M-11 21L-6 26L-11 31L-16 26Z" fill="' +
      ink +
      '"/></g>' +
      (golden ? '<path d="M95 0L98 13L110 16L98 19L95 32L92 19L80 16L92 13Z" fill="#ffffe8"/>' : ''),
  );
}
await bakeSmoke(file);
await bakeUltimates(file);
copyFileSync(assets + '/ui/logo.png', file('logo'));
copyFileSync('unreal/Art/peach-garden.png', file('garden'));
for (const name of readdirSync(assets + '/icons').filter((n) => n.endsWith('.png'))) {
  if (!activeArt(name.slice(0, -4))) continue;
  await sharp(assets + '/icons/' + name)
    .resize(152, 152, { fit: 'contain', background: '#0000' })
    .toFile(out + '/' + name);
}
// Render the same saber and spirit art as the battle scene.
for (const [key, source, tint] of [
  ['sky-halberd', 'sky-halberd', '#313388'],
  ['thunder-halberd', 'sky-halberd', '#a10f21'],
  ['ultimate-lu-bu', 'ui-storm-0', '#210827'],
  ['tiger-saber', 'tiger-saber', '#8b2314'],
  ['blazing-tiger', 'tiger-saber', '#d25208'],
  ['ultimate-sun-jian', 'ui-tiger-0', '#4f1128'],
  ['seven-star-sword', 'seven-star-sword', '#663591'],
  ['celestial-phoenix', 'seven-star-sword', '#0961ce'],
  ['ultimate-cao-cao', 'ui-azure-0', '#162e67'],
]) {
  const icon = await sharp(out + '/' + source + '.png')
    .trim()
    .resize(135, 135, { fit: 'contain', background: '#0000' })
    .png()
    .toBuffer();
  await sharp(svg(76, 76, rect(76, 76, 2, 19, tint, 'url(#gold)', 4)))
    .composite([{ input: icon, left: 9, top: 9 }])
    .toFile(out + '/icon-' + key + '.png');
}
const crops = {
  'guan-yu': [418, 156, 238, '#14795d'],
  'zhang-fei': [428, 155, 252, '#ac492e'],
  'liu-bei': [441, 122, 200, '#287551'],
  'zhao-yun': [452, 149, 196, '#197c8b'],
  'ma-chao': [420, 169, 280, '#a03146'],
  'huang-zhong': [422, 176, 266, '#cc6620'],
  'lu-bu': [432, 146, 214, '#6e1129'],
  'sun-jian': [432, 143, 208, '#98211b'],
  'cao-cao': [432, 144, 208, '#65398e'],
  'zhuge-liang': [440, 135, 198, '#208460'],
};
async function cropPortrait(key, golden) {
  const [cx, cy, w, colour] = crops[key];
  const frame = rect(96, 96, 2, 18, 'url(#gold)', '#602718', 4) + rect(96, 96, 6, 14, colour, '#fff2b3', 2);
  const tile = await sharp(out + (golden ? '/ui-gold-char-' : '/char-') + key + '.png')
    .extract({ left: cx - w / 2, top: cy - w / 2, width: w, height: w })
    .resize(166, 166)
    .png()
    .toBuffer();
  const portrait = await sharp(tile)
    .composite([{ input: svg(83, 83, rect(83, 83, 0, 10, '#fff')), blend: 'dest-in' }])
    .png()
    .toBuffer();
  await sharp(svg(96, 96, frame))
    .composite([{ input: portrait, left: 13, top: 13 }])
    .png()
    .toFile(file((golden ? 'gold-face-' : 'face-') + key));
}
for (const key of roster) {
  await cropPortrait(key, false);
  await cropPortrait(key, true);
}
console.log('Generated garden, interface ornaments, roster portraits and combat icons.');
