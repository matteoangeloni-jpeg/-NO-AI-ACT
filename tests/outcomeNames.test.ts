import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LOCALES, LANGUAGE_CODES } from '../src/game/i18n';

/**
 * UN SOLO NOME PER OGNI ESITO (difetto G09).
 *
 * IL DIFETTO CHE QUESTA GUARDIA NASCE PER CHIUDERE. La mappa civica aveva un
 * vocabolario suo. Un fascicolo chiuso in parte portava «[ CASO CHIUSO ]», la
 * stessa riga di uno chiuso bene: la differenza stava solo nel colore e nel
 * glifo. Un fascicolo chiuso male portava «[ CHIUSO — NON CONFORME ]» mentre
 * lo stato visivo che lo accompagnava era «contestabile». Il rapporto, nello
 * stesso momento, chiamava quei due casi «PARZIALMENTE CONFORME» e
 * «CONTESTABILE». Tre schermi e tre nomi per la stessa decisione: chi
 * ripassa non sa se sta guardando lo stesso esito.
 *
 * COSA GARANTISCE. Che i quattro nomi esistano in tutte e sette le lingue in
 * un unico dizionario (`ui.outcomes`), che la mappa li legga da lì e che non
 * abbia più un'etichetta propria per l'esito.
 */

describe('G09 · nomi degli esiti', () => {
  const ESITI = ['conforme', 'parziale', 'contestabile', 'non_conforme'] as const;

  it('ogni lingua nomina i quattro esiti, e li distingue', () => {
    for (const lang of LANGUAGE_CODES) {
      const nomi = LOCALES[lang].ui.outcomes;
      for (const esito of ESITI) {
        expect(nomi[esito]?.trim(), `${lang}: manca il nome di «${esito}»`).toBeTruthy();
      }
      const distinti = new Set(ESITI.map((e) => nomi[e]));
      expect(distinti.size, `${lang}: due esiti hanno lo stesso nome`).toBe(ESITI.length);
    }
  });

  it('ogni lingua ha la riga della mappa con il segnaposto dell’esito', () => {
    for (const lang of LANGUAGE_CODES) {
      const mappa = LOCALES[lang].ui.map;
      expect(mappa.statusClosedOutcome, `${lang}: manca statusClosedOutcome`).toContain('{outcome}');
      expect(mappa, `${lang}: la mappa ha ancora un'etichetta d'esito tutta sua`).not.toHaveProperty('statusNonCompliant');
    }
  });

  it('la mappa chiama l’esito con il nome del rapporto', () => {
    const src = readFileSync(resolve(__dirname, '../src/game/scenes/CityMapScene.ts'), 'utf8');
    expect(src).toContain('fmt(t.statusClosedOutcome, { outcome: L().ui.outcomes[esito] })');
    expect(src).toContain('StateManager.caseReports[caseId]?.outcome');
    expect(src, 'la mappa non deve avere un nome proprio per l’esito').not.toContain('statusNonCompliant');
  });

  it('il rapporto e la conseguenza leggono gli stessi nomi', () => {
    const report = readFileSync(resolve(__dirname, '../src/game/scenes/ReportScene.ts'), 'utf8');
    const conseguenza = readFileSync(resolve(__dirname, '../src/game/scenes/ConsequenceScene.ts'), 'utf8');
    expect(report).toContain('t.ui.outcomes[result.outcome]');
    expect(conseguenza).toContain('L().ui.outcomes[outcome]');
  });
});
