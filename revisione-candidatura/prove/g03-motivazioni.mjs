/**
 * G03 · Prova ripetibile sulle motivazioni.
 *
 * Misura, per ogni combinazione caso–lingua, la lunghezza di ciascuna opzione
 * (Unicode NFC, spazi normalizzati), il rango della motivazione attesa e i
 * pari merito. Poi calcola quante volte tre scorciatoie cieche — scegli la
 * più lunga, la più corta, una posizione fissa — individuano da sole la
 * risposta attesa. Una scorciatoia che funziona in oltre metà dei casi è una
 * regola sistematica: il giocatore può vincere senza leggere.
 *
 * Uso:  node --import tsx revisione-candidatura/prove/g03-motivazioni.mjs [--csv]
 */
import { PLAYABLE_CASES } from '../../src/game/data/cases.ts';
import { LOCALES, LANGUAGE_CODES } from '../../src/game/i18n/index.ts';
import { motivationOrder } from '../../src/game/data/motivationOrder.ts';

const lunghezza = (s) => s.normalize('NFC').replace(/\s+/g, ' ').trim().length;

/**
 * Due scorciatoie che non si vedono contando i caratteri.
 *
 * CITAZIONE. Se solo la motivazione attesa nomina una disposizione, «scegli
 * quella che cita la legge» la individua senza leggerla: valeva in 35
 * combinazioni su 98, cioè nei cinque fascicoli la cui motivazione attesa
 * nomina l'articolo 5 o l'articolo 4a. Ora anche un'alternativa nomina la
 * disposizione di CONTRASTO che la matrice legale del progetto associa al
 * caso: la lettura resta sbagliata, ma a sbagliare è la norma, che è
 * l'abilità in gioco.
 *
 * MINIMIZZAZIONE. Se entrambe le alternative leggono il caso al ribasso
 * («è solo tecnico», «basta spiegare meglio») e l'attesa no, scartare le
 * minimizzanti basta a trovarla: valeva in 12 combinazioni su 98. Ora in quei
 * fascicoli una delle due alternative è una lettura di ECCESSO — spegnere
 * tutto — che non minimizza nulla.
 */
export const CITAZIONE = /\bart\.|\barticolo\b|\bartikel\b|\bart[íi]culo\b|\bartigo\b|\barticle\b|allegato|annex|annexe|anhang|anexo|bijlage/i;
export const MINIMIZZA = /\b(solo|soltanto|basta|normale|neutr|just|only|merely|nur|blo[ßs]|s[oó]lo|apenas|alleen|slechts|seulement|simple|semplice)\w*/i;
const righe = [];
for (const lang of LANGUAGE_CODES) {
  for (const caso of PLAYABLE_CASES) {
    const voci = LOCALES[lang].cases[caso.id].motivations;
    const lung = voci.map(lunghezza);
    const atteso = caso.correctMotivation;
    const ordinate = [...lung].sort((a, b) => b - a);
    const rango = ordinate.indexOf(lung[atteso]) + 1;
    const pariMerito = lung.filter((x) => x === lung[atteso]).length > 1;
    // La posizione che conta è quella MOSTRATA, non l'indice nei dati:
    // dal 29 dicembre 2026 il passo 4 presenta le motivazioni nell'ordine
    // derivato da motivationOrder (vedi quel file).
    const slot = motivationOrder(caso.id).indexOf(atteso);
    const altre = voci.filter((_, k) => k !== atteso);
    righe.push({ lang, caso: caso.id, fileCode: caso.fileCode, lung, atteso, slot, rango, pariMerito,
      soloAttesaCita: CITAZIONE.test(voci[atteso]) && !altre.some((x) => CITAZIONE.test(x)),
      soloAltMinimizza: !MINIMIZZA.test(voci[atteso]) && altre.every((x) => MINIMIZZA.test(x)),
      piuLunga: !pariMerito && lung[atteso] === Math.max(...lung),
      piuCorta: !pariMerito && lung[atteso] === Math.min(...lung) });
  }
}
const totale = righe.length;
const percentuale = (n) => `${n}/${totale} (${Math.round((n / totale) * 100)}%)`;
console.log(`Combinazioni caso–lingua misurate: ${totale}`);
console.log(`Scorciatoia «scegli la più lunga»  : ${percentuale(righe.filter((r) => r.piuLunga).length)}`);
console.log(`Scorciatoia «scegli la più corta»  : ${percentuale(righe.filter((r) => r.piuCorta).length)}`);
for (const pos of [0, 1, 2]) {
  console.log(`Scorciatoia «premi sempre ${pos + 1}»     : ${percentuale(righe.filter((r) => r.slot === pos).length)}`);
}
for (const pos of [0, 1, 2]) {
  console.log(`  (indice ${pos} nei dati, non mostrato) : ${percentuale(righe.filter((r) => r.atteso === pos).length)}`);
}
console.log(`Pari merito di lunghezza           : ${righe.filter((r) => r.pariMerito).length}`);
console.log(`Scorciatoia «cita la norma»        : ${percentuale(righe.filter((r) => r.soloAttesaCita).length)}`);
console.log(`Scorciatoia «scarta le minimizzanti»: ${percentuale(righe.filter((r) => r.soloAltMinimizza).length)}`);
console.log('\nPer lingua (più lunga / più corta è quella attesa; il caso dà 4,67 su 14):');
for (const lang of LANGUAGE_CODES) {
  const q = righe.filter((r) => r.lang === lang);
  console.log(`  ${lang}: più lunga ${q.filter((r) => r.piuLunga).length}/${q.length} · più corta ${q.filter((r) => r.piuCorta).length}/${q.length}`);
}
const fuori = righe.filter((r) => !r.piuLunga);
console.log(`\nEccezioni alla regola «la più lunga è quella attesa»: ${fuori.length}`);
for (const r of fuori.slice(0, 20)) console.log(`  ${r.lang} ${r.fileCode} lunghezze ${r.lung.join('/')} attesa ${r.atteso} rango ${r.rango}${r.pariMerito ? ' (pari merito)' : ''}`);
if (process.argv.includes('--csv')) {
  const csv = ['lingua,caso,fileCode,lunghezze,indice_atteso,rango_lunghezza,pari_merito,piu_lunga,piu_corta',
    ...righe.map((r) => [r.lang, r.caso, r.fileCode, `"${r.lung.join('/')}"`, r.atteso, r.rango, r.pariMerito, r.piuLunga, r.piuCorta].join(','))];
  const { writeFileSync } = await import('node:fs');
  writeFileSync(new URL('./g03-motivazioni.csv', import.meta.url), csv.join('\n') + '\n');
  console.log('\nScritto g03-motivazioni.csv');
}
