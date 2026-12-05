/**
 * VERIFICA A SCHERMO del linguaggio visivo (stati, identità normative,
 * carte, sigillo) — su due lingue, due impostazioni di movimento e tre
 * risoluzioni, compresa una ad alta densità.
 *
 * Perché esiste. Il resto del sistema è coperto da controlli che leggono il
 * sorgente: nomi, colori, misure dichiarate. Nessuno di quelli vede le tre
 * cose che si rompono davvero a schermo:
 *
 *   1. un GLIFO che il font non ha, e che esce come rettangolo vuoto —
 *      cioè uno dei tre segnali dello stato che sparisce in silenzio;
 *   2. un TESTO che esce dalla carta o che finisce addosso a un altro,
 *      perché due altezze fisse sono state decise in due punti diversi;
 *   3. un canvas renderizzato a meno pixel di quelli dello schermo.
 *
 * Tutte e tre sono capitate: la nota di contesto sotto «STATO DELLA CITTÀ»,
 * l'analisi del rapporto addosso alla calibrazione, e il canvas a 1280×720
 * scalato a schermo intero.
 *
 * Uso:
 *   BASE=http://localhost:4200 CHROMIUM_PATH=... node scripts/smoke/visual-language-smoke.mjs
 *
 * Le immagini finiscono in scripts/smoke/out/visual/ e non sono committate:
 * servono a chi guarda, non alla guardia.
 */
import { chromium } from 'playwright';
import { mkdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve as pathResolve } from 'node:path';
import { worldToPageFn } from './lib-canvas-coords.mjs';
import { smokeBrowserLaunchOptions } from './lib-browser.mjs';
import { prepareEvidenceVisualState } from './lib-evidence.mjs';
import { completeDecisionWithKeyboard } from './lib-decision.mjs';

const BASE = process.env.BASE || 'http://localhost:4200';

/**
 * Il caso che ogni giro gioca. Uno solo, e sempre lo stesso: le schermate
 * vanno confrontate fra lingue e risoluzioni, e un caso diverso cambierebbe
 * i testi rendendo il confronto privo di senso.
 */
const CASO_ATTESO = 'case_credito';
const root = pathResolve(dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = pathResolve(root, 'scripts/smoke/out/visual');
mkdirSync(OUT, { recursive: true });
const fail = [];

/**
 * I glifi si LEGGONO dal sorgente del linguaggio, non si ricopiano qui:
 * un simbolo nuovo entra nella verifica il giorno che nasce.
 */
const readGlyphs = (file, re) => {
  const src = readFileSync(pathResolve(root, file), 'utf8');
  return [...src.matchAll(re)].map((m) => ({ nome: m[1], glifo: m[2] }));
};
/**
 * Il ritardo per carattere si legge dal sorgente: se un giorno cambia, il
 * limite qui sotto lo segue invece di invecchiare in silenzio.
 */
const CHAR_DELAY_NORMAL = (() => {
  const src = readFileSync(pathResolve(root, 'src/game/ui/typewriterTiming.ts'), 'utf8')
    + readFileSync(pathResolve(root, 'src/game/ui/TypewriterText.ts'), 'utf8');
  const m = /normal:\s*(\d+)/.exec(src);
  if (!m) { fail.push('ritardo per carattere non leggibile dal sorgente'); return 14; }
  return Number(m[1]);
})();

const GLYPHS = [
  ...readGlyphs('src/game/assets/procedural/visualStates.ts', /^\s{2}(\w+):\s*\{\s*glyph:\s*'(.)'/gm),
  ...readGlyphs('src/game/assets/procedural/normIdentity.ts', /^\s{2}(\w+):\s*\{\s*glyph:\s*'(.)'/gm)
];
if (GLYPHS.length < 12) fail.push(`lettura dei glifi dal sorgente fallita: ${GLYPHS.length} trovati`);

/**
 * Le etichette dei pulsanti si LEGGONO dai dizionari, come i glifi.
 *
 * Qui c'era una scala di ternari — `lang === 'it' ? 'NUOVA PARTITA' : lang ===
 * 'fr' ? 'NOUVELLE PARTIE' : 'NEW GAME'` — ripetuta otto volte. Copriva tre
 * lingue su sette e invecchiava a ogni riformulazione: due di quelle etichette
 * erano gia' state riscritte altrove e qui erano rimaste quelle vecchie. I
 * dizionari sono in TypeScript, quindi si leggono in un processo con tsx.
 */
const PERCORSI = {
  newGame: 'ui.menu.newGame', start: 'ui.newGamePanel.start', mappa: 'briefing.cta',
  esamina: 'ui.case.examineButton', classifica: 'ui.evidence.proceedButton',
  lezione: 'ui.report.lessonLabel', prosegui: 'ui.report.continueButton',
  // Il pulsante che apre la scheda della norma cambia con l'esito della
  // decisione, quindi si cercano entrambe le etichette.
  normaOk: 'ui.consequence.nextCorrect', normaKo: 'ui.consequence.nextWrong'
};
const ETICHETTE = (() => {
  const codice = `import { LOCALES } from './src/game/i18n/index.ts';
const P = ${JSON.stringify(PERCORSI)};
const leggi = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
console.log(JSON.stringify(Object.fromEntries(Object.entries(LOCALES).map(([l, L]) =>
  [l, Object.fromEntries(Object.entries(P).map(([n, p]) => [n, leggi(L, p)]))]))));`;
  try {
    return JSON.parse(execFileSync(process.execPath,
      ['--import', 'tsx', '--input-type=module', '-e', codice], { cwd: root, encoding: 'utf8' }));
  } catch (e) {
    fail.push(`etichette non leggibili dai dizionari: ${String(e.message).split('\n')[0].slice(0, 140)}`);
    return {};
  }
})();
if (Object.keys(ETICHETTE).length < 2) fail.push('dizionari delle etichette non letti');
/** L'etichetta esatta, resa inerte come espressione regolare. */
const etichetta = (lang, nome) => {
  const valore = ETICHETTE[lang]?.[nome];
  if (!valore) { fail.push(`[${lang}] etichetta assente nel dizionario: ${nome}`); return nome; }
  return valore.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

const save = (v) => JSON.stringify({
  version: 1, indicators: { efficienza: 74, controllo: 50, diritti: 62, fiducia: 57 },
  completedCases: {}, unlockedNorms: [], audioMuted: true, musicVolume: 0,
  reducedMotion: v.reducedMotion, crtOverlay: false, language: v.lang, endingId: null,
  briefingSeen: true, caseReports: {}, teacherMode: false, startedAt: 1,
  difficulty: 'standard', mission: 'full'
});

const browser = await chromium.launch(smokeBrowserLaunchOptions());

/** Un giro completo: mappa → caso → reperti → decisione → rapporto → conseguenza. */
async function giro({ lang, reducedMotion, width, height, dpr, tag, soloRilievi }) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dpr });
  await ctx.route(/cloudflareinsights\.com/, (r) => r.abort());
  const page = await ctx.newPage();
  const screenshot = (suffix) => page.screenshot({ path: `${OUT}/${tag}-${suffix}.png`, timeout: 90000 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // la richiesta al beacon la interrompiamo noi, per non dipendere dalla
  // rete: il suo ERR_FAILED non è un errore del gioco
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const t = m.text();
    if (/ERR_FAILED|cloudflareinsights/.test(t)) return;
    errors.push(t);
  });
  await page.addInitScript((s) => localStorage.setItem('no-ai-act-save-v1', s), save({ lang, reducedMotion }));
  await page.goto(`${BASE}/play/?lang=${lang}`, { waitUntil: 'load' });

  // The notice has its own smoke. Close it through the real UI so its timed
  // collapse cannot move the canvas between pointer measurement and click.
  const noticeClose = page.locator('#usage-close');
  if (await noticeClose.isVisible()) {
    // L'avviso si richiude anche da solo dopo qualche secondo: fra il
    // controllo di visibilità e il clic può vincere lui, e allora il clic non
    // ha più un bersaglio. Conta che l'avviso sia chiuso, non chi lo chiude.
    await noticeClose.click({ timeout: 5000 }).catch(() => {});
  }
  await page.waitForFunction(() => document.getElementById('game-usage')?.hidden,
    undefined, { timeout: 15000 }).catch(() => fail.push(`[${tag}] l'avviso di utilizzo non si è chiuso`));
  // Closing restores focus to the shield, whose shortcuts stay isolated.
  await page.evaluate(() => document.activeElement?.blur());

  const toPage = (lx, ly) => page.evaluate(worldToPageFn, { x: lx, y: ly });
  const click = async (lx, ly, w = 260) => {
    const { x, y } = await toPage(lx, ly);
    await page.mouse.move(x, y); await page.waitForTimeout(30);
    await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(w);
  };
  const clickButton = async (reSrc, w = 300) => {
    const pos = await page.evaluate((src) => {
      const re = new RegExp(src, 'i');
      const scenes = window.game.scene.getScenes(true);
      const s = scenes[scenes.length - 1];
      let found = null;
      const visit = (o) => {
        if (found || !o || o.visible === false) return;
        if (o.type === 'Container' && o.input && o.input.enabled) {
          const t = (o.list || []).find((ch) => typeof ch.text === 'string');
          if (t && re.test(t.text)) { const b = o.getBounds(); found = { x: b.centerX, y: b.centerY }; return; }
        }
        for (const ch of (o.list || [])) visit(ch);
      };
      for (const o of s.children.list) visit(o);
      return found;
    }, reSrc);
    if (!pos) { fail.push(`[${tag}] pulsante non trovato: ${reSrc}`); return false; }
    await click(Math.round(pos.x), Math.round(pos.y), w);
    return true;
  };
  const waitScene = async (key, timeout = 25000) => {
    const ok = await page.waitForFunction((k) => {
      const g = window.game; if (!g) return false;
      const a = g.scene.getScenes(true);
      return a.length > 0 && a[a.length - 1].scene.key === k;
    }, key, { timeout }).then(() => true).catch(() => false);
    if (!ok) {
      const now = await page.evaluate(() => window.game?.scene.getScenes(true).map((s) => s.scene.key).join(',') ?? 'no game');
      fail.push(`[${tag}] la scena "${key}" non è mai diventata attiva (ferma su: ${now})`);
    }
    return ok;
  };

  /** Riquadri di tutti i testi della scena viva, in coordinate logiche. */
  const textBoxes = () => page.evaluate(() => {
    const scenes = window.game.scene.getScenes(true);
    const s = scenes[scenes.length - 1];
    const out = [];
    const visit = (o, depth) => {
      if (!o || o.visible === false) return;
      if (typeof o.text === 'string' && o.text.trim() !== '' && typeof o.getBounds === 'function') {
        const b = o.getBounds();
        const corpo = Number(String(o.style?.fontSize ?? '0').replace(/[^0-9.]/g, '')) || 0;
        out.push({ text: o.text.slice(0, 60), x: b.x, y: b.y, w: b.width, h: b.height, depth, corpo });
      }
      for (const ch of (o.list || [])) visit(ch, depth + 1);
    };
    for (const o of s.children.list) visit(o, 0);
    return out;
  });

  if (!(await waitScene('Title', 40000))) { await ctx.close(); return; }

  // --- 1. i glifi esistono davvero nel font del gioco
  /**
   * SI CONFRONTANO I PIXEL, NON LE LARGHEZZE.
   *
   * Il primo tentativo misurava `measureText(glifo).width` contro quella di
   * U+FFFF, che non è assegnato. In un font a larghezza fissa — e il gioco
   * usa solo monospace — OGNI carattere ha la stessa larghezza
   * d'avanzamento, compreso il rettangolo vuoto: il controllo dichiarava
   * introvabili tutti e quindici i glifi mentre gli screenshot li mostravano
   * disegnati. Una guardia che non può distinguere niente è peggio di
   * nessuna guardia, perché la si spegne.
   *
   * Qui si disegna il glifo su un canvas e si confronta l'IMMAGINE con
   * quella di U+FFFF e con il vuoto. Due glifi diversi che producono gli
   * stessi pixel sono lo stesso disegno, e un glifo che non produce pixel
   * non c'è.
   */
  const glifi = await page.evaluate((lista) => {
    const cv = document.createElement('canvas');
    cv.width = 48; cv.height = 48;
    const c = cv.getContext('2d', { willReadFrequently: true });
    const famiglia = getComputedStyle(document.body).fontFamily || 'monospace';
    const impronta = (ch) => {
      c.clearRect(0, 0, 48, 48);
      c.fillStyle = '#fff';
      c.font = `32px ${famiglia}`;
      c.textBaseline = 'middle';
      c.textAlign = 'center';
      c.fillText(ch, 24, 24);
      const d = c.getImageData(0, 0, 48, 48).data;
      let h = 2166136261, acceso = 0;
      for (let i = 3; i < d.length; i += 4) {
        if (d[i] > 12) acceso += 1;
        h ^= d[i]; h = Math.imul(h, 16777619);
      }
      return { h: h >>> 0, acceso };
    };
    const notdef = impronta('\uFFFF');
    return lista.map((g) => {
      const imp = impronta(g.glifo);
      return { nome: g.nome, vuoto: imp.acceso < 8, comeNotdef: imp.h === notdef.h && notdef.acceso > 0, impronta: imp.h };
    });
  }, GLYPHS);

  const mancanti = glifi.filter((g) => g.vuoto || g.comeNotdef).map((g) => g.nome);
  if (mancanti.length > 0) fail.push(`[${tag}] glifi che il font non disegna: ${mancanti.join(', ')}`);

  // due glifi con la stessa immagine sono lo stesso segnale, anche se i
  // codepoint sono diversi: è il caso in cui il font sostituisce entrambi
  const perImmagine = new Map();
  for (const g of glifi) {
    if (g.vuoto) continue;
    const gemello = perImmagine.get(g.impronta);
    if (gemello) fail.push(`[${tag}] "${g.nome}" e "${gemello}" escono con lo stesso disegno`);
    else perImmagine.set(g.impronta, g.nome);
  }

  // --- 2. il canvas ha i pixel dello schermo
  const scala = await page.evaluate(() => {
    const cv = document.querySelector('canvas');
    const r = cv.getBoundingClientRect();
    return { back: cv.width, cssW: Math.round(r.width), dpr: window.devicePixelRatio };
  });
  const attesi = scala.cssW * scala.dpr;
  if (scala.back < attesi * 0.98) {
    fail.push(`[${tag}] canvas a ${scala.back}px per ${attesi}px di schermo: l'immagine viene ingrandita`);
  }

  /**
   * A DENSITÀ DOPPIA CI SI FERMA QUI, E NON È UNA RINUNCIA MASCHERATA.
   *
   * Il giro a 3840×2160 con disegno software impiega minuti per una sola
   * schermata, e attraversare tutto il gioco lì dentro è costato più
   * fallimenti d'ambiente che difetti trovati. Ma i due controlli per cui
   * quel giro esiste — i glifi disegnabili e il canvas che ha i pixel
   * dello schermo — sono già stati fatti sopra, e non servono il gioco:
   * bastava la prima schermata.
   *
   * Quello che si perde sono i controlli di SOVRAPPOSIZIONE, che però non
   * dipendono dalla densità: vivono in coordinate logiche, identiche a
   * 1× e a 2×, e restano coperti dagli altri quattro giri — due lingue,
   * movimento pieno e ridotto, due risoluzioni.
   *
   * È una scelta di portata, dichiarata: ogni controllo nell'ambiente più
   * economico in cui è significativo. Una guardia che fallisce a
   * intermittenza è peggio di nessuna guardia, perché insegna a ignorarla.
   */
  if (soloRilievi) { await ctx.close(); return; }

  await clickButton(etichetta(lang, 'newGame'));
  await clickButton(etichetta(lang, 'start'));
  await waitScene('Briefing');
  await click(640, 300, 300);
  await clickButton(etichetta(lang, 'mappa'));
  if (!(await waitScene('CityMap'))) { await ctx.close(); return; }
  await screenshot('01-map');

  /**
   * IL CASO SI APRE DIRETTAMENTE, non navigando la mappa.
   *
   * La selezione da tastiera sulla mappa non è affidabile a densità
   * doppia: misurato, sei pressioni di FRECCIA DESTRA producono dodici
   * spostamenti (keyIndex 0, 1, 5, 6, 10, 11) contro i sei di densità
   * normale, e il giro finiva su un caso diverso da quello previsto — da
   * cui la CI rossa con «ferma su: Incident», che era il caso sbagliato ad
   * avere un evento imprevisto. Non è la ripetizione automatica del tasto
   * (provato a filtrarla: il salto resta) e la causa non è accertata.
   *
   * Quel difetto è reale e va indagato, ma è di un'altra natura rispetto a
   * ciò che questo controllo misura: le SCHERMATE, confrontate fra lingue e
   * risoluzioni. Farle dipendere da un meccanismo che salta significa
   * misurare schermate a caso. La navigazione della mappa resta coperta da
   * `keyboard-smoke` e `gameplay-smoke`, che la esercitano a densità 1.
   */
  await page.evaluate((caseId) => {
    const g = window.game;
    for (const s of g.scene.scenes) if (s.scene.isActive() && s.scene.key !== 'Boot') s.scene.stop();
    g.scene.start('Case', { caseId });
  }, CASO_ATTESO);
  if (!(await waitScene('Case'))) { await ctx.close(); return; }
  const inizioScrittura = Date.now();

  /**
   * NIENTE CLIC ALLA CIECA per saltare la macchina da scrivere.
   *
   * C'era un `click(640, 400)` che serviva solo a quello, ed è stato
   * l'origine di due giri rossi: con «riduci movimento» il testo è già
   * scritto quando la scena appare, il pulsante DOM «ESAMINA I REPERTI» è
   * già piazzato, e quel clic in mezzo allo schermo mandava avanti la
   * schermata prima che il controllo la guardasse — poi l'attesa scadeva
   * su una scena che nel frattempo era diventata un'altra.
   *
   * L'attesa qui sotto copre da sola i due casi: a movimento ridotto il
   * pulsante c'è subito, a movimento pieno compare a testo finito. Non
   * serve nessun gesto in mezzo.
   */

  /**
   * La macchina da scrivere va ASPETTATA, non cronometrata. A densità
   * doppia il testo del caso impiega molto più tempo, e il pulsante
   * «ESAMINA I REPERTI» compare solo quando ha finito: un clic e via
   * funzionava a 1×, a 2× trovava lo schermo ancora vuoto.
   */
  const prontoAiReperti = await page.waitForFunction((atteso) => {
    /**
     * SI GUARDA LA SCENA ATTIVA, non quella con quel nome.
     *
     * `getScene('Case')` restituisce l'istanza anche quando non è lei a
     * girare: a metà di un cambio di scena i suoi figli sono quelli di
     * prima, o nessuno, e l'attesa scadeva dopo trenta secondi su una
     * schermata che a occhio era pronta.
     */
    const attive = window.game?.scene.getScenes(true) ?? [];
    const s = attive.length ? attive[attive.length - 1] : null;
    if (!s || s.scene.key !== 'Case') return false;
    return s.children.list.some((o) => o.type === 'Container' && o.visible !== false && o.input?.enabled
      && (o.list || []).some((c) => typeof c.text === 'string'
        && c.text.toUpperCase().includes(atteso.toUpperCase())));
    // L'etichetta attesa arriva dal dizionario della lingua: qui c'era
    // /REPERTI|EXHIBITS|PIÈCES/, e nelle altre quattro lingue l'attesa
    // scadeva sempre su una schermata che era pronta.
  }, ETICHETTE[lang]?.esamina ?? 'EXHIBITS', { timeout: 30000 }).then(() => true).catch(() => false);
  if (!prontoAiReperti) { fail.push(`[${tag}] il caso non ha mai mostrato l'invito ai reperti`); await ctx.close(); return; }

  /**
   * QUANTO CI HA MESSO A SCRIVERE.
   *
   * Questo è il controllo che mancava, e che sarebbe servito due volte.
   *
   * La prima: la scrittura era legata ai fotogrammi (un carattere per
   * fotogramma invece di uno ogni 14 ms), e lo stesso testo passava da 17 s
   * a 720 a 40 s a 1080 — finché non sfondava i trenta secondi d'attesa qui
   * sopra e la CI diventava rossa senza dire perché.
   *
   * La seconda: correggendola ho preso l'istante di partenza dentro
   * `create()`, dove l'orologio della scena vale ancora zero — e il testo
   * compariva TUTTO INSIEME, in 3 ms. I controlli in Node restavano verdi:
   * la funzione che calcola il ritmo era giusta, era il collegamento a
   * essere rotto. Un difetto che si vede solo a schermo va misurato a
   * schermo.
   *
   * Il limite non è un numero scelto a caso: si ricava dal ritardo per
   * carattere dichiarato nel sorgente e dalla lunghezza del testo mostrato.
   */
  if (!reducedMotion) {
    const scritturaMs = Date.now() - inizioScrittura;
    const attesoMs = await page.evaluate(() => {
      const s = window.game.scene.getScene('Case');
      let piuLungo = 0;
      const visit = (o) => { if (typeof o.text === 'string') piuLungo = Math.max(piuLungo, o.text.length); (o.list || []).forEach(visit); };
      s.children.list.forEach(visit);
      return piuLungo;
    }).then((caratteri) => caratteri * CHAR_DELAY_NORMAL);
    // sotto: il testo non è stato scritto, è apparso. sopra: è tornato
    // legato ai fotogrammi. Il tetto è largo perché la CI disegna via software.
    if (scritturaMs < attesoMs * 0.25) {
      fail.push(`[${tag}] il testo del caso è comparso in ${scritturaMs} ms invece dei ~${attesoMs} attesi: non sta scrivendo`);
    }
    if (scritturaMs > attesoMs * 3.4) {
      fail.push(`[${tag}] il testo del caso ha impiegato ${scritturaMs} ms invece dei ~${attesoMs} attesi: la scrittura dipende dai fotogrammi`);
    }
  }
  await screenshot('02-case');
  await clickButton(etichetta(lang, 'esamina'));
  if (!(await waitScene('Evidence'))) { await ctx.close(); return; }

  /**
   * IL GIRO STA GIOCANDO IL CASO CHE CREDE?
   *
   * Attraversare il bivio dell'evento imprevisto rende il controllo
   * robusto, ma da solo NASCONDE il motivo per cui il bivio era comparso:
   * se la selezione sulla mappa sbaglia caso, adesso il giro prosegue lo
   * stesso e passa — giocando un caso diverso da quello previsto, e
   * misurando schermate che non sono quelle che credo di misurare.
   *
   * Qui la deriva diventa un fallimento con un nome, invece di una
   * stranezza a valle. È la diagnosi che mi mancava quando la CI diceva
   * soltanto «ferma su: Incident».
   */
  const casoAperto = await page.evaluate(
    () => window.game?.scene?.getScene('Evidence')?.caseData?.id ?? 'ignoto'
  );
  if (casoAperto !== CASO_ATTESO) {
    fail.push(`[${tag}] la mappa ha aperto "${casoAperto}" invece di "${CASO_ATTESO}"`);
    await ctx.close();
    return;
  }
  await prepareEvidenceVisualState(page, [0, 1]);

  /**
   * ASPETTARE CHE LE SCHEDE SIANO FINITE DI COMPARIRE.
   *
   * Le schede entrano scaglionate (`reveal(..., delay: i * 100)`): l'ultima
   * di sei finisce di comparire dopo tre quarti di secondo. Lo scatto
   * arrivava prima, e nelle immagini di riferimento gli ultimi due reperti
   * risultavano trasparenti o del tutto assenti — cioè le prove visuali
   * NON coprivano le due schede in fondo, che sono proprio quelle dove un
   * difetto di impaginazione si manifesta per primo.
   *
   * L'attesa non è un tempo fisso: si aspetta che OGNI scheda sia arrivata
   * a opacità piena, così resta corretta se il ritardo o la durata cambiano.
   */
  await page.waitForFunction(() => {
    const cards = window.game?.scene?.getScene('Evidence')?.cards ?? [];
    return cards.length > 0 && cards.every((card) => card.alpha >= 0.999);
  }, null, { timeout: 15000 });
  await screenshot('03-evidence');

  /**
   * FRA I REPERTI E LA DECISIONE C'È UN BIVIO.
   *
   * Alcuni casi hanno un evento imprevisto: `proceed()` manda a `Incident`
   * invece che a `Decision`. Questo giro apre sempre `case_credito`, che non
   * ne ha — e proprio per questo il controllo aspettava `Decision` e basta.
   *
   * In CI, e in un solo giro su sei (quello a densità doppia, dove il
   * disegno software è più lento), si è fermato su `Incident`: il caso
   * aperto non era quello atteso. Non so ancora perché, e una guardia che
   * assume il ramo felice non me lo dirà mai: accetta il bivio, lo
   * attraversa, e se fallisce dice QUALE caso stava giocando.
   */
  await clickButton(etichetta(lang, 'classifica'));
  const arrivo = await page.waitForFunction(() => {
    const attive = window.game?.scene.getScenes(true) ?? [];
    const k = attive.length ? attive[attive.length - 1].scene.key : '';
    return k === 'Decision' || k === 'Incident' ? k : false;
  }, undefined, { timeout: 25000 }).then((h) => h.jsonValue()).catch(() => null);

  if (arrivo === 'Incident') {
    // l'evento si chiude scegliendo: tasti 1..n, come i passi della decisione
    await page.keyboard.press('1');
  }
  if (!(await waitScene('Decision'))) {
    const caso = await page.evaluate(() => {
      const attive = window.game?.scene.getScenes(true) ?? [];
      const s = attive[attive.length - 1];
      return s?.caseData?.id ?? s?.caseData?.fileCode ?? 'ignoto';
    });
    fail.push(`[${tag}] bloccato prima della decisione, caso in gioco: ${caso}`);
    await ctx.close();
    return;
  }
  await page.waitForTimeout(400);
  await screenshot('04-decision');

  // --- 3. nella decisione, la nota di contesto non entra nella colonna della città
  const boxes = await textBoxes();
  const collisioni = [];
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      // solo testi "di pari livello": un'etichetta dentro un pulsante sta
      // sopra il suo sfondo per costruzione, e non è una collisione
      if (a.depth !== b.depth) continue;
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > 6 && oy > 6) collisioni.push(`«${a.text}» × «${b.text}»`);
    }
  }
  if (collisioni.length > 0) fail.push(`[${tag}] testi sovrapposti nella decisione:\n    ${collisioni.join('\n    ')}`);

  await completeDecisionWithKeyboard(page);
  await page.waitForTimeout(300);
  await screenshot('05-summary');
  await page.keyboard.press('Enter');
  if (!(await waitScene('Report'))) { await ctx.close(); return; }
  await page.waitForTimeout(900);
  await screenshot('06-report');

  // --- 4. nel rapporto nessun testo esce dal bordo basso della carta
  const PAPER_BOTTOM = 640;
  const fuori = (await textBoxes()).filter((b) => b.y > 480 && b.y + b.h > PAPER_BOTTOM + 4 && b.y < PAPER_BOTTOM);
  if (fuori.length > 0) {
    fail.push(`[${tag}] testo oltre il bordo basso della carta (y=${PAPER_BOTTOM}):\n    ` +
      fuori.map((b) => `«${b.text}» finisce a y=${Math.round(b.y + b.h)}`).join('\n    '));
  }
  const rapporto = await textBoxes();
  const coll2 = [];
  for (let i = 0; i < rapporto.length; i++) {
    for (let j = i + 1; j < rapporto.length; j++) {
      const a = rapporto[i], b = rapporto[j];
      if (a.depth !== b.depth) continue;
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > 6 && oy > 6) coll2.push(`«${a.text}» × «${b.text}»`);
    }
  }
  if (coll2.length > 0) fail.push(`[${tag}] testi sovrapposti nel rapporto:\n    ${coll2.join('\n    ')}`);

  /**
   * LA LEZIONE DEL CASO NON PUÒ ESSERE IL BLOCCO PIÙ PICCOLO.
   *
   * È la frase che il giocatore dovrebbe portarsi via, e per un po' è stata il
   * testo più piccolo della schermata a parte i timbri: 12 px contro i 12,5 dei
   * valori dei campi e i 13 dell'errore dominante. Una gerarchia rovesciata, che
   * si vede solo mettendo in colonna i corpi — l'ha trovata il sondaggio di
   * densità, non l'occhio.
   *
   * Il controllo è sul RAPPORTO fra i corpi, non su un numero fisso: pretendere
   * «14 px» sarebbe verde anche se tutto il resto crescesse a 16, cioè proprio
   * mentre il difetto torna. Pretende invece che nessun altro blocco di prosa
   * del rapporto sia grande quanto lei o più. Il sigillo dell'esito resta fuori
   * perché è deliberatamente il più grande della pagina.
   *
   * ESCLUSI I BLOCCHI TUTTI MAIUSCOLI, E NON PER PRUDENZA. Titoli e timbri sono
   * in maiuscolo e devono poter essere più grandi: il titolo del caso è a 19 px
   * di proposito. Due titoli superano i 40 caratteri — «ALTO RISCHIO: ACCESSO
   * ALLE PRESTAZIONI ESSENZIALI» ne ha 49 — quindi senza questo filtro il
   * controllo sarebbe rosso su due casi su tredici, per un difetto che non c'è.
   * La lezione passa il filtro perché ha il corpo in minuscolo dopo l'etichetta.
   */
  const tuttoMaiuscolo = (s) => s === s.toUpperCase();
  const prosaRapporto = rapporto.filter((b) => {
    const testo = b.text.replace(/\s+/g, ' ').trim();
    return testo.length >= 40 && b.corpo > 0 && !tuttoMaiuscolo(testo);
  });
  const etichettaLezione = ETICHETTE[lang]?.lezione ?? '';
  const lezione = prosaRapporto.find((b) => b.text.includes(etichettaLezione));
  if (!lezione) {
    fail.push(`[${tag}] nel rapporto non si trova il blocco «${etichettaLezione}»: il controllo sulla gerarchia non sta misurando niente`);
  } else {
    const piuGrandi = prosaRapporto
      .filter((b) => b !== lezione && b.corpo >= lezione.corpo)
      .map((b) => `«${b.text.slice(0, 34)}» a ${b.corpo}px`);
    if (piuGrandi.length > 0) {
      fail.push(
        `[${tag}] la lezione del caso (${lezione.corpo}px) non è il blocco più evidente del rapporto:\n    ` +
        piuGrandi.join('\n    ')
      );
    }
  }

  await clickButton(etichetta(lang, 'prosegui'));
  if (await waitScene('Consequence')) {
    await page.waitForTimeout(1400);
    await screenshot('07-consequence');
    // la carta norma è l'unico posto in cui si vede l'identità normativa:
    // senza questo passo il distintivo delle categorie non lo guarda nessuno
    await click(640, 300, 200);
    await clickButton(`${etichetta(lang, 'normaOk')}|${etichetta(lang, 'normaKo')}`, 500);
    if (await waitScene('NormCard', 12000)) {
      await page.waitForTimeout(900);
      await screenshot('08-normcard');
      const cartaNorma = await textBoxes();
      const scontri = [];
      for (let i = 0; i < cartaNorma.length; i++) {
        for (let j = i + 1; j < cartaNorma.length; j++) {
          const a = cartaNorma[i], b = cartaNorma[j];
          if (a.depth !== b.depth) continue;
          const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
          const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
          if (ox > 6 && oy > 6) scontri.push(`«${a.text}» × «${b.text}»`);
        }
      }
      if (scontri.length > 0) fail.push(`[${tag}] testi sovrapposti sulla carta norma:\n    ${scontri.join('\n    ')}`);
    }
  }

  if (errors.length > 0) fail.push(`[${tag}] errori in console: ${errors.slice(0, 3).join(' | ')}`);
  await ctx.close();
}

const MATRICE = [
  { tag: 'it-720',     lang: 'it', reducedMotion: false, width: 1280, height: 720, dpr: 1 },
  { tag: 'it-1080',    lang: 'it', reducedMotion: false, width: 1920, height: 1080, dpr: 1 },
  { tag: 'it-hidpi',   lang: 'it', reducedMotion: false, width: 1920, height: 1080, dpr: 2, soloRilievi: true },
  { tag: 'it-ridotto', lang: 'it', reducedMotion: true,  width: 1920, height: 1080, dpr: 1 },
  { tag: 'en-1080',    lang: 'en', reducedMotion: false, width: 1920, height: 1080, dpr: 1 },
  { tag: 'en-ridotto', lang: 'en', reducedMotion: true,  width: 1280, height: 720, dpr: 1 },
  { tag: 'fr-1080', lang: 'fr', reducedMotion: false, width: 1920, height: 1080, dpr: 1 },
  { tag: 'fr-ridotto', lang: 'fr', reducedMotion: true, width: 1280, height: 720, dpr: 1 },
  // Le quattro lingue entrate dopo non erano mai state guardate da un
  // browser: la verifica visiva si fermava a italiano, inglese e francese.
  { tag: 'de-1080', lang: 'de', reducedMotion: false, width: 1920, height: 1080, dpr: 1 },
  { tag: 'es-1080', lang: 'es', reducedMotion: false, width: 1920, height: 1080, dpr: 1 },
  { tag: 'pt-1080', lang: 'pt', reducedMotion: false, width: 1920, height: 1080, dpr: 1 },
  { tag: 'nl-1080', lang: 'nl', reducedMotion: false, width: 1920, height: 1080, dpr: 1 }
];

/** `ONLY=it-720` gira un solo caso: serve quando si sta correggendo una scena. */
const solo = process.env.ONLY ? process.env.ONLY.split(',') : null;
for (const v of MATRICE.filter((m) => !solo || solo.includes(m.tag))) {
  process.stdout.write(`  ${v.tag} (${v.width}×${v.height} @${v.dpr}x, ${v.lang}, movimento ${v.reducedMotion ? 'ridotto' : 'pieno'})\n`);
  await giro(v);
}

await browser.close();

if (fail.length > 0) {
  console.error('\nvisual language smoke — FAIL');
  for (const f of fail) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log('\nvisual language smoke — PASS');
console.log(`  ${(solo ?? MATRICE).length} giri, immagini in ${OUT}`);
