import { describe, expect, it } from 'vitest';
import { Analytics, type AnalyticsConfig } from '../src/game/systems/AnalyticsSystem';
import { EVENT_CATALOG } from '../src/game/systems/analyticsSchema';
import { usagePayload, validateUsageBatch } from '../analytics/beta-usage';

const config: AnalyticsConfig = { dev: false, provider: 'first-party', releaseChannel: 'production',
  origin: 'https://www.no-ai-act.eu', remoteApproved: true, collectionMode: 'automatic',
  approvedEndpoints: ['https://telemetry.no-ai-act.eu/collect'] };

/**
 * TEL-01 · guardia. `interface_error` e `accessibility_used` erano nello schema,
 * nell'allowlist di produzione e nella dashboard, ma nessuno li emetteva: la
 * sezione tecnica non poteva mostrare nulla. Questi test tornano rossi se
 * l'emissione viene rimossa o se la deduplicazione smette di funzionare.
 */
describe('segnali di interfaccia e accessibilità', () => {
  it('conta ogni impostazione di accessibilità una volta per sessione', () => {
    const a = new Analytics(config, () => {});
    a.startSession('new');
    a.accessibilityUsed('reduced_motion');
    a.accessibilityUsed('reduced_motion');
    a.accessibilityUsed('instant_text');
    const settings = a.snapshot().filter(c => c.event === 'accessibility_used')
      .map(c => c.properties.accessibilitySetting);
    expect(settings.sort()).toEqual(['instant_text', 'reduced_motion']);
    expect(a.snapshot().filter(c => c.event === 'accessibility_used')
      .every(c => c.count === 1)).toBe(true);
  });
  it('ricomincia a contare le impostazioni in una sessione nuova', () => {
    const a = new Analytics(config, () => {});
    a.startSession('new'); a.accessibilityUsed('reading_layer');
    a.page('title'); a.startSession('new'); a.accessibilityUsed('reading_layer');
    const cell = a.snapshot().find(c => c.event === 'accessibility_used');
    expect(cell?.count).toBe(2);
  });
  it('non ripete analytics_transport nella stessa sessione, ma ripete gli altri codici', () => {
    const a = new Analytics(config, () => {});
    a.startSession('new');
    a.interfaceError('analytics_transport'); a.interfaceError('analytics_transport');
    a.interfaceError('storage'); a.interfaceError('storage');
    const byCode = Object.fromEntries(a.snapshot().filter(c => c.event === 'interface_error')
      .map(c => [c.properties.errorCode, c.count]));
    expect(byCode).toEqual({ analytics_transport: 1, storage: 2 });
  });
  it('segnala il trasporto fallito una sola volta senza alimentarsi da solo', async () => {
    const a = new Analytics(config, () => { throw new Error('network'); });
    a.startSession('new');
    expect(await a.flush()).toBe(false);
    expect(await a.flush()).toBe(false);
    const errors = a.snapshot().filter(c => c.properties.errorCode === 'analytics_transport');
    expect(errors).toHaveLength(1);
    expect(errors[0].count).toBe(1);
  });
  it('entrambi gli eventi superano l\'adapter aggregato e il validatore del collector', () => {
    const a = new Analytics(config, () => {});
    a.startSession('new');
    a.accessibilityUsed('keyboard_navigation'); a.interfaceError('render');
    const cells = a.snapshot();
    expect(cells.some(c => c.event === 'accessibility_used')).toBe(true);
    expect(cells.some(c => c.event === 'interface_error')).toBe(true);
    for (const { count, ...payload } of cells) {
      expect(count).toBeGreaterThan(0);
      expect(usagePayload(payload)).toBeDefined();
    }
    expect(validateUsageBatch({ batchId: crypto.randomUUID(), cells })).toBe(true);
  });
  it('accessibility_used resta ripetibile nel catalogo, altrimenti si conta una sola impostazione', () => {
    expect(EVENT_CATALOG.accessibility_used.once).toBe('action');
  });
});
