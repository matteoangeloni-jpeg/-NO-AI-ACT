export const DIMENSIONS = ['all', 'language', 'mode', 'caseId', 'phase', 'result', 'durationBucket', 'hintUsed', 'tutorialVersion',
  'classificationPair', 'caseEvidenceQuality', 'caseDecisionQuality', 'caseFinalEvaluation', 'caseDuration',
  'caseRevision', 'abandonmentPhase', 'technicalError', 'accessibilitySetting',
  'difficulty', 'mission', 'audience', 'durationBudget',
  // DIS-01: categorie di dispositivo ricavate dalla richiesta, mai inviate dal gioco.
  'deviceClass', 'osFamily', 'browserFamily', 'country'] as const;
export type Dimension = typeof DIMENSIONS[number];
export interface Cell { day: string; version: string; event: string; dimension: Dimension; value: string; count: number }
export const COMPOSITE_REPORTS = ['case_performance', 'decision_evidence', 'technical_quality'] as const;
export type CompositeReport = typeof COMPOSITE_REPORTS[number];
export interface CompositeCell {
  day: string;
  schemaVersion: number;
  version: string;
  report: CompositeReport;
  dimensions: Record<string, string | boolean>;
  count: number;
}
export interface Statement {
  bind(...values: unknown[]): Statement;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
}
export interface Database { prepare(sql: string): Statement; batch(statements: Statement[]): Promise<unknown[]> }
export interface Limiter { limit(input: { key: string }): Promise<{ success: boolean }> }
export interface Env {
  DB: Database;
  COLLECTION_ENABLED?: string;
  USAGE_ONLY?: string;
  ALLOWED_ORIGIN?: string;
  ADMIN_HOST?: string;
  COLLECTION_HOST?: string;
  INGEST_LIMITER?: Limiter;
  ADMIN_LIMITER?: Limiter;
  ACCESS_TEAM?: string;
  ACCESS_AUD?: string;
  ADMIN_EMAILS?: string;
  LOCAL_TEST?: string;
  LOCAL_PASSWORD?: string;
  DATA_CLASSIFICATION?: string;
  ASSETS?: { fetch(request: Request): Promise<Response> };
  JOURNAL_ENABLED?: string;
  /** DIS-01: 'true' attiva i contatori di dispositivo, solo dopo la migrazione 0009. */
  DEVICE_PROFILE?: string;
  JOURNAL_TEXT_KEY?: string;
}
