import { DirectionalLight, HemisphereLight, OrthographicCamera, Scene, WebGLRenderer } from 'three';
import type { General } from './general';
import { COSTUMES, Model } from './model';
import { Motion } from './motion';
import { pose } from './pose';

export { COSTUMES };

// Keep the long diagonals clear of the face without turning the head away from the viewer.
const portraitYaw: Partial<Record<General['crest'], number>> = {
  jade: -0.08,
  tiger: -0.13,
  sky: -0.24,
  archer: -0.48,
};

/** One camera for the live terrace preview and the offline portrait export. */
export class Portrait {
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera(-90, 90, 60, -60, 1, 800);
  private readonly motion = new Motion();
  private readonly renderer: WebGLRenderer;
  private model?: Model;
  private sprite = '';
  private clock = 0;
  private yaw = 0;

  static create(): Portrait | undefined {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2', { antialias: true, alpha: true });
    if (context) return new Portrait(canvas, context);
    return undefined;
  }

  private constructor(
    private readonly canvas: HTMLCanvasElement,
    context: WebGL2RenderingContext,
  ) {
    this.renderer = new WebGLRenderer({ canvas, context });
    this.renderer.setSize(720, 480, false);
    this.canvas.dataset.testid = 'portrait';
    const key = new DirectionalLight(0xfff0da, 1.16);
    key.position.set(-6, 9, 6);
    const rim = new DirectionalLight(0xffd692, 2.65);
    rim.position.set(5, 6, -8);
    const bounce = new DirectionalLight(0xffdbc4, 0.87);
    bounce.position.set(2, -4, 9);
    this.scene.add(key, rim, bounce, new HemisphereLight(0xe9efff, 0xc18b9d, 1.36));
    const pitch = 0.083;
    this.camera.rotation.x = -pitch;
    // Leave ten percent under the feet, the same pivot as the sprite view.
    this.camera.position.set(0, 48 / Math.cos(pitch) + 300 * Math.sin(pitch), 300 * Math.cos(pitch));
  }

  select(sprite: string): HTMLCanvasElement | undefined {
    if (!COSTUMES[sprite]) return undefined;
    if (sprite !== this.sprite) {
      this.model?.dispose();
      this.sprite = sprite;
      this.canvas.dataset.sprite = sprite;
      this.model = new Model(this.scene, sprite, 1);
      this.model.root.scale.setScalar(this.model.general?.crest === 'oracle' ? 0.87 : this.model.general ? 0.94 : 1.03);
      const crest = this.model.general?.crest;
      this.yaw = crest ? (portraitYaw[crest] ?? -0.36) : -0.36;
      this.clock = 0;
    }
    this.update(0);
    return this.canvas;
  }

  update(dt: number): void {
    const model = this.model;
    if (!model) return;
    this.clock += dt;
    this.motion.yaw = this.yaw + Math.sin(this.clock * 1.45) * 0.07;
    pose(model, this.motion, this.clock, false, Infinity, 0, false, true, true);
    model.flush();
    this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    this.model?.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.canvas.remove();
  }
}
