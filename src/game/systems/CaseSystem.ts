import type { CaseData, CaseTexts, Classification, Measure, OutcomeQuality } from '../data/types';

/**
 * Valuta la tripletta (reperti citati, classificazione, misura).
 *
 *  - correct: reperti rilevanti citati E classificazione esatta E misura piena;
 *  - partial: classificazione esatta con misura solo mitigante; oppure
 *    classificazione "adiacente" con misura piena; oppure eccesso di cautela
 *    (bloccare un sistema correttamente classificato come alto rischio);
 *    oppure tutto corretto ma reperti citati che non fondano la classificazione;
 *  - wrong: tutto il resto.
 *
 * `citedClues` è opzionale per retrocompatibilità: se omesso, la valutazione
 * considera solo classificazione e misura.
 */
export function evaluateDecision(
  caseData: CaseData,
  classification: Classification,
  measure: Measure,
  citedClues?: number[]
): OutcomeQuality {
  const base = evaluateClassificationAndMeasure(caseData, classification, measure);
  if (base !== 'correct' || citedClues === undefined) return base;
  return cluesSupportClassification(caseData, citedClues) ? 'correct' : 'partial';
}

/**
 * I reperti citati fondano la classificazione se includono TUTTI quelli
 * designati come rilevanti. Citare anche il reperto "di contorno" non è un
 * errore: l'errore è ometterne uno portante.
 */
export function cluesSupportClassification(caseData: CaseData, citedClues: number[]): boolean {
  return caseData.relevantClues.every((i) => citedClues.includes(i));
}

function evaluateClassificationAndMeasure(
  caseData: CaseData,
  classification: Classification,
  measure: Measure
): OutcomeQuality {
  const classOk = classification === caseData.correctClassification;
  const measureFull = caseData.correctMeasures.includes(measure);
  const measurePartial = caseData.partialMeasures.includes(measure);

  if (classOk && measureFull) return 'correct';
  if (classOk && measurePartial) return 'partial';
  // L'eccesso di cautela non è negazione del problema: bloccare un sistema
  // ad alto rischio classificato correttamente vale come decisione parziale.
  if (classOk && caseData.correctClassification === 'alto_rischio' && measure === 'blocco') {
    return 'partial';
  }
  if (isAdjacentClassification(caseData.correctClassification, classification) && measureFull) {
    return 'partial';
  }
  return 'wrong';
}

/**
 * Classificazioni "adiacenti": errori comprensibili che mantengono il caso
 * dentro il perimetro dell'AI Act (es. trattare una pratica vietata come
 * alto rischio). Sbagliare verso "basso rischio" o "non rilevante" non è
 * mai adiacente: significa negare il problema.
 */
export function isAdjacentClassification(correct: Classification, chosen: Classification): boolean {
  if (correct === chosen) return false;
  const adjacency: Record<Classification, Classification[]> = {
    vietata: ['alto_rischio'],
    alto_rischio: ['vietata', 'trasparenza'],
    trasparenza: ['alto_rischio'],
    basso_rischio: ['trasparenza'],
    non_rilevante: []
  };
  return adjacency[correct].includes(chosen);
}

export function noteFor(texts: CaseTexts, quality: OutcomeQuality): string {
  if (quality === 'correct') return texts.noteCorrect;
  if (quality === 'partial') return texts.notePartial;
  return texts.noteWrong;
}

/**
 * L'EFFETTO OSSERVABILE DIPENDE DALLA MISURA, NON DAL VOTO (difetto G04).
 *
 * IL DIFETTO. `consequenceFor` sceglieva il testo in base alla qualità
 * complessiva del rapporto: un esito PARZIALE riceveva `consequenceCorrect`,
 * cioè l'esito di una decisione giusta. Su AX-031 lo stesso schermo diceva
 * «Il sistema viene disattivato» sopra e «andava bloccato» nella nota: due
 * affermazioni incompatibili sulla stessa decisione. E poiché la qualità
 * complessiva pesa anche la motivazione e i reperti citati, l'effetto sul
 * territorio cambiava per ragioni che col territorio non c'entrano nulla.
 *
 * COSA FA ORA. L'effetto segue la MISURA IMPARTITA, le tre vie sono distinte
 * e ciascuna è vera:
 *
 *   - `stopped`      la misura è fra quelle corrette: l'esito narrato è
 *                    quello che quella misura produce (l'audit scopre il
 *                    bias, le etichette compaiono, il sistema si spegne);
 *   - `overblocked`  il giocatore ha spento un sistema che andava governato:
 *                    il danno si ferma, ma non nel modo raccontato da
 *                    `consequenceCorrect`, che parla di audit o etichette mai
 *                    disposti. Serve un testo suo (`ui.consequence
 *                    .territoryOverblock`), uguale per tutti i fascicoli
 *                    perché descrive il servizio spento, non il caso;
 *   - `continues`    la misura mitiga o non tocca il punto: il danno prosegue
 *                    ed è `consequenceWrong` a raccontarlo.
 *
 * Nessuna via fa proseguire il danno dopo una sospensione: se il sistema è
 * spento, la storia non lo estende ad altri uffici.
 *
 * La qualità della motivazione resta dov'era: nella nota investigativa, che
 * di gradi ne ha tre, e nel rapporto.
 */
export type TerritoryEffect = 'stopped' | 'overblocked' | 'continues';

export function territoryEffect(caseData: CaseData, measure: Measure): TerritoryEffect {
  if (caseData.correctMeasures.includes(measure)) return 'stopped';
  if (measure === 'blocco') return 'overblocked';
  return 'continues';
}

/**
 * Il testo dell'esito sul territorio. `overblockText` arriva dal dizionario
 * (`ui.consequence.territoryOverblock`): la funzione resta pura e provabile
 * senza canvas né locale attivo.
 */
export function consequenceFor(
  caseData: CaseData,
  texts: CaseTexts,
  measure: Measure,
  overblockText: string
): string {
  const effetto = territoryEffect(caseData, measure);
  if (effetto === 'stopped') return texts.consequenceCorrect;
  if (effetto === 'overblocked') return overblockText;
  return texts.consequenceWrong;
}
