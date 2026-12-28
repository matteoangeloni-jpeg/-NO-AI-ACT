import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LOCALES, LANGUAGE_CODES } from '../src/game/i18n';
import { PLAYABLE_CASES } from '../src/game/data/cases';

/**
 * IL GIUDIZIO DELL'AUTORE ARRIVA DOPO LA FIRMA, NON PRIMA.
 *
 * IL DIFETTO CHE QUESTA GUARDIA NASCE PER CHIUDERE. In 14 casi su 14 i due
 * indizi marcati `decisive` coincidono con `relevantClues`: sono le prove su
 * cui la classificazione regge o cade. Fino al 28 dicembre 2026 il gioco le
 * indicava al giocatore PRIMA che decidesse, in tre punti diversi:
 *
 *   1. la scheda del reperto, appena aperta, portava il distintivo pieno
 *      «PROVA DECISIVA» (DossierCard, stateBadge 'prova_decisiva');
 *   2. il messaggio di conferma della citazione diceva «Citato «X» — prova
 *      decisiva», cioè confermava la bontà della scelta nell'istante in cui
 *      veniva fatta;
 *   3. l'aiuto facoltativo di confronto stampava «Funzione: prova decisiva»
 *      sotto ciascun documento.
 *
 * Chi giocava non doveva capire quali prove reggevano la classificazione: gli
 * venivano indicate. Il rapporto, dopo la decisione, le elenca già
 * (`ui.report.decisiveEvidenceLabel`), ed è lì che il giudizio appartiene.
 *
 * PERCHÉ LA GUARDIA LEGGE I SORGENTI. Le superfici in questione disegnano su
 * canvas Phaser: un test unitario non può aprirle. Però può pretendere che
 * non ABBIANO ACCESSO al dato autoriale, che è la condizione sufficiente: se
 * nessuna di esse legge `clueStances` né il dizionario delle funzioni, non
 * può stamparli. Il controllo a schermo resta negli smoke.
 */
const root = resolve(__dirname, '..');
const leggi = (p: string) => readFileSync(resolve(root, p), 'utf8');

/** Le superfici che il giocatore vede PRIMA della firma. */
const PRIMA_DELLA_FIRMA = [
  'src/game/scenes/EvidenceScene.ts',
  'src/game/ui/DossierCard.ts',
  'src/game/ui/EvidenceCompareOverlay.ts',
];

describe('il giudizio sulle prove decisive non precede la decisione', () => {
  it('gli indizi decisivi sono davvero la soluzione del caso, quindi vanno protetti', () => {
    const conStance = PLAYABLE_CASES.filter((c) => c.clueStances?.length);
    expect(conStance.length, 'nessun caso dichiara le funzioni: il controllo sarebbe inerte').toBeGreaterThan(10);
    for (const caso of conStance) {
      const decisivi = caso.clueStances!.map((s, i) => [s, i] as const).filter(([s]) => s === 'decisive').map(([, i]) => i);
      expect(decisivi.sort(), `${caso.fileCode}: gli indici decisivi`).toEqual([...caso.relevantClues].sort());
    }
  });

  it('nessuna superficie precedente alla firma legge le funzioni dei reperti', () => {
    for (const file of PRIMA_DELLA_FIRMA) {
      const codice = leggi(file);
      expect(codice.includes('clueStances'), `${file}: legge clueStances`).toBe(false);
      expect(codice.includes('evidence.stances'), `${file}: legge il dizionario delle funzioni`).toBe(false);
    }
  });

  it('la conferma della citazione non nomina la funzione del reperto', () => {
    for (const lang of LANGUAGE_CODES) {
      const testo = LOCALES[lang].ui.evidence.citedConfirm;
      expect(testo, `${lang}: manca la conferma di citazione`).toBeTruthy();
      expect(testo.includes('{stance}'), `${lang}: la conferma contiene ancora la funzione`).toBe(false);
      expect(testo.includes('{title}'), `${lang}: la conferma non nomina il documento citato`).toBe(true);
    }
  });

  it('il rapporto, dopo la firma, nomina ancora le prove decisive', () => {
    const rapporto = leggi('src/game/scenes/ReportScene.ts');
    expect(rapporto).toContain('decisiveEvidenceLabel');
    expect(rapporto).toContain('relevantClues');
    for (const lang of LANGUAGE_CODES) {
      expect(LOCALES[lang].ui.report.decisiveEvidenceLabel, `${lang}: etichetta del rapporto`).toBeTruthy();
    }
  });
});
