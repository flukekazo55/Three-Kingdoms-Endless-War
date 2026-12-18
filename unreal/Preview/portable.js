// Export the same local joints, in metres, for inspection in Blender or any glTF viewer.
import { slam } from '../luoyang.mjs';
import * as T from 'three';
import { createArmature } from './skeleton';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

export function recordRig(model, effects, restOnly = false) {
  const nodes = [];
  model.root.traverse((node) => nodes.push(node));
  for (const [name, node] of Object.entries(model)) if (node?.isGroup) node.name = name;
  for (const limbs of [model.legs, model.arms])
    limbs.forEach((limb, i) => {
      for (const [name, node] of Object.entries(limb)) node.name = name + (i ? '_L' : '_R');
    });
  const dong = model.costume.crest === 'tyrant';
  if (dong) model.arms[0].sword.name = 'club_R';
  if (model.costume.crest === 'storm') model.arms[0].sword.name = 'halberd_R';
  const armature = model.portraitRig ? createArmature(model, nodes, effects) : null;
  const transforms = armature ? ['position', 'quaternion', 'scale'] : ['position', 'quaternion'];
  const clips = restOnly
    ? []
    : dong
      ? ['Idle', 'Run', 'FrontSlam', 'Aftershock']
      : model.costume.crest === 'oracle'
        ? ['Idle', 'Run', 'ThrowLeft', 'ThrowRight']
        : ['Idle', 'Run', 'Attack'];
  const channels = (armature?.bones ?? nodes).flatMap((node) => transforms.map((prop) => ({ node, prop, keys: clips.map(() => []) })));
  return {
    sample(clip, phase) {
      armature?.sample(clip, phase);
      for (const { node, prop, keys } of channels) node[prop].toArray(keys[clip], keys[clip].length);
    },
    async save(key) {
      const root = armature ? new T.Scene() : new T.Group();
      root.name = key;
      if (!armature) {
        root.scale.setScalar(0.01);
        root.add(model.root);
      }
      model.root.updateMatrixWorld(true);
      const face = new T.MeshBasicMaterial({ map: model.faceMaterial.map, vertexColors: true });
      const paint = new T.MeshStandardMaterial({ roughness: 0.8, side: T.DoubleSide, vertexColors: true });
      const geometries = model.parts.map((part, i) => {
        const isFace = model.batches[i].material === model.faceMaterial;
        const geom = part.clone();
        // Runtime morphs are instancing data. The custom rigs use bones for cloth motion.
        geom.morphAttributes = {};
        const { color, normal } = geom.attributes;
        for (let v = 0; v < color.count; v++) {
          const gain = isFace && !model.portraitRig ? 1.52 : 1;
          color.setXYZ(v, Math.min(1, color.getX(v) * gain), Math.min(1, color.getY(v) * gain), Math.min(1, color.getZ(v) * gain));
          if (!normal.getX(v) && !normal.getY(v) && !normal.getZ(v)) normal.setXYZ(v, 0, 1, 0);
        }
        return geom;
      });
      if (armature) armature.bind(root, geometries, paint, face, key);
      else
        geometries.forEach((geom, i) => {
          const isFace = model.batches[i].material === model.faceMaterial;
          const mesh = new T.Mesh(geom, isFace ? face : paint);
          mesh.name = isFace ? 'expression' : 'piece_' + i;
          model.joints[i].add(mesh);
        });
      const animations = clips.map((name, i) => {
        const duration = i >= 2 ? (dong ? slam.seconds : 0.52) : i === 1 ? 0.56 : (2 * Math.PI) / 3.2;
        const times = Array.from({ length: 17 }, (_, frame) => (duration * frame) / 16);
        const tracks = channels.flatMap(({ node, prop, keys }) => {
          const width = node[prop].toArray().length;
          const values = keys[i];
          const Track = prop === 'quaternion' ? T.QuaternionKeyframeTrack : T.VectorKeyframeTrack;
          if (keys.every((k) => k.every((x, j) => x === keys[0][j % width]))) return [];
          return [new Track(node.name + '.' + prop, times, values.concat(values.slice(0, width)))];
        });
        return new T.AnimationClip(name, duration, tracks);
      });
      await saveGlb(root, key, animations);
      root.traverse((node) => {
        node.geometry?.dispose();
        node.skeleton?.dispose();
      });
      paint.dispose();
      face.dispose();
    },
  };
}

// Exclude the held prop before constructing the skin, keeping the joint, material
// and geometry indices in sync. The artist's file contains no baked attack effect.
export async function saveUnarmedRig(model, prop, name) {
  const keep = (_, i) => model.joints[i] !== prop;
  const unarmed = {
    ...model,
    joints: model.joints.filter(keep),
    parts: model.parts.filter(keep),
    batches: model.batches.filter(keep),
  };
  await recordRig(unarmed, {}, true).save(name);
}

async function saveGlb(root, key, animations = []) {
  const asset = await new GLTFExporter().parseAsync(root, { binary: true, animations });
  let raw = '';
  const data = new Uint8Array(asset);
  for (let i = 0; i < data.length; i += 16384) raw += String.fromCharCode(...data.subarray(i, i + 16384));
  await window.writeAsset(key + '.glb', btoa(raw));
}

// Export the same artwork, with its origin at the animated grip and units in metres.
export async function saveProp(model, joint, name) {
  const geometry = model.parts[model.joints.indexOf(joint)];
  const material = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.65 });
  const prop = new T.Mesh(geometry, material);
  prop.name = name;
  prop.scale.setScalar(model.root.scale.x * 0.01);
  await saveGlb(prop, name);
  material.dispose();
}

// Draw the inspection sheet directly from rendered geometry at export time.
export function rosterSheet(count) {
  const paper = document.createElement('canvas');
  paper.width = 2048;
  paper.height = 1180;
  const p = paper.getContext('2d');
  const sky = p.createLinearGradient(0, 0, 0, 1180);
  sky.addColorStop(0, '#101a30');
  sky.addColorStop(0.5, '#263a50');
  sky.addColorStop(1, '#101831');
  p.fillStyle = sky;
  p.fillRect(0, 0, 2048, 1180);
  p.strokeStyle = '#efc27e66';
  p.strokeRect(22.5, 22.5, 2003, 1135);
  p.fillStyle = '#ffdfab';
  p.font = 'bold 32px Georgia';
  p.textAlign = 'center';
  p.letterSpacing = '6px';
  p.fillText('THREE KINGDOMS   ·   ENDLESS WAR', 1024, 87);
  p.letterSpacing = '0px';
  for (const x of [183, 1465]) p.fillRect(x, 75, 400, 1);
  let i = 0;
  return {
    add(key, canvas) {
      const firstRow = Math.ceil(count / 2);
      const top = i < firstRow;
      const n = top ? firstRow : count - firstRow;
      const x = 1024 + ((top ? i : i - firstRow) - (n - 1) / 2) * Math.min(570, 1992 / n);
      const y = top ? 549 : 1054;
      i++;
      const halo = p.createRadialGradient(x, y - 222, 30, x, y - 222, 247);
      halo.addColorStop(0, '#ffdea242');
      halo.addColorStop(1, '#ffdea200');
      p.fillStyle = halo;
      p.fillRect(x - 245, y - 470, 490, 500);
      p.fillStyle = '#03091788';
      p.beginPath();
      p.ellipse(x, y, 131, 14, 0, 0, Math.PI * 2);
      p.fill();
      p.drawImage(canvas, x - 432, y - 465);
      p.fillStyle = '#ffedcc';
      p.font = 'bold 32px Georgia';
      p.fillText(
        key
          .slice(5)
          .replaceAll('-', ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase()),
        x,
        y + 58,
      );
    },
    async save() {
      await window.writeAsset('roster.webp', paper.toDataURL('image/webp', 0.97).split(',')[1]);
    },
  };
}
