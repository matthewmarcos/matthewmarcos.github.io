// Checks the Kapuluan definitions and data files in public/kapuluan without a browser.
// The files are plain scripts that write to `window`, so each one runs in a small sandbox here.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createContext, runInContext } from 'node:vm';

const root = resolve(process.cwd(), 'public/kapuluan');
type Item = {
  id: string;
  name: string;
  lon: number;
  lat: number;
  category: string;
  sources?: { url: string }[];
  wiki?: string;
};
type FileRef = { file: string; name: string };
type Base = {
  slug: string;
  ground: string;
  area: Record<'west' | 'south' | 'east' | 'north', number>;
  camera: { start: number; min: number; max: number };
  terrain: FileRef;
  regions?: FileRef;
  pictures?: FileRef[];
};
type Overlay = { slug: string; bases: string[]; mode: string; data: string };
type Credit = { name: string; line?: object; bases?: string[] };

function sandbox() {
  const win: Record<string, unknown> = {};
  win.window = win;
  const context = createContext(win);
  const load = (file: string) => runInContext(readFileSync(resolve(root, file), 'utf8'), context);
  return { win, load };
}

const page = readFileSync(resolve(root, 'index.html'), 'utf8');
const scripts = [...page.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
const { win, load } = sandbox();
scripts.filter((s) => /kit|registry|credits|base\.js|topic\.js/.test(s)).forEach(load);
const K = win.Kapuluan as {
  bases: Base[];
  overlays: Overlay[];
  parseHash: (h: string) => object;
  hashFor: (s: { base: string; overlay: string; item?: string; query?: string }) => string;
  CREDITS: { items: Credit[] }[];
  kit: { plain: (s: string) => string };
};

describe('kapuluan page', () => {
  it('lists only scripts that exist', () => {
    expect(scripts.filter((s) => !existsSync(resolve(root, s)))).toEqual([]);
  });
});

describe.each(K.bases)('base map $slug', (base) => {
  it('names files that exist', () => {
    const files = [base.terrain, base.regions, ...(base.pictures ?? [])].filter(Boolean);
    expect(files.filter((f) => !existsSync(resolve(root, f!.file)))).toEqual([]);
    expect(existsSync(resolve(root, `engine/grounds/${base.ground}.js`))).toBe(true);
  });
  it('has a sensible area and camera', () => {
    expect(base.area.west).toBeLessThan(base.area.east);
    expect(base.area.south).toBeLessThan(base.area.north);
    expect(base.camera.min).toBeLessThan(base.camera.start);
    expect(base.camera.start).toBeLessThanOrEqual(base.camera.max);
  });
  it('has an overlay and a credit line', () => {
    expect(K.overlays.some((o) => o.bases.includes(base.slug))).toBe(true);
    const credits = K.CREDITS.flatMap((g) => g.items).filter((c) => c.line);
    expect(credits.some((c) => c.bases?.includes(base.slug))).toBe(true);
  });
});

describe.each(K.overlays)('overlay $slug', (overlay) => {
  it('names base maps, a mode and a data file that exist', () => {
    const known = K.bases.map((b) => b.slug);
    expect(overlay.bases.filter((b) => !known.includes(b))).toEqual([]);
    expect(existsSync(resolve(root, `engine/modes/${overlay.mode}.js`))).toBe(true);
    expect(existsSync(resolve(root, overlay.data))).toBe(true);
  });
  it('has unique items with a category and a source, and content on each base map', () => {
    const box = sandbox();
    box.load(overlay.data);
    const items = box.win.TOPIC_DATA as Item[] | undefined;
    if (!items) return; // Lasa keeps its dishes by region
    const topic = box.win.TOPIC as { categories: { id: string }[] };
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
    const cats = topic.categories.map((c) => c.id);
    expect(items.filter((i) => !cats.includes(i.category)).map((i) => i.id)).toEqual([]);
    expect(items.filter((i) => !i.sources?.length).map((i) => i.id)).toEqual([]);
    for (const base of K.bases.filter((b) => overlay.bases.includes(b.slug))) {
      const { west, south, east, north } = base.area;
      const inside = (i: Item) => i.lon > west && i.lon < east && i.lat > south && i.lat < north;
      expect(items.some(inside), `${overlay.slug} is empty on ${base.slug}`).toBe(true);
    }
  });
});

describe('kapuluan photos', () => {
  it('each have an author, a licence and a page', () => {
    const box = sandbox();
    box.load('engine/data/photos.js');
    type Photo = Record<'by' | 'license' | 'page' | 'small' | 'big', string> & { more?: Photo[] };
    const photos = Object.entries(box.win.PH_PHOTOS as Record<string, Photo>);
    expect(photos.length).toBeGreaterThan(0);
    const all = photos.flatMap(([title, p]) =>
      [p, ...(p.more ?? [])].map((x) => ({ title, ...x })),
    );
    const bad = all.filter((p) => !(p.by && p.license && p.page && p.small && p.big));
    expect(bad.map((p) => p.title)).toEqual([]);
    // the same photo two times in one gallery is a mistake
    expect(
      photos
        .filter(([, p]) => {
          const pages = [p, ...(p.more ?? [])].map((x) => x.page);
          return new Set(pages).size < pages.length;
        })
        .map(([title]) => title),
    ).toEqual([]);
  });
  it('each say what they show when a place has more than one', () => {
    const box = sandbox();
    box.load('engine/data/photos.js');
    type Photo = { more?: { alt?: string }[] };
    const photos = Object.entries(box.win.PH_PHOTOS as Record<string, Photo>);
    const bad = photos.filter(([, p]) => p.more?.some((x) => !x.alt));
    expect(photos.some(([, p]) => p.more)).toBe(true);
    expect(bad.map(([title]) => title)).toEqual([]);
  });
  it('have a gallery that loads only when a place needs it', () => {
    expect(scripts).not.toContain('ui/gallery.js');
    expect(page).not.toContain('gallery.css');
    for (const f of ['ui/gallery.js', 'ui/gallery.css'])
      expect(existsSync(resolve(root, f))).toBe(true);
  });
});

describe('kapuluan links and search', () => {
  it('keeps the old links and reads the new ones', () => {
    expect(K.parseHash('#bundok')).toEqual({ base: 'philippines', overlay: 'bundok' });
    expect(K.parseHash('#metro-manila/likha')).toEqual({ base: 'metro-manila', overlay: 'likha' });
    expect(K.parseHash('#metro-manila/lasa')).toEqual({
      base: 'metro-manila',
      overlay: 'kasaysayan',
    });
    expect(K.parseHash('')).toEqual({ base: 'philippines', overlay: 'lasa' });
    expect(K.hashFor({ base: 'philippines', overlay: 'lasa' })).toBe('#lasa');
  });
  it('reads and writes the open item and the filters of a list', () => {
    const rizal = { base: 'rizal', overlay: 'landas', item: 'irid' };
    const list = { base: 'philippines', overlay: 'akyat', query: 'days=1&q=a%3Fb' };
    expect(K.parseHash('#rizal/landas/irid')).toEqual(rizal);
    expect(K.hashFor(rizal)).toBe('#rizal/landas/irid');
    expect(K.parseHash('#akyat?days=1&q=a%3Fb')).toEqual(list);
    expect(K.hashFor(list)).toBe('#akyat?days=1&q=a%3Fb');
    expect(K.parseHash('#nothing/irid')).toEqual({ base: 'philippines', overlay: 'lasa' });
  });
  it('ignores accents', () => {
    expect(K.kit.plain('Dasmariñas')).toBe('dasmarinas');
  });
});
