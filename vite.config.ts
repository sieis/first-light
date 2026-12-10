import { defineConfig } from 'vite';

// BASE lets the site be served from a sub-path (e.g. GitHub Pages).
export default defineConfig({
  base: process.env.BASE ?? '/',
  build: { target: 'es2022', chunkSizeWarningLimit: 1500 },
});
