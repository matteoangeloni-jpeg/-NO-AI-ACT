import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { smokeBrowserLaunchOptions } from './lib-browser.mjs';
// R5/Q01: le lingue erano scritte a mano (it, en, fr) e le altre quattro non
// venivano mai percorse su mobile. Qui si leggono dall'unica fonte,
// PLAYABLE_LANGUAGES, e ogni etichetta si chiede al dizionario della lingua
// attiva invece di stare in un'espressione regolare a tre rami.
import { PLAYABLE_LANGUAGES } from '../../src/site/route-inventory.mjs';
import { readLabels } from './lib-labels.mjs';
const out = 'scripts/smoke/out/mobile-ux';
mkdirSync(out, { recursive: true });
let browser;
const errors = [], results = [];
const base = process.env.BASE || 'http://localhost:4212';
const reducedMotion = process.env.MOTION !== 'full';
const deviceScaleFactor = process.env.QUICK ? 3 : 1;
const matrix = [[320,800],[360,800],[390,844],[412,915],[768,1024],[800,360],[844,390],[915,412],[1024,768],[1280,720],[1920,1080],[3840,2160]];
/** Percorsi nel dizionario dei pulsanti toccati dal percorso mobile. */
const LABELS = readLabels({
  newGame: 'ui.menu.newGame', modeLabel: 'ui.newGamePanel.modeLabel', start: 'ui.newGamePanel.start',
  briefingFirstCase: 'briefing.ctaFirstCase', briefingMap: 'briefing.cta',
  guide: 'gameplay.guide', skipGuide: 'gameplay.skip',
  examine: 'ui.case.examineButton', compare: 'ui.inspectorDesk.compare',
  backToEvidence: 'ui.inspectorDesk.compareCloseEvidence', proceed: 'ui.evidence.proceedButton',
  terms: 'ui.inspectorDesk.terms', deskArchive: 'ui.inspectorDesk.archive', close: 'mobile.close',
  sign: 'ui.decision.sign', debrief: 'ui.decisionDebrief.button',
  details: 'gameplay.details', review: 'gameplay.review',
  caseBackToMap: 'ui.case.backToMap', reportContinue: 'ui.report.continueButton',
  normCorrect: 'ui.consequence.nextCorrect', normWrong: 'ui.consequence.nextWrong',
  normBackToMap: 'ui.normCard.backToMap', menuArchive: 'ui.menu.archive'
});
// Procedural boot at 4K is slower on software WebGL; gameplay keeps a strict limit.
const scene = (p, name) => p.waitForFunction(k => window.game?.scene.isActive(k), name, { timeout: name === 'Title' ? 60000 : 15000 });
async function closeProfile() {
  await browser?.close();
  browser = undefined;
  await new Promise(resolve => setTimeout(resolve,1000));
}
/**
 * Tocca un pulsante per nome accessibile. Una stringa è l'etichetta esatta del
 * dizionario; un'espressione regolare resta per i pulsanti numerati della
 * decisione, che non hanno testo tradotto. `prefix` serve al solo pulsante che
 * cicla le modalità, la cui etichetta contiene il valore corrente.
 */
async function tap(p, name, { prefix = false } = {}) {
  const b = (typeof name === 'string'
    ? p.getByRole('button', { name, exact: !prefix })
    : p.getByRole('button', { name: new RegExp(name.source, 'i') })).first();
  await b.waitFor({ state: 'visible' });
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  await p.waitForTimeout(120);
}
/** Il primo pulsante presente fra più etichette alternative della stessa fase. */
async function tapOneOf(p, names) {
  for (const name of names) {
    if (await p.getByRole('button', { name, exact: true }).count()) return tap(p, name);
  }
  throw new Error(`nessun pulsante presente fra: ${names.join(' | ')}`);
}
async function check(p, tag, screenshot = true) {
  const metrics = await p.evaluate(() => {
    const app = document.getElementById('app');
    const buttons = [...document.querySelectorAll('.action-btn:not([hidden])')].filter(b => b.getBoundingClientRect().height);
    return { overflow: app.scrollWidth > app.clientWidth + 1,
      small: buttons.filter(b => b.getBoundingClientRect().height < 44 || parseFloat(getComputedStyle(b).fontSize) < 16).map(b => b.textContent),
      text: parseFloat(getComputedStyle(document.getElementById('reading-layer')).fontSize) };
  });
  assert.equal(metrics.overflow, false, `${tag}: overflow`);
  assert.deepEqual(metrics.small, [], `${tag}: small targets`);
  assert(metrics.text >= 16, `${tag}: text too small`);
  if (screenshot) await p.screenshot({ path: `${out}/after-${tag}.png`, timeout: 60000 });
}
try {
  for (const lang of PLAYABLE_LANGUAGES) for (const [width,height] of matrix) {
    if (process.env.ONLY && process.env.ONLY !== `${lang}-${width}`) continue;
    if (process.env.QUICK && !(lang === 'it' && width === 390)) continue;
    const label = LABELS[lang];
    console.log(`profile: ${lang} ${width}x${height}`);
    // Release software-WebGL resources between independent devices, not mid-journey.
    browser = await chromium.launch(smokeBrowserLaunchOptions());
    const ctx = await browser.newContext({ viewport: {width,height}, deviceScaleFactor, isMobile: !!process.env.QUICK, hasTouch: true, reducedMotion: reducedMotion ? 'reduce' : 'no-preference' });
    await ctx.route(/cloudflareinsights/, r => r.abort());
    await ctx.addInitScript(({language,reducedMotion}) => localStorage.setItem('no-ai-act-save-v2', JSON.stringify({version:2,language,briefingSeen:true,reducedMotion,audioMuted:true})),{language:lang,reducedMotion});
    const p = await ctx.newPage();
    p.setDefaultTimeout(15000);
    p.on('pageerror', e => errors.push(String(e)));
    await p.goto(`${base}/play/?lang=${lang}`);
    await scene(p,'Title');
    const mobile = width <= 1024 || (height <= 520 && width <= 1200);
    if (!mobile) {
      assert.equal(await p.locator('body').evaluate(b => b.classList.contains('mobile-presentation')),false);
      await p.screenshot({path:`${out}/after-${lang}-${width}-desktop.png`,timeout:60000});
      results.push({lang,width,height,desktop:true}); await closeProfile(); continue;
    }
    const tag = `${lang}-${width}${deviceScaleFactor > 1 ? '-dpr3' : ''}`;
    await check(p,`${tag}-title`);
    await tap(p,label.newGame);
    await check(p,`${tag}-modes`);
    // Cycle through all four existing modes, including disabled empty review.
    for (let i=0;i<4;i++) {
      if(i===3) assert(await p.getByRole('button',{name:label.start,exact:true}).isDisabled());
      await tap(p,label.modeLabel.split('{value}')[0].trim(),{prefix:true});
    }
    await tap(p,label.start);
    await p.waitForFunction(() => window.game.scene.isActive('Case') || window.game.scene.isActive('Briefing'));
    if(await p.evaluate(() => window.game.scene.isActive('Briefing'))) await tapOneOf(p,[label.briefingFirstCase,label.briefingMap]);
    await scene(p,'Case');
    await check(p,`${tag}-case`);
    await tap(p,label.guide);
    await check(p,`${tag}-tutorial`);
    const modalButtons = p.locator('.action-btn:not([hidden])');
    await modalButtons.last().focus();
    await p.keyboard.press('Tab');
    assert(await modalButtons.first().evaluate(b => b === document.activeElement), 'modal focus must wrap');
    await tap(p,label.skipGuide);
    await tap(p,label.examine);
    await scene(p,'Evidence');
    const slots = p.locator('#reading-layer [data-action-slot]');
    const n = await slots.count();
    assert(n>=3);
    for(let i=0;i<n;i++) {
      await slots.nth(i).getByRole('button').tap();
      await p.waitForTimeout(100);
      if(i<2) { await slots.nth(i).getByRole('button').tap(); await p.waitForTimeout(100); }
    }
    await check(p,`${tag}-evidence`);
    if(width === 390) {
      const original = await p.evaluate(() => localStorage.getItem('no-ai-act-save-v2'));
      await p.setViewportSize({width:844,height:390});
      await check(p,`${tag}-rotated`);
      await p.setViewportSize({width,height});
      await p.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      await check(p,`${tag}-text-200`);
      await p.evaluate(() => { document.documentElement.style.fontSize = ''; });
      assert.equal(await p.evaluate(() => localStorage.getItem('no-ai-act-save-v2')),original);
      writeFileSync(`${out}/${tag}-semantics.txt`, await p.locator('#app').ariaSnapshot());
    }
    await tap(p,label.compare);
    await check(p,`${tag}-compare`);
    await tap(p,label.backToEvidence);
    await tap(p,label.proceed);
    await scene(p,'Decision');
    if(width === 390) {
      const text = await p.locator('#reading-layer').innerText();
      await tap(p,label.terms);
      await check(p,`${tag}-terms`);
      await tap(p,label.close);
      assert.equal(await p.locator('#reading-layer').innerText(),text);
      await tap(p,label.deskArchive);
      await tap(p,label.close);
      assert.equal(await p.locator('#reading-layer').innerText(),text);
    }
    for(let i=0;i<4;i++) {
      await tap(p,i === 0 ? /^5\./ : /^1\./);
    }
    await check(p,`${tag}-summary`);
    await tap(p,label.sign);
    await scene(p,'Report');
    const reportParams = await p.evaluate(() => window.game.scene.getScene('Report').params);
    await check(p,`${tag}-report`);
    await tap(p,label.debrief);
    await check(p,`${tag}-debrief`);
    await tap(p,label.details);
    await check(p,`${tag}-details`);
    const original = await p.evaluate(() => localStorage.getItem('no-ai-act-save-v2'));
    await tap(p,label.review);
    await scene(p,'Case');
    await check(p,`${tag}-review`);
    await tap(p,label.caseBackToMap);
    await scene(p,'CityMap');
    assert.equal(await p.locator('#reading-layer section').nth(2).locator('li').count(),4,'map must expose all four city indicators');
    assert.equal(await p.locator('#reading-layer ul:visible').count(),1,'map must not duplicate the file buttons as a second list');
    await check(p,`${tag}-map`);
    assert.equal(await p.evaluate(() => localStorage.getItem('no-ai-act-save-v2')),original,'review must preserve original save');
    // Restore the signed report fixture only to inspect consequences independently
    // after the real review-return flow. No application state is rewritten.
    await p.evaluate(params => { window.game.scene.stop('CityMap'); window.game.scene.start('Report',params); },reportParams);
    await scene(p,'Report');
    await tap(p,label.reportContinue);
    await scene(p,'Consequence');
    await check(p,`${tag}-consequences`);
    if(width === 390) {
      // L'etichetta dipende dall'esito della decisione: si accettano entrambe.
      await tapOneOf(p,[label.normWrong,label.normCorrect]);
      await scene(p,'NormCard');
      await tap(p,label.normBackToMap);
      await scene(p,'CityMap');
      await tap(p,label.menuArchive);
      await scene(p,'Archive');
      await p.getByRole('searchbox').fill('AI');
      await check(p,`${tag}-archive`);
      const firstNorm = p.locator('#action-layer .action-btn:not([hidden])').first();
      await firstNorm.tap();
      await check(p,`${tag}-norm-detail`);
      await tap(p,label.close);
      assert.equal(await p.getByRole('searchbox').inputValue(), 'AI', 'archive query must survive detail close');
      assert.match(await p.locator('[data-reading-status="archive-search"]').innerText(), /AI/);
    }
    results.push({lang,width,height,deviceScaleFactor,flow:'pass'});
    console.log(`${tag}: PASS`);
    await closeProfile();
  }
  assert.deepEqual(errors,[]);
  const resultName = process.env.QUICK ? `results-quick-${reducedMotion ? 'reduced' : 'full'}` : process.env.ONLY ? `results-${process.env.ONLY}` : 'results';
  writeFileSync(`${out}/${resultName}.json`,JSON.stringify({results,errors,reducedMotion,languages:[...new Set(results.map(r => r.lang))]},null,2));
} catch (error) {
  console.error('Page exceptions:', JSON.stringify(errors));
  throw error;
} finally { await browser?.close(); }
