import type { Simulation } from '@tks/game-core';
import type * as Phaser from 'phaser';
import {
  CircleGeometry,
  DoubleSide,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MathUtils,
  PlaneGeometry,
  RepeatWrapping,
  ShadowMaterial,
  SRGBColorSpace,
  Texture,
  type BufferGeometry,
  type Scene,
} from 'three';
import { CHUNK, planChunk } from '../decor-plan';
import { Lanterns } from './lanterns';
import { courtyard } from './courtyard';
import type { CityKit } from './city-kit';

type Floor = Mesh<PlaneGeometry, MeshBasicMaterial>;
type Building = Mesh<BufferGeometry, MeshLambertMaterial>;
const plane = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
const UNITS = 50; // Blender metres to simulation units

/** Ground art stays on the simulation plane. Only the landmarks rise above it. */
export class Streets {
  private readonly solid = new MeshLambertMaterial({ vertexColors: true, shadowSide: DoubleSide });
  private readonly faded = new MeshLambertMaterial({
    vertexColors: true,
    shadowSide: DoubleSide,
    transparent: true,
    opacity: 0.21,
    depthWrite: false,
  });
  private readonly damaged = new MeshLambertMaterial({ vertexColors: true, shadowSide: DoubleSide, color: 0x766f6c });
  private readonly hit = new MeshLambertMaterial({ vertexColors: true, shadowSide: DoubleSide, color: 0xffa088 });
  private readonly landmarks: Building[] = [];
  private active = 0;
  private readonly inns: { house: Building; pad: Floor; ring: Floor; hp: number }[] = [];
  private readonly lanterns: Lanterns;
  private readonly petals = new InstancedMesh(
    new CircleGeometry(1, 6).scale(3.6, 1.6, 1),
    new MeshBasicMaterial({ color: 0xffb2ae, side: DoubleSide }),
    46,
  );
  private readonly petalMatrix = new Matrix4();
  private readonly meadow: Floor;
  private readonly shade = new Mesh(plane, new ShadowMaterial({ opacity: 0.42, color: 0x0c1731, depthWrite: false }));
  private cx = NaN;
  private cz = NaN;

  constructor(
    private readonly scene: Scene,
    private readonly kit: CityKit,
    private readonly sim: Simulation,
    private readonly seed: number,
    textures: Phaser.Textures.TextureManager,
  ) {
    this.lanterns = new Lanterns(scene);
    this.petals.frustumCulled = false;
    scene.add(this.petals);
    const floor = (key: string, x: number, z: number, w: number, y: number) => {
      const map = new Texture(textures.get(key).getSourceImage());
      map.colorSpace = SRGBColorSpace;
      map.needsUpdate = true;
      const mesh = new Mesh(
        plane,
        new MeshBasicMaterial({ map, color: y > 0 ? 0xffffff : 0x677ca6, transparent: y > 0, depthWrite: y <= 0 }),
      );
      mesh.scale.set(w, 1, w);
      mesh.position.set(x, y, z);
      scene.add(mesh);
      return mesh;
    };
    this.meadow = floor('valley-meadow', 0, 0, CHUNK * 12, -1);
    const grass = this.meadow.material.map!;
    grass.wrapS = grass.wrapT = RepeatWrapping;
    grass.repeat.set(12, 12);
    for (let x = -2; x < 2; x++) {
      for (let z = -2; z < 2; z++) floor(`terrain-taoyuan-${x}-${z}`, (x + 0.5) * CHUNK, (z + 0.5) * CHUNK, CHUNK, 0);
    }
    const plaza = new Mesh(plane, new MeshBasicMaterial({ map: courtyard(), alphaTest: 0.45 }));
    plaza.scale.set(1024, 1, 640);
    plaza.position.y = 0.3;
    this.shade.scale.set(3600, 1, 3600);
    this.shade.receiveShadow = true;
    scene.add(plaza, this.shade);
    const radius = sim.stage.taverns?.radius ?? 0;
    for (const t of sim.taverns) {
      const house = new Mesh(kit.get('prop-valley-inn')!, this.solid);
      house.castShadow = house.receiveShadow = true;
      house.scale.setScalar(UNITS);
      house.position.set(t.x, 0, t.y - radius + 10);
      scene.add(house);
      const size = (radius * 128) / 60;
      const pad = floor('decal-heal', t.x, t.y, size, 0.6);
      const ring = floor('decal-heal-runes', t.x, t.y, size, 0.8);
      this.inns.push({ house, pad, ring, hp: t.hp });
    }
  }

  update(x: number, z: number, time: number, view: Phaser.Geom.Rectangle): void {
    const cx = Math.round(x / CHUNK);
    const cz = Math.round(z / CHUNK);
    this.shade.position.set(x, 0.5, z);
    if (cx !== this.cx || cz !== this.cz) this.stream(cx, cz);
    this.lanterns.begin(time);
    for (let i = 0; i < this.inns.length; i++) {
      const inn = this.inns[i]!;
      const t = this.sim.taverns[i]!;
      inn.ring.visible = inn.pad.visible = t.rebuild <= 0;
      inn.ring.rotation.y = -time * 0.35;
      inn.pad.material.opacity = 0.65 + Math.sin(time * 3) * 0.09;
      this.occlude(inn.house, view, t.rebuild > 0 ? this.damaged : t.hp < inn.hp ? this.hit : this.solid);
      inn.hp = t.hp;
    }
    for (let i = 0; i < this.active; i++) this.occlude(this.landmarks[i]!, view, this.solid);
    this.lanterns.flush();
    // Wind carries a sparse, repeating field past the camera. Keep the pattern anchored to the streets.
    for (let i = 0; i < this.petals.count; i++) {
      const phase = time + i * 5.73;
      const px = x + MathUtils.euclideanModulo(i * 613 + time * 31 + Math.sin(phase) * 18 - x + 900, 1800) - 900;
      const pz = z + MathUtils.euclideanModulo(i * 367 + time * 9 - z + 800, 1600) - 800;
      const height = 195 - ((phase * 24) % 195);
      this.petalMatrix.makeRotationZ(phase * 1.7).setPosition(px, height, pz);
      this.petals.setMatrixAt(i, this.petalMatrix);
    }
    this.petals.instanceMatrix.needsUpdate = true;
  }

  private occlude(mesh: Building, view: Phaser.Geom.Rectangle, normal: MeshLambertMaterial): void {
    const { x, z } = mesh.position;
    mesh.visible = x > view.left - 580 && x < view.right + 580 && z > view.top - 500 && z < view.bottom + 830;
    if (!mesh.visible) return;
    const bounds = mesh.geometry.boundingBox!;
    const p = this.sim.player;
    const dx = (p.x - x) / mesh.scale.x;
    const dz = (p.y - z) / UNITS;
    const covers = dx > bounds.min.x - 0.55 && dx < bounds.max.x + 0.55 && dz < bounds.max.z + 0.1 && dz > bounds.min.z - bounds.max.y;
    if (!covers && normal !== this.damaged) this.lanterns.add(mesh);
    mesh.material = covers ? this.faded : normal;
  }

  private stream(cx: number, cz: number): void {
    this.cx = cx;
    this.cz = cz;
    this.meadow.position.set(cx * CHUNK, -1, cz * CHUNK);
    let count = 0;
    for (let i = cx - 2; i <= cx + 1; i++) {
      for (let j = cz - 2; j <= cz + 1; j++) {
        for (const item of planChunk(i, j, this.seed)) {
          const geometry = this.kit.get(item.key);
          if (!geometry || this.sim.taverns.some((t) => (t.x - item.x) ** 2 + (t.y - item.y) ** 2 < 215 ** 2)) continue;
          let mesh = this.landmarks[count++];
          if (!mesh) {
            mesh = new Mesh(geometry, this.solid);
            mesh.castShadow = mesh.receiveShadow = true;
            this.landmarks.push(mesh);
            this.scene.add(mesh);
          }
          mesh.geometry = geometry;
          mesh.position.set(item.x, 0, item.y);
          mesh.scale.set(item.flip ? -UNITS : UNITS, UNITS, UNITS);
        }
      }
    }
    for (let i = count; i < this.active; i++) this.landmarks[i]!.visible = false;
    this.active = count;
  }
}
