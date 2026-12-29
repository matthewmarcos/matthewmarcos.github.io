/* The phone panel: a sheet that is always there, with three heights. "low" shows its header, "half" and "full" show the page.
   It is not a dialog, because the map behind it stays in use. On a wide screen the same element is a side panel, and this file does nothing.

   const s = Kapuluan.ui.sheet({ el, header, body, floor, ceiling, onSettle })
     floor()    px at the bottom of the screen that something else covers (the timeline)
     ceiling()  px from the top of the screen that the full height must leave free
     s.go('half'), s.at, s.refresh(), s.phone, s.half (px, the space that the sheet covers at half height) */
(function () {
'use strict';
const ui = Kapuluan.ui;
const ORDER = ['low', 'half', 'full'];
const SPRING = 300, DAMPING = 32;      // settles in about 0.4 s with no bounce
const FLICK = 0.18;                    // s: how far a flick carries on

ui.sheet = function sheet({ el, header, body, floor, ceiling, onSettle = () => {} }) {
  const phone = matchMedia('(max-width: 759px)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  let at = 'low', h = 0, speed = 0, raf = 0, drag = null;

  const heights = () => {
    const low = header.offsetHeight, full = Math.max(low + 120, innerHeight - floor() - ceiling());
    return { low, half: Math.min(full, Math.max(low + 120, Math.round(innerHeight * 0.5) - floor())), full };
  };
  function place(px) {
    h = px;
    el.style.transform = `translateY(calc(100% - ${px.toFixed(1)}px))`;
    root.style.setProperty('--k-sheet', px.toFixed(1) + 'px');
  }
  /* the page scrolls inside the part that shows, so its end can always be reached */
  function settle() {
    speed = 0;
    body.style.height = Math.max(0, h - header.offsetHeight) + 'px';
    body.inert = at === 'low';
    el.dataset.at = at;
    onSettle(at);
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  function moveTo(target) {
    stop();
    if (calm.matches || document.hidden) { place(target); settle(); return; }
    let last = performance.now();
    const step = (t) => {
      const dt = Math.min((t - last) / 1000, 0.03); last = t;
      speed += (SPRING * (target - h) - DAMPING * speed) * dt;
      place(h + speed * dt);
      if (Math.abs(target - h) < 0.5 && Math.abs(speed) < 10) { place(target); raf = 0; settle(); } else raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function go(name) {
    at = name;
    if (!phone.matches) return;
    if (name !== 'low') body.inert = false;   // so that a search box on the page can get the focus now
    const to = heights()[name];
    if (to > h) body.style.height = to - header.offsetHeight + 'px';   // the page is there while the sheet rises
    moveTo(to);
  }

  /* ---- drag ---- */
  const begin = (y) => { stop(); drag = { y, h, trail: [[performance.now(), y]], range: heights() }; body.style.height = drag.range.full - header.offsetHeight + 'px'; };
  function move(y) {
    const { low, full } = drag.range, want = drag.h + drag.y - y;
    const over = want > full ? want - full : want < low ? want - low : 0;       // past an end it resists
    const give = over && Math.sign(over) * (1 - 1 / (Math.abs(over) * 0.55 / full + 1)) * full;
    place(over ? (over > 0 ? full : low) + give : want);
    const now = performance.now();
    drag.trail.push([now, y]);
    while (drag.trail.length > 2 && now - drag.trail[0][0] > 80) drag.trail.shift();
  }
  function end() {
    const [t0, y0] = drag.trail[0], [t1, y1] = drag.trail.at(-1), range = drag.range;
    speed = t1 > t0 ? (y0 - y1) / (t1 - t0) * 1000 : 0;
    drag = null;
    const land = h + speed * FLICK, v = speed;
    const name = ORDER.reduce((a, b) => (Math.abs(range[b] - land) < Math.abs(range[a] - land) ? b : a));
    go(name); speed = v;
  }
  /* the header: mouse, pen and touch */
  let press = null;
  header.addEventListener('pointerdown', (e) => { if (phone.matches && e.button === 0) press = { id: e.pointerId, y: e.clientY }; });
  header.addEventListener('pointermove', (e) => {
    if (!press || e.pointerId !== press.id) return;
    if (!drag) {
      if (Math.abs(e.clientY - press.y) < 6) return;
      header.setPointerCapture(e.pointerId); begin(press.y);
    }
    move(e.clientY);
  });
  const lift = (e) => {
    if (!press || e.pointerId !== press.id) return;
    press = null;
    if (!drag) return;
    end();
    // the press was a drag, so it must not also press the button under the finger
    const swallow = (c) => { c.stopPropagation(); c.preventDefault(); };
    addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => removeEventListener('click', swallow, true), 0);
  };
  header.addEventListener('pointerup', lift);
  header.addEventListener('pointercancel', lift);
  /* the page: below full height a finger moves the sheet. At full height it scrolls, and a pull down from the top moves the sheet. */
  let touch = null;
  body.addEventListener('touchstart', (e) => { touch = phone.matches && e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, owner: null } : null; }, { passive: true });
  body.addEventListener('touchmove', (e) => {
    if (!touch) return;
    const { clientX: x, clientY: y } = e.touches[0];
    if (!touch.owner) {
      const dx = x - touch.x, dy = y - touch.y;
      if (!dx && !dy) return;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 5 && e.target.closest('.k-shots')) return;   // photos also move sideways: wait until the direction is clear
      touch.owner = Math.abs(dy) > Math.abs(dx) && (at !== 'full' || (body.scrollTop <= 0 && dy > 0)) ? 'sheet' : 'page';
      if (touch.owner === 'sheet') begin(touch.y);
    }
    if (touch.owner === 'sheet') { e.preventDefault(); move(y); }
  }, { passive: false });
  for (const type of ['touchend', 'touchcancel']) body.addEventListener(type, () => { if (touch && touch.owner === 'sheet' && drag) end(); touch = null; });

  function refresh() {
    if (drag) return;
    stop();
    if (phone.matches) { place(heights()[at]); settle(); return; }
    el.style.transform = body.style.height = ''; body.inert = false; delete el.dataset.at;
    root.style.setProperty('--k-sheet', '0px');
  }
  addEventListener('resize', refresh);
  phone.addEventListener('change', refresh);

  return {
    go, refresh,
    get at() { return at; },
    get phone() { return phone.matches; },
    get half() { return heights().half; },
    /* one press on the handle, or an arrow key */
    cycle() { go(at === 'full' ? 'low' : ORDER[ORDER.indexOf(at) + 1]); },
    step(by) { go(ORDER[Math.min(2, Math.max(0, ORDER.indexOf(at) + by))]); },
  };
};
})();
