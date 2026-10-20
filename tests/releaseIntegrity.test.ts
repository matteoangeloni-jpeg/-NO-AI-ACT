import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * RELEASE INTEGRITY GUARD (v2 repair).
 *
 * Born from a real production audit: current pages claimed 11 and 13 cases at
 * the same time, release metadata claimed a tag that did not exist, and the
 * Organization JSON-LD carried an unverifiable LinkedIn profile and an
 * unsupported publication date. This suite makes each of those regressions
 * impossible to reintroduce silently:
 *   1. current case-count claims must equal release.config.json playableCases
 *      on every shipped page (source AND dist when built);
 *   2. visible FAQs and FAQPage JSON-LD must give the same answers;
 *   3. description / og:description / twitter:description must agree on counts;
 *   4. sameAs entries are allowlisted (repository only);
 *   5. structured-data dates must be evidenced (no datePublished; dateModified
 *      pinned to the documented content revision);
 *   6. no release tag is claimed before it exists (planned vs last tagged).
 */

const root = resolve(__dirname, '..');
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');
const cfg = JSON.parse(read('release.config.json'));
const N: number = cfg.playableCases;

/**
 * Dirs tracked but never built (no vite input). Emptied in the 2026-08 hygiene
 * pass: the eight unshipped drafts were deleted rather than kept excluded,
 * because unbuilt pages that still carry self-canonicals and index,follow are
 * one vite.config edit away from shipping — and those particular ones carried
 * wrong penalty articles and no legal disclaimer.
 */
const UNSHIPPED: string[] = [];

function shippedHtml(base: string): string[] {
  const out: string[] = [];
  const walk = (dir: string): void => {
    for (const e of readdirSync(resolve(root, dir))) {
      const rel = join(dir, e);
      // Le cartelle escluse comprendono gli ARTEFATTI DEGLI STRUMENTI di
      // sviluppo, e `graphify-out` c'è per un motivo preciso: contiene un
      // `graph.html` generato dal grafo di conoscenza del repository, con i
      // nomi dei simboli del codice dentro. Questa guardia cerca affermazioni
      // normative superate nelle pagine PUBBLICATE; su un artefatto di
      // sviluppo trova i nomi del codice e segnala un difetto che non esiste.
      // È quanto è accaduto il 20 ottobre 2026, un minuto dopo aver generato
      // il primo grafo: la guardia enumerava «gli HTML del repository» e
      // l'arrivo di un nuovo strumento ne ha cambiato il significato.
      if (['node_modules', 'dist', '.git', 'scripts', 'tests', 'docs', 'src', 'public',
           'graphify-out', '.diag'].includes(rel)) continue;
      if (base === '.' && UNSHIPPED.some((u) => rel === u || rel.startsWith(`${u}/`))) continue;
      const abs = resolve(root, rel);
      if (statSync(abs).isDirectory()) walk(rel);
      else if (e.endsWith('.html')) out.push(rel);
    }
  };
  walk(base);
  return out;
}

/** Superseded case counts (any language/spelling) near a case/system noun. */
const FORBIDDEN = /\b(11|13|undici|tredici|eleven|thirteen)\b[^<.\n]{0,40}\b(cases|casi|case files|systems|sistemi|fascicoli)\b/i;

describe('case-count consistency — source tree', () => {
  const pages = shippedHtml('.');

  it('scans a meaningful shipped-page set', () => {
    expect(pages.length).toBeGreaterThanOrEqual(cfg.publicUrls.total + 1);
  });

  it(`no shipped page presents a superseded current case count (authoritative: ${N})`, () => {
    const offenders: string[] = [];
    for (const p of pages) {
      const m = read(p).match(FORBIDDEN);
      if (m) offenders.push(`${p}: "${m[0]}"`);
    }
    expect(offenders, offenders.join('\n')).toEqual([]);
  });

  it('llms.txt states the authoritative count and no superseded claim', () => {
    const llms = read('public/llms.txt');
    expect(llms).toContain(`${N} playable cases`);
    expect(llms).not.toMatch(FORBIDDEN);
  });

  it('social-card sources state the authoritative count and no superseded claim', () => {
    const generator = read('scripts/social/generate-og-images.mjs');
    const metadata = read('scripts/social/meta.config.json');
    expect(generator).toContain(`${N} cases`);
    expect(metadata).toContain(`${N} sistemi`);
    expect(generator).not.toMatch(FORBIDDEN);
    expect(metadata).not.toMatch(FORBIDDEN);
  });

  /** Il numero a parola DERIVATO da N, non trascritto. Il perché sta sotto. */
  const aParole = (n: number, lingua: 'it' | 'en'): string => {
    const it = ['', 'Un', 'Due', 'Tre', 'Quattro', 'Cinque', 'Sei', 'Sette', 'Otto', 'Nove',
      'Dieci', 'Undici', 'Dodici', 'Tredici', 'Quattordici', 'Quindici', 'Sedici',
      'Diciassette', 'Diciotto', 'Diciannove', 'Venti'];
    const en = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
      'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
      'Seventeen', 'Eighteen', 'Nineteen', 'Twenty'];
    const parola = (lingua === 'it' ? it : en)[n];
    if (!parola) throw new Error(`conteggio ${n} fuori dalla tabella: aggiungerlo`);
    return parola;
  };

  it('both landings state the authoritative count in body, meta and JSON-LD', () => {
    // QUESTO TEST HA GIÀ RESO OBBLIGATORIO IL DIFETTO UNA VOLTA.
    // Si chiama «the AUTHORITATIVE count» e pretendeva, insieme, `${N} casi` —
    // che a N=14 è soddisfatto dalla meta description — e il LETTERALE
    // 'Tredici casi'. Risultato: con quattordici casi il corpo della home era
    // TENUTO a dire tredici, e il test restava verde mentre la pagina
    // contraddiceva la propria meta description.
    //
    // La correzione delle copie ha aggiornato il letterale da 'Tredici' a
    // 'Quattordici': ha chiuso l'istanza e lasciato la CLASSE. Al passaggio a
    // quindici casi la trappola riscatta identica, perché un numero trascritto
    // invecchia per costruzione.
    //
    // Ora entrambe le forme vengono da N. Se la tabella non copre il
    // conteggio, il test SOLLEVA invece di tacere: un controllo che passa su un
    // numero che non conosce è il difetto di partenza.
    for (const [p, lingua, nome] of [['index.html', 'it', 'casi'], ['en/index.html', 'en', 'cases']] as const) {
      const html = read(p);
      for (const atteso of [`${N} ${nome}`, `${aParole(N, lingua)} ${nome}`]) {
        expect(html, `${p}: ${atteso}`).toContain(atteso);
      }
    }
  });

  it('README may keep 7/11 only in explicitly historical (v0.x/v1.0) context', () => {
    for (const line of read('README.md').split('\n')) {
      if (FORBIDDEN.test(line)) {
        expect(/v0\.\d|v1\.0|storico|historical/i.test(line), `README non-historical 11-claim: ${line.trim()}`).toBe(true);
      }
    }
  });
});

describe('the dist scan cannot drift away from the source scan', () => {
  // C'era qui un test che ripeteva la scansione qui sopra su dist/. Non ha mai
  // girato in CI: `npm test` sta al passo 3 del workflow e `npm run build` al
  // passo 5, quindi dist/ non esisteva ancora e it.skipIf lo saltava sempre.
  // Un guard che non può fallire è decorazione. La copertura su dist esiste
  // davvero — in scripts/ci/verify-dist.mjs, che gira dopo la build — quindi
  // qui resta l'unica cosa che quel test non garantiva: che le due scansioni
  // continuino a cercare lo stesso schema invece di divergere in silenzio.
  it('verify-dist.mjs vieta esattamente lo stesso schema dei conteggi superati', () => {
    const script = read('scripts/ci/verify-dist.mjs');
    const declared = script.match(/\/\\b\(11\|13\|undici\|tredici\|eleven\|thirteen\)[^\n]*?\/i(?=,|\n)/);
    expect(declared, 'verify-dist.mjs non dichiara più il pattern dei conteggi superati').not.toBeNull();
    expect(String(declared?.[0])).toBe(String(FORBIDDEN));
  });
});

describe('the landings ENUMERATE as many cases as they claim', () => {
  // The 2.0 repair fixed every textual "11 cases" claim but nobody counted the
  // actual case cards: the landings kept listing 11 while the FAQ right below
  // said thirteen. A prose guard cannot catch that — this one counts the list.
  for (const [page, marker] of [['index.html', 'FASC\\.'], ['en/index.html', 'FILE']] as const) {
    it(`${page}: the case list has exactly ${N} entries`, () => {
      const ids = [...read(page).matchAll(new RegExp(`class="file-id">${marker} (\\d+)<`, 'g'))].map(([, n]) => Number(n));
      expect(ids.length, `enumerated cards on ${page}`).toBe(N);
      // and they are numbered 1..N with no gaps, so a card cannot go missing silently
      expect(ids).toEqual(Array.from({ length: N }, (_, i) => i + 1));
    });
  }
});

describe('FAQ integrity — JSON-LD answers equal the visible answers', () => {
  const FAQ_PAGES = ['index.html', 'en/index.html', 'per-docenti/index.html',
    'en/for-educators/index.html', 'privacy-by-design/index.html', 'en/privacy-by-design/index.html', 'en/faq/index.html'];
  const norm = (s: string) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

  for (const p of FAQ_PAGES) {
    it(`${p}: every schema Q/A pair matches a visible <details> pair`, () => {
      const html = read(p);
      const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(([, b]) => JSON.parse(b));
      const faq = blocks.find((d) => d['@type'] === 'FAQPage');
      expect(faq, 'FAQPage present').toBeDefined();
      const visible = [...html.matchAll(/<details>\s*<summary>([\s\S]*?)<\/summary>\s*<div class="answer">([\s\S]*?)<\/div>/g)]
        .map(([, q, a]) => [norm(q), norm(a)] as const);
      expect(faq.mainEntity.length).toBe(visible.length);
      for (const q of faq.mainEntity) {
        const match = visible.find(([vq]) => vq === norm(q.name));
        expect(match, `visible question for "${q.name}"`).toBeDefined();
        // schema and visible answers must be the SAME text (tags stripped):
        // schema must never say something the page does not show, or vice versa
        expect(norm(q.acceptedAnswer.text), `answer for "${q.name}"`).toBe(match![1]);
      }
    });
  }
});

describe('meta agreement — description, og:description, twitter:description', () => {
  const countIn = (text: string | null): number[] =>
    text ? [...text.matchAll(/\b(\d+)\s+(?:[a-zà-ù-]+\s+){0,3}?(?:casi|cases|sistemi|systems|case files|fascicoli)/gi)].map(([, n]) => Number(n)) : [];

  it('every shipped page: any case count mentioned in any description equals playableCases', () => {
    const offenders: string[] = [];
    for (const p of shippedHtml('.')) {
      const html = read(p);
      const fields = [
        html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? null,
        html.match(/<meta property="og:description" content="([^"]*)"/)?.[1] ?? null,
        html.match(/<meta name="twitter:description" content="([^"]*)"/)?.[1] ?? null
      ];
      for (const f of fields) {
        for (const n of countIn(f)) if (n !== N) offenders.push(`${p}: "${f}"`);
      }
    }
    expect(offenders, offenders.join('\n')).toEqual([]);
  });

  it('landings: the three description fields all mention the SAME count', () => {
    for (const p of ['index.html', 'en/index.html']) {
      const html = read(p);
      const nums = [
        countIn(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? null),
        countIn(html.match(/<meta property="og:description" content="([^"]*)"/)?.[1] ?? null),
        countIn(html.match(/<meta name="twitter:description" content="([^"]*)"/)?.[1] ?? null)
      ];
      for (const list of nums) {
        expect(list.length, `${p}: each description states the count`).toBeGreaterThanOrEqual(1);
        for (const n of list) expect(n, p).toBe(N);
      }
    }
  });
});

describe('structured-data integrity — sameAs allowlist and evidenced dates', () => {
  const SAME_AS_ALLOWED = [
    cfg.repository,
    'https://github.com/matteoangeloni-jpeg',
    'https://it.linkedin.com/in/matteo-angeloni',
    'https://www.unitus.it/post-laurea/dottorati-di-ricerca/corsi-di-dottorato-attivi/societa-in-mutamento-politiche-diritti-e-sicurezza/'
  ];

  it('every sameAs entry on every shipped page is explicitly allowlisted', () => {
    const offenders: string[] = [];
    for (const p of shippedHtml('.')) {
      const html = read(p);
      for (const [, block] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
        const data = JSON.parse(block);
        const docs = Array.isArray(data) ? data : [data];
        for (const d of docs) {
          for (const url of d.sameAs ?? []) {
            if (!SAME_AS_ALLOWED.includes(url)) offenders.push(`${p}: ${url}`);
          }
        }
      }
    }
    expect(offenders, offenders.join('\n')).toEqual([]);
  });

  it('no unverified social profiles anywhere in shipped HTML', () => {
    for (const p of shippedHtml('.')) {
      const html = read(p).split('https://it.linkedin.com/in/matteo-angeloni').join('');
      expect(html, p).not.toMatch(/linkedin\.com|twitter\.com\/[a-z]|facebook\.com\/(?!tr)[a-z]|instagram\.com/i);
    }
  });

  it('no datePublished (unsupported: repo history begins 2026-06-10); dateModified pinned to the documented revision', () => {
    const revisedOn20261103 = new Set([
      'de/ki-verordnung-leitfaden/index.html',
      'deepfake-e-trasparenza/index.html',
      'en/ai-literacy/index.html',
      'en/deepfakes-and-transparency/index.html',
      'en/eu-ai-act-guide/index.html',
      'en/high-risk-ai-systems/index.html',
      'fria-ai-act-valutazione-diritti-fondamentali/index.html',
      'guida-ai-act/index.html',
      'obblighi-trasparenza-ai-act/index.html',
      'pratiche-vietate-ai-act/index.html',
    ]);
    for (const p of shippedHtml('.')) {
      const html = read(p);
      expect(html, `${p}: datePublished must not be claimed without evidence`).not.toContain('datePublished');
      const normalized = p.replace(/\\/g, '/');
      const expected = p.includes('matteo-angeloni') ? '2026-09-29' : cfg.contentLastReviewed;
      const allowed = revisedOn20261103.has(normalized) ? [expected, '2026-11-03'] : [expected];
      for (const [, d] of html.matchAll(/"dateModified"\s*:\s*"([^"]+)"/g)) {
        expect(allowed.some((date) => d.startsWith(date)), `${p}: dateModified ${d} not in ${allowed.join(', ')}`).toBe(true);
      }
    }
  });
});

describe('README current-state truthfulness (release closure)', () => {
  const readme = read('README.md');
  const lines = readme.split('\n');
  const HISTORICAL = /v0\.\d|v1\.0|storico|historical/i;

  it('no stale case-count claim outside explicitly historical context', () => {
    const STALE = [/\b(7|seven)\s+playable\s+cases\b/i, /\b11\s+playable\s+cases\b/i, /\b11\s+casi\s+giocabili\b/i];
    const offenders: string[] = [];
    for (const line of lines) {
      for (const re of STALE) {
        if (re.test(line) && !HISTORICAL.test(line)) offenders.push(line.trim());
      }
    }
    expect(offenders, offenders.join('\n')).toEqual([]);
  });

  it('no "verso la 2.0" roadmap language: 2.0 code is complete on main', () => {
    expect(readme).not.toMatch(/verso la 2\.0/i);
  });

  it('every "latest tagged release" statement names the real one', () => {
    for (const line of lines) {
      if (/ultima release (?:effettivamente )?taggata|last(?:\s+actually)?\s+tagged release/i.test(line)) {
        expect(line, line.trim()).toContain(cfg.lastTaggedRelease);
      }
    }
    // and the statement must exist in the current-state section
    expect(readme).toContain(`**Ultima release effettivamente taggata**: \`${cfg.lastTaggedRelease}\``);
  });

  it('v1.0.0 is never presented as the latest tagged release', () => {
    expect(readme).not.toMatch(/v1\.0\.0[^\n]*ultima release taggata/i);
    expect(readme).not.toMatch(/ultima release taggata[^\n]*v1\.0\.0/i);
  });

  it('the Stato release section references the current release notes, not v1.0.0', () => {
    const m = readme.match(/## <a name="stato-release"><\/a>Stato release([\s\S]*?)(?=\n## |$)/);
    expect(m, 'Stato release section present').toBeTruthy();
    expect(m![1]).toContain(`RELEASE_NOTES_${cfg.versionTag}.md`);
    expect(m![1]).not.toContain('RELEASE_NOTES_v1.0.0.md');
    expect(m![1]).toContain('OWNER_ACTIONS_2_0.md');
  });

  it('the README never contradicts the real release state', () => {
    // Questo test nasce al contrario: impediva di dire che v2.0.0 era
    // pubblicato quando non lo era. Il tag e la release esistono dal
    // 2026-07-26, quindi ora impedisce l'affermazione opposta.
    const published = cfg.versionTag === cfg.lastTaggedRelease;
    const offenders: string[] = [];
    for (const line of lines) {
      if (!new RegExp(cfg.versionTag.replace(/\./g, '\\.')).test(line)) continue;
      const claimsPublished = /\b(taggat\w+|rilasciat\w+|pubblicat\w+|tagged|released|published|live)\b/i.test(line);
      const claimsPending = /non ancora|not yet|previsto|planned|pending|nessun tag/i.test(line);
      if (published && claimsPending) offenders.push(`dice non pubblicato: ${line.trim()}`);
      if (!published && claimsPublished && !claimsPending) offenders.push(`dice pubblicato: ${line.trim()}`);
    }
    expect(offenders, offenders.join('\n')).toEqual([]);
  });

  it('the current-state list derives from release.config.json', () => {
    const published = cfg.versionTag === cfg.lastTaggedRelease;
    expect(readme).toContain(
      `**Tag della versione**: \`${cfg.versionTag}\` — **${published ? 'pubblicato' : 'non ancora pubblicato'}**`
    );
    expect(readme).toContain(`**Casi giocabili**: ${N}`);
    // UNA VOCE PER LINGUA, derivata: l'asserzione nominava IT ed EN e
    // pretendeva dal README una frase che il terzo sitemap rendeva falsa.
    const perLingua = Object.keys(cfg.publicUrls)
      .filter((k) => k !== 'total')
      .map((k) => `${(cfg.publicUrls as Record<string, number>)[k]} ${k.toUpperCase()}`)
      .join(' + ');
    expect(readme).toContain(`**URL pubblici**: ${cfg.publicUrls.total} (${perLingua})`);
    expect(readme).toContain('**DOI**: non ancora disponibile');
    expect(readme).toContain('**Efficacia didattica**: non ancora validata empiricamente');
    expect(readme).toContain(`${N} playable cases`); // English summary
  });
});

describe('release/tag truthfulness — il tag della versione e ciò che è davvero taggato', () => {
  it('la config nomina il tag di questa versione e l\'ultimo che esiste davvero', () => {
    const pkg = JSON.parse(read('package.json'));
    expect(cfg.versionTag).toBe(`v${pkg.version}`);
    expect(cfg.lastTaggedRelease).toBeTruthy();
  });

  it('i documenti linkano il tag che esiste, mai uno che non esiste', () => {
    // Finché versionTag non è pubblicato i due differiscono e nessun documento
    // deve spacciarlo per una release esistente. Quando coincidono, è pubblicato
    // e linkarlo è corretto — è lo stato in cui siamo dal 2026-07-26.
    expect(read('public/llms.txt')).toContain(`releases/tag/${cfg.lastTaggedRelease}`);
    if (cfg.versionTag !== cfg.lastTaggedRelease) {
      for (const p of ['public/llms.txt', 'README.md']) {
        expect(read(p), `${p} non deve rivendicare releases/tag/${cfg.versionTag}`)
          .not.toContain(`releases/tag/${cfg.versionTag}`);
      }
    }
  });

  it('owner actions no longer hardcode the superseded tag target 9905338', () => {
    const doc = read('docs/OWNER_ACTIONS_2_0.md');
    expect(doc).not.toMatch(/target = commit `9905338`/);
    expect(doc).toContain('Do NOT tag `9905338`');
    expect(doc).toContain('fix/v2-release-integrity');
  });
});

/**
 * Repository hygiene: two defects that CI could not see, because both lived
 * in files nothing imported.
 *
 * A second `llms.txt` sat in the repository root, superseded by
 * `public/llms.txt` (the only one Vite copies into `dist/`) and frozen at an
 * early revision: it still claimed 11 cases and linked three English pages
 * that no longer exist. Every llms.txt assertion in this suite reads the
 * public copy, so the fossil drifted for free while looking authoritative to
 * anyone — human or model — reading the repository.
 *
 * A screenshot helper was committed by accident with an absolute path from
 * the machine that produced it, so it could only ever run there.
 */
describe('no unreferenced file can drift out of sync', () => {
  const walk = (dir: string): string[] =>
    readdirSync(resolve(root, dir), { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
    );

  it('exactly one llms.txt exists, and it is the one that ships', () => {
    const copies = ['llms.txt', 'public/llms.txt', 'src/llms.txt'].filter((p) =>
      existsSync(resolve(root, p)),
    );
    expect(copies, 'a duplicate llms.txt silently stops being maintained').toEqual([
      'public/llms.txt',
    ]);
  });

  it('committed scripts contain no absolute path from an authoring machine', () => {
    const offenders = walk('scripts')
      .filter((p) => /\.(mjs|js|ts)$/.test(p))
      .flatMap((p) => {
        const hits = read(p).match(/['"`]\/(?:tmp|home|Users)\/[^'"`]+/g) ?? [];
        return hits.map((h) => `${p}: ${h}`);
      });
    expect(offenders, 'hardcode a path here and the script runs on one machine only').toEqual(
      [],
    );
  });
});
