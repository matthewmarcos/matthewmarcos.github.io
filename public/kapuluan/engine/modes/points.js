/* Mode "points": one marker per item, optionally with a real line or area shape draped on the terrain.
   Used by Bundok (cones plus range outlines) and Likha (cones plus lines and polygons).
   Items come from cfg.items (the file's TOPIC_DATA), the topic from cfg.topic (TOPIC). Hooks in cfg.points change wording only. */
(function () {
Kapuluan.modes.points = function (K, cfg) {
const { THREE, scene, camera, canvas, byId, $, esc, clamp, damp, DEG, MAX_D, MIN_D, cur, goal, flyTo, fwd, rgt, kmX, kmZ, surfaceY, ui, tip } = K;
const PC = cfg.points || {};
const statText = PC.stat || ((it) => it.stat || '');
const tipHTML = PC.tip || ((it) => esc(it.name) + ' &middot; ' + esc(it.stat || it.cat.short || it.cat.label));
const searchSub = PC.searchSub || ((it) => esc(it.cat.short || it.cat.label) + (it.regionName ? ' &middot; ' + esc(it.regionName) : ''));
const frameDist = PC.frameDist || ((it) => (it.sbox ? Math.max(it.sbox.w, it.sbox.h) * 2.4 + 30 : 70));
const listHint = PC.listHint || 'a shape';
const _v = new THREE.Vector3();
let hoverId = -1, time = 0;

const TOPIC = cfg.topic, catById = {};
TOPIC.categories.forEach((c) => (catById[c.id] = c));
const items = cfg.items.map((d, i) => {
  const x = kmX(d.lon), z = kmZ(d.lat), y = surfaceY(x, z);
  return { ...d, i, x, z, y, pos: new THREE.Vector3(x, y, z), hover: 0, sel: 0, cat: catById[d.category] || TOPIC.categories[0],
    regionName: (byId[d.region] || {}).name || '' };
});
const itemById = {}; items.forEach((it) => (itemById[it.id] = it));
let selected = -1, catFilter = null, dim = 0;
const catOn = (it) => !catFilter || it.category === catFilter;

const coneGeo = new THREE.ConeGeometry(0.5, 1, 14, 1).translate(0, 0.5, 0);
const cones = new THREE.InstancedMesh(coneGeo, new THREE.MeshBasicMaterial({ fog: false, toneMapped: false }), items.length);
const rims = new THREE.InstancedMesh(coneGeo, new THREE.MeshBasicMaterial({ color: 0x2a1809, side: THREE.BackSide, fog: false, toneMapped: false }), items.length);
for (const m of [cones, rims]) { m.frustumCulled = false; m.renderOrder = 8; scene.add(m); }
cones.setColorAt(0, new THREE.Color(1, 1, 1));

function makeGlow() {
  const group = new THREE.Group(); group.visible = false;
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffc545, transparent: true, opacity: 0.7, depthTest: false, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.74, 1, 56).rotateX(-Math.PI / 2), ringMat); ring.position.y = 0.3; ring.renderOrder = 20;
  const beamMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
    uniforms: { uA: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying vec2 vUv; uniform float uA; void main(){ float f = 1.0 - vUv.y; gl_FragColor = vec4(1.0, 0.76, 0.27, f * uA * 0.8); }'
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 14, 1, true).translate(0, 0.5, 0), beamMat); beam.renderOrder = 21;
  group.add(ring, beam); scene.add(group);
  return { group, ring, ringMat, beam, beamMat };
}
const glowSel = makeGlow(), glowHov = makeGlow();


/* ---------------- shapes: lines and areas that take their real form, draped on the terrain ---------------- */
const SHAPE_COL = { casing: new THREE.Color(0x2a1809), gold: new THREE.Color(0xffc545), hot: new THREE.Color('#fff2c4') };
const shapeRes = { value: new THREE.Vector2(1, 1) };
function ribbonMaterial(px) {
  return new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, fog: false, side: THREE.DoubleSide,
    uniforms: { uRes: shapeRes, uHalf: { value: px / 2 }, uColor: { value: new THREE.Color() }, uAlpha: { value: 1 } },
    vertexShader: `attribute vec2 nrm; attribute vec2 sm; uniform vec2 uRes; uniform float uHalf;
      void main(){
        mat4 vp = projectionMatrix * viewMatrix;
        vec4 c0 = vp * vec4(position, 1.0);
        vec4 c1 = vp * vec4(position + vec3(nrm.x, 0.0, nrm.y) * 0.4, 1.0);
        vec2 s = (c1.xy / c1.w - c0.xy / c0.w) * uRes * 0.5;
        vec2 dir = length(s) < 1e-4 ? vec2(0.0, 1.0) : normalize(s);
        gl_Position = c0;
        gl_Position.xy += dir * sm.x * sm.y * uHalf / (uRes * 0.5) * c0.w;
      }`,
    fragmentShader: `uniform vec3 uColor; uniform float uAlpha;
      void main(){ gl_FragColor = vec4(uColor, uAlpha);
      #include <colorspace_fragment>
      }`
  });
}
function fillMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, fog: false, side: THREE.DoubleSide,
    uniforms: { uColor: { value: new THREE.Color() }, uAlpha: { value: 0.2 } },
    vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 uColor; uniform float uAlpha; void main(){ gl_FragColor = vec4(uColor, uAlpha);\n#include <colorspace_fragment>\n}'
  });
}
/* densify a path so it follows the ground, then build a screen-width ribbon from it */
function densify(path, closed, step) {
  const out = [], n = path.length, last = closed ? n : n - 1;
  for (let k = 0; k < last; k++) {
    const a = path[k], b = path[(k + 1) % n], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let s = 0; s < m; s++) out.push([a[0] + (b[0] - a[0]) * s / m, a[1] + (b[1] - a[1]) * s / m]);
  }
  if (!closed) out.push(path[n - 1]);
  return out;
}
function ribbonGeometry(paths, closed) {
  const pos = [], nrm = [], sm = [], idx = [];
  for (const path of paths) {
    const n = path.length; if (n < 2) continue;
    const base = pos.length / 3;
    for (let k = 0; k < n; k++) {
      const p = path[k];
      const a = path[closed ? (k + n - 1) % n : Math.max(0, k - 1)], b = path[closed ? (k + 1) % n : Math.min(n - 1, k + 1)];
      let tx = b[0] - a[0], tz = b[1] - a[1]; const tl = Math.hypot(tx, tz) || 1; tx /= tl; tz /= tl;
      const y = surfaceY(p[0], p[1]) + 0.5;
      for (const side of [-1, 1]) { pos.push(p[0], y, p[1]); nrm.push(-tz, tx); sm.push(side, 1); }
    }
    const segs = closed ? n : n - 1;
    for (let k = 0; k < segs; k++) {
      const i = base + 2 * k, j = base + 2 * ((k + 1) % n);
      idx.push(i, i + 1, j, i + 1, j + 1, j);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('nrm', new THREE.Float32BufferAttribute(nrm, 2));
  g.setAttribute('sm', new THREE.Float32BufferAttribute(sm, 2));
  g.setIndex(idx);
  return g;
}
/* triangulate a ring and split long edges so the fill follows the terrain */
function fillGeometry(rings) {
  const P = [], I = [];
  for (const ring of rings) {
    const off = P.length / 2, contour = [];
    let r = ring; if (r.length > 1 && r[0][0] === r[r.length - 1][0] && r[0][1] === r[r.length - 1][1]) r = r.slice(0, -1);
    for (const p of r) { P.push(p[0], p[1]); contour.push(new THREE.Vector2(p[0], p[1])); }
    for (const f of THREE.ShapeUtils.triangulateShape(contour, [])) I.push(off + f[0], off + f[1], off + f[2]);
  }
  let xmin = 1e9, xmax = -1e9, zmin = 1e9, zmax = -1e9;
  for (let k = 0; k < P.length; k += 2) { xmin = Math.min(xmin, P[k]); xmax = Math.max(xmax, P[k]); zmin = Math.min(zmin, P[k + 1]); zmax = Math.max(zmax, P[k + 1]); }
  const maxEdge = clamp(Math.max(xmax - xmin, zmax - zmin) / 14, 0.5, 4);
  let tris = I;
  for (let pass = 0; pass < 8; pass++) {
    const mid = new Map(); let any = false;
    const ek = (a, b) => (a < b ? a * 4194304 + b : b * 4194304 + a);
    const split = (a, b) => {
      const dx = P[2 * a] - P[2 * b], dz = P[2 * a + 1] - P[2 * b + 1];
      if (dx * dx + dz * dz <= maxEdge * maxEdge) return -1;
      const k = ek(a, b); let m = mid.get(k);
      if (m === undefined) { m = P.length / 2; P.push((P[2 * a] + P[2 * b]) / 2, (P[2 * a + 1] + P[2 * b + 1]) / 2); mid.set(k, m); any = true; }
      return m;
    };
    const out = [];
    for (let t = 0; t < tris.length; t += 3) {
      const a = tris[t], b = tris[t + 1], c = tris[t + 2];
      const ab = split(a, b), bc = split(b, c), ca = split(c, a);
      if (ab < 0 && bc < 0 && ca < 0) { out.push(a, b, c); continue; }
      // 1-to-4 split, with any unsplit edge midpoint created on demand so the mesh stays conforming
      const mk = (u, v, m) => (m >= 0 ? m : (() => { const k = ek(u, v); let q = mid.get(k); if (q === undefined) { q = P.length / 2; P.push((P[2 * u] + P[2 * v]) / 2, (P[2 * u + 1] + P[2 * v + 1]) / 2); mid.set(k, q); } return q; })());
      const m1 = mk(a, b, ab), m2 = mk(b, c, bc), m3 = mk(c, a, ca);
      out.push(a, m1, m3, m1, b, m2, m3, m2, c, m1, m2, m3);
    }
    tris = out;
    if (!any) break;
  }
  const pos = [];
  for (let v = 0; v < P.length / 2; v++) pos.push(P[2 * v], surfaceY(P[2 * v], P[2 * v + 1]) + 0.35, P[2 * v + 1]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(tris);
  return g;
}
items.forEach((it) => {
  const sh = it.shape; if (!sh || !sh.parts || !sh.parts.length) { it.shape = null; return; }
  const closed = sh.type === 'polygon';
  const km = sh.parts.map((p) => p.map((c) => [kmX(c[0]), kmZ(c[1])]));
  const dense = km.map((p) => densify(p, closed, closed ? 1.5 : 1.0));
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const p of km) for (const c of p) { x0 = Math.min(x0, c[0]); x1 = Math.max(x1, c[0]); z0 = Math.min(z0, c[1]); z1 = Math.max(z1, c[1]); }
  it.sbox = { cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, w: x1 - x0, h: z1 - z0 };
  const rg = ribbonGeometry(dense, closed);
  it.casingMat = ribbonMaterial(closed ? 6 : 8); it.coreMat = ribbonMaterial(closed ? 3 : 4.5);
  const casing = new THREE.Mesh(rg, it.casingMat), core = new THREE.Mesh(rg, it.coreMat);
  casing.renderOrder = 15; core.renderOrder = 16;
  it.shapeObjs = [casing, core];
  if (closed) { it.fillMat = fillMaterial(); const f = new THREE.Mesh(fillGeometry(dense), it.fillMat); f.renderOrder = 14; it.shapeObjs.unshift(f); }
  it.shapeObjs.forEach((o) => { o.frustumCulled = false; scene.add(o); });
  it.pickPaths = dense.map((p) => { const a = new Float32Array(p.length * 3); p.forEach((c, k) => { a[3 * k] = c[0]; a[3 * k + 1] = surfaceY(c[0], c[1]) + 0.5; a[3 * k + 2] = c[1]; }); return a; });
});

/* ranges and large features: outlines draped on the terrain */
items.forEach((it) => {
  if (!it.outline || it.outline.length < 2) return;
  const pts = [];
  for (let k = 0; k < it.outline.length - 1; k++) {
    const a = it.outline[k], b = it.outline[k + 1];
    const ax = kmX(a[0]), az = kmZ(a[1]), bx = kmX(b[0]), bz = kmZ(b[1]);
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 6));
    for (let s = 0; s < n; s++) {
      const t0 = s / n, t1 = (s + 1) / n, x0 = ax + (bx - ax) * t0, z0 = az + (bz - az) * t0, x1 = ax + (bx - ax) * t1, z1 = az + (bz - az) * t1;
      pts.push(x0, surfaceY(x0, z0) + 0.4, z0, x1, surfaceY(x1, z1) + 0.4, z1);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  it.outlineMat = new THREE.LineBasicMaterial({ color: 0xffc545, transparent: true, opacity: 0.5, depthTest: false, fog: false });
  const ln = new THREE.LineSegments(g, it.outlineMat); ln.renderOrder = 15; ln.frustumCulled = false; scene.add(ln);
});


/* labels: only the most important markers, more as you zoom in */
const labelsEl = K.labelsEl;
const byRank = items.slice().sort((a, b) => a.rank - b.rank || a.i - b.i);
byRank.forEach((it, k) => (it.order = k));
items.forEach((it) => {
  const el = document.createElement('div'); el.className = 'lbl'; el.textContent = it.name; labelsEl.appendChild(el);
  it.el = el; it.lw = 0; it.lh = 0;
});
function measureLabels() { items.forEach((it) => { it.lw = it.el.offsetWidth; it.lh = it.el.offsetHeight; }); }

/* ---- framing ---- */
function frameItem(it) {
  const heading = goal.heading, pitch = 50 * DEG;
  const sideOpen = innerWidth >= 760;
  const dist = clamp(it.frame || frameDist(it), MIN_D, MAX_D);
  const kpp = (2 * dist * Math.tan(camera.fov * DEG / 2)) / innerHeight;
  const [rx, rz] = rgt(heading), [fx, fz] = fwd(heading);
  let tx = it.x, tz = it.z;
  if (it.sbox) { tx = it.sbox.cx; tz = it.sbox.cz; }
  if (sideOpen) { tx += rx * 210 * kpp; tz += rz * 210 * kpp; }          // keep the feature left of the sidebar
  else { const f = (innerHeight * 0.2) * kpp / Math.cos(pitch); tx -= fx * f; tz -= fz * f; } // above the bottom sheet
  flyTo({ tx, tz, dist, pitch, heading });
}

const markerPx = (it) => 2 * camera.position.distanceTo(it.pos) * Math.tan(camera.fov * DEG / 2) / innerHeight; // km per pixel at the marker
/* screen-space picking: markers within 24 px, lines within 11 px, areas when the pointer is inside or within 8 px of the edge */
const _vp = new THREE.Matrix4(), _sx = [], _sy = [], _ok = [];
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
  const t = l2 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
function shapeScore(it, x, y, W, H) {
  const closed = it.shape.type === 'polygon', e = _vp.elements;
  let best = Infinity, inside = false, area = 0;
  for (const P of it.pickPaths) {
    const n = P.length / 3;
    for (let k = 0; k < n; k++) {
      const X = P[3 * k], Y = P[3 * k + 1], Z = P[3 * k + 2];
      const w = e[3] * X + e[7] * Y + e[11] * Z + e[15];
      if (w <= 0.001) { _ok[k] = 0; continue; }
      _ok[k] = 1;
      _sx[k] = ((e[0] * X + e[4] * Y + e[8] * Z + e[12]) / w * 0.5 + 0.5) * W;
      _sy[k] = (-(e[1] * X + e[5] * Y + e[9] * Z + e[13]) / w * 0.5 + 0.5) * H;
    }
    const segs = closed ? n : n - 1; let allOk = true;
    for (let k = 0; k < segs; k++) {
      const j = (k + 1) % n;
      if (!_ok[k] || !_ok[j]) { allOk = false; continue; }
      const d = segDist(x, y, _sx[k], _sy[k], _sx[j], _sy[j]);
      if (d < best) best = d;
      if (closed && ((_sy[k] > y) !== (_sy[j] > y)) && (x < (_sx[j] - _sx[k]) * (y - _sy[k]) / (_sy[j] - _sy[k]) + _sx[k])) inside = !inside;
    }
    if (closed && allOk) { for (let k = 0; k < n; k++) { const j = (k + 1) % n; area += _sx[k] * _sy[j] - _sx[j] * _sy[k]; } }
  }
  if (closed) {
    if (inside) return 8.5 + Math.min(Math.abs(area) / 2, 4e6) / 1e6;  // inside beats nothing, loses to a marker or line right under the cursor
    return best <= 8 ? best : Infinity;
  }
  return best <= 11 ? best : Infinity;
}
function pick(x, y) {
  let best = -1, bs = Infinity;
  const W = innerWidth, H = innerHeight;
  _vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  for (const it of items) {
    if (!catOn(it)) continue;
    let s;
    if (it.shape) { s = shapeScore(it, x, y, W, H); if (s === Infinity) continue; s += it.rank * 0.02; }
    else {
      _v.set(it.x, it.y + markerPx(it) * 15 * 0.95, it.z).project(camera);
      if (_v.z > 1) continue;
      const d = Math.hypot((_v.x * 0.5 + 0.5) * W - x, (-_v.y * 0.5 + 0.5) * H - y);
      if (d > 24) continue;
      s = d + it.rank * 0.02;
    }
    if (s < bs) { bs = s; best = it.i; }
  }
  return best;
}

/* ---- selection ---- */
let currentView = null;
function selectItem(id) {
  const it = itemById[id]; if (!it) return;
  selected = it.i;
  frameItem(it);
  ui.open();
  showItem(it);
}
function deselect() { selected = -1; currentView = null; ui.close(); }
function openList() { ui.open(); showList(); }
function hover(h) {
  if (h == null) h = -1;   // the core passes null for "nothing"
  if (h === hoverId) return;
  hoverId = h;
  canvas.style.cursor = h >= 0 ? 'pointer' : 'default';
  tip.innerHTML = h >= 0 ? tipHTML(items[h]) : '';
  tip.style.opacity = h >= 0 ? 1 : 0;
}
function click(x, y) { const hit = pick(x, y); if (hit >= 0) selectItem(items[hit].id); else deselect(); }

/* ---- category filter ---- */
const catsEl = K.toolsEl;
catsEl.className = 'filters';
function renderCats() {
  catsEl.innerHTML = TOPIC.categories.map((c) => `<button data-cat="${esc(c.id)}" class="${catFilter === c.id ? 'on' : ''}" title="${esc(c.label)}"><i style="background:${esc(c.color)}"></i>${esc(c.short || c.label)}</button>`).join('')
    + '<button data-list="1" class="list">Browse list</button>';
}
function setFilter(id) {
  catFilter = catFilter === id ? null : id;
  if (selected >= 0 && !catOn(items[selected])) deselect();
  renderCats();
  if (currentView && currentView.type === 'list') showList();
}
catsEl.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.list) openList(); else setFilter(b.dataset.cat);
});
renderCats();

/* ---- sidebar ---- */
const catChip = (c) => `<span class="cat"><i style="background:${esc(c.color)}"></i>${esc(c.short || c.label)}</span>`;
function showList() {
  currentView = { type: 'list' };
  ui.sbBack.hidden = true;
  const list = byRank.filter(catOn);
  ui.sbBody.innerHTML = `
    <div class="eyebrow">${esc(TOPIC.title)}</div>
    <h1 class="rname">${catFilter ? esc(catById[catFilter].label) + 's' : 'All ' + esc(TOPIC.itemNounPlural)}</h1>
    <p class="intro">${list.length} ${esc(list.length === 1 ? TOPIC.itemNoun : TOPIC.itemNounPlural)}, most important first. Click a card or ${listHint} on the map.</p>
    <div class="grid">${list.map((d) => `
      <button class="card" data-id="${esc(d.id)}">${ui.photoHTML(d, '')}
        <div class="ct"><div class="nm">${esc(d.name)}</div><div class="hk">${esc(d.hook)}</div>${catChip(d.cat)}</div></button>`).join('')}</div>`;
  ui.sbBody.scrollTop = 0;
  ui.observePhotos();
  ui.sbBody.querySelectorAll('.card').forEach((c) => (c.onclick = () => selectItem(c.dataset.id)));
}
function showItem(d) {
  currentView = { type: 'item', id: d.id };
  ui.sbBack.hidden = false;
  const stat = statText(d);
  ui.sbBody.innerHTML = `
    ${ui.photoHTML(d, 'big')}
    <div class="credit" id="credit-line"></div>
    ${d.placeholder ? '<div class="ph-note">Placeholder entry. Verified content comes in the next phase.</div>' : ''}
    <h1 class="dname">${esc(d.name)}</h1>
    ${d.local ? `<p class="local">${esc(d.local)}</p>` : ''}
    <div class="meta">${catChip(d.cat)}${stat ? `<span>${esc(stat)}</span>` : ''}${d.regionName ? `<span>${esc(d.regionName)}</span>` : ''}</div>
    ${TOPIC.sections.map((s) => ui.sectionHTML(s, d)).join('')}
    ${ui.sourcesHTML(d.sources)}`;
  ui.sbBody.scrollTop = 0;
  ui.loadBigPhoto(d);
}

/* ---- search ---- */
items.forEach((it) => (it.hay = [it.name, it.local, it.regionName, it.province, it.hook, it.cat.label].join(' ').toLowerCase()));
function search(q) {
  const sw = (it) => (it.name.toLowerCase().startsWith(q) ? 0 : 1);
  return items.filter((e) => e.hay.includes(q)).sort((a, b) => sw(a) - sw(b) || a.rank - b.rank).slice(0, 8).map((e) => ({
    name: e.name, sub: searchSub(e),
    choose: () => { if (catFilter && !catOn(e)) setFilter(catFilter); selectItem(e.id); },
  }));
}

/* ---- per frame ---- */
const mObj = new THREE.Object3D(), mCol = new THREE.Color(), HOTW = new THREE.Color('#fff2c4'), SELC = new THREE.Color('#ffc545');
function placeGlow(g, it, k) {
  if (!it || k < 0.02 || !catOn(it)) { g.group.visible = false; return; }
  g.group.visible = true;
  const wpp = markerPx(it);
  g.group.position.set(it.x, it.y, it.z);
  const r = wpp * (26 + 3 * Math.sin(K.time * 3));
  g.ring.scale.set(r, 1, r);
  g.beam.scale.set(wpp * 14, wpp * 130, wpp * 14);
  g.ringMat.opacity = 0.75 * k; g.beamMat.uniforms.uA.value = 0.9 * k;
}
const _c = new THREE.Color();
function updateShape(it, vis, dimK) {
  const h = it.hover, k = it.sel, closed = it.shape.type === 'polygon';
  _c.set(it.cat.color).lerp(SHAPE_COL.hot, h * 0.6).lerp(SHAPE_COL.gold, k);
  const cm = it.coreMat, km = it.casingMat;
  cm.uniforms.uColor.value.copy(_c);
  cm.uniforms.uHalf.value = (closed ? 3 : 4.5) / 2 * (1 + 0.45 * h + 0.35 * k);
  cm.uniforms.uAlpha.value = vis * (1 - 0.4 * dimK * (1 - k));
  km.uniforms.uColor.value.copy(SHAPE_COL.casing);
  km.uniforms.uHalf.value = (closed ? 6 : 8) / 2 * (1 + 0.35 * h + 0.3 * k);
  km.uniforms.uAlpha.value = 0.6 * vis * (1 - 0.4 * dimK * (1 - k));
  if (it.fillMat) { it.fillMat.uniforms.uColor.value.copy(_c); it.fillMat.uniforms.uAlpha.value = (0.16 + 0.2 * h + 0.2 * k) * vis; }
  for (const o of it.shapeObjs) o.visible = vis > 0.01;
}
function update(dt) {
  const kh = damp(14, dt), ks = damp(7, dt);
  dim += ((selected >= 0 ? 1 : 0) - dim) * ks;
  for (const it of items) {
    it.hover += ((it.i === hoverId ? 1 : 0) - it.hover) * kh;
    it.sel += ((it.i === selected ? 1 : 0) - it.sel) * ks;
    const vis = catOn(it) ? 1 : 0;
    if (it.shape) updateShape(it, vis, dim);
    const w = markerPx(it) * 15 * (1 + it.hover * (0.3 + 0.1 * Math.sin(K.time * 7)) + it.sel * 0.2) * vis * (it.shape ? 0 : 1);
    mObj.position.set(it.x, it.y + 0.1 * w, it.z); mObj.scale.set(w, w * 1.9, w); mObj.updateMatrix();
    cones.setMatrixAt(it.i, mObj.matrix);
    mObj.position.y -= 0.06 * w; mObj.scale.set(w * 1.26, w * 1.9 * 1.12, w * 1.26); mObj.updateMatrix();
    rims.setMatrixAt(it.i, mObj.matrix);
    if (it.outlineMat) it.outlineMat.opacity = (0.4 + 0.55 * Math.max(it.sel, it.hover)) * vis;
    mCol.set(it.cat.color).lerp(HOTW, it.hover * 0.55).lerp(SELC, it.sel);
    mCol.multiplyScalar(1 - 0.38 * dim * (1 - it.sel));
    cones.setColorAt(it.i, mCol);
  }
  cones.instanceMatrix.needsUpdate = rims.instanceMatrix.needsUpdate = cones.instanceColor.needsUpdate = true;
  placeGlow(glowSel, items[selected] && !items[selected].shape ? items[selected] : null, 1);
  placeGlow(glowHov, hoverId >= 0 && hoverId !== selected && !items[hoverId].shape ? items[hoverId] : null, 0.5);
}

function updateLabels() {
  const W = innerWidth, H = innerHeight;
  const frac = 0.14 + 0.86 * clamp(Math.log(2000 / cur.dist) / Math.log(2000 / 220), 0, 1);
  const limit = Math.ceil(frac * items.length);
  const order = items.slice().sort((a, b) => (b.i === selected) - (a.i === selected) || (b.i === hoverId) - (a.i === hoverId) || a.order - b.order);
  const placed = [];
  const sbw = document.body.classList.contains('sb-open') && W >= 760 ? 420 : 0;
  for (const it of order) {
    const off = markerPx(it) * 15 * (it.shape ? 0.6 : 1.9);
    _v.set(it.x, it.y + off, it.z).project(camera);
    const x = (_v.x * 0.5 + 0.5) * W, y = (-_v.y * 0.5 + 0.5) * H - 14;
    let show = catOn(it) && (it.order < limit || it.i === selected || it.i === hoverId) && _v.z < 1 && x > 0 && x < W - sbw && y > 0 && y < H;
    if (show) {
      const hw = it.lw / 2 + 4, hh = it.lh / 2 + 2;
      for (const p of placed) if (Math.abs(p.x - x) < hw + p.hw && Math.abs(p.y - y) < hh + p.hh) { show = false; break; }
      if (show) placed.push({ x, y, hw, hh });
    }
    it.el.style.opacity = show ? 1 : 0;
    if (show) it.el.style.transform = `translate(${(x - it.lw / 2).toFixed(1)}px, ${(y - it.lh / 2).toFixed(1)}px)`;
    it.el.classList.toggle('sel', it.i === selected);
  }
}

return {
  pick, hover, click, deselect, back: () => showList(), continuousPick: true,
  search, searchNone: PC.searchNone || 'Nothing found.', update, updateLabels, measureLabels,
  resize: (w, h) => shapeRes.value.set(w, h),
  api: { selectItem, deselect, items, setFilter, openList, glowSel, get selected() { return selected; }, get hover() { return hoverId; } },
};
};
})();
