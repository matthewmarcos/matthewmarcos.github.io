/* The clock behind the timeline: which date it is now, how time moves, and where the events are.
   Pure logic with no DOM, so src/games/kapuluan/timeline-clock.test.ts can test it.

   timeline = { start, end, step: 'day' | 'month' | 'year', events: [{ id, date, endDate, title, place }] }, ISO dates.
   The position is a number from 0 to `last`, in steps. It can be between two steps while the clock plays. */
(function () {
'use strict';
const Kapuluan = window.Kapuluan = window.Kapuluan || {};
const ui = Kapuluan.ui = Kapuluan.ui || {};

const SWEEP = 30;   // seconds for a full timeline with no events
const DWELL = 2.5;  // seconds that the clock waits at an event
const DAY = 864e5;

const parts = (iso) => { const [y, m = 1, d = 1] = String(iso).split('-').map(Number); return { y, m, d }; };
/* setUTCFullYear, because Date.UTC reads the years 0 to 99 as 1900 to 1999 */
const utc = (y, m, d) => new Date(0).setUTCFullYear(y, m - 1, d);

const STEPS = {
  day: { index: (p) => Math.round(utc(p.y, p.m, p.d) / DAY), time: (i) => i * DAY },
  month: { index: (p) => p.y * 12 + p.m - 1, time: (i) => utc(Math.floor(i / 12), (i % 12) + 1, 1) },
  year: { index: (p) => p.y, time: (i) => utc(i, 1, 1) },
};

ui.timelineClock = function timelineClock(timeline, { sweep = SWEEP, dwell = DWELL } = {}) {
  const step = STEPS[timeline.step] || STEPS.day;
  const first = step.index(parts(timeline.start));
  const last = Math.max(1, step.index(parts(timeline.end)) - first);
  const clamp = (v) => Math.min(last, Math.max(0, v));
  const at = (iso) => step.index(parts(iso)) - first;

  const events = (timeline.events || [])
    .map((e) => ({ ...e, at: at(e.date) }))
    .filter((e) => e.at >= 0 && e.at <= last)
    .sort((a, b) => a.at - b.at);
  const stops = [...new Set(events.map((e) => e.at))];

  let pos = 0, wait = 0, speed = 1;
  /* the clock waits at an event only when it arrives there by itself */
  const arrive = (p) => { pos = p; wait = stops.includes(p) ? dwell : 0; };

  const clock = {
    last, events, stops,
    get position() { return pos; },
    get step() { return Math.floor(pos + 1e-9); },
    get ended() { return pos >= last && wait <= 0; },
    get speed() { return speed; },
    set speed(v) { speed = v; },

    /* ISO date of a step, and of now */
    isoAt: (i) => new Date(step.time(first + i)).toISOString().slice(0, 10),
    get iso() { return clock.isoAt(clock.step); },
    /* words for a step: "3 February 1945", "February 1945" or "1945", in the language given */
    labelAt(i, locale) {
      const style = { timeZone: 'UTC', year: 'numeric' };
      if (timeline.step !== 'year') style.month = 'short';
      if (timeline.step !== 'year' && timeline.step !== 'month') style.day = 'numeric';
      return new Intl.DateTimeFormat(locale || 'en', style).format(step.time(first + i));
    },
    /* all events that start at the last stop that the clock has reached */
    get current() {
      const stop = stops.filter((s) => s <= clock.step).at(-1);
      return stop === undefined ? [] : events.filter((e) => e.at === stop);
    },

    seek(p) { pos = clamp(p); wait = 0; },
    seekIso(iso) { const p = at(iso); if (Number.isFinite(p)) clock.seek(p); },
    next() { const s = stops.find((x) => x > pos + 1e-9); clock.seek(s === undefined ? last : s); },
    previous() { const s = stops.filter((x) => x < pos - 1e-9).at(-1); clock.seek(s === undefined ? 0 : s); },
    /* call before the clock starts to play: it goes back to the start after the end, and it waits at an event that it is on */
    begin() { arrive(clock.ended ? 0 : pos); },

    /* move by `dt` seconds. It never jumps over an event. */
    advance(dt) {
      let left = dt * speed;
      while (left > 1e-9 && !clock.ended) {
        if (wait > 0) { const used = Math.min(wait, left); wait -= used; left -= used; if (wait < 1e-9) wait = 0; continue; }
        const stop = stops.find((s) => s > pos + 1e-9);
        const target = stop === undefined ? last : stop;
        const need = ((target - pos) / last) * sweep;
        // many small moves add a rounding error, so "almost there" counts as there
        if (need > left + 1e-6) { pos += (left / sweep) * last; left = 0; }
        else { left -= need; arrive(target); }
      }
    },
    /* the same, for "reduce motion": it waits, then goes to the next event at once */
    advanceByEvent(dt) {
      if (clock.ended) return;
      if (wait <= 0) wait = dwell;
      wait -= dt * speed;
      if (wait > 0) return;
      const stop = stops.find((s) => s > pos + 1e-9);
      if (stop === undefined) { pos = last; wait = 0; } else arrive(stop);
    },
  };
  return clock;
};
})();
