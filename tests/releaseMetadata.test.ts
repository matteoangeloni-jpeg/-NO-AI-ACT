import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SITE_LANGUAGE_CODES } from './lib-inventory';
import { CASES } from '../src/game/data/cases';
import { ANALYTICS_GAME_VERSION, ANALYTICS_GAME_VERSIONS, validatePayload } from '../src/game/systems/analyticsSchema';

/**
 * RELEASE-METADATA CONSISTENCY GUARD.
 *
 * `release.config.json` is the machine-readable source of truth for release
 * facts (the VERSION source of truth is package.json). Documentation must not
 * drift from the executable source again (the README once claimed v1.0.0 and
 * "274 test" while the code was far ahead). This suite pins:
 *   executable source ⇄ release.config.json ⇄ README / llms.txt.
 */

const root = resolve(__dirname, '..');
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');
const cfg = JSON.parse(read('release.config.json'));
const pkg = JSON.parse(read('package.json'));
const readme = read('README.md');
const llms = read('public/llms.txt');

describe('release.config.json agrees with the executable source', () => {
  it('labels aggregate counters with this release and accepts existing clients', () => {
    expect(ANALYTICS_GAME_VERSION).toBe(pkg.version);
    for (const gameVersion of ['4.0-candidate', '4.0.0', '5.0.0', '5.0.1', '5.1.0', '5.2.0', '5.2.1', pkg.version]) {
      expect(ANALYTICS_GAME_VERSIONS).toContain(gameVersion);
      expect(validatePayload({ schemaVersion: 2, gameVersion, event: 'game_started',
        properties: { language: 'it', mode: 'turno', phase: 'menu' } })).toBe(true);
    }
    expect(validatePayload({ schemaVersion: 2, gameVersion: 'unregistered-version', event: 'game_started',
      properties: { language: 'it', mode: 'turno', phase: 'menu' } })).toBe(false);
  });

  it('playableCases equals the real CASES data', () => {
    expect(cfg.playableCases).toBe(CASES.length);
  });

  it('public URL counts equal the real sitemaps', () => {
    // UN CONTEGGIO PER LINGUA PUBBLICATA, derivato: la versione precedente
    // nominava `it` ed `en` a mano e il totale come loro somma, quindi al
    // terzo sitemap diceva «83 != 70» su un cambiamento voluto.
    const count = (p: string) => (read(p).match(/<loc>/g) ?? []).length;
    const perLingua = SITE_LANGUAGE_CODES.map((l) => {
      const dichiarato = (cfg.publicUrls as unknown as Record<string, number>)[l];
      expect(dichiarato, `release.config.json non dichiara publicUrls.${l}`).toBeTypeOf('number');
      expect(dichiarato, `publicUrls.${l} non corrisponde a sitemap-${l}.xml`)
        .toBe(count(`public/sitemap-${l}.xml`));
      return dichiarato;
    });
    expect(cfg.publicUrls.total).toBe(perLingua.reduce((a, b) => a + b, 0));
  });

  it('save schema matches SaveSystem (key, version, migration source)', () => {
    const save = read('src/game/systems/SaveSystem.ts');
    expect(save).toContain(`const KEY = '${cfg.saveSchema.storageKey}'`);
    expect(save).toContain(`CURRENT_SAVE_VERSION = ${cfg.saveSchema.version}`);
    for (const legacy of cfg.saveSchema.migratesFrom) {
      expect(save).toContain(`'${legacy}'`);
    }
  });

  it('runtime host allowlist matches what the shipped shell references', () => {
    // the play shell may reference only allowlisted external script hosts
    const play = read('play/index.html');
    const hosts = [...play.matchAll(/<script[^>]*src=['"]https?:\/\/([^/'"]+)/g)].map(([, h]) => h);
    for (const h of hosts) expect(cfg.runtimeHostAllowlist, `unlisted host ${h}`).toContain(h);
  });

  it('declares the consented pseudonymous journal without disguising personal data as anonymous', () => {
    expect(cfg.privacy.backend).toBe('aggregate counters plus consented pseudonymous session journal');
    expect(cfg.privacy.externalForms).toBe(false);
    expect(cfg.privacy.personalDataCollection).toBe(true);
    expect(cfg.privacy.gameplayNetworkCalls).toBe('first-party aggregate counters; adult opt-in session events and separately consented writing');
  });
});

describe('documentation derives from the source of truth (no drift)', () => {
  it('README version badge and Stato release match package.json', () => {
    expect(readme).toContain(`stato-v${pkg.version.replace(/-/g, '--')}`); // shields badge
    expect(readme).toContain(`**Versione**: v${pkg.version}`);
  });

  /**
   * IL RIEPILOGO NON PUÒ SMENTIRE LA SEZIONE SUI DATI.
   *
   * Il 28 dicembre 2026 lo «Stato release» diceva «Backend: nessuno ·
   * Raccolta dati personali: nessuna · Chiamate di rete durante il gameplay:
   * nessuna» due paragrafi sotto una sezione «Dati e privacy» che descrive
   * contatori aggregati, un registro di sessione pseudonimo con consenso di
   * un maggiorenne, l'invio facoltativo dei testi e il collector di
   * produzione. Il progetto stesso fonda il registro sul consenso, cioè lo
   * tratta come dato personale: le due affermazioni non potevano essere
   * entrambe vere, e quella falsa era nel riassunto che un valutatore legge
   * per primo.
   */
  it('lo Stato release distingue i livelli di dati invece di negarli tutti', () => {
    const stato = readme.slice(readme.indexOf('Stato release'));
    expect(stato, 'manca la sezione Stato release').toBeTruthy();
    expect(stato).toMatch(/\*\*Registro di sessione\*\*/);
    expect(stato).toMatch(/\*\*Salvataggi di gioco\*\*/);
    expect(stato).toMatch(/\*\*Statistiche aggregate\*\*/);
    // la finestra dichiarata viene dalla sua unica fonte
    const giorni = /JOURNAL_RETENTION_DAYS\s*=\s*(\d+)/.exec(
      readFileSync(resolve(root, 'analytics/journal-schema.ts'), 'utf8'))?.[1];
    expect(giorni, 'finestra del registro non leggibile').toBeTruthy();
    expect(stato).toContain(`${giorni} giorni`);
    for (const falso of ['Raccolta dati personali**:\n  nessuna', 'no account and no personal-data collection']) {
      expect(readme.includes(falso), `pretesa assoluta rimasta: ${falso}`).toBe(false);
    }
  });

  it('README does not present an obsolete test count as current', () => {
    // test totals drift constantly; active docs must reference the suite, not
    // a hardcoded number presented as current state
    expect(readme).not.toMatch(/\b\d{3}\s+test automatici\b/);
  });

  it('llms.txt version line matches package.json', () => {
    expect(llms).toContain(`- Version: v${pkg.version}`);
  });

  it('the software citation identifies the actual version and release date', () => {
    const citation = read('CITATION.cff');
    expect(citation).toContain(`version: ${pkg.version}`);
    expect(citation).toContain(`date-released: "${cfg.releaseDate}"`);
    expect(citation).toContain('Italian, English, French, German, Spanish and European Portuguese');
  });

  it('README case count matches the data', () => {
    expect(readme).toContain(`${CASES.length} casi`);
  });

  it('last tagged release stays linked as history (not as current when ahead)', () => {
    expect(llms).toContain(`releases/tag/${cfg.lastTaggedRelease}`);
  });

  it('the planned release tag is never presented as already published', () => {
    // truthfulness split: package version (source of truth) vs versionTag
    // vs lastTaggedRelease (verified against the real remote by the owner).
    expect(cfg.versionTag).toBe(`v${pkg.version}`);
    if (cfg.versionTag !== cfg.lastTaggedRelease) {
      expect(llms).not.toContain(`releases/tag/${cfg.versionTag}`);
    }
  });
});
