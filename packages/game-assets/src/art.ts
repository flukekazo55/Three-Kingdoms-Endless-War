/// <reference types="vite/client" />
/**
 * Processed art (`pnpm art`), keyed by file name: `assets/characters/char-guan-yu.png` → `char-guan-yu`.
 * Dropping a new PNG into assets/ makes it available under that key; it replaces any placeholder.
 */
const files = import.meta.glob<string>('../assets/**/*.{png,jpg,webp}', { eager: true, import: 'default', query: '?url' });

/** `assets/fx/gem@9x120.png` is a horizontal strip of 9 frames, 120 ms each, under the key `gem`. */
const parse = (path: string) => {
  const [key = '', anim = ''] = path.slice(path.lastIndexOf('/') + 1, path.lastIndexOf('.')).split('@');
  const [frames = 1, ms = 100] = anim.split('x').map(Number);
  return { key, frames, ms };
};

export const ART: Readonly<Record<string, string>> = Object.fromEntries(Object.entries(files).map(([path, url]) => [parse(path).key, url]));

/** Background music (`assets/music/<key>.mp3` or `.m4a`): `battle` loops during a run, `boss` takes over when the boss arrives. */
export const MUSIC: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(import.meta.glob<string>('../assets/music/*.{mp3,m4a}', { eager: true, import: 'default', query: '?url' })).map(
    ([path, url]) => [path.slice(path.lastIndexOf('/') + 1, path.lastIndexOf('.')), url],
  ),
);

export interface ArtAnim {
  frames: number;
  /** Milliseconds per frame. */
  ms: number;
}

/** Animated strips by key (keys absent here are single images). */
export const ART_ANIM: Readonly<Record<string, ArtAnim>> = Object.fromEntries(
  Object.keys(files)
    .map(parse)
    .filter((f) => f.frames > 1)
    .map((f) => [f.key, { frames: f.frames, ms: f.ms }]),
);

/**
 * Frame names of animated strips: strings, because Phaser reads frame `0` as "no frame" and shows the whole strip.
 * Indexing this array keeps the per-frame lookups allocation-free.
 */
export const FRAME = Array.from({ length: 64 }, (_, i) => String(i));

/** Art files are drawn at 2x game size for high-DPI screens. */
export const ART_RESOLUTION = 2;

/** Placeholders painted at 2x (props, ground); filled in at boot. */
export const HIRES = new Set<string>();

/** Display scale for a texture key: real art and HIRES placeholders are 2x, other placeholders 1x. */
export const textureScale = (key: string): number => (key in ART || HIRES.has(key) ? 1 / ART_RESOLUTION : 1);
