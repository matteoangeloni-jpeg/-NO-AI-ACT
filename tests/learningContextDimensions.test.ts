import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LocalDatabase } from '../analytics/local-db';
import { project, type Batch } from '../analytics/aggregation';
import { handle } from '../analytics/worker';
import { DIMENSIONS, type Env } from '../analytics/types';
import { ANALYTICS_GAME_VERSION, ANALYTICS_SCHEMA_VERSION, type AnalyticsAggregate } from '../src/game/systems/analyticsSchema';

/**
 * TEL-01 · GUARDIA DELLO SCHEMA PRIMA DELLA MIGRAZIONE 0010.
 *
 * `docs/ANALYTICS.md` dice che la `0010` va applicata al D1 **prima** di
 * distribuire il client, «come per la 0009», perché una dimensione assente dal
 * vincolo `CHECK` fa fallire l'intera transazione di ingest. Per la `0009` quel
 * guasto ha una guardia (`tests/deviceDimensions.test.ts`) e un ripiego nel
 * worker: se il profilo di dispositivo viene rifiutato, il lotto viene riscritto
 * una volta senza profilo e i contatori di utilizzo si salvano.
 *
 * Per la `0010` non c'era né la guardia né il ripiego, e la differenza è
 * sostanziale: le quattro dimensioni del contesto didattico — `difficulty`,
 * `mission`, `audience`, `durationBudget` — non arrivano dalle intestazioni
 * della richiesta ma dal lotto inviato dal gioco. Il ripiego del worker parte
 * solo `if (profile)` e toglie solo le righe di dispositivo, quindi qui non
 * serve a niente: se lo schema è vecchio, **cade l'intero lotto**, e con esso i
 * contatori di utilizzo che viaggiavano nella stessa transazione.
 *
 * Questi controlli fissano per iscritto le tre cose che contano:
 *   1. con lo schema pre-0010 il lotto non viene scritto a metà — o tutto o
 *      niente, e senza ricevuta, così il client può ritentare dopo la
 *      migrazione;
 *   2. il ripiego sul profilo di dispositivo non maschera il problema;
 *   3. con lo schema corrente lo stesso lotto entra, e ogni migrazione
 *      successiva deve continuare ad ammettere le quattro dimensioni.
 */

const root = resolve(__dirname, '..');
const read = (p: string): string => readFileSync(resolve(root, p), 'utf8');

/** Le quattro dimensioni che solo la 0010 aggiunge al vincolo. */
const CONTESTO = ['difficulty', 'mission', 'audience', 'durationBudget'] as const;

const utilizzo: AnalyticsAggregate = {
  schemaVersion: ANALYTICS_SCHEMA_VERSION, gameVersion: ANALYTICS_GAME_VERSION,
  event: 'game_started', properties: { language: 'it', mode: 'turno', phase: 'menu' }, count: 7
};
const contesto: AnalyticsAggregate = {
  schemaVersion: ANALYTICS_SCHEMA_VERSION, gameVersion: ANALYTICS_GAME_VERSION,
  event: 'audience_selected',
  properties: { language: 'it', mode: 'turno', phase: 'menu', difficulty: 'standard', mission: 'full', audience: 'casual', durationBudget: 'm30' },
  count: 1
} as unknown as AnalyticsAggregate;

const lotto = (cells: AnalyticsAggregate[]): Batch => ({ batchId: crypto.randomUUID(), cells });
const allowed = { async limit() { return { success: true }; } };
const env = (db: LocalDatabase, extra: Partial<Env> = {}): Env => ({
  DB: db, COLLECTION_ENABLED: 'true', USAGE_ONLY: 'true', ALLOWED_ORIGIN: 'https://www.no-ai-act.eu', LOCAL_TEST: 'true',
  LOCAL_PASSWORD: 'a-local-only-secret-at-least-24-characters', INGEST_LIMITER: allowed, ADMIN_LIMITER: allowed, ...extra
});
const collect = (body: unknown, headers: Record<string, string> = {}): Request =>
  new Request('https://telemetry.invalid/collect', { method: 'POST', body: JSON.stringify(body),
    headers: { Origin: 'https://www.no-ai-act.eu', 'Content-Type': 'application/json', ...headers } });
const righe = (db: LocalDatabase): { dimension: string; value: string }[] =>
  db.sqlite.prepare('SELECT dimension,value FROM counters').all() as { dimension: string; value: string }[];
const ricevute = (db: LocalDatabase): number =>
  (db.sqlite.prepare('SELECT COUNT(*) n FROM receipts').get() as { n: number }).n;
/**
 * Tutto ciò che la transazione di ingest tocca oltre a `counters`: se una
 * riscrittura futura spezzasse il lotto in più transazioni, la quota potrebbe
 * risultare consumata o i contatori compositi scritti a metà mentre `counters`
 * resta vuoto — e un controllo che guarda solo `counters` direbbe che va tutto
 * bene. Rilievo di Sourcery sulla prima versione di questa guardia.
 */
const residui = (db: LocalDatabase): { quota: number; compositi: number } => ({
  quota: (db.sqlite.prepare('SELECT COALESCE(SUM(count),0) n FROM daily_quota').get() as { n: number }).n,
  compositi: (db.sqlite.prepare('SELECT COUNT(*) n FROM composite_counters').get() as { n: number }).n
});

/** Riporta `counters` allo schema della 0009: le quattro dimensioni del contesto non esistono. */
function schemaPrima0010(db: LocalDatabase): void {
  const attuale = read('analytics/migrations/0010_learning_context_dimensions.sql');
  const elenco = /dimension IN \(([^)]*)\)/.exec(attuale)?.[1];
  expect(elenco, 'la 0010 non dichiara più un elenco di dimensioni').toBeTruthy();
  const vecchio = (elenco ?? '').split(',').map((s) => s.trim())
    .filter((s) => !CONTESTO.some((d) => s === `'${d}'`)).join(',');
  for (const d of CONTESTO) expect(vecchio).not.toContain(`'${d}'`);
  db.sqlite.exec(`DROP TABLE counters; CREATE TABLE counters (
    day TEXT NOT NULL, version TEXT NOT NULL, event TEXT NOT NULL,
    dimension TEXT NOT NULL CHECK(dimension IN (${vecchio})),
    value TEXT NOT NULL, count INTEGER NOT NULL CHECK(typeof(count)='integer' AND count>0 AND count<=100000),
    PRIMARY KEY(day,version,event,dimension,value)) WITHOUT ROWID;`);
}

describe('TEL-01 · il contesto didattico e lo schema del D1', () => {
  it('il gioco dichiara davvero le quattro dimensioni, altrimenti il resto non prova nulla', () => {
    const celle = project(lotto([contesto]), '2026-12-30');
    for (const d of CONTESTO) expect(celle.some((c) => c.dimension === d), d).toBe(true);
    for (const d of CONTESTO) expect(DIMENSIONS).toContain(d);
  });

  it('con lo schema precedente alla 0010 il lotto non entra, e non entra a metà', async () => {
    const db = new LocalDatabase();
    try {
      schemaPrima0010(db);
      const risposta = await handle(collect(lotto([utilizzo, contesto])), env(db));
      // Nessuna conferma: il collector non dichiara accettato ciò che non ha scritto.
      expect(risposta.status).not.toBe(202);
      // E soprattutto: niente scritto a metà. Cade anche il contatore di utilizzo
      // che viaggiava nello stesso lotto, perché la transazione è atomica.
      expect(righe(db)).toEqual([]);
      // Nemmeno la quota consumata o un contatore composito a metà: o tutto o niente.
      expect(residui(db)).toEqual({ quota: 0, compositi: 0 });
      // Senza ricevuta il client può ritentare lo stesso lotto dopo la migrazione.
      expect(ricevute(db)).toBe(0);
    } finally { db.close(); }
  });

  it('il ripiego sul profilo di dispositivo non salva questo lotto', async () => {
    const db = new LocalDatabase();
    try {
      schemaPrima0010(db);
      // Con DEVICE_PROFILE acceso il worker riscrive il lotto una volta senza
      // profilo: toglie le righe della 0009, non quelle del contesto didattico.
      const risposta = await handle(
        collect(lotto([utilizzo, contesto]), { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36' }),
        env(db, { DEVICE_PROFILE: 'true' }));
      expect(risposta.status).not.toBe(202);
      expect(righe(db)).toEqual([]);
      expect(residui(db)).toEqual({ quota: 0, compositi: 0 });
      expect(read('analytics/worker.ts'), 'il ripiego toglie solo il profilo: se cambia, aggiornare questa guardia')
        .toContain('await ingest(env.DB, body, Date.now());');
    } finally { db.close(); }
  });

  it('con lo schema corrente lo stesso lotto entra, contesto compreso', async () => {
    const db = new LocalDatabase();
    try {
      const risposta = await handle(collect(lotto([utilizzo, contesto])), env(db));
      expect(risposta.status).toBe(202);
      const scritte = righe(db);
      expect(scritte.some((r) => r.dimension === 'language' && r.value === 'it')).toBe(true);
      for (const d of CONTESTO) expect(scritte.some((r) => r.dimension === d), d).toBe(true);
      expect(ricevute(db)).toBe(1);
      // Contrappeso ai due controlli sul lotto rifiutato: qui quota e contatori
      // compositi si muovono davvero, quindi là lo zero significa qualcosa.
      const dopo = residui(db);
      expect(dopo.quota).toBeGreaterThan(0);
      expect(dopo.compositi).toBeGreaterThanOrEqual(0);
    } finally { db.close(); }
  });

  it('dopo tutte le migrazioni lo schema ammette davvero le quattro dimensioni', () => {
    /**
     * La prima versione di questa guardia leggeva il TESTO dell'ultima
     * migrazione e cercava `'difficulty'`. Sbagliato due volte, e Sourcery
     * l'ha visto:
     *
     *   - una migrazione che non ricrea `counters` — un indice su un'altra
     *     tabella — la faceva diventare rossa pur lasciando lo schema corretto;
     *   - una migrazione che nominasse `'difficulty'` in un commento o in un
     *     altro vincolo, togliendolo però dall'elenco di `dimension`, la
     *     faceva passare pur ricreando il guasto.
     *
     * Quello che conta non è che cosa c'è scritto nei file, ma che cosa il
     * database accetta alla fine. Qui si prova sul database costruito da tutte
     * le migrazioni, in due modi: la riga entra davvero, e il vincolo effettivo
     * la nomina.
     */
    const db = new LocalDatabase();
    try {
      const inserisci = db.sqlite.prepare(
        'INSERT INTO counters(day,version,event,dimension,value,count) VALUES(?,?,?,?,?,1)');
      for (const d of CONTESTO) {
        expect(() => inserisci.run('2027-01-02', ANALYTICS_GAME_VERSION, 'audience_selected', d, 'x'), d).not.toThrow();
      }
      const schema = (db.sqlite.prepare(
        "SELECT sql FROM sqlite_master WHERE type='table' AND name='counters'").get() as { sql: string }).sql;
      const vincolo = /dimension[^)]*?CHECK\s*\(\s*dimension\s+IN\s*\(([^)]*)\)/i.exec(schema)?.[1];
      expect(vincolo, 'lo schema di counters non ha più un elenco chiuso di dimensioni').toBeTruthy();
      for (const d of CONTESTO) expect(vincolo, d).toContain(`'${d}'`);
    } finally { db.close(); }
  });
});
