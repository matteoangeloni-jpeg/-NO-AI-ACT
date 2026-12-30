import { PLAYABLE_CASES } from './cases';

/**
 * ORDINE DI PRESENTAZIONE DELLE MOTIVAZIONI (difetto G03).
 *
 * Le tre motivazioni venivano mostrate nell'ordine in cui stanno nel
 * dizionario, e la motivazione attesa non è distribuita in modo uniforme fra
 * i tre indici: su quattordici fascicoli stava all'indice 1 in sette casi.
 * Chi avesse premuto sempre «2» avrebbe chiuso correttamente metà dei
 * fascicoli senza leggere nulla — il doppio di quanto dia il caso.
 *
 * Qui l'ordine di presentazione viene separato dall'ordine dei dati: la
 * motivazione attesa compare nella posizione `indice del caso % 3`, cioè
 * ruota lungo i quattordici fascicoli (5 volte in prima posizione, 5 in
 * seconda, 4 in terza). Gli indici salvati nelle bozze e nei rapporti
 * restano quelli dei dati, quindi i salvataggi di chi stava già giocando
 * continuano a valere.
 *
 * La permutazione è derivata dai dati, non scritta a mano: aggiungere o
 * togliere un fascicolo ridistribuisce da sé, senza che resti una tabella
 * da aggiornare.
 *
 * @param caseId identificativo del fascicolo
 * @returns i tre indici dei dati, nell'ordine in cui vanno mostrati
 */
export function motivationOrder(caseId: string): readonly [number, number, number] {
  const posizione = PLAYABLE_CASES.findIndex((c) => c.id === caseId);
  const caso = PLAYABLE_CASES[posizione];
  if (posizione < 0 || caso === undefined) return [0, 1, 2];
  const attesa = caso.correctMotivation;
  const slot = posizione % 3;
  const altre = [0, 1, 2].filter((i) => i !== attesa);
  const prima = altre[0] ?? 0;
  const seconda = altre[1] ?? 0;
  if (slot === 0) return [attesa, prima, seconda];
  if (slot === 1) return [prima, attesa, seconda];
  return [prima, seconda, attesa];
}
