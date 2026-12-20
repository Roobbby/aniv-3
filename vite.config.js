import { defineConfig } from 'vite';

export default defineConfig({
  // Set base to './' for relative paths — works on GitHub Pages subfolders and Cloudflare Pages
  base: './',
  build: {
    chunkSizeWarningLimit: 700, // Three.js is intentionally large
  },
});

