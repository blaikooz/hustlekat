import { defineConfig } from 'vite';

// Hustlekat runs from the project root. Static game assets live in `public/`
// (e.g. `public/assets/...`) and are served at `/assets/...`.
export default defineConfig({
  base: './',
  server: {
    host: true,
    port: 8000
  },
  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsInlineLimit: 0
  }
});
