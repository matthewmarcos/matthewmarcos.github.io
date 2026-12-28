// Checks the trail data of Landas, which tools/kapuluan/build_trails.py makes.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';

type Trail = {
  id: string;
  name: string;
  length: number;
  profile: number[];
  know: string[];
  map: string;
  stops: { name: string; kind: string; km: number; m: number; lon: number; lat: number }[];
  shape: { parts: [number, number][][] };
};
const win: { TOPIC_DATA?: Trail[] } = {};
runInNewContext(
  readFileSync(resolve(process.cwd(), 'public/kapuluan/landas/data/landas.js'), 'utf8'),
  { window: win },
);
const km = (a: number[], b: number[]) =>
  Math.hypot((a[0] - b[0]) * 111.195 * Math.cos((14.65 * Math.PI) / 180), (a[1] - b[1]) * 111.195);

describe.each(win.TOPIC_DATA!)('trail $id', (trail) => {
  const line = trail.shape.parts[0];
  it('is one line with no gap, as long as it says', () => {
    const steps = line.slice(1).map((p, i) => km(p, line[i]));
    expect(Math.max(...steps)).toBeLessThan(0.4);
    const sum = steps.reduce((a, b) => a + b, 0);
    expect(Math.abs(sum - trail.length)).toBeLessThan(0.05);
  });
  it('has its stops on the line, in order, with one start and one top', () => {
    const far = trail.stops.filter(
      (s) => Math.min(...line.map((p) => km(p, [s.lon, s.lat]))) > 0.01,
    );
    expect(far).toEqual([]);
    const order = trail.stops.map((s) => s.km);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(trail.stops.filter((s) => s.kind === 'start').length).toBe(1);
    expect(trail.stops.filter((s) => s.kind === 'summit').length).toBe(1);
  });
  it('has a profile that agrees with its stops', () => {
    const cells = trail.profile.length - 1;
    const at = (x: number) => trail.profile[Math.round((x / trail.length) * cells)];
    expect(trail.stops.filter((s) => Math.abs(at(s.km) - s.m) > 45).map((s) => s.name)).toEqual([]);
  });
  it('tells a hiker to ask first', () => {
    expect(trail.know.join(' ')).toContain('Tanay Tourism Office');
    expect(trail.map).toContain('Do not use this map for navigation');
  });
});
