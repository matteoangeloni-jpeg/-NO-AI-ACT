import { authorized } from './auth';
import { aggregateCountsCsv, compositeCsv, csv, DailyQuotaExceeded, ingest, LIMITS, parseQuery, purge, readCells, readCompositeCells, retentionWindow, validateBatch } from './aggregation';
import type { CompositeReport } from './types';
import type { Env } from './types';
import { validateUsageBatch } from './beta-usage';
import { deviceProfile } from './device';
import { handleJournalAdmin, handleJournalCollector, purgeJournal } from './journal-worker';

const headers = {
  'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
};
function response(body: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...headers, 'Content-Type': 'application/json', ...extra } });
}
async function boundedJSON(request: Request): Promise<unknown> {
  if (!request.body) throw new Error('body');
  const reader = request.body.getReader(); const chunks: Uint8Array[] = []; let size = 0;
  const deadline = Date.now() + 5000;
  try {
    while (true) {
      let timer: ReturnType<typeof setTimeout> | undefined;
      const timeout = new Promise<never>((_, reject) => { timer = setTimeout(() => { void reader.cancel(); reject(new Error('timeout')); }, Math.max(1, deadline - Date.now())); });
      const part = await Promise.race([reader.read(), timeout]).finally(() => clearTimeout(timer));
      const { done, value } = part; if (done) break;
      size += value.byteLength; if (size > LIMITS.bytes) { await reader.cancel(); throw new Error('size'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(size); let offset = 0;
  for (const c of chunks) { bytes.set(c, offset); offset += c.length; }
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
}
export async function handle(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  try {
    // The same Worker can serve Insights and only /collect on the beta host.
    const collector = url.pathname === '/collect' || url.pathname.startsWith('/collect/v3/');
    if (collector && env.COLLECTION_HOST && url.hostname !== env.COLLECTION_HOST) return response({ error: 'not_found' }, 404);
    if (!collector && env.ADMIN_HOST && url.hostname !== env.ADMIN_HOST) return response({ error: 'not_found' }, 404);
    if (url.pathname.startsWith('/collect/v3/')) return await handleJournalCollector(request, env);
    if (url.pathname === '/collect') {
      if (env.COLLECTION_ENABLED !== 'true') return response({ error: 'collection_disabled' }, 503);
      if (!env.ALLOWED_ORIGIN || request.headers.get('Origin') !== env.ALLOWED_ORIGIN || url.search) return response({ error: 'forbidden' }, 403);
      const cors = { 'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN, 'Vary': 'Origin' };
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...headers, ...cors, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '600' } });
      if (request.method !== 'POST') return response({ error: 'method' }, 405, cors);
      if (!env.INGEST_LIMITER) return response({ error: 'limiter_unavailable' }, 503, cors);
      // Global key: no IP, UA, user identifier or fingerprint enters application storage.
      if (!(await env.INGEST_LIMITER.limit({ key: 'collect-global' })).success) return response({ error: 'rate_limited' }, 429, { ...cors, 'Retry-After': '60' });
      if (request.headers.get('DNT') === '1' || request.headers.get('Sec-GPC') === '1') return response({ accepted: false }, 200, cors);
      if (!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(request.headers.get('Content-Type') ?? '') || request.headers.has('Content-Encoding')) return response({ error: 'content_type' }, 415, cors);
      if (Number(request.headers.get('Content-Length') ?? 0) > LIMITS.bytes) return response({ error: 'payload_limit' }, 413, cors);
      let body: unknown;
      try { body = await boundedJSON(request); } catch (e) { return response({ error: 'invalid_body' }, e instanceof Error && e.message === 'size' ? 413 : 400, cors); }
      if (!validateBatch(body)) return response({ error: 'invalid_payload' }, 400, cors);
      if (env.USAGE_ONLY === 'true' && !validateUsageBatch(body)) return response({ error: 'usage_only' }, 400, cors);
      // DIS-01: le categorie di dispositivo si ricavano qui, dalle intestazioni
      // della richiesta in corso, e solo quando l'interruttore e' acceso. Lo UA
      // grezzo resta in memoria e non viene scritto.
      //
      // Se l'interruttore venisse acceso prima della migrazione 0009, il vincolo
      // CHECK rifiuterebbe le righe di dispositivo e con esse l'intera
      // transazione: i contatori di utilizzo sparirebbero in silenzio. Perche'
      // l'ordine sbagliato costi al massimo le categorie nuove, e mai quelle
      // vecchie, il lotto viene riscritto una volta senza profilo. La prima
      // transazione e' atomica: fallendo non lascia niente dietro di se'.
      const profile = env.DEVICE_PROFILE === 'true' ? deviceProfile(request) : undefined;
      try {
        try { await ingest(env.DB, body, Date.now(), profile); }
        catch (error) {
          if (!profile || error instanceof DailyQuotaExceeded) throw error;
          await ingest(env.DB, body, Date.now());
        }
      }
      catch (error) {
        if (error instanceof DailyQuotaExceeded) return response({ error: 'daily_quota_exceeded' }, 429, { ...cors, 'Retry-After': '86400' });
        throw error;
      }
      return response({ accepted: true }, 202, cors);
    }
    if (!['GET', 'HEAD'].includes(request.method)) return response({ error: 'method' }, 405);
    if (!await authorized(request, env)) return response({ error: 'authentication_required' }, 401,
      env.LOCAL_TEST === 'true' ? { 'WWW-Authenticate': 'Basic realm="Player Insights local test", charset="UTF-8"' } : {});
    if (!env.ADMIN_LIMITER || !(await env.ADMIN_LIMITER.limit({ key: 'admin-global' })).success) return response({ error: 'admin_rate_limited' }, 429);
    const journal = await handleJournalAdmin(request, env);
    if (journal) return journal;
    const compositeExports: Record<string, { report: CompositeReport; filename: string }> = {
      '/api/export/case-performance.csv': { report: 'case_performance', filename: 'player-insights-case-performance.csv' },
      '/api/export/decision-evidence.csv': { report: 'decision_evidence', filename: 'player-insights-decision-evidence.csv' },
      '/api/export/technical-quality.csv': { report: 'technical_quality', filename: 'player-insights-technical-quality.csv' }
    };
    if (url.pathname === '/api/stats' || url.pathname === '/api/export.csv' || url.pathname === '/api/export/aggregate-counts.csv' || compositeExports[url.pathname]) {
      const query = parseQuery(url); if (!query) return response({ error: 'invalid_query' }, 400);
      const now = Date.now(); const coverage = retentionWindow(query, now);
      const classification = env.DATA_CLASSIFICATION === 'synthetic' ? 'synthetic' : 'observed';
      const composite = compositeExports[url.pathname];
      if (composite) {
        const rows = await readCompositeCells(env.DB, composite.report, query, now);
        return new Response(compositeCsv(rows, classification, composite.report, query, now), { headers: { ...headers, 'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="${composite.filename}"`, 'X-Telemetry-Schema': '2', 'X-Game-Version': query.version ?? 'mixed',
          'X-Retention-From': coverage.retainedFrom, 'X-Retention-Clipped': String(coverage.clipped) } });
      }
      const rows = await readCells(env.DB, query, now);
      if (url.pathname.endsWith('.csv')) return new Response(url.pathname === '/api/export/aggregate-counts.csv'
        ? aggregateCountsCsv(rows, classification, query, now) : csv(rows, classification, query, now), { headers: { ...headers, 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="player-insights-aggregate-counts.csv"',
        'X-Telemetry-Schema': '1,2', 'X-Game-Version': query.version ?? 'mixed',
        'X-Retention-From': coverage.retainedFrom, 'X-Retention-Clipped': String(coverage.clipped) } });
      return response({ classification, collectionEnabled: env.COLLECTION_ENABLED === 'true', localEnvironment: env.LOCAL_TEST === 'true', query, threshold: LIMITS.threshold, rows, generatedAt: new Date(now).toISOString(), dayBasis: 'UTC receipt day', retentionDays: LIMITS.retentionDays, retentionWindow: coverage });
    }
    if (url.pathname.startsWith('/api/') || !['/', '/dashboard.js', '/forecast.js', '/dashboard.css', '/journal.js'].includes(url.pathname)) return response({ error: 'not_found' }, 404);
    if (!env.ASSETS) return response({ error: 'assets_unavailable' }, 503);
    const asset = await env.ASSETS.fetch(request);
    const result = new Response(request.method === 'HEAD' ? null : asset.body, asset);
    for (const [key, value] of Object.entries(headers)) result.headers.set(key, value);
    return result;
  } catch {
    // Deliberately do not log incoming bodies, credentials or exception SQL.
    const origin=request.headers.get('Origin');
    return response({ error: 'temporarily_unavailable' }, 503,
      url.pathname.startsWith('/collect/v3/')&&origin&&['https://www.no-ai-act.eu','https://beta.no-ai-act.eu'].includes(origin)
        ? {'Access-Control-Allow-Origin':origin,'Vary':'Origin'}:{});
  }
}
export default {
  fetch: handle,
  async scheduled(_event: unknown, env: Env): Promise<void> { await purge(env.DB); await purgeJournal(env.DB); }
};
