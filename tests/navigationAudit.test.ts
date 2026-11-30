import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { IT, EN, ALL_PUBLIC } from './helpers/publicRoutes';

const root = resolve(__dirname, '..');
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');


const file = (dir: string) => (dir === '' ? 'index.html' : `${dir}/index.html`);

/** Le lingue pubblicate, dai figli del sitemap index. */
const LINGUE = [...read('public/sitemap.xml').matchAll(/sitemap-([a-z]{2})\.xml/g)].map((m) => m[1]);
const isEn = (dir: string) => dir === 'en' || dir.startsWith('en/');

/** Resolve a relative/absolute href from a page dir to a repo file path, or null to skip. */
function resolveHref(dir: string, hrefRaw: string): string | null {
  if (/^(https?:|mailto:|tel:)/.test(hrefRaw)) return null;
  const href = hrefRaw.split('#')[0].split('?')[0];
  if (href === '') return null; // pure anchor / query
  let path: string;
  if (href.startsWith('/')) {
    // La barra finale va tolta: senza, `/educazione/` diventava
    // `educazione//index.html` e non corrispondeva a nessuna cartella nota.
    // Il ramo relativo scartava gia' i segmenti vuoti, quello assoluto no, e
    // la differenza si vedeva solo sulle pagine raggiunte UNICAMENTE da link
    // assoluti — cioe' quelle che stanno solo nel menu, le piu' fragili.
    path = href.slice(1).replace(/\/+$/, '');
  } else {
    const parts = dir === '' ? [] : dir.split('/');
    for (const seg of href.split('/')) {
      if (seg === '..') parts.pop();
      else if (seg === '.' || seg === '') continue;
      else parts.push(seg);
    }
    path = parts.join('/');
  }
  const lastSeg = path.split('/').pop() ?? '';
  const looksLikeDir = href.endsWith('/') || path === '' || !lastSeg.includes('.');
  return looksLikeDir ? (path === '' ? 'index.html' : `${path}/index.html`) : path;
}

/** Resolve an href to a public-page dir key (in ALL_PUBLIC), or null. */
function resolveToDir(dir: string, href: string): string | null {
  const p = resolveHref(dir, href);
  if (!p || !p.endsWith('index.html')) return null;
  return p === 'index.html' ? '' : p.slice(0, -'/index.html'.length);
}

function hrefs(dir: string): string[] {
  const html = read(file(dir));
  return [...html.matchAll(/href="([^"]+)"/g)].map(([, h]) => h);
}

// ============================ global navigation ============================

describe('global navigation — presence and content', () => {
  it('every public page carries the global site-nav with a language toggle', () => {
    for (const d of ALL_PUBLIC) {
      const html = read(file(d));
      expect(html, `${d}: site-nav`).toContain('class="site-nav"');
      // IL CAMBIO LINGUA NON E' PIU' UN INTERRUTTORE. Si pretendeva
      // `class="nav-lang"`, cioe' il collegamento singolo verso l'inglese di
      // quando le lingue erano due. Oggi sono sette e il cambio lingua e' la
      // barra `locale-links`, che le elenca tutte: pretendere la vecchia
      // classe bocciava la pagina proprio perche' il selettore era migliorato.
      expect(html, `${d}: selettore di lingua`).toContain('class="locale-links"');
      for (const lang of LINGUE) {
        expect(html, `${d}: il selettore non offre ${lang}`).toMatch(new RegExp(`hreflang="${lang === 'pt' ? 'pt-PT' : lang}"`));
      }
    }
  });

  it('ogni pagina mostra lo stesso menu della propria pagina d\'ingresso', () => {
    // I GRUPPI NON SI ELENCANO PIU' QUI. Erano due liste scritte a mano
    // («Risorse», «Aziende e PA»…) e il menu e' stato ridisegnato: i gruppi
    // ora sono Gioca, Impara, Docenti, AI Act, Organizzazioni. Le liste
    // bocciavano ogni pagina del sito per un cambiamento voluto, e non
    // avrebbero detto niente nel caso che conta davvero — UNA pagina con il
    // menu monco, mentre tutte le altre ce l'hanno intero.
    //
    // La proprieta' giusta e' il confronto: il menu di ogni pagina deve avere
    // gli stessi gruppi e le stesse destinazioni di quello della pagina
    // d'ingresso della sua lingua. Un gruppo rinominato passa; un gruppo
    // perso su una pagina sola, no.
    const menu = (d: string) => {
      const html = read(file(d));
      const nav = html.slice(html.indexOf('class="site-nav"'), html.indexOf('</nav>'));
      return {
        gruppi: [...nav.matchAll(/<button class="nav-sub-btn"[^>]*>([^<]+)</g)].map(([, g]) => g).sort(),
        mete: [...new Set([...nav.matchAll(/href="([^"]+)"/g)]
          .map(([, h]) => resolveToDir(d, h)).filter((x): x is string => x !== null))].sort()
      };
    };
    const atteso = { it: menu(''), en: menu('en') };
    for (const d of ALL_PUBLIC) {
      const rif = isEn(d) ? atteso.en : atteso.it;
      const mio = menu(d);
      expect(mio.gruppi, `${d}: gruppi del menu diversi dalla pagina d'ingresso`).toEqual(rif.gruppi);
      expect(mio.mete, `${d}: destinazioni del menu diverse dalla pagina d'ingresso`).toEqual(rif.mete);
    }
    expect(atteso.it.gruppi.length, 'la home non ha gruppi: il confronto non misura niente').toBeGreaterThan(2);
  });

  /**
   * IL PUBBLICO CHE NON È UNA CLASSE.
   *
   * Il menu aveva quattro gruppi e tutti parlavano a chi insegna o a chi
   * studia. Le pagine per chi un sistema di IA lo compra, lo mette in
   * servizio o deve risponderne — pubblica amministrazione, ruoli di
   * fornitore e utilizzatore, valutazione d'impatto, scadenze, IA nella
   * selezione del personale — esistevano tutte ed erano raggiungibili solo
   * dai collegamenti dentro il testo. Chi arriva cercando «obblighi AI Act
   * per le aziende» non le trovava guardando il menu.
   *
   * Le destinazioni si LEGGONO dal menu: se una voce cambia pagina, questo
   * controllo la segue invece di pinnare un elenco che invecchia.
   */
  it('chi lavora in azienda o in un ente ha un gruppo suo nel menu, su ogni pagina', () => {
    const attese = 4;
    for (const d of ALL_PUBLIC) {
      const html = read(file(d));
      const nav = html.slice(html.indexOf('class="site-nav"'), html.indexOf('</nav>'));
      // Il gruppo si riconosce dalla pagina che DEVE contenere, non da un id:
      // `sub-organizzazioni` non esiste piu' dopo la riprogettazione del menu,
      // e un id e' un dettaglio di generazione, mentre la pubblica
      // amministrazione nel menu e' la promessa al lettore.
      const pagina = isEn(d) ? 'en/ai-act-public-administration' : 'ai-act-pubblica-amministrazione';
      const liste = [...nav.matchAll(/<ul[^>]*id="topics-\d+"[\s\S]*?<\/ul>/g)].map(([g]) => g);
      const gruppo = liste.find((g) => g.includes(`/${pagina}/`)) ?? '';
      expect(gruppo, `${d}: nessun gruppo del menu porta alla pubblica amministrazione`).not.toBe('');
      const mete = [...gruppo.matchAll(/href="([^"]+)"/g)]
        .map(([, h]) => resolveToDir(d, h))
        .filter((t): t is string => t !== null);
      expect(mete.length, `${d}: il gruppo deve portare ad almeno ${attese} pagine`).toBeGreaterThanOrEqual(attese);
      for (const meta of mete) {
        expect(ALL_PUBLIC.includes(meta), `${d}: ${meta} non è una pagina pubblica`).toBe(true);
      }
      // e la pubblica amministrazione, che è la metà del pubblico, c'è sempre
      const pa = isEn(d) ? 'en/ai-act-public-administration' : 'ai-act-pubblica-amministrazione';
      expect(mete, `${d}: manca la pagina sulla pubblica amministrazione`).toContain(pa);
    }
  });

  it('the game is reachable from every public page (nav links to /play/)', () => {
    for (const d of ALL_PUBLIC) {
      const linksPlay = hrefs(d).some((h) => resolveHref(d, h) === 'play/index.html');
      expect(linksPlay, `${d} must link to /play/`).toBe(true);
    }
  });

  it('the education hub is reachable from every public page', () => {
    for (const d of ALL_PUBLIC) {
      const dirs = hrefs(d).map((h) => resolveToDir(d, h));
      const reachesHub = dirs.includes('educazione') || dirs.includes('en/education');
      expect(reachesHub, `${d} must link to an education hub`).toBe(true);
    }
  });
});

// ============================ reachability / links ============================

describe('information architecture — no orphans, no broken links', () => {
  it('every internal link on every public page resolves to an existing file', () => {
    const broken: string[] = [];
    for (const d of ALL_PUBLIC) {
      for (const h of hrefs(d)) {
        const p = resolveHref(d, h);
        if (!p) continue;
        // public/* is copied to the dist root at build time, so /assets/... etc.
        // are served from the site root even though they live under public/.
        if (!existsSync(resolve(root, p)) && !existsSync(resolve(root, 'public', p))) {
          broken.push(`${d || '/'} -> ${h} (${p})`);
        }
      }
    }
    expect(broken, `broken internal links:\n${broken.join('\n')}`).toEqual([]);
  });

  it('no public page is orphaned (each is linked from at least one other page)', () => {
    const linkedFrom = new Map<string, Set<string>>();
    for (const d of ALL_PUBLIC) {
      for (const h of hrefs(d)) {
        const t = resolveToDir(d, h);
        if (t !== null && t !== d && ALL_PUBLIC.includes(t)) {
          (linkedFrom.get(t) ?? linkedFrom.set(t, new Set()).get(t)!).add(d);
        }
      }
    }
    for (const d of ALL_PUBLIC) {
      expect((linkedFrom.get(d)?.size ?? 0) > 0, `${d || '/'} is orphaned`).toBe(true);
    }
  });

  it('every public page is reachable within 2 clicks from its landing', () => {
    const linkDirs = (d: string) => hrefs(d).map((h) => resolveToDir(d, h)).filter((t): t is string => t !== null && ALL_PUBLIC.includes(t));
    for (const [landing, universe] of [['', IT], ['en', EN]] as const) {
      const l1 = new Set(linkDirs(landing));
      const reach = new Set(l1);
      for (const a of l1) for (const b of linkDirs(a)) reach.add(b);
      for (const target of universe) {
        if (target === landing) continue;
        expect(reach.has(target), `${target} not reachable within 2 clicks from /${landing}`).toBe(true);
      }
    }
  });
});

// ============================ start-here + in-brief ============================

describe('entry-point UX — Start here and In brief', () => {
  it('Start here sections exist on both landings and both education hubs', () => {
    for (const d of ['', 'en', 'educazione', 'en/education']) {
      const html = read(file(d));
      expect(html, `${d}: starthere`).toContain('class="starthere"');
      expect(html, `${d}: start-title`).toContain('id="start-title"');
      // must guide play, teachers, guide, glossary, privacy audiences
      const start = html.slice(html.indexOf('class="starthere"'), html.indexOf('</section>', html.indexOf('class="starthere"')));
      expect([...start.matchAll(/<li>/g)].length, `${d}: >=6 start options`).toBeGreaterThanOrEqual(6);
    }
  });

  it('pillar pages include an "In brief" / "In breve" block', () => {
    const pillars = ['en/education', 'educazione', 'en/eu-ai-act-guide', 'guida-ai-act',
      'en/ai-act-for-teachers', 'ai-act-per-docenti', 'en/ai-literacy', 'alfabetizzazione-ai',
      'en/privacy-conscious-learning', 'apprendimento-privacy-consapevole'];
    for (const d of pillars) {
      const html = read(file(d));
      expect(html, `${d}: inbrief`).toContain('class="inbrief"');
      expect(html, `${d}: inbrief label`).toMatch(/inbrief-label">(In brief|In breve)</);
    }
  });

  it('education hubs act as a real index (grouped resource map)', () => {
    for (const d of ['educazione', 'en/education']) {
      const html = read(file(d));
      expect(html, `${d}: hub-map`).toContain('class="grid hub-map"');
    }
  });
});

// ============================ SEO / safeguards ============================

describe('SEO and privacy safeguards preserved', () => {
  it('/play/ stays noindex, follow and out of the sitemap', () => {
    expect(read('play/index.html')).toContain('content="noindex, follow"');
    // /sitemap.xml is a sitemap index → the public URLs live in the language children.
    const it = read('public/sitemap-it.xml');
    const en = read('public/sitemap-en.xml');
    for (const sm of [read('public/sitemap.xml'), it, en]) expect(sm).not.toContain('/play/');
    const locs = [it, en].flatMap((sm) => [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, l]) => l));
    expect(locs.length).toBe(ALL_PUBLIC.length);
    for (const l of locs) expect(l).not.toContain('?');
  });

  it('every public page keeps a self-referencing canonical', () => {
    for (const d of ALL_PUBLIC) {
      const html = read(file(d));
      const url = d === '' ? 'https://www.no-ai-act.eu/' : `https://www.no-ai-act.eu/${d}/`;
      expect(html, `${d}: canonical`).toContain(`rel="canonical" href="${url}"`);
    }
  });

  it('titles and meta descriptions remain unique across public pages', () => {
    const titles = new Set<string>();
    const descs = new Set<string>();
    for (const d of ALL_PUBLIC) {
      const html = read(file(d));
      const t = html.match(/<title>([^<]+)<\/title>/)?.[1] ?? '';
      const m = html.match(/name="description" content="([^"]+)"/)?.[1] ?? '';
      expect(titles.has(t), `duplicate title on ${d}: ${t}`).toBe(false);
      expect(descs.has(m), `duplicate description on ${d}`).toBe(false);
      titles.add(t); descs.add(m);
    }
  });

  it('no forbidden structured-data types anywhere', () => {
    for (const d of ALL_PUBLIC) {
      const html = read(file(d));
      for (const bad of ['"Review"', '"AggregateRating"', '"Product"', '"Course"']) {
        expect(html.includes(bad), `${d} must not contain ${bad}`).toBe(false);
      }
    }
  });

  it('all JSON-LD blocks parse as valid JSON', () => {
    for (const d of ALL_PUBLIC) {
      const html = read(file(d));
      for (const [, block] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
        expect(() => JSON.parse(block), `${d}: invalid JSON-LD`).not.toThrow();
      }
    }
  });

  it('no Tally / external form reference anywhere on the landings', () => {
    for (const p of ['index.html', 'en/index.html']) {
      const html = read(p);
      expect(html).not.toContain('tally.so');
      expect(html).not.toMatch(/data-tally/i);
    }
  });

  it('the game shell has only main.ts and no automatic telemetry script', () => {
    const shell = read('play/index.html');
    const srcs = [...shell.matchAll(/<script[^>]*src=['"]([^'"]+)['"]/g)].map(([, s]) => s);
    expect(srcs).toEqual(['/src/main.ts']);
    expect(shell).not.toMatch(/plausible|umami|google-analytics|gtag|mixpanel|segment/i);
  });
});

// ============================ mobile nav / accessibility ============================

describe('navigation CSS — responsive, accessible', () => {
  const css = read('src/styles/landing.css');

  it('nav wraps and provides a mobile drawer to avoid horizontal overflow', () => {
    expect(css).toMatch(/\.nav-menu\s*\{[^}]*flex-wrap:\s*wrap/s);
    expect(css).toContain('@media (max-width: 640px)');
    // mobile drawer + toggle shown only under has-js
    expect(css).toContain('.has-js .nav-toggle');
    expect(css).toContain('.has-js .site-nav.open .nav-menu');
  });

  it('focus-visible styling and skip link exist', () => {
    expect(css).toContain(':focus-visible');
    expect(css).toContain('.skip-link');
    for (const d of ALL_PUBLIC) {
      expect(read(file(d)), `${d}: skip link`).toContain('class="skip-link"');
    }
  });

  it('aria-current marks the active section in nav where applicable', () => {
    // a section page marks its own nav item
    expect(read('glossario/index.html')).toMatch(/aria-current="page">Glossario</);
    expect(read('en/glossary/index.html')).toMatch(/aria-current="page">Glossary</);
  });
});

// ============================ game-to-site nav ============================

describe('game-to-site navigation', () => {
  it('the game shell has a persistent internal back-to-site link', () => {
    const shell = read('play/index.html');
    expect(shell).toContain('id="site-return"');
    expect(shell).toMatch(/id="site-return"[^>]*href="\.\.\/"/);
    expect(shell).toContain('aria-label=');
  });

  it('the title screen wires the site-resources overlay', () => {
    const title = read('src/game/scenes/TitleScene.ts');
    expect(title).toContain('SiteResourcesOverlay');
    expect(title).toContain('ui.siteLinks.button');
  });

  it('SiteResourcesOverlay opens only internal pages, with noopener', () => {
    const src = read('src/game/ui/SiteResourcesOverlay.ts')
      .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    expect(src).not.toMatch(/https?:\/\//);
    for (const call of src.match(/window\.open\([^)]*\)/g) ?? []) {
      expect(call).toContain('noopener');
    }
    expect(src).not.toContain('fetch(');
    expect(src).not.toContain('AnalyticsSystem');
  });

  it('SITE_LINKS are internal same-origin paths for both languages', () => {
    const concepts = read('src/game/data/concepts.ts');
    for (const p of ['../educazione/', '../glossario/', '../ai-act-per-docenti/', '../privacy-by-design/',
      '../en/education/', '../en/glossary/', '../en/ai-act-for-teachers/', '../en/privacy-by-design/']) {
      expect(concepts, `SITE_LINKS ${p}`).toContain(`'${p}'`);
    }
  });
});

// ============================ version consistency ============================

describe('version display consistency', () => {
  it('every public footer shows the current version and none shows a stale one', () => {
    // La versione si legge da package.json: scritta a mano qui, il test
    // sarebbe rimasto fermo alla versione precedente a ogni rilascio.
    const version = `v${JSON.parse(read('package.json')).version}`;
    for (const d of ALL_PUBLIC) {
      const html = read(file(d));
      expect(html, `${d} still shows v1.0.0`).not.toContain('v1.0.0');
      expect(html, `${d} still shows v1.1.0`).not.toContain('v1.1.0');
      expect(html, `${d} missing ${version}`).toContain(version);
    }
  });

  it('package.json version matches the tag declared for this version', () => {
    // Derivata da release.config.json: scritta a mano restava indietro a ogni
    // rilascio, ed è lo stesso difetto che aveva fossilizzato v0.6.0 altrove.
    const cfg = JSON.parse(read('release.config.json'));
    expect(`v${JSON.parse(read('package.json')).version}`).toBe(cfg.versionTag);
  });
});
