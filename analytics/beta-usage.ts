import { ALLOWED_PROPERTIES, type AllowedProperty, type AnalyticsPayload } from '../src/game/systems/analyticsSchema';
import { validateBatch, type Batch } from './aggregation';

/**
 * TEL-01 · v5.5 — l'adapter aggregato di produzione.
 *
 * Fino alla v5.4 questa tabella mappava 12 eventi su 34 e, per i casi
 * completati, ricostruiva soltanto `{language, mode, phase, caseId}`. Poiché
 * `AnalyticsSystem.record()` scarta ciò che l'adapter non mappa
 * (`if (!stored) return;`), gli altri eventi non venivano nemmeno contati in
 * memoria: la dashboard mostrava `n.d.` su aiuti, errori di citazione, esiti,
 * decisioni inviate, tutta la sezione didattica e le durate — non per assenza
 * di giocatori ma per costruzione.
 *
 * Gli eventi riammessi qui sotto restano conteggi aggregati di vocabolari
 * chiusi, con la stessa soglia 10 e la stessa finestra di 90 giorni: nessun
 * identificatore, nessun testo libero, nessuna lettura e nessuna archiviazione
 * sul terminale. Non cambia la base giuridica della raccolta.
 */
const events: Record<string, AnalyticsPayload['event']> = {
  game_opened: 'game_opened', game_started: 'game_started', game_resumed: 'game_resumed',
  game_session_ended: 'game_session_ended', pageview: 'pageview',
  case_started: 'case_started', case_completed: 'usage_case_completed',
  case_abandoned: 'usage_case_left', session_completed: 'usage_session_completed',
  case_quality_assessed: 'case_quality_assessed', decision_revised: 'decision_revised',
  accessibility_used: 'accessibility_used', interface_error: 'interface_error',
  // Riammessi in v5.5.
  language_selected: 'language_selected', mode_selected: 'mode_selected',
  evidence_opened: 'evidence_opened', evidence_cited: 'evidence_cited',
  hint_requested: 'hint_requested', citation_error: 'citation_error',
  decision_submitted: 'decision_submitted', report_signed: 'report_signed',
  tutorial_started: 'tutorial_started', tutorial_completed: 'tutorial_completed',
  tutorial_skipped: 'tutorial_skipped', debrief_opened: 'debrief_opened',
  review_started: 'review_started',
  // Contesto didattico, imbuto di primo utilizzo e attrito.
  audience_selected: 'audience_selected', first_case_opened: 'first_case_opened',
  rage_quit: 'rage_quit', screen_bounced: 'screen_bounced'
};
const allowed = new Set(Object.values(events));
const DECISION_KEYS = ['selectedClassification', 'referenceClassification', 'classificationMatch', 'selectedMeasure',
  'selectedActor', 'evidenceQuality', 'decisionQuality', 'reasoningQuality', 'viewedEvidenceBand', 'citedEvidenceBand',
  'omittedRelevantBand', 'contradictoryEvidenceRecognized', 'revisionOccurred', 'revisionCountBand',
  'revisionDirection'] as const satisfies readonly AllowedProperty[];
/**
 * Proprietà conservate oltre `{language, mode, phase, caseId}`, per evento
 * canonico. Una chiave assente qui non lascia il dispositivo. Ogni voce deve
 * soddisfare la regola dell'evento mappato in `EVENT_CATALOG`: le proprietà
 * obbligatorie di quell'evento vanno elencate, altrimenti `validatePayload`
 * scarta la cella.
 */
const KEPT: Readonly<Record<string, readonly AllowedProperty[]>> = Object.freeze({
  case_completed: ['result', 'durationBucket', 'hintUsed'],
  case_abandoned: ['durationBucket', 'hintUsed', 'abandonmentPhase'],
  session_completed: ['durationBucket'],
  game_session_ended: ['durationBucket'],
  decision_submitted: ['hintUsed'],
  report_signed: ['result', 'hintUsed'],
  debrief_opened: ['result'],
  tutorial_started: ['tutorialVersion'],
  tutorial_completed: ['tutorialVersion'],
  tutorial_skipped: ['tutorialVersion'],
  case_quality_assessed: DECISION_KEYS,
  decision_revised: DECISION_KEYS,
  accessibility_used: ['accessibilitySetting'],
  interface_error: ['errorCode'],
  audience_selected: ['difficulty', 'mission', 'audience', 'durationBudget'],
  first_case_opened: ['durationBucket'],
  rage_quit: ['durationBucket', 'abandonmentPhase']
});
/** Unione delle chiavi che possono arrivare al collector, ordinata come lo schema. */
export const USAGE_PROPERTY_KEYS: readonly string[] = Object.freeze(ALLOWED_PROPERTIES.filter(key =>
  ['language', 'mode', 'phase', 'caseId'].includes(key)
  || Object.values(KEPT).some(keys => (keys as readonly string[]).includes(key))));
export function usagePayload(payload: AnalyticsPayload): AnalyticsPayload | undefined {
  const event = events[payload.event];
  if (!event) return;
  const { language, mode, phase, caseId } = payload.properties;
  const source = payload.properties as unknown as Record<string, unknown>;
  const safe = Object.fromEntries((KEPT[payload.event] ?? [])
    .filter(key => source[key] !== undefined)
    .map(key => [key, source[key]]));
  return { schemaVersion: payload.schemaVersion, gameVersion: payload.gameVersion, event,
    properties: { language, mode, phase, ...(caseId ? { caseId } : {}), ...safe } } as AnalyticsPayload;
}
export function validateUsageBatch(value: unknown): value is Batch {
  return validateBatch(value) && value.cells.every(cell => allowed.has(cell.event)
    && Object.keys(cell.properties).every(key => USAGE_PROPERTY_KEYS.includes(key)));
}
