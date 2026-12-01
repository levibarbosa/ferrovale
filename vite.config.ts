import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    chunkSizeWarningLimit: 600, // o chunk do three.js r128 tem ~507 kB
    rollupOptions: {
      // three.js em um chunk próprio: muda raramente, fica em cache entre versões do jogo
      output: { manualChunks: { three: ['three'] } },
    },
  },
});
