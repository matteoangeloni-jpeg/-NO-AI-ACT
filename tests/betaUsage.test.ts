import { describe, expect, it } from 'vitest';
import { Analytics, resolveProvider, type AnalyticsConfig } from '../src/game/systems/AnalyticsSystem';
import { USAGE_PROPERTY_KEYS, validateUsageBatch } from '../analytics/beta-usage';
import { handle } from '../analytics/worker';
import type { Env } from '../analytics/types';

const config: AnalyticsConfig = { dev: false, provider: 'first-party', releaseChannel: 'beta',
  origin: 'https://beta.no-ai-act.eu', remoteApproved: true,
  approvedEndpoints: ['https://beta.no-ai-act.eu/collect'] };
function play(a: Analytics) {
  a.startSession('new'); a.page('case'); a.startCase('case_scoring');
  a.track('report_signed', { caseId: 'case_scoring', result: 'wrong' });
  a.track('case_completed', { caseId: 'case_scoring', result: 'wrong' });
}
describe('minimal voluntary beta collection', () => {
  it('requires the exact approved origin/channel and never enables previews', () => {
    expect(resolveProvider(config)).toBe('first-party');
    for (const change of [{ releaseChannel: 'production' }, { origin: 'https://www.no-ai-act.eu' },
      { origin: 'https://no-ai-act-beta.pages.dev' }, { remoteApproved: false }, { doNotTrack: true }]) {
      expect(resolveProvider({ ...config, ...change })).toBe('off');
    }
  });
  it('records automatically only with explicit automatic configuration and respects browser privacy signals', async () => {
    const calls: unknown[] = [];
    const a = new Analytics({ ...config, collectionMode: 'automatic' }, (_url, body) => { calls.push(body); });
    play(a); await a.flush(); expect(calls).toHaveLength(1);
    a.disable(); play(a); await a.flush(); expect(calls).toHaveLength(1);
    const blocked = new Analytics({ ...config, collectionMode: 'automatic', doNotTrack: true });
    blocked.enable(); play(blocked); expect(blocked.snapshot()).toEqual([]);
    expect(resolveProvider({ ...config, releaseChannel: 'production', origin: 'https://www.no-ai-act.eu',
      approvedEndpoints: ['https://beta.no-ai-act.eu/collect'] })).toBe('first-party');
  });
  it('does not record or transmit before opt-in; revocation clears the buffer', async () => {
    const calls: unknown[] = []; const a = new Analytics(config, (_url, body) => { calls.push(body); });
    play(a); await a.flush(); expect(a.snapshot()).toEqual([]); expect(calls).toEqual([]);
    a.enable(); play(a); expect(a.snapshot().length).toBeGreaterThan(0);
    a.disable(); await a.flush(); expect(a.snapshot()).toEqual([]); expect(calls).toEqual([]);
  });
  // TEL-01 · v5.5 — la guardia precedente vietava esito, durata e aiuto negli
  // aggregati. Quel divieto era la causa dei `n.d.` nella dashboard, non una
  // garanzia di privacy: sono categorie chiuse senza identificatori. La guardia
  // ora asserisce il contratto nuovo, e resta rossa se tornano le chiavi vietate.
  it('ships outcomes, durations and bands as closed aggregate categories', async () => {
    const calls: unknown[] = []; const a = new Analytics(config, (_url, body) => { calls.push(body); });
    a.enable(); play(a); await a.flush();
    expect(calls).toHaveLength(1); expect(validateUsageBatch(calls[0])).toBe(true);
    const cells = (calls[0] as { cells: { event: string; properties: Record<string, unknown> }[] }).cells;
    const completed = cells.find(cell => cell.event === 'usage_case_completed');
    expect(completed?.properties).toMatchObject({ caseId: 'case_scoring', result: 'wrong',
      durationBucket: 'under_1m', hintUsed: false });
    expect(cells.find(cell => cell.event === 'report_signed')?.properties.result).toBe('wrong');
    expect(a.snapshot()).toEqual([]);
  });
  it('never ships free text, identifiers, evidence indices or exact timings', async () => {
    const calls: unknown[] = []; const a = new Analytics(config, (_url, body) => { calls.push(body); });
    a.enable(); play(a);
    a.track('hint_requested', { caseId: 'case_scoring' });
    a.evidenceAction('case_scoring', 0, true, true);
    await a.flush();
    const cells = (calls[0] as { cells: { event: string; properties: Record<string, unknown> }[] }).cells;
    for (const cell of cells) {
      for (const key of Object.keys(cell.properties)) expect(USAGE_PROPERTY_KEYS).toContain(key);
      for (const value of Object.values(cell.properties)) expect(typeof value).not.toBe('number');
    }
    const payload = JSON.stringify(calls[0]);
    for (const denied of ['email', 'sessionId', 'attemptId', 'ipAddress', 'userAgent', 'writing',
      'activeMs', 'elapsedMs', 'evidenceIndex', 'hypothesis']) expect(payload).not.toContain(denied);
    expect(a.snapshot()).toEqual([]);
  });
  it('retries the same batch ID after an ambiguous network error', async () => {
    const ids: unknown[] = []; let fail = true;
    const a = new Analytics(config, (_url, body) => { ids.push(body.batchId); if (fail) { fail = false; throw new Error('network'); } });
    a.enable(); play(a); expect(await a.flush()).toBe(false); expect(await a.flush()).toBe(true);
    expect(ids).toHaveLength(2); expect(ids[0]).toBe(ids[1]);
    // TEL-01 · v5.5 — il primo tentativo fallito lascia dietro di sé una sola
    // cella `interface_error: analytics_transport`, non ancora consegnata.
    // È la traccia del guasto, ed è il motivo per cui quel codice è limitato a
    // una volta per sessione: altrimenti si alimenterebbe da solo.
    expect(a.snapshot().map(cell => cell.properties.errorCode)).toEqual(['analytics_transport']);
  });
  it('preserves concurrent increments and abandons retries before receipt expiry', async () => {
    let now = 0; let fail = true;
    const a = new Analytics(config, () => { if (fail) throw new Error('network'); }, () => now);
    a.enable(); play(a); await a.flush(); now = 23 * 3600000; fail = false;
    expect(await a.flush()).toBe(false); expect(a.snapshot()).toEqual([]);
  });
  it('the deployed intake rejects the legacy detailed schema and never exposes admin data', async () => {
    const a = new Analytics({ dev: true }); play(a);
    const detailed = { batchId: crypto.randomUUID(), cells: a.snapshot() };
    const env = { COLLECTION_ENABLED: 'true', USAGE_ONLY: 'true', COLLECTION_HOST: 'beta.no-ai-act.eu',
      ADMIN_HOST: 'insights.no-ai-act.eu', ALLOWED_ORIGIN: 'https://beta.no-ai-act.eu',
      INGEST_LIMITER: { limit: async () => ({ success: true }) },
      DB: { prepare: () => { throw new Error('must not query'); }, batch: async () => { throw new Error('must not write'); } } } as Env;
    const response = await handle(new Request('https://beta.no-ai-act.eu/collect', { method: 'POST',
      headers: { Origin: 'https://beta.no-ai-act.eu', 'Content-Type': 'application/json' }, body: JSON.stringify(detailed) }), env);
    expect(response.status).toBe(400);
    expect((await handle(new Request('https://beta.no-ai-act.eu/api/stats'), env)).status).toBe(404);
    expect((await handle(new Request('https://insights.no-ai-act.eu/api/stats'), env)).status).toBe(401);
  });
});
