/* Serve Kapuluan for a preview, with no install and no build.
     node dev/kapuluan/serve.mjs                    http://127.0.0.1:37630/kapuluan/index.html
     node dev/kapuluan/serve.mjs --samples          the same, with invented overlays that test the timeline and a long picker,
                                                    and with extra photos that test the gallery (sample-photos.js)
     PORT=8446 HOST=127.0.0.1 node dev/kapuluan/serve.mjs
   The samples come from this folder, which is outside public/, so they never go on the site. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const site = join(here, '..', '..', 'public');
const samples = process.argv.includes('--samples');
const port = Number(process.env.PORT || 37630);
const host = process.env.HOST || '127.0.0.1';
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
};
const SAMPLE_FILES = [
  'samples.js',
  'sample-overlays.js',
  'sample-data.js',
  'sample-photos.js',
  'gallery-test.html',
  'gallery-test.js',
];
const TAGS =
  '<script src="samples/samples.js" defer></script>\n<script src="samples/sample-overlays.js" defer></script>\n<script src="samples/sample-photos.js" defer></script>\n';

createServer(async (req, res) => {
  try {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
    const sample =
      samples && SAMPLE_FILES.find((f) => path === join(sep, 'kapuluan', 'samples', f));
    const file = sample
      ? join(here, sample)
      : join(site, path.endsWith(sep) ? join(path, 'index.html') : path);
    let body = await readFile(file);
    if (samples && path.endsWith(join('kapuluan', 'index.html')))
      body = body.toString().replace('<script src="ui/icons.js"', TAGS + '$&');
    res.writeHead(200, {
      'content-type': TYPES[extname(file)] || 'application/octet-stream',
      'cache-control': 'no-store',
    });
    res.end(body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('Not found');
  }
}).listen(port, host, () =>
  console.log(
    `Kapuluan${samples ? ' with samples' : ''}: http://${host}:${port}/kapuluan/index.html`,
  ),
);
