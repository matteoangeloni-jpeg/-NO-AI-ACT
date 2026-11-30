import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { INVENTORY_DIRS, SITE_LANGUAGE_CODES } from './lib-inventory';
// @ts-expect-error Shared ESM inventory audit.
import { rows } from '../scripts/seo/content-intents.mjs';

const read = (file: string) => readFileSync(resolve(__dirname, '..', file), 'utf8');
describe('Search intent and brand clarity', () => {
  it('covers every public route, without adding a second owner for the same topic/language', () => {
    expect(rows).toHaveLength(INVENTORY_DIRS.length);
    expect(new Set(rows.map((r: any) => r.route)).size).toBe(INVENTORY_DIRS.length);
    expect(new Set(rows.map((r: any) => `${r.lang}:${r.topic}`)).size).toBe(rows.length);
    for (const row of rows) {
      expect(SITE_LANGUAGE_CODES).toContain(row.lang);
      expect(row.title.length).toBeGreaterThan(15);
      expect(row.h1.length).toBeGreaterThan(5);
      expect(row.mainWords).toBeGreaterThan(100);
    }
  });
  it('every home names the game and its category instead of an unqualified legal counterfactual', () => {
    for (const lang of SITE_LANGUAGE_CODES) {
      const file = lang === 'it' ? 'index.html' : `${lang}/index.html`;
      const html = read(file);
      const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '';
      expect(h1, lang).toContain('NO AI ACT');
      // «spel» e' l'olandese, e mancava: l'elenco delle parole per «gioco»
      // aveva sei lingue quando il sito ne pubblica sette, e bocciava
      // l'olandese per una parola che il suo titolo contiene davvero
      // («onderzoeksspel»).
      expect(h1, lang).toMatch(/gioco|game|jeu|spiel|spel|juego|jogo/i);
      expect(h1, lang).not.toMatch(/never entered|mai entrato/);
      expect(html).not.toMatch(/<meta\s+name="keywords"/i);
    }
  });
  it('the evidence capture is read-only and writes only into ignored local cache', () => {
    const script = read('scripts/seo/capture-search-console.mjs');
    expect(script).toContain('.seo-cache/no-ai-act/2026-10-18');
    expect(script).not.toMatch(/\.submit\(|\.delete\(|\.insert\(/);
    expect(read('.gitignore')).toContain('/.seo-cache/');
  });
  it('teacher-topic summaries introduce school use as well as playing the game', () => {
    // NON SI FISSANO PIU' I TITOLI, SI VERIFICA LA PROPRIETA'. Qui stavano
    // quattro intestazioni copiate alla lettera, e la riscrittura della v5 le
    // ha cambiate tutte: il controllo e' diventato rosso per un cambiamento
    // editoriale voluto, senza dire niente su cio' che gli stava a cuore —
    // che queste pagine parlino anche dell'uso a scuola, non solo del gioco.
    //
    // Fissare un titolo tradotto ha un secondo costo, scoperto qui: nessuno
    // rilegge una stringa che un test «protegge». Le quattro intestazioni
    // attuali, quando sono state guardate, erano tradotte male in tutte e
    // cinque le lingue — «at all» diventato «du tout» e «em tudo», il tedesco
    // passato al «Sie», l'olandese che diceva «insegnare ALLA norma».
    const SCUOLA = /scuola|school|école|Schule|escuela|escola|klas|classe|aula|Unterricht|docenti|enseignant|Lehrkräfte|docentes|leerkracht/i;
    const pagine = Object.values(
      (JSON.parse(read('scripts/seo/routes.config.json')) as { pairs: Record<string, string>[] })
        .pairs.find((g) => g.en === 'en/ai-act-for-teachers') ?? {}
    );
    expect(pagine.length, 'nessuna pagina docenti nelle rotte: il controllo non misura niente').toBeGreaterThan(5);
    for (const dir of pagine) {
      const html = read(`${dir ? dir + '/' : ''}index.html`);
      const main = html.split('<main')[1]?.split('</main>')[0] ?? '';
      expect(SCUOLA.test(main), `${dir}: la pagina docenti non parla dell'uso a scuola`).toBe(true);
      expect(main, `${dir}: la pagina docenti non rimanda al gioco`).toMatch(/\/play\/\?lang=/);
    }
    expect(read('fr/ai-act-pour-enseignants/index.html')).toContain('pour-les-formateurs/');
  });
});
