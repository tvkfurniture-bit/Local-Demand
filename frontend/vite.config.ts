import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Relative base path ensures assets resolve properly on GitHub Pages subpaths
  base: './',
  build: {
    outDir: 'dist',
    sourcemap: false
  }
});
