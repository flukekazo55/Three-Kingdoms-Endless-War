import sharp from 'sharp';

// Row order in Art/blessings.png. Keep the atlas independent of catalogue indices.
const equipment = ['green-dragon-blade', 'serpent-spear', 'phoenix-twin-swords', 'dragon-spear'];
const passives = ['war-drum', 'swift-horse', 'iron-armor', 'jade-seal', 'art-of-war', 'banner', 'ginseng', 'lodestone'];
const props = ['feather-fan', 'seven-star-sword', 'tiger-saber', 'sky-halberd'];
const items = [...equipment, ...passives, 'heal', ...props];
export const choiceIcon = (id) => (items.includes(id) ? 'ui-choice-' + id : null);

function medallion(light, dark) {
  const rays = Array.from({ length: 18 }, (_, i) => '<path transform="rotate(' + 20 * i + ')" d="M0 0L-7 -43H4Z"/>').join('');
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="432" height="240" viewBox="-108 -60 216 120">
    <defs>
      <linearGradient id="gold" x2="0" y2="1">
        <stop stop-color="#fffcbb"/><stop offset=".22" stop-color="#ffbc38"/><stop offset=".54" stop-color="#ffef9e"/>
        <stop offset=".74" stop-color="#ce640b"/><stop offset="1" stop-color="#ffd85a"/>
      </linearGradient>
      <radialGradient id="enamel" cy=".75" r=".75">
        <stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/>
      </radialGradient>
      <radialGradient id="shadow"><stop stop-color="#944323" stop-opacity=".48"/><stop offset="1" stop-color="#984113" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cy="49" rx="65" ry="10" fill="url(#shadow)"/>
    <circle cy="2" r="49" fill="url(#gold)" stroke="#904018" stroke-width="1.7"/>
    <circle cy="2" r="44" fill="url(#enamel)" stroke="#8e4215" stroke-width="1.5"/>
    <g transform="translate(0 2)" fill="#fff4a8" opacity=".14">${rays}</g>
    <circle cy="2" r="42" fill="none" stroke="#fff1ae" stroke-width="1.2"/>
  </svg>`);
}

export async function bakeBlessings(file) {
  const atlas = sharp('unreal/Art/blessings.png');
  const { width, height } = await atlas.metadata();
  // Round absolute cell edges because the sheet dimensions are not divisible by four.
  async function tile(index, size, flip = false) {
    const x = index % 4,
      y = Math.floor(index / 4);
    const left = Math.round((x * width) / 4),
      top = Math.round((y * height) / 4);
    const cell = atlas.clone().extract({
      left,
      top,
      width: Math.round(((x + 1) * width) / 4) - left,
      height: Math.round(((y + 1) * height) / 4) - top,
    });
    // Mirror the extracted decoration, not the full source sheet.
    return sharp(await cell.png().toBuffer())
      .flop(flip)
      .resize(size, size)
      .png()
      .toBuffer();
  }
  const stars = await tile(14, 49);
  const clouds = [await tile(13, 88), await tile(13, 88, true)];
  const flowers = [await tile(15, 88), await tile(15, 88, true)];
  const gear = medallion('#c486ff', '#41255f');
  const passive = medallion('#65e5b6', '#074c51');
  const heal = medallion('#ffc95e', '#ae2b43');
  for (const [index, id] of items.entries()) {
    const rendered = props.includes(id);
    const isGear = equipment.includes(id) || rendered;
    const ornament = id === 'heal' ? flowers : clouds;
    const size = isGear ? 228 : 208;
    await sharp(isGear ? gear : id === 'heal' ? heal : passive)
      .composite([
        { input: ornament[0], left: 48, top: 122 },
        { input: ornament[1], left: 296, top: 122 },
        { input: stars, left: 71, top: 48 },
        { input: stars, left: 312, top: 45 },
        {
          input: rendered
            ? await sharp('unreal/Content/Runtime/' + id + '.png')
                .trim()
                .resize(size, size, { fit: 'contain', background: '#0000' })
                .png()
                .toBuffer()
            : await tile(index, size),
          left: (432 - size) / 2,
          top: (240 - size) / 2 - 4,
        },
      ])
      .png({ palette: true, colours: 256, effort: 7 })
      .toFile(file('choice-' + id));
  }
}
