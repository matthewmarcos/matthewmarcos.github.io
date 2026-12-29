/* Kapuluan gallery: the photos of a place that has two or more. panel.js loads this file, and this file loads gallery.css,
   only when such a place opens. So the first opening of the map does not wait for them, and one photo stays one photo.

   Kapuluan.ui.gallery(place, photos, name)
     place    the .k-place element. Its .big box holds photo 1, and #credit-line shows the credit.
     photos   entries from engine/data/photos.js: the entry itself, then its "more"
   In the panel the photos are a strip that you swipe. A press opens the same photos large, in a dialog.
   Photo 1 comes from panel.js. Each other photo loads when you move to it. */
(function () {
'use strict';
const { esc, clamp } = Kapuluan.kit, ui = Kapuluan.ui;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const ZOOM_TAP = 300, CLOSE_PULL = 110, CLOSE_SPEED = 0.6;   // ms between two taps, px, px per ms

const styled = new Promise((done, fail) => {
  const css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = 'ui/gallery.css'; css.onload = done; css.onerror = fail;
  document.head.appendChild(css);
});
ui.gallery = (place, photos, name) => styled.then(() => { if (place.isConnected) mount(place, photos, name); }, () => {});   // with no styles, photo 1 stays

const iconButton = (cls, icon, label) => `<button type="button" class="k-btn ${cls}" aria-label="${label}">${ui.icon(icon)}</button>`;
const altOf = (p, name, i, n) => p.alt || `${name}, photo ${i + 1} of ${n}`;

/* ---- a strip that scrolls sideways and stops at each photo. show(i) runs when a different photo is in the middle, near(i) when one comes into view. ---- */
function strip(el, n, { show, near, rest = () => {} }) {
  let at = 0, aim = 0, timer = 0;
  const left = (i) => i * el.clientWidth;
  el.addEventListener('scroll', () => {
    if (!el.clientWidth) return;
    const x = el.scrollLeft / el.clientWidth;
    near(clamp(Math.floor(x + 0.02), 0, n - 1)); near(clamp(Math.ceil(x - 0.02), 0, n - 1));
    const i = clamp(Math.round(x), 0, n - 1);
    if (i !== at) { at = i; show(i); }
    clearTimeout(timer); timer = setTimeout(() => { aim = at; rest(at); }, 160);
  }, { passive: true });
  new ResizeObserver(() => { el.scrollTo({ left: left(aim), behavior: 'instant' }); }).observe(el);
  return {
    get at() { return at; },
    go(i, smooth = true) {
      aim = clamp(i, 0, n - 1); near(aim);
      el.scrollTo({ left: left(aim), behavior: smooth && !calm.matches ? 'smooth' : 'instant' });
      if (!smooth && at !== aim) { at = aim; show(at); }
    },
    /* from the photo that you asked for last, so three quick presses move three photos */
    step(by) { this.go(aim + by); },
  };
}

/* ---- load one photo into its frame. It tries again one time by itself, then it says what happened. ---- */
function loader(frame, src, alt) {
  let state = '', tried = false;
  const fail = document.createElement('p'); fail.className = 'k-fail'; fail.hidden = true;
  frame.after(fail);
  function load() {
    if (state) return;
    state = 'loading'; fail.hidden = true;
    const img = new Image(); img.alt = alt; img.decoding = 'async'; img.draggable = false;
    img.onload = () => { state = 'done'; frame.appendChild(img); requestAnimationFrame(() => img.classList.add('in')); };
    img.onerror = () => {
      state = '';
      if (!tried && navigator.onLine) { tried = true; state = 'waiting'; setTimeout(() => { state = ''; load(); }, 2000); return; }
      if (navigator.onLine) {
        fail.innerHTML = 'The photo did not load. <button type="button">Try again</button>';
        fail.querySelector('button').onclick = load;
      } else {
        fail.textContent = 'You are offline. The photo loads when the connection is back.';
        addEventListener('online', load, { once: true });
      }
      fail.hidden = false;
    };
    img.src = src;
  }
  return load;
}

/* ---- in the panel ---- */
function mount(place, photos, name) {
  const n = photos.length, first = place.querySelector('.big'), credit = place.querySelector('.credit');
  const box = document.createElement('div');
  box.className = 'k-gallery big';
  box.setAttribute('role', 'group'); box.setAttribute('aria-roledescription', 'carousel'); box.setAttribute('aria-label', `Photos of ${name}`);
  box.innerHTML = `<div class="k-shots">${photos.map((p, i) => `<div class="k-slide"><button type="button" class="k-shot" aria-label="Open photo ${i + 1} of ${n} large"${i ? ' tabindex="-1"' : ''}></button></div>`).join('')}</div>
    ${iconButton('k-prev', 'chevron-left', 'Previous photo')}${iconButton('k-next', 'chevron-right', 'Next photo')}
    <span class="k-count" aria-hidden="true"></span><span class="k-sr" role="status"></span>`;
  const $ = (s) => box.querySelector(s), shots = [...box.querySelectorAll('.k-shot')], prev = $('.k-prev'), next = $('.k-next');

  /* photo 1 keeps its element, because panel.js can still be loading it */
  const blank = first.cloneNode(true);
  blank.querySelectorAll('img').forEach((x) => x.remove());
  if (!blank.querySelector('.fallback')) blank.innerHTML = `<div class="fallback">${esc(name)}</div>`;
  first.replaceWith(box); first.classList.remove('big'); blank.classList.remove('big');
  const loads = photos.map((p, i) => {
    if (!i) { shots[0].appendChild(first); return () => {}; }
    const frame = blank.cloneNode(true); shots[i].appendChild(frame);
    return loader(frame, p.big, altOf(p, name, i, n));
  });
  credit.classList.add('k-credit');

  function show(i) {
    $('.k-count').textContent = `${i + 1} / ${n}`;
    prev.setAttribute('aria-disabled', i === 0); next.setAttribute('aria-disabled', i === n - 1);
    shots.forEach((b, k) => { b.tabIndex = k === i ? 0 : -1; });
    credit.innerHTML = 'Photo: ' + Kapuluan.photoCredit(photos[i]);
  }
  const s = strip($('.k-shots'), n, { show, near: (i) => loads[i](), rest: (i) => { $('.k-sr').textContent = `Photo ${i + 1} of ${n}`; } });
  prev.onclick = () => s.step(-1);
  next.onclick = () => s.step(1);
  box.addEventListener('keydown', (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!by) return;
    e.preventDefault(); s.step(by);
  });
  shots.forEach((b, i) => { b.onclick = () => openLarge(photos, name, i, (last) => { s.go(last, false); shots[last].focus({ preventScroll: true }); }); });
  show(0);
}

/* ---- large: a dialog with the full photo, its caption, its credit and all the photos of the place ---- */
function openLarge(photos, name, start, closed) {
  const n = photos.length, box = document.createElement('dialog');
  box.className = 'k-viewer';
  box.setAttribute('aria-label', `Photos of ${name}`);
  box.innerHTML = `
    <div class="k-view-head"><p><b>${esc(name)}</b><span class="k-view-count" aria-hidden="true"></span></p>
      ${iconButton('k-zoom', 'plus', 'Zoom in')}${iconButton('k-view-close', 'close', 'Close the photos')}</div>
    <div class="k-shots" tabindex="0" role="group" aria-roledescription="carousel" aria-label="Photos of ${esc(name)}">${photos.map((p, i) =>
      `<div class="k-slide" role="group" aria-label="Photo ${i + 1} of ${n}"><div class="k-pic"></div></div>`).join('')}</div>
    <div class="k-view-foot"><p class="k-caption"></p><p class="k-view-credit"></p>
      <div class="k-view-nav">${iconButton('k-prev', 'chevron-left', 'Previous photo')}
        <div class="k-thumbs" role="group" aria-label="All photos">${photos.map((p, i) => `<button type="button" aria-label="Photo ${i + 1} of ${n}"></button>`).join('')}</div>
        ${iconButton('k-next', 'chevron-right', 'Next photo')}</div></div>
    <span class="k-sr" role="status"></span>`;
  document.body.appendChild(box);
  const $ = (s) => box.querySelector(s), track = $('.k-shots'), slides = [...box.querySelectorAll('.k-slide')], thumbs = [...$('.k-thumbs').children];
  const prev = $('.k-prev'), next = $('.k-next'), zoomButton = $('.k-zoom');

  /* the small photo shows at once, and the large one covers it */
  const loads = photos.map((p, i) => {
    const small = new Image(), thumb = new Image(), pic = slides[i].firstChild;
    small.alt = thumb.alt = ''; small.className = 'k-small'; small.draggable = false;
    small.onload = () => { small.classList.add('in'); };
    thumb.src = small.src = p.small;
    pic.appendChild(small); thumbs[i].appendChild(thumb);
    return loader(pic, p.big, altOf(p, name, i, n));
  });

  /* zoom: the photo becomes 2.5 times larger inside its slide, and the slide scrolls. Two fingers use the zoom of the browser. */
  let zoomed = null;
  function zoom(on, x = innerWidth / 2, y = innerHeight / 2) {
    if (!!zoomed === on) return;
    const slide = on ? slides[s.at] : zoomed, r = slide.getBoundingClientRect();
    zoomed = on ? slide : null;
    slide.classList.toggle('k-zoomed', on); track.classList.toggle('k-locked', on);
    if (on) {
      const k = slide.scrollWidth / slide.clientWidth, px = x - r.left, py = y - r.top;
      slide.scrollTo(px * k - px, py * k - py);
    }
    zoomButton.innerHTML = ui.icon(on ? 'minus' : 'plus'); zoomButton.setAttribute('aria-label', on ? 'Zoom out' : 'Zoom in');
  }

  function show(i) {
    const p = photos[i];
    $('.k-view-count').textContent = `${i + 1} of ${n}`;
    $('.k-caption').textContent = p.alt || '';
    $('.k-view-credit').innerHTML = 'Photo: ' + Kapuluan.photoCredit(p);
    prev.setAttribute('aria-disabled', i === 0); next.setAttribute('aria-disabled', i === n - 1);
    thumbs.forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    const t = thumbs[i], row = $('.k-thumbs');
    row.scrollTo({ left: t.offsetLeft - (row.clientWidth - t.offsetWidth) / 2, behavior: calm.matches ? 'instant' : 'smooth' });
  }
  const s = strip(track, n, { show, near: (i) => loads[i](), rest: (i) => { $('.k-sr').textContent = `Photo ${i + 1} of ${n}. ${photos[i].alt || ''}`; } });
  const move = (by) => { zoom(false); s.step(by); };
  prev.onclick = () => move(-1);
  next.onclick = () => move(1);
  thumbs.forEach((b, i) => { b.onclick = () => { zoom(false); s.go(i, Math.abs(i - s.at) === 1); }; });
  zoomButton.onclick = () => zoom(!zoomed);
  $('.k-view-close').onclick = () => box.close();
  box.addEventListener('keydown', (e) => {
    const [x, y] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key] || [0, 0];
    if (zoomed && (x || y)) { e.preventDefault(); zoomed.scrollBy(x * 90, y * 90); }
    else if (x) { e.preventDefault(); s.step(x); }
    else if (e.key === '+' || e.key === '=') zoom(true);
    else if (e.key === '-') zoom(false);
  });

  /* fingers and mouse on the photo: two taps zoom, a pull down closes, and a mouse moves a photo that is zoomed */
  let press = null, tap = null;
  const calmScale = () => !window.visualViewport || visualViewport.scale < 1.05;
  track.addEventListener('pointerdown', (e) => { if (e.isPrimary && e.button === 0 && !e.target.closest('.k-fail')) press = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), pull: 0, lx: e.clientX, ly: e.clientY }; else press = null; });
  track.addEventListener('pointermove', (e) => {
    if (!press || e.pointerId !== press.id) return;
    const dx = e.clientX - press.x, dy = e.clientY - press.y;
    if (zoomed) { if (e.pointerType === 'mouse') { zoomed.scrollBy(press.lx - e.clientX, press.ly - e.clientY); press.lx = e.clientX; press.ly = e.clientY; } return; }
    if (e.pointerType === 'mouse' || !calmScale()) return;
    if (!press.pull && !(dy > 10 && dy > Math.abs(dx))) return;
    if (!press.pull) track.setPointerCapture(e.pointerId);
    press.pull = Math.max(1, dy);
    box.classList.add('k-pulled');
    track.style.transform = `translateY(${press.pull}px)`; box.style.setProperty('--k-pull', Math.min(1, press.pull / 400));
  });
  const settle = () => { box.classList.remove('k-pulled'); track.style.transform = ''; box.style.removeProperty('--k-pull'); };
  track.addEventListener('pointerup', (e) => {
    if (!press || e.pointerId !== press.id) return;
    const { x, y, t, pull } = press, now = performance.now(), still = Math.hypot(e.clientX - x, e.clientY - y) < 8; press = null;
    if (pull) { if (pull > CLOSE_PULL || pull / (now - t) > CLOSE_SPEED) box.close(); else settle(); return; }
    if (!still) { tap = null; return; }
    if (tap && now - tap.t < ZOOM_TAP && Math.hypot(tap.x - x, tap.y - y) < 30) { tap = null; zoom(!zoomed, x, y); } else tap = { x, y, t: now };
  });
  track.addEventListener('pointercancel', () => { if (press && press.pull) settle(); press = null; });

  /* open and close. The browser's Back button closes the photos, not the page. */
  let last = start;
  const leave = ui.layer(() => box.close());
  box.addEventListener('close', () => {
    last = s.at; leave(); closed(last);
    setTimeout(() => box.remove(), calm.matches ? 0 : 200);   // after it fades
  }, { once: true });
  box.showModal();
  track.focus({ preventScroll: true });
  loads[start](); s.go(start, false); show(start);
}
})();
