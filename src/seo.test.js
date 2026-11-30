// @vitest-environment node
import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contactChannels } from '@/data/contact.js';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');

describe('SEO e íconos (RNF-04, RNF-07)', () => {
  it('el JSON-LD Person es JSON válido y sus perfiles coinciden con src/data/contact.js', () => {
    const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    expect(match, 'falta el bloque JSON-LD').not.toBeNull();
    const data = JSON.parse(match[1]);
    expect(data['@type']).toBe('Person');
    expect(data.name).toBe('Hansel Hernandez');

    const profiles = contactChannels.filter((c) => c.external).map((c) => c.href);
    expect(data.sameAs).toEqual(profiles);
    const email = contactChannels.find((c) => c.id === 'email');
    expect(data.email).toBe(email.href);
  });

  it.each(['favicon.png', 'favicon-32.png', 'apple-touch-icon.png'])(
    'public/%s existe, está enlazado y pesa < 64 KB',
    (file) => {
      const url = new URL(`public/${file}`, root);
      expect(existsSync(url)).toBe(true);
      expect(statSync(url).size).toBeLessThan(64 * 1024);
      expect(html).toContain(`href="/${file}"`);
    },
  );

  it('robots.txt permite el rastreo', () => {
    const robots = readFileSync(new URL('public/robots.txt', root), 'utf8');
    expect(robots).toMatch(/User-agent: \*\s+Allow: \//);
  });
});
