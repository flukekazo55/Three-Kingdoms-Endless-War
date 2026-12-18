import { resolve } from 'node:path';
import { defineConfig, normalizePath } from 'vite';
const pathFor = (file) => normalizePath(resolve(file));
export default defineConfig({
  root: resolve('unreal/Preview'),
  base: './',
  // Only the new edition swaps head builders. Both the preview and UE bake use this resolver.
  plugins: [
    {
      name: 'endless-war-sd',
      enforce: 'pre',
      resolveId(id, importer) {
        if (id === './rebels' && importer === pathFor('packages/game-engine/src/render/city/model.ts'))
          return pathFor('unreal/Preview/dong/troops.js');
        if (id === './general' && importer === pathFor('packages/game-engine/src/render/city/model.ts'))
          return pathFor('unreal/Preview/guan/general.js');
        if (id === './visage' && importer === pathFor('packages/game-engine/src/render/city/general.ts'))
          return pathFor('unreal/Preview/sd-head.js');
        if (id === './face-paint' && importer === pathFor('packages/game-engine/src/render/city/model.ts'))
          return pathFor('unreal/Preview/sd-face.js');
      },
    },
  ],
  resolve: {
    alias: {
      'three/addons': resolve('packages/game-engine/node_modules/three/examples/jsm'),
      three: resolve('packages/game-engine/node_modules/three/build/three.module.js'),
      '@tks/game-assets': resolve('packages/game-assets/src/art.ts'),
    },
  },
  server: { fs: { allow: [process.cwd()] } },
  build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 1000 },
});
