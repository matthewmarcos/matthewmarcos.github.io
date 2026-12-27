/* The timeline control: play, pause, previous, next, speed, and a slider that moves by itself.
   It draws no map. It tells its owner the date, and the owner calls mode.setTime(iso).

   const t = Kapuluan.ui.timeline(host, { timeline, onTime(iso), onEvent(event), autoplay: true });
   t.pause(); t.seekIso('1945-02-03'); t.destroy();                      Clock rules: ui/timeline-clock.js */
(function () {
'use strict';
const Kapuluan = window.Kapuluan = window.Kapuluan || {};
const ui = Kapuluan.ui = Kapuluan.ui || {};

const SPEEDS = [1, 2, 0.5];
const AUTOPLAY_DELAY = 1000;   // ms after it opens
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

ui.timeline = function timeline(host, { timeline: data, onTime = () => {}, onEvent = () => {}, autoplay = false, locale } = {}) {
  const clock = ui.timelineClock(data);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = false, held = false, raf = 0, last = 0, timer = 0, sentStep = -1, sentEvent;

  const el = document.createElement('section');
  el.className = 'k-timeline';
  el.setAttribute('aria-label', data.title ? `Timeline: ${data.title}` : 'Timeline');
  el.innerHTML = `
    <div class="k-tl-head">
      <button type="button" class="k-tl-event"><b class="k-tl-date"></b><span class="k-tl-name"></span></button>
      <button type="button" class="k-tl-speed"></button>
    </div>
    <div class="k-tl-row">
      <button type="button" class="k-btn k-tl-prev" aria-label="Previous event">${ui.icon('previous')}</button>
      <button type="button" class="k-btn k-tl-play"></button>
      <button type="button" class="k-btn k-tl-next" aria-label="Next event">${ui.icon('next')}</button>
      <div class="k-tl-track">
        <div class="k-tl-marks" aria-hidden="true">${clock.stops.map((s) => `<i style="--at:${(s / clock.last).toFixed(4)}"></i>`).join('')}</div>
        <input type="range" min="0" max="${clock.last}" step="1" value="0" aria-label="Date">
      </div>
    </div>
    <div class="k-sr" role="status"></div>`;
  const $ = (s) => el.querySelector(s);
  const range = $('input'), playBtn = $('.k-tl-play'), eventBtn = $('.k-tl-event'), speedBtn = $('.k-tl-speed'), status = $('.k-sr');
  $('.k-tl-prev').hidden = $('.k-tl-next').hidden = !clock.stops.length;

  const names = (list) => list.map((e) => e.title).join('; ');

  /* `say`: tell a screen reader about the new event. Not while a finger drags the slider. */
  function draw() {
    const label = clock.labelAt(clock.step, locale), now = clock.current;
    el.style.setProperty('--at', (clock.position / clock.last).toFixed(4));
    if (clock.step !== sentStep) {
      sentStep = clock.step;
      $('.k-tl-date').textContent = label;
      range.value = clock.step;
      range.setAttribute('aria-valuetext', now.length ? `${label}. ${names(now)}` : label);
      onTime(clock.iso);
    }
    const key = now.map((e) => e.id).join('|');
    if (key !== sentEvent) {
      sentEvent = key;
      eventBtn.disabled = !now.length;
      $('.k-tl-name').innerHTML = now.length
        ? `${ui.icon('pin')}<span>${esc(now[0].title)}</span>${now.length > 1 ? `<small>and ${now.length - 1} more</small>` : ''}`
        : `<span>${clock.stops.length ? 'Before the first event' : ''}</span>`;
      if (now.length) eventBtn.setAttribute('aria-label', `Show on the map: ${now[0].title}`); else eventBtn.removeAttribute('aria-label');
      if (!held && now.length) status.textContent = `${clock.labelAt(now[0].at, locale)}: ${names(now)}`;
    }
  }
  function drawPlay() {
    const [name, label] = playing ? ['pause', 'Pause'] : clock.ended ? ['replay', 'Play again'] : ['play', 'Play'];
    playBtn.innerHTML = ui.icon(name);
    playBtn.setAttribute('aria-label', label);
    el.classList.toggle('playing', playing);
  }
  function drawSpeed() {
    speedBtn.textContent = `${clock.speed}\u00d7`;
    speedBtn.setAttribute('aria-label', `Speed: ${clock.speed} times. Press to change`);
  }

  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((t - last) / 1000, 0.1);   // a hidden page stops the frames, so the time away does not count
    last = t;
    if (held) return;
    if (calm.matches) clock.advanceByEvent(dt); else clock.advance(dt);
    draw();
    if (clock.ended) pause();
  }
  function play() {
    clearTimeout(timer);
    if (playing) return;
    clock.begin();
    playing = true; last = performance.now(); raf = requestAnimationFrame(frame);
    draw(); drawPlay();
  }
  function pause() {
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    playing = false; drawPlay();
  }
  /* a move by hand, except a drag, stops the clock */
  function move(fn) { pause(); fn(); draw(); drawPlay(); }

  playBtn.onclick = () => (playing ? pause() : play());
  $('.k-tl-prev').onclick = () => move(clock.previous);
  $('.k-tl-next').onclick = () => move(clock.next);
  speedBtn.onclick = () => { clock.speed = SPEEDS[(SPEEDS.indexOf(clock.speed) + 1) % SPEEDS.length]; drawSpeed(); };
  eventBtn.onclick = () => { const e = clock.current[0]; if (e) { pause(); onEvent(e); } };

  const release = () => { if (held) { held = false; sentEvent = undefined; draw(); drawPlay(); } };
  range.addEventListener('pointerdown', () => { clearTimeout(timer); held = true; });
  for (const type of ['pointerup', 'pointercancel', 'change', 'blur']) range.addEventListener(type, release);
  range.addEventListener('input', () => {
    const v = +range.value;
    if (held) { clock.seek(v); draw(); } else move(() => clock.seek(v));
  });
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return;               // Escape belongs to the page: it closes the panel
    e.stopPropagation();                          // the map uses Space, arrows and letters
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const onButton = e.target.closest('button');
    if (e.key === 'k' || e.key === 'K' || (e.key === ' ' && !onButton)) { e.preventDefault(); playBtn.click(); }
    else if (e.key === 'PageUp') { e.preventDefault(); move(clock.next); }
    else if (e.key === 'PageDown') { e.preventDefault(); move(clock.previous); }
  });

  host.append(el);
  drawSpeed(); draw(); drawPlay();
  if (autoplay && !calm.matches) timer = setTimeout(play, AUTOPLAY_DELAY);

  return {
    el, clock, play, pause,
    get playing() { return playing; },
    seekIso(iso) { move(() => clock.seekIso(iso)); },
    destroy() { pause(); el.remove(); },
  };
};
})();
