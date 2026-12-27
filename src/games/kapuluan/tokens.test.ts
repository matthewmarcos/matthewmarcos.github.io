import { describe, it, expect } from 'vitest';
import css from '../../../public/kapuluan/ui/tokens.css?raw';

const colour = (name: string) => css.match(new RegExp(`--color-${name}: (#[0-9a-f]{6});`))?.[1];
const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [light(a), light(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

const PAPER = ['bg', 'surface', 'surface-raised', 'accent-soft'];
const WOOD = ['wood', 'wood-raised'];
const pairs: [string, string, number][] = [
  ...PAPER.flatMap((b): [string, string, number][] => [
    ['ink', b, 4.5],
    ['ink-muted', b, 4.5],
    ['accent-ink', b, 4.5],
    ['focus', b, 3],
  ]),
  ['line-strong', 'bg', 3],
  ['line-strong', 'surface', 3],
  ['bad', 'bg', 4.5],
  ['on-accent', 'accent', 4.5],
  ...WOOD.flatMap((b): [string, string, number][] => [
    ['on-wood', b, 4.5],
    ['on-wood-muted', b, 4.5],
    ['accent', b, 3],
    ['focus-wood', b, 3],
    ['wood-line-strong', b, 3],
  ]),
];

describe('Kapuluan colour contrast', () => {
  it.each(pairs)('%s on %s is at least %s to 1', (fg, bg, min) => {
    expect(ratio(colour(fg)!, colour(bg)!)).toBeGreaterThanOrEqual(min);
  });
});
