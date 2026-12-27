/* The sky control: a button in the map controls that opens a small box with the time of day and the weather.
   The box does not block the map, so you see each change. It shows only on a base map that has a `sky` in its definition.
   ui.sky(host) returns { show(base), close() }. The engine keeps the values for each base map. */
(function () {
'use strict';
const ui = Kapuluan.ui;
const WEATHER = [['clear', 'Clear', 'sun'], ['fair', 'Fair', 'partly'], ['cloudy', 'Cloudy', 'cloud'], ['rain', 'Rain', 'rain']];
const FIRST = 5, LAST = 19;   // the hours that the engine can light

/* 13.5 is "1:30 PM" */
const clock = (h) => new Date(2000, 0, 1, Math.floor(h), Math.round((h % 1) * 60)).toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' });
const iconFor = ({ hour, weather }) => ((weather === 'clear' || weather === 'fair') && (hour < 5.75 || hour > 18.25) ? 'moon' : WEATHER.find(([id]) => id === weather)[2]);

ui.sky = function sky(host) {
  host.innerHTML = `
    <button type="button" class="k-sky-open" aria-expanded="false" aria-controls="k-sky-box" title="Time of day and weather"><span></span>Sky</button>
    <div id="k-sky-box" role="group" aria-label="Time of day and weather" hidden>
      <div class="k-sky-head"><label for="k-sky-hour">Time of day</label><output for="k-sky-hour"></output>
        <button type="button" class="k-btn" aria-label="Close" data-close>${ui.icon('close')}</button></div>
      <input type="range" id="k-sky-hour" min="${FIRST}" max="${LAST}" step="0.25">
      <fieldset><legend class="k-sr">Weather</legend>${WEATHER.map(([id, name, icon]) =>
        `<label><input type="radio" name="k-weather" value="${id}">${ui.icon(icon)}<span>${name}</span></label>`).join('')}</fieldset>
    </div>`;
  const $ = (s) => host.querySelector(s);
  const button = $('.k-sky-open'), box = $('#k-sky-box'), hour = $('#k-sky-hour'), time = $('output');

  let shownIcon = '';
  function draw(s) {
    hour.value = s.hour; time.textContent = clock(s.hour); hour.setAttribute('aria-valuetext', clock(s.hour));
    hour.style.setProperty('--at', (s.hour - FIRST) / (LAST - FIRST));
    host.querySelector(`[value="${s.weather}"]`).checked = true;
    const icon = iconFor(s);
    if (icon !== shownIcon) { shownIcon = icon; button.firstElementChild.innerHTML = ui.icon(icon); }
  }
  let frame = 0;
  hour.addEventListener('input', () => {   // a drag sends many events: change the light one time for each picture
    time.textContent = clock(+hour.value);
    cancelAnimationFrame(frame); frame = requestAnimationFrame(() => draw(Kapuluan.setSky({ hour: +hour.value })));
  });
  box.addEventListener('change', (e) => { if (e.target.name === 'k-weather') draw(Kapuluan.setSky({ weather: e.target.value })); });

  function toggle(open) {
    if (box.hidden === !open) return;
    const inside = box.contains(document.activeElement);
    box.hidden = !open; button.setAttribute('aria-expanded', String(open));
    if (open) hour.focus({ preventScroll: true }); else if (inside) button.focus({ preventScroll: true });
  }
  button.addEventListener('click', () => toggle(box.hidden));
  $('[data-close]').addEventListener('click', () => toggle(false));
  host.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !box.hidden) { e.preventDefault(); e.stopPropagation(); toggle(false); }
  });

  return {
    show(base) {
      host.hidden = !base.sky;
      if (base.sky) draw(Kapuluan.setSky({})); else toggle(false);
    },
    close: () => toggle(false),
  };
};
})();
