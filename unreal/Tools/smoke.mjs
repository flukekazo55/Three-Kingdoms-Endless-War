import sharp from 'sharp';

// Bake the lit surface of overlapping billows once. Both renderers can then
// move and fade the same small, transparent sprites without a particle shader.
function cloud(phase) {
  const n = 192;
  const pixels = Buffer.alloc(n * n * 4);
  const height = new Float32Array(n * n);
  const lobes = [[0, 0, 0.56]];
  for (let i = 0; i < 9; i++) {
    const a = phase + (i * Math.PI * 2) / 9;
    const d = 0.43 + 0.06 * Math.sin(5 * a);
    lobes.push([d * Math.cos(a), d * Math.sin(a), 0.34 + 0.09 * Math.cos(3 * a + phase)]);
  }
  for (let i = 0; i < height.length; i++) {
    let x = ((i % n) + 0.5) / (n / 2) - 1;
    let y = (Math.floor(i / n) + 0.5) / (n / 2) - 1;
    for (let f = 8; f <= 32; f *= 2) {
      x += (0.36 / f) * Math.sin(y * f + phase + 1.4 * Math.sin(x * f));
      y += (0.36 / f) * Math.sin(x * f - phase + 1.4 * Math.cos(y * f));
    }
    let h = -1;
    for (const [cx, cy, radius] of lobes) {
      const z = radius - Math.hypot(x - cx, y - cy);
      // Smooth the seams where two lobes meet.
      h = Math.max(h, z) + (0.25 * Math.max(0, 0.28 - Math.abs(h - z)) ** 2) / 0.28;
    }
    height[i] = h;
  }
  for (let i = n + 1; i < height.length - n - 1; i++) {
    const h = height[i];
    const light = 12 * (height[i + 1] - height[i - 1]) + 19 * (height[i + n] - height[i - n]);
    const v = Math.min(1, Math.max(0, 0.61 + 0.4 * h + light - 0.24 * (Math.floor(i / n) / n)));
    const opacity = Math.min(1, Math.max(0, (h + 0.08) / 0.22));
    pixels[4 * i] = 76 + 178 * v;
    pixels[4 * i + 1] = 78 + 173 * v;
    pixels[4 * i + 2] = 108 + 130 * v;
    pixels[4 * i + 3] = 248 * opacity * opacity * (3 - 2 * opacity);
  }
  return sharp(pixels, { raw: { width: n, height: n, channels: 4 } }).blur(2.9);
}

export async function bakeSmoke(file) {
  await cloud(0.6).png().toFile(file('smoke-puff'));
  await cloud(2.1).png().toFile(file('smoke-wisp'));
  const flare = `<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="-96 -96 192 192">
    <radialGradient id="light"><stop stop-color="#ffffea"/><stop offset=".23" stop-color="#fff4aa"/>
    <stop offset=".5" stop-color="#ffad49" stop-opacity=".58"/><stop offset="1" stop-color="#ff8c33" stop-opacity="0"/></radialGradient>
    <circle r="96" fill="url(#light)"/>
    <path fill="#ffffed" d="M-84 0Q-10 -5 -43 -37Q-6 -10 0 -84Q8 -10 37 -43Q10 -6 84 0Q10 6 43 37Q6 10 0 84Q-6 10 -37 43Q-10 6 -84 0"/>
  </svg>`;
  await sharp(Buffer.from(flare)).png().toFile(file('smoke-flash'));
}
