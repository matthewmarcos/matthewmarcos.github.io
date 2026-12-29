// Checks the packed ground files in public/kapuluan with the code that the page uses to read them.
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInThisContext } from 'node:vm';

const root = resolve(process.cwd(), 'public/kapuluan');
const win = globalThis as unknown as Record<string, never>;
const load = (file: string) => runInThisContext(readFileSync(resolve(root, file), 'utf8'));
Object.assign(globalThis, { window: globalThis });
['engine/unpack.js', 'engine/kit.js', 'engine/registry.js'].forEach(load);
readdirSync(resolve(root, 'bases')).forEach((slug) => load(`bases/${slug}/base.js`));

type Terrain = { w: number; h: number; x0: number; z0: number; cell: number; maxLand: number };
type Outlines = { grid: number; data: string };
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
  soft?: FileRef;
};
type Region = { id: string; label: [number, number]; rings: number[][] };
const K = win.Kapuluan as unknown as {
  bases: Base[];
  kit: {
    decodeTerrain: (t: Terrain) => { elev: Uint16Array; plane: Uint8Array };
    decodeRegions: (r: Outlines) => Region[];
    refine: (p: number[], tris: number[], maxEdge: number, passes: number) => number[];
    evenOut: (p: number[], tris: number[]) => number[];
    heightReader: (t: Terrain, elev: Uint16Array) => (x: number, z: number) => number;
    inside: (ring: number[], x: number, z: number) => boolean;
    plane: (b: Base) => { lonX: (v: number) => number; latZ: (v: number) => number };
  };
};

// The second plane is sea depth (regions) or water (photo): 0 on land, high at sea.
const SEA: Record<string, [number, number][]> = {
  philippines: [
    [118.5, 14.5],
    [120.5, 8.5],
    [126.5, 14],
  ], // West Philippine Sea, Sulu Sea, Philippine Sea
  'metro-manila': [
    [120.8, 14.5],
    [121.2, 14.35],
  ], // Manila Bay, Laguna de Bay
  rizal: [
    [121.2, 14.35],
    [121.28, 14.4],
  ], // Laguna de Bay, west and east of Talim Island
  siargao: [
    [125.88, 9.95],
    [126.19, 9.95],
  ], // the sea west and east of the island
  boracay: [
    [121.89, 12.0],
    [121.97, 11.96],
  ], // the sea west and east of Boracay
  corregidor: [
    [120.6, 14.4],
    [120.57, 14.355],
  ], // the bay inside the tail and the sea to the south
};
const LAND: Record<string, [number, number][]> = {
  philippines: [
    [121, 16.8],
    [125, 7.8],
  ], // the Cordilleras, Mindanao
  'metro-manila': [
    [121.05, 14.65],
    [121.0, 14.4],
  ], // Quezon City, Las Piñas
  rizal: [
    [121.3, 14.7],
    [121.45, 14.6],
  ], // the Sierra Madre
  siargao: [
    [126.06, 9.92],
    [126.1, 9.82],
  ], // the middle of the island
  boracay: [
    [121.9295, 11.962],
    [121.915, 11.975],
  ], // Balabag and the north
  corregidor: [
    [120.575, 14.38],
    [120.585, 14.385],
  ], // Topside
};

describe.each(K.bases)('ground of $slug', (base) => {
  const files = [base.terrain, base.regions, base.soft].filter((f) => f !== undefined);
  files.forEach((f) => load(f.file));
  const soft =
    base.soft && (win[base.soft.name] as unknown as { terrain: Terrain; regions?: Outlines });
  const heights = [win[base.terrain.name] as unknown as Terrain, ...(soft ? [soft.terrain] : [])];
  const { lonX, latZ } = K.kit.plane(base);

  it.each(heights)('has heights that decode to land and sea in the right places', (T) => {
    const { elev, plane } = K.kit.decodeTerrain(T);
    expect(elev.length).toBe(T.w * T.h);
    expect(plane.length).toBe(base.ground === 'photo' ? T.w * T.h : (T.w * T.h) / 4);
    const top = elev.reduce((m, v) => Math.max(m, v), 0);
    expect(top).toBeGreaterThan(T.maxLand * 0.95);
    expect(top).toBeLessThanOrEqual(T.maxLand);
    const w = Math.sqrt((plane.length * T.w) / T.h);
    const cell = (T.cell * T.w) / w;
    const at = ([lon, lat]: [number, number]) =>
      plane[Math.floor((latZ(lat) - T.z0) / cell) * w + Math.floor((lonX(lon) - T.x0) / cell)];
    expect(Math.min(...SEA[base.slug].map(at))).toBeGreaterThan(100);
    expect(Math.max(...LAND[base.slug].map(at))).toBeLessThan(8);
  });
  it.runIf(soft)('has soft heights near the sharp ones', () => {
    const [sharp, first] = heights.map((T) => K.kit.decodeTerrain(T).elev);
    const [T, F] = heights;
    const height = K.kit.heightReader(F, first);
    let sum = 0;
    let land = 0;
    sharp.forEach((v, i) => {
      if (!v) return;
      const x = T.x0 + ((i % T.w) + 0.5) * T.cell;
      const z = T.z0 + (Math.floor(i / T.w) + 0.5) * T.cell;
      sum += (v - height(x, z)) ** 2;
      land++;
    });
    expect(Math.sqrt(sum / land)).toBeLessThan(40); // metres
  });
  it.runIf(base.regions)('has region rings inside its area, each around its own label', () => {
    const { west, south, east, north } = base.area;
    for (const data of [win[base.regions!.name] as unknown as Outlines, soft!.regions!]) {
      const regions = K.kit.decodeRegions(data);
      expect(regions.length).toBe(18);
      for (const ring of regions.flatMap((r) => r.rings)) {
        const xs = ring.filter((_, k) => k % 2 === 0);
        const zs = ring.filter((_, k) => k % 2 === 1);
        expect(Math.min(...xs)).toBeGreaterThan(lonX(west));
        expect(Math.max(...xs)).toBeLessThan(lonX(east));
        expect(Math.min(...zs)).toBeGreaterThan(latZ(north));
        expect(Math.max(...zs)).toBeLessThan(latZ(south));
      }
      for (const { rings, label } of regions)
        expect(rings.some((p) => K.kit.inside(p, ...label))).toBe(true);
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

describe('evenOut', () => {
  it('turns a long shared edge and keeps the area', () => {
    const P = [0, 0, 10, -1, 20, 0, 10, 1];
    const tris = K.kit.evenOut(P, [0, 1, 2, 0, 2, 3]);
    const area = (t: number) => {
      const [ax, az, bx, bz, cx, cz] = tris
        .slice(t, t + 3)
        .flatMap((v) => [P[2 * v], P[2 * v + 1]]);
      return ((bx - ax) * (cz - az) - (bz - az) * (cx - ax)) / 2;
    };
    expect([area(0), area(3)]).toEqual([10, 10]);
    expect(
      [0, 3].every((t) => tris.slice(t, t + 3).filter((v) => v === 1 || v === 3).length === 2),
    ).toBe(true); // both use the short edge
  });
});
