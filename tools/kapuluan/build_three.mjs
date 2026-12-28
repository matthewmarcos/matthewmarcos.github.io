/* Makes public/kapuluan/engine/vendor/three.js from the official npm package, so that the page loads no code from other sites.
     node tools/kapuluan/build_three.mjs
   It stops if the package does not match the checksum below, which is `npm view three@0.187.0 dist.integrity`.
   Then run trim_three.mjs, which takes out what Kapuluan does not use.
   The result is one classic script that sets window.THREE: a browser does not load a module from file://. */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const VERSION = '0.187.0';
const INTEGRITY =
  'sha512-Qiu7R+Cmh8CstZsY1uJOSWnVlfo7ZtNLV7mF8Jltk3LB3AtDu9cRZlcnRKkAk8Y4z6KKw35z7Y7Urd7jWY8etA==';
const out = fileURLToPath(new URL('../../public/kapuluan/engine/vendor/', import.meta.url));

const res = await fetch(`https://registry.npmjs.org/three/-/three-${VERSION}.tgz`);
if (!res.ok) throw new Error(`npm registry: ${res.status}`);
const tgz = Buffer.from(await res.arrayBuffer());
const got = 'sha512-' + createHash('sha512').update(tgz).digest('base64');
if (got !== INTEGRITY) throw new Error(`Wrong checksum: ${got}`);

const dir = mkdtempSync(join(tmpdir(), 'three-'));
try {
  writeFileSync(join(dir, 'three.tgz'), tgz);
  execFileSync('tar', ['xzf', 'three.tgz'], { cwd: dir });
  mkdirSync(out, { recursive: true });
  await build({
    entryPoints: [join(dir, 'package/build/three.module.js')],
    outfile: join(out, 'three.js'),
    bundle: true,
    minify: true,
    format: 'iife',
    globalName: 'THREE',
    legalComments: 'inline',
    banner: {
      js: `/* Three.js ${VERSION}, MIT License, see LICENSE. Made by tools/kapuluan/build_three.mjs. Do not edit. */`,
    },
  });
  copyFileSync(join(dir, 'package/LICENSE'), join(out, 'LICENSE'));
} finally {
  rmSync(dir, { recursive: true, force: true });
}
