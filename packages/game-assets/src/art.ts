/// <reference types="vite/client" />
/**
 * Processed art (`pnpm art`), keyed by file name: `assets/characters/char-guan-yu.png` → `char-guan-yu`.
 * Dropping a new PNG into assets/ makes it available under that key; it replaces any placeholder.
 */
const files = import.meta.glob<string>('../assets/**/*.png', { eager: true, import: 'default', query: '?url' });

export const ART: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -'.png'.length), url]),
);

/** Art files are drawn at 2x game size for high-DPI screens. */
export const ART_RESOLUTION = 2;

/** Display scale for a texture key: real art is 2x, generated placeholders are 1x. */
export const textureScale = (key: string): number => (key in ART ? 1 / ART_RESOLUTION : 1);
