import { INITIAL_INDICATORS } from '../data/indicators';
import type { SaveData } from '../data/types';
import { sanitizeDrafts } from './caseDraft';
import { DEFAULT_GAME_MODE } from '../data/gameModes';
import { saveStorageKey } from './saveNamespace';

/**
 * TEL-01 · v5.5 — i fallimenti dello storage erano silenziosi e
 * `interface_error` non veniva emesso da nessuno. Il collegamento è un sink
 * iniettato da `main.ts`, non un import di AnalyticsSystem: la persistenza non
 * deve dipendere dalla telemetria, né trascinarla nei test che la usano.
 */
let storageFailureReporter: (() => void) | undefined;
/**
 * TEL-01 · `StateManager` si inizializza all'import, quindi `load()` gira prima
 * che `main.ts` registri il destinatario: senza coda, un salvataggio corrotto o
 * uno storage negato all'avvio — il momento in cui il guasto è più probabile —
 * non sarebbe mai stato segnalato. I guasti arretrati si contano fino a otto e
 * partono appena il destinatario esiste.
 */
let pendingStorageFailures = 0;
const MAX_PENDING_FAILURES = 8;
export function onStorageFailure(report: () => void): void {
  storageFailureReporter = report;
  const arretrati = pendingStorageFailures;
  pendingStorageFailures = 0;
  for (let i = 0; i < arretrati; i++) reportStorageFailure();
}
function reportStorageFailure(): void {
  if (!storageFailureReporter) {
    pendingStorageFailures = Math.min(pendingStorageFailures + 1, MAX_PENDING_FAILURES);
    return;
  }
  try { storageFailureReporter(); } catch { /* la telemetria non può interrompere il salvataggio */ }
}

/**
 * Persistenza locale (schema v2, mission §10.8).
 *
 * Chiave corrente: `no-ai-act-save-v2`. I salvataggi 1.x (chiave
 * `no-ai-act-save-v1`) vengono MIGRATI in modo esplicito e non distruttivo:
 * la chiave v1 NON viene cancellata (funge da snapshot per un eventuale
 * downgrade a un client 1.x) e nessun salvataggio valido viene mai scartato
 * in silenzio. Un salvataggio con versione futura produce un warning e i
 * default in memoria, senza toccare lo storage.
 */
const KEY = 'no-ai-act-save-v2';
const LEGACY_KEY = 'no-ai-act-save-v1';
export const CURRENT_SAVE_VERSION = 2;

export function defaultSave(): SaveData {
  return {
    version: CURRENT_SAVE_VERSION,
    indicators: { ...INITIAL_INDICATORS },
    completedCases: {},
    unlockedNorms: [],
    audioMuted: false,
    // Volumi di partenza deliberatamente bassi: la musica è un tappeto, non
    // un annuncio, e chi apre il gioco in ufficio o in aula non deve
    // spegnerlo di corsa. Gli effetti stanno più in alto perché sono corti
    // e devono restare udibili sopra la musica.
    musicVolume: 0.3,
    sfxVolume: 0.7,
    musicEnabled: true,
    sfxEnabled: true,
    reducedMotion: false,
    crtOverlay: true,
    language: 'it',
    endingId: null,
    briefingSeen: false,
    caseReports: {},
    teacherMode: false,
    startedAt: null,
    difficulty: 'standard',
    mission: 'full',
    audience: 'casual',
    sessionMinutes: 30,
    gameMode: DEFAULT_GAME_MODE,
    textSpeed: 'normal',
    caseDrafts: {},
    caseMeta: {},
    selfCheck: { pre: null, post: null }
  };
}

/**
 * Migrazione esplicita v1 → v2: preserva OGNI campo esistente (inclusi campi
 * futuri sconosciuti, per forward-compatibility) e aggiunge i campi 2.0 con i
 * default. Nessuna perdita di casi completati o impostazioni.
 */
export function migrateV1toV2(v1: Record<string, unknown>): SaveData {
  const base = defaultSave();
  return {
    ...base,
    ...v1,
    version: CURRENT_SAVE_VERSION,
    indicators: { ...INITIAL_INDICATORS, ...(v1.indicators as object | undefined) },
    caseMeta: { ...base.caseMeta, ...(v1.caseMeta as object | undefined) },
    selfCheck: { ...base.selfCheck, ...(v1.selfCheck as object | undefined) },
    // un salvataggio 1.x non ha bozze: non se ne inventano
    caseDrafts: {}
  } as SaveData;
}

/** Merge non distruttivo di un v2 (anche parziale) sui default. */
function hydrateV2(parsed: Record<string, unknown>): SaveData {
  const base = defaultSave();
  const merged = {
    ...base,
    ...parsed,
    indicators: { ...INITIAL_INDICATORS, ...(parsed.indicators as object | undefined) },
    caseMeta: { ...base.caseMeta, ...(parsed.caseMeta as object | undefined) },
    selfCheck: { ...base.selfCheck, ...(parsed.selfCheck as object | undefined) }
  } as SaveData;
  // Le bozze sono l'unico campo che NON viene preso così com'è: sono lavoro
  // non consegnato, e una bozza scritta da un altro schema o riferita a un
  // caso già chiuso va scartata invece che interpretata. Scartarla non
  // tocca nient'altro del salvataggio.
  merged.caseDrafts = sanitizeDrafts(merged.caseDrafts, Object.keys(merged.completedCases ?? {}));
  return merged;
}

export const SaveSystem = {
  load(): SaveData {
    try {
      const raw = localStorage.getItem(saveStorageKey(KEY));
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, unknown>;
        if (typeof parsed.version === 'number' && parsed.version > CURRENT_SAVE_VERSION) {
          // salvataggio di una versione futura: avvisa e NON sovrascrivere
          console.warn(
            `NO AI ACT: save schema v${parsed.version} is newer than v${CURRENT_SAVE_VERSION}; loading defaults without touching storage.`
          );
          return defaultSave();
        }
        return hydrateV2(parsed);
      }
      // nessun v2: migra un eventuale v1 (senza cancellarlo — snapshot downgrade)
      const legacy = localStorage.getItem(saveStorageKey(LEGACY_KEY));
      if (legacy) {
        const migrated = migrateV1toV2(JSON.parse(legacy) as Record<string, unknown>);
        this.save(migrated);
        return migrated;
      }
      return defaultSave();
    } catch {
      // JSON corrotto o storage inaccessibile: recovery sui default, senza wipe
      reportStorageFailure();
      return defaultSave();
    }
  },

  save(data: SaveData): void {
    try {
      localStorage.setItem(saveStorageKey(KEY), JSON.stringify(data));
    } catch {
      // storage pieno o non disponibile: il gioco continua senza persistenza
      reportStorageFailure();
    }
  },

  reset(): SaveData {
    try {
      localStorage.removeItem(saveStorageKey(KEY));
      localStorage.removeItem(saveStorageKey(LEGACY_KEY));
    } catch {
      /* ignora */
    }
    return defaultSave();
  },

  hasSave(): boolean {
    const data = this.load();
    return Object.keys(data.completedCases).length > 0 || data.briefingSeen;
  }
};
