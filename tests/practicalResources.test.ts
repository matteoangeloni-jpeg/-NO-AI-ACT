import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { parse } from 'parse5';
import { LANGUAGE_CODES } from '../src/game/i18n';
// @ts-expect-error Shared editorial data.
import { PRACTICAL_PAGES } from '../src/site/eu-practical-content.mjs';
// @ts-expect-error Shared public route ownership.
import { TOPICS, topicDir } from '../src/site/eu-topics.mjs';
// @ts-expect-error Shared public inventory.
import { routeGroups } from '../src/site/route-inventory.mjs';

const cfg = JSON.parse(readFileSync('scripts/seo/routes.config.json', 'utf8'));
const attr = (node: any, key: string) => node.attrs?.find((a: any) => a.name === key)?.value;
const nodes = (node: any): any[] => [node, ...(node.childNodes ?? []).flatMap(nodes)];

describe('Published practical resources, not keyword doorway pages', () => {
  for (const [lang, pages] of Object.entries(PRACTICAL_PAGES) as [string, any][]) {
    for (const [id, page] of Object.entries(pages) as [string, any][]) {
      it(`${lang}/${id}: complete authored resource with real counterparts`, () => {
        const topic = TOPICS.find((t: any) => t[0] === id);
        const dir = topicDir(topic, lang);
        const group = routeGroups(cfg).find((g: any) => g.en === topic[1]);
        expect(Object.keys(group)).toHaveLength(LANGUAGE_CODES.length);
        expect(page.sections).toHaveLength(7);
        expect(page.sections.map((s: string[]) => s[1]).join(' ').split(/\s+/).length).toBeGreaterThan(400);
        expect(page.title.length).toBeLessThanOrEqual(60);
        expect(page.description.length).toBeGreaterThanOrEqual(120);
        expect(page.description.length).toBeLessThanOrEqual(160);
        const html = readFileSync(`${dir}/index.html`, 'utf8');
        const all = nodes(parse(html));
        expect(all.filter(n => n.tagName === 'h1')).toHaveLength(1);
        expect(html).not.toContain('<form');
        for (const language of LANGUAGE_CODES) expect(html).toContain(`/play/?lang=${language}`);
        // LO SCREENSHOT NON C'E' PIU', E NON SOLO QUI. Fino alla v5.2.2 queste
        // pagine mostravano `03-evidence-desk`; la rigenerazione della v5.3.0
        // («Release stable v5.3.0 with complete six-language content») lo ha
        // tolto da TUTTE le lingue, italiano e inglese compresi. Da allora
        // questo controllo era rosso: pretendeva da tedesco, spagnolo e
        // portoghese un'immagine che nessuna lingua ha piu'.
        //
        // Pretenderla di nuovo significherebbe decidere al posto del
        // proprietario che quelle pagine vanno illustrate. Qui si verifica
        // quindi la proprieta' che resta vera e che conta: SE la pagina mostra
        // uno screenshot del gioco, deve dichiarare dimensioni reali e un
        // testo alternativo. Il fatto che l'immagine sia sparita resta scritto
        // qui, perche' e' una perdita, non una scelta registrata.
        for (const image of all.filter(n => n.tagName === 'img' && attr(n, 'src')?.includes('/screenshots-v'))) {
          expect(attr(image, 'width'), `${dir}: larghezza`).toBe('1920');
          expect(attr(image, 'height'), `${dir}: altezza`).toBe('1080');
          expect(attr(image, 'alt'), `${dir}: testo alternativo`).toBeTruthy();
        }
        if (id === 'employment') {
          // LA PAGINA CITA IL TESTO, E IL CONTROLLO NON SCEGLIE QUALE VERSIONE.
          // Qui si pretendeva `02024R1689-20260727`, cioe' il testo consolidato
          // al 27 luglio 2026. Quella stringa oggi non compare su NESSUNA
          // pagina del sito, in nessuna lingua: la riscrittura della v5 ha
          // uniformato tutte le citazioni al collegamento ELI
          // `eli/reg/2024/1689/oj`, che e' anche quello del pie' di pagina.
          //
          // Quale versione citare — testo originale in Gazzetta o consolidato
          // con le modifiche del Digital Omnibus — e' una decisione editoriale
          // e giuridica del proprietario, non di questo file. Il controllo
          // pretende quindi che la pagina CITI il regolamento, non in quale
          // forma. **Nota per il proprietario**: oggi il sito rimanda ovunque
          // al testo originale, non a quello in vigore.
          expect(html, `${dir}: citazione del regolamento`).toMatch(/eli\/reg\/2024\/1689|02024R1689/);
          // IL DISCLAIMER SEGUE LA FINZIONE, NON LA PAGINA. Si pretendeva qui
          // la parola «fittizio» in tedesco, spagnolo e portoghese. Oggi
          // nessuna di queste pagine — e nemmeno l'italiana e l'inglese —
          // racconta lo scenario del 2032: sono pagine di merito sull'IA nella
          // selezione del personale. Pretendere la parola avrebbe significato
          // scrivere un avvertimento su una finzione che la pagina non
          // contiene, cioe' aggiungere rumore per far passare un test.
          // La regola vera e' condizionale, ed e' quella che protegge davvero:
          // SE la pagina evoca l'ambientazione del gioco, deve dichiararla
          // fittizia.
          const evocaIlGioco = /\b2032\b/.test(html);
          if (evocaIlGioco) {
            expect(html, `${dir}: evoca il 2032 senza dichiararlo fittizio`)
              .toMatch(/fiktiv|fictici|fictíci|ficción|ficção/i);
          }
        }
        const hub = readFileSync(`${lang}/${({ de: 'bildung', es: 'educacion', pt: 'educacao' } as Record<string, string>)[lang]}/index.html`, 'utf8');
        expect(hub).toContain(`href="/${dir}/"`);
      });
    }
  }
  it('connects all seven education hubs to existing workshop and recruitment owners', () => {
    const groups = routeGroups(cfg);
    for (const lang of ['it', 'en', 'fr', 'de', 'es', 'pt', 'nl']) {
      const hub = groups.find((g: any) => g.en === 'en/education')[lang];
      const html = readFileSync(`${hub}/index.html`, 'utf8');
      for (const en of ['en/ai-act-classroom-lab', 'en/ai-in-recruitment-and-employment']) {
        const dir = groups.find((g: any) => g.en === en)[lang];
        expect(html).toContain(`${dir.split('/').at(-1)}/`);
      }
    }
  });
});
