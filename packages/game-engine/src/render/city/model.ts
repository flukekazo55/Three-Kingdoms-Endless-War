import {
  BoxGeometry,
  BufferAttribute,
  type BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  MeshPhongMaterial,
  type Object3D,
  SphereGeometry,
  type Scene,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Drapery, tailor, type Fabric } from './drapery';
import { GENERALS, dressGeneral, type General } from './general';

type Style = 'crescent' | 'lance' | 'twins' | 'bow' | 'fan' | 'staff' | 'saber';
export interface Costume {
  cloth: number;
  trim: number;
  sleeve: number;
  hair: number;
  style: Style;
  scale: number;
  beard?: boolean;
  helmet?: boolean;
  plume?: number;
}

const gold = 0xffc351;
const ink = 0x1b1422;
const steel = 0xe0f4ff;
const red = 0xe42a22;
const leather = 0x462422;

export const COSTUMES: Record<string, Costume> = {
  ...GENERALS,
  'enemy-yt-soldier': { cloth: 0x994632, trim: gold, sleeve: 0x713921, hair: ink, style: 'saber', scale: 0.74 },
  'enemy-yt-zealot': { cloth: 0xff9627, trim: gold, sleeve: 0x742828, hair: leather, style: 'staff', scale: 0.65 },
  'enemy-yt-armored': { cloth: 0x526177, trim: gold, sleeve: 0x26263c, hair: ink, style: 'crescent', helmet: true, scale: 0.89 },
  'boss-zhang-jiao': { cloth: 0xffb31f, trim: 0xffdf72, sleeve: 0xae251b, hair: 0xf3eacc, style: 'staff', beard: true, scale: 1.72 },
};

/** Build once in local joint space. Each coloured part of a crowd costs one instanced draw per joint. */
export class Model {
  readonly root = new Group();
  readonly costume: Costume;
  readonly general?: General;
  readonly drapery?: Drapery;
  readonly grunt: boolean;
  private readonly joints: Object3D[] = [];
  private readonly batches: InstancedMesh[] = [];
  private readonly material = new MeshPhongMaterial({ vertexColors: true, specular: 0x222222, shininess: 22 });
  private readonly pieces: BufferGeometry[] = [];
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
    this.grunt = key.startsWith('enemy-');
    this.general = GENERALS[key];
    this.root.scale.setScalar(this.costume.scale);
    if (this.general) {
      this.normal.setRGB(1.58, 1.64, 1.54);
      this.material.side = DoubleSide;
      this.material.shininess = 32;
      this.drapery = new Drapery();
      dressGeneral(this, this.general, (joint, mesh, fabric) => {
        this.joints.push(joint);
        this.parts.push(mesh);
        fabrics.push(fabric);
      });
    } else {
      this.normal.setRGB(1.38, 1.46, 1.36);
      this.buildEnemy(key);
    }
    for (const [i, geometry] of this.parts.entries()) {
      const fabric = fabrics[i];
      if (fabric) tailor(geometry, fabric, this.general?.crest === 'scholar' || this.general?.crest === 'imperial');
      const batch = new InstancedMesh(geometry, this.material, capacity);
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

  private buildEnemy(key: string): void {
    const c = this.costume;
    const skin = 0xffba79;
    this.tube(c.cloth, 0, 0, 0, 12, 17, 13);
    this.tube(c.trim, 0, -6, 0, 17, 17, 2);
    if (!this.grunt) {
      for (const side of [-1, 1]) {
        this.box(c.trim, side * 10, -1, 12, 7, 16, 3, side * 0.2);
        this.box(c.sleeve, side * 10, 0, 14, 5, 15, 2, side * 0.2);
      }
    }
    this.finish(this.hips);
    this.tube(c.cloth, 0, 7, 0, 16, 12, 18);
    this.tube(leather, 0, 0, 0, 14, 14, 5);
    this.box(c.trim, 0, 0, 14, 8, 5, 3);
    if (!this.grunt) {
      this.box(c.sleeve, 0, 11, 13, 24, 4, 5, -0.42);
      this.box(c.trim, 1, 12, 15, 23, 1.6, 2, -0.42);
      this.ball(c.trim, -6, 9, 15, 4, 4, 2);
    }
    this.finish(this.torso);
    if (!this.grunt) {
      // Split the cloak below the shoulders so its trailing edge can lag the turn.
      for (const side of [-1, 1]) {
        this.box(c.cloth, side * 8, -7.5, -3, 17, 17, 4, side * 0.14);
        this.box(c.trim, side * 16, -7.5, -4, 2.5, 17, 3, side * 0.14);
      }
      this.box(c.trim, 0, -9, -6, 9, 9, 2, Math.PI / 4);
      this.box(c.sleeve, 0, -9, -7, 5, 5, 2, Math.PI / 4);
      this.finish(this.cape);
      for (let i = -2; i <= 2; i++) {
        const drop = 13 - Math.abs(i) * 1.5;
        const fold = i % 2 ? -2 : 0;
        this.box(i % 2 ? c.cloth : c.sleeve, i * 7, -drop / 2, fold, 9, drop + 2, 3, i * 0.08);
        this.box(c.trim, i * 7.5, -drop, fold, 9, 2.2, 4, i * 0.08);
      }
      this.finish(this.hem);
    }
    this.face(skin, key);
    this.finish(this.head);
    for (const leg of this.legs) {
      this.tube(c.sleeve, 0, -5, 0, 6, 5, 13);
      this.finish(leg.thigh);
      this.tube(leather, 0, -6, 0, 5.5, 4, 13);
      if (!this.grunt) this.tube(c.trim, 0, -2, 0, 5.8, 5.8, 3);
      this.finish(leg.shin);
      this.ball(ink, 0, 0, 2.5, 5.6, 4, 8);
      this.finish(leg.boot);
    }
    for (let i = 0; i < 2; i++) {
      const arm = this.arms[i]!;
      this.tube(c.sleeve, 0, -5, 0, 6.5, 5, 12);
      this.ball(c.cloth, 0, 0, 0, 8, 6, 8);
      if (!this.grunt) {
        this.tube(c.trim, 0, -2, 0, 8.5, 9, 2.5);
        this.ball(c.trim, i ? 3 : -3, 2, 3, 7.5, 6, 6);
        this.ball(c.sleeve, i ? 5 : -5, 3, 7, 3.5, 3.5, 3);
      }
      this.finish(arm.shoulder);
      this.tube(c.trim, 0, -4, 0, 5.5, 4.5, 9);
      this.ball(skin, 0, -10, 0, 5, 5, 5);
      this.finish(arm.elbow);
      if (i === 1) {
        this.accessory(c);
        this.finish(arm.wrist);
      }
    }
  }

  private joint(parent: Object3D, x: number, y: number, z: number): Group {
    const node = new Group();
    node.position.set(x, y, z);
    parent.add(node);
    return node;
  }

  private face(skin: number, key: string): void {
    const c = this.costume;
    this.ball(c.hair, 0, 15, -3, 21, 20, 19);
    this.ball(skin, 0, 12, 4, 19, 17, 17);
    for (const side of [-1, 1]) {
      this.ball(skin, side * 18, 10, 2, 4, 5, 4);
      this.ball(ink, side * 7.5, 12, 19, 3.7, 5, 2.2);
      this.ball(0xffffff, side * 7.5 - 0.7, 13.8, 20.5, 1.2, 1.45, 1);
      this.box(ink, side * 8, 18, 18, 12, 3.2, 3, side * 0.32);
      if (!this.grunt) this.ball(0xf2815e, side * 12, 8, 16, 3.8, 1.6, 1.9);
    }
    this.box(0x842e26, 0, 5, 20, 5, 1.3, 1);
    if (this.grunt) {
      this.ball(c.sleeve, 0, 3, 12, 15, 7, 9);
      this.box(c.trim, 0, 3, 21, 4, 4, 2, 0.785);
    }
    if (c.beard) {
      const length = 16;
      this.paint(new CylinderGeometry(13, 3, length, 12).scale(1, 1, 0.44), c.hair, 0, 5 - length / 2, 15, 0);
      for (const side of [-1, 1]) this.ball(c.hair, side * 6, 4, 20, 7, 3, 3, -side * 0.42);
    }
    if (c.helmet) {
      this.ball(c.cloth, 0, 24, -1, 22.8, 15, 22);
      this.tube(c.trim, 0, 22, -1, 23, 23, 3);
      for (const side of [-1, 1]) {
        this.box(c.sleeve, side * 20, 14, -2, 5, 19, 22, side * 0.09);
        this.box(c.trim, side * 9, 27, 19, 19, 4, 4, side * 0.52);
      }
      if (!this.grunt) {
        for (const side of [-1, 1]) {
          this.ball(c.trim, side * 21, 24, 4, 4.5, 6, 9);
          this.ball(c.sleeve, side * 22, 24, 8, 3, 4, 6);
          this.ball(c.trim, side * 7, 34, 5, 2, 3, 14, side * 0.52);
        }
      } else {
        for (const side of [-1, 1]) this.paint(new CylinderGeometry(0, 5, 17, 6), c.trim, side * 19, 36, 0, -side * 0.52);
      }
      this.box(c.trim, 0, 26, 21, 10, 10, 4, 0.79);
      this.ball(c.sleeve, 0, 26, 24, 4, 4, 2);
    } else if (c.style === 'fan' || key === 'boss-zhang-jiao') {
      this.tube(c.sleeve, 0, 30, -2, 15, 21, 22);
      this.tube(c.trim, 0, 22, -2, 22, 22, 3);
      this.box(c.trim, 0, 30, 17, 9, 9, 3, 0.79);
      this.tube(c.trim, 0, 41, -2, 16, 16, 2);
      for (const side of [-1, 1]) this.box(c.cloth, side * 9, 31, 14, 3, 18, 3, side * 0.16);
    } else {
      this.tube(c.trim, 0, 24, 0, 20, 22, 8);
      this.ball(c.hair, 0, 36, -4, 10, 10, 10);
      this.tube(c.trim, 0, 34, -4, 10, 10, 4);
      if (this.grunt) this.box(c.trim, -16, 20, -14, 21, 7, 7, 0.6);
    }
  }

  private accessory(c: Costume): void {
    const style = c.style;
    if (style === 'saber') {
      this.box(gold, 0, 6, 0, 13, 3, 4);
      this.tube(steel, 0, 21, 0, 1, 4, 28);
    } else {
      this.tube(c.sleeve, 0, 6, 0, 1.8, 1.8, 72);
      this.tube(gold, 0, 38, 0, 3.5, 3, 8);
      this.ball(red, 0, 34, 0, 4, 5, 4);
      if (style === 'staff') {
        this.ball(gold, 0, 45, 0, 8, 8, 8);
        this.ball(0xff541a, 0, 45, 5, 5, 5, 5);
      } else if (style === 'crescent') {
        this.ball(steel, 3, 52, 0, 8, 16, 2.3, -0.28);
        this.ball(c.cloth, 0, 50, 1, 4, 11, 2.3, -0.2);
      } else this.tube(steel, 0, 51, 0, 0, 5, 21);
    }
  }

  private ball(color: number, x: number, y: number, z: number, w: number, h: number, d: number, angle = 0): void {
    const n = this.grunt ? 6 : 12;
    this.paint(new SphereGeometry(1, n, n / 2 + 1).scale(w, h, d), color, x, y, z, angle);
  }

  private box(color: number, x: number, y: number, z: number, w: number, h: number, d: number, angle = 0): void {
    this.paint(new BoxGeometry(w, h, d), color, x, y, z, angle);
  }

  private tube(color: number, x: number, y: number, z: number, top: number, bottom: number, height: number): void {
    this.paint(new CylinderGeometry(top, bottom, height, this.grunt ? 7 : 12), color, x, y, z, 0);
  }

  private paint(part: BufferGeometry, hex: number, x: number, y: number, z: number, angle: number): void {
    part.rotateZ(angle).translate(x, y, z);
    part.deleteAttribute('uv');
    const colors = new BufferAttribute(new Float32Array(part.getAttribute('position').count * 3), 3);
    const color = new Color(hex);
    for (let i = 0; i < colors.count; i++) colors.setXYZ(i, color.r, color.g, color.b);
    this.pieces.push(part.setAttribute('color', colors));
  }

  private readonly parts: BufferGeometry[] = [];
  private finish(joint: Object3D): void {
    this.parts.push(mergeGeometries(this.pieces));
    this.joints.push(joint);
    this.pieces.length = 0;
  }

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
    this.material.dispose();
  }
}
