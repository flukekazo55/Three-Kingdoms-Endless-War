/// <reference types="vite/client" />
/**
 * Processed art (`pnpm art`), keyed by file name: `assets/characters/char-guan-yu.png` → `char-guan-yu`.
 * Dropping a new PNG into assets/ makes it available under that key; it replaces any placeholder.
 */
const files = import.meta.glob<string>('../assets/**/*.png', { eager: true, import: 'default', query: '?url' });

/** `assets/fx/gem@9.png` is a horizontal strip of 9 frames under the key `gem`. */
const parse = (path: string) => {
  const [key = '', frames] = path.slice(path.lastIndexOf('/') + 1, -'.png'.length).split('@');
  return { key, frames: Number(frames ?? 1) };
};

export const ART: Readonly<Record<string, string>> = Object.fromEntries(Object.entries(files).map(([path, url]) => [parse(path).key, url]));

/** Frame count of each animated strip (keys absent here are single images). */
export const ART_FRAMES: Readonly<Record<string, number>> = Object.fromEntries(
  Object.keys(files)
    .map(parse)
    .filter((f) => f.frames > 1)
    .map((f) => [f.key, f.frames]),
);

/** Art files are drawn at 2x game size for high-DPI screens. */
export const ART_RESOLUTION = 2;

/** Display scale for a texture key: real art is 2x, generated placeholders are 1x. */
export const textureScale = (key: string): number => (key in ART ? 1 / ART_RESOLUTION : 1);
