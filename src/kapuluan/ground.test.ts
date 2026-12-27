// Checks the packed ground files in public/kapuluan with the code that the page uses to read them.
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInThisContext } from 'node:vm';

const root = resolve(process.cwd(), 'public/kapuluan');
const win = globalThis as unknown as Record<string, never>;
const load = (file: string) => runInThisContext(readFileSync(resolve(root, file), 'utf8'));
Object.assign(globalThis, { window: globalThis });
['engine/kit.js', 'engine/registry.js'].forEach(load);
readdirSync(resolve(root, 'bases')).forEach((slug) => load(`bases/${slug}/base.js`));

type Terrain = { w: number; h: number; maxLand: number };
type FileRef = { file: string; name: string };
type Place = { lon: number; lat: number };
type Base = {
  slug: string;
  ground: string;
  origin: Place;
  unitsPerKm: number;
  area: Record<'west' | 'south' | 'east' | 'north', number>;
  terrain: FileRef;
  regions?: FileRef;
};
const K = win.Kapuluan as unknown as {
  bases: Base[];
  kit: {
    decodeTerrain: (t: Terrain) => Promise<{ elev: Uint16Array; plane: Uint8Array }>;
    refine: (p: number[], tris: number[], maxEdge: number, passes: number) => number[];
    readRing: (steps: number[]) => number[];
    plane: (b: Base) => { lonX: (v: number) => number; latZ: (v: number) => number };
  };
};

describe.each(K.bases)('ground of $slug', (base) => {
  it('has heights that decode to the size and the highest point that the file names', async () => {
    load(base.terrain.file);
    const T = win[base.terrain.name] as unknown as Terrain;
    const { elev, plane } = await K.kit.decodeTerrain(T);
    expect(elev.length).toBe(T.w * T.h);
    expect(plane.length).toBe(base.ground === 'photo' ? T.w * T.h : (T.w * T.h) / 4);
    expect(elev.reduce((m, v) => Math.max(m, v), 0)).toBe(T.maxLand); // one wrong step moves all cells after it
  });
  it.runIf(base.regions)('has region rings inside its area', () => {
    load(base.regions!.file);
    const regions = win[base.regions!.name] as unknown as { polys: number[][] }[];
    const { lonX, latZ } = K.kit.plane(base);
    const { west, south, east, north } = base.area;
    for (const ring of regions.flatMap((r) => r.polys.map(K.kit.readRing))) {
      const xs = ring.filter((_, k) => k % 2 === 0);
      const zs = ring.filter((_, k) => k % 2 === 1);
      expect(Math.min(...xs)).toBeGreaterThan(lonX(west));
      expect(Math.max(...xs)).toBeLessThan(lonX(east));
      expect(Math.min(...zs)).toBeGreaterThan(latZ(north));
      expect(Math.max(...zs)).toBeLessThan(latZ(south));
    }
  });
});

describe('refine', () => {
  it('splits a square into short edges with no cracks', () => {
    const P = [0, 0, 10, 0, 10, 7, 0, 7];
    const tris = K.kit.refine(P, [0, 1, 2, 0, 2, 3], 2.5, 9);
    const uses = new Map<string, number>();
    let area = 0;
    for (let t = 0; t < tris.length; t += 3) {
      const [a, b, c] = tris.slice(t, t + 3);
      const [ax, az, bx, bz, cx, cz] = [a, b, c].flatMap((v) => [P[2 * v], P[2 * v + 1]]);
      area += ((bx - ax) * (cz - az) - (bz - az) * (cx - ax)) / 2;
      for (const [u, v] of [
        [a, b],
        [b, c],
        [c, a],
      ]) {
        expect(Math.hypot(P[2 * u] - P[2 * v], P[2 * u + 1] - P[2 * v + 1])).toBeLessThanOrEqual(
          2.5,
        );
        const key = [u, v].sort((x, y) => x - y).join();
        uses.set(key, (uses.get(key) ?? 0) + 1);
      }
    }
    expect(area).toBeCloseTo(70);
    const once = [...uses].filter(([, n]) => n === 1).map(([k]) => k.split(',').map(Number));
    const onRim = (v: number) => P[2 * v] % 10 === 0 || P[2 * v + 1] % 7 === 0;
    expect(once.flat().every(onRim)).toBe(true);
    expect(new Set(P.join(' ').match(/\S+ \S+/g)).size).toBe(P.length / 2); // no point twice
  });
});
