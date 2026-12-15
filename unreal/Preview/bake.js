import * as T from 'three';
import { jadeDragon, bakeDragon } from './guan/dragon';
import { imugi } from './zhang/imugi';
import { paintCross } from './liu/wave';
import { ambient } from './guan/occlusion';
import { actor, light, portraitCamera, portrait } from './actors';
import { roster } from '../roster.mjs';
import { recordRig, rosterSheet, saveProp } from './portable';
import { COSTUMES } from '../../packages/game-engine/src/render/city/model';
import { Motion } from '../../packages/game-engine/src/render/city/motion';
import { pose } from './guan/general';
import { loadCityKit } from '../../packages/game-engine/src/render/city/city-kit';
import { courtyard } from '../../packages/game-engine/src/render/city/courtyard';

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
    const lum = face ? faceLight : Math.min(1.45, 1.01 + 0.27 * n.getY(i) + 0.16 * n.getZ(i) - 0.18 * n.getX(i));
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
  const raw = new Uint8Array(new Float32Array(data).buffer);
  let s = '';
  for (let i = 0; i < raw.length; i += 16384) s += String.fromCharCode(...raw.subarray(i, i + 16384));
  await window.writeAsset(name + '.ewm', btoa(s));
}
export async function bake() {
  const kit = await loadCityKit();
  if (!kit) throw Error('No city geometry');
  for (const [key, geo] of kit) await write(key.slice(12), geo, []);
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
            ? { crossArt: cross }
            : {};
    const rig = hero ? recordRig(model, effects) : null;
    if (hero) {
      light(scene);
      portrait(camera, model, emote, 1);
      renderer.render(scene, camera);
      sheet.add(key, renderer.domElement);
      await window.writeAsset(key + '.png', renderer.domElement.toDataURL().split(',')[1]);
    }
    const motion = new Motion(),
      parts = model.batches.map(() => []);
    for (let clip = 0; clip < 3; clip++)
      for (let f = 0; f < 16; f++) {
        const phase = f / 16;
        motion.stride = phase * 2 * Math.PI;
        motion.gait = clip === 1 ? 1 : 0;
        pose(
          model,
          motion,
          (phase * Math.PI * 2) / 3.2,
          false,
          clip === 2 ? phase * 0.52 : 10,
          0,
          clip === 2 && model.costume.style !== 'bow' && model.costume.style !== 'fan',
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
    for (let i = 0; i < parts.length; i++)
      await write(key + '-' + i, model.parts[i], parts[i], model.batches[i].material === model.faceMaterial, model.portraitRig ? 1 : 1.35);
    for (let i = 0; i < (hero ? 2 : 1); i++) {
      emote?.(i === 1);
      await window.writeAsset(key + '-face' + i + '.png', model.faceMaterial.map.image.toDataURL().split(',')[1]);
    }
    if (hero) {
      emote(false);
      pose(model, new Motion(), 0, false, 10, 0, false, true, true);
      if (key === 'char-zhang-fei') await saveProp(model, model.pole, 'serpent-spear');
      await rig.save(key);
    }
    model.dispose();
  }
  await sheet.save();
  renderer.dispose();
  return names;
}
