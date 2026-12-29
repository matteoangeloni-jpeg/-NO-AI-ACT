import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SITE_LANGUAGE_CODES } from './lib-inventory';
// @ts-expect-error prova ripetibile in ESM: l'elenco dei marcatori sta lì, non qui.
import { MARCATORI, FONTI } from '../revisione-candidatura/prove/l02-portoghese.mjs';

/**
 * I NOMI PROPRI NON SI TRADUCONO (difetti L01 e L02).
 *
 * IL DIFETTO CHE QUESTA GUARDIA NASCE PER CHIUDERE. I dizionari editoriali
 * sono indicizzati per stringa inglese, e la traduzione automatica che li ha
 * popolati ha tradotto anche quello che non è lingua:
 *
 *   - `TypeScript` → «TipoScript» in spagnolo e in portoghese;
 *   - il motore `Phaser` → «el motor de Fase» in spagnolo;
 *   - `Vite build` → «Bouwen van vite» in olandese, dove il nome dello
 *     strumento diventa un avverbio;
 *   - la rivista `Videogiochi italiani` → «Vidéogiochi italiani» in francese;
 *   - la `Media & Learning Association`, che è un'organizzazione reale, in
 *     «Association des médias et de l'apprentissage» e «Associação de Mídia e
 *     Aprendizagem».
 *
 * Le ultime due sono la fonte e l'editore di due contributi su NO AI ACT: in
 * una candidatura, il nome di chi ha scritto di te non è una stringa da
 * tradurre.
 *
 * COSA GARANTISCE. Che un nome proprio presente nella chiave inglese compaia
 * anche in ogni traduzione. L'elenco è esplicito perché i nomi propri sono
 * dati, non un inventario da derivare: va esteso quando ne entra uno nuovo.
 *
 * COSA NON GARANTISCE. L'ortografia interna del nome oltre alla sottostringa
 * cercata, né i nomi propri presenti solo nel testo tradotto.
 */

const NOMI = [
  'TypeScript', 'Phaser', 'Vite', 'Cloudflare', 'GitHub', 'Creative Commons', 'Zenodo', 'ORCID',
  'Media & Learning', 'Videogiochi', 'NO AI ACT', 'Matteo Angeloni'
];

const dizionario = (lang: string): Record<string, unknown> =>
  JSON.parse(readFileSync(resolve(__dirname, `../src/site/unified/${lang}.json`), 'utf8')) as Record<string, unknown>;

describe('L01/L02 · nomi propri nelle traduzioni editoriali', () => {
  const lingue = SITE_LANGUAGE_CODES.filter((lang) => lang !== 'en');

  it('ogni lingua pubblicata ha il suo dizionario unificato', () => {
    expect(lingue.length).toBeGreaterThanOrEqual(6);
    for (const lang of lingue) expect(Object.keys(dizionario(lang)).length, `${lang}: dizionario vuoto`).toBeGreaterThan(100);
  });

  it('un nome proprio nella chiave inglese resta nel testo tradotto', () => {
    const mancanti: string[] = [];
    for (const lang of lingue) {
      for (const [chiave, valore] of Object.entries(dizionario(lang))) {
        if (typeof valore !== 'string') continue;
        for (const nome of NOMI) {
          if (chiave.includes(nome) && !valore.includes(nome)) {
            mancanti.push(`${lang}: «${nome}» sparito da «${chiave.slice(0, 60)}» → «${valore.slice(0, 60)}»`);
          }
        }
      }
    }
    expect(mancanti, mancanti.join('\n')).toEqual([]);
  });
});

/**
 * IL PORTOGHESE È QUELLO EUROPEO (difetto L02).
 *
 * Il dizionario del gioco era già in portoghese europeo; quello editoriale del
 * sito no: 54 stringhe su 37 pagine portavano forme brasiliane — «tela» per
 * ecrã, «coleta» per recolha, «fatos» per factos, «anônimo» per anónimo,
 * «contato» per contacto, «acessar» per aceder. L'elenco dei marcatori vive
 * nella prova ripetibile revisione-candidatura/prove/l02-portoghese.mjs, che
 * resta leggibile da riga di comando; qui lo stesso elenco diventa un
 * cancello.
 */
describe('L02 · portoghese europeo', () => {
  const testi: Array<[string, string]> = [];
  const raccogli = (valore: unknown, percorso: string): void => {
    if (typeof valore === 'string') testi.push([percorso, valore]);
    else if (Array.isArray(valore)) valore.forEach((v, i) => raccogli(v, `${percorso}[${i}]`));
    else if (valore && typeof valore === 'object') {
      for (const [k, v] of Object.entries(valore)) raccogli(v, `${percorso}.${k}`);
    }
  };
  for (const fonte of FONTI as string[]) {
    raccogli(JSON.parse(readFileSync(resolve(__dirname, '..', fonte), 'utf8')), fonte);
  }

  it('i dizionari portoghesi sono stati letti', () => {
    expect(testi.length).toBeGreaterThan(1000);
  });

  it('nessun marcatore della variante brasiliana', () => {
    const colpi: string[] = [];
    for (const [marcatore, europeo] of Object.entries(MARCATORI as Record<string, string | null>)) {
      if (europeo === null) continue;
      const re = new RegExp(`\\b(${marcatore})\\b`, 'i');
      for (const [percorso, testo] of testi) {
        if (re.test(testo)) colpi.push(`${percorso}: «${marcatore}» → ${europeo}`);
      }
    }
    expect(colpi, colpi.slice(0, 10).join('\n')).toEqual([]);
  });
});
