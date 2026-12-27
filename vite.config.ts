/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/',
  plugins: [react()],
  test: {
    environment: 'node',
    globals: true,
    include: ['src/**/*.test.ts'],
    // vitest gives an empty string for CSS files; the Kapuluan contrast test reads this one
    css: { include: [/kapuluan\/ui\/tokens\.css/] },
  },
});
