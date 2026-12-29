/**
 * Genera COPERTURA.csv dalle prove effettivamente eseguite.
 *
 * REGOLA: nessuna riga inventata. Gli esiti vengono LETTI dai log degli
 * script, non scritti a mano. Una combinazione di cui non esiste una riga di
 * log risulta «non eseguito», che è un'informazione quanto un PASS.
 *
 * Le righe sono tre famiglie, come chiede il brief:
 *   - fascicolo–lingua   14 × 7 = 98   (log di smoke:release-cases: «RC <lingua> <caso>: … PASS»)
 *   - modalità–lingua     4 × 7 = 28   (log di smoke:final-modes: «Final QA <lingua>/<modalità>: PASS»)
 *   - pagina pubblica    37 × 7 = 259  (audit:seo, audit:localization, smoke:final-routes)
 *
 * Uso:  node revisione-candidatura/prove/copertura.mjs [cartella-log]
 *       (predefinita: revisione-candidatura/prove/log)
 */
import { readFileSync, readdirSync, existsSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { PLAYABLE_LANGUAGES, publicRoutes } from '../../src/site/route-inventory.mjs';

const RADICE = resolve(import.meta.dirname, '../..');
const CARTELLA = process.argv[2] ?? join(RADICE, 'revisione-candidatura/prove/log');
const MODI = ['turno', 'libera', 'sorpresa', 'ripasso'];

/** Tutti i log disponibili, con la loro data. */
const log = existsSync(CARTELLA)
  ? readdirSync(CARTELLA).filter((f) => f.endsWith('.log')).map((f) => ({
      nome: f, testo: readFileSync(join(CARTELLA, f), 'utf8'), quando: statSync(join(CARTELLA, f)).mtime.toISOString().slice(0, 16).replace('T', ' ')
    }))
  : [];

/** Prima riga di log che corrisponde, con il file da cui viene. */
function prova(re) {
  for (const l of log) {
    const righe = l.testo.split('\n').filter((r) => re.test(r));
    if (righe.length) return { esito: /FAIL|Error|ERR_ASSERTION/.test(righe[0]) ? 'FAIL' : 'PASS', dove: `${l.nome}: ${righe[0].trim().slice(0, 90)}`, quando: l.quando };
  }
  return { esito: 'non eseguito', dove: '—', quando: '—' };
}

const casi = JSON.parse(readFileSync(join(RADICE, 'revisione-candidatura/prove/fascicoli.json'), 'utf8'));
const rotte = publicRoutes(JSON.parse(readFileSync(join(RADICE, 'scripts/seo/routes.config.json'), 'utf8')));

const righe = [['id', 'lingua', 'scenario', 'ambiente', 'esito', 'prova', 'ultimo_controllo']];

for (const lingua of PLAYABLE_LANGUAGES) {
  for (const { fileCode, id } of casi) {
    const p = prova(new RegExp(`^RC ${lingua} ${id}:`));
    righe.push([fileCode, lingua, `fascicolo ${id}`, 'Chromium headless · server di sviluppo', p.esito, p.dove, p.quando]);
  }
}
for (const lingua of PLAYABLE_LANGUAGES) {
  for (const modo of MODI) {
    const p = prova(new RegExp(`^Final QA ${lingua}/${modo}:`));
    righe.push([modo, lingua, 'percorso completo fino al rapporto', 'Chromium headless · server di sviluppo', p.esito, p.dove, p.quando]);
  }
}
const seo = prova(/SEO route audit: \d+ routes|PASS — no critical indexability defects/);
const loc = prova(/"errors": \[\]/);
const rot = prova(/exact built route|final-routes/);
for (const { dir, lang } of rotte) {
  const url = `/${dir ? `${dir}/` : ''}`;
  const esiti = [seo.esito, loc.esito].filter((e) => e !== 'non eseguito');
  righe.push([url, lang, 'pagina pubblica', 'build locale (dist) + audit statici', esiti.includes('FAIL') ? 'FAIL' : (esiti.length ? 'PASS' : 'non eseguito'),
    `${seo.dove} | ${loc.dove}${rot.esito !== 'non eseguito' ? ` | ${rot.dove}` : ''}`.slice(0, 180), seo.quando]);
}

const csv = righe.map((r) => r.map((c) => (/[",;\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(',')).join('\n');
writeFileSync(join(RADICE, 'revisione-candidatura/COPERTURA.csv'), `${csv}\n`);

const conta = (f) => righe.slice(1).filter(f).length;
console.log(`Righe: ${righe.length - 1} (fascicolo–lingua ${conta((r) => r[2].startsWith('fascicolo'))}, modalità–lingua ${conta((r) => r[2].startsWith('percorso'))}, pagine ${conta((r) => r[2] === 'pagina pubblica')})`);
for (const esito of ['PASS', 'FAIL', 'non eseguito']) console.log(`  ${esito}: ${conta((r) => r[4] === esito)}`);
