/// <reference types="vite/client" />
/**
 * Processed art (`pnpm art`), keyed by file name: `assets/characters/char-guan-yu.png` → `char-guan-yu`.
 * Dropping a new PNG into assets/ makes it available under that key; it replaces any placeholder.
 */
function byName(files: Record<string, string>): Readonly<Record<string, string>> {
  return Object.fromEntries(
    Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, path.lastIndexOf('.')), url]),
  );
}

export const ART = byName(import.meta.glob<string>('../assets/**/*.{png,jpg,webp}', { eager: true, import: 'default', query: '?url' }));
export const MUSIC = byName(import.meta.glob<string>('../assets/music/*.{mp3,m4a}', { eager: true, import: 'default', query: '?url' }));

/** Art files are drawn at 2x game size for high-DPI screens. */
export const ART_RESOLUTION = 2;

/** Placeholders painted at 2x (props, ground); filled in at boot. */
export const HIRES = new Set<string>();

/** Display scale for a texture key: real art and HIRES placeholders are 2x, other placeholders 1x. */
export const textureScale = (key: string): number => (key in ART || HIRES.has(key) ? 1 / ART_RESOLUTION : 1);

/** Original Taoyuan landmark kit for the live battle camera. */
export { default as CITY_MODEL } from '../assets/models/taoyuan-city.glb?url';
