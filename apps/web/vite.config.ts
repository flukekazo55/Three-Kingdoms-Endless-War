import { defineConfig } from 'vite';

export default defineConfig({
  // Relative asset URLs: works on GitHub Pages subpaths and inside a Capacitor WebView.
  base: './',
  server: { port: 5173 },
  preview: { port: 4173 },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 2000, // Phaser alone is ~1.2 MB minified
    rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'phaser', test: /node_modules[\\/].*phaser/ }] } } },
  },
});
