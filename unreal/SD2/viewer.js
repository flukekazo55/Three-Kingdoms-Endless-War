import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { bounds, lighting } from './studio';

const stage = document.querySelector('main');
const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = T.NeutralToneMapping;
renderer.toneMappingExposure = 0.99;
stage.prepend(renderer.domElement);
const scene = new T.Scene();
lighting(scene, renderer);
const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 30);
const orbit = new OrbitControls(camera, renderer.domElement);
orbit.enablePan = false;
orbit.minZoom = 0.37;
orbit.maxZoom = 3;
orbit.maxPolarAngle = Math.PI * 0.74;
orbit.minPolarAngle = Math.PI * 0.17;
const variants = [];
let current = 0,
  anim = 0,
  playing = true;
const gold = document.querySelector('#gold');
const pause = document.querySelector('#pause');
const label = document.querySelector('output');
const actions = [...document.querySelectorAll('[data-clip]')];
const spot = document.createElement('canvas');
spot.width = 256;
spot.height = 256;
const ctx = spot.getContext('2d'),
  grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
grad.addColorStop(0, '#43191775');
grad.addColorStop(1, '#43191700');
ctx.fillStyle = grad;
ctx.fillRect(0, 0, 256, 256);
const shadow = new T.Mesh(
  new T.PlaneGeometry(1, 0.7),
  new T.MeshBasicMaterial({ map: new T.CanvasTexture(spot), transparent: true, depthWrite: false }),
);
shadow.rotation.x = -Math.PI / 2;
scene.add(shadow);
let dirty = true;
orbit.addEventListener('change', () => {
  dirty = true;
});
function fit() {
  dirty = true;
  if (!variants[current]) return;
  const { height } = variants[current];
  const w = stage.clientWidth,
    h = stage.clientHeight;
  if (w < 1 || h < 1) return;
  if (
    renderer.domElement.clientWidth !== w ||
    renderer.domElement.clientHeight !== h ||
    renderer.domElement.width !== Math.floor(w * renderer.getPixelRatio())
  )
    renderer.setSize(w, h);
  const half = height * (anim === 2 ? 0.76 : 0.57) * Math.max(1, (h * 0.93) / w);
  camera.top = half;
  camera.bottom = -half;
  camera.left = (-half * w) / h;
  camera.right = -camera.left;
  camera.updateProjectionMatrix();
}
function reset() {
  if (!variants[current]) return;
  const { height, center } = variants[current];
  orbit.target.set(center.x, height * 0.49, 0);
  camera.position.copy(orbit.target).add(new T.Vector3(0, 0.3, 5));
  camera.zoom = 1;
  orbit.update();
  fit();
}
function setPlaying(value) {
  playing = value;
  pause.textContent = value ? 'พัก' : 'เล่น';
}
function clip(i) {
  const state = variants[current];
  if (!state) return;
  anim = i;
  actions.forEach((b, n) => b.setAttribute('aria-pressed', String(i === n)));
  state.mixer.stopAllAction();
  const action = state.mixer.clipAction(state.animations[i]);
  action.timeScale = i === 2 ? 0.48 : 1;
  action.reset().play();
  setPlaying(true);
  fit();
}
async function switchSkin(n) {
  gold.disabled = true;
  playing = false;
  try {
    if (!variants[n]) {
      label.hidden = false;
      const data = document.getElementById('asset' + n).textContent;
      const packed = Uint8Array.from(atob(data), (v) => v.charCodeAt(0));
      const stream = new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'));
      const { scene: root, animations } = await new GLTFLoader().parseAsync(await new Response(stream).arrayBuffer(), '');
      const mixer = new T.AnimationMixer(root);
      mixer.clipAction(animations[0]).play();
      mixer.update(0);
      root.traverse((obj) => {
        if (obj.isSkinnedMesh) obj.frustumCulled = false;
      });
      const bb = bounds(root);
      variants[n] = { root, animations, mixer, height: bb.max.y, center: bb.getCenter(new T.Vector3()) };
      scene.add(root);
    }
    current = n;
    variants.forEach((v, i) => (v.root.visible = i === n));
    gold.setAttribute('aria-pressed', String(n === 1));
    gold.textContent = n ? 'ผมปกติ' : 'ผมทอง';
    label.hidden = true;
    clip(anim);
    gold.disabled = false;
  } catch (error) {
    label.textContent = 'เปิดโมเดลไม่ได้ ลองเปิดไฟล์ GLB ใน Blender';
    console.error(error);
  }
}
actions.forEach((btn, i) => (btn.onclick = () => clip(i)));
pause.onclick = () => setPlaying(!playing);
gold.onclick = () => switchSkin(1 - current);
document.querySelector('#reset').onclick = reset;
new ResizeObserver(fit).observe(stage);
let last = 0;
function frame(t) {
  if (playing) variants[current]?.mixer.update(Math.min((t - last) / 1000, 0.06));
  last = t;
  orbit.update();
  if (playing || dirty) {
    renderer.render(scene, camera);
    dirty = false;
  }
}
switchSkin(0).then(() => {
  reset();
  renderer.setAnimationLoop(frame);
});
