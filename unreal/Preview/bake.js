import * as T from 'three';
import { jadeDragon, bakeDragon } from './guan/dragon';
import { imugi } from './zhang/imugi';
import { standard } from './dong/keep';
import { courtyard as paving } from './dong/paving';
import { restSaber } from './saber';
import { stormFrame } from './lu/storm';
import { redTiger } from './sun/tiger';
import { iceWave, glacier, frostCracks } from './cao/ice';
import { restZhuge } from './zhuge/general';
import { paintGust } from './zhuge/wind';
import { paintCross } from './liu/wave';
import { ambient } from './guan/occlusion';
import { actor, light, portraitCamera, portrait, setGoldenHair } from './actors';
import { roster } from '../roster.mjs';
import { recordRig, rosterSheet, saveProp, saveUnarmedRig } from './portable';
import { COSTUMES } from '../../packages/game-engine/src/render/city/model';
import { Motion } from '../../packages/game-engine/src/render/city/motion';
import { pose } from './guan/general';
import { loadCityKit } from '../../packages/game-engine/src/render/city/city-kit';
import { courtyard } from '../../packages/game-engine/src/render/city/courtyard';

function lighting(n, i) {
  return Math.min(1.45, 1.01 + 0.27 * n.getY(i) + 0.16 * n.getZ(i) - 0.18 * n.getX(i));
}
async function writeBytes(name, raw) {
  let s = '';
  for (let i = 0; i < raw.length; i += 16384) s += String.fromCharCode(...raw.subarray(i, i + 16384));
  await window.writeAsset(name, btoa(s));
}

// Local positions + sampled rigid joint transforms keep one mesh per part across the horde.
async function write(name, geometry, frames, face = false, faceLight = 1.35) {
  const data = [
    0x4557,
    geometry.attributes.position.count,
    geometry.index?.count ?? geometry.attributes.position.count,
    frames.length,
    Number(face),
  ];
  const { position: p, normal: n, uv, color } = geometry.attributes;
  for (let i = 0; i < p.count; i++) {
    const lum = face ? faceLight : lighting(n, i);
    data.push(
      -p.getZ(i),
      p.getX(i),
      p.getY(i),
      -n.getZ(i),
      n.getX(i),
      n.getY(i),
      uv?.getX(i) ?? 0,
      1 - (uv?.getY(i) ?? 0),
      (color?.getX(i) ?? 1) * lum,
      (color?.getY(i) ?? 1) * lum,
      (color?.getZ(i) ?? 1) * lum,
    );
  }
  for (let i = 0; i < data[2]; i++) data.push(geometry.index?.getX(i) ?? i);
  for (const f of frames) data.push(...f);
  if (!data.every(Number.isFinite)) throw Error('Invalid mesh ' + name);
  await writeBytes(name + '.ewm', new Uint8Array(new Float32Array(data).buffer));
}
export async function bake() {
  const kit = await loadCityKit();
  if (!kit) throw Error('No city geometry');
  for (const [key, geo] of kit) await write(key.slice(12), geo, []);
  await write('standard', standard(), []);
  await window.writeAsset('terrain-luoyang.png', paving().toDataURL().split(',')[1]);
  await write('floor', new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), [], true);
  await window.writeAsset('plaza.png', courtyard().image.toDataURL().split(',')[1]);
  const names = [...roster.map((id) => 'char-' + id), ...Object.keys(COSTUMES).filter((key) => !key.startsWith('char-'))];
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(864, 536, false);
  const camera = portraitCamera();
  const sheet = rosterSheet(roster.length);
  const dragon = jadeDragon();
  const serpent = imugi();
  await bakeDragon(renderer, dragon, 'jade');
  await bakeDragon(renderer, serpent, 'imugi');
  const ice = iceWave();
  for (let i = 0; i < 8; i++) {
    const wave = i ? iceWave(i) : ice;
    await window.writeAsset('ui-ice-' + i + '.png', wave.toDataURL().split(',')[1]);
  }
  await window.writeAsset('ui-ult-glacier.png', glacier().toDataURL().split(',')[1]);
  await window.writeAsset('ui-ult-rime.png', frostCracks().toDataURL().split(',')[1]);
  const lightning = stormFrame(0);
  for (let i = 0; i < 8; i++) {
    const bolt = i ? stormFrame(i) : lightning;
    await window.writeAsset('ui-bolt-' + i + '.png', bolt.toDataURL().split(',')[1]);
    await window.writeAsset('ui-storm-' + i + '.png', stormFrame(i, true).toDataURL().split(',')[1]);
  }
  const tiger = redTiger();
  for (let i = 0; i < 8; i++) {
    const frame = i ? redTiger((i * Math.PI) / 4) : tiger;
    await window.writeAsset('ui-tiger-' + i + '.png', frame.toDataURL().split(',')[1]);
  }
  const gust = paintGust();
  await window.writeAsset('ui-wind-gust.png', gust.toDataURL().split(',')[1]);
  const cross = paintCross();
  await window.writeAsset('ui-phoenix-cross.png', cross.toDataURL().split(',')[1]);
  for (const key of names) {
    const scene = new T.Scene();
    let shadow;
    const { model, hero, emote } = actor(scene, key, 1, (m) => (shadow = ambient(m)));
    if (shadow) {
      let data = '';
      for (let i = 0; i < shadow.length; i += 16384) data += String.fromCharCode(...shadow.subarray(i, i + 16384));
      await window.writeAsset((key === 'char-guan-yu' ? 'guan' : key) + '-ao.bin', btoa(data));
    }
    const effects =
      key === 'char-guan-yu'
        ? { dragon }
        : key === 'char-zhang-fei'
          ? { dragon: serpent }
          : key === 'char-liu-bei'
            ? { waveArt: cross, waveName: 'phoenix_cross' }
            : key === 'char-zhuge-liang'
              ? { waveArt: gust, waveName: 'jade_gust' }
              : key === 'char-cao-cao'
                ? { waveArt: ice, waveName: 'ice_wave' }
                : key === 'char-sun-jian'
                  ? { waveArt: tiger, waveName: 'red_tiger' }
                  : key === 'char-lu-bu'
                    ? { waveArt: lightning, waveName: 'crimson_bolt' }
                    : {};
    const boss = key.startsWith('boss-');
    if (key.startsWith('enemy-liang-')) {
      light(scene);
      const view = portraitCamera();
      view.zoom = 1.53;
      view.position.y = 31;
      view.rotation.x = 0;
      view.updateProjectionMatrix();
      pose(model, new Motion(), 0, false, 10, 0, false, false, true);
      model.flush();
      renderer.render(scene, view);
      await window.writeAsset(key + '.png', renderer.domElement.toDataURL().split(',')[1]);
    }
    const rig = hero || boss ? recordRig(model, effects) : null;
    if (rig) {
      light(scene);
      portrait(camera, model, emote, 1);
      renderer.render(scene, camera);
      if (hero) sheet.add(key, renderer.domElement);
      await window.writeAsset(key + '.png', renderer.domElement.toDataURL().split(',')[1]);
      if (model.hairParts?.length) {
        setGoldenHair(model, true);
        renderer.render(scene, camera);
        await window.writeAsset('ui-gold-' + key + '.png', renderer.domElement.toDataURL().split(',')[1]);
        // Native rigs reuse the same poses and vertices. Only affected parts need a second palette.
        for (const { geometry } of model.hairParts) {
          const { color, normal } = geometry.attributes;
          const rgb = new Uint8ClampedArray(color.count * 3);
          for (let i = 0; i < color.count; i++) {
            const lum = lighting(normal, i) * 255;
            for (let k = 0; k < 3; k++) rgb[i * 3 + k] = color.array[i * 3 + k] * lum;
          }
          await writeBytes(key + '-' + model.parts.indexOf(geometry) + '.rgb', rgb);
        }
        setGoldenHair(model, false);
      }
    }
    const motion = new Motion(),
      parts = model.batches.map(() => []);
    for (let clip = 0; clip < (boss ? 4 : 3); clip++)
      for (let f = 0; f < 16; f++) {
        const phase = f / 16;
        motion.stride = phase * 2 * Math.PI;
        motion.gait = clip === 1 ? 1 : 0;
        pose(
          model,
          motion,
          (phase * Math.PI * 2) / 3.2,
          false,
          clip >= 2 ? phase * 0.52 : 10,
          0,
          boss ? clip === 3 : clip === 2 && model.costume.style !== 'bow' && model.costume.style !== 'fan',
          hero,
        );
        model.flush();
        rig?.sample(clip, phase);
        model.joints.forEach((j, i) => {
          const p = new T.Vector3(),
            q = new T.Quaternion(),
            s = new T.Vector3();
          j.matrixWorld.decompose(p, q, s);
          q.normalize();
          parts[i].push([-p.z, p.x, p.y, q.z, -q.x, -q.y, q.w, s.z, s.x, s.y]);
        });
      }
    if (key === 'char-zhao-yun' && model.joints[5] !== model.pole) throw Error('Update the spear batch in WorldArt.cpp');
    for (let i = 0; i < parts.length; i++)
      await write(key + '-' + i, model.parts[i], parts[i], model.batches[i].material === model.faceMaterial, model.portraitRig ? 1 : 1.35);
    for (let i = 0; i < (rig ? 2 : 1); i++) {
      emote?.(i === 1);
      await window.writeAsset(key + '-face' + i + '.png', model.faceMaterial.map.image.toDataURL().split(',')[1]);
    }
    if (rig) {
      emote(false);
      pose(model, new Motion(), 0, false, 10, 0, false, true, true);
      if (key === 'char-zhang-fei') await saveProp(model, model.pole, 'serpent-spear');
      if (key === 'boss-dong-zhuo') await saveProp(model, model.arms[0].sword, 'oni-club');
      const saber = hero && model.costume.style === 'saber';
      const court = saber || key === 'char-zhuge-liang';
      const prop = saber ? model.arms[0].sword : model.arms[0].fan;
      if (court) {
        const name =
          key === 'char-lu-bu' ? 'sky-halberd' : key === 'char-sun-jian' ? 'tiger-saber' : saber ? 'seven-star-sword' : 'feather-fan';
        await saveProp(model, prop, name);
        // Render the same sculpt for the upgrade medallion without the hand or costume.
        const icon = new T.Scene();
        light(icon);
        const mesh = new T.Mesh(model.parts[model.joints.indexOf(prop)], model.material);
        icon.add(mesh);
        mesh.rotation.z = saber ? -Math.PI / 4 : -1.02;
        const camera = new T.OrthographicCamera(-24, 24, 24, -24, 1, 200);
        if (key === 'char-lu-bu') {
          camera.zoom = 0.52;
          camera.position.set(7, 7, 80);
          camera.updateProjectionMatrix();
        } else if (saber) camera.position.set(13, 13, 80);
        else camera.position.set(7, 14, 80);
        renderer.setSize(512, 512, false);
        renderer.render(icon, camera);
        await window.writeAsset(name + '.png', renderer.domElement.toDataURL().split(',')[1]);
        renderer.setSize(864, 536, false);
      }
      await rig.save(key);
      if (key === 'boss-zhang-jiao' || court) {
        setGoldenHair(model, true);
        await rig.save(key + '-gold');
      }
      if (court) {
        setGoldenHair(model, false);
        (saber ? restSaber : restZhuge)(model);
        await saveUnarmedRig(model, prop, key + '-tpose');
      }
    }
    model.dispose();
  }
  await sheet.save();
  renderer.dispose();
  return names;
}
