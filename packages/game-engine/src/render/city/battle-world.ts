import type { Enemy, Simulation } from '@tks/game-core';
import type * as Phaser from 'phaser';
import {
  CanvasTexture,
  DirectionalLight,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  PlaneGeometry,
  RingGeometry,
  Scene,
  WebGLRenderer,
  BasicShadowMap,
} from 'three';
import type { Quality } from '../../settings';
import type { CityKit } from './city-kit';
import { Crystals } from './crystals';
import { COSTUMES, Model } from './model';
import { cameraZoom, ELEVATION, FORESHORTEN, Motion } from './motion';
import { pose } from './pose';
import { Streets } from './streets';

function shadows(capacity: number): InstancedMesh {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const fade = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  fade.addColorStop(0, '#261928aa');
  fade.addColorStop(0.52, '#29193566');
  fade.addColorStop(1, '#301d2700');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 64, 64);
  const shadow = new InstancedMesh(
    new PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ map: new CanvasTexture(canvas), transparent: true, depthWrite: false }),
    capacity,
  );
  shadow.frustumCulled = false;
  shadow.renderOrder = 1;
  return shadow;
}

/** Underlay for Phaser's transparent effects canvas. Both cameras share a single ground transform. */
export class BattleWorld {
  private readonly scene = new Scene();
  private readonly sun = new DirectionalLight(0xffbf91, 1.86);
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 1, 16000);
  private readonly city: Streets;
  private readonly hero: Model;
  private readonly models: Record<string, Model> = {};
  private readonly batches: Model[] = [];
  private readonly motions: Motion[];
  private readonly shade: InstancedMesh;
  private readonly focus = new Mesh(
    new RingGeometry(25, 27, 48).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ color: 0xa1ffdd, transparent: true, depthWrite: false }),
  );
  private readonly matrix = new Matrix4();
  private readonly renderer: WebGLRenderer;
  private clock = 0;
  private dt = 0;
  private alpha = 0;
  private heading = 0.32;
  private aim = 0;
  private spin = false;
  readonly player = new Motion();
  readonly crystals: Crystals;

  static create(scene: Phaser.Scene, kit: CityKit | undefined, sim: Simulation, seed: number, quality: Quality): BattleWorld | undefined {
    if (!kit || !COSTUMES[sim.character.sprite] || Object.values(sim.content.enemies).some((e) => !COSTUMES[e.sprite])) return;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!context) return;
    return new BattleWorld(scene, kit, sim, seed, context, quality);
  }

  private constructor(
    phaser: Phaser.Scene,
    kit: CityKit,
    private readonly sim: Simulation,
    seed: number,
    context: WebGL2RenderingContext,
    quality: Quality,
  ) {
    const canvas = context.canvas as HTMLCanvasElement;
    this.renderer = new WebGLRenderer({ canvas, context });
    canvas.style.cssText = 'position:absolute;inset:0;z-index:-1;pointer-events:none';
    canvas.dataset.testid = 'city';
    phaser.game.canvas.before(canvas);
    this.camera.rotation.x = -ELEVATION;
    const sun = this.sun;
    sun.castShadow = true;
    const resolution = quality === 'high' ? 1536 : 768;
    sun.shadow.mapSize.set(resolution, resolution);
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 1.5;
    Object.assign(sun.shadow.camera, { left: -1250, right: 1250, top: 1250, bottom: -1250, near: 1, far: 5000 });
    sun.shadow.camera.updateProjectionMatrix();
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = BasicShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.scene.add(sun, sun.target, new HemisphereLight(0x95baff, 0x9372bd, 1.44));
    this.city = new Streets(this.scene, kit, sim, seed, phaser.textures);
    this.hero = new Model(this.scene, sim.character.sprite, 1);
    this.batches.push(this.hero);
    for (const def of Object.values(sim.content.enemies)) {
      const batch = new Model(this.scene, def.sprite, def.boss ? 1 : sim.enemies.capacity);
      this.batches.push(batch);
      this.models[def.sprite] = batch;
    }
    this.motions = Array.from({ length: sim.enemies.capacity }, () => new Motion());
    this.shade = shadows(sim.enemies.capacity + 1);
    this.crystals = new Crystals(this.scene, sim.gems.capacity);
    this.focus.renderOrder = 3;
    this.scene.add(this.shade, this.focus);
    phaser.cameras.main.on('followupdate', this.draw, this);
    phaser.events.once('shutdown', () => {
      phaser.cameras.main?.off('followupdate', this.draw, this);
      this.dispose();
    });
  }

  resize(width: number, height: number, cam: Phaser.Cameras.Scene2D.Camera): void {
    const zoom = cameraZoom(width, height);
    cam.setZoom(zoom, zoom * FORESHORTEN);
    this.renderer.setSize(width, height);
    this.camera.left = -width / (2 * zoom);
    this.camera.right = -this.camera.left;
    this.camera.top = height / (2 * zoom);
    this.camera.bottom = -this.camera.top;
    this.camera.updateProjectionMatrix();
  }

  snapshot(): void {
    this.player.snapshot(this.sim.player.x, this.sim.player.y);
    for (const e of this.sim.enemies.list) this.motions[e.slot]!.snapshot(e.x, e.y);
  }

  attack(angle: number, spin: boolean): void {
    this.aim = Math.PI / 2 - angle;
    this.spin = spin;
  }

  begin(dt: number, alpha: number, attackTime: number): void {
    const p = this.sim.player;
    this.dt = dt;
    this.alpha = alpha;
    this.clock += dt;
    this.shade.count = 0;
    this.crystals.begin();
    if (p.moving) this.heading = Math.atan2(p.facingX, p.facingY);
    this.player.update(dt, alpha, p.x, p.y, this.heading, this.hero.costume.scale, 0);
    this.shadow(this.player, this.hero.costume.scale);
    this.focus.position.set(this.player.x, 1.5, this.player.z);
    this.focus.material.opacity = 0.75 + Math.sin(this.clock * 3) * 0.15;
    pose(this.hero, this.player, this.clock, p.invuln > 0 && Math.sin(this.clock * 21) > 0, attackTime, this.aim, this.spin, true);
  }

  enemy(e: Enemy, attackTime: number): void {
    const model = this.models[e.def.sprite]!;
    const move = this.motions[e.slot]!;
    const yaw = Math.atan2(this.player.x - e.x, this.player.z - e.y);
    move.update(this.dt, this.alpha, e.x, e.y, yaw, model.costume.scale, e.slot);
    this.shadow(move, model.costume.scale);
    pose(model, move, this.clock + e.slot, e.hitFlash > 0, attackTime, yaw, false, false);
  }

  private shadow(move: Motion, scale: number): void {
    this.matrix.makeScale(scale * 66, 1, scale * 48).setPosition(move.x + 4 * scale, 1, move.z - 3 * scale);
    this.shade.setMatrixAt(this.shade.count++, this.matrix);
  }

  private draw(cam: Phaser.Cameras.Scene2D.Camera): void {
    // Phaser finishes the follow and shake transforms just before this event.
    const transform = cam.getViewMatrix();
    const x = (cam.width / 2 - transform.e) / cam.zoomX;
    const z = (cam.height / 2 - transform.f) / cam.zoomY;
    // Only static scenery casts into this map. Reuse it as the crowd moves.
    const target = this.sun.target.position;
    if (this.renderer.shadowMap.needsUpdate || Math.abs(x - target.x) > 260 || Math.abs(z - target.z) > 260) {
      target.set(x, 0, z);
      this.sun.position.set(x - 1220, 1460, z + 480);
      this.renderer.shadowMap.needsUpdate = true;
    }
    this.camera.position.set(x, 8000 * FORESHORTEN, z + 8000 * Math.cos(ELEVATION));
    this.city.update(x, z, this.clock, cam.worldView);
    for (const model of this.batches) model.flush();
    this.crystals.flush();
    this.shade.instanceMatrix.needsUpdate = true;
    this.renderer.render(this.scene, this.camera);
  }

  private dispose(): void {
    this.scene.traverse((object) => {
      if (object instanceof Mesh) {
        if (object instanceof InstancedMesh) object.dispose();
        object.geometry.dispose();
        object.material.map?.dispose();
        object.material.dispose();
      }
    });
    this.sun.shadow.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }
}
