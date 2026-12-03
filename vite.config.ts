/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Demo / showcase site. `base` is relative so the build works on GitHub Pages.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: 'site' },
  server: { host: true },
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/unit/setup.ts'],
    css: false,
  },
});
