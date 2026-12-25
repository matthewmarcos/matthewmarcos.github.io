/* Mode "pins": one map pin per item, which merge into numbered badges when they crowd together.
   Used by Katutubo. Items come from cfg.items (the file's TOPIC_DATA), the topic from cfg.topic (TOPIC).
   Hooks in cfg.pins change wording only (list title, note, tooltip, search text). */
(function () {
Kapuluan.modes.pins = function (K, cfg) {
const { THREE, scene, camera, canvas, REGIONS = window.PH_REGIONS, $, esc, clamp, damp, DEG, cur, goal, flyTo, fwd, rgt, kmX, kmZ, surfaceY, ui, tip, WHITE = new THREE.Color('#ffffff') } = K;
const TOPIC = cfg.topic, ITEMS = cfg.items;
const PC = cfg.pins || {};
const kmPerPx = K.kmPerPx;
const labelsEl = K.labelsEl;
let time = 0;
/* ---- markers ---- */

const CATS = Object.fromEntries(TOPIC.categories.map((c) => [c.id, c]));
const markers = [], byItem = {};
const SELECT_GOLD = new THREE.Color('#ffc545'), DIM = new THREE.Color('#8a7a62'), INK = new THREE.Color('#3a2615');
const markerOrder = ITEMS.map((_, i) => i).sort((a, b) => (ITEMS[a].rank ?? 999) - (ITEMS[b].rank ?? 999));
ITEMS.forEach((item, i) => {
  const x = kmX(item.lon), z = kmZ(item.lat);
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
  const kpp = kmPerPx(), S = kpp * 11.5, kh = damp(14, dt), ks = damp(7, dt);
  const cluster = cur.dist > 60;
  // screen positions
  for (const m of markers) {
    proj(m.x, m.y, m.z, _o); m.sx = _o.x; m.sy = _o.y; m.on = _o.z < 1 && _o.x > -20 && _o.x < innerWidth + 20 && _o.y > -20 && _o.y < innerHeight + 20;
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
    flyTo({ tx: cx, tz: cz, dist: Math.max(35, cur.dist * 0.4) });
  } else selectItem(m.item.id);
}


/* ---- framing ---- */
function frameItem(m) {
  const heading = goal.heading, pitch = 50 * DEG;
  const dist = clamp(m.item.view || 110, 40, 700);
  const kpp = (2 * dist * Math.tan(camera.fov * DEG / 2)) / innerHeight;
  const [rx, rz] = rgt(heading), [fx, fz] = fwd(heading);
  let tx = m.x, tz = m.z;
  if (innerWidth >= 760) { tx += rx * 210 * kpp; tz += rz * 210 * kpp; }
  else { const f = (innerHeight * 0.31) * kpp / Math.cos(pitch); tx -= fx * f; tz -= fz * f; }
  flyTo({ tx, tz, dist, pitch, heading });
}
/* ---- selection ---- */
let currentView = null, lastCat = 'all';
function selectItem(id) {
  const m = byItem[id]; if (!m) return;
  selected = m;
  frameItem(m);
  ui.open();
  showItem(m.item);
}
function deselect() { selected = null; currentView = null; ui.close(); }
function hover(h) {
  if (h === hoverM) return;
  hoverM = h;
  canvas.style.cursor = h ? 'pointer' : 'default';
  tip.innerHTML = h ? (h.n > 1 ? `${h.n} ${PC.clusterWord || 'items'} here, click to zoom in` : `${esc(h.item.name)}<span style="font-weight:400;opacity:.8"> &middot; ${esc(h.item.origin || '')}</span>`) : '';
  tip.style.opacity = h ? 1 : 0;
}
function click(x, y) { const hit = pickMarker(x, y); if (hit) clickMarker(hit); else deselect(); }

/* ---- sidebar ---- */
const tagHTML = (t) => `<span class="tag t${Math.max(0, TOPIC.tags.indexOf(t))}">${esc(t)}</span>`;
const catHTML = (id) => { const c = CATS[id]; return c ? `<span><i class="catdot" style="background:${esc(c.color)}"></i>${esc(c.label)}</span>` : ''; };
const regionName = (id) => { const r = REGIONS.find((x) => x.id === id); return r ? r.name : ''; };
function showList(cat) {
  lastCat = cat = cat || 'all';
  currentView = { type: 'list', cat };
  selected = null;
  ui.open();
  ui.sbBack.hidden = true;
  const items = ITEMS.filter((d) => cat === 'all' || d.category === cat).sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
  const count = (id) => ITEMS.filter((d) => id === 'all' || d.category === id).length;
  ui.sbBody.innerHTML = `
    <div class="eyebrow">${esc(TOPIC.title)}</div>
    <h1 class="rname">${esc(PC.listTitle || 'All items')}</h1>
    ${PC.note ? `<p class="note">${esc(PC.note)}</p>` : ''}
    <div class="cats"><button data-cat="all" class="${cat === 'all' ? 'on' : ''}">All (${count('all')})</button>${TOPIC.categories.map((c) => `<button data-cat="${esc(c.id)}" class="${cat === c.id ? 'on' : ''}"><i class="catdot" style="background:${esc(c.color)}"></i>${esc(c.label)} (${count(c.id)})</button>`).join('')}</div>
    <div class="grid">${items.map((d) => `
      <button class="card" data-id="${esc(d.id)}">${ui.photoHTML(d, '')}
        <div class="ct"><div class="nm">${esc(d.name)}</div><div class="hk">${esc(d.hook)}</div>${tagHTML(d.tag)}</div></button>`).join('')}</div>`;
  ui.sbBody.scrollTop = 0;
  ui.observePhotos();
  ui.sbBody.querySelectorAll('.card').forEach((c) => (c.onclick = () => selectItem(c.dataset.id)));
  ui.sbBody.querySelectorAll('.cats button').forEach((b) => (b.onclick = () => showList(b.dataset.cat)));
}
K.toolsEl.innerHTML = `<button class="browse" type="button">${esc(PC.browse || 'Browse all')}</button>`;
K.toolsEl.firstChild.onclick = () => showList(lastCat);
function showItem(d) {
  currentView = { type: 'item', id: d.id };
  ui.sbBack.hidden = false;
  ui.sbBody.innerHTML = `
    ${ui.photoHTML(d, 'big')}
    <div class="credit" id="credit-line"></div>
    ${d.placeholder ? '<div class="ph-note">Placeholder entry. Verified content comes in the next phase.</div>' : ''}
    <h1 class="dname">${esc(d.name)}</h1>
    ${d.local ? `<p class="local">${esc(d.local)}</p>` : ''}
    <div class="meta">${tagHTML(d.tag)}${catHTML(d.category)}${regionName(d.region) ? `<span>${esc(regionName(d.region))}</span>` : ''}</div>
    ${TOPIC.sections.map((sec) => ui.sectionHTML(sec, d)).join('')}
    ${ui.sourcesHTML(d.sources)}`;
  ui.sbBody.scrollTop = 0;
  ui.loadBigPhoto(d);
}

/* ---- search ---- */
const index = ITEMS.map((d) => ({ d, hay: [d.name, d.local, d.origin, d.hook, regionName(d.region), (CATS[d.category] || {}).label, ...(d.language || []).map((f) => f.v)].join(' ').toLowerCase() }));
function search(q) {
  const st = (e) => (e.d.name.toLowerCase().startsWith(q) ? 0 : 1);
  return index.filter((e) => e.hay.includes(q)).sort((a, b) => st(a) - st(b)).slice(0, 8).map((e) => ({
    name: e.d.name,
    sub: `${esc((CATS[e.d.category] || {}).label || '')}${regionName(e.d.region) ? ' &middot; ' + esc(regionName(e.d.region)) : ''}`,
    choose: () => selectItem(e.d.id),
  }));
}

/* ---- per frame ---- */
function updateLabels() {
  const W = innerWidth, H = innerHeight;
  const limit = cur.dist > 1500 ? 7 : cur.dist > 900 ? 14 : cur.dist > 450 ? 30 : cur.dist > 200 ? 70 : 9999;
  const sbw = document.body.classList.contains('sb-open') && W >= 760 ? 420 : 0;
  const order = markers.slice().sort((a, b) => (b === selected) - (a === selected) || (b === hoverM) - (a === hoverM) || a.order - b.order);
  const placed = [];
  for (const m of order) {
    let show = m.vis && m.n === 1 && m.on && m.hx < W - sbw - 10 && m.hx > 0 && m.hy > 0 && m.hy < H && (m === selected || m === hoverM || m.order < limit);
    if (show) {
      const x = m.hx + 14, y = m.hy - m.lh / 2;
      const hw = m.lw / 2 + 4, hh = m.lh / 2 + 2, cx = x + m.lw / 2, cy = y + m.lh / 2;
      for (const p of placed) if (Math.abs(p.x - cx) < hw + p.hw && Math.abs(p.y - cy) < hh + p.hh) { show = false; break; }
      if (show) { placed.push({ x: cx, y: cy, hw, hh }); m.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; }
    }
    m.el.style.opacity = show ? 1 : 0;
    m.el.classList.toggle('sel', m === selected);
  }
}

return {
  pick: pickMarker, hover, click, deselect, back: () => { selected = null; showList(lastCat); },
  search, searchNone: PC.searchNone || 'Nothing found.', update: updateMarkers, updateLabels, measureLabels,
  api: { selectItem, deselect, showList, markers, get selected() { return selected && selected.item.id; }, get hover() { return hoverM && hoverM.item.id; } },
};
};
})();
