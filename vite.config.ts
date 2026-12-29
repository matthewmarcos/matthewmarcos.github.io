/// <reference types="vitest" />
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, transformWithEsbuild, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { bundleKapuluan } from './tools/kapuluan/bundle.mjs';

// Vite copies public/ as it is. This makes the Kapuluan scripts and styles small in dist/; the source stays readable.
// They are classic scripts that share globals, so their top-level names stay the same.
function minifyKapuluan(): Plugin {
  let out = '';
  return {
    name: 'minify-kapuluan',
    apply: 'build',
    configResolved(config) {
      out = join(config.root, config.build.outDir, 'kapuluan');
    },
    async closeBundle() {
      await bundleKapuluan(out, (text) => text);
      const files = readdirSync(out, { recursive: true, encoding: 'utf8' });
      await Promise.all(
        files.map(async (name) => {
          const file = join(out, name);
          if (name.endsWith('.cjs')) return rmSync(file); // a check for developers
          if (!/\.(js|css)$/.test(name) || name.includes('vendor')) return; // vendor/ is small already
          const { code } = await transformWithEsbuild(readFileSync(file, 'utf8'), file, {
            minify: true,
            charset: 'utf8',
            target: 'esnext',
            sourcemap: false,
          });
          writeFileSync(file, code);
        }),
      );
    },
  };
}

export default defineConfig({
  base: '/',
  plugins: [react(), minifyKapuluan()],
  test: {
    environment: 'node',
    globals: true,
    include: ['src/**/*.test.ts'],
    // vitest gives an empty string for CSS files; the Kapuluan contrast test reads this one
    css: { include: [/kapuluan\/ui\/tokens\.css/] },
  },
});
