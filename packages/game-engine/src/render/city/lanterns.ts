import {
  AdditiveBlending,
  CanvasTexture,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  type Mesh,
  type Scene,
} from 'three';
import { ELEVATION } from './motion';

function glow(lantern: boolean): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, lantern ? '#ffbe69ff' : '#ff9c4499');
  fade.addColorStop(0.14, lantern ? '#ff5822d9' : '#ff932b79');
  fade.addColorStop(0.4, '#ff691434');
  fade.addColorStop(1, '#fe720b00');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 128, 128);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return map;
}

function batch(scene: Scene, angle: number, lantern: boolean): InstancedMesh<PlaneGeometry, MeshBasicMaterial> {
  const mesh = new InstancedMesh(
    new PlaneGeometry(1, 1).rotateX(angle),
    new MeshBasicMaterial({ map: glow(lantern), blending: AdditiveBlending, transparent: true, depthWrite: false }),
    256,
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  scene.add(mesh);
  return mesh;
}

/** Two instanced draws for the neighbourhood, independent of the number of light sources. */
export class Lanterns {
  private readonly lamps: InstancedMesh<PlaneGeometry, MeshBasicMaterial>;
  private readonly pools: InstancedMesh<PlaneGeometry, MeshBasicMaterial>;
  private readonly matrix = new Matrix4();

  constructor(scene: Scene) {
    this.lamps = batch(scene, -ELEVATION, true);
    this.pools = batch(scene, -Math.PI / 2, false);
  }

  begin(time: number): void {
    this.lamps.count = this.pools.count = 0;
    this.lamps.material.opacity = 0.93 + 0.06 * Math.sin(time * 4.5);
  }

  add(mesh: Mesh): void {
    // Packed Blender anchors are in local glTF coordinates. The fourth field distinguishes lanterns from window paper.
    const points: number[] | undefined = mesh.geometry.userData.lights;
    if (!points) return;
    for (let i = 0; i < points.length; i += 4) {
      if (this.lamps.count >= this.lamps.instanceMatrix.count) break;
      const x = mesh.position.x + mesh.scale.x * points[i]!;
      const y = mesh.scale.y * points[i + 1]!;
      const z = mesh.position.z + mesh.scale.z * points[i + 2]!;
      const lantern = points[i + 3];
      const size = lantern ? 66 : 84;
      // Slight bias towards the camera keeps the centre in front of the paper shade.
      this.matrix.makeScale(size, size, size).setPosition(x, y + 7, z + 8);
      this.lamps.setMatrixAt(this.lamps.count++, this.matrix);
      if (lantern) {
        this.matrix.makeScale(136, 1, 132).setPosition(x, 1.3, z + 15);
        this.pools.setMatrixAt(this.pools.count++, this.matrix);
      }
    }
  }

  flush(): void {
    this.lamps.instanceMatrix.needsUpdate = true;
    this.pools.instanceMatrix.needsUpdate = true;
  }
}
