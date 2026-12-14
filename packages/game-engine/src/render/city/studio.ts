// Offline entry point for pnpm portraits. The game only imports the models.
import { OrthographicCamera, Scene, WebGLRenderer } from 'three';
import { CRYSTALS, Crystals, crystalHeight } from './crystals';
import { ELEVATION } from './motion';
export { Portrait, COSTUMES } from './portrait';
export { FACE_SHEET } from '../../face-sheet';

export function crystalStills(): Record<string, string> {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(384, 384);
  const camera = new OrthographicCamera(-22, 22, 22, -22, 1, 200);
  const scene = new Scene();
  const batch = new Crystals(scene, 1);
  const images: Record<string, string> = {};
  camera.rotation.x = -ELEVATION;
  for (const tier of [0, 1, 2] as const) {
    const { key, size } = CRYSTALS[tier];
    const phase = 0.38;
    camera.zoom = 1 / size;
    camera.position.set(0, crystalHeight(tier, phase) + 80 * Math.sin(ELEVATION), 80 * Math.cos(ELEVATION));
    camera.updateProjectionMatrix();
    batch.begin();
    batch.add(tier, 0, 0, phase, false);
    batch.flush();
    renderer.render(scene, camera);
    images[key] = renderer.domElement.toDataURL().split(',')[1]!;
  }
  renderer.dispose();
  renderer.forceContextLoss();
  return images;
}
