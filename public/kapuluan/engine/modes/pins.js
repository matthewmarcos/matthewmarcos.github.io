/* Mode "pins": one map pin per item. Pins merge into numbered badges when they crowd together.
   Used by Katutubo. Items come from cfg.items (the file's TOPIC_DATA), the topic from cfg.topic (TOPIC).
   Hooks in cfg.pins change wording only (list title, note, tooltip, search text). */
(function () {
'use strict';
const { esc, clamp, layoutLabels, plain, searchItems, onDate } = Kapuluan.kit;
Kapuluan.modes.pins = function (K, cfg) {
const { THREE, scene, camera, byId, damp, cur, flyTo, frame, lonX, latZ, surfaceY, unitsPerPx, MIN_D, ui } = K;
const TOPIC = cfg.topic, ITEMS = cfg.items;
const PC = cfg.pins || {};
const labelsEl = K.labelsEl;
let date = null, only = null;   // the date and the category that the map shows, or null for all
/* ---- markers ---- */

const CATS = Object.fromEntries(TOPIC.categories.map((c) => [c.id, c]));
const markers = [], byItem = {};
const shown = (d) => (!only || d.category === only) && onDate(d, date);
const SELECT_GOLD = new THREE.Color('#ffc545'), DIM = new THREE.Color('#8a7a62'), INK = new THREE.Color('#3a2615'), WHITE = new THREE.Color('#ffffff');
const markerOrder = ITEMS.map((_, i) => i).sort((a, b) => (ITEMS[a].rank ?? 999) - (ITEMS[b].rank ?? 999));
ITEMS.forEach((item, i) => {
  const x = lonX(item.lon), z = latZ(item.lat);
  const m = { i, item, x, z, y: surfaceY(x, z), col: new THREE.Color((CATS[item.category] || {}).color || '#e0a030'),
    hover: 0, sel: 0, vis: false, n: 1, members: [], sx: 0, sy: 0, hx: 0, hy: 0, on: false, order: markerOrder.indexOf(i) };
  m.el = document.createElement('div'); m.el.className = 'lbl mk'; m.el.textContent = item.name; m.el.style.opacity = 0; labelsEl.appendChild(m.el);
  m.badge = document.createElement('div'); m.badge.className = 'cluster'; m.badge.style.display = 'none'; labelsEl.appendChild(m.badge);
  m.lw = 0; m.lh = 0;
  markers.push(m); byItem[item.id] = m;
});
function measureLabels() { markers.forEach((m) => { m.lw = m.el.offsetWidth; m.lh = m.el.offsetHeight; }); }
if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureLabels);

const pinBody = new THREE.ConeGeometry(0.5, 1.4, 14); pinBody.rotateX(Math.PI); pinBody.translate(0, 0.7, 0);
const pinHead = new THREE.SphereGeometry(0.58, 16, 12); pinHead.translate(0, 1.75, 0);
const pinMatB = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false });
const pinMatH = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false });
const bodyMesh = new THREE.InstancedMesh(pinBody, pinMatB, Math.max(1, markers.length));
const headMesh = new THREE.InstancedMesh(pinHead, pinMatH, Math.max(1, markers.length));
for (const im of [bodyMesh, headMesh]) { im.frustumCulled = false; im.renderOrder = 6; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(im); }
bodyMesh.setColorAt(0, new THREE.Color()); headMesh.setColorAt(0, new THREE.Color());
// selection: ground ring and a vertical beam
const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd25a, transparent: true, opacity: 0, depthWrite: false, depthTest: false, toneMapped: false, fog: false, side: THREE.DoubleSide });
const ring = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 48).rotateX(-Math.PI / 2), ringMat);
const beamMat = new THREE.MeshBasicMaterial({ color: 0xffc545, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, fog: false });
const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 12, 1, true).translate(0, 0.5, 0), beamMat);
for (const o of [ring, beam]) { o.frustumCulled = false; o.renderOrder = 7; o.visible = false; scene.add(o); }

let selected = null, hoverM = null;
const _o = { x: 0, y: 0, z: 0 };
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _sc = new THREE.Vector3(), _p = new THREE.Vector3(), _c = new THREE.Color();
const proj = (x, y, z, o) => { _p.set(x, y, z).project(camera); o.x = (_p.x * 0.5 + 0.5) * innerWidth; o.y = (-_p.y * 0.5 + 0.5) * innerHeight; o.z = _p.z; return o; };
function updateMarkers(dt) {
  const kpp = unitsPerPx(), S = kpp * 11.5, kh = damp(14, dt), ks = damp(7, dt);
  const cluster = cur.dist > 2 * MIN_D;
  // screen positions
  for (const m of markers) {
    proj(m.x, m.y, m.z, _o); m.sx = _o.x; m.sy = _o.y; m.on = shown(m.item) && _o.z < 1 && _o.x > -20 && _o.x < innerWidth + 20 && _o.y > -20 && _o.y < innerHeight + 20;
    proj(m.x, m.y + 1.5 * S, m.z, _o); m.hx = _o.x; m.hy = _o.y;
    m.vis = false; m.n = 1; m.members = [m];
  }
  // greedy clustering, selected and most important first
  const order = markerOrder.map((i) => markers[i]);
  if (selected) order.unshift(selected);
  const done = new Set();
  for (const m of order) {
    if (done.has(m) || !m.on) continue;
    done.add(m); m.vis = true;
    if (cluster && m !== selected) {
      for (const o of markers) {
        if (done.has(o) || !o.on || o === selected) continue;
        if (Math.hypot(o.sx - m.sx, o.sy - m.sy) < 26) { done.add(o); m.members.push(o); }
      }
      m.n = m.members.length;
    }
  }
  const dimOthers = selected ? 1 : 0;
  markers.forEach((m, i) => {
    m.hover += ((m === hoverM ? 1 : 0) - m.hover) * kh; m.sel += ((m === selected ? 1 : 0) - m.sel) * ks;
    let sc = m.vis ? S * (m.n > 1 ? 1.25 : 1) * (1 + 0.28 * m.hover * (1 + 0.25 * Math.sin(K.time * 9))) * (1 + 0.25 * m.sel) : 0;
    _sc.set(sc, sc, sc); _p.set(m.x, m.y, m.z);
    _m4.compose(_p, _q, _sc);
    bodyMesh.setMatrixAt(i, _m4); headMesh.setMatrixAt(i, _m4);
    _c.copy(m.n > 1 ? INK : m.col); if (m.n === 1) _c.multiplyScalar(0.82);
    if (dimOthers && m !== selected) _c.lerp(DIM, 0.5);
    _c.lerp(SELECT_GOLD, m.sel).lerp(WHITE, 0.28 * m.hover);
    bodyMesh.setColorAt(i, _c);
    headMesh.setColorAt(i, _c);
    if (m.n > 1 && m.vis) { m.badge.style.display = 'block'; m.badge.textContent = m.n; m.badge.style.transform = `translate(${(m.hx - 10).toFixed(1)}px, ${(m.hy - 10).toFixed(1)}px)`; }
    else m.badge.style.display = 'none';
  });
  bodyMesh.count = headMesh.count = markers.length;
  for (const im of [bodyMesh, headMesh]) { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
  const sm = selected;
  ring.visible = beam.visible = !!sm;
  if (sm) {
    const k = sm.sel, r = kpp * 24 * (1 + 0.1 * Math.sin(K.time * 4));
    ring.position.set(sm.x, sm.y + 0.4, sm.z); ring.scale.set(r, 1, r); ringMat.opacity = 0.9 * k;
    const bh = clamp(kpp * 300, 20, 500), bw = Math.max(kpp * 3, 0.15);
    beam.position.set(sm.x, sm.y, sm.z); beam.scale.set(bw, bh, bw); beamMat.opacity = 0.55 * k;
  }
}
function pickMarker(x, y) {
  let best = null, bd = 24;
  for (const m of markers) {
    if (!m.vis) continue;
    const d = Math.min(Math.hypot(m.hx - x, m.hy - y), Math.hypot(m.sx - x, m.sy - y));
    if (d < bd) { bd = d; best = m; }
  }
  return best;
}
function clickMarker(m) {
  if (m.n > 1) {
    let cx = 0, cz = 0; m.members.forEach((o) => { cx += o.x; cz += o.z; }); cx /= m.n; cz /= m.n;
    flyTo({ tx: cx, tz: cz, dist: Math.max(1.17 * MIN_D, cur.dist * 0.4) });
  } else selectItem(m.item.id);
}

/* ---- selection ---- */
let lastCat = 'all', inList = false;
function selectItem(id) {
  const m = byItem[id]; if (!m) return;
  const d = m.item, where = regionName(d);
  selected = m; inList = false;
  frame(m.x, m.z, clamp(d.view || 110, 40, 700) * K.closeUp);
  ui.open();
  ui.showItem(d, { sections: TOPIC.sections, meta: `${tagHTML(d.tag)}${catHTML(d.category)}${where ? `<span>${esc(where)}</span>` : ''}` });
  K.selected(d);
}
function deselect() { selected = null; inList = false; ui.close(); K.selected(null); }
function hover(h) {
  if (h === hoverM) return;
  hoverM = h;
  K.showTip(h ? (h.n > 1 ? `${h.n} ${PC.clusterWord || 'items'} here, click to zoom in` : `${esc(h.item.name)}<span style="font-weight:400;opacity:.8"> &middot; ${esc(h.item.origin || '')}</span>`) : '');
}
function click(x, y) { const hit = pickMarker(x, y); if (hit) clickMarker(hit); else deselect(); }

/* ---- list page ---- */
const tagHTML = (t) => `<span class="tag t${Math.max(0, TOPIC.tags.indexOf(t))}">${esc(t)}</span>`;
const catHTML = (id) => { const c = CATS[id]; return c ? `<span><i class="catdot" style="background:${esc(c.color)}"></i>${esc(c.label)}</span>` : ''; };
const regionName = (d) => (byId ? (byId[d.region] || {}).name || '' : d.province || '');
function showList(cat) {
  lastCat = cat = cat || lastCat;
  selected = null; inList = true;
  ui.open();
  const items = ITEMS.filter((d) => cat === 'all' || d.category === cat).sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
  const count = (id) => ITEMS.filter((d) => id === 'all' || d.category === id).length;
  ui.show(`
    <div class="eyebrow">${esc(TOPIC.title)}</div>
    <h1 class="rname">${esc(PC.listTitle || 'All items')}</h1>
    ${PC.note ? `<p class="note">${esc(PC.note)}</p>` : ''}
    <div class="cats"><button data-cat="all" class="${cat === 'all' ? 'on' : ''}">All (${count('all')})</button>${TOPIC.categories.map((c) => `<button data-cat="${esc(c.id)}" class="${cat === c.id ? 'on' : ''}"><i class="catdot" style="background:${esc(c.color)}"></i>${esc(c.label)} (${count(c.id)})</button>`).join('')}</div>
    ${ui.cardsHTML(items, (d) => tagHTML(d.tag))}`, { onCard: selectItem });
  ui.body.querySelectorAll('.cats button').forEach((b) => (b.onclick = () => showList(b.dataset.cat)));
}
K.toolsEl.innerHTML = `<button class="browse" type="button">${esc(PC.browse || 'Browse all')}</button>`;
K.toolsEl.firstChild.onclick = () => showList();

/* ---- search ---- */
const index = ITEMS.map((d) => ({ d, hay: plain([d.name, d.local, d.origin, d.hook, regionName(d), (CATS[d.category] || {}).label, ...(d.language || []).map((f) => f.v)].join(' ')) }));
const search = (q) => searchItems(index, q, (e) => e.d.name).map(({ d }) => ({
  name: d.name,
  sub: `${esc((CATS[d.category] || {}).label || '')}${regionName(d) ? ' &middot; ' + esc(regionName(d)) : ''}`,
  choose: () => selectItem(d.id),
}));

/* ---- per frame ---- */
function updateLabels() {
  const limit = cur.dist > 1500 ? 7 : cur.dist > 900 ? 14 : cur.dist > 450 ? 30 : cur.dist > 200 ? 70 : 9999;
  const order = markers.slice().sort((a, b) => (b === selected) - (a === selected) || (b === hoverM) - (a === hoverM) || a.order - b.order);
  layoutLabels(order, (m) => (m.vis && m.n === 1 && m.on && K.onScreen(m.hx, m.hy, 10) && (m === selected || m === hoverM || m.order < limit)
    ? { x: m.hx + 14, y: m.hy - m.lh / 2 } : null), (m) => (m.el.style.opacity = 0), (m) => (m.el.style.opacity = 1));
  for (const m of markers) m.el.classList.toggle('sel', m === selected);
}

return {
  pick: pickMarker, hover, click, deselect, back: () => showList(), showList, select: selectItem,
  setFilter(id) {
    only = only === id ? null : id; lastCat = only || 'all';
    if (selected && !shown(selected.item)) deselect();
    if (inList) showList();
  },
  setTime(iso) { date = iso; if (selected && !shown(selected.item)) deselect(); },
  legend: () => ({ kind: 'category', items: TOPIC.categories.map((c) => ({ id: c.id, label: c.label, short: c.short, color: c.color, on: !only || only === c.id })) }),
  search, searchNone: PC.searchNone, update: updateMarkers, updateLabels, measureLabels,
  api: { selectItem, deselect, showList, markers, get selected() { return selected && selected.item.id; }, get hover() { return hoverM && hoverM.item.id; } },
};
};
})();
