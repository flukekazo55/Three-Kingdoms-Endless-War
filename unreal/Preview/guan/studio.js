import * as T from 'three';
import { actor, light, portraitCamera, setGoldenHair } from '../actors';
import { pose } from './general';
import { unit } from './forms';
import { restSaber } from '../saber';
import { restZhuge } from '../zhuge/general';
import { ambient } from './occlusion';

export async function renderViews(hero) {
  const guan = hero === 'guan-yu';
  const scene = new T.Scene();
  light(scene);
  const dong = hero === 'dong-zhuo';
  const boss = dong || hero === 'zhang-jiao';
  const longProp = hero === 'sun-jian' || hero === 'lu-bu';
  const saber = hero === 'cao-cao' || longProp;
  const court = hero === 'zhuge-liang' || saber;
  const { model } = actor(scene, (boss ? 'boss-' : 'char-') + hero, 1, ambient);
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
    ...(longProp
      ? [
          ['side', Math.PI / 2],
          ['release', Math.PI / 2],
        ]
      : []),
    ...(court
      ? [
          ['gold', 0],
          ['cast', 0],
          ['tpose', 0],
        ]
      : []),
    ...(dong
      ? [
          ['windup', 0.5],
          ['slam', 0.9],
          ['radial', -0.68],
        ]
      : boss
        ? [
            ['gold', 0],
            ['left', -0.36],
            ['right', 0.36],
          ]
        : []),
  ]) {
    // Keep held props in frame when it turns toward the camera.
    if (court) {
      camera.left = (key === 'turn' ? -722 : -544) * px;
      camera.right = (key === 'turn' ? 482 : 542) * px;
      camera.top = (key === 'turn' ? floor + 152 : floor) * px;
      camera.bottom = (key === 'turn' ? floor - 1454 : floor - 1448) * px;
      if (longProp && (key === 'turn' || key === 'side' || key === 'release')) {
        const thrust = key === 'release' && hero === 'lu-bu';
        camera.left = (key === 'turn' ? -750 : thrust ? -640 : -578) * px;
        camera.right = camera.left + (thrust ? 1900 : 1328) * px;
        camera.top = (floor + (thrust ? 560 : 210)) * px;
        camera.bottom = camera.top - (thrust ? 2533 : 1770) * px;
      }
      camera.updateProjectionMatrix();
    }
    if (dong) {
      const wide = key === 'windup' || key === 'slam' || key === 'radial';
      camera.left = (wide ? -920 : key === 'back' ? -565 : -746) * px;
      camera.right = (wide ? 860 : key === 'back' ? 746 : 565) * px;
      camera.top = (wide ? 1790 : 1536) * px;
      camera.bottom = camera.top - ((camera.right - camera.left) * 4) / 3;
      camera.updateProjectionMatrix();
    }
    const right = key === 'right' || key === 'radial';
    if (!dong && (boss || court)) setGoldenHair(model, right || key === 'gold');
    if (key === 'tpose') (saber ? restSaber : restZhuge)(model);
    else
      pose(
        model,
        { yaw, stride: 0, gait: 0, x: 0, z: 0 },
        0,
        false,
        key === 'windup'
          ? 0.26
          : key === 'radial' || key === 'slam'
            ? 0.39
            : right || key === 'left' || key === 'cast' || key === 'release'
              ? 0.26
              : 10,
        yaw,
        right,
        true,
        true,
      );
    model.flush();
    renderer.render(scene, camera);
    const g = ctx.createRadialGradient(510, 772, 130, 510, 772, 890);
    g.addColorStop(0, guan ? '#fffafa' : '#ffffff');
    g.addColorStop(1, guan ? '#efe3e2' : '#fafafa');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1086, 1448);
    for (const [x, y, w, h, c] of [
      [523, floor - (guan ? 18 : 15), 503, 44, '#47201aa6'],
      [court ? 422 : guan ? 318 : hero === 'liu-bei' ? 341 : 365, floor - (guan ? 4 : 5), 144, 17, '#250b0888'],
      [court ? 664 : 756, floor - (guan ? 4 : 5), 142, 17, '#250b0888'],
    ]) {
      ctx.save();
      if (longProp || dong) {
        const center = (x - 544) * Math.cos(yaw) + 40 * Math.sin(yaw);
        ctx.translate(
          (1086 * (center * px - camera.left)) / (camera.right - camera.left),
          (1448 * (camera.top + (y - floor) * px)) / (camera.top - camera.bottom),
        );
      } else ctx.translate(x, y);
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
