import * as T from 'three';
import { Sculpt } from '../../../packages/game-engine/src/render/city/sculpt';
import { groundSize, landmarks, pads } from '../../luoyang.mjs';

export function standard() {
  const s = new Sculpt('crowd');
  const gold = 0xe8a03e;
  s.band(0x362032, 0, 72, 0, 3, 4, 144);
  s.band(0x48364c, 0, 7, 0, 12, 16, 14);
  s.band(gold, 0, 13, 0, 12, 13, 4);
  s.oval(gold, 0, 141, 0, 6, 12, 6);
  s.oval(gold, 0, 130, 0, 39, 3, 3);
  for (const d of [-1, 1]) {
    s.oval(0xd42746, d * 34, 120, 0, 3, 9, 3);
    s.lock(gold, [
      [d * 26, 129, 0, 2],
      [d * 26, 78, 1, 2],
      [d * 26, 48, 5, 2],
    ]);
  }
  // Double-sided swallowtail with a horned mask picked out in gold.
  for (let i = -6; i <= 6; i++) s.oval(Math.abs(i) === 6 ? gold : 0x741047, i * 4, 91 - Math.abs(i), 0, 3.2, 40 + Math.abs(i), 3, 0, 8);
  s.oval(gold, 0, 94, 5, 14, 16, 3, 0, 8);
  for (const d of [-1, 1]) {
    s.lock(gold, [
      [d * 9, 96, 4, 4],
      [d * 17, 106, 5, 3],
      [d * 18, 119, 5, 0.2],
    ]);
    s.oval(0x47152a, d * 6, 94, 8, 5, 2, 2, 0.44 * d);
    s.oval(gold, d * 7, 79, 5, 2, 6, 2);
  }
  return s.take().scale(0.02, 0.02, 0.02);
}
export class Keep {
  group = new T.Group();
  solid = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  faded = new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.22, depthWrite: false });
  props = [];
  constructor(kit, pics) {
    const banner = standard();
    const map = new T.Texture(pics['terrain-luoyang']);
    map.colorSpace = T.SRGBColorSpace;
    map.needsUpdate = true;
    this.group.add(new T.Mesh(new T.PlaneGeometry(groundSize, groundSize).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map })));
    const add = (key, x, z, flip = false, inn = -1) => {
      const geometry = key === 'standard' ? banner : kit.get('prop-valley-' + key);
      if (!geometry.boundingBox) geometry.computeBoundingBox();
      const mesh = new T.Mesh(geometry, this.solid);
      mesh.position.set(x, 0, z);
      mesh.scale.set(flip ? -50 : 50, 50, 50);
      mesh.userData.inn = inn;
      this.group.add(mesh);
      this.props.push(mesh);
    };
    for (const item of landmarks) add(...item);
    pads.forEach(([x, y], i) => add('inn', x, y - 46, false, i));
  }
  update(x, z, taverns) {
    for (const mesh of this.props) {
      const dx = (x - mesh.position.x) / mesh.scale.x,
        dz = (z - mesh.position.z) / 50;
      mesh.visible = Math.abs(dx) < 16 && Math.abs(dz) < 16;
      if (!mesh.visible) continue;
      const { min, max } = mesh.geometry.boundingBox;
      const inn = mesh.userData.inn;
      if (inn >= 0) mesh.scale.y = taverns[inn].rebuild > 0 ? 12 : 50;
      mesh.material = dx > min.x - 0.55 && dx < max.x + 0.55 && dz < max.z + 0.1 && dz > min.z - max.y ? this.faded : this.solid;
    }
  }
}
