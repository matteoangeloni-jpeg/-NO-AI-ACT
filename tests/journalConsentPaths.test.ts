import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, vi } from 'vitest';
import { SessionJournal, type JournalStorage } from '../src/game/systems/SessionJournal';
import { JOURNAL_POLICY, type JournalEvent } from '../analytics/journal-schema';

/**
 * IL REGISTRO PUÒ FALLIRE; LA PARTITA NO (difetto G06).
 *
 * COSA PROVA QUESTA GUARDIA. Le cinque risposte che il brief chiede di
 * simulare sul percorso del consenso — successo, rifiuto, timeout, servizio
 * indisponibile e nuovo tentativo — più revoca, export e segnale di privacy.
 * Le prove esistenti (tests/sessionJournal.test.ts) coprono il consenso
 * concesso e negato e l'assenza di invii prima del consenso; qui si entra
 * nelle vie di errore, che prima nessun test attraversava.
 *
 * LE TRE REGOLE CHE NON DEVONO CEDERE.
 *
 *   1. Nessuna conferma fittizia: se il server non conferma, lo stato non
 *      diventa mai «registro attivo» e nessuna sessione viene aperta.
 *   2. Nessun invio prima del consenso: una `start` fallita non lascia nulla
 *      in coda e nessuna chiamata diversa da `start`.
 *   3. Nessun blocco della partita: nessun percorso di errore solleva
 *      un'eccezione fuori dal registro, e dopo un fallimento il registro
 *      resta utilizzabile.
 *
 * In più: gli eventi già accodati non si perdono e non si duplicano quando
 * la consegna fallisce e viene ritentata.
 *
 * Dati sintetici, nessuna richiesta reale: `fetch` è una funzione di prova e
 * ogni chiamata è registrata.
 */

const NOW = Date.UTC(2026, 11, 29, 9);

type Risposta = (operation: string, body: Record<string, unknown>) => Promise<Response>;

function banco(risposta: Risposta) {
  let now = NOW;
  let blocked = false;
  const map = new Map<string, string>();
  const storage: JournalStorage = {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => { map.set(k, v); },
    removeItem: (k) => { map.delete(k); }
  };
  const calls: Array<{ operation: string; body: Record<string, unknown> }> = [];
  const send = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const operation = String(input).split('/').slice(-1)[0] ?? '';
    const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
    calls.push({ operation, body });
    return risposta(operation, body);
  });
  const config = {
    enabled: true,
    endpoint: 'https://esempio.invalid/collect/v3',
    storage,
    fetch: send as unknown as typeof fetch,
    now: () => now,
    privacyBlocked: () => blocked
  };
  const journal = new SessionJournal(config);
  journal.setContextProvider(() => ({
    language: 'it', mode: 'turno', phase: 'evidence', caseId: 'case_scoring',
    difficulty: 'standard', mission: 'full', audience: 'casual'
  }));
  return { journal, calls, map, storage, config, advance: (n: number) => { now += n; }, block: () => { blocked = true; } };
}

const concessione = {
  sessionId: '11111111-2222-4333-8444-555555555555',
  token: 'a'.repeat(64),
  policyVersion: JOURNAL_POLICY,
  qualitative: false,
  createdAt: NOW,
  activeUntil: NOW + 86400000,
  expiresAt: NOW + 90 * 86400000
};

const successo: Risposta = async (operation, body) => {
  if (operation === 'start') return Response.json({ ...concessione, qualitative: body.qualitative === true }, { status: 201 });
  if (operation === 'events') return Response.json({ acceptedIds: (body.events as JournalEvent[]).map((e) => e.id) }, { status: 202 });
  if (operation === 'revoke') return Response.json({ deleted: true }, { status: 200 });
  return Response.json({ session: { id: concessione.sessionId }, events: [] }, { status: 200 });
};

describe('G06 · le cinque risposte del percorso di consenso', () => {
  it('successo: la sessione si apre solo dopo la concessione e gli eventi arrivano una volta sola', async () => {
    const b = banco(successo);
    expect(await b.journal.start(true, false)).toBe(true);
    // `start` accoda subito `recording_started`, quindi lo stato è «attivo:
    // invio in attesa» finché la coda non è stata consegnata.
    expect(b.journal.status).toBe('pending');
    expect(b.journal.active).toBe(true);
    b.journal.record('case_started', { caseId: 'case_scoring' });
    expect(await b.journal.flush()).toBe(true);
    const inviati = b.calls.filter((c) => c.operation === 'events').flatMap((c) => c.body.events as JournalEvent[]);
    expect(inviati.filter((e) => e.type === 'case_started')).toHaveLength(1);
    expect(b.journal.pendingCount).toBe(0);
  });

  it('rifiuto: nessuna sessione, nessuna conferma fittizia, nessun invio', async () => {
    const b = banco(async (operation) =>
      operation === 'start' ? Response.json({ error: 'policy_version' }, { status: 403 }) : Response.json({}, { status: 500 }));
    expect(await b.journal.start(true, true)).toBe(false);
    expect(b.journal.status).not.toBe('recording');
    expect(b.journal.sessionId).toBeUndefined();
    b.journal.record('case_started', { caseId: 'case_scoring' });
    expect(b.journal.pendingCount).toBe(0);
    expect(b.calls.map((c) => c.operation)).toEqual(['start']);
  });

  it('timeout: la promessa rifiutata non esce dal registro e lo stato resta in attesa di un nuovo tentativo', async () => {
    const b = banco(async () => { throw new DOMException('The operation was aborted.', 'TimeoutError'); });
    await expect(b.journal.start(true, false)).resolves.toBe(false);
    expect(b.journal.status).toBe('retry');
    expect(b.journal.sessionId).toBeUndefined();
    await expect(b.journal.flush()).resolves.toBe(false);
    await expect(b.journal.revoke()).resolves.toBe(true); // nessuna concessione da cancellare
  });

  it('servizio indisponibile: gli eventi restano in coda, non si perdono e non si duplicano', async () => {
    let giu = false;
    const b = banco(async (operation, body) => {
      if (giu) return Response.json({ error: 'unavailable' }, { status: 503 });
      return successo(operation, body);
    });
    expect(await b.journal.start(true, false)).toBe(true);
    b.journal.record('case_started', { caseId: 'case_scoring' });
    b.journal.record('evidence_opened', { caseId: 'case_scoring' });
    giu = true;
    expect(await b.journal.flush()).toBe(false);
    expect(b.journal.status).toBe('retry');
    // `recording_started` più i due eventi registrati qui.
    expect(b.journal.pendingCount).toBe(3);
    // Nuovo tentativo: gli stessi tre eventi, consegnati una volta sola.
    giu = false;
    expect(await b.journal.flush()).toBe(true);
    expect(b.journal.pendingCount).toBe(0);
    // Il tentativo fallito e quello riuscito portano gli STESSI identificativi:
    // la consegna è «almeno una volta» e la deduplicazione sta sul server
    // (`ON CONFLICT(session_id,event_id) DO NOTHING` in analytics/journal-worker.ts,
    // verificato nel controllo qui sotto). Il requisito è che nessun evento si
    // perda e che nessuno cambi identità fra un tentativo e l'altro.
    const perChiamata = b.calls.filter((c) => c.operation === 'events')
      .map((c) => (c.body.events as JournalEvent[]).map((e) => e.id).join(','));
    expect(perChiamata).toHaveLength(2);
    expect(perChiamata[0], 'il nuovo tentativo ha cambiato gli eventi').toBe(perChiamata[1]);
    expect(new Set((perChiamata[0] ?? '').split(',')).size).toBe(3);
  });

  it('il server scarta i doppioni del nuovo tentativo', () => {
    const worker = readFileSync(resolve(__dirname, '../analytics/journal-worker.ts'), 'utf8');
    expect(worker).toContain('ON CONFLICT(session_id,event_id) DO NOTHING');
  });

  it('nuovo tentativo dopo un rifiuto: il registro resta utilizzabile', async () => {
    let primaVolta = true;
    const b = banco(async (operation, body) => {
      if (operation === 'start' && primaVolta) { primaVolta = false; return Response.json({ error: 'busy' }, { status: 503 }); }
      return successo(operation, body);
    });
    expect(await b.journal.start(true, false)).toBe(false);
    expect(b.journal.status).toBe('retry');
    expect(await b.journal.start(true, false)).toBe(true);
    expect(b.journal.active).toBe(true);
  });
});

describe('G06 · revoca, export e segnale di privacy', () => {
  it('revoca non confermata: la coda si svuota, la concessione resta per ritentare', async () => {
    let giu = false;
    const b = banco(async (operation, body) => {
      if (operation === 'revoke' && giu) return Response.json({ error: 'deletion_pending' }, { status: 503 });
      return successo(operation, body);
    });
    await b.journal.start(true, false);
    b.journal.record('case_started', { caseId: 'case_scoring' });
    giu = true;
    expect(await b.journal.revoke()).toBe(false);
    expect(b.journal.status).toBe('revoking');
    expect(b.journal.pendingCount).toBe(0);
    expect(b.journal.sessionId, 'senza concessione la cancellazione non si può ritentare').toBeDefined();
    giu = false;
    expect(await b.journal.revoke()).toBe(true);
    expect(b.journal.status).toBe('deleted');
    expect(b.journal.sessionId).toBeUndefined();
  });

  it('export fallito segnala l’errore invece di restituire dati inventati', async () => {
    const b = banco(async (operation, body) => {
      if (operation === 'export') return Response.json({ error: 'export_failed' }, { status: 503 });
      return successo(operation, body);
    });
    await b.journal.start(true, false);
    await expect(b.journal.exportData()).rejects.toThrow('export_failed');
  });

  it('un segnale di privacy sopravvenuto cancella il registro ripreso da un’altra scheda', async () => {
    const b = banco(successo);
    await b.journal.start(true, false);
    b.journal.record('case_started', { caseId: 'case_scoring' });
    const ripreso = new SessionJournal({ ...b.config, privacyBlocked: () => true });
    ripreso.restore();
    expect(ripreso.status).toBe('revoking');
    expect(ripreso.pendingCount, 'eventi in coda sopravvissuti al segnale di privacy').toBe(0);
    expect(ripreso.active).toBe(false);
  });
});

describe('G06 · il pannello del consenso', () => {
  const src = readFileSync(resolve(__dirname, '../src/game/ui/sessionJournalNotice.ts'), 'utf8');

  it('le due caselle partono deselezionate e il consenso ai testi è separato', () => {
    expect(src).toContain('input.checked=false');
    expect(src).toContain('const adult=check(copy.adult),writing=check(copy.writing)');
    expect(src).toContain('sessionJournal.start(true,writing.checked)');
  });

  it('i contatori si attivano solo dopo una concessione confermata', () => {
    expect(src).toContain('if(ok){analytics.enable();');
    expect(src, 'i contatori si attivano prima della conferma').not.toMatch(/analytics\.enable\(\);[^}]*await sessionJournal\.start/);
  });

  it('un fallimento resta visibile e lascia aperto il pannello', () => {
    // Il messaggio non va appeso al testo di stato: il primo refresh lo
    // cancellerebbe. È uno stato del pannello, come per l'export.
    expect(src, 'il fallimento viene appeso al testo di stato').not.toContain('status.textContent+=` — ${copy.failure}`');
    expect(src).toMatch(/if\(ok\)\{analytics\.enable\(\);[^}]*close\(\);\}else\{operationError=true;refresh\(\);\}/);
    expect(src).toContain('${operationError?` — ${copy.failure}`:\'\'}');
  });
});
