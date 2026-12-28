/* Mode "trails": mode "points" plus what a walk needs. When a trail is open, the map shows its stops, and the panel shows its
   height profile with a slider that moves a dot along the line. The camera looks at each trail from its best side.
   Each item comes from tools/kapuluan/build_trails.py: a line in shape.parts, stops [{ name, kind, km, m, lon, lat }],
   profile (heights in metres at equal steps), length in km and, if it has one, look { heading, pitch } in degrees. */
(function () {
'use strict';
const { esc, clamp, layoutLabels } = Kapuluan.kit;
const W = 320, H = 96, TOP = 16;   // the profile picture, in its own units
const STEPS = 200;                 // of the slider
const kmText = (v) => v.toFixed(1) + ' km', mText = (v) => Math.round(v).toLocaleString('en-US') + ' m';

/* the profile as an area. `scale` is the height in metres that fills the picture, so that all cards share one scale. */
function profilePath(it, scale) {
  const p = it.profile, n = p.length - 1, y = (m) => (H - (H - TOP) * m / scale).toFixed(1);
  return { line: 'M' + p.map((m, i) => `${(W * i / n).toFixed(1)} ${y(m)}`).join('L'), y };
}
const area = (d) => `<path class="t-area" d="${d}L${W} ${H}L0 ${H}Z"/><path class="t-line" d="${d}"/>`;

Kapuluan.modes.trails = function (K, cfg) {
const { THREE, camera, surfaceY, lonX, latZ } = K;
const highest = Math.max(...cfg.items.flatMap((d) => d.profile));
let open = null, at = null;   // the open trail, and the km of the dot

/* ---- page: the profile takes the place of the photo ---- */
function pageHTML(it) {
  const { line, y } = profilePath(it, Math.max(...it.profile) * 1.04);
  const marks = it.stops.filter((s) => s.kind !== 'end').map((s) => `<line class="t-mark" x1="${(W * s.km / it.length).toFixed(1)}" x2="${(W * s.km / it.length).toFixed(1)}" y1="${y(s.m)}" y2="${H}"/>`).join('');
  return `<div class="t-head"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${area(line)}${marks}<line class="t-now" y1="0" y2="${H}"/></svg>
    <input type="range" min="0" max="${STEPS}" value="0" aria-label="Position on the trail">
    <div class="t-read"><b></b><span></span></div></div>`;
}
const stopsHTML = (it) => `<div class="block"><h3>Stops</h3><ol class="t-stops">${it.stops.map((s) => `<li><button type="button" data-km="${s.km}"><b>${esc(s.name)}</b><span>${kmText(s.km)}</span><span>${s.kind === 'river' ? '' : mText(s.m)}</span></button></li>`).join('')}</ol></div>`;
const ui = { ...K.ui,
  cardsHTML: (items, chip) => `<div class="grid">${items.map((d) => `<button class="card" data-id="${esc(d.id)}">
      <svg class="t-card" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${area(profilePath(d, highest * 1.04).line)}</svg>
      <div class="ct"><div class="nm">${esc(d.name)}</div><div class="hk">${esc(d.stat)}</div>${chip(d)}</div></button>`).join('')}</div>`,
  show(...page) { openTrail(null); K.ui.show(...page); },   // the list
  showItem(it, page) {
    K.ui.showItem(it, page);
    openTrail(it);
    const body = K.ui.body;
    body.querySelector('.big').outerHTML = pageHTML(it);
    body.querySelector('.meta').insertAdjacentHTML('afterend', stopsHTML(it));
    const slider = body.querySelector('.t-head input'), read = body.querySelector('.t-read');
    slider.addEventListener('input', () => { read.removeAttribute('role'); moveTo(slider.value / STEPS * it.length); });
    slider.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });   // the finger moves the slider, not the sheet on a phone
    body.querySelector('.t-stops').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      read.setAttribute('role', 'status');   // the slider speaks for itself, a button does not
      slider.value = b.dataset.km / it.length * STEPS; moveTo(+b.dataset.km);
    });
    moveTo(0);
  },
};

/* ---- the dot and the stops are page elements over the map, like the other labels ---- */
const layer = document.createElement('div');
const dot = document.createElement('div'); dot.className = 't-dot';
const point = new THREE.Vector3();
/* px on the screen for a place on the map, or null when it is behind the camera or off the screen */
function toScreen(x, z) {
  point.set(x, surfaceY(x, z) + 0.5, z).project(camera);
  const px = (point.x * 0.5 + 0.5) * innerWidth, py = (-point.y * 0.5 + 0.5) * innerHeight;
  return point.z < 1 && K.onScreen(px, py) ? { x: px, y: py } : null;
}
const place = (el, p) => { el.style.opacity = p ? 1 : 0; if (p) el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`; };

function openTrail(it) {
  layer.replaceChildren(dot); at = null; K.labelsEl.classList.toggle('t-open', !!it);
  open = it && { it, line: it.shape.parts[0].map((c) => [lonX(c[0]), latZ(c[1])]), stops: [] };
  if (!open) return;
  // distance along the line in km, so that the slider and the stops use the same numbers as the profile
  open.along = [0];
  for (let i = 1; i < open.line.length; i++) open.along.push(open.along[i - 1] + Math.hypot(open.line[i][0] - open.line[i - 1][0], open.line[i][1] - open.line[i - 1][1]) / K.unitsPerKm);
  for (const s of it.stops) {
    if (s.kind === 'end') continue;   // a loop ends where it starts
    const pin = document.createElement('div'), el = document.createElement('div');
    pin.className = 't-pin ' + s.kind; el.className = 'lbl t-lbl'; el.textContent = s.kind === 'start' ? `Start: ${s.name}` : s.name;
    layer.append(pin, el);
    open.stops.push({ x: lonX(s.lon), z: latZ(s.lat), pin, el, lw: el.offsetWidth, lh: el.offsetHeight, first: ['start', 'summit', 'river'].includes(s.kind) });
  }
}
function moveTo(km) {
  if (!open) return;
  const { it, line, along } = open, t = clamp(km / it.length, 0, 1), reach = t * along[along.length - 1];
  let i = 1; while (i < along.length - 1 && along[i] < reach) i++;
  const f = clamp((reach - along[i - 1]) / (along[i] - along[i - 1] || 1), 0, 1);
  at = [line[i - 1][0] + (line[i][0] - line[i - 1][0]) * f, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * f];
  const n = t * (it.profile.length - 1), a = Math.floor(n), m = it.profile[a] + ((it.profile[a + 1] ?? it.profile[a]) - it.profile[a]) * (n - a);
  const head = K.ui.body.querySelector('.t-head'); if (!head) return;
  const now = head.querySelector('.t-now'); now.setAttribute('x1', W * t); now.setAttribute('x2', W * t);
  head.querySelector('.t-read b').textContent = `${kmText(km)}, ${mText(m)} high`;
  const near = it.stops.find((s) => Math.abs(s.km - km) < 0.06);
  head.querySelector('.t-read span').textContent = near ? near.name : `of ${kmText(it.length)}${it.outAndBack ? ' one way' : ''}`;
  head.querySelector('input').setAttribute('aria-valuetext', `${kmText(km)}, ${mText(m)} high${near ? ', ' + near.name : ''}`);
}

/* the name of a stop is on the right of its pin, below it at the edge of the screen, or on the left when a more important name is on the right */
function nameAt(s) {
  const { x, y } = s.at, mid = y - s.lh / 2;
  if (!K.onScreen(x + 13 + s.lw, y)) { let left = x; while (left > 4 && !K.onScreen(left + s.lw + 4, y)) left -= 6; return { x: left, y: y + 10 }; }
  const taken = !s.first && open.stops.some((o) => o.first && o.at && Math.abs(o.at.y - y) < 16 && o.at.x > x - 20 && o.at.x < x + 9 + s.lw);
  return { x: taken ? x - 9 - s.lw : x + 9, y: mid };
}

const mode = Kapuluan.modes.points({ ...K, ui,
  get time() { return K.time; },
  selected(item) { if (!item) openTrail(null); K.selected(item); },
}, { ...cfg, points: { listHint: 'a line', solid: true, minLabels: 8, tip: (it) => `${esc(it.name)} &middot; ${esc(it.stat)}`, frameDist: (it) => (Math.max(it.sbox.w, it.sbox.h) / K.unitsPerKm * 1.35 + 3.6) * (innerWidth < 760 ? 1.7 : 1), ...cfg.points } });
K.labelsEl.append(layer); layer.append(dot);

return { ...mode,
  updateLabels() {
    place(dot, open && at && toScreen(...at));
    if (!open) { mode.updateLabels(); return; }
    for (const s of open.stops) { s.at = toScreen(s.x, s.z); place(s.pin, s.at); }
    const placed = layoutLabels(open.stops.slice().sort((a, b) => b.first - a.first), (s) => s.at && nameAt(s), (s) => (s.el.style.opacity = 0), (s) => (s.el.style.opacity = 1));
    mode.updateLabels(placed);   // the names of the other trails stay clear of the stops
  },
};
};
})();
