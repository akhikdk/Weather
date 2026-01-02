import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react({
      // Explicit settings for clarity & future customization
      jsxRuntime: 'automatic',
      fastRefresh: true,
    }),
    tailwindcss(),
  ],

  /* ----------------------------- */
  /* Path aliases */
  /* ----------------------------- */
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  /* ----------------------------- */
  /* Dev server */
  /* ----------------------------- */
  server: {
    port: 5173,
    strictPort: true,
    open: true,
  },

  /* ----------------------------- */
  /* Preview server */
  /* ----------------------------- */
  preview: {
    port: 4173,
    strictPort: true,
  },

  /* ----------------------------- */
  /* Build options */
  /* ----------------------------- */
  build: {
    sourcemap: true,
    chunkSizeWarningLimit: 1000,
    outDir: 'dist',
  },
});
