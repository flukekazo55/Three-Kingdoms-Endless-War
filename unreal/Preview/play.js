import * as T from 'three';
import { Keep } from './dong/keep';
import { groundSize } from '../luoyang.mjs';
import slamCue from '../Content/Runtime/slam.wav?url';
import { Streets } from '../../packages/game-engine/src/render/city/streets';
import { loadCityKit } from '../../packages/game-engine/src/render/city/city-kit';
import { Motion, ELEVATION } from '../../packages/game-engine/src/render/city/motion';
import { pose } from './guan/general';
import { preloadShadows } from './guan/finish';
import { ART, MUSIC } from '../../packages/game-assets/src/art';
import { actor, light, portrait, portraitCamera, setGoldenHair } from './actors';
import wasm from './game.wasm?url';
import smokeCue from '../Content/Runtime/smoke.wav?url';
import { activeArt, roster } from '../roster.mjs';

const ui = document.querySelector('#ui'),
  ctx = ui.getContext('2d'),
  status = document.querySelector('#status');
const stick = document.querySelector('#stick'),
  stickDot = stick.firstElementChild;
const profileKey = 'endless-war-campaign-v1';
const pics = {},
  keys = new Set(),
  decoder = new TextDecoder();
let api,
  bytes,
  world,
  drag,
  volume = 0.6,
  sfx = 0.8,
  soundtrack,
  context,
  theme = '',
  oldState = 0;
let gameTime = 0,
  selection = '',
  selectedAt = 0,
  now = 0,
  lastKills = 0;
const music = { battle: new Audio(MUSIC.battle), boss: new Audio(MUSIC.boss) };
const smokeSound = new Audio(smokeCue),
  slamSound = new Audio(slamCue);
let lastSlams = 0;
let lastItemCd = 0;
function save(...p) {
  volume = p[4] / 10;
  sfx = p[5] / 10;
  if (soundtrack) soundtrack.volume = volume;
  try {
    localStorage.setItem(profileKey, JSON.stringify(p));
  } catch {
    /* private browser */
  }
}
function playMusic(key) {
  if (theme === key) return;
  soundtrack?.pause();
  theme = key;
  soundtrack = music[key];
  if (soundtrack) {
    soundtrack.loop = true;
    soundtrack.volume = volume;
    soundtrack.currentTime = 0;
    soundtrack.play().catch(() => {});
  }
}
function tone(hz) {
  if (!context || !sfx) return;
  const src = context.createOscillator(),
    gain = context.createGain(),
    t = context.currentTime;
  src.frequency.value = hz;
  src.frequency.exponentialRampToValueAtTime(hz * 1.45, t + 0.12);
  gain.gain.value = 0.085 * sfx;
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.21);
  src.connect(gain).connect(context.destination);
  src.start();
  src.stop(t + 0.22);
}
function input() {
  context ??= new AudioContext();
  if (context.state === 'suspended') context.resume();
}
function string(p) {
  if (bytes.buffer !== api.memory.buffer) bytes = new Uint8Array(api.memory.buffer);
  return decoder.decode(bytes.subarray(p, bytes.indexOf(0, p)));
}
const colors = new Map();
function color(code) {
  if (!colors.has(code)) colors.set(code, '#' + code.toString(16).padStart(6, '0'));
  return colors.get(code);
}
const models = new Map(),
  motions = Array.from({ length: 601 }, () => new Motion()),
  sim = { player: {}, stage: { taverns: { radius: 56 } }, taverns: [] };
const group = new T.Group(),
  studio = new T.Scene(),
  scene = new T.Scene();
const camera = new T.OrthographicCamera(-1280 / 2.4, 1280 / 2.4, 300, -300, 1, 12000);
const close = portraitCamera();
let turn = 0,
  spinning;
camera.rotation.x = -ELEVATION;
const shade = new T.InstancedMesh(
  new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2),
  new T.MeshBasicMaterial({ color: 0x1c1231, transparent: true, opacity: 0.32, depthWrite: false }),
  601,
);
const mat = new T.Matrix4();
// Turn the diagonal grip into a forward-facing model, with the jade ornament facing the camera.
const flight = new T.Matrix4().makeRotationX(-Math.PI / 2).multiply(new T.Matrix4().makeRotationZ(1.263));
const spearScale = new T.Vector3();
let spears;
const village = new T.Group();
scene.add(village);
let streets,
  keep,
  previous = 0,
  delta = 0;
light(scene);
light(studio);
shade.frustumCulled = false;
scene.add(group, shade);
function getModel(key) {
  if (!models.has(key)) models.set(key, actor(group, key, key.startsWith('enemy') ? 600 : 1));
  return models.get(key);
}
function flush() {
  for (const a of models.values()) a.model.flush();
}
function showPortrait(key, x, y, w, h) {
  const shadow = ctx.createRadialGradient(369, 523, 1, 369, 523, 80);
  shadow.addColorStop(0, '#140920a6');
  shadow.addColorStop(1, '#14092000');
  ctx.save();
  ctx.translate(369, 523);
  ctx.scale(1.3, 0.27);
  ctx.translate(-369, -523);
  ctx.fillStyle = shadow;
  ctx.fillRect(289, 443, 160, 160);
  ctx.restore();
  if (!world) return false;
  if (key !== selection) {
    selection = key;
    selectedAt = now;
    turn = 0;
    spinning = null;
  }
  studio.add(group);
  flush();
  const { model, emote } = getModel(key);
  setGoldenHair(model, false);
  model.root.scale.setScalar(model.costume.scale);
  portrait(close, model, emote, now - selectedAt, turn, api.showcase());
  world.render(studio, close);
  ctx.drawImage(world.domElement, x, y, w, h);
  return true;
}
let pointer;
const controls = new Set(['ui-left', 'ui-right', 'ui-tab', 'ui-active', 'ui-action', 'ui-confirm', 'ui-small', 'ui-blessing', 'ui-muted']);
const game = {
  box(x, y, w, h, col, a) {
    ctx.globalAlpha = a;
    ctx.fillStyle = color(col);
    ctx.fillRect(x, y, w, h);
  },
  image(x, y, w, h, p, a, radians) {
    ctx.globalAlpha = a;
    const k = string(p);
    if (radians) {
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate(radians);
      ctx.drawImage(pics[k], -w / 2, -h / 2, w, h);
      ctx.restore();
      return;
    }
    if (k.startsWith('char-') && api.menuStep() === 2 && showPortrait(k, x, y, w, h)) return;
    const hovered =
      pointer &&
      (controls.has(k) || k.startsWith('ui-banner-') || k.startsWith('ui-map-') || (k.startsWith('ui-face-') && !api.state())) &&
      pointer[0] >= x &&
      pointer[0] <= x + w &&
      pointer[1] >= y &&
      pointer[1] <= y + h;
    if (hovered && a === 1 && (k !== 'ui-muted' || api.state())) ctx.filter = 'brightness(113%)';
    ctx.drawImage(pics[k], x, y, w, h);
    if (hovered) ctx.filter = 'none';
  },
  text(x, y, size, col, p, center, maxWidth) {
    ctx.globalAlpha = 1;
    ctx.fillStyle = color(col);
    const lit = col === 0xfff2d8 || col === 0xffd791 || col === 0x74edc5;
    ctx.font = size >= 26 ? 'bold ' + size + 'px Georgia,serif' : '700 ' + size + 'px system-ui,sans-serif';
    ctx.textAlign = center ? 'center' : 'left';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = lit ? '#371e17b3' : 'transparent';
    ctx.shadowBlur = lit ? 2 : 0;
    ctx.shadowOffsetY = 2;
    ctx.fillText(string(p), x, y, maxWidth);
    ctx.shadowBlur = ctx.shadowOffsetY = 0;
  },
  line(x, y, u, v, col, w, a) {
    ctx.globalAlpha = a;
    ctx.strokeStyle = color(col);
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(u, v);
    ctx.stroke();
  },
  inn(i, x, y, hp, rebuild) {
    sim.taverns[i] = { x, y, hp, rebuild };
  },
  world(x, y, t, boss, itemCd, secondStage, slams) {
    if (slams > lastSlams && sfx) {
      slamSound.volume = sfx;
      slamSound.currentTime = 0;
      slamSound.play().catch(() => {});
    }
    lastSlams = slams;
    playMusic(boss ? 'boss' : 'battle');
    if (itemCd > lastItemCd && sfx) {
      smokeSound.volume = sfx;
      smokeSound.currentTime = 0;
      smokeSound.play().catch(() => {});
    }
    lastItemCd = itemCd;
    sim.player = { x, y };
    gameTime = t;
    if (!world) {
      ctx.fillStyle = '#527c63';
      ctx.globalAlpha = 1;
      ctx.fillRect(0, 0, 1280, 720);
      if (secondStage)
        ctx.drawImage(
          pics['terrain-luoyang'],
          640 - (groundSize / 2 + x) * 1.2,
          360 - (groundSize / 2 + y) * 0.875,
          groundSize * 1.2,
          groundSize * 0.875,
        );
      return;
    }
    if (group.parent !== scene) {
      scene.add(group);
      for (const m of motions) m.initialized = false;
    }
    village.visible = !secondStage;
    if (secondStage && !keep) {
      keep = new Keep(kit, pics);
      scene.add(keep.group);
    }
    if (keep) keep.group.visible = !!secondStage;
    if (secondStage) keep.update(x, y, sim.taverns);
    else {
      if (!streets) streets = new Streets(village, kit, sim, 7, { get: (k) => ({ getSourceImage: () => pics[k] }) });
      streets.update(x, y, t, { left: x - 534, right: x + 534, top: y - 420, bottom: y + 420 });
    }
    delta = Math.min(0.1, Math.max(0, t - previous));
    previous = t;
    camera.position.set(x, 6000 * Math.sin(ELEVATION), y + 6000 * Math.cos(ELEVATION));
    shade.count = 0;
    if (spears) spears.count = 0;
  },
  actor(p, slot, x, z, heading, hit, age, spin, size, released, evolved) {
    const k = string(p);
    if (!world) {
      ctx.drawImage(
        pics[evolved ? 'ui-gold-' + k : k],
        640 + (x - sim.player.x) * 1.2 - 80 * size,
        360 + (z - sim.player.y) * 0.875 - 86 * size,
        160 * size,
        100 * size,
      );
      return;
    }
    const { model, emote, hero } = getModel(k),
      move = motions[slot];
    if (model.hairParts) setGoldenHair(model, !!evolved);
    const scale = model.costume.scale * size;
    model.root.scale.setScalar(scale);
    move.snapshot(move.x, move.z);
    move.update(delta, 1, x, z, heading, scale, slot);
    if (emote) emote(gameTime % 4.5 > 0.6 && gameTime % 4.5 < 0.72);
    pose(model, move, gameTime + slot * 0.71, !!hit, age, heading, !!spin, hero);
    // Only suppress the battle rig's baked flight. The garden still plays its full attack clip.
    if (released) model.batches[model.joints.indexOf(model.pole)].setMatrixAt(0, mat.makeScale(0, 0, 0));
    shade.setMatrixAt(shade.count++, mat.makeScale(22 * scale, 1, 18 * scale).setPosition(x, 1, z));
  },
  spear(x, z, angle, size) {
    if (!world) {
      ctx.save();
      ctx.translate(640 + (x - sim.player.x) * 1.2, 360 + (z - sim.player.y) * 0.875 - 31 * size);
      ctx.rotate(Math.atan2(Math.sin(angle) * 0.729, Math.cos(angle)));
      ctx.drawImage(pics['weapon-silver-dragon-spear'], -64 * size, -18 * size, 128 * size, 36 * size);
      ctx.restore();
      return;
    }
    const { model } = getModel('char-zhao-yun');
    if (!spears) {
      const held = model.batches[model.joints.indexOf(model.pole)];
      spears = new T.InstancedMesh(held.geometry, held.material, 300);
      spears.count = 0;
      spears.frustumCulled = false;
      scene.add(spears);
    }
    mat
      .makeRotationY(-angle)
      .multiply(flight)
      .scale(spearScale.setScalar(model.costume.scale * size));
    spears.setMatrixAt(spears.count++, mat.setPosition(x, 61 * size, z));
  },
  render() {
    if (world) {
      shade.instanceMatrix.needsUpdate = true;
      if (spears?.count) spears.instanceMatrix.needsUpdate = true;
      flush();
      world.render(scene, camera);
    }
  },
  save,
};
let kit;
async function load() {
  const portraits = import.meta.glob(
    [
      '../Content/Runtime/char-*.png',
      '../Content/Runtime/boss-zhang-jiao.png',
      '../Content/Runtime/boss-dong-zhuo.png',
      '../Content/Runtime/enemy-liang-*.png',
      '!../Content/Runtime/enemy-*-face*.png',
      '../Content/Runtime/terrain-luoyang.png',
      '../Content/Runtime/ui-*.png',
      '!../Content/Runtime/ui-azure-*.png',
      '../Content/Runtime/icon-glacial-star-blade.png',
      '../Content/Runtime/icon-ultimate-cao-cao.png',
      '../Content/Runtime/icon-seven-star-sword.png',
      '../Content/Runtime/icon-ultimate-lu-bu.png',
      '../Content/Runtime/icon-sky-halberd.png',
      '../Content/Runtime/icon-thunder-halberd.png',
      '../Content/Runtime/icon-ultimate-sun-jian.png',
      '../Content/Runtime/icon-tiger-saber.png',
      '../Content/Runtime/icon-blazing-tiger.png',
      '!../Content/Runtime/char-*-face*.png',
    ],
    {
      eager: true,
      query: '?url',
      import: 'default',
    },
  );
  const sprites = { ...ART };
  for (const [path, url] of Object.entries(portraits)) sprites[path.split('/').at(-1).slice(0, -4)] = url;
  const files = Object.entries(sprites).filter(
    ([k]) =>
      activeArt(k) &&
      (k.startsWith('ui-') ||
        k.startsWith('icon-') ||
        k.startsWith('char-') ||
        k.startsWith('terrain-') ||
        k.startsWith('enemy-') ||
        k.startsWith('boss-') ||
        ['valley-meadow', 'decal-heal', 'decal-heal-runes', 'weapon-silver-dragon-spear'].includes(k)),
  );
  await Promise.all([
    preloadShadows(),
    ...files.map(async ([k, url]) => {
      const img = new Image();
      img.src = url;
      await img.decode();
      pics[k] = img;
    }),
  ]);
  kit = await loadCityKit();
  if (kit)
    try {
      world = new T.WebGLRenderer({ canvas: document.querySelector('#world'), antialias: true, alpha: true });
      world.setSize(1280, 720, false);
    } catch {
      world = null;
    }
  const module = await WebAssembly.instantiate(await (await fetch(wasm)).arrayBuffer(), {
    game,
    wasi_snapshot_preview1: { fd_close: () => 8, fd_seek: () => 8, fd_write: () => 8 },
  });
  api = module.instance.exports;
  api._initialize();
  bytes = new Uint8Array(api.memory.buffer);
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(profileKey));
  } catch {
    /* Discard unreadable settings. */
  }
  if (
    !Array.isArray(saved) ||
    saved.length !== 6 ||
    !saved.every((n) => Number.isInteger(n) && n >= 0 && n <= 2147483647) ||
    saved[4] > 10 ||
    saved[5] > 10
  )
    saved = [0, 0, 0, 0, 6, 8];
  volume = saved[4] / 10;
  sfx = saved[5] / 10;
  api.init(...saved, crypto.getRandomValues(new Uint32Array(1))[0]);
  status.hidden = true;
  if (location.search.includes('debug')) window.endless = { ...api, portraitAngle: () => turn };
  requestAnimationFrame(loop);
}
function loop(ms) {
  const elapsed = ms / 1000 - now;
  now = ms / 1000;
  ctx.clearRect(0, 0, 1280, 720);
  const down = (a, b) => Number(keys.has(a) || keys.has(b));
  api.frame(
    elapsed,
    drag?.dx ?? down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft'),
    drag?.dy ?? down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp'),
  );
  const state = api.state();
  if (!state && api.menuStep() !== 2) {
    selection = '';
    spinning = null;
  }
  if (state !== oldState) {
    if (!state) {
      playMusic('');
      selection = '';
      previous = 0;
    }
    if (state === 2 || state === 4) tone(720);
    if (state === 5) tone(125);
    if (state !== 1) {
      drag = null;
      stick.hidden = true;
    }
    spinning = null;
    oldState = state;
    if (state === 1 && soundtrack?.paused) soundtrack.play().catch(() => {});
    if (state === 3 || state === 4 || state === 5) soundtrack?.pause();
  }
  if (api.kills() > lastKills) tone(355);
  lastKills = api.kills();
  requestAnimationFrame(loop);
}
addEventListener('keydown', (event) => {
  if (!api) return;
  input();
  const k = event.code;
  keys.add(k);
  if (event.repeat) return;
  let a = { Enter: api.state() === 3 ? 3 : 1, Escape: api.state() ? 3 : 2, KeyP: 3, Space: 4, ArrowLeft: 5, ArrowRight: 6 }[k];
  if (!api.state() && k === 'PageDown') a = 41;
  if (!api.state() && k === 'PageUp') a = 40;
  if (!api.state() && k === 'Tab') a = 30 + ((api.tab() + (event.shiftKey ? 2 : 1)) % 3);
  if (/^Digit[1-9]$/.test(k)) {
    const slot = Number(k.at(-1));
    if (slot <= (api.state() ? 3 : roster.length)) a = (api.state() ? 9 : 49) + slot;
  }
  if (a) {
    event.preventDefault();
    api.action(a);
  }
});
addEventListener('keyup', (e) => keys.delete(e.code));
function pause() {
  keys.clear();
  spinning = null;
  drag = null;
  stick.hidden = true;
  if (api?.state() === 1) api.action(3);
}
addEventListener('blur', pause);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pause();
    soundtrack?.pause();
  } else if (api?.state() === 1) soundtrack?.play().catch(() => {});
});
function point(e) {
  const b = ui.getBoundingClientRect(),
    u = (e.clientX - b.left) / b.width,
    v = (e.clientY - b.top) / b.height;
  return matchMedia('(orientation:portrait)').matches ? [v * 1280, (1 - u) * 720] : [u * 1280, v * 720];
}
ui.onpointerdown = (e) => {
  if (!api) return;
  input();
  const [x, y] = point(e);
  if (api.tap(x, y)) {
    spinning = null;
    tone(480);
    return;
  }
  if (api.menuStep() === 2 && world && x > 45 && x < 672 && y > 82 && y < 536 && !spinning) {
    ui.setPointerCapture(e.pointerId);
    spinning = { id: e.pointerId, x, start: turn };
    return;
  }
  if (api.state() !== 1 || drag) return;
  ui.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, x, y, dx: 0, dy: 0 };
  stick.hidden = false;
  stick.style.left = x / 12.8 + '%';
  stick.style.top = y / 7.2 + '%';
  stick.style.transform = 'translate(-50%,-50%)';
};
ui.onpointerleave = () => {
  pointer = null;
  ui.style.cursor = '';
};
ui.onpointermove = (e) => {
  if (api && e.pointerType === 'mouse') {
    pointer = point(e);
    const [x, y] = pointer;
    ui.style.cursor = api.target(x, y)
      ? 'pointer'
      : api.menuStep() === 2 && world && x > 45 && x < 672 && y > 82 && y < 536
        ? spinning
          ? 'grabbing'
          : 'grab'
        : '';
  }
  if (spinning?.id === e.pointerId) {
    turn = spinning.start + ((point(e)[0] - spinning.x) * Math.PI) / 210;
    return;
  }
  if (drag?.id !== e.pointerId) return;
  const [x, y] = point(e),
    dx = x - drag.x,
    dy = y - drag.y,
    len = Math.max(65, Math.hypot(dx, dy));
  drag.dx = dx / len;
  drag.dy = dy / len;
  stickDot.style.transform = 'translate(' + drag.dx * 34 + 'px,' + drag.dy * 34 + 'px)';
};
ui.onpointerup =
  ui.onpointercancel =
  ui.onlostpointercapture =
    (e) => {
      if (spinning?.id === e.pointerId) spinning = null;
      if (drag?.id === e.pointerId) {
        drag = null;
        stick.hidden = true;
      }
    };
load().catch((e) => {
  status.innerText = 'Startup failed: ' + e.message;
  console.error(e);
});
