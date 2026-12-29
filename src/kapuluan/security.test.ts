// The Kapuluan pages load only their own files and Wikimedia photos, and run no inline scripts.
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';

const root = resolve(process.cwd(), 'public/kapuluan');
const read = (file: string) => readFileSync(resolve(root, file), 'utf8');
const PHOTO_HOSTS = ['https://thumb.wikimedia.org', 'https://upload.wikimedia.org'];

describe.each(['index.html', 'credits.html', 'quiz/index.html'])('%s', (file) => {
  const html = read(file);
  const policy = /http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html)?.[1] ?? '';
  const rules = Object.fromEntries(
    policy.split(';').map((r) => {
      const [name, ...values] = r.trim().split(/\s+/);
      return [name, values];
    }),
  );

  it('has a policy that names each source', () => {
    expect(rules['default-src']).toEqual(["'none'"]);
    expect(rules['script-src']).toEqual(["'self'"]);
    expect(rules['style-src']).toEqual(["'self'"]);
    expect(rules['base-uri']).toEqual(["'none'"]);
    expect(rules['form-action']).toEqual(["'none'"]);
    const hosts = Object.values(rules)
      .flat()
      .filter((v) => v.includes('.') || v.includes('*'));
    expect(hosts.filter((h) => !PHOTO_HOSTS.includes(h))).toEqual([]);
    expect(html).toContain('<meta name="referrer" content="strict-origin-when-cross-origin">');
  });

  it('puts the policy before the first script and style', () => {
    expect(html.indexOf('Content-Security-Policy')).toBeLessThan(html.search(/<(script|link)/));
  });

  it('has no inline script, inline event or outside script', () => {
    const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
    expect(scripts.length).toBeGreaterThan(0);
    for (const [, attrs, body] of scripts) {
      expect(attrs).toMatch(/src="(?!https?:|\/\/)[^"]+"/);
      expect(body).toBe('');
    }
    expect(html).not.toMatch(/<style|<[^>]+\son[a-z]+=/);
  });
});

describe('links and photos', () => {
  it('opens each outside page with rel="noopener"', () => {
    const files = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter(
      (f) => /\.(js|html)$/.test(f) && !f.includes('vendor'),
    );
    const bad = files.flatMap((f) =>
      read(f)
        .split('\n')
        .filter((line) => /target="_blank"(?! rel="noopener")/.test(line))
        .map((line) => `${f}: ${line.slice(0, 80)}`),
    );
    expect(bad).toEqual([]);
  });

  it('takes photos only from the hosts in the policy', () => {
    type Photo = { small: string; big: string; more?: Photo[] };
    const window: { PH_PHOTOS?: Record<string, Photo> } = {};
    runInNewContext(read('engine/data/photos.js'), { window });
    const urls = Object.values(window.PH_PHOTOS ?? {})
      .flatMap((p) => [p, ...(p.more ?? [])])
      .flatMap((p) => [p.small, p.big]);
    expect(urls.length).toBeGreaterThan(0);
    expect(urls.filter((u) => !PHOTO_HOSTS.includes(new URL(u).origin))).toEqual([]);
  });
});
