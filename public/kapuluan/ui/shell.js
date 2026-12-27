/* Kapuluan shell: the header, the search box, the controls hint and the loading message.
   It uses only what engine.js lists at its top, so this file can change without a change to the engine. */
(function () {
'use strict';
const { esc } = Kapuluan.kit;
const $ = (s) => document.querySelector(s);
const on = (name, fn) => document.addEventListener('kapuluan:' + name, (e) => fn(e.detail));

/* ---- loading message ---- */
const boot = $('#boot');
on('ready', () => boot.classList.add('done'));
on('error', (d) => { boot.textContent = d.message; boot.classList.remove('done'); });
// If the engine never starts (offline, CDN blocked), say so instead of a blank page.
setTimeout(() => {
  if (!boot.classList.contains('done')) boot.textContent = 'Still loading... If this stays, check your connection: Three.js comes from cdn.jsdelivr.net.';
}, 9000);

/* ---- topic tabs and title ---- */
on('change', ({ base, overlay }) => {
  const o = Kapuluan.overlays.find((x) => x.slug === overlay);
  $('#topics').innerHTML = Kapuluan.overlaysOn(base).map((t) => `<a href="${esc(Kapuluan.hashFor({ base, overlay: t.slug }))}" aria-current="${t === o}">${esc(t.title)}<small>${esc(t.tab)}</small></a>`).join('');
  $('#brand b').textContent = o.title; $('#brand span').textContent = o.subtitle;
  document.title = `${o.title}: ${o.subtitle}`;
  search.value = ''; search.placeholder = o.searchHint; hideResults();
});

/* ---- search box: the open overlay supplies the matches ---- */
const search = $('#search'), resultsEl = $('#results');
let found = [], at = 0;
function hideResults() { resultsEl.style.display = 'none'; found = []; }
function runSearch() {
  const q = search.value.trim().toLowerCase();
  if (!q) return hideResults();
  found = Kapuluan.mode.search(q);
  at = 0;
  resultsEl.style.display = 'block';
  resultsEl.innerHTML = found.length
    ? found.map((e, i) => `<button data-i="${i}" class="${i === 0 ? 'on' : ''}">${esc(e.name)}<small>${e.sub}</small></button>`).join('')
    : `<div class="none">${esc(Kapuluan.mode.searchNone || 'Nothing found.')}</div>`;
}
function choose(i) {
  const e = found[i]; if (!e) return;
  hideResults(); search.value = ''; search.blur();
  e.choose();
}
search.addEventListener('input', runSearch);
search.addEventListener('keydown', (e) => {
  e.stopPropagation();
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault(); if (!found.length) return;
    at = (at + (e.key === 'ArrowDown' ? 1 : -1) + found.length) % found.length;
    [...resultsEl.children].forEach((b, i) => b.classList.toggle('on', i === at));
  } else if (e.key === 'Enter') choose(at);
  else if (e.key === 'Escape') { search.value = ''; hideResults(); search.blur(); }
});
resultsEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) choose(+b.dataset.i); });
document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#top')) hideResults(); });

/* ---- controls hint ---- */
const hintKey = 'kapuluan-hint';
try { if (sessionStorage.getItem(hintKey) === '1') $('#hint').classList.add('gone'); } catch (e) { /* storage is off */ }
$('#hint-x').onclick = () => { $('#hint').classList.add('gone'); try { sessionStorage.setItem(hintKey, '1'); } catch (e) { /* storage is off */ } };

/* ---- credit line: the sources of the open base map ---- */
on('change', ({ base }) => { $('#credit span').innerHTML = Kapuluan.creditLine(base); });

/* ---- time of day and weather, on base maps that have a sky ---- */
const sky = document.createElement('div');
sky.id = 'sky'; sky.hidden = true;
sky.innerHTML = `<label>Time <input type="range" min="5" max="19" step="0.25" aria-label="Time of day"></label><output></output>
  <label>Weather <select>${[['clear', 'Clear'], ['fair', 'Some clouds'], ['cloudy', 'Cloudy'], ['rain', 'Rain']].map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>`;
$('#top').append(sky);
const hourEl = sky.querySelector('input'), clockEl = sky.querySelector('output'), weatherEl = sky.querySelector('select');
const clock = (h) => { const m = Math.round((h % 1) * 60), n = Math.floor(h); return `${((n + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${n < 12 ? 'AM' : 'PM'}`; };
hourEl.oninput = () => { clockEl.textContent = clock(+hourEl.value); Kapuluan.setSky({ hour: +hourEl.value }); };
weatherEl.onchange = () => Kapuluan.setSky({ weather: weatherEl.value });
on('change', ({ base }) => {
  sky.hidden = !Kapuluan.bases.find((b) => b.slug === base).sky;
  if (sky.hidden) return;
  const s = Kapuluan.setSky({});
  hourEl.value = s.hour; weatherEl.value = s.weather; clockEl.textContent = clock(s.hour);
});
})();
