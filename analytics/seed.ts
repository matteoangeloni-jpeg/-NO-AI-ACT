import { ANALYTICS_GAME_VERSION, ANALYTICS_SCHEMA_VERSION, LANGUAGES, MODES, type AnalyticsAggregate, type AnalyticsEvent } from '../src/game/systems/analyticsSchema';
import { PLAYABLE_CASES } from '../src/game/data/cases';
import { project, projectComposite, projectDevice } from './aggregation';
import type { DeviceProfile } from './device';
import type { Cell, Database } from './types';

// Deterministic fixtures, never exported as live player observations.
export async function seedSynthetic(db: Database, now = Date.now()): Promise<void> {
  await db.batch([db.prepare('DELETE FROM counters'), db.prepare('DELETE FROM composite_counters'), db.prepare('DELETE FROM receipts'), db.prepare('DELETE FROM daily_quota')]);
  for (let d = 27; d >= 0; d--) {
    const day = new Date(now - d * 86400000).toISOString().slice(0, 10);
    const cells: AnalyticsAggregate[] = [];
    for (const [li, language] of LANGUAGES.entries()) for (const [mi, mode] of MODES.entries()) {
      const base = 30 + ((d * 7 + li * 11 + mi * 3) % 50);
      const add = (event: AnalyticsEvent, count: number, extra = {}) => cells.push({ schemaVersion: ANALYTICS_SCHEMA_VERSION, gameVersion: ANALYTICS_GAME_VERSION, event,
        properties: { language, mode, phase: 'case', ...extra }, count });
      add('game_started', base); add('game_resumed', 12 + mi); add('game_session_ended', base, { durationBucket: '5_to_15m' });
      add('session_completed', Math.round(base * .6), { durationBucket: '15_to_30m' });
      add('review_started', 10 + mi);
      // TEL-01 · contesto didattico, imbuto di primo utilizzo e attrito, così la
      // dashboard locale mostra i riquadri nuovi invece di un `n.d.` che non
      // distingue «non raccolto» da «non ancora seminato».
      add('game_opened', base + 20); add('language_selected', base + 8); add('mode_selected', base + 4);
      add('audience_selected', Math.round(base * .9), { difficulty: ['base', 'standard', 'expert'][mi % 3],
        mission: ['demo', 'lab', 'full', 'advanced', 'pack'][(d + mi) % 5],
        audience: ['casual', 'pa', 'scuola', 'hr'][(li + mi) % 4],
        durationBudget: ['m15', 'm30', 'm60', 'm90'][(d + li) % 4] });
      add('first_case_opened', Math.round(base * .8), { durationBucket: ['under_1m', '1_to_5m', '5_to_15m'][(d + mi) % 3] });
      add('decision_submitted', Math.round(base * .7), { caseId: PLAYABLE_CASES[mi % PLAYABLE_CASES.length].id, hintUsed: false });
      add('screen_bounced', 4 + ((d + li) % 9), { phase: ['map', 'archive', 'glossary', 'norm'][(d + mi) % 4] });
      add('accessibility_used', 6 + ((d + li) % 7), { accessibilitySetting: ['reading_layer', 'reduced_motion', 'instant_text', 'keyboard_navigation'][(d + mi) % 4] });
      add('interface_error', 2 + ((d + li) % 4), { errorCode: ['render', 'storage', 'analytics_transport', 'unexpected'][(d + mi) % 4] });
      for (const [ci, c] of PLAYABLE_CASES.entries()) {
        const n = 10 + ((d + ci + li + mi) % 14) + (ci % 7) * 2;
        add('case_started', n, { caseId: c.id });
        add('case_abandoned', Math.round(n * (.12 + (ci % 4) * .05)), { caseId: c.id, hintUsed: false, durationBucket: '1_to_5m', abandonmentPhase: 'evidence' });
        add('rage_quit', Math.round(n * (.03 + (ci % 5) * .02)), { caseId: c.id, durationBucket: 'under_1m', abandonmentPhase: 'case' });
        add('case_completed', Math.round(n * (.45 + (ci % 5) * .07)), { caseId: c.id, result: 'correct', hintUsed: false, durationBucket: '5_to_15m' });
        add('case_completed', Math.round(n * .1), { caseId: c.id, result: 'partial', hintUsed: true, durationBucket: '1_to_5m' });
        add('case_completed', Math.round(n * (.1 + (ci % 3) * .03)), { caseId: c.id, result: 'wrong', hintUsed: true, durationBucket: '15_to_30m' });
        add('case_quality_assessed', Math.round(n * .6), { caseId: c.id, selectedClassification: c.correctClassification,
          referenceClassification: c.correctClassification, classificationMatch: true, selectedMeasure: c.correctMeasures[0],
          selectedActor: c.responsibleSubjectCorrect, evidenceQuality: 'high', decisionQuality: 'high', reasoningQuality: 'correct',
          viewedEvidenceBand: 'three_plus', citedEvidenceBand: 'two', omittedRelevantBand: 'none', contradictoryEvidenceRecognized: true,
          revisionOccurred: false, revisionCountBand: 'none', revisionDirection: 'none' });
        add('citation_error', Math.round(n * (.1 + (ci % 6) * .09)), { caseId: c.id });
        add('hint_requested', Math.round(n * (.15 + (ci % 4) * .16)), { caseId: c.id });
        add('debrief_opened', Math.round(n * .5), { caseId: c.id, result: 'correct' });
        add('tutorial_started', n, { caseId: c.id, tutorialVersion: 'investigation-v1' });
        add('tutorial_completed', Math.round(n * .5), { caseId: c.id, tutorialVersion: 'investigation-v1' });
        add('tutorial_skipped', Math.round(n * .2), { caseId: c.id, tutorialVersion: 'investigation-v1' });
      }
    }
    // Profili sintetici di dispositivo, per provare la sezione in locale.
    const profiles: DeviceProfile[] = [
      { deviceClass: 'mobile', osFamily: 'android', browserFamily: 'chrome', country: 'IT' },
      { deviceClass: 'desktop', osFamily: 'windows', browserFamily: 'chrome', country: 'IT' },
      { deviceClass: 'mobile', osFamily: 'ios', browserFamily: 'safari', country: 'FR' },
      { deviceClass: 'desktop', osFamily: 'macos', browserFamily: 'safari', country: 'DE' },
      { deviceClass: 'tablet', osFamily: 'android', browserFamily: 'firefox', country: 'ES' },
      { deviceClass: 'desktop', osFamily: 'linux', browserFamily: 'firefox', country: 'ZZ' }
    ];
    // Profili diversi possono produrre la stessa riga (due profili dallo stesso
    // paese): le righe vanno sommate prima dell'inserimento, che qui non ha
    // ON CONFLICT perche' parte da tabelle vuote.
    const merged = new Map<string, Cell>();
    for (const row of [...project({ batchId: crypto.randomUUID(), cells }, day),
      ...profiles.flatMap((profile, index) => projectDevice({ batchId: crypto.randomUUID(),
        cells: cells.filter((_, n) => n % profiles.length === index) }, day, profile))]) {
      const key = JSON.stringify([row.version, row.event, row.dimension, row.value]);
      const existing = merged.get(key);
      if (existing) existing.count += row.count; else merged.set(key, { ...row });
    }
    const rows = [...merged.values()];
    const composites = projectComposite({ batchId: crypto.randomUUID(), cells }, day);
    await db.prepare(`INSERT INTO counters(day,version,event,dimension,value,count)
      SELECT json_extract(value,'$.day'),json_extract(value,'$.version'),json_extract(value,'$.event'),
      json_extract(value,'$.dimension'),json_extract(value,'$.value'),json_extract(value,'$.count') FROM json_each(?)`).bind(JSON.stringify(rows)).run();
    await db.prepare(`INSERT INTO composite_counters(day,schema_version,game_version,report,dimensions,count)
      SELECT json_extract(value,'$.day'),json_extract(value,'$.schemaVersion'),json_extract(value,'$.version'),
      json_extract(value,'$.report'),json_extract(value,'$.dimensions'),json_extract(value,'$.count') FROM json_each(?)`).bind(JSON.stringify(composites)).run();
  }
}
