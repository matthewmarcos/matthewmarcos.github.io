/* Packs the ground of one Kapuluan map for the browser. It needs Node only, no packages.
     node tools/kapuluan/pack.mjs philippines /tmp/kapuluan
   The folder holds the full data in the plain format of tools/kapuluan/README.md: <slug>-terrain.js, and <slug>-regions.js if the map has regions.
   It writes two files for each map: `soft`, which is small and opens the map, and the sharp ones, which take its place a moment later.
   The models are in public/kapuluan/engine/unpack.js, so what this file writes is what the page reads. */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';
import { runInNewContext } from 'node:vm';

const root = fileURLToPath(new URL('../../public/kapuluan/', import.meta.url));
const run = (file, window = {}) => (
  runInNewContext(readFileSync(file, 'utf8'), { window, Kapuluan: window.Kapuluan }),
  window
);
const { unpack } = run(join(root, 'engine/unpack.js')).Kapuluan;
const { number, blocks, field, mask, ring, reader, ZIGZAG, WAVE, LEARN, CONTEXTS } = unpack;

/* How exact each file is. `step` is in metres. `grid` and `loose` are in units of the region file (0.01 km). */
const LEVELS = {
  philippines: {
    soft: { half: true, step: 60, sea: 32, grid: 20, loose: 40 },
    sharp: { step: 10, sea: 8, grid: 5, loose: 4 },
  },
  'metro-manila': { soft: { half: true, step: 70 }, sharp: { step: 10 } },
  rizal: { soft: { half: true, step: 70 }, sharp: { step: 6 } },
  // low islands: a step of 70 m would flatten them, so the soft file keeps metres
  siargao: { soft: { half: true, step: 12 }, sharp: { step: 2 } },
  boracay: { soft: { half: true, step: 8 }, sharp: { step: 1 } },
  corregidor: { soft: { half: true, step: 8 }, sharp: { step: 1 } },
};

function writer() {
  const odds = new Uint16Array(CONTEXTS).fill(2048);
  const out = [];
  let low = 0n;
  let range = 0xffffffff;
  let held = 0;
  let count = 1;
  const shift = () => {
    if (low < 0xff000000n || low > 0xffffffffn) {
      const carry = Number(low >> 32n);
      for (; count; count--, held = 255) out.push((held + carry) & 255);
      held = Number((low >> 24n) & 255n);
    }
    count++;
    low = (low & 0xffffffn) << 8n;
  };
  const bit = (ctx, value) => {
    const p = odds[ctx];
    const bound = (range >>> 12) * p;
    if (value) {
      low += BigInt(bound);
      range -= bound;
      odds[ctx] = p - (p >> LEARN);
    } else {
      range = bound;
      odds[ctx] = p + ((4096 - p) >> LEARN);
    }
    while (range < 0x1000000) {
      range = (range << 8) >>> 0;
      shift();
    }
    return value ? 1 : 0;
  };
  bit.end = () => {
    for (let i = 0; i < 5; i++) shift();
    return Uint8Array.from(out);
  };
  return bit;
}

/* ---- the plain format ---- */
function readPlain(file) {
  const [T] = Object.values(run(file));
  const n = T.w * T.h;
  const raw = inflateSync(Buffer.from(T.data, 'base64'));
  const add = (out, w, step) => {
    for (let i = 0, row = 0; i < out.length; i++) {
      if (i % w === 0) row = 0;
      const s = step(i);
      row += (s >>> 1) ^ -(s & 1);
      out[i] = i < w ? row : row + out[i - w];
    }
    return out;
  };
  const rest = raw.subarray(2 * n);
  delete T.data;
  return {
    T,
    elev: add(new Uint16Array(n), T.w, (i) => (raw[i] << 8) + raw[n + i]),
    plane: add(new Uint8Array(rest.length), rest.length < n ? T.w / 2 : T.w, (i) => rest[i]),
  };
}

/* ---- fields ---- */
function writeField(bit, src, w, h, step, all) {
  const across = Math.ceil(w / 8);
  const down = Math.ceil(h / 8);
  const used = new Uint8Array(across * down);
  const coef = new Int32Array(64 * used.length);
  const cell = new Float64Array(64);
  const rows = new Float64Array(64);
  for (let i = 0; i < used.length; i++) {
    const x0 = 8 * (i % across);
    const y0 = 8 * Math.floor(i / across);
    for (let k = 0; k < 64; k++)
      cell[k] = src[Math.min(h - 1, y0 + (k >> 3)) * w + Math.min(w - 1, x0 + (k & 7))];
    if (!all && !cell.some((v) => v)) continue;
    used[i] = 1;
    for (let y = 0; y < 8; y++)
      for (let k = 0; k < 8; k++) {
        rows[8 * y + k] = 0;
        for (let x = 0; x < 8; x++) rows[8 * y + k] += WAVE[8 * k + x] * cell[8 * y + x];
      }
    for (let k = 0; k < 64; k++) {
      const z = ZIGZAG[k];
      let v = 0;
      for (let y = 0; y < 8; y++) v += WAVE[(z & 56) + y] * rows[8 * y + (z & 7)];
      coef[64 * i + k] = Math.sign(v) * Math.floor(Math.abs(v) / step + (k ? 0.38 : 0.5));
    }
  }
  blocks(bit, across, down, used, coef);
}

/* ---- regions ---- */
const same = (p) => p[0] * 1e6 + p[1];
function readRings(steps) {
  const out = [];
  for (let k = 0, x = 0, z = 0; k < steps.length; k += 2)
    out.push([(x += steps[k]), (z += steps[k + 1])]);
  return out;
}
/* Leave out each point that is nearer than `loose` to the line without it (Douglas-Peucker). */
function thin(line, loose) {
  const keep = new Set([0, line.length - 1]);
  const todo = [[0, line.length - 1]];
  while (todo.length) {
    const [i, j] = todo.pop();
    const [x, z] = line[i];
    const dx = line[j][0] - x;
    const dz = line[j][1] - z;
    const long = Math.hypot(dx, dz);
    let far = loose;
    let at = 0;
    for (let k = i + 1; k < j; k++) {
      const [a, b] = [line[k][0] - x, line[k][1] - z];
      const d = long ? Math.abs(a * dz - b * dx) / long : Math.hypot(a, b);
      if (d > far) [far, at] = [d, k];
    }
    if (at) {
      keep.add(at);
      todo.push([i, at], [at, j]);
    }
  }
  return line.filter((_, k) => keep.has(k));
}
/* Two regions share a border. Cut every ring where a border starts or ends, and thin each part in one fixed
   direction, so that both sides keep the same points and no gap opens between them. */
function thinRegions(regions, grid, loose) {
  const rings = regions.map((r) => r.polys.map(readRings));
  const uses = new Map();
  for (const p of rings.flat(2)) uses.set(same(p), (uses.get(same(p)) || 0) + 1);
  const part = (line) => {
    const back = same(line[0]) > same(line.at(-1));
    const out = thin(back ? line.toReversed() : line, loose);
    return back ? out.reverse() : out;
  };
  return rings.map((list) =>
    list
      .map((r) => {
        const n = r.length;
        const u = r.map((p) => uses.get(same(p)));
        const cuts = r.flatMap((_, k) =>
          u[k] !== u[(k + 1) % n] || u[k] !== u[(k + n - 1) % n] ? [k] : [],
        );
        if (cuts.length < 2) {
          const far = r.reduce(
            (m, p, k) =>
              Math.hypot(p[0] - r[0][0], p[1] - r[0][1]) >
              Math.hypot(r[m][0] - r[0][0], r[m][1] - r[0][1])
                ? k
                : m,
            0,
          );
          cuts.splice(0, 2, 0, far);
        }
        const out = cuts.flatMap((a, i) => {
          const b = i + 1 < cuts.length ? cuts[i + 1] : cuts[0] + n;
          return part(Array.from({ length: b - a + 1 }, (_, k) => r[(a + k) % n])).slice(0, -1);
        });
        const whole = out.map((p) => p.map((v) => Math.round(v / grid)));
        return whole.filter((p, k) => same(p) !== same(whole.at(k - 1)));
      })
      .filter((r) => r.length > 2),
  );
}
function writeRegions(bit, rings) {
  for (const list of rings) {
    number(bit, 12240, list.length);
    for (const r of list) {
      let [x, z] = [0, 0];
      ring(
        bit,
        r.flatMap((p) => {
          const step = [p[0] - x, p[1] - z];
          [x, z] = p;
          return step;
        }),
      );
    }
  }
}

/* ---- files ---- */
const [slug, folder] = process.argv.slice(2);
let base;
run(join(root, `bases/${slug}/base.js`), { Kapuluan: { base: (def) => (base = def) } });
const { T, elev, plane } = readPlain(join(folder, `${slug}-terrain.js`));
const regions = base.regions && Object.values(run(join(folder, `${slug}-regions.js`)))[0];
const COPERNICUS =
  'Copernicus DEM GLO-30, resampled. (c) DLR e.V. 2010-2014 and (c) Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved.';
const NOTE = {
  philippines: 'Heights and sea depth on the same km plane as the regions.',
  'metro-manila': COPERNICUS,
  rizal: COPERNICUS,
  siargao: COPERNICUS,
  boracay: COPERNICUS,
  corregidor: COPERNICUS,
}[slug];
const base64 = (bytes) => Buffer.from(bytes).toString('base64');

/* a grid at half the width and height: each cell is the middle of four */
function halve(src, w) {
  const out = new src.constructor(src.length / 4);
  for (let i = 0; i < out.length; i++) {
    const at = 2 * (i % (w / 2)) + 2 * w * Math.floor(i / (w / 2));
    out[i] = Math.round((src[at] + src[at + 1] + src[at + w] + src[at + w + 1]) / 4);
  }
  return out;
}
function terrain({ half, step, sea }) {
  const size = half ? { w: T.w / 2, h: T.h / 2, cell: 2 * T.cell } : {};
  const head = { ...T, ...size, step, ...(sea && { sea }) };
  const land = half ? halve(elev, T.w) : elev;
  const other = half ? halve(plane, sea ? T.w / 2 : T.w) : plane;
  const bit = writer();
  writeField(bit, land, head.w, head.h, step);
  if (sea) writeField(bit, other, head.w / 2, head.h / 2, sea, true);
  else
    mask(
      bit,
      head.w,
      other.map((v) => (v > 127 ? 1 : 0)),
    );
  const bytes = bit.end();
  const got = field(reader(bytes), head.w, head.h, step, new Uint16Array(land.length), T.maxLand);
  let sum = 0;
  let n = 0;
  land.forEach((v, i) => v && ((sum += (got[i] - v) ** 2), n++));
  console.log(
    `  heights: ${(bytes.length / 1024).toFixed(0)} KB, typical error ${Math.sqrt(sum / n).toFixed(1)} m`,
  );
  return { ...head, data: base64(bytes) };
}
function outlines({ grid, loose }) {
  const rings = thinRegions(regions, grid, loose);
  const bit = writer();
  writeRegions(bit, rings);
  const bytes = bit.end();
  console.log(`  regions: ${(bytes.length / 1024).toFixed(0)} KB, ${rings.flat(2).length} points`);
  const list = regions.map(({ polys, ...r }) => r);
  return { grid, list, data: base64(bytes) };
}
function save(spec, value) {
  const text = `// ${NOTE}\n// Made by tools/kapuluan/pack.mjs ${slug}. Do not edit.\nwindow.${spec.name} = ${JSON.stringify(value)};\n`;
  writeFileSync(join(root, spec.file), text);
}
const level = LEVELS[slug];
console.log('soft');
const soft = { terrain: terrain(level.soft), ...(regions && { regions: outlines(level.soft) }) };
if (base.soft.picture)
  soft.picture = `data:image/webp;base64,${base64(readFileSync(join(folder, `${slug}-soft.webp`)))}`;
save(base.soft, soft);
console.log('sharp');
save(base.terrain, terrain(level.sharp));
if (regions) save(base.regions, outlines(level.sharp));
