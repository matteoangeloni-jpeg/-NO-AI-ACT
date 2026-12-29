/**
 * Audit trasversale dei 14 fascicoli (punto 4 del brief di chiusura).
 *
 * Controlla ciò che si può controllare sui dati, in tutte e sette le lingue,
 * e stampa i numeri invece di dichiarare esiti:
 *
 *   1. integrità degli indici: reperti rilevanti e decisivi dentro il numero di
 *      reperti, indici di motivazione validi, misure corrette e mitiganti
 *      disgiunte, classificazione fra quelle ammesse;
 *   2. percorsi non bloccati: ogni modalità, profilo e durata produce un piano
 *      non vuoto fatto solo di fascicoli giocabili (il Ripasso è vuoto per
 *      costruzione quando non ci sono errori da ripassare);
 *   3. carico linguistico: caratteri e frasi di scenario, reperti e motivazioni
 *      per lingua — la misura che la revisione di Drechsler chiede di guardare;
 *   4. tenuta della localizzazione: stesso numero di reperti e motivazioni in
 *      tutte le lingue, nessun testo vuoto, nessun troncamento sospetto.
 *
 * Uso:  node --import tsx revisione-candidatura/prove/fascicoli-audit.mjs
 * Esce con 1 se trova un problema di integrità o un percorso bloccato.
 */
import { PLAYABLE_CASES } from '../../src/game/data/cases.ts';
import { LOCALES, LANGUAGE_CODES } from '../../src/game/i18n/index.ts';
import { planGame, GAME_MODE_IDS } from '../../src/game/data/gameModes.ts';
import { AUDIENCE_IDS } from '../../src/game/data/audiences.ts';

const CLASSIFICAZIONI = ['vietata', 'alto_rischio', 'trasparenza', 'basso_rischio', 'non_rilevante'];
const problemi = [];
const testi = (lang, id) => LOCALES[lang].cases[id];

// ---------------------------------------------------------------- 1. indici
for (const caso of PLAYABLE_CASES) {
  const n = testi('it', caso.id).clues.length;
  for (const i of caso.relevantClues) if (i < 0 || i >= n) problemi.push(`${caso.fileCode}: reperto rilevante ${i} fuori da 0..${n - 1}`);
  if (caso.clueStances && caso.clueStances.length !== n) problemi.push(`${caso.fileCode}: ${caso.clueStances.length} funzioni per ${n} reperti`);
  for (const k of ['correctMotivation', 'weakMotivation']) {
    const v = caso[k];
    if (!Number.isInteger(v) || v < 0 || v > 2) problemi.push(`${caso.fileCode}: ${k} = ${v}`);
  }
  if (caso.correctMotivation === caso.weakMotivation) problemi.push(`${caso.fileCode}: motivazione attesa e debole coincidono`);
  if (!CLASSIFICAZIONI.includes(caso.correctClassification)) problemi.push(`${caso.fileCode}: classificazione ${caso.correctClassification}`);
  if (!caso.correctMeasures.length) problemi.push(`${caso.fileCode}: nessuna misura corretta`);
  const doppie = caso.correctMeasures.filter((m) => caso.partialMeasures.includes(m));
  if (doppie.length) problemi.push(`${caso.fileCode}: misure in due elenchi (${doppie.join(', ')})`);
  if (caso.responsibleSubjectCorrect === caso.responsibleSubjectPartial) problemi.push(`${caso.fileCode}: soggetto atteso e parziale coincidono`);
}

// ------------------------------------------------------- 2. percorsi aperti
const giocabili = new Set(PLAYABLE_CASES.map((c) => c.id));
const esitiFinti = Object.fromEntries(PLAYABLE_CASES.map((c) => [c.id, 'wrong']));
let pianiProvati = 0;
for (const modo of GAME_MODE_IDS) {
  for (const profilo of AUDIENCE_IDS) {
    for (const minuti of [15, 30, 60, 90]) {
      const piano = planGame({ mode: modo, audience: profilo, minutes: minuti, completed: modo === 'ripasso' ? esitiFinti : {}, seed: 7 });
      pianiProvati += 1;
      if (piano.unavailable) { problemi.push(`piano ${modo}/${profilo}/${minuti}: ${piano.unavailable}`); continue; }
      if (!piano.caseIds.length) problemi.push(`piano ${modo}/${profilo}/${minuti}: vuoto`);
      for (const id of piano.caseIds) if (!giocabili.has(id)) problemi.push(`piano ${modo}/${profilo}/${minuti}: fascicolo sconosciuto ${id}`);
      if (new Set(piano.caseIds).size !== piano.caseIds.length) problemi.push(`piano ${modo}/${profilo}/${minuti}: fascicolo ripetuto`);
    }
  }
}
// Il Ripasso senza errori deve dichiararsi indisponibile, non proporre nulla.
const vuoto = planGame({ mode: 'ripasso', audience: 'casual', minutes: 30, completed: {}, seed: 7 });
if (vuoto.unavailable !== 'nothingToReview') problemi.push('Ripasso senza errori: manca la dichiarazione di indisponibilità');

// -------------------------------------------- 3. carico e 4. localizzazione
const frasi = (s) => s.split(/[.!?…]+\s/).filter((x) => x.trim().length > 1).length || 1;
console.log('Carico linguistico per lingua (media su 14 fascicoli):');
console.log('lingua | scenario car. | frasi | reperti car. | motivazione car. | max motivazione');
for (const lang of LANGUAGE_CODES) {
  let sc = 0, fr = 0, rp = 0, mo = 0, max = 0;
  for (const caso of PLAYABLE_CASES) {
    const t = testi(lang, caso.id);
    sc += t.scenario.length; fr += frasi(t.scenario);
    rp += t.clues.reduce((a, c) => a + c.title.length + c.text.length, 0) / t.clues.length;
    const lunghezze = t.motivations.map((m) => m.length);
    mo += lunghezze.reduce((a, b) => a + b, 0) / lunghezze.length;
    max = Math.max(max, ...lunghezze);
    // tenuta della localizzazione
    const base = testi('it', caso.id);
    if (t.clues.length !== base.clues.length) problemi.push(`${lang} ${caso.fileCode}: ${t.clues.length} reperti invece di ${base.clues.length}`);
    if (t.motivations.length !== base.motivations.length) problemi.push(`${lang} ${caso.fileCode}: ${t.motivations.length} motivazioni`);
    for (const [k, m] of t.motivations.entries()) if (!m.trim()) problemi.push(`${lang} ${caso.fileCode}: motivazione ${k} vuota`);
    for (const [k, c] of t.clues.entries()) {
      if (!c.title.trim() || !c.text.trim()) problemi.push(`${lang} ${caso.fileCode}: reperto ${k} vuoto`);
      if (/[A-Za-zÀ-ÿ],?$/.test(c.text.trim())) problemi.push(`${lang} ${caso.fileCode}: reperto ${k} sembra troncato`);
    }
  }
  const n = PLAYABLE_CASES.length;
  console.log(`  ${lang}  |  ${Math.round(sc / n)}  |  ${(fr / n).toFixed(1)}  |  ${Math.round(rp / n)}  |  ${Math.round(mo / n)}  |  ${max}`);
}

console.log(`\nFascicoli: ${PLAYABLE_CASES.length} · lingue: ${LANGUAGE_CODES.length} · piani provati: ${pianiProvati}`);
if (problemi.length) {
  console.log(`\nProblemi: ${problemi.length}`);
  for (const p of problemi) console.log('  ·', p);
} else {
  console.log('\nNessun problema di integrità, nessun percorso bloccato, nessun testo vuoto o troncato.');
}
process.exitCode = problemi.length ? 1 : 0;
