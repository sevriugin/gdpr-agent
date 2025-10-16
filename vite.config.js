import { defineConfig } from 'vite';
import { viteStaticCopy } from 'vite-plugin-static-copy';
import { resolve } from 'path';

// Vite config for Chrome Extension (MV3)
export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      // Multiple entry points: popup (HTML), background and content scripts
      input: {
        popup: resolve(__dirname, 'popup.html'),
        background: resolve(__dirname, 'background.js'),
        content: resolve(__dirname, 'content.js'),
      },
      output: {
        // Keep stable names (no hashing) to match manifest.json references
        entryFileNames: (chunkInfo) => {
          // If the original name is popup, we want popup.js (referenced from popup.html)
          if (chunkInfo.name === 'popup') return '[name].js';
          return '[name].js';
        },
        chunkFileNames: '[name].js',
        assetFileNames: (assetInfo) => {
          const ext = assetInfo.name?.split('.').pop();
          if (ext && ['png', 'jpg', 'jpeg', 'svg', 'gif', 'ico'].includes(ext)) {
            return 'icons/[name][extname]';
          }
          return '[name][extname]';
        },
      },
    },
    sourcemap: true,
    target: 'es2020',
    minify: false,
  },
  plugins: [
    viteStaticCopy({
      targets: [
        // Copy manifest.json as-is to dist root
        { src: 'manifest.json', dest: '.' },
        // Copy icons folder as-is
        { src: 'icons', dest: '.' }
      ]
    })
  ],
});
