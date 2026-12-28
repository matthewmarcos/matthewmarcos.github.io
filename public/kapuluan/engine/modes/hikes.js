/* Mode "hikes": mode "points" with a ranked list, search and filters in the panel, and a page that tells all about one hike.
   Each item is short: { id, rank, name, aka, island, region, regionId, regionAlso, provinces, towns, lon, lat, elev, hook, days: [min, max], rating, status, wiki?, trail? }.
   The long text comes from cfg.folder when a person opens the hike: Kapuluan.hikeText[id]. tools/kapuluan/build_hikes.mjs makes both.
   Search and filters are in hikes-find.js. The address holds them, so a link or a reload shows the same list. */
(function () {
'use strict';
const { esc, plain } = Kapuluan.kit, F = Kapuluan.hikeFinder;
Kapuluan.hikeText = {};
Kapuluan.hike = (id, text) => { Kapuluan.hikeText[id] = text; };

const GUIDE = 'guide';                       // the page about the list itself. No hike has this id.
const RECENT_KEY = 'kapuluan-hike-searches', RECENT_MAX = 5;
const num = (v) => Number(v).toLocaleString('en-US');
const many = (n, one, more) => `${num(n)} ${n === 1 ? one : more}`;
const daysText = ([a, b]) => (a === b ? many(a, 'day', 'days') : `${a} to ${b} days`);
const dateText = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Intl.DateTimeFormat('en', { year: 'numeric', ...(m && { month: 'short' }), ...(d && { day: 'numeric' }) }).format(new Date(y, (m || 1) - 1, d || 1)); };
const STATUS_ICON = { open: 'check', limited: 'warning', unclear: 'help', closed: 'blocked' }, STATUS_WORD = Object.fromEntries(F.STATUS);
/* the values that are on, as short text: "1 to 3, 7" */
function rangeText(list) {
  const n = list.filter((v) => v !== 'none').map(Number), parts = [];
  n.forEach((v, i) => { if (i && n[i - 1] === v - 1) parts.at(-1)[1] = v; else parts.push([v, v]); });
  return [...parts.map(([a, b]) => (a === b ? a : `${a} to ${b}`)), ...(list.includes('none') ? ['no rating'] : [])].join(', ');
}
const daysValue = (list) => (list.length === 3 ? 'any' : list.join() === '1,2' ? '1 or 2 days' : list.join() === '2,3' ? '2 days or more' : list.map((v) => (v === '3' ? '3 days or more' : v === '1' ? '1 day' : '2 days')).join(', '));

const store = {
  get() { try { return (JSON.parse(localStorage.getItem(RECENT_KEY)) || []).filter((s) => typeof s === 'string').slice(0, RECENT_MAX); } catch (e) { return []; } },
  set(list) { try { localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, RECENT_MAX))); } catch (e) { /* storage is off */ } },
};
const icon = (name) => Kapuluan.ui.icon(name);   // the interface loads after the modes
const badge = (s) => `<span class="h-badge ${esc(s)}">${icon(STATUS_ICON[s])}${esc(STATUS_WORD[s])}</span>`;
/* nine marks, filled up to the rating */
const meter = (r) => `<span class="h-meter" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<i${i < r ? ' class="on"' : ''}></i>`).join('')}</span>`;
const link = (url, text) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`;
/* the number of a source, which opens that source */
const cite = (i, sources) => (sources[i] ? ` <a class="h-cite" href="${esc(sources[i].url)}" target="_blank" rel="noopener" aria-label="Source ${i + 1}: ${esc(sources[i].title)}">${i + 1}</a>` : '');
const paragraphs = (text) => String(text).split(/\n\s*\n/).map((t) => `<p>${esc(t.trim())}</p>`).join('');
const block = (title, html) => (html ? `<section class="block"><h2>${esc(title)}</h2>${html}</section>` : '');
const sourceList = (sources) => `<ol class="h-sources">${sources.map((s) => `<li>${link(s.url, s.title)}<small>${esc([s.publisher, s.date && dateText(s.date), s.read && `read ${dateText(s.read)}`].filter(Boolean).join(', '))}</small></li>`).join('')}</ol>`;

Kapuluan.modes.hikes = function (K, cfg) {
const { ui } = K, body = ui.body, finder = Kapuluan.hikeFinder(cfg.items), byId = new Map(cfg.items.map((h) => [h.id, h]));
const total = cfg.items.length;
let want = F.none(), hits = finder.find(want), visible = new Set(hits);
let page = null, open = null, scroll = 0, stay = false;   // page: 'list', 'hike', 'guide' or null. open: the hike. scroll: the place in the list
let list = null;                              // the parts of the list page that change

/* ---------------- one state for the list, the markers, the colour key and the address ---------------- */
let writeTimer = 0;
const writeNow = () => { clearTimeout(writeTimer); writeTimer = 0; K.setQuery(F.write(want)); };
function change(part, slowly) {
  want = { ...want, ...part }; hits = finder.find(want); visible = new Set(hits);
  if (page === 'list') drawResults();
  document.dispatchEvent(new CustomEvent('kapuluan:filter'));
  clearTimeout(writeTimer); writeTimer = setTimeout(writeNow, slowly ? 500 : 0);
}
const clearAll = () => change(F.none());

/* what a screen reader hears after the result stops changing */
const live = document.createElement('p'); live.className = 'k-sr'; live.setAttribute('role', 'status'); document.body.append(live);
let liveTimer = 0;
const say = (text) => { clearTimeout(liveTimer); liveTimer = setTimeout(() => { live.textContent = text; }, 400); };
const countText = () => (hits.length === total ? many(total, 'hike', 'hikes') : `${num(hits.length)} of ${many(total, 'hike', 'hikes')}`);

/* ---------------- the names of the filter values ---------------- */
const ISLANDS = [['luzon', 'Luzon'], ['visayas', 'Visayas'], ['mindanao', 'Mindanao']];
const regions = [...new Map(cfg.items.map((h) => [h.regionId, h.region]))].sort((a, b) => a[1].localeCompare(b[1]));
const provinces = [...new Set(cfg.items.flatMap((h) => h.provinces))].sort((a, b) => a.localeCompare(b));
const whereName = (v) => (v.startsWith('p:') ? v.slice(2) : (ISLANDS.find(([id]) => id === v) || regions.find(([id]) => id === v) || [v, v])[1]);
const FILTERS = {
  where: { title: 'Place', value: () => whereName(want.where) },
  rating: { title: 'Difficulty', value: () => 'Difficulty ' + rangeText(want.rating) },
  days: { title: 'Days', value: () => daysValue(want.days) },
  status: { title: 'Status', value: () => want.status.map((s) => STATUS_WORD[s]).join(', ') },
};
const emptyOf = (key) => ({ [key]: key === 'where' ? '' : [] });

/* ---------------- the list page ---------------- */
const place = (h) => (h.provinces.length ? h.provinces.join(', ') : h.region);
/* bold where the text of the search is. A longer or shorter plain text (rare letters) gets no mark. */
function mark(text, ws) {
  const p = plain(text); if (p.length !== text.length || !ws.length) return esc(text);
  const on = new Array(text.length).fill(false);
  for (const w of ws) for (let i = p.indexOf(w); i >= 0; i = p.indexOf(w, i + 1)) on.fill(true, i, i + w.length);
  let html = '';
  for (let i = 0; i < text.length;) { let j = i; while (j < text.length && on[j] === on[i]) j++; const part = esc(text.slice(i, j)); html += on[i] ? `<mark>${part}</mark>` : part; i = j; }
  return html;
}
const also = (h, ws) => (ws.length ? h.aka.find((a) => ws.some((w) => plain(a).includes(w) && !plain(h.name).includes(w))) : '');   // say why it is a hit
function rowHTML(h, ws) {
  const aka = also(h, ws);
  return `<li><a class="card h-row" data-id="${esc(h.id)}" href="${esc(Kapuluan.hashFor({ ...Kapuluan.state, query: F.write(want), item: h.id }))}">
    <span class="h-rank"><span class="k-sr">Number </span>${h.rank}</span>
    <span class="h-text"><b>${mark(h.name, ws)}</b>${aka ? `<small>also ${mark(aka, ws)}</small>` : ''}
      <small>${mark(place(h), ws)}${h.elev ? `, ${num(h.elev)} m` : ''}</small>
      <span class="h-facts">${badge(h.status)}<span>${h.days ? esc(daysText(h.days)) : 'Days not known'}</span><span>${h.rating == null ? 'No rating' : `Difficulty ${h.rating}<span class="h-of"> of 9</span>`}</span></span></span></a></li>`;
}
const CHIPS = Object.keys(FILTERS);
function drawList() {
  page = 'list'; open = null;
  ui.show(`<div class="h-list">
    <header class="h-head"><h1 class="rname">Top ${total} hikes</h1>
      <p>Ranked from 1 to ${total}. <a href="${esc(Kapuluan.hashFor({ ...Kapuluan.state, item: GUIDE, query: '' }))}" data-guide>How the ranking works, who runs climbs, and apps</a></p></header>
    <div class="h-tools" data-sticky>
      <div class="h-search" role="search">${icon('search')}
        <input type="search" aria-label="Search the hikes" placeholder="Name, province or region" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="search">
        <button type="button" class="h-clear" aria-label="Clear the search text" hidden>${icon('close')}</button>
        <div class="h-start" hidden></div></div>
      <div class="h-chips" role="group" aria-label="Filters">${CHIPS.map((k) => `<button type="button" class="h-chip" data-filter="${k}" aria-haspopup="dialog"><span></span>${icon('chevron-down')}</button>`).join('')}
        <button type="button" class="h-chip h-reset" hidden>Clear filters</button></div></div>
    <p class="h-count" aria-hidden="true"></p>
    <ol class="h-rows"></ol><div class="h-none" hidden></div></div>`);
  const $ = (s) => body.querySelector(s);
  list = { field: $('.h-search input'), clear: $('.h-clear'), start: $('.h-start'), chips: $('.h-chips'), reset: $('.h-reset'), count: $('.h-count'), rows: $('.h-rows'), none: $('.h-none') };
  list.field.value = want.q;
  drawResults();
  wireList();
}
let drawn = '';
function drawResults() {
  const ws = F.words(want.q);
  list.clear.hidden = !want.q;
  for (const b of list.chips.querySelectorAll('[data-filter]')) {
    const key = b.dataset.filter, on = want[key].length > 0, { title, value } = FILTERS[key];
    b.classList.toggle('on', on); b.firstElementChild.textContent = on ? value() : title;
    b.setAttribute('aria-label', on ? `${title}: ${value()}. Change` : `${title}: any. Change`);
  }
  list.reset.hidden = !F.active(want).length;
  list.count.textContent = hits.length ? countText() : '';
  list.rows.innerHTML = hits.map((h) => rowHTML(h, ws)).join('');
  list.none.hidden = hits.length > 0; list.rows.hidden = !hits.length;
  if (!hits.length) list.none.innerHTML = noneHTML();
  const now = hits.map((h) => h.id).join(); if (now !== drawn) { drawn = now; say(hits.length ? countText() : 'No hike fits'); }
}
/* nothing fits: say why, and give the way out */
function noneHTML() {
  const q = want.q.trim(), loose = finder.loosen(want), alone = q && !finder.find({ ...F.none(), q }).length, near = alone && finder.nearest(q);
  return `<svg viewBox="0 0 112 84" width="112" height="84" aria-hidden="true"><path class="hill" d="M4 74L38 26l16 22 12-14 42 40z"/><path class="way" d="M20 74c14-2 8-12 20-14s10-10 18-12"/><circle cx="82" cy="24" r="12"/><path class="ask" d="M78.500 21a3.500 3.500 0 1 1 5 3.200c-1.200.6-1.500 1.200-1.500 2.300M82 29.500h.01"/></svg>
    <h2>${alone ? `No hike has the name or place "${esc(q)}"` : 'No hike fits all of this'}</h2>
    ${alone ? `<p>Search for a mountain, a province or a region.</p>` : loose ? `<p>Remove "${esc(FILTERS[loose.key].value())}" to see ${many(loose.n, 'hike', 'hikes')}.</p>` : ''}
    <div>${near ? `<button type="button" class="k-action" data-try="${esc(near)}">Search for ${esc(near)}</button>` : ''}
    ${!alone && loose ? `<button type="button" class="k-action" data-loosen="${loose.key}">Remove this filter</button>` : ''}
    <button type="button" class="h-plain" data-all>Show all ${total}</button></div>`;
}
function remember() { const q = want.q.trim(); if (q.length > 1) store.set([q, ...store.get().filter((s) => plain(s) !== plain(q))]); }
const STARTS = [['1 day', { days: ['1'] }], ['Difficulty 1 to 3', { rating: F.BANDS[0].ratings }], ['Open', { status: ['open'] }]];
function drawStart() {
  const recent = store.get();
  list.start.innerHTML = (recent.length ? `<div class="h-start-head"><b>Last searches</b><button type="button" data-forget-all>Clear all</button></div><ul>${recent.map((s, i) => `<li><button type="button" data-again="${i}">${icon('clock')}<span>${esc(s)}</span></button><button type="button" data-forget="${i}" aria-label="Remove ${esc(s)}">${icon('close')}</button></li>`).join('')}</ul>` : '')
    + `<div class="h-start-head"><b>Start with</b></div><div class="h-starts">${STARTS.map(([name], i) => `<button type="button" class="h-chip" data-start="${i}">${esc(name)}</button>`).join('')}</div>`;
}
function wireList() {
  const { field, start } = list, showStart = () => { if (!field.value) { drawStart(); start.hidden = false; } };
  const set = (q) => { field.value = q; start.hidden = true; change({ q }); };
  field.addEventListener('input', () => { start.hidden = !!field.value; if (!field.value) showStart(); change({ q: field.value }, true); });
  field.addEventListener('focus', () => { document.dispatchEvent(new CustomEvent('kapuluan:panel', { detail: 'full' })); showStart(); });
  field.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (field.value) { set(''); showStart(); } else if (!start.hidden) start.hidden = true; else mode.deselect(); }
    else if (e.key === 'Enter' && field.value) { e.preventDefault(); remember(); const row = list.rows.querySelector('a'); if (row) row.focus(); else field.blur(); }
    else if (e.key === 'ArrowDown' && start.hidden) { const row = list.rows.querySelector('a'); if (row) { e.preventDefault(); row.focus(); } }
  });
  const box = field.closest('.h-search');
  box.addEventListener('focusout', (e) => { if (!box.contains(e.relatedTarget)) start.hidden = true; });
  start.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') e.preventDefault(); });   // the box keeps the focus
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b === list.clear) { set(''); field.focus(); showStart(); return; }
    const recent = store.get(), { again, forget, start: s } = b.dataset;
    if (again) { set(recent[again]); field.focus(); }
    else if (s) { change(STARTS[s][1]); start.hidden = true; }
    else { store.set(forget ? recent.filter((_, i) => i !== +forget) : []); drawStart(); field.focus(); }
  });
  list.chips.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b === list.reset) { change({ ...F.none(), q: want.q }); list.chips.scrollLeft = 0; list.chips.querySelector('button').focus(); } else filters.show(b.dataset.filter); });
  list.none.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.try) set(b.dataset.try); else if (b.dataset.loosen) change(emptyOf(b.dataset.loosen)); else { field.value = ''; clearAll(); }
    field.focus();
  });
  body.querySelector('[data-guide]').addEventListener('click', (e) => { if (plainClick(e)) { e.preventDefault(); showGuide(); } });
  const rows = list.rows, rowOf = (e) => e.target.closest('.h-row');
  rows.addEventListener('click', (e) => { const r = rowOf(e); if (r && plainClick(e)) { e.preventDefault(); if (want.q) remember(); select(r.dataset.id); } });
  rows.addEventListener('keydown', (e) => {
    const li = e.target.closest('li'), to = li && { ArrowDown: li.nextElementSibling, ArrowUp: li.previousElementSibling }[e.key];
    if (to) { e.preventDefault(); to.firstElementChild.focus(); } else if (e.key === 'ArrowUp' && li) { e.preventDefault(); field.focus(); }
  });
  /* a row and its marker light up together. The text of a hike starts to load before the press. */
  rows.addEventListener('pointerover', (e) => { const r = rowOf(e); if (r && e.pointerType === 'mouse') { base.hover(indexOf(r.dataset.id), true); load(r.dataset.id).catch(() => {}); } });
  rows.addEventListener('pointerleave', () => base.hover(null, true));
  rows.addEventListener('focusin', (e) => { const r = rowOf(e); if (r && r.matches(':focus-visible')) base.hover(indexOf(r.dataset.id), true); });
  rows.addEventListener('focusout', () => base.hover(null, true));
}
const plainClick = (e) => !(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey);   // else the browser opens the link in a new tab
const indexOf = (id) => cfg.items.indexOf(byId.get(id));

/* ---------------- the filters: one dialog with all of them. Each change applies at once behind it. ---------------- */
const filters = (() => {
  const d = document.createElement('dialog'); d.className = 'k-dialog h-dialog'; d.setAttribute('aria-labelledby', 'h-dialog-title');
  document.body.append(d);
  const option = (key, v, text, extra = '') => `<label class="h-option"><input type="checkbox" name="${key}" value="${esc(v)}"><span>${extra}${esc(text)}</span><small></small></label>`;
  const group = (label, list) => `<optgroup label="${esc(label)}">${list.map(([v, name]) => `<option value="${esc(v)}" data-name="${esc(name)}"></option>`).join('')}</optgroup>`;
  let ready = false;
  function build() {
    ready = true;
    d.innerHTML = `<div class="k-dialog-head"><h2 id="h-dialog-title">Filter the hikes</h2><button type="button" class="k-close" aria-label="Close">${icon('close')}</button></div>
    <div class="k-dialog-body">
      <fieldset data-key="where"><legend>Place</legend><select aria-label="Place"><option value="">All of the Philippines</option>${group('Island groups', ISLANDS)}${group('Regions', regions)}${group('Provinces', provinces.map((p) => ['p:' + p, p]))}</select></fieldset>
      <fieldset data-key="rating"><legend>Difficulty, on the 1 to 9 scale of Pinoy Mountaineer</legend>
        <div class="h-bands">${F.BANDS.slice(0, 3).map((b) => `<button type="button" class="h-chip" data-band="${b.id}" aria-pressed="false"><i style="background:${b.color}"></i>${esc(b.short)}</button>`).join('')}</div>
        <div class="h-bars">${F.RATINGS.slice(0, 9).map((r) => `<label><input type="checkbox" name="rating" value="${r}" aria-label="Difficulty ${r}"><i></i><b>${r}</b></label>`).join('')}</div>
        ${option('rating', 'none', 'No published rating')}</fieldset>
      <fieldset data-key="days"><legend>Days</legend>${F.DAYS.map(([v, t]) => option('days', v, t)).join('')}</fieldset>
      <fieldset data-key="status"><legend>Status, from the sources of each hike</legend>${F.STATUS.map(([v, t]) => option('status', v, t, icon(STATUS_ICON[v]))).join('')}</fieldset>
    </div>
    <div class="h-dialog-foot"><button type="button" class="h-plain" data-reset>Clear filters</button><button type="button" class="k-action" data-done></button><p role="status"></p></div>`;
    const most = Math.max(...Object.entries(finder.counts(F.none(), 'rating')).filter(([r]) => r !== 'none').map(([, n]) => n), 1);
    d.style.setProperty('--most', most);
    d.addEventListener('change', (e) => {
      const { name, value, checked } = e.target;
      if (e.target.matches('select')) change({ where: value }); else change({ [name]: checked ? [...want[name], value] : want[name].filter((v) => v !== value) });
      sync();
    });
    d.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (e.target === d || b && (b.matches('.k-close') || 'done' in b.dataset && hits.length)) d.close();
      else if (b && b.dataset.band) { toggleBand(b.dataset.band); sync(); }
      else if (b && 'done' in b.dataset) { change(emptyOf(finder.loosen(want)?.key || 'where')); sync(); }
      else if (b && 'reset' in b.dataset) { change({ ...F.none(), q: want.q }); sync(); }
    });
  }
  function sync() {
    const $$ = (s) => d.querySelectorAll(s), n = Object.fromEntries(CHIPS.map((k) => [k, finder.counts(want, k)]));
    for (const o of $$('option[data-name]')) o.textContent = `${o.dataset.name} (${n.where[o.value] || 0})`;
    d.querySelector('select').value = want.where;
    for (const i of $$('input')) {
      const c = n[i.name][i.value] || 0; i.checked = want[i.name].includes(i.value);
      const small = i.parentElement.querySelector('small'); if (small) small.textContent = num(c);
      else { i.parentElement.style.setProperty('--n', c); i.setAttribute('aria-label', `Difficulty ${i.value}, ${many(c, 'hike', 'hikes')}`); }
    }
    for (const b of $$('[data-band]')) b.setAttribute('aria-pressed', bandOn(b.dataset.band));
    const loose = !hits.length && finder.loosen(want);
    d.querySelector('[data-done]').textContent = hits.length ? `Show ${many(hits.length, 'hike', 'hikes')}` : loose ? `Remove ${FILTERS[loose.key].title.toLowerCase()} filter` : 'Clear place filter';
    d.querySelector('.h-dialog-foot p').textContent = hits.length ? '' : 'No hike fits all of this.';
    d.querySelector('[data-reset]').hidden = !F.active(want).length;
  }
  return {
    show(key) {
      if (!ready) build();
      sync(); d.showModal();
      const set = d.querySelector(`[data-key="${key}"]`); set.scrollIntoView({ block: 'nearest' }); set.querySelector('select, button, input').focus({ focusVisible: false });
    },
    sync() { if (d.open) sync(); },
  };
})();
const bandOn = (id) => { const { ratings } = F.BANDS.find((b) => b.id === id); return ratings.every((r) => want.rating.includes(r)); };
function toggleBand(id) {
  const { ratings } = F.BANDS.find((b) => b.id === id);
  change({ rating: bandOn(id) ? want.rating.filter((r) => !ratings.includes(r)) : [...new Set([...want.rating, ...ratings])] });
}

/* ---------------- the page of one hike ---------------- */
const load = (id) => (Kapuluan.hikeText[id] ? Promise.resolve(Kapuluan.hikeText[id]) : Kapuluan.loadScript(`${cfg.folder}hikes/${id}.js`).then(() => Kapuluan.hikeText[id]));
const headHTML = (h) => {
  const p = ui.photoOf(h);
  return `${p ? `${ui.photoHTML(h, 'big')}<div class="credit">Photo: ${Kapuluan.photoCredit(p)}</div>` : ''}
    <p class="h-no">Number ${h.rank} of ${total}</p><h1 class="dname">${esc(h.name)}</h1>
    ${h.aka.length ? `<p class="local">Also ${esc(h.aka.join(', '))}</p>` : ''}
    <p class="h-place">${esc([h.towns.join(', '), h.provinces.join(', '), h.region].filter(Boolean).join('. '))}</p>
    <p class="h-lead">${esc(h.hook)}</p>`;
};
const NOT_FOUND = '<span class="h-unknown">Not found</span>';
const fact = (name, value, note) => `<div><dt>${esc(name)}</dt><dd>${value || NOT_FOUND}${note ? `<small>${esc(note)}</small>` : ''}</dd></div>`;
function factsHTML(h, t) {
  const walk = t && [t.length_km && `${num(t.length_km)} km`, t.hours && (typeof t.hours === 'number' ? many(t.hours, 'hour', 'hours') : esc(t.hours))].filter(Boolean).join(', ');
  return `<dl class="h-info">
    ${fact('Difficulty', h.rating == null ? '<b>No published rating</b>' : `<b>${h.rating} of 9</b> ${meter(h.rating)}`, t && [t.difficulty?.class && `Trail class ${t.difficulty.class}`, t.difficulty?.text].filter(Boolean).join('. '))}
    ${fact('Days', h.days && `<b>${esc(daysText(h.days))}</b>`, t && t.days?.text)}
    ${fact('Height', h.elev && `<b>${num(h.elev)} m</b>`)}
    ${t ? fact('Walk', walk && `<b>${walk}</b>`) + fact('Climb', t.climb_m && `<b>${num(t.climb_m)} m up</b>`) + fact('Best months', t.bestMonths && `<b>${esc(t.bestMonths)}</b>`) : ''}</dl>`;
}
const cited = (rows, src, more = () => '') => (rows && rows.length ? `<ul class="h-cited">${rows.map((r) => `<li>${more(r)}${esc(r.text)}${cite(r.source, src)}</li>`).join('')}</ul>` : '');
function statusHTML(h, t) {
  const s = t.status || {};
  return `<div class="h-status ${esc(h.status)}">${icon(STATUS_ICON[h.status])}<div><h2>${{ open: 'Open to hikers', limited: 'Open with limits', unclear: 'Ask before you go', closed: 'Closed to hikers' }[h.status]}</h2>
    <p>${esc(s.text || 'The sources do not give a clear status.')}${cite(s.source, t.sources)}</p>${s.asOf ? `<small>As of ${esc(dateText(s.asOf))}. This can change. Ask the local office before you go.</small>` : '<small>Ask the local office before you go.</small>'}</div></div>`;
}
function restHTML(h, t) {
  const src = t.sources, who = (o) => (o.url ? link(o.url, o.name) : esc(o.name)) + (o.text ? ': ' : '');
  return `${block('Warnings', cited(t.warnings, src))}
    ${block('About', t.about && paragraphs(t.about))}
    ${block('Rules', cited(t.rules, src) || '<p>We found no published rules. Ask the local office.</p>')}
    ${block('Fees', cited(t.fees, src, (f) => (f.asOf ? `<span class="h-when">${esc(dateText(f.asOf))}</span> ` : '')) || '<p>We found no published fees.</p>')}
    ${block('Who runs this hike', (t.organizers && t.organizers.length ? `<ul class="h-cited">${t.organizers.map((o) => `<li>${who(o)}${esc(o.text)}${cite(o.source, src)}</li>`).join('')}</ul>` : '<p>We found no organizer with a page for this hike.</p>')
      + (t.contact && t.contact.office ? `<p>Office to ask: ${esc(t.contact.office)}${cite(t.contact.source, src)}</p>` : '')
      + `<p><a href="${esc(Kapuluan.hashFor({ ...Kapuluan.state, item: GUIDE, query: '' }))}" data-guide>All organizers and hiking apps</a></p>`)}
    ${block('Trails', t.trails && t.trails.length ? `<ul class="h-trails">${t.trails.map((r) => `<li><b>${esc(r.name)}</b>${[r.days, r.difficulty].filter(Boolean).length ? `<small>${esc([r.days, r.difficulty].filter(Boolean).join('. '))}</small>` : ''}${r.text ? `<p>${esc(r.text)}</p>` : ''}</li>`).join('')}</ul>` : '')}
    ${h.trail ? `<p><a class="h-go" href="${esc(h.trail.to)}">${icon('trail')}See the trail on the ${esc(h.trail.base)} map</a></p>` : ''}
    ${block('How to get there', t.getThere && paragraphs(t.getThere))}
    ${block('Why it has this rank', t.why && paragraphs(t.why))}
    ${block('Not found', t.unknown && t.unknown.length ? `<p>We looked for these and did not find them.</p><ul class="h-cited">${t.unknown.map((u) => `<li>${esc(u)}</li>`).join('')}</ul>` : '')}
    ${block('Sources', sourceList(src))}`;
}
/* the hikes before and after this one, in the list as it is now */
function stepsHTML(h) {
  const l = visible.has(h) ? hits : finder.find(F.none()), i = l.indexOf(h);
  const step = (o, name, ic) => (o ? `<button type="button" class="card h-step" data-id="${esc(o.id)}">${icon(ic)}<span><small>${name}</small><b>${o.rank}. ${esc(o.name)}</b></span></button>` : '<span></span>');
  return `<nav class="h-steps" aria-label="Other hikes">${step(l[i - 1], 'Before', 'back')}${step(l[i + 1], 'Next', 'forward')}</nav>`;
}
const BONES = '<div class="h-bones" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>';
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/* A page that shows what is known at once, and fills the rest when its file is there. Placeholder lines show only after 200 ms, and then for 400 ms or more. */
async function fill(slot, get, draw, isOpen) {
  slot.setAttribute('aria-busy', 'true');
  let shown = 0, text;
  const timer = setTimeout(() => { shown = performance.now(); slot.innerHTML = BONES; }, 200);
  try { text = await get(); } catch (e) { /* told below */ }
  clearTimeout(timer);
  if (shown) await wait(Math.max(0, 400 - (performance.now() - shown)));
  if (!isOpen() || !slot.isConnected) return;
  slot.setAttribute('aria-busy', 'false');
  if (text) { slot.innerHTML = draw(text); if (shown) slot.classList.add('h-in'); return; }
  slot.innerHTML = `<div class="h-failed"><h2>${navigator.onLine === false ? 'You are offline' : 'The rest of this page did not load'}</h2><p>${navigator.onLine === false ? 'The rest of this page loads when the connection is back.' : 'Check your connection.'}</p><button type="button" class="k-action">Try again</button></div>`;
  const again = () => { removeEventListener('online', again); if (slot.isConnected && slot.querySelector('.h-failed')) { const had = slot.contains(document.activeElement); slot.innerHTML = ''; fill(slot, get, draw, isOpen); if (had) body.querySelector('h1').focus({ preventScroll: true }); } };
  slot.querySelector('button').onclick = again; addEventListener('online', again);
  say('The rest of this page did not load');
}
function drawHike(h) {
  leaveList(); page = 'hike'; open = h;
  ui.show(`<article class="h-page">${headHTML(h)}<div class="h-first">${h.status === 'open' ? '' : badge(h.status)}${factsHTML(h)}</div><div class="h-rest"></div>${stepsHTML(h)}</article>`, { canGoBack: true, onCard: select });
  if (ui.photoOf(h)) ui.fillPhoto(body.querySelector('.big'), h);
  const first = body.querySelector('.h-first');
  fill(body.querySelector('.h-rest'), () => load(h.id), (t) => { first.innerHTML = statusHTML(h, t) + factsHTML(h, t); return restHTML(h, t); }, () => open === h);
}
body.addEventListener('click', (e) => { const a = e.target.closest('.h-page [data-guide]'); if (a && plainClick(e)) { e.preventDefault(); showGuide(); } });
/* Escape goes one step back: from a hike to the list, from the list to the map */
body.addEventListener('keydown', (e) => { if (e.key === 'Escape' && (page === 'hike' || page === 'guide') && body.contains(e.target)) { e.stopPropagation(); document.querySelector('#sb-back').click(); } });
/* before another page opens: keep the place in the list, and write the search to the address now, so that Back finds it */
function leaveList() { if (page === 'list') scroll = body.scrollTop; if (writeTimer) writeNow(); }

/* ---------------- the page about the list ---------------- */
function showGuide() {
  leaveList();
  if (open) { stay = true; base.deselect(); stay = false; }   // the marker of the last hike is not open any more
  page = 'guide'; open = null;
  ui.open();
  ui.show('<article class="h-page h-guide"><h1 class="rname">About this list</h1><div class="h-rest"></div></article>', { canGoBack: true });
  K.selected({ id: GUIDE, name: 'About this list' });
  fill(body.querySelector('.h-rest'), () => (Kapuluan.hikeGuide ? Promise.resolve(Kapuluan.hikeGuide) : Kapuluan.loadScript(cfg.folder + 'guide.js').then(() => Kapuluan.hikeGuide)), guideHTML, () => page === 'guide');
}
function guideHTML(g) {
  const src = g.sources;
  const cards = (rows) => `<ul class="h-cards">${rows.map((r) => `<li><h3>${r.url ? link(r.url, r.name) : esc(r.name)}</h3>${(r.lines || []).map((l) => `<p>${l.label ? `<b>${esc(l.label)}:</b> ` : ''}${esc(l.text)}${(l.sources || []).map((s) => cite(s, src)).join('')}</p>`).join('')}
    ${r.hikes && r.hikes.length ? `<p class="h-links">${r.hikes.filter((id) => byId.has(id)).map((id) => `<a href="${esc(Kapuluan.hashFor({ ...Kapuluan.state, item: id, query: '' }))}" data-hike="${esc(id)}">${esc(byId.get(id).name)}</a>`).join(' ')}</p>` : ''}</li>`).join('')}</ul>`;
  return g.sections.map((s) => block(s.title, (s.text ? paragraphs(s.text) : '') + cited(s.list, src) + (s.cards ? cards(s.cards) : ''))).join('') + block('Sources', sourceList(src));
}
body.addEventListener('click', (e) => { const a = e.target.closest('[data-hike]'); if (a && plainClick(e)) { e.preventDefault(); select(a.dataset.hike); } });

/* ---------------- mode "points" draws the markers. Its pages are the ones above. ---------------- */
const base = Kapuluan.modes.points({ ...K,
  get time() { return K.time; },
  ui: { ...ui, open() { if (!stay) ui.open(); }, close() { if (!stay) { leaveList(); page = null; open = null; ui.close(); } }, show: drawList, showItem: drawHike },
  selected(item) { if (!stay) K.selected(item); },
}, { ...cfg, points: {
  shows: (it) => visible.has(byId.get(it.id)) || (open && open.id === it.id),
  quiet: (it) => it.status === 'closed',
  label: (it) => `${it.rank}. ${it.name}${it.status === 'closed' ? ' (closed)' : ''}`,
  tip: (it) => `${it.rank}. ${esc(it.name)} &middot; ${it.rating == null ? 'no rating' : `difficulty ${it.rating} of 9`}${it.status === 'closed' ? ' &middot; closed' : ''}`,
  minLabels: 14, frameDist: () => 110, ...cfg.points,
} });
function select(id) { if (id === GUIDE) showGuide(); else base.select(id); }
function showList() {
  const from = page;
  if (from === 'guide') K.selected(null);
  base.showList();
  if (from !== 'list') body.scrollTop = scroll;
}

const mode = { ...base,
  select, showList, back: showList,
  openItem: () => (page === 'guide' ? GUIDE : base.openItem()),
  deselect() { leaveList(); base.deselect(); },
  /* a marker under the pointer tints its row */
  hover(i) {
    base.hover(i);
    if (page !== 'list') return;
    const id = i != null && i >= 0 ? cfg.items[i].id : null, was = list.rows.querySelector('.over');
    if (was && was.dataset.id !== id) was.classList.remove('over');
    const now = id && [...list.rows.querySelectorAll('.h-row')].find((r) => r.dataset.id === id); if (now) now.classList.add('over');
  },
  /* the colour key on the map is the difficulty filter of the list */
  legend: () => ({ kind: 'category', items: F.BANDS.map((b) => ({ id: b.id, label: b.label, short: b.short, color: b.color, on: !want.rating.length || bandOn(b.id) })) }),
  setFilter(id) { toggleBand(id); if (page === 'hike' && !visible.has(open)) showList(); },
  /* the address */
  query: () => F.write(want),
  setQuery(text) { want = F.read(text); hits = finder.find(want); visible = new Set(hits); writeNow(); if (page === 'list') { list.field.value = want.q; drawResults(); } filters.sync(); document.dispatchEvent(new CustomEvent('kapuluan:filter')); },
  openSearch() { if (page !== 'list') showList(); document.dispatchEvent(new CustomEvent('kapuluan:panel', { detail: 'full' })); list.field.focus(); },
};
return mode;
};
})();
