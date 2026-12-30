import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { SaveSystem, defaultSave, migrateV1toV2 } from '../src/game/systems/SaveSystem';
import { planGame } from '../src/game/data/gameModes';
import { PLAYABLE_CASES } from '../src/game/data/cases';
import { LANGUAGE_CODES } from '../src/game/i18n';
import type { SaveData } from '../src/game/data/types';
import { DRAFT_SCHEMA } from '../src/game/systems/caseDraft';

/**
 * IL SALVATAGGIO NON CAMBIA QUANDO CAMBIA LA LINGUA (difetto G07).
 *
 * COSA PROVA QUESTA GUARDIA. Le cinque situazioni che il brief chiede —
 * nuova partita, ripresa dopo ricarica, bozza, cambio lingua, migrazione
 * v1 → v2 — per la parte che si può provare senza un browser, più il
 * comportamento del Ripasso quando non c'è nulla da ripassare.
 *
 * La migrazione e le semantiche di caricamento hanno già il loro contratto in
 * tests/saveCompat.test.ts e non vengono ripetute qui. Quello che mancava:
 *
 *   - che passare da una lingua all'altra non tocchi progressi, esiti,
 *     identificativi dei fascicoli, bozze, indicatori né l'ora di inizio;
 *   - che il Ripasso selezioni esattamente i fascicoli chiusi male;
 *   - che senza errori da ripassare la modalità si dichiari indisponibile
 *     invece di proporre una partita vuota;
 *   - che `persist()` resti disarmato durante il Ripasso, cioè che il
 *     salvataggio firmato non venga mai riscritto dalla copia di lavoro.
 *
 * Il percorso completo in browser — giocare, ricaricare, cambiare lingua,
 * entrare e uscire dal Ripasso — sta in scripts/smoke/final-modes-smoke.mjs,
 * che dal 29 dicembre 2026 gira su tutte e sette le lingue e non più su tre.
 */

class MemoryStorage {
  store = new Map<string, string>();
  getItem(k: string) { return this.store.get(k) ?? null; }
  setItem(k: string, v: string) { this.store.set(k, v); }
  removeItem(k: string) { this.store.delete(k); }
  clear() { this.store.clear(); }
}
const storage = new MemoryStorage();
(globalThis as Record<string, unknown>).localStorage = storage;

/** Una partita in corso: progressi, rapporti, bozza, metadati, indicatori. */
function partitaInCorso(): SaveData {
  return {
    ...defaultSave(),
    language: 'it',
    indicators: { efficienza: 58, controllo: 61, diritti: 70, fiducia: 64 },
    completedCases: { case_scoring: 'wrong', case_lavoro: 'partial', case_media: 'correct' },
    caseReports: {
      case_scoring: { outcome: 'non_conforme', dominantError: 'classificazione', classification: 'alto_rischio',
        measure: 'audit', subject: 'autorita', motivationIndex: 1, citedClues: [0, 3] }
    } as SaveData['caseReports'],
    caseDrafts: {
      case_biometria: {
        schema: DRAFT_SCHEMA, caseId: 'case_biometria', step: 'measure', revealedClues: [0, 1], citedClues: [1],
        classification: 'vietata', measure: null, subject: null, motivation: null, confidence: null,
        updatedAt: Date.UTC(2026, 11, 28, 16)
      }
    } as SaveData['caseDrafts'],
    caseMeta: { case_scoring: { reflection: 'revise' } } as SaveData['caseMeta'],
    startedAt: Date.UTC(2026, 11, 28, 15),
    unlockedNorms: ['norm_social_scoring'],
    briefingSeen: true
  };
}

describe('G07 · cambio lingua', () => {
  beforeEach(() => storage.clear());

  it('passare da una lingua all’altra lascia invariato tutto il resto', () => {
    const partenza = partitaInCorso();
    for (const lang of LANGUAGE_CODES) {
      storage.clear();
      SaveSystem.save({ ...partenza, language: lang });
      const riletto = SaveSystem.load();
      const { language: _a, ...restoSalvato } = partenza;
      const { language: _b, ...restoRiletto } = riletto;
      expect(riletto.language, `${lang}: la lingua non è stata salvata`).toBe(lang);
      expect(restoRiletto, `${lang}: il cambio di lingua ha toccato il resto del salvataggio`).toEqual(restoSalvato);
    }
  });

  it('gli identificativi dei fascicoli non sono tradotti in nessuna lingua', () => {
    const ids = new Set(PLAYABLE_CASES.map((c) => c.id));
    const partenza = partitaInCorso();
    for (const lang of LANGUAGE_CODES) {
      storage.clear();
      SaveSystem.save({ ...partenza, language: lang });
      const riletto = SaveSystem.load();
      for (const chiave of [...Object.keys(riletto.completedCases), ...Object.keys(riletto.caseReports), ...Object.keys(riletto.caseDrafts)]) {
        expect(ids.has(chiave), `${lang}: identificativo sconosciuto nel salvataggio (${chiave})`).toBe(true);
      }
    }
  });

  it('una bozza sopravvive al cambio di lingua', () => {
    SaveSystem.save({ ...partitaInCorso(), language: 'de' });
    const riletto = SaveSystem.load();
    expect(riletto.caseDrafts.case_biometria).toBeDefined();
    expect(riletto.caseDrafts.case_biometria?.classification).toBe('vietata');
  });
});

describe('G07 · ripasso', () => {
  const piano = (completed: Record<string, 'correct' | 'partial' | 'wrong'>) =>
    planGame({ mode: 'ripasso', audience: 'casual', minutes: 30, completed, seed: 1 });

  it('ripassa esattamente i fascicoli chiusi male', () => {
    const completed = { case_scoring: 'wrong', case_lavoro: 'partial', case_media: 'correct' } as const;
    const p = piano({ ...completed });
    expect(p.unavailable).toBeNull();
    expect([...p.caseIds].sort()).toEqual(['case_lavoro', 'case_scoring']);
  });

  it('senza errori da ripassare la modalità si dichiara indisponibile', () => {
    const p = piano({ case_scoring: 'correct', case_media: 'correct' });
    expect(p.unavailable).toBe('nothingToReview');
    expect(p.caseIds).toEqual([]);
    expect(p.estimatedMinutes).toBe(0);
  });

  it('senza alcun fascicolo chiuso la modalità si dichiara indisponibile', () => {
    expect(piano({}).unavailable).toBe('nothingToReview');
  });

  it('il salvataggio firmato non viene mai riscritto dalla copia di ripasso', () => {
    const src = readFileSync(resolve(__dirname, '../src/game/systems/StateManager.ts'), 'utf8');
    expect(src).toContain('if (!this.isReviewing) SaveSystem.save(this.data);');
    // La copia di lavoro è una copia profonda: cancellare i casi da ripassare
    // non deve toccare l'oggetto originale tenuto da parte.
    expect(src).toContain('this.reviewOriginal = this.data;');
    expect(src).toContain('this.data = JSON.parse(JSON.stringify(this.data)) as SaveData;');
    expect(src).toContain('this.data = this.reviewOriginal;');
  });

  it('gli smoke di rilascio non limitano più le lingue a tre', () => {
    const modes = readFileSync(resolve(__dirname, '../scripts/smoke/final-modes-smoke.mjs'), 'utf8');
    expect(modes).toContain("import { PLAYABLE_LANGUAGES } from '../../src/site/route-inventory.mjs'");
    expect(modes).toContain('for (const language of PLAYABLE_LANGUAGES)');
    expect(modes, 'elenco di lingue scritto a mano').not.toContain("['it', 'en', 'fr']");
    const routes = readFileSync(resolve(__dirname, '../scripts/smoke/final-routes-smoke.mjs'), 'utf8');
    expect(routes).toContain('publicRoutes(cfg)');
    expect(routes, 'elenco di lingue scritto a mano').not.toContain("['it', 'en', 'fr'].includes(lang)");
  });
});

describe('G07 · nuova partita e migrazione', () => {
  beforeEach(() => storage.clear());

  it('una migrazione 1.x conserva gli identificativi e gli esiti', () => {
    const v1 = { version: 1, completedCases: { case_scoring: 'wrong', case_media: 'correct' }, language: 'de' };
    const migrato = migrateV1toV2(v1);
    expect(migrato.completedCases).toEqual(v1.completedCases);
    expect(migrato.language).toBe('de');
    expect(migrato.version).toBe(2);
  });

  it('il salvataggio di partenza non porta progressi di nessun tipo', () => {
    const base = defaultSave();
    expect(base.completedCases).toEqual({});
    expect(base.caseReports).toEqual({});
    expect(base.caseDrafts).toEqual({});
    expect(base.startedAt).toBeNull();
  });
});
