import { CITY_MODEL } from '@tks/game-assets';
import { Mesh, type BufferGeometry } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export type CityKit = ReadonlyMap<string, BufferGeometry>;

export async function loadCityKit(): Promise<CityKit | undefined> {
  if (!window.WebGL2RenderingContext) return;
  try {
    const gltf = await new GLTFLoader().loadAsync(CITY_MODEL);
    const kit = new Map<string, BufferGeometry>();
    gltf.scene.traverse((node) => {
      if (node instanceof Mesh) {
        node.geometry.computeBoundingBox();
        node.geometry.userData.lights = node.userData.lights;
        kit.set('prop-valley-' + node.name, node.geometry);
      }
    });
    return kit;
  } catch (error) {
    console.warn('City models unavailable, using the sprite view.', error);
    return;
  }
}
