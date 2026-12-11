// Bake the Taoyuan Fields ground overlay into world-aligned transparent chunks.
import { mkdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const out = new URL('../../packages/game-assets/assets/terrain/', import.meta.url);
const chunkSize = 1024;
const pixels = 512;
const roads = [
  ['M -1790 1250 Q -1540 1130 -1450 925 C -1305 695 -1080 705 -905 502 S -590 230 -355 188 Q -180 147 0 48', 82],
  [
    'M 0 46 C 169 100 266 78 398 58 S 563 192 613 123 Q 665 80 665 27 C 665 -57 733 -73 833 18 S 971 245 1103 295 S 1430 544 1550 672 Q 1720 780 1880 778',
    100,
  ],
  ['M -1200 -1328 C -1040 -1150 -795 -1030 -678 -815 S -525 -579 -355 -473 S -240 -260 -286 -152 Q -235 0 0 46', 72],
  ['M 950 -1478 Q 774 -1323 730 -1120 C 688 -908 491 -831 362 -688 S 206 -440 252 -333 Q 353 -177 398 58', 76],
  ['M 0 46 C 150 244 85 351 3 506 S 69 886 270 1080 Q 383 1188 377 1410', 67],
];
const plots = [
  [-700, 259, -19, 248, 130],
  [-737, 410, -19, 228, 116],
  [535, 227, 20, 289, 147],
  [475, 404, 20, 291, 135],
  [444, 565, 17, 257, 131],
  [-240, 540, -12, 220, 130],
  [-299, 685, -10, 232, 112],
  [1090, 533, 20, 220, 139],
  [-1275, 961, -19, 192, 112],
  [806, -1010, 14, 153, 93],
];
const turf = [
  [-450, -272, 236, 139, '#394f2f'],
  [413, -204, 222, 133, '#516539'],
  [-332, -449, 167, 127, '#3f5735'],
  [245, 469, 203, 175, '#486439'],
  [648, -573, 245, 125, '#415c37'],
  [-933, 182, 282, 171, '#405e3a'],
  [1115, -179, 200, 136, '#435935'],
];
const court =
  'M -367 -88 Q -354 -193 -228 -214 C -116 -274 18 -230 148 -246 Q 287 -259 344 -156 Q 370 -103 354 -32 Q 400 46 336 125 Q 293 209 174 217 Q 45 259 -60 236 Q -201 259 -278 171 Q -395 157 -388 55 Q -412 -19 -367 -88 Z';
const roadStrokes = (extra, color) =>
  roads
    .map(([path, width]) => `<path d="${path}" fill="none" stroke="${color}" stroke-width="${width + extra}" stroke-linecap="round"/>`)
    .join('');
const cropTextures = plots
  .map(
    ([x, y, angle, width, height]) => `
  <g transform="translate(${x} ${y}) rotate(${angle})">
    <rect x="${-width / 2 - 8}" y="${-height / 2 - 8}" width="${width + 16}" height="${height + 16}" rx="21" fill="#394930" opacity=".42"/>
    <rect x="${-width / 2}" y="${-height / 2}" width="${width}" height="${height}" rx="16" fill="#806844" stroke="#a18c5e" stroke-width="4"/>
    <rect x="${-width / 2 + 8}" y="${-height / 2 + 8}" width="${width - 16}" height="${height - 16}" rx="10" fill="url(#crops)"/>
  </g>`,
  )
  .join('');
// Generate a periodic field of fitted stones. Sample the same wrapped points on both sides of each tile.
function cobblestones() {
  const columns = 11;
  const rows = 9;
  const stepX = 43;
  const stepY = 34;
  const width = columns * stepX;
  const height = rows * stepY;
  const tones = ['#c6d4a1', '#d7dfb9', '#cbd6ad', '#d2dcb1', '#b8c89d', '#e0e3bc', '#c2d0a5'];
  const hash = (x, y) => {
    const col = ((x % columns) + columns) % columns;
    const row = ((y % rows) + rows) % rows;
    let result = Math.imul(col + 17, 0x9e3779b1) ^ Math.imul(row + 53, 0x85ebca6b);
    result = Math.imul(result ^ (result >>> 16), 0x7feb352d);
    return (result ^ (result >>> 15)) >>> 0;
  };
  const site = (x, y) => {
    const id = hash(x, y);
    return [stepX * (x + 0.5 + ((id & 255) / 255 - 0.5) * 0.72), stepY * (y + 0.5 + (((id >>> 8) & 255) / 255 - 0.5) * 0.72)];
  };
  const clip = (points, sx, sy, nx, ny) => {
    const dx = nx - sx;
    const dy = ny - sy;
    const midX = (sx + nx) / 2;
    const midY = (sy + ny) / 2;
    const distance = ([x, y]) => (x - midX) * dx + (y - midY) * dy;
    const clipped = [];
    for (let i = 0; i < points.length; i++) {
      const a = points[i];
      const b = points[(i + 1) % points.length];
      const da = distance(a);
      const db = distance(b);
      if (da <= 0) clipped.push(a);
      if (da <= 0 !== db <= 0) {
        const t = da / (da - db);
        clipped.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }
    return clipped;
  };
  const coords = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const midpoint = ([ax, ay], [bx, by]) => [(ax + bx) / 2, (ay + by) / 2];
  const stones = [];
  for (let y = -1; y <= rows; y++) {
    for (let x = -1; x <= columns; x++) {
      const [sx, sy] = site(x, y);
      let cell = [
        [sx - 90, sy - 90],
        [sx + 90, sy - 90],
        [sx + 90, sy + 90],
        [sx - 90, sy + 90],
      ];
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx || dy) cell = clip(cell, sx, sy, ...site(x + dx, y + dy));
        }
      }
      const id = hash(x, y);
      const inset = 0.88 + ((id >>> 16) & 7) / 120;
      cell = cell.map(([px, py]) => [sx + (px - sx) * inset, sy + (py - sy) * inset]);
      const path = `M ${coords(midpoint(cell.at(-1), cell[0]))} ${cell.map((point, i) => `Q ${coords(point)} ${coords(midpoint(point, cell[(i + 1) % cell.length]))}`).join(' ')} Z`;
      stones.push(`<path d="${path}" transform="translate(0.7 1.8)" fill="#738c57" opacity=".66"/>
        <path d="${path}" fill="${tones[id % tones.length]}" stroke="#a8ba83" stroke-width=".9"/>
        <path d="${path}" fill="url(#stone-light)" opacity=".38"/>`);
      if (id % 5 === 0)
        stones.push(`<path d="M ${sx - 4} ${sy - 3} l 4 -2 l 5 2" fill="none" stroke="#9aad7d" stroke-width="1" opacity=".45"/>`);
    }
  }
  return `<linearGradient id="stone-light" x2=".25" y2="1"><stop stop-color="#fffbe3"/><stop offset=".53" stop-color="#f8f6d7" stop-opacity="0"/><stop offset="1" stop-color="#70865a" stop-opacity=".4"/></linearGradient>
    <pattern id="pavers" width="${width}" height="${height}" patternUnits="userSpaceOnUse">
      <rect width="${width}" height="${height}" fill="#8eae6c"/>${stones.join('')}
    </pattern>`;
}

const world = `<defs>
${cobblestones()}
  <pattern id="crops" width="42" height="25" patternUnits="userSpaceOnUse">
    <rect width="42" height="25" fill="#756041"/>
    <path d="M 0 3 H 42 M 0 16 H 42" stroke="#4e4c32" stroke-width="5"/>
    <path d="M 0 6 H 42 M 0 19 H 42" stroke="#8c8150" stroke-width="3"/>
    <path d="M 0 5 l 7 -2 l 5 3 m 6 0 l 7 -3 l 7 2 m 3 12 l 6 -2 M 0 18 l 6 -4 l 7 4 m 5 -1 l 9 -3 l 5 3" stroke="#8e9e4d" stroke-width="3" fill="none" stroke-linecap="round"/>
  </pattern>
  <radialGradient id="grass-edge"><stop stop-color="#fff"/><stop offset=".65" stop-color="#fff" stop-opacity=".65"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
</defs>
${turf.map(([x, y, rx, ry, color]) => `<g transform="translate(${x - rx} ${y - ry}) scale(${rx * 2} ${ry * 2})"><mask id="turf-${x}"><rect width="1" height="1" fill="url(#grass-edge)"/></mask><rect width="1" height="1" fill="${color}" opacity=".55" mask="url(#turf-${x})"/></g>`).join('')}
${cropTextures}
${roadStrokes(24, '#68864e40')}
${roadStrokes(6, '#8ca76b')}
${roadStrokes(-2, 'url(#pavers)')}
<path d="${court}" fill="#7fa464" stroke="#78955e54" stroke-width="23"/>
<path d="${court}" fill="url(#pavers)" stroke="#93ac72" stroke-width="5"/>`;

await mkdir(out, { recursive: true });
for (let cy = -2; cy <= 1; cy++) {
  for (let cx = -2; cx <= 1; cx++) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${pixels}" height="${pixels}" viewBox="${cx * chunkSize} ${cy * chunkSize} ${chunkSize} ${chunkSize}">${world}</svg>`;
    const tile = sharp(Buffer.from(svg));
    const path = fileURLToPath(new URL(`terrain-taoyuan-${cx}-${cy}.png`, out));
    const alpha = (await tile.stats()).channels[3];
    if (alpha.max === 0) await rm(path, { force: true });
    else await tile.png({ palette: true, colours: 128 }).toFile(path);
  }
}
