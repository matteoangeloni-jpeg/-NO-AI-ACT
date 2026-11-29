import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * I BLOCCHI CHE UN GIORNALISTA COPIA DEVONO ESSERE NELLA SUA LINGUA.
 *
 * IL DIFETTO CHE QUESTA GUARDIA NASCE PER CHIUDERE. Il press kit offre quattro
 * blocchi in `pre.cite-block` pensati per essere copiati e ripubblicati:
 * descrizione del progetto, dichiarazione privacy, biografia dell'autore e
 * dichiarazione sull'assenza di account. Il generatore saltava la traduzione di
 * tutto cio' che sta dentro `code`/`pre` — giusto per il BibTeX e per la
 * citazione APA di `how-to-cite`, sbagliato qui — con UNA eccezione scritta a
 * mano, riconosciuta dalle prime parole di una frase. Risultato: il blocco
 * della descrizione era tradotto e gli altri TRE restavano in inglese in
 * tedesco, spagnolo, portoghese e olandese.
 *
 * PERCHE' CONTA PIU' DI UNA STRINGA QUALUNQUE. Quei blocchi esistono per essere
 * ripubblicati altrove. Un giornalista tedesco che copia il press kit tedesco
 * pubblica una frase inglese, oppure — piu' probabile — non pubblica affatto
 * l'informazione. E la frase in questione dice che il gioco non raccoglie dati
 * personali: e' la promessa su cui il progetto ha costruito la sua posizione
 * pubblica, persa proprio nelle lingue arrivate per ultime.
 *
 * COME SI RICONOSCE «NON TRADOTTO»: il blocco e' identico, carattere per
 * carattere, a quello della pagina inglese. Non serve indovinare la lingua.
 */

const root = resolve(__dirname, '..');
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');
const config = JSON.parse(read('scripts/seo/routes.config.json'));

/** Le cartelle del press kit, una per lingua, dalla fonte unica delle rotte. */
const PRESS: Record<string, string> = config.pairs.find((p: Record<string, string>) => p.en === 'en/press-kit');

const blocchi = (dir: string): string[] =>
  [...read(`${dir}/index.html`).matchAll(/<pre class="cite-block">\s*<code>([\s\S]*?)<\/code>/g)]
    .map((m) => m[1].trim().replace(/\s+/g, ' '));

describe('i blocchi riusabili del press kit, in ogni lingua', () => {
  const inglesi = blocchi(PRESS.en);

  it('ogni lingua offre lo stesso numero di blocchi da copiare', () => {
    expect(inglesi.length, 'nessun blocco nel press kit inglese: il controllo non misura niente')
      .toBeGreaterThan(0);
    const diversi = Object.entries(PRESS)
      .map(([lang, dir]) => [lang, blocchi(dir).length] as const)
      .filter(([, n]) => n !== inglesi.length)
      .map(([lang, n]) => `${lang}: ${n} invece di ${inglesi.length}`);
    expect(diversi, diversi.join('\n')).toEqual([]);
  });

  it('nessun blocco resta identico all\'inglese su una pagina che inglese non è', () => {
    const colpe: string[] = [];
    for (const [lang, dir] of Object.entries(PRESS)) {
      if (lang === 'en') continue;
      for (const b of blocchi(dir)) {
        if (inglesi.includes(b)) colpe.push(`${lang}: «${b.slice(0, 80)}…»`);
      }
    }
    expect(
      colpe,
      `blocchi del press kit rimasti in inglese — un giornalista li copia e ripubblica così:\n  ${colpe.join('\n  ')}`
    ).toEqual([]);
  });

  it('la dichiarazione sulla privacy esiste in ogni lingua e nomina il controllo del giocatore', () => {
    // Non basta che sia tradotta: deve dire la cosa che conta, cioè che l'invio
    // si può disattivare. È l'unica affermazione del press kit che riguarda un
    // diritto di chi gioca, non una caratteristica del prodotto.
    const segnale = /Do Not Track/;
    const senza = Object.entries(PRESS)
      .filter(([, dir]) => !blocchi(dir).some((b) => segnale.test(b)))
      .map(([lang]) => lang);
    expect(senza, 'lingue il cui press kit non spiega come disattivare l\'invio').toEqual([]);
  });
});
