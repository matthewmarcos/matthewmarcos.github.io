/* Search and filters for the list of hikes (mode "hikes"). Nothing here touches the page, so tests can load this file alone.

   const F = Kapuluan.hikeFinder(items)
     F.find(want)            the hikes that fit, in the order of the list
     F.counts(want, key)     how many hikes each value of one filter would give, with the other filters as they are
     F.loosen(want)          when nothing fits: the one filter whose removal gives the most hikes, or null
     F.nearest(q)            a name that is close to the text, or null
     Kapuluan.hikeFinder.read(query), .write(want)   the part of the address after "?"

   want = { q: 'text', days: ['1'], rating: ['7'], level: ['beginner'], status: ['open'], sort: 'rank' }
   Values of one filter add up (1 day or 2 days). Different filters must all fit. An empty filter lets all hikes pass. */
(function () {
'use strict';
const Kapuluan = window.Kapuluan = window.Kapuluan || {};
const { plain } = Kapuluan.kit;

/* a hike fits "day hike" if it can be done in 1 day, "overnight" if it can be done in 2, "multi-day" if it can take 3 or more */
const DAYS = [['1', 'Day hike (1 day)'], ['2', 'Overnight (2 days)'], ['3', 'Multi-day (3 days or more)']];
/* The levels are our own guide. They follow the groups of the Pinoy Mountaineer difficulty number. */
const LEVELS = [
  { id: 'beginner', label: 'Beginner', ratings: ['1', '2', '3'], short: 'Difficulty 1 to 3. New to hiking, or fewer than 5 hikes so far.' },
  { id: 'intermediate', label: 'Intermediate', ratings: ['4', '5', '6'], short: 'Difficulty 4 to 6. Five or more hikes, with some of 5 hours or more and one overnight.' },
  { id: 'experienced', label: 'Experienced', ratings: ['7', '8', '9'], short: 'Difficulty 7 to 9. About ten hikes, with several overnight and multi-day trips.' },
];
const SORTS = [['rank', 'Our ranking'], ['easy', 'Easiest first'], ['hard', 'Hardest first'], ['short', 'Fewest days first'], ['long', 'Most days first']];
const RATINGS = [...Array.from({ length: 9 }, (_, i) => String(i + 1)), 'none'];
/* the bands are the three thirds of the 1 to 9 scale. They are the colours of the map. */
const BANDS = [
  { id: 'low', label: 'Difficulty 1 to 3 of 9', short: '1 to 3', ratings: ['1', '2', '3'], color: '#ffeab8' },
  { id: 'mid', label: 'Difficulty 4 to 6 of 9', short: '4 to 6', ratings: ['4', '5', '6'], color: '#f4913b' },
  { id: 'high', label: 'Difficulty 7 to 9 of 9', short: '7 to 9', ratings: ['7', '8', '9'], color: '#b8261b' },
  { id: 'none', label: 'No published difficulty rating', short: 'No rating', ratings: ['none'], color: '#8fb7c9' },
];
const STATUS = [['open', 'Open'], ['limited', 'Limited'], ['unclear', 'Ask first'], ['closed', 'Closed']];
const LISTS = { days: DAYS.map(([v]) => v), rating: RATINGS, level: LEVELS.map((l) => l.id), status: STATUS.map(([v]) => v) };

const levelOf = (h) => (LEVELS.find((l) => l.ratings.includes(ratingOf(h))) || {}).id;
const ratingOf = (h) => (h.rating == null ? 'none' : String(h.rating));
const daysOf = (h) => DAYS.map(([v]) => v).filter((v) => h.days && (v === '3' ? h.days[1] >= 3 : h.days[0] <= +v && h.days[1] >= +v));

/* these say nothing about which hike, so they count only when nothing else is there */
const FILLER = new Set(['mt', 'mount', 'mountain', 'mountains', 'bundok', 'hike', 'hikes', 'hiking', 'trail', 'trails', 'in', 'near', 'the', 'of']);
function words(q) {
  const all = plain(q).split(/[^a-z0-9]+/).filter(Boolean), real = all.filter((w) => !FILLER.has(w));
  return real.length ? real : all.map((w) => (w === 'mt' ? 'mount' : w));
}
/* the number of typing errors between two words, or max + 1. Two letters in the wrong order are one error. */
function typos(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let two = [], one = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(one[j] + 1, row[j - 1] + 1, one[j - 1] + (a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], two[j - 2] + 1);
    }
    two = one; one = row;
  }
  return Math.min(one[b.length], max + 1);
}
/* 0: a word starts with it. 1: it is inside a word. 9: it is not there. A number must be the whole word: 1 is not 10. */
const inText = (text, w) => (/^\d+$/.test(w) ? (` ${text} `.includes(` ${w} `) ? 0 : 9) : text.startsWith(w) || text.includes(' ' + w) ? 0 : text.includes(w) ? 1 : 9);
const flat = (...parts) => plain(parts.flat().filter(Boolean).join(' ')).replace(/[^a-z0-9]+/g, ' ').trim();

function hikeFinder(items) {
  const index = items.map((h) => ({
    h, name: flat(h.name), place: flat(h.aka, h.towns, h.provinces, h.region, h.regionAlso, h.island), more: flat(h.hook),
  }));
  /* 0 for a hit in the name, 1 in the other names or the place, 2 in the short text. All words must hit. */
  const score = (e, ws) => Math.max(...ws.map((w) => (inText(e.name, w) < 9 ? 0 : inText(e.place, w) < 9 ? 1 : w.length > 2 && inText(e.more, w) === 0 ? 2 : 9)));
  const close = (e, ws) => ws.every((w) => inText(e.name, w) < 9 || inText(e.place, w) < 9
    || w.length > 3 && (e.name + ' ' + e.place).split(' ').some((x) => typos(w, x, 1) <= 1 || x.length > w.length && typos(w, x.slice(0, w.length), 1) <= 1));

  function text(q) {
    const ws = words(q);
    if (!ws.length) return null;
    let hits = index.map((e) => [e.h, score(e, ws)]).filter(([, s]) => s < 9);
    if (!hits.length) hits = index.filter((e) => close(e, ws)).map((e) => [e.h, 0]);   // one typing error for each word, only when nothing fits exactly
    return new Map(hits);
  }
  const passes = (h, want, skip) => (skip === 'days' || !want.days.length || daysOf(h).some((d) => want.days.includes(d)))
    && (skip === 'rating' || !want.rating.length || want.rating.includes(ratingOf(h)))
    && (skip === 'level' || !want.level.length || want.level.includes(levelOf(h)))
    && (skip === 'status' || !want.status.length || want.status.includes(h.status));

  function find(want, skip) {   // skip: a filter that does not count
    const hits = text(want.q);
    const list = items.filter((h) => (!hits || hits.has(h)) && passes(h, want, skip));
    const order = SORT[want.sort] || SORT.rank;
    return hits ? list.sort((a, b) => hits.get(a) - hits.get(b) || order(a, b) || a.rank - b.rank) : list.sort((a, b) => order(a, b) || a.rank - b.rank);
  }
  const VALUES = { days: daysOf, rating: (h) => [ratingOf(h)], level: (h) => [levelOf(h)].filter(Boolean), status: (h) => [h.status] };
  return {
    find: (want) => find(want),
    counts(want, key) {
      const n = {};
      for (const h of find(want, key)) for (const v of VALUES[key](h)) n[v] = (n[v] || 0) + 1;
      return n;
    },
    loosen(want) {
      const on = active(want).map((key) => ({ key, n: find(want, key).length })).sort((a, b) => b.n - a.n);
      return on.length && on[0].n ? on[0] : null;
    },
    nearest(q) {
      const ws = words(q).filter((w) => w.length > 2);
      let best = null, far = 3;
      for (const { h } of index) for (const x of flat(h.name).split(' ')) {
        if (FILLER.has(x)) continue;
        for (const w of ws) { const d = typos(w, x, 2); if (d < far && d < x.length / 2) { far = d; best = h; } }
      }
      return best && best.name;
    },
  };
}
const active = (want) => ['days', 'rating', 'level', 'status'].filter((k) => want[k].length);
/* a hike with no rating or no days goes last, in both directions */
const by = (get, up) => (a, b) => { const x = get(a), y = get(b); return x == null || y == null ? (x == null) - (y == null) : up ? x - y : y - x; };
const SORT = { rank: () => 0, easy: by((h) => h.rating, true), hard: by((h) => h.rating, false),
  short: (a, b) => by((h) => h.days && h.days[0], true)(a, b) || by((h) => h.days && h.days[1], true)(a, b),
  long: (a, b) => by((h) => h.days && h.days[1], false)(a, b) || by((h) => h.days && h.days[0], false)(a, b) };

Kapuluan.hikeFinder = Object.assign(hikeFinder, {
  DAYS, RATINGS, BANDS, STATUS, LEVELS, SORTS, words, active,
  none: () => ({ q: '', days: [], rating: [], level: [], status: [], sort: 'rank' }),
  /* the values of each filter in their own order, so that the text on a button does not depend on the order of the presses */
  tidy: (want) => ({ ...want, ...Object.fromEntries(Object.keys(LISTS).map((k) => [k, LISTS[k].filter((v) => want[k].includes(v))])) }),
  read(query) {
    const p = new URLSearchParams(query), want = this.none();
    want.q = (p.get('q') || '').slice(0, 80);
    want.sort = SORTS.some(([v]) => v === p.get('sort')) ? p.get('sort') : 'rank';
    for (const k of Object.keys(LISTS)) { const got = (p.get(k) || '').split('.'); want[k] = LISTS[k].filter((v) => got.includes(v)); }   // only values that exist
    return want;
  },
  write(want) {
    const p = new URLSearchParams();
    if (want.q.trim()) p.set('q', want.q.trim());
    for (const k of Object.keys(LISTS)) if (want[k] && want[k].length) p.set(k, want[k].join('.'));
    if (want.sort && want.sort !== 'rank') p.set('sort', want.sort);
    return p.toString();
  },
});
})();
