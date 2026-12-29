import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LOCALES, LANGUAGE_CODES } from '../src/game/i18n';
import type { Locale } from '../src/game/i18n';
import { PLAYABLE_CASES } from '../src/game/data/cases';
import { consequenceFor, noteFor, territoryEffect } from '../src/game/systems/CaseSystem';
import type { CaseTexts, Measure } from '../src/game/data/types';

/**
 * L'ESITO SUL TERRITORIO SEGUE LA MISURA IMPARTITA (difetto G04).
 *
 * IL DIFETTO CHE QUESTA GUARDIA NASCE PER CHIUDERE. Il testo dell'esito era
 * scelto dalla qualità complessiva del rapporto: `quality === 'wrong'` dava
 * `consequenceWrong`, tutto il resto — compreso il PARZIALE — dava
 * `consequenceCorrect`. Due conseguenze, entrambe false:
 *
 *   - chi classificava AX-031 come alto rischio e disponeva un audit leggeva
 *     «Il sistema viene disattivato» mentre la nota, due centimetri sotto,
 *     diceva «andava bloccato»;
 *   - l'effetto sul territorio cambiava anche per la motivazione scelta e per
 *     i reperti citati, che sul territorio non producono nulla.
 *
 * COSA GARANTISCE. Che le tre vie siano distinte e che ciascuna sia vera:
 * misura corretta → l'esito di QUELLA misura; sistema spento quando andava
 * governato → l'esito del servizio spento, non quello di un audit mai
 * disposto; misura che mitiga o non tocca il punto → il danno prosegue.
 * In particolare: dopo una sospensione la storia non estende mai il sistema
 * ad altri uffici.
 *
 * COSA NON GARANTISCE. Che l'esito del sistema spento sia scritto fascicolo
 * per fascicolo: è un testo solo per tutti e quattordici, perché descrive il
 * servizio interrotto e non il caso. Il residuo è in CHECKLIST.md.
 */

const testiCaso = (dict: Locale, id: string): CaseTexts =>
  (dict.cases as unknown as Record<string, CaseTexts>)[id] as CaseTexts;

/** I cinque fascicoli che il brief chiede di provare caso per caso. */
const FASCICOLI_CRITICI = ['AX-047/2032', 'AX-115/2032', 'AX-128/2032', 'AX-141/2032', 'AX-152/2032'];

describe('G04 · effetto osservabile e misura impartita', () => {
  it('la misura corretta porta l’esito di quella misura, in ogni fascicolo e lingua', () => {
    for (const lang of LANGUAGE_CODES) {
      for (const caso of PLAYABLE_CASES) {
        const t = testiCaso(LOCALES[lang], caso.id);
        const over = LOCALES[lang].ui.consequence.territoryOverblock;
        for (const measure of caso.correctMeasures) {
          expect(territoryEffect(caso, measure), `${caso.fileCode} ${measure}`).toBe('stopped');
          expect(consequenceFor(caso, t, measure, over), `${lang} ${caso.fileCode} ${measure}`).toBe(t.consequenceCorrect);
        }
      }
    }
  });

  it('una misura che mitiga non spegne il sistema: il danno prosegue', () => {
    for (const lang of LANGUAGE_CODES) {
      for (const caso of PLAYABLE_CASES) {
        const t = testiCaso(LOCALES[lang], caso.id);
        const over = LOCALES[lang].ui.consequence.territoryOverblock;
        for (const measure of caso.partialMeasures) {
          expect(territoryEffect(caso, measure), `${caso.fileCode} ${measure}`).toBe('continues');
          expect(consequenceFor(caso, t, measure, over), `${lang} ${caso.fileCode} ${measure}`).toBe(t.consequenceWrong);
        }
      }
    }
  });

  it('dopo una sospensione il danno non prosegue mai', () => {
    for (const lang of LANGUAGE_CODES) {
      for (const caso of PLAYABLE_CASES) {
        const t = testiCaso(LOCALES[lang], caso.id);
        const over = LOCALES[lang].ui.consequence.territoryOverblock;
        const testo = consequenceFor(caso, t, 'blocco', over);
        expect(testo, `${lang} ${caso.fileCode}: sistema spento e danno che continua`).not.toBe(t.consequenceWrong);
        expect(testo, `${lang} ${caso.fileCode}`).toBe(caso.correctMeasures.includes('blocco') ? t.consequenceCorrect : over);
      }
    }
  });

  it('nei cinque fascicoli critici due misure diverse danno due esiti diversi', () => {
    for (const fileCode of FASCICOLI_CRITICI) {
      const caso = PLAYABLE_CASES.find((c) => c.fileCode === fileCode);
      expect(caso, `${fileCode} non trovato`).toBeDefined();
      if (!caso) continue;
      const t = testiCaso(LOCALES.it, caso.id);
      const over = LOCALES.it.ui.consequence.territoryOverblock;
      const piena = caso.correctMeasures[0] as Measure;
      const mite = caso.partialMeasures[0] as Measure;
      expect(mite, `${fileCode}: nessuna misura mitigante da confrontare`).toBeDefined();
      expect(
        consequenceFor(caso, t, piena, over),
        `${fileCode}: misura piena e misura mitigante danno lo stesso esito`
      ).not.toBe(consequenceFor(caso, t, mite, over));
      // Dove spegnere NON è la misura giusta, la sospensione è una terza via:
      // il danno si ferma, ma non nel modo raccontato dall'esito corretto.
      if (!caso.correctMeasures.includes('blocco')) {
        const esiti = new Set([
          consequenceFor(caso, t, piena, over),
          consequenceFor(caso, t, mite, over),
          consequenceFor(caso, t, 'blocco', over)
        ]);
        expect(esiti.size, `${fileCode}: tre misure, meno di tre esiti`).toBe(3);
      }
    }
  });

  it('la nota investigativa resta a tre gradi distinti in ogni fascicolo e lingua', () => {
    for (const lang of LANGUAGE_CODES) {
      for (const caso of PLAYABLE_CASES) {
        const t = testiCaso(LOCALES[lang], caso.id);
        const gradi = new Set([noteFor(t, 'correct'), noteFor(t, 'partial'), noteFor(t, 'wrong')]);
        expect(gradi.size, `${lang} ${caso.fileCode}: note non distinte`).toBe(3);
      }
    }
  });

  it('ogni lingua ha l’intestazione della misura che non ferma e l’esito del sistema spento', () => {
    for (const lang of LANGUAGE_CODES) {
      const ui = LOCALES[lang].ui.consequence;
      expect(ui.territoryLabelPartial?.trim(), `${lang}: intestazione mancante`).toBeTruthy();
      expect(ui.territoryLabelPartial, `${lang}: intestazione identica a quella piena`).not.toBe(ui.territoryLabel);
      expect(ui.territoryOverblock?.trim().length ?? 0, `${lang}: esito del sistema spento mancante`).toBeGreaterThan(60);
    }
  });

  it('ConsequenceScene sceglie l’esito dalla misura, non dal voto', () => {
    const src = readFileSync(resolve(__dirname, '../src/game/scenes/ConsequenceScene.ts'), 'utf8');
    expect(src).toContain('territoryEffect(this.caseData, this.params.measure)');
    expect(src).toContain('consequenceFor(this.caseData, texts, this.params.measure, ui.territoryOverblock)');
    expect(src, 'l’esito è ancora scelto dalla qualità complessiva').not.toContain('consequenceFor(texts, quality)');
  });
});
