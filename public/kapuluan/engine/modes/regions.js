/* Mode "regions": the regions of the base map are the items. Hover and select a region, then browse what it holds.
   Used by Lasa. Needs a base map with the "regions" ground. Reads the topic data from window[cfg.regions.data], a map of region id to
   { provinces, intro, dishes: [...], sources }. Wording and fields come from cfg.regions. */
(function () {
'use strict';
const { esc, clamp, layoutLabels, plain, searchItems, inside } = Kapuluan.kit;
Kapuluan.modes.regions = function (K, cfg) {
const { THREE, regions, byId, camera, T, rise, surfaceY, damp, MAX_D, cur, frame, distToFit, ui } = K;
const RC = cfg.regions;
let DATA = {}, filling = null, filled = false;   // the pages: they come after the map
const withData = (show) => { if (filled) show(); else fill().then(show, () => ui.show('<p class="intro">This page did not load. Check your connection.</p>')); };
const TAGS = RC.tags || {};
const tagHTML = (t) => `<span class="tag ${TAGS[t] || RC.defaultTag || ''}">${esc(t)}</span>`;
const data = (r) => DATA[r.id] || { provinces: [], intro: '', items: [], sources: [] };
const itemsOf = (r) => data(r)[RC.itemsKey] || [];
const WHITE = new THREE.Color('#ffffff'), GOLD = new THREE.Color('#ffb340'), SELECT_TINT = new THREE.Color('#ffc545');
const CREAM = new THREE.Color('#f7ecd0'), LINE_HOT = new THREE.Color('#fff6d6'), LINE_SEL = new THREE.Color('#ffd25a');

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

/* ---- picking: follow the ray down to the ground, then find the region around that point ---- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), HIGHEST = 1 + rise * T.maxLand / 1000;
function pick(x, y) {
  ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const { origin: o, direction: d } = ray.ray;
  if (d.y > -0.01) return -1; // the sky
  let t = Math.max(0, (HIGHEST - o.y) / d.y);
  while (o.y + t * d.y > surfaceY(o.x + t * d.x, o.z + t * d.z)) t += 0.05 + t * 0.001; // about one pixel
  return regions.findIndex((r) => r.rings.some((ring) => inside(ring, o.x + t * d.x, o.z + t * d.z)));
}

/* ---- selection ---- */
let selected = -1, hoverId = -1;
function selectRegion(id, opts = {}) {
  const r = byId[id]; if (!r) return;
  const again = selected === r.i && page === 'region';
  selected = r.i;
  frame(r.frame.cx, r.frame.cz, clamp(distToFit(r.frame.w, r.frame.h), 60, 2200));
  ui.open();
  withData(() => { if (selected !== r.i) return; if (opts.item) showItem(r, opts.item); else if (!again) showRegion(r); });
}
function deselect() { selected = -1; page = null; fromList = false; ui.close(); K.selected(null); }
function hover(h) {
  if (h == null) h = -1;   // the engine passes null for "nothing"
  if (h === hoverId) return;
  hoverId = h;
  K.showTip(h >= 0 ? esc(regions[h].name) : '');
}
function click(x, y) { const hit = pick(x, y); fromList = false; if (hit >= 0) selectRegion(regions[hit].id); else deselect(); }

/* ---- pages: all regions, one region, one item ---- */
let page = null, fromList = false;   // fromList: Back on a region page returns to the list
function showList() {
  selected = -1; page = 'list';
  ui.open();
  withData(() => { if (page === 'list') drawList(); });
}
function drawList() {
  ui.show(`
    <div class="eyebrow">${esc(cfg.title)}</div>
    <h1 class="rname">All regions</h1>
    ${ui.cardsHTML(regions.map((r) => ({ id: r.id, name: r.name, hook: `${itemsOf(r).length} ${RC.listTitle.toLowerCase()}`, wiki: (itemsOf(r)[0] || {}).wiki })), () => '')}`, { onCard: (id) => { fromList = true; selectRegion(id); } });
}
function showRegion(r) {
  page = 'region';
  const f = data(r);
  ui.show(`
    <div class="eyebrow">${esc(r.abbr)}</div>
    <h1 class="rname">${esc(r.name)}</h1>
    <ul class="provs">${(f.provinces || []).map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
    <p class="intro">${esc(f.intro)}</p>
    <h2 class="sec">${esc(RC.listTitle)}</h2>
    ${ui.cardsHTML(itemsOf(r), (d) => tagHTML(d.tag))}
    ${ui.sourcesHTML(f.sources, RC.noSources)}`, { canGoBack: fromList, onCard: (id) => showItem(r, id) });
  K.selected(r);
}
function showItem(r, id) {
  const d = itemsOf(r).find((x) => x.id === id); if (!d) return showRegion(r);
  page = 'item';
  ui.showItem(d, { sections: RC.sections, placeholderNote: RC.placeholderNote,
    meta: `${tagHTML(d.tag)}${d.origin ? `<span>Origin: ${esc(d.origin)}</span>` : ''}<span>${esc(r.name)}</span>` });
  K.selected(d);
}

/* ---- search ---- */
const index = [];
const fill = () => filling = filling || K.loadText().then(() => {
  DATA = window[RC.data] || {}; filled = true;
  regions.forEach((r) => itemsOf(r).forEach((d) => index.push({ r, d, hay: plain([d.name, d.local, d.origin, d.hook, (d.ingredients || []).join(' ')].join(' ')) })));
}).catch((e) => { filling = null; throw e; });
fill().catch(() => {});
const search = (q) => searchItems(index, q, (e) => e.d.name)
  .map((e) => ({ name: e.d.name, sub: `${esc(e.r.name)}${e.d.origin ? ' &middot; ' + esc(e.d.origin) : ''}`, choose: () => { fromList = false; selectRegion(e.r.id, { item: e.d.id }); } }));

/* ---- per frame ---- */
const hotE = new THREE.Color(), _v = new THREE.Vector3();
function update(dt) {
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
  layoutLabels(order, (r) => {
    _v.set(r.label[0], r.labelY + 1 + r.mesh.position.y, r.label[1]).project(camera);
    const x = (_v.x * 0.5 + 0.5) * W, y = (-_v.y * 0.5 + 0.5) * H;
    return fade > 0.01 && _v.z < 1 && K.onScreen(x, y) ? { x: x - r.lw / 2, y: y - r.lh / 2 } : null;
  }, (r) => (r.el.style.opacity = 0), (r) => (r.el.style.opacity = fade));
  for (const r of regions) r.el.classList.toggle('sel', r.i === selected);
}

return {
  pick, hover, click, deselect, showList, select: selectRegion, setFilter() {}, setTime() {}, legend: () => null,
  back() { if (page === 'region') showList(); else if (selected >= 0) showRegion(regions[selected]); },
  search, update, updateLabels, measureLabels,
  api: { selectRegion, deselect, showList, showDish: showItem, get selected() { return selected; }, get hover() { return hoverId; } },
};
};
})();
