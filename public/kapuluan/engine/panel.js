/* Kapuluan panel: the side panel and the parts of its pages that every mode uses: photos with credits, cards, sections and sources.
   A mode supplies its items and its own chips. It does not write page layout. */
(function () {
'use strict';
const { esc } = Kapuluan.kit;
const $ = (s) => document.querySelector(s);

const PLACEHOLDER_NOTE = 'Placeholder entry. Verified content comes in the next phase.';
const extLink = (url, text) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`;
Kapuluan.photoCredit = (p) => `${extLink(p.page, p.by)}, ${p.licenseUrl ? extLink(p.licenseUrl, p.license) : esc(p.license)}, via ${/\/\/commons\./.test(p.page) ? 'Wikimedia Commons' : 'Wikipedia'}`;

const hue = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 997; return h; };
function phStyle(name) {
  const h = hue(name), a = 18 + (h % 24), b = a + 14 + (h % 9);
  return `background:linear-gradient(135deg,hsl(${a} 62% 52%),hsl(${b} 66% 38%))`;
}
/* Put a photo in its frame and fade it in over the coloured stand-in. `srcs` goes from the smallest file to the largest:
   the small one shows until the large one is here. `soon` is false for a photo that is still outside the view. */
function fillPhoto(el, srcs, alt, soon = true) {
  let shown = -1;
  [...new Set(srcs)].forEach((src, i) => {
    const img = new Image(); img.alt = alt; img.decoding = 'async';
    img.fetchPriority = soon && i === 0 ? 'high' : 'low';
    img.onload = () => {
      if (i < shown) return; // the larger one came first
      shown = i;
      const before = [...el.children];
      el.appendChild(img);
      requestAnimationFrame(() => img.classList.add('in'));
      setTimeout(() => before.forEach((b) => b.remove()), 400);
    };
    img.src = src;
  });
}

/* the gallery comes only when a place has two or more photos. Without it (offline) the first photo stays. */
const addGallery = (place, photos, name) => Kapuluan.loadScript('ui/gallery.js').then(() => { if (place.isConnected) return Kapuluan.ui.gallery(place, photos, name); }).catch(() => {});

Kapuluan.createPanel = function () {
  const PHOTOS = window.PH_PHOTOS; // keyed by Wikipedia article title. No entry means no photo.
  const body = $('#sb-body'), back = $('#sb-back');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      const inView = en.boundingClientRect.top < body.getBoundingClientRect().bottom;
      fillPhoto(en.target, [PHOTOS[en.target.dataset.wiki].small], en.target.dataset.alt || '', inView);
    });
  }, { root: body, rootMargin: '100% 0px' }); // one more screen, so that a scroll finds its photos ready

  const photoHTML = (d, cls) =>
    `<div class="ph ${cls}" style="${phStyle(d.name)}" ${PHOTOS[d.wiki] ? `data-wiki="${esc(d.wiki)}" data-alt="${esc(d.name)}"` : ''}><div class="fallback">${esc(d.name)}</div></div>`;
  function sourcesHTML(list, emptyText) {
    if (!list || !list.length) return emptyText ? `<details class="src"><summary>Sources</summary><p>${esc(emptyText)}</p></details>` : '';
    return `<details class="src"><summary>Sources</summary><ul>${list.map((s) => `<li>${extLink(s.url, s.title)}</li>`).join('')}</ul></details>`;
  }
  const listHTML = (tag, arr) => (arr && arr.length ? `<${tag}>${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</${tag}>` : '');
  /* one section of an item page: text, chips, steps, list or facts */
  function sectionHTML(sec, d) {
    const v = d[sec.key];
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) return '';
    let html = '';
    if (sec.type === 'text') html = String(v).split(/\n\n+/).map((t) => `<p>${esc(t)}</p>`).join('');
    else if (sec.type === 'chips') html = listHTML('ul class="chips"', v);
    else if (sec.type === 'steps') html = listHTML('ol', v);
    else if (sec.type === 'list') html = listHTML('ul', v);
    else if (sec.type === 'facts') html = `<dl class="facts">${v.map((f) => `<dt>${esc(f.label ?? f.k)}</dt><dd>${esc(f.value ?? f.v)}</dd>`).join('')}</dl>`;
    return `<div class="block"><h3>${esc(sec.title)}</h3>${html}</div>`;
  }
  /* Show a page. canGoBack shows the Back button, which calls the mode's back(). onCard gets the id of a pressed card. */
  function show(html, { canGoBack = false, onCard } = {}) {
    back.hidden = !canGoBack;
    body.innerHTML = html;
    body.scrollTop = 0;
    body.querySelectorAll('.card').forEach((c) => (c.onclick = () => onCard(c.dataset.id)));
    body.querySelectorAll('.card [data-wiki]').forEach((el) => io.observe(el));
  }
  const cardsHTML = (items, chip) => `<div class="grid">${items.map((d) => `
      <button class="card" data-id="${esc(d.id)}">${photoHTML(d, '')}
        <div class="ct"><div class="nm">${esc(d.name)}</div><div class="hk">${esc(d.hook)}</div>${chip(d)}</div></button>`).join('')}</div>`;
  /* the page of one item. `meta` is the HTML of its chips. */
  function showItem(d, { meta, sections, placeholderNote = PLACEHOLDER_NOTE }) {
    const p = PHOTOS[d.wiki];
    show(`<article class="k-place${p ? '' : ' k-no-photo'}"><div class="k-place-photo">
    ${photoHTML(d, 'big')}
    <div class="credit" id="credit-line"></div></div><div class="k-place-text">
    ${d.placeholder ? `<div class="ph-note">${esc(placeholderNote)}</div>` : ''}
    <h1 class="dname">${esc(d.name)}</h1>
    ${d.local ? `<p class="local">${esc(d.local)}</p>` : ''}
    <div class="meta">${meta}</div>
    ${sections.map((s) => sectionHTML(s, d)).join('')}
    ${sourcesHTML(d.sources)}</div></article>`, { canGoBack: true });
    if (!p) return;
    fillPhoto(body.querySelector('.big'), [p.small, p.big], d.name);
    $('#credit-line').innerHTML = 'Photo: ' + Kapuluan.photoCredit(p);
    if (p.more && p.more.length) addGallery(body.querySelector('.k-place'), [p, ...p.more], d.name);
  }
  const panel = {
    body, show, showItem, cardsHTML, photoHTML, sourcesHTML,
    /* the photo of an item in a frame that photoHTML made */
    fillPhoto(el, d) { const p = PHOTOS[d.wiki]; fillPhoto(el, [p.small, p.big], d.name); },
    photoOf: (d) => PHOTOS[d.wiki],
    wasShut: true,   // before the last open()
    open() { panel.wasShut = !document.body.classList.contains('sb-open'); document.body.classList.add('sb-open'); $('#sidebar').classList.add('open'); },
    close() { $('#sidebar').classList.remove('open'); document.body.classList.remove('sb-open'); },
  };
  return panel;   // a mode can copy it, so open() does not use "this"
};
})();
