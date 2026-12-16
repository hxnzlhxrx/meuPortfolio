/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { inlinePreloader } from './scripts/preloader/inlinePreloader.js';

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages en el repo actual: VITE_BASE=/meuPortfolio/ npm run build
  base: process.env.VITE_BASE ?? '/',
  // Pantalla de carga "water fill" en el propio index.html (src/boot/)
  plugins: [react(), inlinePreloader()],
  // Fecha de compilación: el pie la muestra como "última actualización" del sitio
  define: { __BUILD_DATE__: JSON.stringify(new Date().toISOString()) },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  css: {
    modules: { localsConvention: 'camelCaseOnly' },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.js'],
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
});
