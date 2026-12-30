/**
 * G02 · Riscrittura delle motivazioni alternative.
 *
 * Applica, per caso e per lingua, i nuovi testi delle opzioni NON attese.
 * La motivazione attesa non viene toccata: cambiare lei significherebbe
 * cambiare la soluzione. Gli indici semantici restano quelli del fascicolo,
 * `weakMotivation` compreso.
 *
 * I dizionari italiano, inglese e francese sono TypeScript; gli altri
 * quattro sono JSON. Qui si scrive su entrambi i formati, cercando la
 * stringa attuale per non spostare nulla alla cieca.
 *
 * Uso: node revisione-candidatura/prove/g02-riscrittura.mjs <file-dati.json>
 */
import { readFileSync, writeFileSync } from 'node:fs';

const TS = { it: 'src/game/i18n/it.ts', en: 'src/game/i18n/en.ts', fr: 'src/game/i18n/fr.ts' };
const JSONL = ['de', 'es', 'pt', 'nl'];
const dati = JSON.parse(readFileSync(process.argv[2], 'utf8'));
let scritte = 0, saltate = 0;

for (const [casoId, perLingua] of Object.entries(dati)) {
  for (const [lang, voci] of Object.entries(perLingua)) {
    if (TS[lang]) {
      const file = TS[lang];
      let src = readFileSync(file, 'utf8');
      for (const [indice, nuovo] of Object.entries(voci)) {
        const vecchio = voci[`__vecchio_${indice}`] ?? null;
        if (indice.startsWith('__')) continue;
        if (!vecchio) { console.log(`manca il testo attuale: ${casoId} ${lang} ${indice}`); saltate++; continue; }
        // I dizionari TypeScript usano sia apici sia virgolette doppie, a
        // seconda del testo: si prova la forma che c'e' davvero.
        const forme = [
          [`'${vecchio.replace(/'/g, "\\'")}'`, `'${nuovo.replace(/'/g, "\\'")}'`],
          [`"${vecchio.replace(/"/g, '\\"')}"`, `"${nuovo.replace(/"/g, '\\"')}"`],
        ];
        const giaFatto = forme.some(([, dopo]) => src.includes(dopo));
        if (giaFatto) { scritte++; continue; }
        const trovata = forme.find(([prima]) => src.includes(prima));
        if (!trovata) { console.log(`non trovato in ${file}: ${casoId} ${indice} «${vecchio.slice(0, 40)}»`); saltate++; continue; }
        src = src.replace(trovata[0], trovata[1]);
        scritte++;
      }
      writeFileSync(file, src);
    } else if (JSONL.includes(lang)) {
      const file = `src/game/i18n/translations/${lang}.json`;
      const d = JSON.parse(readFileSync(file, 'utf8'));
      const m = d.locale.cases[casoId]?.motivations;
      if (!m) { console.log(`caso assente in ${lang}: ${casoId}`); saltate++; continue; }
      for (const [indice, nuovo] of Object.entries(voci)) {
        if (indice.startsWith('__')) continue;
        m[Number(indice)] = nuovo;
        scritte++;
      }
      writeFileSync(file, JSON.stringify(d, null, 2) + '\n');
    }
  }
}
console.log(`${scritte} motivazioni riscritte · ${saltate} saltate`);
