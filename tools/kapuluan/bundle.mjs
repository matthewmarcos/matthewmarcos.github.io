/* Puts the scripts of public/kapuluan/index.html into one file, and its styles into one file, in the built site. vite.config.ts calls this.
   Every file is one request, and on a slow phone a request costs more time than its few KB. The source stays in small files that open from file://. */
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export async function bundleKapuluan(out, minify) {
  const page = join(out, 'index.html');
  let html = readFileSync(page, 'utf8');
  const kept = readFileSync(join(out, 'credits.html'), 'utf8'); // another page that uses some of the same files
  for (const [tag, name, link] of [
    [
      /<script src="([^"]+)" defer><\/script>\n/g,
      'app.js',
      '<script src="app.js" defer></script>\n',
    ],
    [
      /<link rel="stylesheet" href="([^"]+)">\n/g,
      'app.css',
      '<link rel="stylesheet" href="app.css">\n',
    ],
  ]) {
    const files = [...html.matchAll(tag)].map((m) => m[1]);
    const text = files.map((f) => readFileSync(join(out, f), 'utf8')).join('\n');
    writeFileSync(join(out, name), await minify(text, name));
    let first = true;
    html = html.replace(tag, () => (first ? ((first = false), link) : ''));
    for (const f of files) if (!kept.includes(`"${f}"`)) rmSync(join(out, f));
  }
  writeFileSync(page, html.replace(/<!--(?!\[)[\s\S]*?-->\n?/g, '').replace(/\n\s*/g, '\n'));
}

/* node tools/kapuluan/bundle.mjs public/kapuluan /tmp/dist/kapuluan    a built copy for a test, with no install. It is not minified. */
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [from, to] = process.argv.slice(2);
  cpSync(from, to, { recursive: true });
  await bundleKapuluan(to, (text) => text);
}
