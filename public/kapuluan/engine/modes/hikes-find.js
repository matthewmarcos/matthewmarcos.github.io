/* Search and filters for the list of hikes (mode "hikes"). Nothing here touches the page, so tests can load this file alone.

   const F = Kapuluan.hikeFinder(items)
     F.find(want)            the hikes that fit, in the order of the list
     F.counts(want, key)     how many hikes each value of one filter would give, with the other filters as they are
     F.loosen(want)          when nothing fits: the one filter whose removal gives the most hikes, or null
     F.nearest(q)            a name that is close to the text, or null
     Finder.read(query), Finder.write(want)   the part of the address after "?"

   want = { q: 'text', where: '' | 'luzon' | region id | 'p:Province', days: ['1'], rating: ['7'], status: ['open'] }
   Values of one filter add up (1 day or 2 days). Different filters must all fit. An empty filter lets all hikes pass. */
(function () {
'use strict';
const Kapuluan = window.Kapuluan = window.Kapuluan || {};
const { plain } = Kapuluan.kit;

const DAYS = [['1', '1 day'], ['2', '2 days'], ['3', '3 days or more']];
const RATINGS = [...Array.from({ length: 9 }, (_, i) => String(i + 1)), 'none'];
/* the bands are the three thirds of the 1 to 9 scale. They are the colours of the map. */
const BANDS = [
  { id: 'low', label: 'Difficulty 1 to 3 of 9', short: '1 to 3', ratings: ['1', '2', '3'], color: '#ffeab8' },
  { id: 'mid', label: 'Difficulty 4 to 6 of 9', short: '4 to 6', ratings: ['4', '5', '6'], color: '#f4913b' },
  { id: 'high', label: 'Difficulty 7 to 9 of 9', short: '7 to 9', ratings: ['7', '8', '9'], color: '#b8261b' },
  { id: 'none', label: 'No published difficulty rating', short: 'No rating', ratings: ['none'], color: '#8fb7c9' },
];
const STATUS = [['open', 'Open'], ['limited', 'Limited'], ['unclear', 'Ask first'], ['closed', 'Closed']];
const LISTS = { days: DAYS.map(([v]) => v), rating: RATINGS, status: STATUS.map(([v]) => v) };

const ratingOf = (h) => (h.rating == null ? 'none' : String(h.rating));
const bandOf = (h) => BANDS.find((b) => b.ratings.includes(ratingOf(h)));
const daysOf = (h) => DAYS.map(([v]) => v).filter((v) => h.days && (v === '3' ? h.days[1] >= 3 : h.days[0] <= +v && h.days[1] >= +v));

/* "mt" and "mount" say nothing about which mountain, so they count only when they stand alone */
const FILLER = new Set(['mt', 'mount', 'mountain', 'bundok']);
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
/* 0: a word starts with it. 1: it is inside a word. 9: it is not there. */
const inText = (text, w) => (text.startsWith(w) || text.includes(' ' + w) ? 0 : text.includes(w) ? 1 : 9);
const flat = (...parts) => plain(parts.flat().filter(Boolean).join(' ')).replace(/[^a-z0-9]+/g, ' ').trim();

function hikeFinder(items) {
  const index = items.map((h) => ({
    h, name: flat(h.name, h.aka), place: flat(h.towns, h.provinces, h.region, h.regionAlso, h.island), more: flat(h.hook),
  }));
  /* 0 for a hit in the name, 1 in the place, 2 in the short text. All words must hit. */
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
  const placed = (h, where) => !where || h.island === where || h.regionId === where || (where.startsWith('p:') && h.provinces.includes(where.slice(2)));
  const passes = (h, want, skip) => (skip === 'where' || placed(h, want.where))
    && (skip === 'days' || !want.days.length || daysOf(h).some((d) => want.days.includes(d)))
    && (skip === 'rating' || !want.rating.length || want.rating.includes(ratingOf(h)))
    && (skip === 'status' || !want.status.length || want.status.includes(h.status));

  function find(want, skip) {
    const hits = skip === 'q' ? null : text(want.q);
    const list = items.filter((h) => (!hits || hits.has(h)) && passes(h, want, skip));
    return hits ? list.sort((a, b) => hits.get(a) - hits.get(b) || a.rank - b.rank) : list.sort((a, b) => a.rank - b.rank);
  }
  const VALUES = {
    days: daysOf, rating: (h) => [ratingOf(h)], status: (h) => [h.status],
    where: (h) => [h.island, h.regionId, ...h.provinces.map((p) => 'p:' + p)],
  };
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
    placed,
  };
}
const active = (want) => ['where', 'days', 'rating', 'status'].filter((k) => want[k].length);

Kapuluan.hikeFinder = Object.assign(hikeFinder, {
  DAYS, RATINGS, BANDS, STATUS, ratingOf, bandOf, words, active,
  none: () => ({ q: '', where: '', days: [], rating: [], status: [] }),
  read(query) {
    const p = new URLSearchParams(query), want = this.none();
    want.q = (p.get('q') || '').slice(0, 80); want.where = p.get('where') || '';
    for (const k of Object.keys(LISTS)) { const got = (p.get(k) || '').split('.'); want[k] = LISTS[k].filter((v) => got.includes(v)); }   // only values that exist
    return want;
  },
  write(want) {
    const p = new URLSearchParams();
    if (want.q.trim()) p.set('q', want.q.trim());
    if (want.where) p.set('where', want.where);
    for (const k of Object.keys(LISTS)) if (want[k].length) p.set(k, LISTS[k].filter((v) => want[k].includes(v)).join('.'));
    return p.toString();
  },
});
})();
