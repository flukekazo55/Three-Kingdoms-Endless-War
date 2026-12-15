import * as T from 'three';
import { Forms, unit } from './forms';

const jade = 0x0cc774,
  pine = 0x006354,
  mint = 0x72ffb1,
  gold = 0xffbf36,
  ivory = 0xfff6bd;
const ink = 0x0a2731;
const metres = unit * 0.002;
function finish(s) {
  return s.finish().scale(metres, metres, metres);
}

function head() {
  const s = new Forms([0, 0, 0]);
  s.oval(pine, 0, -12, -49, 123, 108, 130, 0, 24);
  s.oval(jade, 0, -15, 13, 114, 96, 115, 0, 24);
  // Open mouth, tongue and a broad, rounded muzzle.
  s.oval(pine, 0, 74, 103, 80, 34, 102, 0, 22);
  s.oval(0x6a1636, 0, 45, 139, 72, 49, 61);
  s.oval(0xfa5960, 0, 71, 169, 49, 11, 32);
  s.oval(jade, 0, 2, 112, 70, 55, 86);
  s.oval(mint, 0, 10, 175, 84, 34, 47);
  for (const side of [-1, 1]) {
    const P = (x, y, z, r) => [side * x, y, z, r];
    const stroke = (color, points) => s.stroke(color, points, 1, 12, 3);
    // Curved antlers and swept mane.
    stroke(gold, [P(61, -68, -29, 26), P(98, -126, -78, 20), P(133, -144, -148, 14), P(148, -198, -202, 0.1)]);
    stroke(ivory, [P(104, -130, -87, 13), P(95, -164, -114, 9), P(105, -191, -122, 0.1)]);
    for (let i = 0; i < 4; i++) {
      const y = -83 + i * 44;
      stroke(i % 2 ? 0x00a47b : 0x36df92, [
        P(75, y + 14, 10, 38),
        P(119, y, -48, 33),
        P(149, y - 15, -93, 18),
        P(182 - i * 14, y - 46, -174, 0.2),
      ]);
      stroke(mint, [P(103, y, 0, 8), P(139, y - 17, -64, 9), P(157, y - 31, -105, 0.2)]);
    }
    s.oval(ink, side * 68, -20, 86, 41, 35, 29, -side * 0.41, 22);
    s.oval(0xffdc50, side * 68, -17, 99, 33, 26, 24, -side * 0.4);
    s.oval(ink, side * 66, -17, 118, 11, 22, 9);
    s.oval(0xffffff, side * 73, -26, 125, 6, 8, 6);
    stroke(0x008459, [P(16, -30, 107, 13), P(62, -59, 106, 27), P(108, -73, 65, 22), P(136, -110, 0, 0.1)]);
    stroke(mint, [P(11, -42, 119, 8), P(60, -67, 121, 14), P(114, -87, 64, 0.2)]);
    s.oval(pine, side * 39, -1, 211, 16, 10, 7, -side * 0.45);
    stroke(ivory, [P(56, 30, 180, 13), P(58, 54, 185, 8), P(62, 71, 174, 0.1)]);
    stroke(ivory, [P(49, 82, 174, 9), P(51, 68, 184, 0.1)]);
    stroke(gold, [P(64, 13, 191, 7), P(107, 34, 176, 6), P(165, 19, 117, 5), P(198, 22, 24, 4), P(213, 59, -33, 0.1)]);
    stroke(0x3bebae, [P(58, 69, 81, 22), P(89, 99, 29, 17), P(116, 102, -30, 11), P(138, 81, -91, 0.1)]);
  }
  s.oval(gold, 0, -79, 83, 30, 42, 24, 0, 8);
  s.oval(0x19fbb0, 0, -79, 100, 18, 30, 15, 0, 6);
  s.stroke(mint, [
    [0, 93, 135, 18],
    [0, 123, 104, 14],
    [0, 143, 57, 8],
    [0, 139, -29, 0.1],
  ]);
  return finish(s);
}

function coil() {
  const s = new Forms([0, 0, 0]);
  s.oval(0x009061, 0, 0, 0, 83, 81, 115);
  s.oval(0xffd267, 0, 40, 0, 68, 48, 107);
  s.oval(jade, 0, -13, 10, 87, 68, 94);
  s.stroke(mint, [
    [0, -58, 33, 22],
    [0, -91, -12, 15],
    [0, -108, -81, 0.1],
  ]);
  for (const d of [-1, 1]) {
    s.stroke(0x93ffb1, [
      [75 * d, 14, 46, 4],
      [78 * d, -22, 12, 8],
      [50 * d, -66, -27, 4],
      [0, -79, -47, 0.1],
    ]);
  }
  return finish(s);
}

export function jadeDragon() {
  const crest = head(),
    scale = coil();
  return [crest, ...Array(11).fill(scale)];
}

// Game clients use the same sculpt from eight directions, with independently
// moving coils. No full animation sheets or per-frame downloads are needed.
export async function bakeDragon(renderer, parts, key) {
  const serpent = key === 'imugi';
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-0.52, 0.52, 0.52, -0.52, 0.01, 12);
  camera.position.z = 4;
  const light = new T.DirectionalLight(0xffecd5, 2.3);
  light.position.set(-4, 7, 6);
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.69,
    side: T.DoubleSide,
    emissive: serpent ? 0x240105 : 0x002219,
  });
  const mesh = new T.Mesh(parts[0], material);
  scene.add(mesh, light, new T.HemisphereLight(0xf4ffff, 0xc7dfd7, 1.8));
  const size = new T.Vector2();
  renderer.getSize(size);
  renderer.setSize(384, 384, false);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 384;
  const c = canvas.getContext('2d');
  for (let i = 0; i <= 8; i++) {
    if (i === 8) {
      mesh.geometry = parts[1];
      mesh.scale.setScalar(1.8);
    }
    mesh.rotation.set(0.19, Math.PI / 2 - (i * Math.PI) / 4, 0, 'XYZ');
    renderer.render(scene, camera);
    c.clearRect(0, 0, 384, 384);
    c.shadowColor = serpent ? '#ff221a' : '#14ffc4';
    c.shadowBlur = 26;
    c.drawImage(renderer.domElement, 0, 0);
    c.shadowBlur = 0;
    c.drawImage(renderer.domElement, 0, 0);
    await window.writeAsset('ui-' + key + '-' + (i === 8 ? 'coil' : i) + '.png', canvas.toDataURL().split(',')[1]);
  }
  renderer.setSize(size.x, size.y, false);
  material.dispose();
}
