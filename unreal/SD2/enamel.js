import { GLTFExporter as Exporter } from 'three/addons/exporters/GLTFExporter.js';
import * as T from 'three';

// Separate the existing vertex-painted metal from silk. The expression and
// attack layers have their own UVs and must retain their original index spans.
export class GLTFExporter extends Exporter {
  async parseAsync(root, options) {
    root.traverse((node) => {
      if (!node.isSkinnedMesh) return;
      const g = node.geometry,
        paint = node.material[0],
        [cloth, ...other] = g.groups;
      const indices = g.index.array,
        rgb = g.attributes.color;
      const metal = new T.MeshStandardMaterial({
        name: 'Polished gilt',
        vertexColors: true,
        roughness: 0.29,
        metalness: 0.39,
        side: T.DoubleSide,
      });
      const satin = metal.clone();
      satin.name = 'Moon silver';
      satin.metalness = 0.36;
      satin.roughness = 0.34;
      paint.roughness = 0.59;
      paint.name = 'Dyed silk';
      const slots = [0, node.material.push(metal) - 1, node.material.push(satin) - 1];
      function bucket(i) {
        const r = rgb.getX(i),
          green = rgb.getY(i),
          b = rgb.getZ(i);
        if (r > green * 1.32 && green > b * 2.75 && green > 0.052) return 1;
        if (r > 0.26 && b > r * 1.05 && b < green * 1.6) return 2;
        return 0;
      }
      const sorted = new Uint32Array(cloth.count);
      let k = 0;
      g.clearGroups();
      for (const [slot, material] of slots.entries()) {
        const start = k;
        for (let i = 0; i < cloth.count; i += 3) {
          if (bucket(indices[i]) !== slot) continue;
          sorted[k++] = indices[i];
          sorted[k++] = indices[i + 1];
          sorted[k++] = indices[i + 2];
        }
        if (k > start) g.addGroup(start, k - start, material);
      }
      if (k !== cloth.count) throw Error('Incomplete enamel layers');
      indices.set(sorted);
      for (const group of other) g.addGroup(group.start, group.count, group.materialIndex);
    });
    return super.parseAsync(root, options);
  }
}
