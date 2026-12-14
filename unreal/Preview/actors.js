import * as T from 'three';
import { shade } from './guan/finish';
import { Model } from '../../packages/game-engine/src/render/city/model';
import { Motion } from '../../packages/game-engine/src/render/city/motion';
import { pose } from './guan/general';

function styleHero(model) {
  const face = model.faceMaterial;
  const open = face.map,
    smile = face.userData.smile;
  if (!smile) throw Error('Missing SD expression');
  if (model.costume.crest === 'jade')
    return (happy) => {
      face.map = happy ? smile : open;
    };
  // Soften blown-out metallic highlights and ink the edges of the outer silhouette.
  model.material.shininess = 20;
  model.material.specular.setHex(0x18121b);
  model.material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float facing=abs(dot(normal,normalize(vViewPosition)));
      float edge=1.0-smoothstep(.05,.31,facing);
      outgoingLight=mix(outgoingLight,vec3(.047,.013,.036),.68*edge);
      #include <opaque_fragment>
    `,
    );
  };
  // Keep the feet and wrists on the campaign skeleton. Only the head socket and boots change.
  model.head.scale.setScalar(model.costume.crest === 'tiger' ? 1.26 : 1.36);
  model.head.position.y = 23.6;
  if (model.costume.crest === 'sky' || model.costume.crest === 'archer') model.plume.scale.set(0.8, 0.82, 0.78);
  for (const { boot } of model.legs) boot.scale.set(1.13, 1.08, 1.1);
  return (happy) => {
    face.map = happy ? smile : open;
  };
}
export function actor(scene, key, capacity, bakeShadow) {
  const model = new Model(scene, key, capacity);
  if (model.costume.crest === 'jade') shade(model, bakeShadow?.(model));
  const hero = key.startsWith('char-');
  const emote = hero ? styleHero(model) : null;
  return { model, emote, hero };
}
export function light(target) {
  const key = new T.DirectionalLight(0xffdfbc, 1.88);
  key.position.set(-5, 10, 6);
  const rim = new T.DirectionalLight(0xffca86, 1.7);
  rim.position.set(6, 3, -7);
  target.add(key, rim, new T.HemisphereLight(0xe6f1ff, 0xd092b4, 1.58));
}

export function portraitCamera() {
  const camera = new T.OrthographicCamera(-108, 108, 67, -67, 1, 800);
  camera.rotation.x = -0.083;
  camera.position.z = 299;
  return camera;
}
export function portrait(camera, model, emote, clock, turn = 0) {
  // Keep the boots on the platform and leave room for the hair during a hop.
  const guan = model.costume.crest === 'jade';
  camera.rotation.x = guan ? 0 : -0.083;
  const flowing = model.costume.crest === 'sky' || model.costume.crest === 'archer';
  camera.zoom = (flowing ? 0.865 : 0.907) / model.costume.scale;
  camera.position.y = 24.8 + 49 / camera.zoom;
  if (guan) {
    camera.zoom = 0.98 / model.costume.scale;
    camera.position.y = 49 / camera.zoom;
  }
  camera.updateProjectionMatrix();
  const m = new Motion();
  m.yaw = -0.18 + 0.14 * Math.sin(clock * 1.6);
  if (guan) m.yaw = turn;
  pose(model, m, clock, false, 10, 0, false, true, true);
  if (guan) {
    model.flush();
    return;
  }
  const t = clock % 4.5;
  const bounce = t < 0.7 ? Math.sin((t * Math.PI) / 0.7) : 0;
  model.root.rotation.y += turn;
  model.head.rotation.x += 0.135 * bounce;
  model.head.rotation.z += 0.095 * Math.sin(t * 2.2);
  model.hips.position.y += 2.35 * bounce;
  model.beard.rotation.x -= 0.22 * bounce;
  emote((t > 2.4 && t < 3.04) || (t > 4 && t < 4.12));
  model.count = 0;
  model.stamp(false, true);
  model.flush();
}
