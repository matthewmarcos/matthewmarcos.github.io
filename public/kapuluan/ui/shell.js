/* Kapuluan shell: everything on the page that is not the map. Loading messages, the switcher and its picker, search, filters
   and number scale, map controls, the panel, the timeline, help and the credit line.
   It uses only what engine.js lists at its top. Other parts of the interface: icons.js, picker.js, sheet.js, sky.js, timeline.js. */
(function () {
'use strict';
const { esc, plain } = Kapuluan.kit, ui = Kapuluan.ui;
const $ = (s) => document.querySelector(s);
const on = (name, fn) => document.addEventListener('kapuluan:' + name, (e) => fn(e.detail));
const root = document.documentElement;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage is off */ } },
};
document.querySelectorAll('[data-icon]').forEach((el) => el.insertAdjacentHTML('afterbegin', ui.icon(el.dataset.icon)));
const overlayOf = (slug) => Kapuluan.overlays.find((o) => o.slug === slug);
const baseOf = (slug) => Kapuluan.bases.find((b) => b.slug === slug);

/* ---- first load ---- */
const boot = $('#boot'), bootText = $('#boot-text');
let ready = false;
function bootFailed(text) { bootText.textContent = text; $('#boot-again').hidden = false; }
$('#boot-again').onclick = () => location.reload();
on('ready', () => { ready = true; boot.classList.add('done'); boot.inert = true; });
setTimeout(() => { if (!ready && $('#boot-again').hidden) bootText.textContent = 'The map still loads. The first time takes longer.'; }, 9000);
setTimeout(() => { if (!ready) bootFailed('The map still loads. Check your connection.'); }, 30000);

/* ---- later loads: a quiet message under the switcher, only if the load takes some time ---- */
const note = $('#k-note'), noteText = $('#k-note-text'), again = $('#k-note-again');
let wanted = null, noteTimer = 0;
const hideNote = () => { clearTimeout(noteTimer); note.classList.remove('on'); noteText.textContent = ''; again.hidden = true; };
on('loading', (d) => {
  wanted = d; hideNote();
  if (ready) noteTimer = setTimeout(() => { noteText.textContent = `Loading ${baseOf(d.base).title}, ${ui.overlayName(overlayOf(d.overlay))}`; note.classList.add('on'); }, 200);
});
on('error', (d) => {
  hideNote();
  if (!ready) { bootFailed(/^Three/.test(d.message) ? d.message : 'The map did not load. Check your connection.'); return; }
  noteText.textContent = 'The map did not load. Check your connection.'; again.hidden = false; note.classList.add('on');
});
again.onclick = () => { hideNote(); Kapuluan.open(wanted).catch(() => {}); };

/* ---- switcher ---- */
const switcher = $('#k-switch'), pickerEl = $('#k-picker'), picker = ui.picker(pickerEl);
switcher.onclick = () => { Kapuluan.warm(); picker.open(); switcher.setAttribute('aria-expanded', 'true'); };
pickerEl.addEventListener('close', () => { switcher.setAttribute('aria-expanded', 'false'); switcher.focus({ preventScroll: true }); });
on('change', ({ base, overlay, item }) => {
  const o = overlayOf(overlay), b = baseOf(base), alias = ui.overlayAlias(o);
  hideNote();
  $('#k-switch-icon').innerHTML = ui.icon(o.icon);
  $('#k-switch b').textContent = ui.overlayName(o);
  $('#k-switch small').innerHTML = (alias ? `<span class="k-alias">${esc(alias)}, </span>` : '') + esc(b.title);
  document.title = `${o.title}: ${o.subtitle}`;
  $('#credit span').innerHTML = Kapuluan.creditLine(base);   // the sources of this base map
  skyControl.show(b);
  endSearch(); search.placeholder = o.searchHint || 'Search this map';
  document.body.classList.toggle('k-listsearch', !!Kapuluan.mode.openSearch);
  $('#k-search-open span').textContent = Kapuluan.mode.openSearch ? 'Search the list' : 'Search';
  drawLegend(); mountTimeline(o); titlePanel(null);
  if (o.listFirst && !sheet.phone && !item) Kapuluan.mode.showList();   // a ranked list is the start, if there is space for it
});

/* ---- search: a text box with a list of results. The open overlay supplies the matches. ---- */
const searchBox = $('#k-search'), search = $('#search'), results = $('#k-results'), found = $('#k-found');
let hits = [], active = 0, foundTimer = 0;
function hideResults() { clearTimeout(foundTimer); results.hidden = true; results.innerHTML = ''; hits = []; search.setAttribute('aria-expanded', 'false'); search.removeAttribute('aria-activedescendant'); }
function endSearch() { search.value = ''; hideResults(); searchBox.classList.remove('filled'); document.body.classList.remove('k-searching'); }
function mark(name, q) {
  const p = plain(name), i = p.length === name.length ? p.indexOf(q) : -1;   // "n" also finds "\u00f1"
  return i < 0 ? esc(name) : `${esc(name.slice(0, i))}<mark>${esc(name.slice(i, i + q.length))}</mark>${esc(name.slice(i + q.length))}`;
}
function point(i) {
  active = i;
  [...results.children].forEach((li, k) => { li.setAttribute('aria-selected', k === i); if (k === i) li.scrollIntoView({ block: 'nearest' }); });
  if (hits.length) search.setAttribute('aria-activedescendant', 'k-hit-' + i);
}
function runSearch() {
  const q = plain(search.value.trim());
  searchBox.classList.toggle('filled', !!search.value);
  if (!q || !Kapuluan.mode) { hideResults(); return; }
  hits = Kapuluan.mode.search(q);
  results.hidden = false; search.setAttribute('aria-expanded', 'true'); search.removeAttribute('aria-activedescendant');
  const o = overlayOf(Kapuluan.state.overlay);
  results.innerHTML = hits.length
    ? hits.map((h, i) => `<li id="k-hit-${i}" role="option" data-i="${i}">${mark(h.name, q)}<small>${h.sub}</small></li>`).join('')
    : `<li class="k-none" role="option" aria-disabled="true">No match for "${esc(search.value.trim())}" in ${esc(ui.overlayName(o))}.<small>${esc(o.searchHint || '')}</small></li>`;
  point(0);
  clearTimeout(foundTimer);
  foundTimer = setTimeout(() => { found.textContent = hits.length === 1 ? '1 result' : `${hits.length} results`; }, 400);
}
function choose(i) {
  const h = hits[i]; if (!h) return;
  opener = document.body.classList.contains('k-searching') ? $('#k-search-open') : search;
  endSearch(); h.choose(); syncLegend(); focusPanel();
}
search.addEventListener('input', runSearch);
search.addEventListener('focus', () => { if (search.value && results.hidden) runSearch(); });
search.addEventListener('keydown', (e) => {
  e.stopPropagation();
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (hits.length) point((active + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length); }
  else if (e.key === 'Enter') choose(active);
  else if (e.key === 'Escape') { e.preventDefault(); if (search.value) { search.value = ''; runSearch(); } else leaveSearch(); }
});
results.addEventListener('pointerdown', (e) => e.preventDefault());   // the text box keeps the focus until the choice is made
results.addEventListener('click', (e) => { const li = e.target.closest('[data-i]'); if (li) choose(+li.dataset.i); });
$('#k-search-clear').onclick = () => { search.value = ''; runSearch(); search.focus(); };
document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#k-search')) hideResults(); });
/* on a phone the box takes the place of the switcher while you search */
$('#k-search-open').onclick = () => {
  if (Kapuluan.mode.openSearch) { opener = $('#k-search-open'); panel.inert = false; Kapuluan.mode.openSearch(); return; }   // this list has its own search box
  document.body.classList.add('k-searching'); search.focus();
};
function leaveSearch() {
  const phone = document.body.classList.contains('k-searching');
  endSearch();
  if (phone) $('#k-search-open').focus(); else search.blur();
}
$('#k-search-cancel').onclick = leaveSearch;

/* ---- filters, which are also the colour key, or a number scale ---- */
const legend = $('#k-legend');
const shortName = (s) => (s.length > 24 ? s.slice(0, 23).trimEnd() + '\u2026' : s);
function drawLegend() {
  const l = Kapuluan.mode.legend();
  legend.innerHTML = `<button type="button" class="k-chip k-listbtn">${ui.icon('list')}List</button>`
    + (l && l.kind === 'category' ? `<div class="k-chips" role="group" aria-label="Filter">${l.items.map((c) => `<button type="button" class="k-chip" data-id="${esc(c.id)}" aria-pressed="false" title="${esc(c.label)}"><i style="background:${esc(c.color)}">${ui.icon('check')}</i>${esc(shortName(c.short || c.label))}</button>`).join('')}</div>` : '')
    + (l && l.kind === 'number' ? `<div class="k-scale" role="img" aria-label="${esc(`${l.title}: from ${l.stops[0].value} to ${l.stops.at(-1).value} ${l.unit || ''}`)}">
        <b>${esc(l.title)}</b><span>${l.stops.map((s) => `<i style="--c:${esc(s.color)}">${esc(typeof s.value === 'number' ? s.value.toLocaleString('en') : s.value)}</i>`).join('')}</span></div>` : '');
  legend.scrollLeft = 0;
  syncLegend();
}
/* "on" means that the category shows. With no filter all of them show, so no button is pressed. */
function syncLegend() {
  const l = Kapuluan.mode.legend();
  if (!l || l.kind !== 'category') return;
  const filtered = l.items.some((c) => !c.on);
  for (const c of l.items) {
    const b = [...legend.querySelectorAll('[data-id]')].find((x) => x.dataset.id === c.id);
    if (b) b.setAttribute('aria-pressed', String(filtered && !!c.on));
  }
}
legend.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.id) { Kapuluan.mode.setFilter(b.dataset.id); syncLegend(); } else openList(b);
});
on('filter', syncLegend);   // the list has filters too

/* ---- layers: the full screen view and the large photos. The browser's Back button closes the top layer and stays on the page.
   const done = ui.layer(close)   call done() when the layer closes in a different way, so that its step in the history goes too ---- */
const layers = [];
const depthNow = () => (history.state && history.state.kLayer) || 0;
ui.layer = function layer(close) {
  const l = { depth: depthNow() + 1, close };
  layers.push(l);
  history.pushState({ kLayer: l.depth }, '');
  return () => {
    const i = layers.indexOf(l);
    if (i < 0) return;
    layers.splice(i, 1);
    if (depthNow() === l.depth) history.back();
  };
};
addEventListener('popstate', () => { while (layers.length && layers.at(-1).depth > depthNow()) layers.pop().close(); });

/* ---- panel: a side panel on a wide screen, a sheet on a phone ---- */
const panel = $('#sidebar'), panelHead = $('#sb-bar'), panelBody = $('#sb-body'), panelTitle = $('#k-panel-title'), grip = $('#k-grip');
const dock = $('#k-dock');
const sheet = ui.sheet({
  el: panel, header: panelHead, body: panelBody,
  floor: () => dock.offsetHeight,
  ceiling: () => $('#k-bar').getBoundingClientRect().bottom + 64,   // a strip of map stays in view
  onSettle(at) { grip.setAttribute('aria-label', `Panel height: ${at}. Press to change`); panel.classList.toggle('k-high', at === 'full'); },
});
let isOpen = false, opener = null, lastCard = null, wentBack = false;
const inPanel = (el) => el && panel.contains(el);
function titlePanel(text) {
  const o = overlayOf(Kapuluan.state.overlay);
  panelTitle.textContent = text || `List: ${ui.overlayName(o)}`;
}
function focusPanel() {
  const h = panelBody.querySelector('h1');
  if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
/* full screen: the panel takes the whole window, and its page uses the space (shell.css). A phone does not have it, because the sheet already goes to full height. */
const wideButton = $('#k-wide'), roomy = matchMedia('(min-width: 760px)');
let isWide = false, wideDone = null;
function labelWide() {
  const text = isWide ? 'Exit full screen' : 'Full screen';
  wideButton.innerHTML = ui.icon(isWide ? 'shrink' : 'expand') + text; wideButton.setAttribute('aria-label', text);
}
function setWide(on) {
  if (on === isWide) return;
  isWide = on;
  panel.classList.toggle('k-wide', on); panelBody.scrollTop = 0; labelWide();
  document.querySelectorAll('#view, #k-top, #k-controls, #k-dock, #credit').forEach((el) => { el.inert = on; });   // they are below the panel now
  if (on) wideDone = ui.layer(() => setWide(false)); else wideDone();
}
labelWide();
wideButton.onclick = () => setWide(!isWide);
roomy.addEventListener('change', () => setWide(false));
/* one Escape leaves full screen, the next one closes the panel. The other keys must not move the map that you cannot see. */
document.addEventListener('keydown', (e) => {
  if (!isWide || document.querySelector('dialog[open]')) return;
  e.stopPropagation();
  if (e.key === 'Escape') setWide(false);
});
function openList(from) { opener = from; Kapuluan.mode.showList(); focusPanel(); }
/* The engine opens and closes the panel with the class "open". */
new MutationObserver(() => {
  const now = panel.classList.contains('open');
  if (now === isOpen) return;
  isOpen = now;
  const focus = document.activeElement;
  if (now) {
    if (sheet.phone) skyControl.close();   // the sheet needs the space
    if (!opener && focus !== document.body && !inPanel(focus)) opener = focus;
    if (sheet.at === 'low') sheet.go('half');
  } else {
    setWide(false); sheet.go('low'); titlePanel(null);
    if (inPanel(focus) || focus === document.body) (opener && opener.isConnected ? opener : $('#view')).focus({ preventScroll: true });
    opener = null;
  }
  syncPanel();
}).observe(panel, { attributes: true, attributeFilter: ['class'] });
/* a closed side panel is off the screen, so the Tab key must not go into it. The sheet keeps its header. */
function syncPanel() { panel.inert = !isOpen && !sheet.phone; }
/* a new page in the panel: name it, and put the focus on it if the old page had the focus */
new MutationObserver(() => {
  const h = panelBody.querySelector('h1');
  if (isOpen && h) titlePanel(h.textContent);
  titleWatch.disconnect(); if (h) titleWatch.observe(h);
  const lost = document.activeElement === document.body || inPanel(document.activeElement);
  const card = wentBack && lastCard && [...panelBody.querySelectorAll('.card')].find((c) => c.dataset.id === lastCard);
  if (card) {
    const c = card.getBoundingClientRect(), b = panelBody.getBoundingClientRect();
    const fixed = panelBody.querySelector('[data-sticky]'), top = b.top + (fixed ? fixed.offsetHeight : 0);
    if (c.top < top || c.bottom > b.bottom) card.scrollIntoView({ block: 'center' });   // the list can be back at its old place already
    card.focus({ preventScroll: true });
  } else if (isOpen && lost && !panelBody.querySelector('input:focus')) focusPanel();
  wentBack = false;
}).observe(panelBody, { childList: true });
/* the header shows the name only when the heading of the page is out of view */
const titleWatch = new IntersectionObserver((list) => panel.classList.toggle('k-titled', !list.at(-1).isIntersecting), { root: panelBody });
panelBody.addEventListener('click', (e) => { const c = e.target.closest('.card'); if (c) lastCard = c.dataset.id; }, true);
$('#sb-back').addEventListener('click', () => { wentBack = true; });
on('back', () => { wentBack = true; });   // the Back button of the browser
panelHead.addEventListener('click', (e) => {
  if (!sheet.phone || e.target.closest('#sb-back, #sb-close')) return;
  if (!isOpen) openList(grip); else if (e.target.closest('#k-grip')) sheet.cycle(); else if (sheet.at === 'low') sheet.go('half');
});
grip.addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
  e.preventDefault(); e.stopPropagation();
  if (!isOpen && e.key === 'ArrowUp') openList(grip); else sheet.step(e.key === 'ArrowUp' ? 1 : -1);
});
on('panel', (at) => { if (sheet.phone) sheet.go(at); });   // a page can ask for more space
panelBody.addEventListener('keydown', (e) => { if (e.key !== 'Escape') e.stopPropagation(); });   // arrows and Space scroll the page, not the map
on('select', (d) => { const o = overlayOf(Kapuluan.state.overlay); if (o) document.title = d ? `${d.name}: ${o.title}` : `${o.title}: ${o.subtitle}`; });
on('select', (d) => { if (d && document.activeElement === $('#view')) found.textContent = `${d.name}. Details are open.`; });

/* ---- timeline ---- */
let timeline = null;
function mountTimeline(o) {
  if (timeline) { timeline.destroy(); timeline = null; }
  document.body.classList.toggle('k-timed', !!o.timeline);
  if (o.timeline) timeline = ui.timeline(dock, {
    timeline: o.timeline, autoplay: true,
    onTime: (iso) => Kapuluan.mode.setTime(iso),
    onEvent(e) {
      opener = $('.k-tl-event'); Kapuluan.mode.select(e.id); focusPanel();
    },
  });
  layout();
}

/* ---- map controls ---- */
const skyControl = ui.sky($('#k-sky'));
const zoomIn = $('#k-in'), zoomOut = $('#k-out'), north = $('#k-north'), needle = north.querySelector('svg');
zoomIn.onclick = () => Kapuluan.view.zoomBy(1.7);
zoomOut.onclick = () => Kapuluan.view.zoomBy(1 / 1.7);
north.onclick = () => { Kapuluan.view.resetNorth(); $('#view').focus({ preventScroll: true }); };
$('#k-whole').onclick = () => Kapuluan.view.resetView();
let shownTurn = null, shownEnds = '';
function drawControls() {
  requestAnimationFrame(drawControls);
  const v = Kapuluan.view, turn = Math.round(v.heading * 57.3), ends = `${v.atMin}${v.atMax}`;
  if (turn !== shownTurn) { shownTurn = turn; needle.style.transform = `rotate(${-turn}deg)`; north.classList.toggle('on', turn % 360 !== 0); north.inert = turn % 360 === 0; }
  if (ends !== shownEnds) { shownEnds = ends; zoomIn.setAttribute('aria-disabled', v.atMin); zoomOut.setAttribute('aria-disabled', v.atMax); }
}
on('ready', drawControls);

/* ---- help: a short hint on the first visit, all controls in a dialog ---- */
const hint = $('#k-hint'), HINT_KEY = 'kapuluan-hint';
const dropHint = () => { if (!hint.hidden) { hint.hidden = true; store.set(HINT_KEY, '1'); } };
on('ready', () => { hint.hidden = store.get(HINT_KEY) === '1'; });
$('#k-hint-x').onclick = dropHint;
$('#view').addEventListener('pointerdown', () => document.addEventListener('kapuluan:camera', dropHint, { once: true }), { once: true });
const help = $('#k-help');
$('#k-help-open').onclick = () => help.showModal();
addEventListener('keydown', (e) => { if (e.key === '?' && !document.querySelector('dialog[open]')) { e.preventDefault(); help.showModal(); } });

help.addEventListener('click', (e) => { if (e.target === help || e.target.closest('.k-close')) help.close(); });

/* ---- what the interface covers: the camera puts a place in the middle of the part that stays free ---- */
function layout() {
  root.style.setProperty('--k-dock', dock.offsetHeight + 'px');
  sheet.refresh(); syncPanel();
  if (!Kapuluan.setPadding) return;   // the screen can turn before the engine is ready
  const top = $('#k-top').getBoundingClientRect().bottom;
  Kapuluan.setPadding(sheet.phone
    ? { top, right: innerWidth - $('#k-controls').getBoundingClientRect().right + $('#k-in').offsetWidth + 6, bottom: sheet.half + dock.offsetHeight + $('#credit').offsetHeight + 6 } // the buttons and the credit are above the sheet
    : { right: panel.offsetWidth, bottom: dock.offsetHeight ? dock.offsetHeight + 48 : 0 });
}
addEventListener('resize', layout);
})();
