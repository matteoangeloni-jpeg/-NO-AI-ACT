import { readFileSync, existsSync } from 'node:fs';
import { describe, it, expect } from 'vitest';

/**
 * Le rotte del press kit, una per lingua, dalla fonte unica delle rotte.
 * Erano sei scritte a mano e l'olandese non c'era: il kit arrivato per ultimo
 * era l'unico che nessuno controllava.
 */
const routeGroup: Record<string, string> = JSON.parse(readFileSync('scripts/seo/routes.config.json', 'utf8'))
  .pairs.find((p: Record<string, string>) => p.en === 'en/press-kit');
const pages = Object.values(routeGroup);
const version = JSON.parse(readFileSync('package.json', 'utf8')).version as string;
const releaseDate = JSON.parse(readFileSync('release.config.json', 'utf8')).releaseDate as string;
const screenshotVersion = JSON.parse(readFileSync('release.config.json', 'utf8')).pressScreenshotVersion ?? version;
const imageDirectory = `/assets/press/screenshots-v${version.split('.')[0]}/`;
describe('public press kit freshness', () => {
  for (const route of pages) it(`${route} describes the public release without stale privacy claims`, () => {
    const html = readFileSync(`${route}/index.html`, 'utf8');
    // Ogni kit dichiara la data del rilascio che descrive e porta la sezione
    // sullo stato del rilascio. La distinzione fra «prime tre lingue» e «le
    // altre» era posizionale: `pages.indexOf(route) < 3` smetteva di voler
    // dire qualcosa appena l'elenco cambiava ordine o lunghezza.
    expect(html, `${route}: data del rilascio`).toContain(releaseDate);
    expect(html, `${route}: sezione rilascio`).toContain('id="release-title"');
    expect(html).toContain('/game-statistics.html#');
    expect(html).toMatch(new RegExp(`<td>v?${version.replace(/\./g, '\\.')}</td>`));
    // Search/social descriptions and table captions must identify the same
    // current release as the factsheet; archived screenshot versions may differ.
    for (const [, description] of html.matchAll(/<meta (?:name="description"|property="og:description"|name="twitter:description") content="([^"]+)"/g)) {
      for (const [label] of description.matchAll(/NO AI ACT \d+(?:\.\d+){1,2}/g)) expect(label).toBe(`NO AI ACT ${version}`);
    }
    for (const [, captionVersion] of html.matchAll(/<caption>NO AI ACT (\d+(?:\.\d+){1,2})<\/caption>/g)) expect(captionVersion).toBe(version);
    expect(html).toContain('Global Privacy Control');
    expect(html).not.toMatch(/press candidate|candidate presse|Candidature presse|nessuna telemetria|no gameplay telemetry|ni télémétrie/);
    expect(html).toContain(`/assets/press/no-ai-act-v${screenshotVersion}-press-screenshots.zip`);
    const images = [...html.matchAll(new RegExp(`<img[^>]+src="(${imageDirectory}[^"]+)"`, 'g'))];
    expect(images).toHaveLength(10);
    for (const [, src] of images) expect(existsSync(`public${src}`)).toBe(true);
    expect(existsSync('public/assets/press/no-ai-act-v3.0-press-screenshots.zip')).toBe(true);
    expect(existsSync('public/assets/press/no-ai-act-v4.0.0-press-screenshots.zip')).toBe(true);
  });
  it('all six counterparts are linked and image language is disclosed', () => {
    for (const route of pages) {
      const html = readFileSync(`${route}/index.html`, 'utf8');
      for (const target of pages) expect(html).toContain(`https://www.no-ai-act.eu/${target}/`);
      expect(html, `${route}: lingua dell'interfaccia nelle immagini`).toMatch(/interfaccia italiana|Italian interface|interface italienne|italienisch\w* (?:Benutzer)?[Oo]berfläche|interfaz italiana|interface italiana|Italiaanse interface/);
      expect(html).toMatch(new RegExp(`(?:versione|version|Version|versión|versão|versie) ${screenshotVersion.replaceAll('.', '\\.')}`));
    }
  });
  it('the public logo is copied into the deployment and guarded', () => {
    expect(readFileSync('scripts/copy-notices.mjs', 'utf8')).toContain("'favicon.svg'");
    expect(readFileSync('scripts/ci/verify-dist.mjs', 'utf8')).toContain("'favicon.svg'");
  });
});
