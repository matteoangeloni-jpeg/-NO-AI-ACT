import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SITE_LANGUAGE_CODES as LANGUAGE_CODES, INVENTORY_DIRS } from './lib-inventory';
// Importing the audit module runs the full route analysis at collection time.
// @ts-expect-error — plain ESM script without type declarations
import { result, toCsv } from '../scripts/seo/audit-routes.mjs';

/**
 * SEO INDEXABILITY SYSTEM GUARD.
 *
 * scripts/seo/routes.config.json is the single source of truth for IT⇄EN route
 * pairs; scripts/seo/audit-routes.mjs derives the full indexability matrix from
 * it. This suite makes the audit a merge gate and pins the config to the real
 * sitemap inventory, so a route can never be added in one place only.
 */

const root = resolve(__dirname, '..');
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');
const cfg = JSON.parse(read('scripts/seo/routes.config.json'));
const SITE = cfg.site as string;
const urlOf = (d: string) => (d === '' ? SITE : `${SITE}${d}/`);

describe('route audit — no critical indexability defects', () => {
  it('the audit reports zero critical defects', () => {
    expect(result.critical, result.critical.join('\n')).toEqual([]);
  });

  it('audits the full public universe (matches every language sitemap exactly)', () => {
    // I SITEMAP SI DERIVANO DALLE LINGUE PUBBLICATE. Nominarne due a mano
    // faceva fallire questo controllo il giorno della terza lingua, su una
    // pagina che era stata aggiunta correttamente.
    const locs = LANGUAGE_CODES.map((l) => read(`public/sitemap-${l}.xml`))
      .flatMap((sm) => [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, l]) => l));
    const audited = result.rows.map((r: { route: string }) => r.route);
    expect(new Set(audited)).toEqual(new Set(locs));
    expect(audited.length).toBe(locs.length);
  });

  it('every route row is indexable with a self canonical and one sitemap', () => {
    for (const r of result.rows) {
      expect(r.indexable, r.route).toBe('yes');
      expect(r.canonical, r.route).toBe('self');
      expect(r.sitemap, r.route).toMatch(new RegExp(`^sitemap-(${LANGUAGE_CODES.join('|')})$`));
      expect(r.brokenLinks, r.route).toBe(0);
    }
  });
});

describe('routes.config.json — the pair source of truth stays coherent', () => {
  it('every pair member exists and pair dirs are unique', () => {
    const dirs = INVENTORY_DIRS;
    expect(new Set(dirs).size).toBe(dirs.length);
    for (const d of dirs) {
      const f = d === '' ? 'index.html' : `${d}/index.html`;
      expect(existsSync(resolve(root, f)), f).toBe(true);
    }
  });

  it('IT members are IT routes and EN members live under /en/', () => {
    for (const p of cfg.pairs) {
      expect(p.it === '' || !p.it.startsWith('en'), p.it).toBe(true);
      expect(p.en === 'en' || p.en.startsWith('en/'), p.en).toBe(true);
    }
    for (const d of cfg.enOnly) expect(d.startsWith('en/'), d).toBe(true);
  });

  it('x-default always points at the IT member (or self for en-only)', () => {
    for (const p of cfg.pairs) {
      for (const d of [p.it, p.en]) {
        const html = read(d === '' ? 'index.html' : `${d}/index.html`);
        expect(html, d).toContain(`hreflang="x-default" href="${urlOf(p.it)}"`);
      }
    }
    for (const d of cfg.enOnly) {
      const html = read(`${d}/index.html`);
      expect(html, d).toContain(`hreflang="x-default" href="${urlOf(d)}"`);
    }
  });

  it('il cambio lingua offre ogni lingua pubblicata, e ognuna la propria pagina', () => {
    // ERA UN INTERRUTTORE A DUE, ED E' DIVENTATO UNA BARRA A SETTE. Si
    // pretendeva esattamente UN collegamento `class="nav-lang"` verso l'altra
    // lingua: la regola descriveva il sito di quando le lingue erano due, e
    // con sette bocciava ogni pagina — cioe' accusava il selettore di essere
    // completo. La proprieta' che conta e' rimasta la stessa: da una pagina si
    // raggiunge la STESSA pagina nelle altre lingue, non la loro home.
    const LINGUE = Object.keys(cfg.pairs[0]).filter((k) => k !== 'enOnly');
    for (const p of cfg.pairs) {
      for (const lang of LINGUE) {
        const d = p[lang] as string | undefined;
        if (d === undefined) continue;
        const html = read(d === '' ? 'index.html' : `${d}/index.html`);
        const i = html.indexOf('class="locale-links"');
        expect(i, `${d}: nessun selettore di lingua`).toBeGreaterThan(-1);
        const barra = html.slice(i, html.indexOf('</nav>', i));
        for (const altra of LINGUE) {
          const meta = p[altra] as string | undefined;
          if (meta === undefined) continue;
          const atteso = `href="/${meta}${meta === '' ? '' : '/'}"`;
          expect(barra.includes(atteso), `${d}: il selettore non porta alla versione ${altra}`).toBe(true);
        }
      }
    }
  });
});

describe('committed inventory CSV stays in sync with the audit', () => {
  it('docs/SEO_ROUTE_INVENTORY.csv matches a fresh audit (regenerate with npm run audit:seo -- --write)', () => {
    const committed = read('docs/SEO_ROUTE_INVENTORY.csv');
    // lastUpdate (git dates) naturally moves with commits — compare the stable columns.
    const stable = (csv: string) => csv.trim().split('\n')
      .map((line) => line.split(',').slice(0, 7).join(','));
    expect(stable(committed)).toEqual(stable(toCsv()));
  });
});

describe('CI wiring — the audit is a real merge gate', () => {
  it('package.json exposes audit:seo and the deploy workflow runs it', () => {
    const pkg = JSON.parse(read('package.json'));
    expect(pkg.scripts['audit:seo']).toBe('node scripts/seo/audit-routes.mjs');
    expect(read('.github/workflows/deploy.yml')).toContain('npm run audit:seo');
  });
});

describe('structured data hygiene (site-wide)', () => {
  it('no shipped page references the nonexistent /assets/logo.svg', () => {
    for (const r of result.rows) {
      const d = r.route.slice(SITE.length).replace(/\/$/, '');
      const html = read(d === '' ? 'index.html' : `${d}/index.html`);
      expect(html, r.route).not.toContain('assets/logo.svg');
    }
    expect(existsSync(resolve(root, 'favicon.svg'))).toBe(true);
  });
});
