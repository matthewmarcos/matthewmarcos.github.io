/* The picker: one dialog for the base map and the overlay. It reads Kapuluan.bases and Kapuluan.overlays,
   so a new definition shows here with no change to this file. Each choice is a plain link to its address:
   the engine opens the address, Back goes to the map before, and a choice can open in a new tab. */
(function () {
'use strict';
const ui = Kapuluan.ui, { esc } = Kapuluan.kit;
const GROUPS = [['nature', 'Nature'], ['people', 'People and food'], ['built', 'Built places'], ['history', 'History']];
const SEARCH_FROM = 9;    // overlays: from this number on, the picker has a search box and the last ones that you used
const RECENT_KEY = 'kapuluan-recent';

const plain = (s) => String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
/* The English name comes first. "Lasa" is the title and "Food" is the tab. */
ui.overlayName = (o) => o.tab || o.title;
ui.overlayAlias = (o) => (o.tab && o.tab !== o.title ? o.title : '');

const readRecent = () => { try { return JSON.parse(localStorage.getItem(RECENT_KEY)) || []; } catch (e) { return []; } };
function remember(slug) {
  try { localStorage.setItem(RECENT_KEY, JSON.stringify([slug, ...readRecent().filter((s) => s !== slug)].slice(0, 3))); } catch (e) { /* storage is off */ }
}

ui.picker = function picker(dialog) {
  const { bases, overlays } = Kapuluan;
  const many = overlays.length >= SEARCH_FROM;
  dialog.innerHTML = `
    <div class="k-dialog-head">
      <h2 id="k-picker-title">Kapuluan</h2>
      <button type="button" class="k-close" aria-label="Close">${ui.icon('close')}</button>
    </div>
    <div class="k-dialog-body">
      <nav aria-labelledby="k-base-title"><h3 id="k-base-title">Base map</h3><ul class="k-bases"></ul></nav>
      ${many ? `<div class="k-find">${ui.icon('search')}<input type="search" aria-label="Search overlays" placeholder="Search ${overlays.length} overlays" autocomplete="off" spellcheck="false" enterkeyhint="search"></div>` : ''}
      <nav class="k-overlays" aria-label="Overlay"></nav>
      <div class="k-sr" role="status"></div>
    </div>`;
  const $ = (s) => dialog.querySelector(s);
  const find = $('.k-find input'), status = $('.k-sr');

  const row = (o, base, note) => {
    const here = Kapuluan.state.overlay === o.slug && Kapuluan.state.base === base;
    const small = [ui.overlayAlias(o), note].filter(Boolean).join('. ');
    return `<li><a class="k-row" href="${esc(Kapuluan.hashFor({ base, overlay: o.slug }))}"${here ? ' aria-current="true"' : ''}>
      <span class="k-tile">${ui.icon(o.icon)}</span>
      <span class="k-row-text"><b>${esc(ui.overlayName(o))}</b>${small ? `<small>${esc(small)}</small>` : ''}</span>
      ${o.timeline ? `<span class="k-row-mark">${ui.icon('clock')}<span class="k-sr">Has a timeline</span></span>` : ''}
      <span class="k-row-check">${here ? ui.icon('check') : ''}</span></a></li>`;
  };
  const section = (title, rows) => (rows.length ? `<section><h3>${esc(title)}</h3><ul>${rows.join('')}</ul></section>` : '');

  function draw() {
    const { base, overlay } = Kapuluan.state;
    $('.k-bases').innerHTML = bases.map((b) => {
      const list = Kapuluan.overlaysOn(b.slug), keep = list.find((o) => o.slug === overlay) || list[0];
      return keep ? `<li><a class="k-base" href="${esc(Kapuluan.hashFor({ base: b.slug, overlay: keep.slug }))}"${b.slug === base ? ' aria-current="true"' : ''}>
        ${ui.mapShape(b.slug)}<span><b>${esc(b.title)}</b><small>${esc(b.note || '')}</small></span></a></li>` : '';
    }).join('');
    drawOverlays();
  }
  function drawOverlays() {
    const { base } = Kapuluan.state, q = find ? plain(find.value.trim()) : '';
    const hit = overlays.filter((o) => plain([o.tab, o.title, o.subtitle].join(' ')).includes(q));
    const here = hit.filter((o) => o.bases.includes(base)), away = hit.filter((o) => !o.bases.includes(base));
    const known = GROUPS.map(([id]) => id);
    const recent = many && !q ? readRecent().map((s) => here.find((o) => o.slug === s)).filter(Boolean) : [];
    $('.k-overlays').innerHTML = section('Last used', recent.map((o) => row(o, base)))
      + GROUPS.map(([id, title]) => section(title, here.filter((o) => o.group === id).map((o) => row(o, base)))).join('')
      + section('More', here.filter((o) => !known.includes(o.group)).map((o) => row(o, base)))
      + section('On a different base map', away.map((o) => row(o, o.bases[0], `Opens on ${(bases.find((b) => b.slug === o.bases[0]) || {}).title}`)))
      || `<p class="k-none">No overlay has the name "${esc(find.value.trim())}". Try a word such as "food" or "mountains".</p>`;
    return hit.length;
  }

  let timer = 0;
  if (find) find.addEventListener('input', () => {
    const n = drawOverlays();
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = `${n} overlay${n === 1 ? '' : 's'}`; }, 400);
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.closest('.k-close')) { dialog.close(); return; }
    // a base map changes behind the picker, which stays open. An overlay is the last step, so it closes the picker.
    if (e.target.closest('.k-row') && !e.ctrlKey && !e.metaKey && !e.shiftKey) dialog.close();
  });
  document.addEventListener('kapuluan:change', ({ detail }) => {
    remember(detail.overlay);
    if (!dialog.open) return;
    const onBase = document.activeElement && document.activeElement.closest('.k-base');
    draw();
    if (onBase) dialog.querySelector('.k-base[aria-current]').focus();   // the links are new, so give the focus back
  });

  return { open() { if (find) find.value = ''; draw(); dialog.showModal(); $('.k-dialog-body').scrollTop = 0; } };
};
})();
