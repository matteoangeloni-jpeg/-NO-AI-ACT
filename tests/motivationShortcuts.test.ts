import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LOCALES, LANGUAGE_CODES } from '../src/game/i18n';
import type { Locale } from '../src/game/i18n';
import { PLAYABLE_CASES } from '../src/game/data/cases';
import { motivationOrder } from '../src/game/data/motivationOrder';
// @ts-expect-error prova ripetibile in ESM: le due espressioni stanno lì, non qui.
import { CITAZIONE, MINIMIZZA } from '../revisione-candidatura/prove/g03-motivazioni.mjs';

/**
 * LA MOTIVAZIONE GIUSTA NON SI RICONOSCE DALLA FORMA (difetto G03).
 *
 * IL DIFETTO CHE QUESTA GUARDIA NASCE PER CHIUDERE. Fino al 29 dicembre 2026
 * la motivazione attesa era la PIÙ LUNGA delle tre in 98 combinazioni
 * caso–lingua su 98: mediana 1,75 volte la più lunga fra le alternative,
 * punta 3,25. Chi non avesse letto nulla e avesse scelto sempre il paragrafo
 * più lungo avrebbe chiuso correttamente tutti e quattordici i fascicoli, in
 * tutte e sette le lingue. Il secondo passaggio era la posizione: l'attesa
 * stava all'indice 1 in sette fascicoli su quattordici, quindi premere
 * sempre «2» ne chiudeva metà.
 *
 * Nessuno dei due passaggi riguardava il contenuto: erano artefatti di come
 * i testi erano stati scritti e ordinati. Un valutatore che se ne accorga
 * non sta più misurando la comprensione del regolamento.
 *
 * COSA GARANTISCE. Che nessuna delle tre scorciatoie batta il caso. Con tre
 * opzioni il caso dà 14/3 ≈ 4,67 fascicoli: la soglia è 5, cioè il primo
 * valore sopra il caso. Non è una soglia morbida — è la definizione stessa
 * di «non aiuta». Le misure vive, caso per caso e lingua per lingua, stanno
 * in revisione-candidatura/prove/g03-motivazioni.mjs.
 *
 * COSA NON GARANTISCE. Che le tre motivazioni siano ugualmente plausibili:
 * quella è una qualità del testo, non una proprietà misurabile qui.
 */

const SOGLIA = 5; // 14 fascicoli / 3 opzioni ≈ 4,67: il primo valore sopra il caso

const lunghezza = (s: string): number => s.normalize('NFC').replace(/\s+/g, ' ').trim().length;

/** Le motivazioni di un fascicolo in una lingua, senza indicizzare un tipo letterale. */
const motivazioni = (dict: Locale, id: string): string[] =>
  (dict.cases as unknown as Record<string, { motivations: string[] }>)[id]?.motivations ?? [];

describe('G03 · la motivazione attesa non si riconosce dalla lunghezza', () => {
  it('«scegli la più lunga» non batte il caso in nessuna lingua', () => {
    const esiti: Record<string, number> = {};
    for (const lang of LANGUAGE_CODES) {
      let colpi = 0;
      for (const caso of PLAYABLE_CASES) {
        const m = motivazioni(LOCALES[lang], caso.id).map(lunghezza);
        const attesa = m[caso.correctMotivation] as number;
        const altre = m.filter((_: number, k: number) => k !== caso.correctMotivation);
        if (attesa > Math.max(...altre)) colpi += 1;
      }
      esiti[lang] = colpi;
    }
    for (const lang of LANGUAGE_CODES) {
      expect(esiti[lang], `${lang}: la più lunga è quella attesa troppe volte`).toBeLessThanOrEqual(SOGLIA);
    }
  });

  it('«scegli la più corta» non batte il caso in nessuna lingua', () => {
    for (const lang of LANGUAGE_CODES) {
      let colpi = 0;
      for (const caso of PLAYABLE_CASES) {
        const m = motivazioni(LOCALES[lang], caso.id).map(lunghezza);
        const attesa = m[caso.correctMotivation] as number;
        const altre = m.filter((_: number, k: number) => k !== caso.correctMotivation);
        if (attesa < Math.min(...altre)) colpi += 1;
      }
      expect(colpi, `${lang}: la più corta è quella attesa troppe volte`).toBeLessThanOrEqual(SOGLIA);
    }
  });
});

describe('G03 · la motivazione attesa non si riconosce dal lessico', () => {
  /**
   * DUE SCORCIATOIE CHE NON SI VEDONO CONTANDO I CARATTERI.
   *
   * «Scegli quella che cita la legge»: in cinque fascicoli solo la motivazione
   * attesa nominava una disposizione (art. 5, art. 4 bis) — 35 combinazioni su 98,
   * e dove valeva era infallibile. Ora anche un'alternativa nomina la
   * disposizione di contrasto che docs/v5/LEGAL_LEARNING_MATRIX.md associa al
   * caso: l'allegato III dove l'attesa dice art. 5, l'art. 5 dove l'attesa dice
   * art. 50, l'art. 10 dove l'attesa dice art. 4 bis. Sbagliare la norma giusta è
   * esattamente l'errore che il gioco deve poter misurare.
   *
   * «Scarta quelle che minimizzano»: in AX-115, AX-128 e AX-134 entrambe le
   * alternative leggevano il caso al ribasso. Ora una delle due è una lettura di
   * eccesso — spegnere tutto — che il gioco già conosce come decisione parziale.
   */
  const motivazioniDi = (lang: (typeof LANGUAGE_CODES)[number], id: string): string[] =>
    motivazioni(LOCALES[lang], id);

  it('la citazione di una disposizione non individua la motivazione attesa', () => {
    const colpi: string[] = [];
    for (const lang of LANGUAGE_CODES) {
      for (const caso of PLAYABLE_CASES) {
        const m = motivazioniDi(lang, caso.id);
        const attesa = m[caso.correctMotivation] ?? '';
        const altre = m.filter((_: string, k: number) => k !== caso.correctMotivation);
        if ((CITAZIONE as RegExp).test(attesa) && !altre.some((x: string) => (CITAZIONE as RegExp).test(x))) {
          colpi.push(`${lang} ${caso.fileCode}`);
        }
      }
    }
    expect(colpi, `solo l’attesa cita una disposizione: ${colpi.join(', ')}`).toEqual([]);
  });

  it('scartare le letture minimizzanti non individua la motivazione attesa', () => {
    const colpi: string[] = [];
    for (const lang of LANGUAGE_CODES) {
      for (const caso of PLAYABLE_CASES) {
        const m = motivazioniDi(lang, caso.id);
        const attesa = m[caso.correctMotivation] ?? '';
        const altre = m.filter((_: string, k: number) => k !== caso.correctMotivation);
        if (!(MINIMIZZA as RegExp).test(attesa) && altre.every((x: string) => (MINIMIZZA as RegExp).test(x))) {
          colpi.push(`${lang} ${caso.fileCode}`);
        }
      }
    }
    expect(colpi, `entrambe le alternative minimizzano: ${colpi.join(', ')}`).toEqual([]);
  });
});

describe('G03 · le motivazioni stanno nel bottone che le mostra', () => {
  /**
   * Riscrivere le alternative le ha fatte crescere, e il passo 4 le mostra in
   * un bottone alto 92 px, largo 880, con il testo a 13,5 px e a capo a 800:
   * quattro righe. Il 29 dicembre 2026 tre motivazioni di AX-163 sono arrivate
   * a 360, 395 e 409 caratteri — cinque righe — e in olandese il blocco
   * sarebbe uscito dal bottone, come era già successo nel rapporto (G10).
   *
   * 340 caratteri è il budget di quelle quattro righe. È una soglia
   * conservativa su una stima: la misura vera la fa `smoke:all` gruppo
   * `visual`, che confronta i riquadri disegnati in tutte e sette le lingue.
   */
  const BUDGET = 340;

  it('nessuna motivazione supera il budget di quattro righe', () => {
    const lunghe: string[] = [];
    for (const lang of LANGUAGE_CODES) {
      for (const caso of PLAYABLE_CASES) {
        motivazioni(LOCALES[lang], caso.id).forEach((m: string, k: number) => {
          if (m.length > BUDGET) lunghe.push(`${lang} ${caso.fileCode}[${k}]: ${m.length} caratteri`);
        });
      }
    }
    expect(lunghe, lunghe.join('\n')).toEqual([]);
  });
});

describe('G03 · la motivazione attesa non si riconosce dalla posizione', () => {
  it('motivationOrder restituisce una permutazione dei tre indici per ogni fascicolo', () => {
    for (const caso of PLAYABLE_CASES) {
      const ordine = [...motivationOrder(caso.id)];
      expect(ordine.slice().sort(), `${caso.fileCode}: ordine non valido`).toEqual([0, 1, 2]);
    }
  });

  it('nessuna posizione mostrata contiene l’attesa più di 5 volte su 14', () => {
    const perSlot = [0, 0, 0];
    for (const caso of PLAYABLE_CASES) {
      const slot = motivationOrder(caso.id).indexOf(caso.correctMotivation);
      expect(slot, `${caso.fileCode}: attesa non presentata`).toBeGreaterThanOrEqual(0);
      perSlot[slot] = (perSlot[slot] as number) + 1;
    }
    for (const [slot, colpi] of perSlot.entries()) {
      expect(colpi, `posizione ${slot + 1}: premere sempre questo tasto chiude troppi fascicoli`).toBeLessThanOrEqual(SOGLIA);
    }
  });

  it('nessuno script di verifica preme più l’indice nei dati', () => {
    // Il 29 dicembre 2026 sette script premevano `correctMotivation + 1` e, con
    // l'ordine derivato, sceglievano un'altra motivazione: il rapporto usciva
    // parziale e lo smoke delle modalità falliva. Ora il tasto si chiede alla
    // scena viva (`motivationKey` in scripts/smoke/lib-decision.mjs), che
    // funziona anche sul pacchetto compilato.
    const dir = resolve(__dirname, '../scripts');
    const file = (p: string): string => readFileSync(resolve(dir, p), 'utf8');
    const script = [
      'smoke/final-modes-smoke.mjs', 'smoke/beta-smoke.mjs', 'smoke/beta-usage-smoke.mjs',
      'smoke/release-cases-smoke.mjs', 'smoke/release-surprise-smoke.mjs', 'smoke/gameplay-ux-smoke.mjs',
      'smoke/guided-inquiry-smoke.mjs', 'release/verify-v5-live.mjs'
    ];
    for (const nome of script) {
      const src = file(nome);
      expect(src, `${nome}: preme ancora l’indice nei dati`).not.toContain('correctMotivation');
      expect(src, `${nome}: non chiede il tasto alla scena`).toContain('motivationKey(');
    }
    expect(file('smoke/lib-decision.mjs')).toContain('scene.motivationSlots.indexOf(scene.caseData.correctMotivation)');
  });

  it('DecisionScene presenta le motivazioni nell’ordine derivato, non in quello dei dati', () => {
    const src = readFileSync(resolve(__dirname, '../src/game/scenes/DecisionScene.ts'), 'utf8');
    expect(src).toContain('motivationOrder(this.caseData.id)');
    expect(src, 'l’ordine non è esposto per le verifiche').toContain('get motivationSlots()');
    expect(src, 'il passo 4 itera di nuovo l’ordine dei dati').not.toContain('texts.motivations.forEach');
  });
});
