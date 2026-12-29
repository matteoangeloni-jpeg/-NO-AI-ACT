import { describe, expect, it } from 'vitest';
import { PLAYABLE_CASES } from '../src/game/data/cases';
import { gradeSubject, sameResponsibleSubject } from '../src/game/systems/ReportSystem';
import type { ResponsibleSubject } from '../src/game/data/types';

/**
 * DUE ETICHETTE PER LO STESSO SOGGETTO (difetto G05).
 *
 * IL DIFETTO CHE QUESTA GUARDIA NASCE PER CHIUDERE. Fra i cinque soggetti del
 * passo 3 ce ne sono due che, nei fascicoli di questo gioco, descrivono lo
 * stesso attore: «Deployer (chi lo usa)» e «Autorità pubblica utilizzatrice».
 * In tredici fascicoli su quattordici chi usa il sistema è un ente pubblico, e
 * la soluzione attesa alternava le due voci senza una regola apprendibile: lo
 * stesso Comune era «autorita» in AX-031 e «deployer» in AX-115. Chi leggeva
 * bene il fascicolo poteva essere contato in errore a testa o croce, e
 * l'errore pesava sull'esito del rapporto.
 *
 * FONDAMENTO. Regolamento (UE) 2024/1689, art. 3, punto 4: il deployer è anche
 * «un'autorità pubblica, un'agenzia o un altro organismo che utilizza un
 * sistema di IA sotto la propria autorità». Versione consolidata EUR-Lex del
 * 27 luglio 2026 (la stessa citata in docs/v5/LEGAL_LEARNING_MATRIX.md).
 *
 * Il 29 dicembre 2026 eur-lex.europa.eu non era raggiungibile da questa
 * sessione, quindi la citazione non è stata riletta sulla fonte: va confermata
 * da una persona. La modifica resta prudente — accetta una risposta in più,
 * non ne conta una in meno — e nessuna soluzione è cambiata.
 *
 * COSA GARANTISCE. Che nessuna soluzione sia cambiata e che le due voci siano
 * trattate come lo stesso soggetto in tutti e quattordici i fascicoli.
 *
 * COSA NON GARANTISCE. Che «Provider» e «Fornitore esterno» siano distinti in
 * ogni fascicolo: in AX-163 chi ha sviluppato il filtro è anche il fornitore
 * esterno. Le due posizioni però possono essere diverse (un integratore non è
 * il fornitore ai sensi dell'art. 3, punto 3), manca un fondamento verificabile
 * per equipararle e la regola resta com'è: il punto è segnalato per revisione
 * umana in revisione-candidatura/CHECKLIST.md.
 */

const COPPIA: readonly [ResponsibleSubject, ResponsibleSubject] = ['deployer', 'autorita'];
const FASCICOLI_CITATI = ['AX-031/2032', 'AX-052/2032', 'AX-063/2032', 'AX-121/2032', 'AX-141/2032', 'AX-152/2032'];

describe('G05 · soggetti responsabili', () => {
  it('deployer e autorità pubblica utilizzatrice sono lo stesso soggetto', () => {
    expect(sameResponsibleSubject('deployer', 'autorita')).toBe(true);
    expect(sameResponsibleSubject('autorita', 'deployer')).toBe(true);
  });

  it('nessun’altra coppia è equiparata senza fondamento', () => {
    const altre: ReadonlyArray<[ResponsibleSubject, ResponsibleSubject]> = [
      ['provider', 'fornitore_esterno'],
      ['provider', 'deployer'],
      ['provider', 'autorita'],
      ['deployer', 'responsabile_umano'],
      ['autorita', 'fornitore_esterno'],
      ['responsabile_umano', 'fornitore_esterno']
    ];
    for (const [a, b] of altre) {
      expect(sameResponsibleSubject(a, b), `${a} e ${b} equiparati`).toBe(false);
    }
  });

  it('nei sei fascicoli citati dal brief l’altra voce della coppia vale come piena', () => {
    for (const fileCode of FASCICOLI_CITATI) {
      const caso = PLAYABLE_CASES.find((c) => c.fileCode === fileCode);
      expect(caso, `${fileCode} non trovato`).toBeDefined();
      if (!caso) continue;
      const atteso = caso.responsibleSubjectCorrect;
      expect(COPPIA, `${fileCode}: il soggetto atteso non è nella coppia ambigua`).toContain(atteso);
      const altra = atteso === 'deployer' ? 'autorita' : 'deployer';
      expect(gradeSubject(caso, atteso), `${fileCode}: il soggetto atteso non vale pieno`).toBe('full');
      expect(gradeSubject(caso, altra), `${fileCode}: «${altra}» ancora contato come errore`).toBe('full');
    }
  });

  it('l’equivalenza non inghiotte la distinzione fra soggetto atteso e parziale', () => {
    for (const caso of PLAYABLE_CASES) {
      const parziale = caso.responsibleSubjectPartial;
      if (!parziale) continue;
      expect(
        sameResponsibleSubject(parziale, caso.responsibleSubjectCorrect),
        `${caso.fileCode}: il soggetto parziale è equiparato a quello atteso`
      ).toBe(false);
      expect(gradeSubject(caso, parziale), `${caso.fileCode}`).toBe('partial');
    }
  });

  it('il responsabile umano designato non è mai il titolare degli obblighi', () => {
    // È il soggetto su cui si appoggiano gli esempi di errore nei test della
    // tassonomia: se un fascicolo lo adottasse, quegli esempi diventerebbero
    // risposte corrette senza che nessuno se ne accorga.
    for (const caso of PLAYABLE_CASES) {
      expect(caso.responsibleSubjectCorrect, `${caso.fileCode}`).not.toBe('responsabile_umano');
      expect(caso.responsibleSubjectPartial ?? null, `${caso.fileCode}`).not.toBe('responsabile_umano');
      expect(gradeSubject(caso, 'responsabile_umano'), `${caso.fileCode}`).toBe('wrong');
    }
  });
});
