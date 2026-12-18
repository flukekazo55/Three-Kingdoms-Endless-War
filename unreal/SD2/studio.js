import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function lighting(scene, renderer) {
  const studio = new RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  const target = pmrem.fromScene(studio, 0.035);
  scene.environment = target.texture;
  scene.environmentIntensity = 0.36;
  studio.dispose();
  pmrem.dispose();
  const key = new T.DirectionalLight(0xffedd6, 2.12);
  key.position.set(-3, 5, 4);
  const rim = new T.DirectionalLight(0xffe9d9, 2.1);
  rim.position.set(3, 4, -3);
  const fill = new T.DirectionalLight(0xddefff, 0.53);
  fill.position.set(4, 1, 4);
  scene.add(key, rim, fill, new T.HemisphereLight(0xfff5f2, 0xffc6b0, 0.27));
  return target;
}

export function bounds(root, includeEffects = false) {
  root.updateMatrixWorld(true);
  const box = new T.Box3();
  const v = new T.Vector3();
  root.traverse((mesh) => {
    if (!mesh.isSkinnedMesh) return;
    mesh.skeleton.update();
    if (!includeEffects && (mesh.material.transparent || mesh.material.emissive?.getHex() > 0)) return;
    const indices = mesh.geometry.index.array;
    const done = new Uint8Array(mesh.geometry.attributes.position.count);
    for (const n of indices) {
      if (done[n]) continue;
      done[n] = 1;
      box.expandByPoint(mesh.localToWorld(mesh.getVertexPosition(n, v)));
    }
  });
  if (!Number.isFinite(box.max.y) || box.isEmpty()) throw Error('Invalid skin dimensions');
  return box;
}

export async function inspect(data, gold, save, original = false, study = false) {
  const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
  const { scene: hero, animations } = await new GLTFLoader().parseAsync(bytes.buffer, '');
  const mixer = new T.AnimationMixer(hero);
  if (animations.map((a) => a.name).join('/') !== 'Idle/Run/Attack') throw Error('Invalid clips');
  mixer.clipAction(animations[0]).play();
  mixer.setTime(0.12);
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 0.99;
  renderer.setSize(1120, 1280, false);
  const scene = new T.Scene();
  const env = lighting(scene, renderer);
  scene.add(hero);
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 20);
  const box = bounds(hero);
  let bones;
  const mats = [];
  hero.traverse((m) => {
    if (m.isSkinnedMesh) {
      bones = m.skeleton.bones.length;
      mats.push(m.material.name);
      m.frustumCulled = false;
    }
  });
  if (!original && !mats.includes('Polished gilt')) throw Error('Metal finish absent');
  const views = original
    ? [['original', 0]]
    : gold
      ? [['evolved', 0]]
      : [
          ['front', 0],
          ['turn', 0.69],
          ['back', Math.PI],
        ];
  if (study && !gold) {
    const prefix = original ? 'old-' : '';
    views.push([prefix + 'profile', Math.PI * -0.5], [prefix + 'windup', -0.4, 0.13], [prefix + 'strike', -0.8, 0.275]);
  }
  for (const [label, yaw, time] of views) {
    if (time) {
      mixer.stopAllAction();
      mixer.clipAction(animations[2]).reset().play();
      mixer.setTime(time);
    }
    hero.rotation.y = yaw;
    const bb = bounds(hero, time > 0.25);
    const span = bb.getSize(new T.Vector3());
    const center = bb.getCenter(new T.Vector3());
    const height = Math.max((span.x * 1280) / 1120, span.y) * 1.1;
    camera.left = (-height * 7) / 16;
    camera.right = -camera.left;
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.position.set(center.x, center.y + 0.25, center.z + 5);
    camera.lookAt(center);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    await save(label + '.png', renderer.domElement.toDataURL('image/png').split(',')[1]);
  }
  env.dispose();
  renderer.dispose();
  renderer.forceContextLoss();
  return { bones, materials: mats, height: box.max.y.toFixed(3), floor: box.min.y.toFixed(3) };
}

export async function inspectProp(g, save) {
  const scene = new T.Scene();
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.setSize(1120, 1280, false);
  const env = lighting(scene, renderer);
  const mesh = new T.Mesh(g, new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.41, metalness: 0.21, vertexColors: true }));
  scene.add(mesh);
  mesh.rotation.set(0.06, -0.13, 0.29);
  const bb = new T.Box3().setFromObject(mesh, true);
  const center = bb.getCenter(new T.Vector3()),
    span = bb.getSize(new T.Vector3());
  const h = Math.max((span.x * 8) / 7, span.y) * 0.554;
  const camera = new T.OrthographicCamera((-h * 7) / 8, (h * 7) / 8, h, -h, 0.1, 500);
  camera.position.copy(center);
  camera.position.z += 250;
  renderer.render(scene, camera);
  await save('weapon.png', renderer.domElement.toDataURL().split(',')[1]);
  mesh.material.dispose();
  env.dispose();
  renderer.dispose();
  renderer.forceContextLoss();
}
