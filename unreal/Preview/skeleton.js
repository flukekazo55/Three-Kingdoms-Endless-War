import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// The runtime instances parts in joint space. A glTF skin needs one common
// bind space, with the scale folded into positions instead of the root bone.
export function createArmature(model, nodes, { waveArt, waveName, dragon = [] }) {
  const scale = model.root.scale.x * 0.01;
  const used = new Set([model.hem]);
  for (const joint of model.joints) for (let n = joint; n; n = n.parent) used.add(n);
  const joints = nodes.filter((node) => used.has(node));
  const bones = new Map();
  for (const joint of joints) {
    const bone = new T.Bone();
    bone.name = joint.name;
    bones.set(joint, bone);
    if (joint !== model.root) bones.get(joint.parent).add(bone);
  }
  const cloth = model.parts[model.joints.indexOf(model.cape)];
  cloth.computeBoundingBox();
  const { min, max } = cloth.boundingBox;
  const anchor = new T.Vector3(0, T.MathUtils.lerp(max.y, min.y, 0.48), 0);
  const front = model.costume.crest === 'imperial' || model.costume.crest === 'scholar' || model.costume.style === 'saber';
  // A portable clip has no simulation to move the projectile. Keep it on
  // its own bone so artists can retime or mute it independently in Blender.
  const wave = waveArt ? new T.Bone() : null;
  const ordered = [...bones.values()];
  if (wave) {
    wave.name = waveName;
    bones.get(model.root).add(wave);
    ordered.push(wave);
  }

  const serpent = model.costume.crest === 'tiger';
  const prefix = serpent ? 'imugi' : 'dragon';
  const spirit = dragon.map((_, i) => {
    const bone = new T.Bone();
    bone.name = prefix + (i ? '_coil_' + i : '_head');
    bones.get(model.root).add(bone);
    ordered.push(bone);
    return bone;
  });

  function copyPose() {
    for (const [joint, bone] of bones) {
      bone.position.copy(joint === model.hem ? anchor : joint.position).multiplyScalar(scale);
      bone.quaternion.copy(joint.quaternion);
      if (joint !== model.root) bone.scale.copy(joint.scale);
    }
  }
  function sample(clip, phase) {
    copyPose();
    // Compensate for the high game camera when editing the character at eye level.
    const head = bones.get(model.head);
    head.rotation.x += front ? 0.28 : 0.29;
    const swing = Math.sin(phase * Math.PI * 2);
    const lift = clip >= 2 ? Math.sin(phase * Math.PI) ** 2 : 0;
    const drag = clip === 1 ? 0.11 + 0.07 * swing : 0.032 * swing + 0.16 * lift;
    bones.get(model.hem).rotation.set(front || serpent ? -drag : drag, 0, 0.035 * swing);
    const f = clip === 2 ? phase * 16 : 0;
    if (spirit.length) {
      // Keep the flight path independent of the general's turning hips.
      const undoTurn = bones.get(model.root).quaternion.clone().invert();
      const fade = 1 - T.MathUtils.smoothstep(f, 13, 15);
      for (const [i, bone] of spirit.entries()) {
        const distance = (f - 6.4) * 0.29 - i * 0.113 * fade;
        const rise = T.MathUtils.smoothstep(distance, 0, 0.48);
        const t = Math.max(0, distance);
        bone.position.set(-0.16 - 0.79 * t, 0.65 + 0.12 * t + 0.115 * Math.sin(t * 5), 0.54 + 0.61 * t);
        bone.position.applyQuaternion(undoTurn);
        bone.rotation.set(0.08 - 0.17 * Math.cos(t * 5), -0.91, -0.09 * Math.sin(t * 5));
        bone.quaternion.premultiply(undoTurn);
        bone.scale.setScalar(0.001 + 10 * rise * fade * (1 - 0.046 * i));
      }
    }
    if (wave) {
      const travel = Math.max(0, (f - 8) / 8);
      const open = T.MathUtils.smoothstep(f, 6, 9) - T.MathUtils.smoothstep(f, 13, 15);
      wave.position.set(0, 0.79 - 0.1 * travel, 0.55 + 2.1 * travel);
      wave.scale.setScalar(0.001 + open * (6.2 + 5 * travel));
      if (waveName === 'jade_gust') wave.rotation.z = -Math.PI / 2;
      if (waveName === 'crimson_bolt') {
        // Place the wide flash at the extended tip and aim the texture's +X axis along the thrust.
        wave.scale.multiplyScalar(f < 8 ? 0.0001 : 1);
        wave.position.set(-0.06 + 0.24 * travel, 0.67, 1.14 + 2.1 * travel);
        wave.rotation.set(-0.57, -1.35, 0, 'YXZ');
      }
      if (waveName === 'azure_phoenix' || waveName === 'red_tiger') {
        wave.scale.multiplyScalar(f < 8 ? 0.0001 : 1);
        wave.rotation.set(-0.55, -0.24, -Math.PI / 2);
        wave.position.x = 0.46 * travel;
        wave.position.y += (waveName === 'red_tiger' ? -0.26 : 0.32) * travel;
      }
    }
  }

  function bind(root, geometries, paint, face, key) {
    copyPose();
    if (wave) {
      wave.position.set(0, 0.6, 0);
      wave.scale.setScalar(1);
    }
    for (const bone of spirit) {
      bone.position.set(0, 0.65, 0);
      bone.quaternion.identity();
      bone.scale.setScalar(1);
    }
    root.add(ordered[0]);
    root.updateMatrixWorld(true);
    const skeleton = new T.Skeleton(ordered);
    const hemIndex = joints.indexOf(model.hem);
    const metres = new T.Matrix4().makeScale(0.01, 0.01, 0.01);
    let faceStart = 0;
    for (const [i, g] of geometries.entries()) {
      const joint = model.joints[i],
        index = joints.indexOf(joint);
      if (index < 0) throw Error('Part missing from skeleton: ' + joint.name);
      const position = g.attributes.position;
      const indices = new Uint16Array(position.count * 4);
      const weights = new Float32Array(position.count * 4);
      for (let v = 0; v < position.count; v++) {
        // Keep hard armour and the expression rigid. Feather the lower cloth
        // across two bones so a bent hem has no visible hinge or gap.
        const hem = joint === model.cape ? 1 - T.MathUtils.smoothstep(position.getY(v), min.y + (max.y - min.y) * 0.09, anchor.y + 2) : 0;
        indices[4 * v] = index;
        indices[4 * v + 1] = hemIndex;
        weights[4 * v] = 1 - hem;
        weights[4 * v + 1] = hem;
      }
      g.setAttribute('skinIndex', new T.BufferAttribute(indices, 4));
      g.setAttribute('skinWeight', new T.BufferAttribute(weights, 4));
      if (!g.attributes.uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(position.count * 2), 2));
      g.applyMatrix4(new T.Matrix4().multiplyMatrices(metres, joint.matrixWorld));
      if (model.batches[i].material !== model.faceMaterial) faceStart += g.index.count;
      else if (i !== geometries.length - 1) throw Error('The expression must be the last part');
    }
    const materials = [paint, face];
    const waveStart = geometries.reduce((n, g) => n + g.index.count, 0);
    if (wave) {
      const plane = new T.PlaneGeometry(0.12, waveName === 'crimson_bolt' ? 0.06 : 0.12).translate(0, 0.6, 0);
      const ids = new Uint16Array(16);
      const weights = new Float32Array(16);
      for (let i = 0; i < 4; i++) {
        ids[4 * i] = ordered.indexOf(wave);
        weights[4 * i] = 1;
      }
      plane.setAttribute('skinIndex', new T.BufferAttribute(ids, 4));
      plane.setAttribute('skinWeight', new T.BufferAttribute(weights, 4));
      plane.setAttribute('color', new T.BufferAttribute(new Float32Array(12).fill(1), 3));
      geometries.push(plane);
      const map = new T.CanvasTexture(waveArt);
      map.colorSpace = T.SRGBColorSpace;
      materials.push(new T.MeshBasicMaterial({ map, transparent: true, side: T.DoubleSide, depthWrite: false, vertexColors: true }));
    }
    if (spirit.length) {
      for (const [i, bone] of spirit.entries()) {
        const part = dragon[i].clone().scale(0.1, 0.1, 0.1).translate(0, 0.65, 0);
        const count = part.attributes.position.count;
        const indices = new Uint16Array(count * 4),
          weights = new Float32Array(count * 4);
        const index = ordered.indexOf(bone);
        for (let j = 0; j < count; j++) {
          indices[j * 4] = index;
          weights[j * 4] = 1;
        }
        part.setAttribute('skinIndex', new T.BufferAttribute(indices, 4));
        part.setAttribute('skinWeight', new T.BufferAttribute(weights, 4));
        part.setAttribute('uv', new T.BufferAttribute(new Float32Array(count * 2), 2));
        geometries.push(part);
      }
      materials.push(
        new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.69, emissive: serpent ? 0x240105 : 0x002219 }),
      );
    }
    const geometry = mergeGeometries(geometries);
    geometry.addGroup(0, faceStart, 0);
    geometry.addGroup(faceStart, waveStart - faceStart, 1);
    if (wave || spirit.length) geometry.addGroup(waveStart, geometry.index.count - waveStart, 2);
    const mesh = new T.SkinnedMesh(geometry, materials);
    mesh.name = key;
    mesh.bind(skeleton, new T.Matrix4());
    root.add(mesh);
    for (const g of geometries) g.dispose();
  }
  return { bones: ordered, sample, bind };
}
