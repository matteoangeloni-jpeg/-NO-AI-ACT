import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parse } from 'parse5';
import { LANGUAGE_CODES } from '../src/game/i18n';
import { INVENTORY_DIRS, SITE_LANGUAGE_CODES } from './lib-inventory';
// @ts-expect-error Shared editorial source.
import { TOPICS, topicDir } from '../src/site/eu-topics.mjs';
// @ts-expect-error Shared inventory helper.
import { publicRoutes, languageCode } from '../src/site/route-inventory.mjs';

const root = resolve(__dirname, '..');
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');
const config = JSON.parse(read('scripts/seo/routes.config.json'));
/**
 * GLI HOST AMMESSI SI DERIVANO, E IL DIVIETO È SU QUELLI NUOVI.
 *
 * Questa riga vietava QUALUNQUE script esterno su queste pagine. Era vera
 * quando le pagine europee erano sedici e nascevano senza analitica; oggi sono
 * trentasette per lingua e portano il beacon di Cloudflare come le pagine
 * italiane, inglesi e francesi — cioè l'unico host che il progetto dichiara
 * pubblicamente e che `release.config.json` fissa in `runtimeHostAllowlist`.
 * Il divieto alla lettera bocciava quindi la coerenza fra le lingue: 148 test
 * rossi per una cosa giusta, e nessuno rosso il giorno che entrasse un host
 * davvero nuovo in una lingua sola.
 *
 * Ciò che va vietato non è «uno script esterno», è «un host che non abbiamo
 * dichiarato». L'elenco viene da release.config.json, come per le guardie
 * privacy del gioco: aggiungere un host senza dichiararlo lì fa fallire questo
 * controllo invece di passare inosservato.
 */
const HOST_AMMESSI: string[] = JSON.parse(read('release.config.json')).runtimeHostAllowlist ?? [];
const attr = (n: any, name: string) => n.attrs?.find((a: any) => a.name === name)?.value;
function nodes(n: any): any[] { return [n, ...(n.childNodes ?? []).flatMap(nodes)]; }

describe('European website localization aligned with gameplay', () => {
  it('has the same complete topic coverage per language and no phantom translations', () => {
    expect(SITE_LANGUAGE_CODES).toEqual(['it', 'en', 'fr', 'de', 'es', 'pt', 'nl']);
    expect(LANGUAGE_CODES).toEqual(SITE_LANGUAGE_CODES);
    expect(INVENTORY_DIRS).toHaveLength(config.pairs.length * SITE_LANGUAGE_CODES.length);
    for (const lang of ['de', 'es', 'pt', 'nl']) {
      const dirs = INVENTORY_DIRS.filter(d => d === lang || d.startsWith(`${lang}/`));
      expect(new Set(dirs)).toEqual(new Set(config.pairs.map((group: any) => group[lang])));
      expect(dirs).toHaveLength(config.pairs.length);
    }
  });

  for (const route of publicRoutes(config).filter((r: any) => ['de', 'es', 'pt', 'nl'].includes(r.lang))) {
    it(`${route.dir}: localized document, readable content and honest game links`, () => {
      const html = read(`${route.dir}/index.html`);
      const all = nodes(parse(html));
      expect(attr(all.find(n => n.tagName === 'html'), 'lang')).toBe(languageCode(route.lang));
      expect(all.filter(n => n.tagName === 'h1')).toHaveLength(1);
      expect(all.filter(n => n.tagName === 'h2').length).toBeGreaterThanOrEqual(2);
      const main = html.split('<main')[1].split('</main>')[0];
      expect(main.replace(/<[^>]+>/g, ' ').split(/\s+/).length).toBeGreaterThan(180);
      const play = all.filter(n => n.tagName === 'a' && attr(n, 'href')?.startsWith('/play/'));
      expect(new Set(play.map(n => attr(n, 'href')))).toEqual(new Set(LANGUAGE_CODES.map(lang => `/play/?lang=${lang}`)));
      const host = [...html.matchAll(/<script[^>]+src="(https?:\/\/[^"]+)"/g)].map(m => new URL(m[1]).host);
      expect(host.filter(h => !HOST_AMMESSI.includes(h)), `${route.dir}: host non dichiarati in runtimeHostAllowlist`).toEqual([]);
      // Senza questa riga il controllo sopra sarebbe verde anche su una pagina
      // senza alcuno script: passerebbe per assenza, non per correttezza, e
      // non direbbe niente il giorno che l'elenco degli host cambia.
      expect(host.length, `${route.dir}: nessuno script esterno, il controllo non misura niente`).toBeGreaterThan(0);
      expect(html).not.toContain('<form');
      expect(html).not.toContain('TBD');
      expect(html).not.toMatch(/\{(?:FR|EN|DE|ES|PT)\}/);
      expect(html).toContain('https://eur-lex.europa.eu/eli/reg/2024/1689/oj/');
      for (const link of all.filter(n => n.tagName === 'a' && attr(n, 'href')?.startsWith('/en/'))) {
        expect(attr(link, 'hreflang')).toBe('en');
      }
    });
  }

  it('language selectors expose only real counterparts, including self', () => {
    for (const route of publicRoutes(config)) {
      const all = nodes(parse(read(route.dir ? `${route.dir}/index.html` : 'index.html')));
      const selector = all.find(n => n.tagName === 'nav' && attr(n, 'class') === 'locale-links');
      expect(selector, route.dir).toBeTruthy();
      const links = nodes(selector).filter(n => n.tagName === 'a');
      expect(links).toHaveLength(Object.keys(route.group).length);
      for (const [lang, dir] of Object.entries(route.group)) {
        const link = links.find(n => attr(n, 'hreflang') === languageCode(lang));
        const flag = nodes(link).find(n => n.tagName === 'img');
        expect(attr(flag, 'src')).toBe(`/assets/flags/${lang === 'en' ? 'gb' : lang}.${lang === 'nl' ? 'svg' : 'png'}`);
        expect(attr(flag, 'alt')).toBe('');
        expect(attr(link, 'href')).toBe(dir ? `/${dir}/` : '/');
        expect(attr(link, 'aria-current')).toBe(lang === route.lang ? 'page' : undefined);
      }
    }
  });
});
