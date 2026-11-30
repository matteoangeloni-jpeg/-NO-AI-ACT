import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SITE_LANGUAGE_CODES } from './lib-inventory';
// @ts-expect-error Shared ESM inventory.
import { routeGroups } from '../src/site/route-inventory.mjs';

const root = resolve(__dirname, '..');
const read = (path: string) => readFileSync(resolve(root, path), 'utf8');
const main = (html: string) => html.split('<main')[1]?.split('</main>')[0] ?? '';

const PRIORITY_ARTICLES = [
  'fria-ai-act-valutazione-diritti-fondamentali/index.html',
  'deepfake-e-trasparenza/index.html',
  'obblighi-trasparenza-ai-act/index.html',
  'pratiche-vietate-ai-act/index.html',
  'guida-ai-act/index.html',
  'en/fria-ai-act-fundamental-rights-impact-assessment/index.html',
  'en/deepfakes-and-transparency/index.html',
  'en/prohibited-ai-practices/index.html',
  'en/transparency-obligations/index.html',
  'en/eu-ai-act-guide/index.html',
  'en/ai-literacy/index.html',
  'de/ki-verordnung-leitfaden/index.html'
] as const;

const jsonLd = (html: string) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map(([, body]) => JSON.parse(body));

describe('Search Console priority clusters', () => {
  it('identifies the responsible author consistently in metadata and Article schema', () => {
    for (const file of PRIORITY_ARTICLES) {
      const html = read(file);
      expect(html, file).toContain('<meta name="author" content="Matteo Angeloni"');
      const article = jsonLd(html).find((entry) => entry['@type'] === 'Article');
      expect(article, `${file}: Article JSON-LD`).toBeDefined();
      expect(article.author?.name, file).toBe('Matteo Angeloni');
      expect(article.author?.url, file).toMatch(/\/matteo-angeloni\/$/);
      expect(article.mainEntityOfPage, file).toMatch(/^https:\/\/www\.no-ai-act\.eu\//);
      expect(article.dateModified?.startsWith(JSON.parse(read('release.config.json')).contentLastReviewed), file).toBe(true);
    }
  });

  it('keeps the IT and EN hub pages connected to every priority cluster', () => {
    const it = read('guida-ai-act/index.html');
    const en = read('en/eu-ai-act-guide/index.html');
    for (const route of [
      'fria-ai-act-valutazione-diritti-fondamentali/',
      'deepfake-e-trasparenza/',
      'pratiche-vietate-ai-act/',
      'obblighi-trasparenza-ai-act/'
    ]) expect(it, route).toContain(route);
    for (const route of [
      'fria-ai-act-fundamental-rights-impact-assessment/',
      'deepfakes-and-transparency/',
      'prohibited-ai-practices/',
      'transparency-obligations/'
    ]) expect(en, route).toContain(route);
  });

  it('preserves the query-specific answers that earned Search Console impressions', () => {
    expect(read('pratiche-vietate-ai-act/index.html')).toContain("inferire le emozioni degli studenti");
    expect(read('en/prohibited-ai-practices/index.html')).toContain('Emotion recognition in schools and workplaces');
    expect(read('obblighi-trasparenza-ai-act/index.html')).toMatch(/articolo 50/i);
    expect(read('en/transparency-obligations/index.html')).toMatch(/Article 50/i);
    expect(read('fria-ai-act-valutazione-diritti-fondamentali/index.html')).toContain('FRIA in sintesi');
  });

  // Until v5.3.0 the German guide was a hand-reviewed document kept in
  // src/site/eu-editorial-overrides.mjs, and this test pinned three of its
  // sentences. The English guide was then rewritten and every language is now
  // generated from it, so those sentences describe a page that no longer
  // exists. What matters for the Omnibus and summary intent is checked on all
  // seven guides instead — including that the amendment keeps its proper name,
  // which five languages had translated ("der digitale Omnibus", "el Omnibus
  // Digital", "de digitale omnibus"), leaving the reader nothing to search for.
  it('keeps every guide useful for summary and Omnibus intent', () => {
    const guida = routeGroups(JSON.parse(read('scripts/seo/routes.config.json')))
      .find((group: Record<string, string>) => group.en === 'en/eu-ai-act-guide');
    expect(guida, 'the guide route group').toBeDefined();
    const sezioni = (html: string) => (main(html).match(/<h2/g) ?? []).length;
    const inglese = read('en/eu-ai-act-guide/index.html');
    for (const lang of SITE_LANGUAGE_CODES) {
      const route = guida![lang];
      expect(route, lang).toBeTruthy();
      const html = read(`${route}/index.html`);
      expect(main(html), `${lang}: Digital Omnibus by name`).toContain('Digital Omnibus');
      expect(main(html), `${lang}: the amending regulation`).toContain('2026/1744');
      expect(main(html), `${lang}: link to the official text`).toContain('eur-lex.europa.eu/eli/reg/2024/1689');
      expect(sezioni(html), `${lang}: same sections as the English guide`).toBe(sezioni(inglese));
    }
  });
});
