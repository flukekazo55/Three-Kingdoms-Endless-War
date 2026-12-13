import { Rng } from '@tks/shared';
import { CanvasTexture, SRGBColorSpace } from 'three';

/** Paint the stonework once. The gaps at the edge expose the original paths and grass. */
export function courtyard(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1536;
  canvas.height = 960;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(1.5, 1.5);
  ctx.translate(512, 320);
  const rng = new Rng(736);
  const stones = ['#586474', '#657488', '#637381', '#566d80', '#617587', '#626e81', '#566878'];
  for (let row = -10; row <= 12; row++) {
    const y = row * 23;
    for (let col = -11; col <= 10; col++) {
      const x = col * 44 + (row % 2) * 22;
      const edge = Math.max(Math.abs(x + 22) - 425, Math.abs(y - 12) - 226, Math.abs(x + 22) + Math.abs(y - 12) - 562);
      if (edge > rng.range(-14, 20) && !(x > 300 && y >= 46 && y <= 115)) continue;
      const curb = row === 9 || row === -7 || col === -9 || col === 8;
      ctx.fillStyle = '#304254';
      ctx.fillRect(x, y, 44.2, 23.2);
      ctx.fillStyle = curb ? '#ba9369' : '#849099';
      ctx.beginPath();
      ctx.roundRect(x + 0.4, y + 0.3, 43.1, 21.8, rng.range(1, 4));
      ctx.fill();
      ctx.fillStyle = curb ? '#465869' : stones[Math.floor(rng.next() * stones.length)]!;
      ctx.beginPath();
      ctx.roundRect(x + 1.2, y + 1.6, 42, 20.4, rng.range(1, 4));
      ctx.fill();
      for (let j = 0; j < 14; j++) {
        ctx.fillStyle = j % 2 ? '#ffedf013' : '#1c25401f';
        ctx.fillRect(x + rng.range(2, 38), y + rng.range(2, 21), rng.range(1, 5), 0.8);
      }
    }
  }

  ctx.translate(0, 24);
  const gold = '#d8ae75';
  const bronze = '#aa8053';
  ctx.beginPath();
  ctx.arc(0, 0, 161, 0, 2 * Math.PI);
  ctx.fillStyle = '#172f41a6';
  ctx.fill();
  for (const [radius, width, color] of [
    [164, 2, bronze],
    [151, 21, gold],
    [151, 17, '#234751'],
    [135, 1.4, gold],
    [89, 2, bronze],
    [70, 5, '#233e51'],
    [67, 1.5, gold],
    [43, 1, bronze],
  ] as const) {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  const scroll = new Path2D('M -10 146 H 4 V 152 H 0 V 149 H -5 V 156 H 10 V 146');
  const foil = new Path2D('M 0 65 Q -2 92 -22 112 Q -10 116 0 132 Q 10 116 22 112 Q 2 92 0 65 Z');
  const leaf = new Path2D('M 0 92 L -7 112 L 0 123 L 7 112 Z');
  for (let i = 0; i < 48; i++) {
    ctx.rotate(Math.PI / 24);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.45;
    ctx.stroke(scroll);
    if (i % 3 !== 2) continue;
    ctx.fillStyle = i % 2 ? '#315962' : '#36485e';
    ctx.strokeStyle = i % 2 ? gold : bronze;
    ctx.fill(foil);
    ctx.stroke(foil);
    ctx.fillStyle = i % 2 ? gold : bronze;
    ctx.fill(leaf);
  }
  // A few windblown petals gather in the lee of the market stalls.
  for (let i = 0; i < 145; i++) {
    const side = i % 2 ? 1 : -1;
    const x = side * rng.range(164, 411);
    const y = rng.range(-164, 175);
    ctx.fillStyle = i % 3 ? '#efa4acb0' : '#ffdfbf9e';
    ctx.beginPath();
    ctx.ellipse(x, y, rng.range(1, 3.5), 1.3, rng.range(0, Math.PI), 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
