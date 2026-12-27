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
  for (let pass = 0; pass < passes; pass++) {
    const mid = new Map(); let any = false;
    const split = (a, b) => {
      const dx = P[2 * a] - P[2 * b], dz = P[2 * a + 1] - P[2 * b + 1];
      if (dx * dx + dz * dz <= maxEdge * maxEdge) return -1;
      const k = edgeKey(a, b); let m = mid.get(k);
      if (m === undefined) { m = P.length / 2; P.push((P[2 * a] + P[2 * b]) / 2, (P[2 * a + 1] + P[2 * b + 1]) / 2); mid.set(k, m); any = true; }
      return m;
    };
    const out = [];
    for (let t = 0; t < tris.length; t += 3) {
      let a = tris[t], b = tris[t + 1], c = tris[t + 2];
      let mab = split(a, b), mbc = split(b, c), mca = split(c, a);
      const cnt = (mab >= 0) + (mbc >= 0) + (mca >= 0);
      if (cnt === 0) { out.push(a, b, c); continue; }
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
    if (!any) break;
  }
  return tris;
}
const edgeKey = (a, b) => (a < b ? a * 4194304 + b : b * 4194304 + a);

/* Read a terrain file (see tools/kapuluan/README.md): heights in metres, then a second plane.
   The ground kind says what the second plane is: sea depth for "regions", water for "photo".
   Each height is a step from the cell before it or, with steps: "plane", from the plane through three cells before it, which packs smaller. */
async function decodeTerrain(T) {
  const bin = Uint8Array.from(atob(T.data), (c) => c.charCodeAt(0));
  const raw = new Uint8Array(await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  const n = T.w * T.h, elev = new Float32Array(n);
  const step = (i) => (raw[i] << 8) + raw[n + i];
  if (T.steps === 'plane') {
    for (let i = 0; i < n; i++) {
      const left = i % T.w ? elev[i - 1] : 0, up = i >= T.w ? elev[i - T.w] : 0, corner = i % T.w && i >= T.w ? elev[i - T.w - 1] : 0;
      elev[i] = (step(i) + left + up - corner) & 65535;
    }
  } else for (let i = 0, v = 0; i < n; i++) { v = (v + step(i)) & 65535; elev[i] = v; }
  return { elev, plane: raw.slice(2 * n) };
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
/* Relief map, one RGBA cell per height: slope normal (x, z), height (square root) and `alpha`.
   Shading per pixel from this map is finer than the mesh. `rise` is world units per km of height. */
function reliefPixels(T, elev, rise, alpha) {
  const { w, h } = T, rgba = new Uint8Array(w * h * 4), k = rise / 1000 / (2 * T.cell);
  for (let z = 0; z < h; z++) for (let x = 0; x < w; x++) {
    const i = z * w + x;
    const gx = (elev[x < w - 1 ? i + 1 : i] - elev[x ? i - 1 : i]) * k, gz = (elev[z < h - 1 ? i + w : i] - elev[z ? i - w : i]) * k;
    const l = 1 / Math.hypot(gx, 1, gz);
    rgba[4 * i] = 127.5 - gx * l * 127; rgba[4 * i + 1] = 127.5 - gz * l * 127;
    rgba[4 * i + 2] = Math.sqrt(elev[i] / T.maxLand) * 255; rgba[4 * i + 3] = alpha ? alpha(x, z) : 255;
  }
  return rgba;
}

/* Labels: walk `order` (most important first) and hide each label that would cover an earlier one.
   place(it) returns the top-left corner of the label in px, or null to hide it. */
function layoutLabels(order, place, onHide, onShow) {
  const placed = [];
  for (const it of order) {
    const at = place(it), hw = it.lw / 2 + 4, hh = it.lh / 2 + 2;
    const cx = at && at.x + it.lw / 2, cy = at && at.y + it.lh / 2;
    if (!at || placed.some((p) => Math.abs(p.cx - cx) < hw + p.hw && Math.abs(p.cy - cy) < hh + p.hh)) { onHide(it); continue; }
    placed.push({ cx, cy, hw, hh });
    it.el.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px)`;
    onShow(it);
  }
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

Kapuluan.kit = { WAVES_GLSL, RELIEF_NORMAL_GLSL, clamp, esc, plane, refine, edgeKey, decodeTerrain, heightReader, reliefPixels, layoutLabels, plain, searchItems, onDate };
Kapuluan.esc = esc; // topic files use this name
})();
