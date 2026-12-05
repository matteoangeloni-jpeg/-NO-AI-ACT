import { describe, expect, it } from 'vitest';
import { LOCALES, LANGUAGE_CODES } from '../src/game/i18n';

/**
 * NESSUNA LINGUA DEL GIOCO RESTA INDIETRO DA SOLA.
 *
 * IL DIFETTO CHE QUESTA GUARDIA NASCE PER CHIUDERE. Il 23 novembre 2026
 * l'olandese è entrato nel gioco con 1451 stringhe su 1451 — il compilatore
 * pretende la forma completa del dizionario, quindi non poteva mancarne
 * nessuna. Erano complete, non tradotte: sei stringhe erano rimaste identiche
 * all'inglese mentre TUTTE le altre cinque lingue le traducevano. Un giocatore
 * olandese leggeva «Civic Media Center» dove il tedesco legge «Städtisches
 * Medienzentrum», «OPEN DOCUMENT» dove lo spagnolo legge «ABRIR DOCUMENTO».
 *
 * PERCHÉ IL TIPO NON BASTA. `Record<LanguageCode, Locale>` garantisce che ogni
 * chiave esista, non che sia stata tradotta: una copia dell'inglese compila
 * perfettamente. È il caso peggiore, perché non si manifesta come errore ma
 * come esperienza a metà, e solo per chi parla quella lingua.
 *
 * LA REGOLA NON ELENCA NIENTE. Non c'è una lista di stringhe da tradurre né di
 * lingue da controllare: per ogni chiave si guarda quante lingue si discostano
 * dall'inglese. Se quasi tutte lo fanno e una no, quella è rimasta indietro —
 * e la prova che andava tradotta la danno le altre, non un giudizio scritto
 * qui. Le stringhe che restano uguali ovunque (nomi propri, sigle, chiavi
 * usate come identificatori) non vengono mai segnalate, perché nessuna lingua
 * le traduce.
 *
 * SOLO LE FRASI DI PIÙ PAROLE, E NON PER PRUDENZA. La prima stesura guardava
 * anche le parole singole e segnalava «SOURCE» in francese, «stable» in
 * francese, «context» e «open» in olandese, «CREDITS» e «GDPR» in italiano:
 * parole che in quella lingua si scrivono davvero così. Una guardia che accusa
 * cinque traduzioni corrette per prenderne una sbagliata viene disattivata
 * entro un mese, ed è quello il vero danno. Una parola sola può coincidere fra
 * due lingue; una FRASE di più parole che coincide non è una coincidenza. Il
 * prezzo è dichiarato: un termine singolo lasciato in inglese passa, e va
 * trovato rileggendo. Delle sei stringhe olandesi rimaste indietro, questa
 * regola ne avrebbe prese cinque.
 */

type Piatto = Record<string, string>;
const piatto = (o: unknown, p = '', out: Piatto = {}): Piatto => {
  if (typeof o === 'string') { out[p.slice(1)] = o; return out; }
  if (o && typeof o === 'object') {
    for (const [k, v] of Object.entries(o)) piatto(v, `${p}.${k}`, out);
  }
  return out;
};

/**
 * Dove l'italiano tiene l'inglese per scelta editoriale, non per dimenticanza.
 *
 * Sono le stesse categorie — e le stesse ragioni — già scritte per esteso in
 * `localizationParity.test.ts`: la terminologia dell'AI Act che il testo
 * italiano usa in inglese («privacy by design», «social scoring», «data
 * governance»), i lemmi del glossario e i tag. Qui si ripete il predicato, non
 * il ragionamento: se cambia la decisione, cambia là, e questa riga va
 * riallineata. Senza, la guardia accusa l'italiano undici volte per una scelta
 * che il progetto ha preso apposta, e una guardia che accusa il giusto viene
 * disattivata.
 */
const TERMINOLOGIA = (k: string, v: string) =>
  /(\.tags\.\d+|\.aiActConcepts\.\d+)$/.test(k) ||
  /^glossary\.entries\.\w+\.term$/.test(k) ||
  /^(AUDIO: (ON|OFF)|privacy by design|Privacy by design|social scoring)$/.test(v);

const D: Record<string, Piatto> = {};
for (const lang of LANGUAGE_CODES) D[lang] = piatto(LOCALES[lang]);
const CHIAVI = Object.keys(D.en);
const ALTRE = LANGUAGE_CODES.filter((l) => l !== 'en');

describe('parità fra le lingue del gioco', () => {
  it('ogni lingua ha esattamente le chiavi dell\'inglese', () => {
    const colpe = LANGUAGE_CODES.flatMap((lang) => {
      const sue = Object.keys(D[lang]);
      return [
        ...CHIAVI.filter((k) => !(k in D[lang])).map((k) => `${lang}: manca ${k}`),
        ...sue.filter((k) => !CHIAVI.includes(k)).map((k) => `${lang}: chiave estranea ${k}`)
      ];
    });
    expect(colpe, colpe.slice(0, 20).join('\n')).toEqual([]);
  });

  it('i segnaposto sono gli stessi in tutte le lingue', () => {
    // Un `{name}` perso in traduzione non rompe la compilazione: rompe la
    // frase, e solo per chi legge quella lingua.
    const seg = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
    const colpe = ALTRE.flatMap((lang) =>
      CHIAVI.filter((k) => seg(D.en[k]) !== seg(D[lang][k]))
        .map((k) => `${lang}.${k}: inglese {${seg(D.en[k])}}, ${lang} {${seg(D[lang][k])}}`)
    );
    expect(colpe, colpe.join('\n')).toEqual([]);
  });

  it('nessuna stringa resta in inglese in una sola lingua mentre le altre la traducono', () => {
    const colpe: string[] = [];
    let sorvegliate = 0;
    for (const k of CHIAVI) {
      const inglese = D.en[k].trim();
      if (!/\S\s+\S/.test(inglese)) continue;
      if (TERMINOLOGIA(k, inglese)) continue;
      const tradotta = ALTRE.filter((l) => D[l][k] !== inglese);
      const uguale = ALTRE.filter((l) => D[l][k] === inglese);
      // La soglia è «tutte tranne una»: se cinque lingue su sei si discostano,
      // la sesta non ha una scusa che le altre non avessero.
      if (tradotta.length !== ALTRE.length - 1 || uguale.length !== 1) continue;
      sorvegliate++;
      colpe.push(`${uguale[0]}.${k} = «${inglese.slice(0, 50)}» (tradotta in ${tradotta.join(', ')})`);
    }
    expect(
      colpe,
      `stringhe rimaste in inglese in una lingua sola:\n  ${colpe.join('\n  ')}`
    ).toEqual([]);
    void sorvegliate;
  });

  /**
   * LA FORMA DELL'INTERFACCIA, NON SOLO LE PAROLE.
   *
   * Il 30 novembre 2026 l'olandese portava il segno ▸ su 4 delle 29 stringhe
   * che lo hanno in inglese: il marcatore che dice «questo pulsante fa
   * avanzare» spariva quasi ovunque. Nessun test se ne accorgeva, perché le
   * stringhe c'erano tutte ed erano tradotte — mancava la forma. Insieme alla
   * freccia mancavano il glifo ▣ di «citato nel rapporto» e il maiuscolo di
   * cinque etichette che tutte le altre sei lingue scrivono in maiuscolo.
   *
   * I glifi non si ricopiano qui: si leggono dalle stringhe inglesi, così un
   * simbolo nuovo entra nel controllo il giorno che nasce.
   */
  const GLIFI = /[▸▣◆◇■□●○▲▼△▽✓✕✦★☆⬢⬡]/gu;
  const soloGlifi = (s: string) => (s.match(GLIFI) ?? []).join('');
  const tuttoMaiuscolo = (s: string) => {
    const lettere = s.replace(/[^\p{L}]/gu, '');
    return lettere.length > 2 && lettere === lettere.toUpperCase();
  };

  it('ogni lingua porta gli stessi glifi di interfaccia dell\'inglese', () => {
    const conGlifi = CHIAVI.filter((k) => soloGlifi(D.en[k]) !== '');
    expect(conGlifi.length, 'nessun glifo nelle stringhe inglesi: controllo inerte').toBeGreaterThan(20);
    for (const lang of ALTRE) {
      const diverse = conGlifi
        .filter((k) => soloGlifi(D[lang][k]) !== soloGlifi(D.en[k]))
        .map((k) => `${k}: en «${soloGlifi(D.en[k])}» ${lang} «${soloGlifi(D[lang][k])}»`);
      expect(diverse, `${lang}: glifi diversi dall'inglese`).toEqual([]);
      const fuoriPosto = conGlifi.filter((k) => D.en[k].startsWith('▸') !== D[lang][k].startsWith('▸'));
      expect(fuoriPosto, `${lang}: ▸ in testa invece che in coda, o viceversa`).toEqual([]);
    }
  });

  it('le etichette che l\'inglese scrive in maiuscolo restano maiuscole ovunque', () => {
    const maiuscole = CHIAVI.filter((k) => tuttoMaiuscolo(D.en[k]));
    expect(maiuscole.length, 'nessuna etichetta maiuscola in inglese: controllo inerte').toBeGreaterThan(100);
    for (const lang of ALTRE) {
      const minuscole = maiuscole
        .filter((k) => !tuttoMaiuscolo(D[lang][k]))
        .map((k) => `${k} = «${D[lang][k]}»`);
      expect(minuscole, `${lang}: etichette non in maiuscolo`).toEqual([]);
    }
  });

  it('il controllo non è inerte: le lingue si discostano davvero dall\'inglese', () => {
    // Senza questa riga i controlli sopra sarebbero verdi anche su sei copie
    // dell'inglese: zero differenze, zero segnalazioni.
    for (const lang of ALTRE) {
      const diverse = CHIAVI.filter((k) => D[lang][k] !== D.en[k]).length;
      expect(diverse, `${lang}: solo ${diverse} stringhe diverse dall'inglese`).toBeGreaterThan(CHIAVI.length * 0.8);
    }
    expect(LANGUAGE_CODES.length, 'meno di due lingue: non c\'è parità da verificare').toBeGreaterThan(1);
  });
});
