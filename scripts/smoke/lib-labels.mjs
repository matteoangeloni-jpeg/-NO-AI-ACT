/**
 * Etichette dei pulsanti lette DAI DIZIONARI, per tutte le lingue giocabili.
 *
 * Gli smoke che percorrono il gioco cercano i pulsanti per nome accessibile.
 * Quando quei nomi erano scritti a mano nello script (`NUOVA PARTITA|NEW
 * GAME|NOUVELLE PARTIE`) accadevano due cose: le altre quattro lingue non
 * venivano mai percorse, e le etichette invecchiavano a ogni riformulazione
 * del dizionario senza che nessun test diventasse rosso (Q01, riserva R5).
 *
 * I dizionari sono in TypeScript e lo smoke gira anche contro `dist/`, dove i
 * sorgenti non sono serviti: si leggono quindi in un processo con tsx, una
 * volta sola, prima di aprire il browser. La lingua attiva sceglie poi la
 * riga, come fa `final-modes-smoke`.
 */
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { PLAYABLE_LANGUAGES } from '../../src/site/route-inventory.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

/**
 * @param {Record<string, string>} paths nome → percorso puntato nel dizionario
 *   (es. `{ newGame: 'ui.menu.newGame' }`).
 * @returns {Record<string, Record<string, string>>} lingua → nome → etichetta.
 * Fallisce se una lingua giocabile manca o se un percorso non esiste: una
 * chiave rinominata nei dizionari deve rompere lo smoke, non farlo passare
 * cercando un pulsante che non esiste più.
 */
export function readLabels(paths) {
  const code = `import { LOCALES } from './src/game/i18n/index.ts';
const paths = ${JSON.stringify(paths)};
const read = (dictionary, path) => path.split('.').reduce((node, key) => node?.[key], dictionary);
// Un percorso inesistente vale null, non undefined: JSON.stringify lascia
// cadere undefined e la chiave sparirebbe invece di farsi notare qui sotto.
console.log(JSON.stringify(Object.fromEntries(Object.entries(LOCALES).map(([language, dictionary]) =>
  [language, Object.fromEntries(Object.entries(paths).map(([name, path]) => {
    const value = read(dictionary, path);
    return [name, typeof value === 'string' ? value : null];
  }))]))));`;
  const labels = JSON.parse(execFileSync(process.execPath,
    ['--import', 'tsx', '--input-type=module', '-e', code], { cwd: root, encoding: 'utf8' }));
  const missingLanguages = PLAYABLE_LANGUAGES.filter(language => !labels[language]);
  if (missingLanguages.length) {
    throw new Error(`Dizionari non letti per: ${missingLanguages.join(', ')}`);
  }
  // Si controlla ogni nome CHIESTO, non quelli tornati: una chiave assente
  // nel risultato è esattamente il caso che deve fallire.
  const missingLabels = PLAYABLE_LANGUAGES.flatMap(language =>
    Object.keys(paths).filter(name => typeof labels[language][name] !== 'string' || !labels[language][name])
      .map(name => `${language}.${name} (${paths[name]})`));
  if (missingLabels.length) {
    throw new Error(`Etichette assenti nei dizionari: ${missingLabels.join(', ')}`);
  }
  return labels;
}
