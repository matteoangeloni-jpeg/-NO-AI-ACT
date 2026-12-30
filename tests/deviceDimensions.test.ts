import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LocalDatabase } from '../analytics/local-db';
import { ingest, parseQuery, project, projectComposite, readCells, validateBatch, type Batch } from '../analytics/aggregation';
import { projectDevice as projectDeviceRows } from '../analytics/aggregation';
import { handle } from '../analytics/worker';
import { deviceProfile, DEVICE_DIMENSIONS, UNKNOWN_PROFILE, type DeviceProfile } from '../analytics/device';
import { DIMENSIONS, type Env } from '../analytics/types';
import { ANALYTICS_GAME_VERSION, ANALYTICS_SCHEMA_VERSION, type AnalyticsAggregate } from '../src/game/systems/analyticsSchema';

/**
 * DIS-01 · GUARDIA DELLE CATEGORIE DI DISPOSITIVO.
 *
 * La promessa pubblica è precisa: il gioco non legge niente dal dispositivo,
 * il collector ricava categorie grossolane dalle intestazioni che il browser
 * manda da sé, e né lo User-Agent grezzo né l'indirizzo IP finiscono nel
 * database. Questi test diventano rossi se una qualsiasi di quelle tre cose
 * smette di essere vera.
 */
const root = resolve(__dirname, '..');
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');
const CHROME_ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const SAFARI_IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const base: AnalyticsAggregate = { schemaVersion: ANALYTICS_SCHEMA_VERSION, gameVersion: ANALYTICS_GAME_VERSION,
  event: 'game_started', properties: { language: 'it', mode: 'turno', phase: 'menu' }, count: 12 };
const batch = (cells = [base]): Batch => ({ batchId: crypto.randomUUID(), cells });
const request = (headers: Record<string, string>) => new Request('https://telemetry.invalid/collect', { headers });
const profile = (headers: Record<string, string>) => deviceProfile(request(headers));
const allowed = { async limit() { return { success: true }; } };
function env(db: LocalDatabase, extra: Partial<Env> = {}): Env {
  return { DB: db, COLLECTION_ENABLED: 'true', ALLOWED_ORIGIN: 'https://www.no-ai-act.eu', LOCAL_TEST: 'true',
    LOCAL_PASSWORD: 'a-local-only-secret-at-least-24-characters', INGEST_LIMITER: allowed, ADMIN_LIMITER: allowed, ...extra };
}
function collect(body: unknown, headers: Record<string, string> = {}) {
  return new Request('https://telemetry.invalid/collect', { method: 'POST', body: JSON.stringify(body),
    headers: { Origin: 'https://www.no-ai-act.eu', 'Content-Type': 'application/json', ...headers } });
}
const stored = (db: LocalDatabase) => db.sqlite.prepare('SELECT dimension,value,count,event FROM counters').all() as
  { dimension: string; value: string; count: number; event: string }[];

describe('le categorie si ricavano dalle sole intestazioni spontanee', () => {
  it('riconosce telefono, tablet e computer', () => {
    expect(profile({ 'User-Agent': CHROME_ANDROID }).deviceClass).toBe('mobile');
    expect(profile({ 'User-Agent': SAFARI_IPHONE }).deviceClass).toBe('mobile');
    expect(profile({ 'User-Agent': 'Mozilla/5.0 (Linux; Android 13; SM-X710) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36' }).deviceClass).toBe('tablet');
    expect(profile({ 'User-Agent': 'Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Version/17.5 Safari/604.1' }).deviceClass).toBe('tablet');
    expect(profile({ 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36' }).deviceClass).toBe('desktop');
  });

  it('legge il client hint a bassa entropia quando c\u0027è, senza chiederne altri', () => {
    expect(profile({ 'Sec-CH-UA-Mobile': '?1', 'Sec-CH-UA-Platform': '"Android"' })).toMatchObject({ deviceClass: 'mobile', osFamily: 'android' });
    expect(profile({ 'Sec-CH-UA-Mobile': '?0', 'Sec-CH-UA-Platform': '"Windows"' })).toMatchObject({ deviceClass: 'desktop', osFamily: 'windows' });
    // Nessun Accept-CH da nessuna parte: chiederlo sarebbe passare agli hint
    // ad alta entropia, cioè a un accesso al terminale da consentire.
    for (const file of ['analytics/worker.ts', 'analytics/device.ts', 'analytics/usage-worker.ts', 'analytics/dashboard/dashboard.js']) {
      expect(read(file), file).not.toMatch(/Accept-CH|sec-ch-ua-(?:full-version|model|arch|bitness|platform-version)/i);
    }
    expect(read('analytics/device.ts')).not.toMatch(/userAgentData|screen\.|deviceMemory|hardwareConcurrency/);
  });

  it('distingue le famiglie di browser nell\u0027ordine giusto', () => {
    expect(profile({ 'User-Agent': CHROME_ANDROID }).browserFamily).toBe('chrome');
    expect(profile({ 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0' }).browserFamily).toBe('edge');
    expect(profile({ 'User-Agent': 'Mozilla/5.0 (Android 14; Mobile) SamsungBrowser/23.0 Chrome/115.0.0.0 Mobile Safari/537.36' }).browserFamily).toBe('samsung');
    expect(profile({ 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0) Gecko/20100101 Firefox/133.0' }).browserFamily).toBe('firefox');
    expect(profile({ 'User-Agent': SAFARI_IPHONE }).browserFamily).toBe('safari');
    expect(profile({ 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0) Chrome/131.0.0.0 Safari/537.36 OPR/116.0.0.0' }).browserFamily).toBe('opera');
  });

  it('l\u0027hint esplicito vince sull\u0027euristica Android (telefono con UA ridotto)', () => {
    // Uno UA ridotto puo' perdere il token «Mobile»: senza l'ordine giusto quel
    // telefono finirebbe fra i tablet.
    expect(profile({ 'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
      'Sec-CH-UA-Mobile': '?1' }).deviceClass).toBe('mobile');
    expect(profile({ 'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
      'Sec-CH-UA-Mobile': '?0' }).deviceClass).toBe('tablet');
    // Un tablet dichiarato nello UA resta tablet anche con l'hint acceso: i
    // token espliciti vengono prima. Dove il token non c'e', vince l'hint.
    expect(profile({ 'User-Agent': 'Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Version/17.5 Safari/604.1',
      'Sec-CH-UA-Mobile': '?1' }).deviceClass).toBe('tablet');
  });

  it('senza intestazioni, o con un paese che non si legge, resta «non determinato»', () => {
    expect(profile({})).toEqual(UNKNOWN_PROFILE);
    expect(profile({ 'User-Agent': 'qualcosa-di-ignoto/1.0' })).toEqual(UNKNOWN_PROFILE);
    expect(profile({ 'CF-IPCountry': 'T1' }).country).toBe('ZZ'); // rete anonimizzante
    expect(profile({ 'CF-IPCountry': 'italia' }).country).toBe('ZZ');
    expect(profile({ 'CF-IPCountry': 'it' }).country).toBe('IT');
  });

  it('non restituisce mai un valore grezzo', () => {
    const values = Object.values(profile({ 'User-Agent': CHROME_ANDROID, 'CF-IPCountry': 'IT' }));
    expect(values.join(' ')).not.toMatch(/Mozilla|AppleWebKit|SM-S911B|131/);
    for (const value of values) expect(value.length).toBeLessThanOrEqual(40);
  });
});

describe('quel che arriva nel database', () => {
  it('scrive le categorie come dimensioni marginali, senza User-Agent né IP', async () => {
    const db = new LocalDatabase();
    try {
      await ingest(db, batch(), Date.now(), profile({ 'User-Agent': CHROME_ANDROID, 'CF-IPCountry': 'IT', 'CF-Connecting-IP': '203.0.113.7' }));
      const rows = stored(db);
      expect(rows.filter(r => DEVICE_DIMENSIONS.includes(r.dimension as never)).map(r => `${r.dimension}=${r.value}`).sort())
        .toEqual(['browserFamily=chrome', 'country=IT', 'deviceClass=mobile', 'osFamily=android']);
      const dump = JSON.stringify(rows);
      expect(dump).not.toMatch(/Mozilla|AppleWebKit|SM-S911B|203\.0\.113\.7/);
      // Il conteggio è quello dell'evento, non una somma in più.
      expect(rows.filter(r => r.dimension === 'deviceClass').every(r => r.count === base.count && r.event === 'game_started')).toBe(true);
    } finally { db.close(); }
  });

  it('senza l\u0027interruttore acceso non scrive nessuna categoria di dispositivo', async () => {
    const db = new LocalDatabase();
    try {
      const response = await handle(collect(batch(), { 'User-Agent': CHROME_ANDROID, 'CF-IPCountry': 'IT' }), env(db));
      expect(response.status).toBe(202);
      expect(stored(db).some(r => DEVICE_DIMENSIONS.includes(r.dimension as never))).toBe(false);
    } finally { db.close(); }
  });

  it('con l\u0027interruttore acceso le scrive, e l\u0027accesso resta sotto la stessa soglia', async () => {
    const db = new LocalDatabase();
    try {
      const response = await handle(collect(batch([{ ...base, count: 9 }]), { 'User-Agent': SAFARI_IPHONE, 'CF-IPCountry': 'FR' }),
        env(db, { DEVICE_PROFILE: 'true' }));
      expect(response.status).toBe(202);
      expect(stored(db).filter(r => r.dimension === 'osFamily')).toEqual([{ dimension: 'osFamily', value: 'ios', count: 9, event: 'game_started' }]);
      // Nove eventi stanno sotto la soglia di dieci: scritti sì, leggibili no.
      const query = parseQuery(new URL('https://insights.invalid/api/stats?dimension=osFamily'))!;
      expect(await readCells(db, query)).toEqual([]);
    } finally { db.close(); }
  });

  it('un valore fuori elenco non entra nei contatori, da nessun chiamante', () => {
    const forged = { deviceClass: 'Mozilla/5.0 (Linux; Android 14; SM-S911B)', osFamily: 'android',
      browserFamily: 'chrome', country: 'italia' } as unknown as DeviceProfile;
    const rows = projectDeviceRows(batch(), '2026-12-29', forged);
    expect(rows.map(r => r.dimension).sort()).toEqual(['browserFamily', 'osFamily']);
    expect(JSON.stringify(rows)).not.toMatch(/Mozilla|italia/);
  });

  it('acceso prima della migrazione, perde le categorie nuove ma non i contatori vecchi', async () => {
    const db = new LocalDatabase();
    try {
      // Schema precedente alla 0009: il vincolo CHECK non conosce le nuove dimensioni.
      db.sqlite.exec(`DROP TABLE counters; CREATE TABLE counters (
        day TEXT NOT NULL, version TEXT NOT NULL, event TEXT NOT NULL,
        dimension TEXT NOT NULL CHECK(dimension IN ('all','language','mode','caseId','phase','result','durationBucket','hintUsed','tutorialVersion')),
        value TEXT NOT NULL, count INTEGER NOT NULL CHECK(typeof(count)='integer' AND count>0 AND count<=100000),
        PRIMARY KEY(day,version,event,dimension,value)) WITHOUT ROWID;`);
      const response = await handle(collect(batch(), { 'User-Agent': CHROME_ANDROID, 'CF-IPCountry': 'IT' }),
        env(db, { DEVICE_PROFILE: 'true' }));
      expect(response.status).toBe(202);
      const rows = stored(db);
      expect(rows.some(r => r.dimension === 'language' && r.value === 'it')).toBe(true);
      expect(rows.some(r => DEVICE_DIMENSIONS.includes(r.dimension as never))).toBe(false);
    } finally { db.close(); }
  });

  it('le categorie restano fuori dai report compositi e dalle proprietà del gioco', () => {
    const composites = projectComposite(batch([{ ...base, event: 'case_completed',
      properties: { language: 'it', mode: 'turno', phase: 'case', caseId: 'case_scoring', result: 'correct', durationBucket: '5_to_15m', hintUsed: false } }]), '2026-12-29');
    for (const cell of composites) for (const key of DEVICE_DIMENSIONS) expect(Object.keys(cell.dimensions)).not.toContain(key);
    // Un client che provasse a dichiarare il dispositivo da sé viene rifiutato.
    expect(validateBatch({ batchId: crypto.randomUUID(), cells: [{ ...base, properties: { ...base.properties, deviceClass: 'mobile' } }] })).toBe(false);
    expect(project(batch(), '2026-12-29').some(c => DEVICE_DIMENSIONS.includes(c.dimension as never))).toBe(false);
  });

  it('la dashboard può interrogare le nuove dimensioni, e la migrazione le ammette', () => {
    for (const dimension of DEVICE_DIMENSIONS) {
      expect(DIMENSIONS).toContain(dimension);
      expect(parseQuery(new URL(`https://insights.invalid/api/stats?dimension=${dimension}`))).toMatchObject({ dimension });
    }
    // TEL-01 · la guardia non è più appuntata al nome 0009: ogni migrazione
    // successiva deve riportare queste dimensioni verbatim, altrimenti
    // ricreerebbe il guasto che la 0009 ha chiuso. Vincolare il nome rendeva
    // rossa la guardia per il solo fatto di aggiungerne un'altra.
    const migrations = readdirSync(resolve(root, 'analytics/migrations')).sort();
    const latest = migrations[migrations.length - 1];
    for (const dimension of DEVICE_DIMENSIONS) expect(read(`analytics/migrations/${latest}`)).toContain(`'${dimension}'`);
    const dashboard = read('analytics/dashboard/dashboard.js');
    for (const dimension of DEVICE_DIMENSIONS) expect(dashboard).toContain(`'${dimension}'`);
  });

  it('il gioco non legge il dispositivo: nessuna lettura del terminale nel client', () => {
    const banned = /navigator\.userAgent|userAgentData|navigator\.deviceMemory|hardwareConcurrency|screen\.(?:width|height)|devicePixelRatio|navigator\.platform/;
    const offenders = ['src/game/systems/AnalyticsSystem.ts', 'src/game/systems/analyticsSchema.ts',
      'src/game/systems/analyticsInstrumentation.ts', 'analytics/client-bridge.ts', 'analytics/beta-usage.ts']
      .filter(file => banned.test(read(file)));
    expect(offenders, `lettura del dispositivo in: ${offenders.join(', ')}`).toEqual([]);
  });
});

describe('l\u0027avviso pubblico resta vero', () => {
  const notice = read('public/game-statistics.html');
  it('nomina le categorie di dispositivo in tutte e sette le lingue', () => {
    const sentinels = ['dispositivo', 'device', 'appareil', 'Gerät', 'dispositivo', 'dispositivo', 'apparaat'];
    for (const word of new Set(sentinels)) expect(notice, word).toContain(word);
    // Una riga per lingua: sette blocchi, sette menzioni almeno.
    expect((notice.match(/dispositivo|device|appareil|Gerät|apparaat/g) ?? []).length).toBeGreaterThanOrEqual(7);
  });
  it('continua a dire che User-Agent e IP non vengono conservati', () => {
    expect(notice).toMatch(/User-Agent/);
  });
});
