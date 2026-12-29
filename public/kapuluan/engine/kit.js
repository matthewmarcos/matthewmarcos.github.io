/* Kapuluan kit: small helpers that the engine, the grounds and the modes share.
   Nothing here touches the page, so tests can load this file alone. */
(function () {
'use strict';
const Kapuluan = window.Kapuluan = window.Kapuluan || {};
const KM_PER_DEGREE = 111.195; // on a sphere with a radius of 6371 km

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* The flat plane of a base map: x is east and z is south of the origin, in world units.
   unitsPerKm makes each base map about the same size in the scene, so the camera, fog, clouds and line widths fit all of them. */
function plane({ origin, unitsPerKm }) {
  const perLat = KM_PER_DEGREE * unitsPerKm, perLon = Math.round(KM_PER_DEGREE * Math.cos(origin.lat * Math.PI / 180) * 1e4) / 1e4 * unitsPerKm;
  return { lonX: (lon) => (lon - origin.lon) * perLon, latZ: (lat) => -(lat - origin.lat) * perLat };
}

/* Split each edge that is longer than maxEdge at its midpoint until none is left. P is a flat [x, z, ...] list and grows.
   Two triangles that share an edge get the same midpoint, so the mesh has no cracks. */
function refine(P, tris, maxEdge, passes) {
  // The midpoints of the edges at one corner are a chain: first[corner], then next[midpoint]. Much faster than a Map of edges.
  const first = [], next = [], far = [], done = [];
  for (let pass = 0; pass < passes && tris.length; pass++) {
    while (first.length < P.length / 2) { first.push(-1); next.push(-1); far.push(-1); }
    const split = (a, b) => {
      const dx = P[2 * a] - P[2 * b], dz = P[2 * a + 1] - P[2 * b + 1];
      if (dx * dx + dz * dz <= maxEdge * maxEdge) return -1;
      if (a > b) { const t = a; a = b; b = t; }
      for (let m = first[a]; m >= 0; m = next[m]) if (far[m] === b) return m;
      const m = P.length / 2;
      P.push((P[2 * a] + P[2 * b]) / 2, (P[2 * a + 1] + P[2 * b + 1]) / 2);
      first.push(-1); next.push(first[a]); far.push(b); first[a] = m;
      return m;
    };
    const out = [];
    for (let t = 0; t < tris.length; t += 3) {
      let a = tris[t], b = tris[t + 1], c = tris[t + 2];
      let mab = split(a, b), mbc = split(b, c), mca = split(c, a);
      const cnt = (mab >= 0) + (mbc >= 0) + (mca >= 0);
      if (cnt === 0) { done.push(a, b, c); continue; }
      if (cnt === 3) { out.push(a, mab, mca, mab, b, mbc, mca, mbc, c, mab, mbc, mca); continue; }
      if (cnt === 1) { // turn the triangle so that ab is the split edge
        if (mbc >= 0) { [a, b, c, mab] = [b, c, a, mbc]; } else if (mca >= 0) { [a, b, c, mab] = [c, a, b, mca]; }
        out.push(a, mab, c, mab, b, c);
      } else { // turn the triangle so that ca is the edge that stays whole
        for (let r = 0; r < 3 && mca >= 0; r++) { [a, b, c, mab, mbc, mca] = [b, c, a, mbc, mca, mab]; }
        out.push(mab, b, mbc, a, mab, mbc, a, mbc, c);
      }
    }
    tris = out;
  }
  for (const v of tris) done.push(v);
  return done;
}

/* Turn the shared edge of two triangles where that makes them less thin (Delaunay). Thin triangles look like cracks on a steep slope.
   Changes `tris` in place. The rim stays as it is, because each of its edges has only one triangle. */
function evenOut(P, tris) {
  const n = tris.length, twin = new Int32Array(n).fill(-1);
  const next = (e) => (e % 3 === 2 ? e - 2 : e + 1), prev = (e) => (e % 3 === 0 ? e + 2 : e - 1); // edge e goes from corner e to the next corner
  const pair = (e, f) => { twin[e] = f; if (f >= 0) twin[f] = e; };
  const from = new Int32Array(P.length / 2).fill(-1), also = new Int32Array(n); // the edges that start at a point: from[point], then also[edge]
  for (let e = 0; e < n; e++) {
    const a = tris[e], b = tris[next(e)];
    for (let f = from[b]; f >= 0; f = also[f]) if (tris[next(f)] === a) { pair(e, f); break; }
    also[e] = from[a]; from[a] = e;
  }
  const todo = []; for (let e = 0; e < n; e++) if (twin[e] > e) todo.push(e);
  for (let most = 20 * n; todo.length && most; most--) {
    const e = todo.pop(), f = twin[e]; if (f < 0) continue;
    const a = tris[e], b = tris[next(e)], c = tris[prev(e)], d = tris[prev(f)];
    const ax = P[2 * a] - P[2 * d], az = P[2 * a + 1] - P[2 * d + 1], bx = P[2 * b] - P[2 * d], bz = P[2 * b + 1] - P[2 * d + 1], cx = P[2 * c] - P[2 * d], cz = P[2 * c + 1] - P[2 * d + 1];
    const turn = (bx - ax) * (cz - az) - (bz - az) * (cx - ax); // the sign is the way that the triangle goes round
    const inside = (ax * ax + az * az) * (bx * cz - cx * bz) - (bx * bx + bz * bz) * (ax * cz - cx * az) + (cx * cx + cz * cz) * (ax * bz - bx * az);
    if (inside * Math.sign(turn) <= 1e-7) continue; // d is outside the circle through a, b and c
    const bc = next(e), ca = prev(e), ad = next(f), db = prev(f); // the new triangles are a, d, c and d, b, c
    const tbc = twin[bc], tad = twin[ad];
    tris[bc] = d; tris[next(f)] = c;
    pair(e, tad); pair(f, tbc); pair(bc, ad);
    todo.push(e, ca, f, db);
  }
  return tris;
}

/* the bytes of a base64 text */
function bytesOf(base64) {
  const text = atob(base64), bytes = new Uint8Array(text.length);
  for (let i = 0; i < bytes.length; i++) bytes[i] = text.charCodeAt(i);
  return bytes;
}
/* Read a terrain file (see tools/kapuluan/README.md): heights in metres, then a second plane at full or half size.
   The ground kind says what the second plane is: sea depth for "regions", water for "photo". */
function decodeTerrain(T) {
  const { reader, field, mask } = Kapuluan.unpack, bit = reader(bytesOf(T.data));
  const elev = field(bit, T.w, T.h, T.step, new Uint16Array(T.w * T.h), T.maxLand);
  if (T.sea) return { elev, plane: field(bit, T.w / 2, T.h / 2, T.sea, new Uint8Array(T.w * T.h / 4), 255) };
  const plane = mask(bit, T.w, new Uint8Array(T.w * T.h));
  for (let i = 0; i < plane.length; i++) if (plane[i]) plane[i] = 255;
  return { elev, plane };
}
/* Read a region file: the regions with their rings as [x, z, x, z...] in world units. */
function decodeRegions(R) {
  const { reader, number, ring } = Kapuluan.unpack, bit = reader(bytesOf(R.data));
  return R.list.map((r) => ({ ...r, rings: Array.from({ length: number(bit, 12240) }, () => {
    let x = 0, z = 0;
    return ring(bit).map((d, k) => (k % 2 ? z += d : x += d) * R.grid / 100);
  }) }));
}
/* true when the point is inside a ring [x, z, x, z...] */
function inside(ring, x, z) {
  let is = false;
  for (let k = 0, j = ring.length - 2; k < ring.length; j = k, k += 2) {
    if (ring[k + 1] > z !== ring[j + 1] > z && x < ring[k] + (z - ring[k + 1]) / (ring[j + 1] - ring[k + 1]) * (ring[j] - ring[k])) is = !is;
  }
  return is;
}
/* bilinear height in metres at world (x, z) */
function heightReader(T, elev) {
  return (x, z) => {
    const fx = (x - T.x0) / T.cell - 0.5, fz = (z - T.z0) / T.cell - 0.5;
    const ix = clamp(Math.floor(fx), 0, T.w - 2), iz = clamp(Math.floor(fz), 0, T.h - 2);
    const tx = clamp(fx - ix, 0, 1), tz = clamp(fz - iz, 0, 1), w = T.w;
    const a = elev[iz * w + ix], b = elev[iz * w + ix + 1], c = elev[(iz + 1) * w + ix], d = elev[(iz + 1) * w + ix + 1];
    return (a * (1 - tx) + b * tx) * (1 - tz) + (c * (1 - tx) + d * tx) * tz;
  };
}
/* Labels: walk `order` (most important first) and hide each label that would cover an earlier one.
   place(it) returns the top-left corner of the label in px, or null to hide it. */
/* `placed` has the names that are already there. Returns it with the new ones. */
function layoutLabels(order, place, onHide, onShow, placed = []) {
  for (const it of order) {
    const at = place(it), hw = it.lw / 2 + 4, hh = it.lh / 2 + 2;
    const cx = at && at.x + it.lw / 2, cy = at && at.y + it.lh / 2;
    if (!at || placed.some((p) => Math.abs(p.cx - cx) < hw + p.hw && Math.abs(p.cy - cy) < hh + p.hh)) { onHide(it); continue; }
    placed.push({ cx, cy, hw, hh });
    it.el.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px)`;
    onShow(it);
  }
  return placed;
}

/* lower case and no accents, so that "dasmarinas" finds "Dasmari\u00f1as" */
const plain = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/* Search in items that carry a `hay` string made with plain(): names that start with the query come first. */
function searchItems(items, query, nameOf, tie) {
  const q = plain(query), late = (it) => (plain(nameOf(it)).startsWith(q) ? 0 : 1);
  return items.filter((it) => it.hay.includes(q)).sort((a, b) => late(a) - late(b) || (tie ? tie(a, b) : 0)).slice(0, 8);
}

/* An item can carry `from` and `to` as ISO dates. With no date set, every item shows. */
const onDate = (item, iso) => !iso || ((!item.from || item.from <= iso) && (!item.to || iso <= item.to));

/* Small waves as a slope, for any water surface. Fine waves fade with distance so that they do not flicker. */
const WAVES_GLSL = `
  vec2 wg(vec2 p, vec2 d, float k, float a, float sp, float dd){
    return normalize(d) * k * a * cos(dot(p, normalize(d)) * k + uTime * sp) * exp(-dd * k * 0.0026);
  }
  vec3 waveNormal(vec2 p, float dd){
    vec2 g = vec2(0.0);
    g += wg(p, vec2( 1.0, 0.3), 0.55, 0.045, 0.9, dd);
    g += wg(p, vec2(-0.4, 1.0), 1.30, 0.035, 1.3, dd);
    g += wg(p, vec2( 0.8,-0.7), 3.10, 0.030, 1.9, dd);
    g += wg(p, vec2(-1.0,-0.2), 7.30, 0.026, 2.6, dd);
    g += wg(p, vec2( 0.2, 1.0), 16.0, 0.022, 3.4, dd);
    return vec3(-g.x, 0.0, -g.y) * 2.2;
  }`;
/* Read the slope normal from a relief map cell. */
const RELIEF_NORMAL_GLSL = `
  vec3 reliefNormal(vec4 t) { vec2 s = (t.xy * 255.0 - 127.5) / 127.0; return vec3(s.x, sqrt(max(0.0, 1.0 - dot(s, s))), s.y); }`;

Kapuluan.kit = { WAVES_GLSL, RELIEF_NORMAL_GLSL, clamp, esc, plane, refine, evenOut, inside, bytesOf, decodeTerrain, decodeRegions, heightReader, layoutLabels, plain, searchItems, onDate };
Kapuluan.esc = esc; // topic files use this name
})();
