import * as T from 'three';
import { actor, light, portraitCamera } from '../actors';
import { pose } from './general';
import { unit } from './forms';
import { ambient } from './occlusion';

export async function renderViews(hero) {
  const guan = hero === 'guan-yu';
  const scene = new T.Scene();
  light(scene);
  const { model } = actor(scene, 'char-' + hero, 1, ambient);
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  const px = model.costume.scale / unit;
  const camera = portraitCamera();
  const { floor } = model.portraitRig;
  Object.assign(camera, { left: -544 * px, right: 542 * px, top: floor * px, bottom: (floor - 1448) * px });
  camera.rotation.x = 0;
  camera.updateProjectionMatrix();
  camera.position.z = 300;
  renderer.setSize(1086, 1448, false);
  const canvas = document.createElement('canvas');
  canvas.width = 1086;
  canvas.height = 1448;
  const ctx = canvas.getContext('2d');
  for (const [key, yaw] of [
    ['front', 0],
    ['turn', hero === 'liu-bei' ? 0.72 : -0.78],
    ['back', Math.PI],
  ]) {
    pose(model, { yaw, stride: 0, gait: 0, x: 0, z: 0 }, 0, false, 10, 0, false, true, true);
    model.flush();
    renderer.render(scene, camera);
    const g = ctx.createRadialGradient(510, 772, 130, 510, 772, 890);
    g.addColorStop(0, guan ? '#fffafa' : '#ffffff');
    g.addColorStop(1, guan ? '#efe3e2' : '#fafafa');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1086, 1448);
    for (const [x, y, w, h, c] of [
      [523, floor - (guan ? 18 : 15), 503, 44, '#47201aa6'],
      [guan ? 318 : hero === 'liu-bei' ? 341 : 365, floor - (guan ? 4 : 5), 144, 17, '#250b0888'],
      [756, floor - (guan ? 4 : 5), 142, 17, '#250b0888'],
    ]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(w, h);
      const shadow = ctx.createRadialGradient(0, 0, 0.01, 0, 0, 1);
      shadow.addColorStop(0, c);
      shadow.addColorStop(1, '#57332a00');
      ctx.fillStyle = shadow;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
    ctx.drawImage(renderer.domElement, 0, 0);
    await window.capture(key, canvas.toDataURL().split(',')[1]);
  }
  renderer.dispose();
}
