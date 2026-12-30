import { describe, expect, it } from 'vitest';
import { Analytics, type AnalyticsConfig } from '../src/game/systems/AnalyticsSystem';
import { ANALYTICS_GAME_VERSION, EVENT_CATALOG } from '../src/game/systems/analyticsSchema';
import { compositeCsv, project, projectComposite } from '../analytics/aggregation';
import { usagePayload, validateUsageBatch } from '../analytics/beta-usage';
import { DIMENSIONS } from '../analytics/types';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const config: AnalyticsConfig = { dev: false, provider: 'first-party', releaseChannel: 'production',
  origin: 'https://www.no-ai-act.eu', remoteApproved: true, collectionMode: 'automatic',
  approvedEndpoints: ['https://telemetry.no-ai-act.eu/collect'] };

/**
 * TEL-01 · guardia. `interface_error` e `accessibility_used` erano nello schema,
 * nell'allowlist di produzione e nella dashboard, ma nessuno li emetteva: la
 * sezione tecnica non poteva mostrare nulla. Questi test tornano rossi se
 * l'emissione viene rimossa o se la deduplicazione smette di funzionare.
 */
describe('segnali di interfaccia e accessibilità', () => {
  it('conta ogni impostazione di accessibilità una volta per sessione', () => {
    const a = new Analytics(config, () => {});
    a.startSession('new');
    a.accessibilityUsed('reduced_motion');
    a.accessibilityUsed('reduced_motion');
    a.accessibilityUsed('instant_text');
    const settings = a.snapshot().filter(c => c.event === 'accessibility_used')
      .map(c => c.properties.accessibilitySetting);
    expect(settings.sort()).toEqual(['instant_text', 'reduced_motion']);
    expect(a.snapshot().filter(c => c.event === 'accessibility_used')
      .every(c => c.count === 1)).toBe(true);
  });
  it('ricomincia a contare le impostazioni in una sessione nuova', () => {
    const a = new Analytics(config, () => {});
    a.startSession('new'); a.accessibilityUsed('reading_layer');
    a.page('title'); a.startSession('new'); a.accessibilityUsed('reading_layer');
    const cell = a.snapshot().find(c => c.event === 'accessibility_used');
    expect(cell?.count).toBe(2);
  });
  it('non ripete analytics_transport nella stessa sessione, ma ripete gli altri codici', () => {
    const a = new Analytics(config, () => {});
    a.startSession('new');
    a.interfaceError('analytics_transport'); a.interfaceError('analytics_transport');
    a.interfaceError('storage'); a.interfaceError('storage');
    const byCode = Object.fromEntries(a.snapshot().filter(c => c.event === 'interface_error')
      .map(c => [c.properties.errorCode, c.count]));
    expect(byCode).toEqual({ analytics_transport: 1, storage: 2 });
  });
  it('segnala il trasporto fallito una sola volta senza alimentarsi da solo', async () => {
    const a = new Analytics(config, () => { throw new Error('network'); });
    a.startSession('new');
    expect(await a.flush()).toBe(false);
    expect(await a.flush()).toBe(false);
    const errors = a.snapshot().filter(c => c.properties.errorCode === 'analytics_transport');
    expect(errors).toHaveLength(1);
    expect(errors[0].count).toBe(1);
  });
  it('entrambi gli eventi superano l\'adapter aggregato e il validatore del collector', () => {
    const a = new Analytics(config, () => {});
    a.startSession('new');
    a.accessibilityUsed('keyboard_navigation'); a.interfaceError('render');
    const cells = a.snapshot();
    expect(cells.some(c => c.event === 'accessibility_used')).toBe(true);
    expect(cells.some(c => c.event === 'interface_error')).toBe(true);
    for (const { count, ...payload } of cells) {
      expect(count).toBeGreaterThan(0);
      expect(usagePayload(payload)).toBeDefined();
    }
    expect(validateUsageBatch({ batchId: crypto.randomUUID(), cells })).toBe(true);
  });
  it('accessibility_used resta ripetibile nel catalogo, altrimenti si conta una sola impostazione', () => {
    expect(EVENT_CATALOG.accessibility_used.once).toBe('action');
  });
});

describe('contesto didattico, imbuto di primo utilizzo e attrito', () => {
  it('ogni dimensione aggregata è ammessa dall\'ultima migrazione', () => {
    const dir = resolve(fileURLToPath(new URL('..', import.meta.url)), 'analytics/migrations');
    const names = readdirSync(dir).sort();
    const latest = names[names.length - 1];
    const sql = readFileSync(resolve(dir, latest), 'utf8');
    // La 0009 ha dimostrato che una dimensione assente dal CHECK fa fallire
    // l'intera transazione di ingest, fermando anche i contatori esistenti.
    const missing = DIMENSIONS.filter(d => d !== 'all' && !sql.includes(`'${d}'`));
    expect(missing, `dimensioni assenti da ${latest}: ${missing.join(', ')}`).toEqual([]);
  });
  it('il contesto didattico viaggia su un evento solo, non su tutto il catalogo', () => {
    const a = new Analytics(config, () => {});
    a.startSession('new');
    a.sessionProfile({ difficulty: 'standard', mission: 'full', audience: 'scuola', minutes: 30 });
    a.startCase('case_scoring');
    const carriers = a.snapshot().filter(c => c.properties.audience !== undefined).map(c => c.event);
    expect(carriers).toEqual(['audience_selected']);
    expect(a.snapshot().find(c => c.event === 'audience_selected')?.properties)
      .toMatchObject({ difficulty: 'standard', mission: 'full', audience: 'scuola', durationBudget: 'm30' });
  });
  it('misura il tempo fino al primo caso dall\'avvio della sessione, non dal tentativo', () => {
    let now = 0;
    const a = new Analytics(config, () => {}, () => now);
    a.startSession('new'); now = 400000; a.startCase('case_scoring');
    const first = a.snapshot().filter(c => c.event === 'first_case_opened');
    expect(first).toHaveLength(1);
    expect(first[0].properties).toMatchObject({ caseId: 'case_scoring', durationBucket: '5_to_15m' });
    now = 500000; a.startCase('lavoro');
    expect(a.snapshot().filter(c => c.event === 'first_case_opened')).toHaveLength(1);
  });
  it('distingue l\'attrito dall\'abbandono: rage_quit solo senza alcuna azione', () => {
    let now = 0;
    const a = new Analytics(config, () => {}, () => now);
    a.startSession('new'); a.page('case'); a.startCase('case_scoring');
    now = 5000; a.page('title');
    expect(a.snapshot().filter(c => c.event === 'rage_quit')).toHaveLength(1);
    now = 100000; a.startSession('new'); a.page('case'); a.startCase('case_scoring');
    a.evidenceAction('case_scoring', 0, true, false);
    now = 102000; a.page('title');
    expect(a.snapshot().filter(c => c.event === 'rage_quit')[0].count).toBe(1);
  });
  it('attribuisce il rimbalzo alla schermata chiusa, non a quella in arrivo', () => {
    let now = 0;
    const a = new Analytics(config, () => {}, () => now);
    a.startSession('new'); a.page('archive'); now = 1000; a.page('glossary'); now = 60000; a.page('credits');
    const bounced = a.snapshot().filter(c => c.event === 'screen_bounced');
    expect(bounced).toHaveLength(1);
    expect(bounced[0].properties.phase).toBe('archive');
  });
});

describe('dashboard, informativa e strumenti di analisi', () => {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const read = (relative: string) => readFileSync(resolve(root, relative), 'utf8');
  const LEARNING = ['difficulty', 'mission', 'audience', 'durationBudget'] as const;

  it('la dashboard può interrogare il contesto didattico e mostra i nuovi riquadri', () => {
    const dashboard = read('analytics/dashboard/dashboard.js');
    const page = read('analytics/dashboard/index.html');
    for (const dimension of LEARNING) {
      expect(DIMENSIONS).toContain(dimension);
      expect(dashboard).toContain(`'${dimension}'`);
    }
    for (const id of ['ftue-funnel', 'ftue-time', 'audience-profile', 'friction-table', 'bounce-phase']) {
      expect(page, `manca il contenitore ${id}`).toContain(`id="${id}"`);
      expect(dashboard, `la dashboard non riempie ${id}`).toContain(`'${id}'`);
    }
  });
  it('l\'informativa pubblica dichiara le categorie contate in tutte e sette le lingue', () => {
    const notice = read('public/game-statistics.html');
    // Una riammissione di eventi senza la corrispondente riga nell'informativa
    // romperebbe la base su cui la raccolta sta senza consenso.
    const disclosures = ['Le categorie contate sono', 'The categories counted are',
      'Les catégories comptées sont', 'Gezählt werden', 'Las categorías contadas son',
      'As categorias contadas são', 'De getelde categorieën zijn'];
    for (const sentence of disclosures) expect(notice, `manca: ${sentence}`).toContain(sentence);
  });
  it('gli strumenti di analisi non si collegano al database e non promettono retention', () => {
    for (const file of ['scripts/analysis/attrito.py', 'scripts/analysis/profili.py',
      'analytics/analysis/README.md', 'analytics/analysis/queries.sql']) {
      expect(read(file).length).toBeGreaterThan(0);
    }
    const scripts = ['scripts/analysis/attrito.py', 'scripts/analysis/profili.py'].map(read).join('\n');
    for (const banned of ['wrangler', 'D1_', 'CLOUDFLARE_API', 'fetch(']) expect(scripts).not.toContain(banned);
    expect(read('scripts/analysis/attrito.py')).toContain('non e\' calcolabile');
  });
});

describe('accessibilità fuori dalle combinazioni compositi (art. 9)', () => {
  const cella = (event: 'interface_error' | 'accessibility_used', extra: Record<string, unknown>) => ({
    schemaVersion: 2 as const, gameVersion: ANALYTICS_GAME_VERSION, event,
    properties: { language: 'it', mode: 'turno', phase: 'case', ...extra } as never, count: 3
  });
  it('accessibilitySetting non entra in nessuna tupla composita', () => {
    const cells = [cella('accessibility_used', { accessibilitySetting: 'reading_layer', caseId: 'municipio' }),
      cella('interface_error', { errorCode: 'render', caseId: 'municipio' })];
    const composites = projectComposite({ batchId: crypto.randomUUID(), cells }, '2026-12-29');
    // Un'impostazione di accessibilità può rivelare un dato di salute: come
    // contatore marginale resta un dato di prodotto, combinata con caso, errore,
    // fase e durata diventa più identificante di quanto la soglia giustifichi.
    for (const composite of composites) {
      expect(Object.keys(composite.dimensions)).not.toContain('accessibilitySetting');
      expect(JSON.stringify(composite.dimensions)).not.toContain('reading_layer');
    }
    expect(composites.map(c => c.dimensions.event)).toEqual(['interface_error']);
    expect(compositeCsv(composites, 'observed', 'technical_quality',
      { from: '2026-12-01', to: '2026-12-29', dimension: 'all' })).not.toContain('accessibilitySetting');
  });
  it('il dato non si perde: resta un contatore marginale per dimensione', () => {
    const cells = [cella('accessibility_used', { accessibilitySetting: 'reading_layer' })];
    const rows = project({ batchId: crypto.randomUUID(), cells }, '2026-12-29');
    const marginal = rows.find(r => r.dimension === 'accessibilitySetting');
    expect(marginal).toMatchObject({ event: 'accessibility_used', value: 'reading_layer', count: 3 });
  });
});

/**
 * TEL-01 · guardie nate dalla revisione automatica della PR 144. Ognuna torna
 * rossa se la correzione corrispondente viene annullata.
 */
describe('correzioni della revisione · PR 144', () => {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const read = (relative: string) => readFileSync(resolve(root, relative), 'utf8');

  it('il report composito dei casi accetta anche i nomi che usa la produzione', () => {
    // `projectComposite` selezionava solo `case_completed`/`case_abandoned`,
    // ma l'adapter rinomina in `usage_case_completed`/`usage_case_left`: il
    // report `case_performance` restava vuoto proprio in produzione.
    const cells = [{ schemaVersion: 2 as const, gameVersion: ANALYTICS_GAME_VERSION,
      event: 'usage_case_completed' as const, count: 4,
      properties: { language: 'it', mode: 'turno', phase: 'case', caseId: 'municipio',
        result: 'correct', durationBucket: '5_to_15m', hintUsed: false } as never },
      { schemaVersion: 2 as const, gameVersion: ANALYTICS_GAME_VERSION,
        event: 'usage_case_left' as const, count: 2,
        properties: { language: 'it', mode: 'turno', phase: 'case', caseId: 'municipio',
          durationBucket: 'under_1m', hintUsed: false, abandonmentPhase: 'evidence' } as never }];
    const composites = projectComposite({ batchId: crypto.randomUUID(), cells }, '2026-12-29');
    expect(composites.map(c => c.report)).toEqual(['case_performance', 'case_performance']);
    expect(composites[0].dimensions).toMatchObject({ caseId: 'municipio', result: 'correct' });
  });

  it('ricampiona le impostazioni persistenti a ogni sessione senza contarle due volte', () => {
    const a = new Analytics(config, () => {});
    a.setAccessibilityProbe(() => ['reduced_motion']);
    a.startSession('new');
    // Riaccendere l'impostazione nella stessa sessione non aggiunge niente…
    a.accessibilityUsed('reduced_motion');
    expect(a.snapshot().find(c => c.event === 'accessibility_used')?.count).toBe(1);
    // …ma la sessione successiva la conta di nuovo, perché resta attiva.
    a.page('title'); a.startSession('new');
    expect(a.snapshot().find(c => c.event === 'accessibility_used')?.count).toBe(2);
  });

  it('Tab non conta più come attivazione di un\'impostazione di accessibilità', () => {
    const main = read('src/main.ts');
    expect(main).not.toContain("accessibilityUsed('keyboard_navigation')");
    expect(main).not.toContain("event.key === 'Tab'");
    expect(main).toContain('setAccessibilityProbe');
  });

  it('i guasti dello storage all\'avvio non si perdono prima del destinatario', async () => {
    const save = await import('../src/game/systems/SaveSystem');
    const original = globalThis.localStorage;
    Object.defineProperty(globalThis, 'localStorage', { configurable: true,
      value: { getItem() { throw new Error('storage negato'); }, setItem() { throw new Error('storage negato'); },
        removeItem() {} } });
    try {
      save.SaveSystem.load();            // prima che main.ts registri il destinatario
      const seen: number[] = [];
      save.onStorageFailure(() => seen.push(1));
      expect(seen).toHaveLength(1);      // il guasto arretrato arriva appena c'è chi ascolta
      save.SaveSystem.load();
      expect(seen).toHaveLength(2);
    } finally {
      Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: original });
      save.onStorageFailure(() => {});
    }
  });

  it('il ripasso dichiara il contesto didattico come ogni altra sessione', () => {
    const title = read('src/game/scenes/TitleScene.ts');
    const branch = title.slice(title.indexOf("plan.mode === 'ripasso'"));
    const block = branch.slice(0, branch.indexOf('if (hasSave)'));
    expect(block).toContain('sessionProfile');
  });

  it('un gradino assente interrompe l\'imbuto invece di saltarlo', () => {
    // La didascalia dice «un gradino n.d. interrompe il confronto»: tenere il
    // valore precedente paragonerebbe due gradini non adiacenti.
    expect(read('analytics/dashboard/dashboard.js')).not.toContain('if(value!==null)previous=value');
    expect(read('scripts/analysis/attrito.py')).not.toMatch(/if valore is not None:\s*\n\s*precedente = valore/);
  });

  it('la query sulla salute tecnica legge il codice, non il prefisso del caso', () => {
    // `technicalError` vale `caso|codice` e `*|codice` per gli errori globali.
    expect(read('analytics/analysis/queries.sql')).toContain("instr(value, '|')");
  });

  it('lo script dei profili non stampa l\'identificatore di sessione', () => {
    const profili = read('scripts/analysis/profili.py');
    expect(profili).not.toContain('"sessione":');
    expect(profili).not.toContain('set_index("sessione")');
    expect(profili).toContain('np.unique(grezzi, axis=0)');
  });
});
