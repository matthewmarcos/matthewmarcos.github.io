/* Measures how fast Kapuluan opens, in Chrome with a simulated slow connection. It needs Node, Chrome and openssl, and no packages.
     node dev/kapuluan/speed.mjs --out /tmp/speed before=/path/to/main/dist after=/path/to/branch/dist
     node dev/kapuluan/speed.mjs --stills dist        makes the still pictures of the first view, in public/kapuluan/bases
   Options: --runs 5, --chrome /path/to/chrome, --only slow4g, --flags "--no-sandbox --use-angle=gl-egl"
   (--flags goes to Chrome: Ubuntu blocks the sandbox of a Chrome that is not installed as a package.)
   It serves each folder as GitHub Pages does: HTTP/2 and gzip. The connection settings are those of the Chrome developer tools. */
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createSecureServer } from 'node:http2';
import { tmpdir } from 'node:os';
import { extname, join, normalize, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const args = process.argv.slice(2);
const option = (name, or) => {
  const i = args.indexOf('--' + name);
  return i < 0 ? or : args.splice(i, 2)[1];
};
const stills = option('stills');
const out = resolve(option('out', join(tmpdir(), 'kapuluan-speed')));
const runs = Number(option('runs', 5));
const only = option('only');
const flags = option('flags', '').split(' ').filter(Boolean);
const chrome = option(
  'chrome',
  [
    '/usr/bin/google-chrome-stable',
    '/usr/bin/google-chrome',
    '/opt/google/chrome/chrome',
    '/usr/bin/chromium',
    '/snap/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].find(existsSync),
);
const sites = stills
  ? [['stills', stills]]
  : args.map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]);

const PHONE = { width: 390, height: 844, deviceScaleFactor: 3, mobile: true };
const DESK = { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false };
const SPEEDS = {
  slow4g: {
    name: 'Slow 4G (1.44 Mbit/s, 562 ms), phone, processor 4 times slower',
    latency: 562.5,
    down: 180000,
    cpu: 4,
    view: PHONE,
  },
  fast4g: {
    name: 'Fast 4G (8.1 Mbit/s, 165 ms), phone, processor 4 times slower',
    latency: 165,
    down: 1012500,
    cpu: 4,
    view: PHONE,
  },
  desk: { name: 'No limit, desktop, full processor', latency: 0, down: -1, cpu: 1, view: DESK },
};

/* ---- server ---- */
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
};
const temp = mkdtempSync(join(tmpdir(), 'kapuluan-'));
execFileSync(
  'openssl',
  [
    'req',
    '-x509',
    '-newkey',
    'rsa:2048',
    '-nodes',
    '-days',
    '2',
    '-subj',
    '/CN=localhost',
    '-keyout',
    join(temp, 'key'),
    '-out',
    join(temp, 'cert'),
  ],
  { stdio: 'ignore' },
);
function serve(folder) {
  const cache = new Map();
  const server = createSecureServer(
    { key: readFileSync(join(temp, 'key')), cert: readFileSync(join(temp, 'cert')) },
    (req, res) => {
      const path = normalize(decodeURIComponent(new URL(req.url, 'https://x').pathname));
      if (!cache.has(path)) {
        const file = join(folder, path);
        const raw = existsSync(file) && extname(file) ? readFileSync(file) : null;
        const zip = raw && /js|css|html/.test(extname(file));
        cache.set(
          path,
          raw && {
            body: zip ? gzipSync(raw, { level: 6 }) : raw,
            head: {
              'content-type': TYPES[extname(file)] || 'application/octet-stream',
              'cache-control': 'max-age=600',
              ...(zip && { 'content-encoding': 'gzip' }),
            },
          },
        );
      }
      const hit = cache.get(path);
      res.writeHead(hit ? 200 : 404, hit ? { ...hit.head, 'content-length': hit.body.length } : {});
      res.end(hit ? hit.body : 'no');
    },
  );
  return new Promise((done) =>
    server.listen(0, '127.0.0.1', () => done({ server, port: server.address().port })),
  );
}

/* ---- Chrome ---- */
function launch(view) {
  const profile = mkdtempSync(join(temp, 'profile-'));
  const child = spawn(
    chrome,
    [
      '--headless=new',
      '--remote-debugging-pipe',
      `--user-data-dir=${profile}`,
      '--ignore-certificate-errors',
      '--no-first-run',
      '--disable-extensions',
      '--disable-background-networking',
      '--enable-gpu',
      '--ignore-gpu-blocklist',
      `--window-size=${view.width},${view.height}`,
      ...flags,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] },
  );
  const waiting = new Map();
  const listeners = new Set();
  let id = 0;
  let rest = '';
  child.stdio[4].on('data', (d) => {
    const parts = (rest + d).split('\0');
    rest = parts.pop();
    for (const p of parts) {
      const m = JSON.parse(p);
      if (m.id) {
        const w = waiting.get(m.id);
        waiting.delete(m.id);
        if (m.error) w.fail(new Error(`${w.method}: ${m.error.message}`));
        else w.done(m.result);
      } else listeners.forEach((f) => f(m));
    }
  });
  const send = (method, params = {}, sessionId) =>
    new Promise((done, fail) => {
      waiting.set(++id, { done, fail, method });
      child.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0');
    });
  return { child, send, listeners };
}
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const WATCH = `(() => { const t = window.__t = { longTask: 0, errors: [] };
  for (const n of ['ready', 'sharp', 'change', 'error']) document.addEventListener('kapuluan:' + n, () => { (t[n] = t[n] || []).push(performance.now()); });
  addEventListener('error', (e) => t.errors.push(String(e.message)));
  addEventListener('unhandledrejection', (e) => t.errors.push(String(e.reason)));
  new PerformanceObserver((l) => l.getEntries().forEach((e) => { t.lcp = e.startTime; t.lcpWhat = e.element && (e.element.id || e.element.className || e.element.tagName); })).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!t.ready) t.longTask += e.duration; })).observe({ type: 'longtask', buffered: true }); })()`;

async function open(site, speed, address) {
  const b = launch(speed.view);
  const { targetInfos } = await b.send('Target.getTargets');
  const { sessionId } = await b.send('Target.attachToTarget', {
    targetId: targetInfos.find((t) => t.type === 'page').targetId,
    flatten: true,
  });
  const cdp = (m, p) => b.send(m, p, sessionId);
  const net = [];
  const console_ = [];
  const names = new Map();
  const loading = new Set();
  let zero = 0;
  b.listeners.add((m) => {
    if (m.method === 'Network.requestWillBeSent') {
      names.set(m.params.requestId, m.params.request.url);
      loading.add(m.params.requestId);
      if (!zero) zero = m.params.timestamp;
    }
    if (/^Network.loading(Finished|Failed)$/.test(m.method)) loading.delete(m.params.requestId);
    if (m.method === 'Network.loadingFinished')
      net.push({
        url: names.get(m.params.requestId),
        at: (m.params.timestamp - zero) * 1000,
        size: m.params.encodedDataLength,
      });
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error')
      console_.push(`${m.params.entry.text} ${m.params.entry.url || ''}`.trim());
    if (m.method === 'Runtime.consoleAPICalled' && /error|warn/.test(m.params.type))
      console_.push(
        m.params.args
          .map((a) => a.value || a.description)
          .join(' ')
          .slice(0, 300),
      );
  });
  await Promise.all(
    ['Page.enable', 'Network.enable', 'Runtime.enable', 'Log.enable'].map((m) => cdp(m)),
  );
  await cdp('Emulation.setDeviceMetricsOverride', speed.view);
  if (speed.view.mobile) await cdp('Emulation.setTouchEmulationEnabled', { enabled: true });
  await cdp('Emulation.setCPUThrottlingRate', { rate: speed.cpu });
  await cdp('Network.emulateNetworkConditions', {
    offline: false,
    latency: speed.latency,
    downloadThroughput: speed.down,
    uploadThroughput: speed.down,
  });
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: WATCH });
  const run = async (expression) => {
    const r = await cdp('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (r.exceptionDetails)
      throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  await cdp('Page.navigate', { url: `https://localhost:${site.port}/kapuluan/${address}` });
  const until = async (expression, most = 90000) => {
    for (const end = Date.now() + most; Date.now() < end; await sleep(100))
      if (await run(expression).catch(() => false)) return true;
    return false;
  };
  const picture = async (file, format = 'webp', quality = 90) =>
    writeFileSync(
      file,
      Buffer.from((await cdp('Page.captureScreenshot', { format, quality })).data, 'base64'),
    );
  const close = async () => {
    await b.send('Browser.close').catch(() => {});
    b.child.kill();
  };
  return { cdp, run, until, net, loading, picture, close, console: console_ };
}
const middle = (list) => {
  const s = list.filter((v) => v != null).sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : null;
};
const kb = (list) => Math.round(list.reduce((s, r) => s + r.size, 0) / 1024);

/* ---- one opening of the page ---- */
const TIMES = `({ fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime, still: (() => { const s = performance.getEntriesByType('resource').find((r) => /still-/.test(r.name)); return s && Math.max(s.responseEnd, performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0); })(), ready: __t.ready?.[0], sharp: __t.sharp?.[0], work: __t.longTask, errors: __t.errors, webgl: (() => { const g = document.createElement('canvas').getContext('webgl'), e = g && g.getExtension('WEBGL_debug_renderer_info'); return e && g.getParameter(e.UNMASKED_RENDERER_WEBGL); })() })`;

async function openings(site, key, address, times, shot) {
  const speed = SPEEDS[key];
  const all = [];
  for (let i = 0; i < times; i++) {
    let p = await open(site, speed, address);
    let ok = await p.until('__t.ready', 60000);
    if (p.console.some((t) => /ERR_CERT_VERIFIER_CHANGED/.test(t))) {
      console.error('Chrome dropped requests while it started: opened again');
      await p.close();
      p = await open(site, speed, address);
      ok = await p.until('__t.ready');
    }
    const early = await p.run(TIMES);
    if (shot && !i) await p.picture(join(out, `${shot}-${site.name}-first.webp`));
    const before = p.net.filter((r) => r.at <= early.ready);
    if (!i && shot) {
      await p.until('__t.sharp || !Kapuluan.unpack', 120000);
      await sleep(4000);
      await p.picture(join(out, `${shot}-${site.name}-later.webp`));
    }
    const late = await p.run(TIMES);
    all.push({
      ok,
      ...late,
      kb: kb(before),
      requests: before.length,
      kbAll: !i && shot ? kb(p.net) : null,
      console: p.console,
    });
    await p.close();
  }
  const pick = (k) => {
    const v = middle(all.map((r) => r[k]));
    return v == null ? null : Math.round(v);
  };
  return {
    runs: times,
    firstPaint: pick('fcp'),
    still: pick('still'),
    ready: pick('ready'),
    readyAll: all.map((r) => Math.round(r.ready)),
    sharp: pick('sharp'),
    work: pick('work'),
    kb: pick('kb'),
    requests: pick('requests'),
    kbAll: pick('kbAll'),
    errors: [...new Set(all.flatMap((r) => [...r.errors, ...r.console]))].slice(0, 6),
    webgl: all[0].webgl,
  };
}

/* ---- the quiz: plain pages of text, shown when its scripts have run ---- */
async function quiz(site, key) {
  const all = [];
  for (let i = 0; i < 3; i++) {
    const p = await open(site, SPEEDS[key], 'quiz/index.html');
    await p.until(`performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd > 0`);
    await sleep(1000);
    all.push(await p.run(`performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd`));
    if (i === 2) all.kb = kb(p.net);
    await p.close();
  }
  return { usable: Math.round(middle(all)), kb: all.kb };
}

/* ---- a change on an open page: how long until the new map shows, and what it downloads ---- */
async function changes(site, key) {
  const p = await open(site, SPEEDS[key], 'index.html');
  await p.until('__t.ready');
  await p.until('__t.sharp || !Kapuluan.unpack', 120000);
  await sleep(key === 'slow4g' ? 6000 : 3000);
  const result = {};
  const step = async (name, code) => {
    const from = p.net.length;
    result[name] = {
      ms: Math.round(
        await p.run(
          `(async () => { const t = performance.now(); ${code}; await new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(d))); return performance.now() - t; })()`,
        ),
      ),
      kb: kb(p.net.slice(from)),
    };
    await sleep(2500);
  };
  for (const o of ['bundok', 'katutubo', 'likha', 'lasa'])
    await step(`topic ${o}`, `await Kapuluan.open({ overlay: '${o}' })`);
  await step(
    'to Metro Manila',
    `await Kapuluan.open({ base: 'metro-manila', overlay: 'kasaysayan' })`,
  );
  await p.picture(join(out, `manila-${key}-${site.name}-first.webp`));
  await sleep(key === 'slow4g' ? 25000 : 6000);
  await p.picture(join(out, `manila-${key}-${site.name}-later.webp`));
  const from = p.net.length;
  const t0 = Date.now();
  let city = null; // when the sharp picture of the city is here. The other files are for the land around it
  await p.run(`Object.assign(kapuluan.goal, { dist: 260, tx: 0, tz: -40 })`);
  for (let quiet = 0, n = from; quiet < 15 && Date.now() - t0 < 90000; await sleep(200)) {
    quiet = p.net.length === n && p.net.length > from ? quiet + 1 : 0;
    n = p.net.length;
    if (!city && p.net.slice(from).some((r) => /city\.js/.test(r.url))) city = Date.now() - t0;
    if (p.loading.size)
      quiet = 0; // a large file can take longer than the 12 s below
    else if (Date.now() - t0 > 12000 && p.net.length === from) break;
  }
  result['zoom to the city'] = { city, ms: Date.now() - t0 - 3000, kb: kb(p.net.slice(from)) };
  await sleep(2000);
  await p.picture(join(out, `city-${key}-${site.name}.webp`));
  result.errors = [...(await p.run('__t.errors')), ...p.console];
  await p.close();
  return result;
}
/* the same places before and after, with all detail loaded, to compare how they look */
async function looks(site) {
  const p = await open(site, SPEEDS.desk, 'index.html');
  await p.until('__t.ready');
  await p.until('__t.sharp || !Kapuluan.unpack');
  await sleep(1500);
  for (const [name, dist, tx, tz] of [
    ['luzon', 420, -130, -480],
    ['cordillera', 90, -110, -520],
    ['cebu', 160, 200, 230],
  ]) {
    await p.run(`Object.assign(kapuluan.goal, { dist: ${dist}, tx: ${tx}, tz: ${tz} })`);
    await sleep(2500);
    await p.picture(join(out, `look-${name}-${site.name}.webp`));
  }
  await p.close();
}

const report = {};
for (const [name, folder] of sites) {
  const site = { name, ...(await serve(resolve(folder))) };
  if (stills) {
    for (const [slug, address] of [
      ['philippines', 'index.html#lasa'],
      ['metro-manila', 'index.html#metro-manila/kasaysayan'],
    ])
      for (const [shape, width] of [
        ['wide', 1600],
        ['tall', 675],
      ]) {
        const p = await open(
          site,
          { ...SPEEDS.desk, view: { width, height: 900, deviceScaleFactor: 1, mobile: false } },
          address,
        );
        await p.until('__t.sharp');
        await p.run(
          `document.querySelectorAll('body > *:not(canvas)').forEach((e) => (e.style.display = 'none')); kapuluan.world.scene.traverse((o) => { if (/Instanced/.test(o.constructor.name) || o.isInstancedMesh) o.visible = false; })`,
        );
        await sleep(4000);
        await p.picture(resolve(`public/kapuluan/bases/${slug}/still-${shape}.webp`), 'webp', 50);
        await p.close();
      }
  } else {
    mkdirSync(out, { recursive: true });
    const r = (report[name] = { openings: {}, changes: {} });
    for (const key of Object.keys(SPEEDS).filter((k) => !only || k === only)) {
      r.openings[`${SPEEDS[key].name}: Philippines, food`] = await openings(
        site,
        key,
        'index.html',
        runs,
        `open-${key}`,
      );
      r.openings[`${SPEEDS[key].name}: Metro Manila, history`] = await openings(
        site,
        key,
        'index.html#metro-manila/kasaysayan',
        Math.min(runs, 3),
        `manila-open-${key}`,
      );
      r.openings[`${SPEEDS[key].name}: Rizal, trails`] = await openings(
        site,
        key,
        'index.html#rizal/landas',
        Math.min(runs, 3),
        `rizal-open-${key}`,
      );
      if (key !== 'desk')
        for (const o of ['bundok', 'katutubo', 'likha'])
          r.openings[`${SPEEDS[key].name}: Philippines, ${o}`] = await openings(
            site,
            key,
            `index.html#${o}`,
            Math.min(runs, 3),
          );
      r.changes[key] = await changes(site, key);
      r.changes[key].quiz = await quiz(site, key);
      console.error(name, key, 'done');
    }
    await looks(site);
    writeFileSync(join(out, 'report.json'), JSON.stringify(report, null, 1));
  }
  site.server.close();
}
if (!stills) console.log(JSON.stringify(report, null, 1));
rmSync(temp, { recursive: true, force: true, maxRetries: 5 });
process.exit(0);
