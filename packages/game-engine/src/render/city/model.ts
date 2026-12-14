import {
  type BufferGeometry,
  Color,
  DoubleSide,
  Group,
  InstancedMesh,
  type MeshBasicMaterial,
  MeshPhongMaterial,
  type Object3D,
  type Scene,
} from 'three';
import { Drapery, tailor, type Fabric } from './drapery';
import { GENERALS, dressGeneral, isRobe, type General } from './general';
import { createFace } from './face-paint';
import { REBELS, dressRebel } from './rebels';

type Style = 'crescent' | 'lance' | 'twins' | 'bow' | 'fan' | 'staff' | 'saber';
export interface Costume {
  cloth: number;
  trim: number;
  sleeve: number;
  hair: number;
  style: Style;
  scale: number;
  beard?: boolean;
  plume?: number;
}

export const COSTUMES: Record<string, Costume> = { ...GENERALS, ...REBELS };

/** Build once in local joint space. Each coloured part of a crowd costs one instanced draw per joint. */
export class Model {
  readonly root = new Group();
  readonly costume: Costume;
  readonly general?: General;
  readonly drapery?: Drapery;
  readonly headTie?: Group;
  readonly halo?: Group;
  readonly pole?: Group;
  private readonly faceMaterial: MeshBasicMaterial;
  private readonly joints: Object3D[] = [];
  private readonly batches: InstancedMesh[] = [];
  private readonly material = new MeshPhongMaterial({ vertexColors: true, specular: 0x222222, shininess: 22 });
  private readonly normal = new Color(0xffffff);
  private readonly hurt = new Color(1.9, 0.48, 0.42);
  private readonly flash = new Color(2.6, 2.3, 1.7);
  private count = 0;

  readonly hips = this.joint(this.root, 0, 25, 0);
  readonly torso = this.joint(this.hips, 0, 4, 0);
  readonly head = this.joint(this.torso, 0, 21, 0);
  readonly beard = this.joint(this.head, 0, 0, 0);
  readonly cape = this.joint(this.torso, 0, 16, -10);
  readonly hem = this.joint(this.cape, 0, -15, -3);
  readonly plume = this.joint(this.head, 0, 41, -3);
  readonly legs = [-1, 1].map((side) => {
    const thigh = this.joint(this.hips, side * 7, 0, 0);
    const shin = this.joint(thigh, 0, -12, 0);
    const boot = this.joint(shin, 0, -12, 0);
    return { thigh, shin, boot };
  });
  readonly arms = [-1, 1].map((side) => {
    const shoulder = this.joint(this.torso, side * 15, 14, 0);
    const elbow = this.joint(shoulder, 0, -11, 0);
    const wrist = this.joint(elbow, 0, -10, 0);
    return { shoulder, elbow, wrist };
  });

  constructor(scene: Scene, key: string, capacity: number) {
    const fabrics: (Fabric | undefined)[] = [];
    this.costume = COSTUMES[key]!;
    this.general = GENERALS[key];
    this.root.scale.setScalar(this.costume.scale);
    const put = (joint: Object3D, mesh: BufferGeometry, fabric?: Fabric) => {
      this.joints.push(joint);
      this.parts.push(mesh);
      fabrics.push(fabric);
    };
    if (this.general) {
      this.material.side = DoubleSide;
      this.normal.setRGB(1.54, 1.6, 1.58);
      this.material.shininess = 32;
      this.drapery = new Drapery();
      if (this.general.crest === 'oracle') this.halo = this.joint(this.torso, 0, 29, -31);
      if (this.general.crest === 'jade' || this.general.crest === 'tiger') this.pole = this.joint(this.torso, 0, 0, 0);
      dressGeneral(this, this.general, put);
    } else {
      this.normal.setRGB(1.47, 1.53, 1.46);
      this.headTie = this.joint(this.head, 0, 21, -20);
      dressRebel(this, REBELS[key]!, this.headTie, put);
    }
    const face = createFace(this.general ?? REBELS[key]!);
    this.faceMaterial = face.material;
    put(this.head, face.geometry);
    for (const [i, geometry] of this.parts.entries()) {
      const fabric = fabrics[i];
      if (fabric && this.general) tailor(geometry, fabric, isRobe(this.general));
      const batch = new InstancedMesh(geometry, geometry === face.geometry ? this.faceMaterial : this.material, capacity);
      if (fabric && this.drapery) {
        batch.morphTargetInfluences = this.drapery[fabric].weights;
        // Three sizes the per-instance morph texture from count, before the first frame clears it.
        batch.setMorphAt(0, batch);
      }
      batch.frustumCulled = false; // slots are culled before posing, instance bounds change every tick
      batch.count = 0;
      batch.setColorAt(0, this.normal);
      this.batches[i] = batch;
      scene.add(batch);
    }
  }

  private joint(parent: Object3D, x: number, y: number, z: number): Group {
    const node = new Group();
    node.position.set(x, y, z);
    parent.add(node);
    return node;
  }

  private readonly parts: BufferGeometry[] = [];

  stamp(hit: boolean, hero: boolean): void {
    this.root.updateMatrixWorld(true);
    const tint = hit ? (hero ? this.hurt : this.flash) : this.normal;
    for (let i = 0; i < this.batches.length; i++) {
      const batch = this.batches[i]!;
      batch.setMatrixAt(this.count, this.joints[i]!.matrixWorld);
      batch.setColorAt(this.count, tint);
      if (batch.morphTexture) batch.setMorphAt(this.count, batch);
    }
    this.count++;
  }

  flush(): void {
    for (const batch of this.batches) {
      batch.count = this.count;
      if (!this.count) continue;
      batch.instanceMatrix.needsUpdate = true;
      batch.instanceColor!.needsUpdate = true;
      if (batch.morphTexture) batch.morphTexture.needsUpdate = true;
    }
    this.count = 0;
  }

  /** The roster changes costumes while keeping its camera, lights and renderer. */
  dispose(): void {
    for (const batch of this.batches) {
      batch.removeFromParent();
      batch.geometry.dispose();
      batch.dispose();
    }
    this.faceMaterial.map?.dispose();
    this.faceMaterial.dispose();
    this.material.dispose();
  }
}
