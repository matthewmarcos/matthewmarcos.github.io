// Search and filters of the hikes list, and the data files that tools/kapuluan/build_hikes.mjs makes.
import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';

const root = resolve(process.cwd(), 'public/kapuluan');
type Hike = {
  id: string;
  rank: number;
  name: string;
  aka: string[];
  island: string;
  region: string;
  regionAlso: string;
  provinces: string[];
  towns: string[];
  hook: string;
  days: [number, number] | null;
  rating: number | null;
  status: string;
  category: string;
  trail?: { to: string };
};
type Want = {
  q: string;
  days: string[];
  rating: string[];
  level: string[];
  status: string[];
  sort: string;
};
type Finder = {
  find(w: Want): Hike[];
  counts(w: Want, key: string): Record<string, number>;
  loosen(w: Want): { key: string; n: number } | null;
  nearest(q: string): string | null;
};
type Source = { title: string; url: string };
type Text = {
  about: string;
  sources: Source[];
  status: { source?: number };
  rules?: { source?: number }[];
  fees?: { source?: number }[];
  organizers?: { source?: number }[];
  warnings?: { source?: number }[];
};
type KapuluanGlobal = {
  hikeFinder: ((items: Hike[]) => Finder) & {
    none(): Want;
    read(q: string): Want;
    write(w: Want): string;
  };
  hike: (id: string, text: Text) => void;
  hikeGuide: { sections: { title: string }[]; sources: Source[] };
};
const window: { Kapuluan?: KapuluanGlobal; TOPIC_DATA?: Hike[] } = {};
const run = (file: string) =>
  runInNewContext(readFileSync(resolve(root, file), 'utf8'), {
    window,
    Kapuluan: window.Kapuluan,
    URLSearchParams,
  });
['engine/kit.js', 'engine/modes/hikes-find.js'].forEach(run);
const F = window.Kapuluan!.hikeFinder;

// Invented hikes for these tests only.
const hike = (rank: number, name: string, more: Partial<Hike>): Hike => ({
  id: 'h' + rank,
  rank,
  name,
  aka: [],
  island: 'luzon',
  region: 'Cordillera',
  regionAlso: 'CAR',
  provinces: ['Benguet'],
  towns: [],
  hook: '',
  days: [1, 1],
  rating: 3,
  status: 'open',
  category: 'low',
  ...more,
});
const HIKES = [
  hike(1, 'Mount Aluna', { days: [2, 3], rating: 8, category: 'high', hook: 'A lake at the top.' }),
  hike(2, 'Mount Bintáng', { status: 'closed' }),
  hike(3, 'Mount Benguetan', {
    provinces: ['Sorsogon'],
    region: 'Bicol Region',
    regionAlso: 'Region 5',
  }),
  hike(4, 'Dalisay Peak', {
    aka: ['Mount Karikit', 'Pride of Benguet'],
    rating: null,
    category: 'none',
    days: null,
  }),
];
const finder = F(HIKES);
const ranks = (part: Partial<Want>) => finder.find({ ...F.none(), ...part }).map((h) => h.rank);

describe('hikes search', () => {
  it('shows all hikes in the order of their rank', () => {
    expect(ranks({})).toEqual([1, 2, 3, 4]);
  });
  it('finds names without accents, other names, places and short text', () => {
    expect(ranks({ q: 'bintang' })).toEqual([2]);
    expect(ranks({ q: 'karikit' })).toEqual([4]);
    expect(ranks({ q: 'car' })).toEqual([1, 2, 4]);
    expect(ranks({ q: 'lake' })).toEqual([1]);
  });
  it('puts a name before a place', () => {
    expect(ranks({ q: 'benguet' })).toEqual([3, 1, 2, 4]);
  });
  it('knows that mt, mt. and mount are the same', () => {
    expect(ranks({ q: 'Mt. Aluna' })).toEqual([1]);
    expect(ranks({ q: 'mt' })).toEqual([1, 2, 3, 4]);
  });
  it('needs all words', () => {
    expect(ranks({ q: 'aluna benguet' })).toEqual([1]);
    expect(ranks({ q: 'aluna sorsogon' })).toEqual([]);
  });
  it('does not need a word such as "hikes in", and keeps numbers whole', () => {
    expect(ranks({ q: 'hikes in sorsogon' })).toEqual([3]);
    expect(ranks({ q: 'region 5' })).toEqual([3]);
    expect(ranks({ q: 'region 1' })).toEqual([]);
  });
  it('forgives one typing error, but only when nothing fits exactly', () => {
    expect(ranks({ q: 'alnua' })).toEqual([1]);
    expect(ranks({ q: 'dalisey' })).toEqual([4]);
    expect(ranks({ q: 'xyzw' })).toEqual([]);
    expect(finder.nearest('dalsey')).toBe('Dalisay Peak');
    expect(finder.nearest('xyzw')).toBe(null);
  });
});

describe('hikes filters', () => {
  it('adds up the values of one filter, and joins different filters', () => {
    expect(ranks({ rating: ['3', '8'] })).toEqual([1, 2, 3]);
    expect(ranks({ rating: ['none'] })).toEqual([4]);
    expect(ranks({ rating: ['3'], status: ['open'] })).toEqual([3]);
    expect(ranks({ days: ['2'] })).toEqual([1]);
    expect(ranks({ days: ['3'] })).toEqual([1]);
    expect(ranks({ days: ['1'] })).toEqual([2, 3]);
  });
  it('counts what each value would give', () => {
    const want = { ...F.none(), rating: ['8'], status: ['open'] };
    expect(finder.counts(want, 'rating')).toEqual({ 3: 1, 8: 1, none: 1 });
  });
  it('names the filter to remove when nothing fits', () => {
    expect(finder.loosen({ ...F.none(), rating: ['8'], status: ['closed'] })?.n).toBe(1);
    expect(finder.loosen(F.none())).toBe(null);
  });
  it('writes the address and reads it back, and ignores values that do not exist', () => {
    const want = {
      q: 'Peñablanca',
      days: ['1', '3'],
      rating: ['7', 'none'],
      level: ['beginner'],
      status: ['open'],
      sort: 'easy',
    };
    expect(F.read(F.write(want))).toEqual(want);
    expect(F.write(F.none())).toBe('');
    expect(F.read('rating=77.5.x&days=9&status=')).toEqual({ ...F.none(), rating: ['5'] });
  });
});

describe('hikes data', () => {
  run('akyat/data/akyat.js');
  const hikes = window.TOPIC_DATA!;
  const texts: Record<string, Text> = {};
  window.Kapuluan!.hike = (id, text) => (texts[id] = text);
  hikes.forEach((h) => run(`akyat/data/hikes/${h.id}.js`));
  run('akyat/data/guide.js');

  it('has ranks with no gap, and one page for each hike', () => {
    expect(hikes.length).toBeGreaterThan(0);
    expect(hikes.map((h) => h.rank)).toEqual(hikes.map((_, i) => i + 1));
    expect(readdirSync(resolve(root, 'akyat/data/hikes')).length).toBe(hikes.length);
    expect(Object.keys(texts).sort()).toEqual(hikes.map((h) => h.id).sort());
  });
  it('has no invented test data', () => {
    expect(hikes.filter((h) => /sample/i.test(h.name + h.id)).map((h) => h.id)).toEqual([]);
  });
  it('cites only sources that exist', () => {
    const bad = hikes.filter(({ id }) => {
      const t = texts[id];
      const cited = [
        t.status,
        ...[t.rules, t.fees, t.organizers, t.warnings].flatMap((x) => x ?? []),
      ];
      return !t.sources.length || cited.some((c) => c.source != null && !t.sources[c.source]);
    });
    expect(bad.map((h) => h.id)).toEqual([]);
  });
  it('gives the group of its rating to each marker', () => {
    const group = (r: number | null) =>
      r == null ? 'none' : r < 4 ? 'low' : r < 7 ? 'mid' : 'high';
    expect(hikes.filter((h) => h.category !== group(h.rating)).map((h) => h.id)).toEqual([]);
  });
  it('links only to trails that exist', () => {
    run('landas/data/landas.js');
    const trails = window.TOPIC_DATA!.map((t) => `#rizal/landas/${t.id}`);
    expect(hikes.filter((h) => h.trail && !trails.includes(h.trail.to)).map((h) => h.id)).toEqual(
      [],
    );
    expect(existsSync(resolve(root, 'bases/rizal/base.js'))).toBe(true);
  });
  it('has a guide with sources', () => {
    const { sections, sources } = window.Kapuluan!.hikeGuide;
    expect(sections.length).toBeGreaterThan(3);
    expect(sources.length).toBeGreaterThan(0);
  });
});

describe('hikes level, trip length and sort', () => {
  it('puts each rated hike in one level, from the difficulty number', () => {
    expect(ranks({ level: ['beginner'] })).toEqual([2, 3]);
    expect(ranks({ level: ['experienced'] })).toEqual([1]);
    expect(ranks({ level: ['intermediate'] })).toEqual([]);
    expect(ranks({ level: ['beginner', 'experienced'] })).toEqual([1, 2, 3]);
  });
  it('sorts by difficulty and by days, and puts unknown values last', () => {
    expect(ranks({ sort: 'easy' })).toEqual([2, 3, 1, 4]);
    expect(ranks({ sort: 'hard' })).toEqual([1, 2, 3, 4]);
    expect(ranks({ sort: 'short' })).toEqual([2, 3, 1, 4]);
    expect(ranks({ sort: 'long' })).toEqual([1, 2, 3, 4]);
    expect(ranks({ sort: 'nonsense' })).toEqual([1, 2, 3, 4]);
  });
  it('keeps the sort and the level in the address, and ignores a wrong value', () => {
    const want = { ...F.none(), level: ['beginner'], sort: 'hard' };
    expect(F.write(want)).toBe('level=beginner&sort=hard');
    expect(F.read('level=beginner&sort=hard')).toEqual(want);
    expect(F.read('level=expert&sort=zzz')).toEqual(F.none());
  });
});
