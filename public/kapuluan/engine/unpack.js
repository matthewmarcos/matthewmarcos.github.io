/* Kapuluan unpack: reads the packed map data. tools/kapuluan/pack.mjs writes it with the same models, so the two always agree.
   One stream of bits: an adaptive range coder (as in LZMA) learns how likely each kind of bit is while it reads.
     field   a smooth grid, such as heights: 8 x 8 blocks as a cosine transform, as in a JPEG picture, but in metres
     mask    a grid of yes and no, such as water
     rings   closed lines, such as coasts
   Each model gets bit(context, value). The reader ignores the value and returns the bit. The writer stores the value and returns it. */
(function () {
'use strict';
const Kapuluan = window.Kapuluan = window.Kapuluan || {};
const LEARN = 5, CONTEXTS = 1 << 14;

function reader(bytes) {
  const odds = new Uint16Array(CONTEXTS).fill(2048);
  let at = 5, range = 0xffffffff, code = ((bytes[1] << 24) | (bytes[2] << 16) | (bytes[3] << 8) | bytes[4]) >>> 0;
  return (ctx) => {
    const p = odds[ctx], bound = (range >>> 12) * p, one = code >= bound;
    if (one) { code -= bound; range -= bound; odds[ctx] = p - (p >> LEARN); } else { range = bound; odds[ctx] = p + ((4096 - p) >> LEARN); }
    while (range < 0x1000000) { range = (range << 8) >>> 0; code = ((code << 8) | bytes[at++]) >>> 0; }
    return one ? 1 : 0;
  };
}
/* a whole number from 0: up to 14 as a row of ones, then the length and the bits of the rest. Uses 48 contexts. */
function number(bit, ctx, v) {
  let n = 0;
  while (n < 14) { if (!bit(ctx + n, v > n)) return n; n++; }
  const rest = v - 13, size = 31 - Math.clz32(rest);
  let k = 0, x = 1;
  while (bit(ctx + 14 + k, size > k)) k++;
  while (k--) x = 2 * x + bit(ctx + 30 + k, (rest >> k) & 1);
  return x + 13;
}
const fold = (v) => (v < 0 ? -2 * v - 1 : 2 * v), unfold = (f) => (f & 1 ? -(f + 1) / 2 : f / 2);

const ZIGZAG = []; // block positions from smooth to fine
for (let s = 0; s < 15; s++) for (let i = 0; i <= s; i++) { const a = s % 2 ? i : s - i, b = s - a; if (a < 8 && b < 8) ZIGZAG.push(8 * a + b); }
const BAND = ZIGZAG.map((_, k) => (k < 3 ? 0 : k < 6 ? 1 : k < 10 ? 2 : k < 15 ? 3 : k < 28 ? 4 : 5));
/* The whole-number form of a field: `used` says which blocks hold something, `coef` has 64 numbers for each block. */
function blocks(bit, across, down, used, coef) {
  const last = new Uint8Array(across * down);
  for (let i = 0; i < used.length; i++) {
    const l = i % across ? i - 1 : -1, u = i - across, L = l >= 0 && used[l], U = u >= 0 && used[u], UR = u >= 0 && (i + 1) % across && used[u + 1];
    used[i] = bit((L ? 1 : 0) + (U ? 2 : 0) + (UR ? 4 : 0), used[i]);
    if (!used[i]) continue;
    const at = 64 * i, both = L && U ? 1 : 0, busy = ((L ? last[l] : 0) + (U ? last[u] : 0)) >> both >> 2; // 0 to 15: how rough the land beside it is
    const near = both ? Math.round((coef[64 * l] + coef[64 * u]) / 2) : L ? coef[64 * l] : U ? coef[64 * u] : 0;
    coef[at] = near + unfold(number(bit, 16 + 48 * Math.min(busy, 7), fold(coef[at] - near)));
    let end = 63, node = 1;
    while (end && !coef[at + end]) end--;
    for (let b = 5; b >= 0; b--) node = 2 * node + bit(512 + 64 * busy + node, (end >> b) & 1);
    last[i] = end = node - 64;
    for (let k = end, before = 1; k > 0; k--) {
      const ctx = 2048 + 48 * (8 * BAND[k] + Math.min(before, 7)), v = coef[at + k];
      const size = k === end ? 1 + number(bit, ctx + 2304, Math.abs(v) - 1) : number(bit, ctx, Math.abs(v));
      if (size) coef[at + k] = bit(8, v < 0) ? -size : size;
      before = Math.round((before + 2 * Math.min(size, 7)) / 2.5);
    }
  }
  return last;
}
const WAVE = Array.from({ length: 64 }, (_, i) => ((i >> 3) ? 0.5 : Math.SQRT1_2 / 2) * Math.cos((2 * (i & 7) + 1) * (i >> 3) * Math.PI / 16));
/* Read a field of w by h cells into `out`, as whole numbers from 0 to `most`. `step` is how many metres one step of a number is. */
function field(bit, w, h, step, out, most) {
  const across = Math.ceil(w / 8), down = Math.ceil(h / 8), used = new Uint8Array(across * down), coef = new Int32Array(64 * used.length);
  const ends = blocks(bit, across, down, used, coef), rows = new Float32Array(64), order = Uint8Array.from(ZIGZAG), wave = Float32Array.from(WAVE);
  for (let i = 0; i < used.length; i++) {
    if (!used[i]) continue;
    rows.fill(0);
    let deep = 0; // the last row that is not empty
    for (let k = 0; k <= ends[i]; k++) {
      const c = coef[64 * i + k]; if (c === 0) continue;
      const v = c * step, row = order[k] & 56, at = 8 * (order[k] & 7);
      if (row > deep) deep = row;
      for (let x = 0; x < 8; x++) rows[row + x] += v * wave[at + x];
    }
    const x0 = 8 * (i % across), y0 = 8 * ((i / across) | 0), wide = Math.min(8, w - x0), high = Math.min(8, h - y0);
    if (ends[i] === 0) { // flat
      const v = Math.min(most, Math.max(0, rows[0] * wave[0] + 0.5));
      for (let y = 0; y < high; y++) out.fill(v, (y0 + y) * w + x0, (y0 + y) * w + x0 + wide);
      continue;
    }
    for (let y = 0; y < high; y++) for (let x = 0, to = (y0 + y) * w + x0; x < wide; x++) {
      let s = 0.5;
      for (let j = 0; j <= deep; j += 8) s += rows[j + x] * wave[j + y];
      out[to + x] = s < 0 ? 0 : s > most ? most : s;
    }
  }
  return out;
}
/* read or write a mask of 0 and 1: each cell is guessed from ten cells around it that are known already */
function mask(bit, w, cells) {
  const at = (x, y) => (x >= 0 && x < w && y >= 0 ? cells[y * w + x] : 0);
  for (let i = 0, y = 0; i < cells.length; y++) {
    let two = at(0, y - 2) * 2 + at(1, y - 2), one = at(0, y - 1) * 4 + at(1, y - 1) * 2 + at(2, y - 1), left = 0;
    for (let x = 0; x < w; x++, i++) {
      cells[i] = bit(8192 + two + 8 * one + 256 * left, cells[i]);
      two = (2 * two + at(x + 2, y - 2)) & 7; one = (2 * one + at(x + 3, y - 1)) & 31; left = (2 * left + cells[i]) & 3;
    }
  }
  return cells;
}
/* read or write one ring as [x, z, x, z...] in whole steps from the point before. The line mostly goes on as it went. */
function ring(bit, steps = []) {
  const n = 2 * number(bit, 12288, steps.length / 2), out = [];
  for (let k = 0, a = 0, b = 0, sa = 0, sb = 0; k < n; k++) { // a, b: the last two sizes. sa, sb: the last two signs of this axis and the other
    const v = steps[k], ctx = 12352 + 48 * (Math.min(5, 32 - Math.clz32(a)) * 6 + Math.min(5, 32 - Math.clz32(b))), size = number(bit, ctx, Math.abs(v));
    const s = size ? (bit(14200 + 3 * sb + sa, v < 0) ? 2 : 1) : 0;
    out.push(s === 2 ? -size : size);
    a = b; b = size; [sa, sb] = [sb, s || sb];
  }
  return out;
}
Kapuluan.unpack = { reader, number, blocks, field, mask, ring, ZIGZAG, WAVE, LEARN, CONTEXTS };
})();
