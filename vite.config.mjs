import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import zaloMiniApp from 'zmp-vite-plugin';

export default defineConfig({
  root: './src',
  base: '',
  css: {
    postcss: {
      plugins: [],
    },
  },
  plugins: [zaloMiniApp(), react()],
  build: {
    outDir: '../www',
    emptyOutDir: true,
    assetsInlineLimit: 0,
  },
});
