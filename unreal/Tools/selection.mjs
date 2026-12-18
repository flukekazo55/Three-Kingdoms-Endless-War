// The cabinet art stays separate from the live labels, boss and general sprites.
export async function bakeSelection({ render, gradient, group, mirrored, blossom, curled, frame }) {
  const rays = (x, y) =>
    '<g fill="#fff8b9" opacity=".14">' +
    Array.from(
      { length: 20 },
      (_, i) => '<path transform="translate(' + x + ' ' + y + ') rotate(' + 18 * i + ')" d="M0 0 L-21 -330 H21Z"/>',
    ).join('') +
    '</g>';
  const cloud = '<path fill="#fff5c9" d="M-112 2 Q-94 -6 -64 -5 Q-46 -29 -22 -13 C-8 -55 63 -47 55 -8 Q96 -7 113 2Z"/>';
  const mountain =
    '<path d="M-5 310 V155 L19 120 L42 135 L61 124 L95 178 L128 168 L151 184 L186 142 L218 188 L274 205 L308 181 L335 189 L380 98 L407 151 L434 138 L481 94 L509 129 V310Z"/>';
  const base = '<ellipse cx="0" cy="0" rx="108" ry="12" fill="#200e28" opacity=".33"/>';
  const flowers = Array.from({ length: 36 }, (_, i) => {
    const x = 5 + ((i * 17) % 128),
      y = 44 + 0.58 * x + 32 * Math.sin(i * 7.6);
    const k = 0.21 + 0.25 * (1 + Math.cos(i * 9.3));
    return group(x, y, k, k, blossom);
  }).join('');
  const garden = '<path d="M0 244 Q60 175 25 92 Q87 124 159 109 Q67 94 0 21Z" fill="#753a36"/>' + flowers;
  const pagoda =
    '<path fill="#973b2c" d="M-26 0 H26 V110 H-26Z"/>' +
    '<path stroke="#f6b75d" stroke-width="4" d="M-18 0V95 M-6 0V95 M6 0V95 M18 0V95"/>' +
    [1, 0]
      .map((j) =>
        group(
          0,
          38 * j,
          1 + 0.32 * j,
          1,
          '<path d="M-48 12 Q-24 11 0 -26 Q24 11 48 12 L32 18 H-32Z" fill="#431f38" stroke="#ffba50" stroke-width="2"/>',
        ),
      )
      .join('') +
    '<path d="M0 -22 V-77" stroke="#51243a" stroke-width="3"/><path d="M2 -76 Q26 -77 32 -64 L40 -55 L33 -56 Q29 -60 2 -55Z" fill="#c32720"/>';
  const fortress =
    group(60, 163, 0.94, 1, pagoda) +
    group(141, 182, 0.6, 0.6, pagoda) +
    '<path d="M0 221 H25 V234 H40 V221 H66 V234 H81 V221 H108 V234 H122 V221 H148 V234 H163 V221 H250 V308 H0Z" fill="#472544" stroke="#ffac57" stroke-width="3"/>';
  for (const keep of [false, true]) {
    const sky = keep ? ['#74295b', '#ea674c', '#ffcd67'] : ['#339ed4', '#9be7f3', '#fff6bc'];
    const floor = keep ? ['#a23737', '#4e1834', '#27132f'] : ['#59934f', '#045a59', '#083743'];
    await render(
      keep ? 'map-keep' : 'map-garden',
      500,
      440,
      '<defs>' +
        gradient('sky', ...sky) +
        gradient('earth', ...floor) +
        '<clipPath id="view"><rect x="12" y="12" width="476" height="416" rx="17"/></clipPath></defs>' +
        frame(500, 440, 'night', 30) +
        '<g clip-path="url(#view)">' +
        '<rect width="500" height="310" fill="url(#sky)"/>' +
        '<circle cx="309" cy="117" r="87" fill="#fff1b6" opacity=".84"/>' +
        '<g opacity=".68">' +
        group(77, 94, 0.85, 0.79, cloud) +
        group(442, 72, 1.15, 0.91, cloud) +
        '</g>' +
        '<g fill="' +
        (keep ? '#803458' : '#508ca6') +
        '" opacity=".48">' +
        mountain +
        group(501, 87, -1, 0.8, mountain) +
        '</g>' +
        mirrored(250, 0, 1, group(-250, 0, 1, 1, keep ? fortress : garden)) +
        '<path d="M0 236 Q250 292 500 236 V440 H0Z" fill="url(#earth)"/>' +
        rays(250, 175) +
        group(250, 284, 1, 1, base) +
        '<path d="M0 265 Q250 342 500 265 V440 H0Z" fill="url(#earth)" stroke="url(#gold)" stroke-width="6"/>' +
        mirrored(250, 328, 1, group(127, 0, 1.37, 1.37, curled)) +
        '<rect x="17" y="17" width="466" height="406" rx="14" stroke="#ffe390" stroke-width="2" fill="none"/></g>' +
        '<circle cx="48" cy="48" r="31" fill="url(#gold)" stroke="#632712" stroke-width="3"/><circle cx="48" cy="48" r="26" fill="url(#night)"/>',
    );
  }
  for (const [name, light, mid, dark] of [
    ['shu', '#a5ed68', '#128553', '#053b31'],
    ['wei', '#85e2ff', '#2458b4', '#121e5b'],
    ['wu', '#ffcb54', '#d64424', '#6c1125'],
    ['independent', '#f4a3eb', '#7e3aa6', '#351549'],
  ]) {
    const silk = 'M16 20 H268 V398 Q205 415 142 464 Q79 415 16 398Z';
    await render(
      'banner-' + name,
      284,
      470,
      '<defs>' +
        gradient('dye', dark, mid, dark) +
        '<radialGradient id="lit"><stop stop-color="#fff5b5"/><stop offset=".6" stop-color="' +
        light +
        '"/><stop offset="1" stop-color="' +
        mid +
        '" stop-opacity="0"/></radialGradient>' +
        '<clipPath id="cloth"><path d="' +
        silk +
        '"/></clipPath></defs>' +
        '<path d="' +
        silk +
        '" fill="url(#dye)" stroke="#491622" stroke-width="9"/>' +
        '<g clip-path="url(#cloth)"><path d="' +
        silk +
        '" fill="url(#silk)" opacity=".16"/>' +
        '<circle cx="142" cy="217" r="138" fill="url(#lit)"/>' +
        '<circle cx="142" cy="217" r="111" stroke="#ffe897" stroke-width="3" fill="none" opacity=".6"/>' +
        '<circle cx="142" cy="217" r="104" stroke="#ffe897" stroke-dasharray="8 5" stroke-width="4" fill="none" opacity=".55"/>' +
        group(142, 215, 0.39, 0.39, rays(0, 0)) +
        group(142, 330, 0.81, 0.9, base) +
        '<path d="M16 20 H268 V92 Q142 121 16 92Z" fill="' +
        dark +
        '" stroke="url(#gold)" stroke-width="3"/>' +
        mirrored(142, 344, 1, group(54, 0, 0.93, 1.07, curled)) +
        '<path d="M26 20 V389 Q89 409 142 451 Q195 409 258 389 V20" fill="none" stroke="#f3c66a" stroke-width="2"/></g>' +
        '<path d="' +
        silk +
        '" fill="none" stroke="url(#gold)" stroke-width="5"/>' +
        '<rect x="2" y="10" width="280" height="17" rx="7" fill="url(#gold)" stroke="#632311" stroke-width="3"/>' +
        mirrored(
          142,
          18,
          1,
          '<path d="M76 -12H105V16H76Z" fill="url(#wood)" stroke="#ffd564" stroke-width="2"/><circle cx="126" r="13" fill="url(#gold)" stroke="#853913" stroke-width="2"/>',
        ) +
        '<path d="M142 94 l12 12 -12 12 -12 -12Z M142 423 l10 10 -10 10 -10 -10Z" fill="url(#gold)" stroke="#923219" stroke-width="2"/>',
    );
  }
  await render(
    'padlock',
    34,
    36,
    '<path d="M8 17V12 A9 9 0 0 1 26 12V17" fill="none" stroke="#ffe39a" stroke-width="5"/>' +
      '<rect x="2" y="14" width="30" height="21" rx="5" fill="url(#gold)" stroke="#a6571b" stroke-width="2"/>' +
      '<path fill="#622e25" d="M14 24a4 4 0 1 1 6 0l1 6h-8Z"/>',
  );
}
