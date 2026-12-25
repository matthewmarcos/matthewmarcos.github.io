/* Mode "regions": the 18 regions are the items. Hover and select a region, then browse what it holds.
   Used by Lasa. Reads the topic data from window[cfg.regions.data], a map of region id to
   { provinces, intro, dishes: [...], sources }. Wording and fields come from cfg.regions. */
(function () {
Kapuluan.modes.regions = function (K, cfg) {
const { THREE, regions, byId, meshes, proxies, camera, canvas, scene, $, esc, clamp, damp, DEG, MAX_D, MIN_D, cur, goal, flyTo, fwd, rgt, ui, tip } = K;
const RC = cfg.regions;
const DATA = window[RC.data] || {};
const TAGS = RC.tags || {};
const tagHTML = (t) => `<span class="tag ${TAGS[t] || RC.defaultTag || ''}">${esc(t)}</span>`;
const data = (r) => DATA[r.id] || { provinces: [], intro: '', items: [], sources: [] };
const itemsOf = (r) => data(r)[RC.itemsKey] || [];

/* ---- labels ---- */
const labelsEl = K.labelsEl;
regions.forEach((r) => {
  const el = document.createElement('div');
  el.className = 'lbl'; el.textContent = r.name;
  labelsEl.appendChild(el);
  r.el = el; r.lw = 0; r.lh = 0;
});
function measureLabels() { regions.forEach((r) => { r.lw = r.el.offsetWidth; r.lh = r.el.offsetHeight; }); }
if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureLabels);

/* ---- framing ---- */
function frameRegion(r) {
  const { cx, cz, w, h } = r.frame;
  const heading = goal.heading, pitch = 50 * DEG;
  const sideOpen = innerWidth >= 760;
  const availW = innerWidth - (sideOpen ? 420 : 0), availH = innerHeight * (sideOpen ? 1 : 0.4);
  const aspect = Math.max(availW, 200) / Math.max(availH, 200);
  const tanH = Math.tan(camera.fov * DEG / 2);
  // ground rectangle seen at pitch: height shrinks by cos(pitch from vertical)
  const needH = (h * Math.cos(pitch) + 30) * 1.75, needW = (w + 30) * 1.75;
  const dist = clamp(Math.max(needH / (2 * tanH), needW / (2 * tanH * aspect)) / Math.cos(0), 60, 2200);
  const kpp = (2 * dist * tanH) / innerHeight;
  const [rx, rz] = rgt(heading), [fx, fz] = fwd(heading);
  let tx = cx, tz = cz;
  if (sideOpen) { tx += rx * 210 * kpp; tz += rz * 210 * kpp; }          // keep the region left of the sidebar
  else { const f = (innerHeight * 0.31) * kpp / Math.cos(pitch); tx -= fx * f; tz -= fz * f; } // region sits above the bottom sheet
  flyTo({ tx, tz, dist, pitch, heading });
}

/* ---- picking: cheap slabs first, then the real terrain ---- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function pick(x, y) {
  ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const cand = ray.intersectObjects(proxies, false);
  let best = -1, bd = Infinity;
  const seen = new Set();
  for (const c of cand) {
    const ri = c.object.userData.regionIndex; if (seen.has(ri)) continue; seen.add(ri);
    const h = ray.intersectObject(meshes[ri], false);
    if (h.length && h[0].distance < bd) { bd = h[0].distance; best = ri; }
  }
  return best;
}

/* ---- selection ---- */
let selected = -1, hoverId = -1, currentView = null;
function selectRegion(id, opts = {}) {
  const r = byId[id]; if (!r) return;
  const changed = selected !== r.i;
  selected = r.i;
  frameRegion(r);
  ui.open();
  if (opts.item) showItem(r, opts.item); else if (changed || !currentView || currentView.type !== 'region') showRegion(r);
}
function deselect() { selected = -1; currentView = null; ui.close(); }
function hover(h) {
  if (h == null) h = -1;   // the core passes null for "nothing"
  if (h === hoverId) return;
  hoverId = h;
  canvas.style.cursor = h >= 0 ? 'pointer' : 'default';
  tip.textContent = h >= 0 ? regions[h].name : '';
  tip.style.opacity = h >= 0 ? 1 : 0;
}
function click(x, y) { const hit = pick(x, y); if (hit >= 0) selectRegion(regions[hit].id); else deselect(); }

/* ---- sidebar ---- */
function showRegion(r) {
  currentView = { type: 'region', id: r.id };
  ui.sbBack.hidden = true;
  const f = data(r);
  ui.sbBody.innerHTML = `
    <div class="eyebrow">${esc(r.abbr)}</div>
    <h1 class="rname">${esc(r.name)}</h1>
    <ul class="provs">${(f.provinces || []).map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
    <p class="intro">${esc(f.intro)}</p>
    <h2 class="sec">${esc(RC.listTitle)}</h2>
    <div class="grid">${itemsOf(r).map((d) => `
      <button class="card" data-item="${esc(d.id)}">${ui.photoHTML(d, '')}
        <div class="ct"><div class="nm">${esc(d.name)}</div><div class="hk">${esc(d.hook)}</div>${tagHTML(d.tag)}</div></button>`).join('')}</div>
    ${ui.sourcesHTML(f.sources, RC.noSources)}`;
  ui.sbBody.scrollTop = 0;
  ui.observePhotos();
  ui.sbBody.querySelectorAll('.card').forEach((c) => (c.onclick = () => showItem(r, c.dataset.item)));
}
function showItem(r, id) {
  const d = itemsOf(r).find((x) => x.id === id); if (!d) return showRegion(r);
  currentView = { type: 'item', id: r.id, item: id };
  ui.sbBack.hidden = false;
  ui.sbBody.innerHTML = `
    ${ui.photoHTML(d, 'big')}
    <div class="credit" id="credit-line"></div>
    ${d.placeholder ? `<div class="ph-note">${esc(RC.placeholderNote)}</div>` : ''}
    <h1 class="dname">${esc(d.name)}</h1>
    ${d.local ? `<p class="local">${esc(d.local)}</p>` : ''}
    <div class="meta">${tagHTML(d.tag)}${d.origin ? `<span>Origin: ${esc(d.origin)}</span>` : ''}<span>${esc(r.name)}</span></div>
    ${RC.sections.map((s) => ui.sectionHTML(s, d)).join('')}
    ${ui.sourcesHTML(d.sources)}`;
  ui.sbBody.scrollTop = 0;
  ui.loadBigPhoto(d);
}

/* ---- search ---- */
const index = [];
regions.forEach((r) => itemsOf(r).forEach((d) => index.push({ r, d, hay: [d.name, d.local, d.origin, d.hook, (d.ingredients || []).join(' ')].join(' ').toLowerCase() })));
function search(q) {
  const sw = (e) => (e.d.name.toLowerCase().startsWith(q) ? -1 : 0);
  return index.filter((e) => e.hay.includes(q)).sort((a, b) => sw(a) - sw(b)).slice(0, 8)
    .map((e) => ({ name: e.d.name, sub: `${esc(e.r.name)}${e.d.origin ? ' &middot; ' + esc(e.d.origin) : ''}`, choose: () => selectRegion(e.r.id, { item: e.d.id }) }));
}

/* ---- per frame ---- */
const hotE = new THREE.Color(), _v = new THREE.Vector3();
function update(dt) {
  const { WHITE, GOLD, SELECT_TINT, CREAM, LINE_HOT, LINE_SEL } = K;
  const kh = damp(14, dt), ks = damp(7, dt);
  for (const r of regions) {
    const ht = r.i === hoverId ? 1 : 0, st = r.i === selected ? 1 : 0;
    r.hover += (ht - r.hover) * kh; r.sel += (st - r.sel) * ks;
    r.mat.color.copy(WHITE).lerp(GOLD, r.hover * (1 - r.sel * 0.7) * 0.35).lerp(SELECT_TINT, r.sel * 0.85);
    hotE.copy(GOLD).multiplyScalar(r.hover * (1 - r.sel * 0.7) * 0.55 + r.sel * 0.16);
    r.mat.emissive.copy(hotE);
    r.mesh.position.y = r.hover * 3.0 + r.sel * 0.8;
    r.lmat.color.copy(CREAM).lerp(LINE_HOT, r.hover).lerp(LINE_SEL, r.sel);
    r.lmat.opacity = 0.8 + 0.2 * Math.max(r.hover, r.sel);
  }
}
function updateLabels() {
  const W = innerWidth, H = innerHeight;
  const fade = clamp((MAX_D - cur.dist) / 380, 0, 1);
  const order = regions.slice().sort((a, b) => (b.i === selected) - (a.i === selected) || (b.i === hoverId) - (a.i === hoverId) || b.area - a.area);
  const placed = [];
  const sbw = document.body.classList.contains('sb-open') && W >= 760 ? 420 : 0;
  for (const r of order) {
    _v.set(r.label[0], r.labelY + 1 + r.mesh.position.y, r.label[1]).project(camera);
    const x = (_v.x * 0.5 + 0.5) * W, y = (-_v.y * 0.5 + 0.5) * H;
    let show = fade > 0.01 && _v.z < 1 && x > 0 && x < W - sbw && y > 0 && y < H;
    if (show) {
      const hw = r.lw / 2 + 4, hh = r.lh / 2 + 2;
      for (const p of placed) if (Math.abs(p.x - x) < hw + p.hw && Math.abs(p.y - y) < hh + p.hh) { show = false; break; }
      if (show) placed.push({ x, y, hw, hh });
    }
    r.el.style.opacity = show ? fade : 0;
    if (show) r.el.style.transform = `translate(${(x - r.lw / 2).toFixed(1)}px, ${(y - r.lh / 2).toFixed(1)}px)`;
    r.el.classList.toggle('sel', r.i === selected);
  }
}

return {
  pick, hover, click, deselect, back: () => { if (selected >= 0) showRegion(regions[selected]); },
  search, searchNone: RC.searchNone, update, updateLabels, measureLabels,
  api: { selectRegion, deselect, showDish: showItem, get selected() { return selected; }, get hover() { return hoverId; } },
};
};
})();
