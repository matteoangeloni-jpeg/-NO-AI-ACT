import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LANGUAGE_CODES, LOCALES } from '../src/game/i18n';
import type { Locale } from '../src/game/i18n';

/**
 * IL PERCORSO MOBILE VALE PER TUTTE LE LINGUE GIOCABILI (riserva R5, voce Q01).
 *
 * IL DIFETTO CHE QUESTA GUARDIA NASCE PER CHIUDERE. `mobile-ux-smoke.mjs`
 * aveva `['it','en','fr']` scritto a mano e cercava i pulsanti con
 * espressioni regolari a tre rami (`NUOVA PARTITA|NEW GAME|NOUVELLE PARTIE`).
 * Due conseguenze: tedesco, spagnolo, portoghese e olandese non venivano mai
 * percorsi su uno schermo stretto, e l'elenco di etichette invecchiava in
 * silenzio a ogni riformulazione del dizionario, perché nessun test
 * confrontava quelle stringhe con i dizionari veri.
 *
 * Ora lo smoke cicla su PLAYABLE_LANGUAGES e chiede ogni etichetta al
 * dizionario della lingua attiva, come `final-modes-smoke`. Questa guardia
 * diventa rossa se qualcuno rimette un elenco di lingue a mano, se le
 * etichette tornano in chiaro nello script, o se una chiave citata dallo
 * smoke viene rinominata o perduta in una delle sette lingue: in tutti e tre
 * i casi lo smoke cercherebbe pulsanti che non esistono.
 */

const root = resolve(__dirname, '..');
const read = (path: string): string => readFileSync(resolve(root, path), 'utf8');
const SMOKE = 'scripts/smoke/mobile-ux-smoke.mjs';

/** I percorsi nel dizionario dichiarati dallo smoke, letti dal suo sorgente. */
function declaredLabelPaths(source: string): Record<string, string> {
  const block = /readLabels\(\{([\s\S]*?)\n\}\);/.exec(source);
  expect(block, 'lo smoke deve dichiarare le etichette con readLabels({...})').toBeTruthy();
  const paths = Object.fromEntries([...(block as RegExpExecArray)[1]
    .matchAll(/(\w+)\s*:\s*'([^']+)'/g)].map(match => [match[1], match[2]]));
  expect(Object.keys(paths).length).toBeGreaterThan(15);
  return paths;
}

const resolvePath = (dictionary: Locale, path: string): unknown =>
  path.split('.').reduce<unknown>((node, key) => (node as Record<string, unknown>)?.[key], dictionary);

describe('copertura mobile — sette lingue, etichette dai dizionari (R5/Q01)', () => {
  const smoke = read(SMOKE);

  it('percorre le lingue giocabili dichiarate, non un elenco scritto a mano', () => {
    expect(smoke).toContain("import { PLAYABLE_LANGUAGES } from '../../src/site/route-inventory.mjs'");
    expect(smoke).toContain('for (const lang of PLAYABLE_LANGUAGES)');
    expect(smoke).not.toMatch(/\[\s*'it'\s*,\s*'en'\s*,\s*'fr'\s*\]/);
    expect(smoke).not.toMatch(/\[\s*"it"\s*,\s*"en"\s*,\s*"fr"\s*\]/);
  });

  it('non salta nessuna lingua dentro il corpo del ciclo', () => {
    // Il ciclo giusto in testa non basta: basterebbe un `if (lang === 'de')
    // continue` più sotto per riportare la copertura a tre lingue senza
    // toccare la riga controllata qui sopra. L'unico salto ammesso è quello
    // dichiarato dalle variabili d'ambiente (ONLY, QUICK), che il gate non usa.
    const offending = smoke.split('\n')
      .filter(line => /'(it|en|fr|de|es|pt|nl)'/.test(line) && !line.includes('process.env'));
    expect(offending, offending.join('\n')).toEqual([]);
    const skips = smoke.split('\n').filter(line => /\bcontinue;/.test(line));
    expect(skips.length).toBe(3);
    for (const skip of skips.slice(0, 2)) expect(skip).toContain('process.env');
    // Il terzo salto è il ramo desktop, che non dipende dalla lingua.
    expect(skips[2]).toContain('desktop:true');
  });

  it('non contiene più etichette tradotte in chiaro', () => {
    for (const label of ['NUOVA PARTITA', 'NEW GAME', 'NOUVELLE PARTIE', 'ESAMINA I REPERTI',
      'INVESTIGATION GUIDE', 'POURSUIVRE SANS GUIDE', 'RIPASSA GLI ERRORI', 'REVIEW ERRORS']) {
      expect(smoke, label).not.toContain(label);
    }
  });

  it('ogni etichetta che cerca esiste in tutte e sette le lingue', () => {
    const paths = declaredLabelPaths(smoke);
    expect(LANGUAGE_CODES).toHaveLength(7);
    for (const language of LANGUAGE_CODES) {
      for (const [name, path] of Object.entries(paths)) {
        const value = resolvePath(LOCALES[language], path);
        expect(typeof value, `${language}.${name} (${path})`).toBe('string');
        expect((value as string).length, `${language}.${name} (${path})`).toBeGreaterThan(0);
      }
    }
  });

  it('il pulsante che cicla le modalità ha un prefisso prima del valore corrente', () => {
    // Lo smoke lo cerca per prefisso: se il dizionario mettesse il valore in
    // testa, il prefisso sarebbe vuoto e lo smoke toccherebbe un altro pulsante.
    for (const language of LANGUAGE_CODES) {
      const template = LOCALES[language].ui.newGamePanel.modeLabel;
      expect(template, language).toContain('{value}');
      expect(template.split('{value}')[0].trim().length, language).toBeGreaterThan(2);
    }
  });

  it('la lettura dei dizionari è condivisa e pretende tutte le lingue giocabili', () => {
    const lib = read('scripts/smoke/lib-labels.mjs');
    expect(lib).toContain("import { PLAYABLE_LANGUAGES } from '../../src/site/route-inventory.mjs'");
    expect(lib).toContain('Dizionari non letti per');
    expect(lib).toContain('Etichette assenti nei dizionari');
  });
});
