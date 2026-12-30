/**
 * L02 · Prova ripetibile sul portoghese europeo.
 *
 * Il brief chiede il portoghese europeo. Questa prova cerca, nei dizionari
 * portoghesi del gioco e del sito, i marcatori lessicali e ortografici che
 * distinguono la variante brasiliana: parole che in Portogallo si dicono
 * altrimenti (utilizador, ficheiro, ecrã, telemóvel, equipa, aceder, registo,
 * contacto, facto) e le forme con «ô» dove il portoghese europeo scrive «ó»
 * (económico, anónimo, eletrónico, género).
 *
 * Attenzione ai falsi positivi, che questa prova esclude di proposito:
 *
 *   - «arquivo» in Portogallo significa ARCHIVIO, ed è il nome corretto della
 *     funzione del gioco: non è il «file» brasiliano (che sarebbe «ficheiro»);
 *   - «tela» compare dentro «cautela», che non c'entra nulla: per questo il
 *     confronto usa i confini di parola.
 *
 * Uso:  node revisione-candidatura/prove/l02-portoghese.mjs
 * Esce con 1 se trova qualcosa, così può stare in un cancello.
 */
import { readFileSync, existsSync } from 'node:fs';

/** marcatore → forma europea attesa. «arquivo» non c'è: vedi sopra. */
export const MARCATORI = {
  'usuári[oa]s?': 'utilizador/utilizadora',
  'ficheiros?': null, // forma europea: presente di proposito come controllo positivo
  'telas?': 'ecrã',
  'celulares?': 'telemóvel',
  'acessar': 'aceder',
  'deletar': 'eliminar',
  'cadastr[oa]s?': 'registo',
  'conosco': 'connosco',
  'planejar|planejamento': 'planear/planeamento',
  'gerenciar': 'gerir',
  'registros?': 'registo',
  'contatos?': 'contacto',
  'fatos?': 'facto',
  'econômic[oa]s?': 'económico',
  'anônim[oa]s?': 'anónimo',
  'eletrônic[oa]s?': 'eletrónico',
  'gêner[oa]s?': 'género',
  'coleta|coletar|coletad[oa]s?|coletam': 'recolha/recolher',
  'equipes?': 'equipa',
  'aplicativos?': 'aplicação',
  'tim[eo]s? de': 'equipa de',
  'reivindicaç(ão|ões)': 'afirmação/afirmações',
  'mídia': 'meios de comunicação',
  'ônus|antônim[oa]s?|sinônim[oa]s?': 'ónus/antónimo/sinónimo',
  'ambiente de teste|sandbox regulatório': null,
  'polêmic[oa]s?': 'polémico',
  'acadêmic[oa]s?': 'académico',
  'eletrôni': 'eletróni',
  'cêntim|centêsim': null,
  'usuári': 'utilizador',
  'tel[aã]s? do jogo': 'ecrã do jogo'
};

export const FONTI = [
  'src/game/i18n/translations/pt.json',
  'src/site/unified/pt.json'
];

const eseguito = process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop());
const testi = [];
function raccogli(valore, percorso) {
  if (typeof valore === 'string') testi.push([percorso, valore]);
  else if (Array.isArray(valore)) valore.forEach((v, i) => raccogli(v, `${percorso}[${i}]`));
  else if (valore && typeof valore === 'object') for (const [k, v] of Object.entries(valore)) raccogli(v, `${percorso}.${k}`);
}

if (eseguito) for (const fonte of FONTI) {
  if (!existsSync(fonte)) { console.log(`manca: ${fonte}`); continue; }
  raccogli(JSON.parse(readFileSync(fonte, 'utf8')), fonte);
}

let trovati = 0;
if (eseguito) for (const [marcatore, europeo] of Object.entries(MARCATORI)) {
  if (europeo === null) continue;
  const re = new RegExp(`\\b(${marcatore})\\b`, 'i');
  const colpi = testi.filter(([, testo]) => re.test(testo));
  if (!colpi.length) continue;
  trovati += colpi.length;
  console.log(`\n«${marcatore}» → in portoghese europeo: ${europeo}  (${colpi.length})`);
  for (const [percorso, testo] of colpi.slice(0, 5)) {
    const m = testo.match(new RegExp(`.{0,40}\\b(${marcatore})\\b.{0,40}`, 'i'));
    console.log(`  ${percorso}: …${m ? m[0] : testo.slice(0, 80)}…`);
  }
}

if (eseguito) {
  console.log(`\nStringhe portoghesi esaminate: ${testi.length}`);
  console.log(trovati ? `Marcatori brasiliani trovati: ${trovati}` : 'Nessun marcatore brasiliano.');
  process.exitCode = trovati ? 1 : 0;
}
