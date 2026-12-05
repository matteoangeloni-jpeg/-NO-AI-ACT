import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import { smokeBrowserLaunchOptions } from './lib-browser.mjs';
import { publicRoutes, languageCode, publishedLanguages } from '../../src/site/route-inventory.mjs';

const cfg = JSON.parse(readFileSync('scripts/seo/routes.config.json', 'utf8'));
const routes = publicRoutes(cfg).filter(r => process.argv.includes('--all-languages') || ['de', 'es', 'pt'].includes(r.lang));
// The flag bar carries one link per published language; it was asserted as a
// literal 6 and broke on the seventh.
const LINGUE_PUBBLICATE = publishedLanguages(cfg);
const LINGUE = LINGUE_PUBBLICATE.length;
let contaHome = 0, contaLiteracy = 0, contaEducation = 0;
const base = process.env.BASE ?? 'http://localhost:4218';
const out = 'artifacts/european-localization';
mkdirSync(out, { recursive: true });
const server = process.env.BASE ? null : spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', '4218', '--strictPort'], { stdio: 'ignore' });
let browser;
const results = [];
const errors = [];
try {
  let ready = false;
  for (let i = 0; i < 100 && !ready; i++) {
    if (server && server.exitCode !== null) throw new Error('Preview port unavailable');
    try { ready = (await fetch(base)).ok; } catch { /* preview startup */ }
    if (!ready) await new Promise(r => setTimeout(r, 200));
  }
  assert(ready, 'Preview unavailable');
  browser = await chromium.launch(smokeBrowserLaunchOptions());
  const context = await browser.newContext();
  await context.route(/cloudflareinsights\.com/, r => r.abort());
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(String(error)));
  page.on('response', response => {
    if (response.url().startsWith(base) && response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  // 300px non è una larghezza che il sito promette: è il margine. Il 5
  // dicembre 2026 questa verifica era verde qui e rossa sul runner, perché
  // là i font di ripiego sono più larghi e una parola tedesca di 35 caratteri
  // che qui arrivava esatta al bordo, là lo superava. Misurare solo al limite
  // dichiarato rende il risultato dipendente dai font della macchina.
  for (const width of [1440, 390, 320, 300]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(`${base}${route.dir ? '/'+route.dir+'/' : '/'}`);
      await page.locator('img').evaluateAll(async images => {
        await Promise.all(images.map(async image => { image.loading = 'eager'; await image.decode(); }));
      });
      await page.locator('h1').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
      assert(await page.locator('h1').evaluate(el => Number(getComputedStyle(el).opacity) > 0.95), `${route.dir}: hidden heading`);
      const state = await page.evaluate(() => ({
        lang: document.documentElement.lang,
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
        h1: document.querySelectorAll('h1').length,
        missingImages: [...document.images].filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src)
      }));
      assert.equal(state.lang, languageCode(route.lang));
      assert.equal(state.h1, 1);
      assert(!state.overflow, `${route.dir}: overflow at ${width}`);
      assert.deepEqual(state.missingImages, []);
      await page.keyboard.press('Tab');
      assert(await page.locator('.skip-link').evaluate(el => el === document.activeElement));
      await page.keyboard.press('Enter');
      assert.equal(await page.evaluate(() => location.hash), '#main');
      if (width < 600) await page.locator('.nav-toggle').click();
      for (const menu of await page.locator('.nav-sub-btn').all()) {
        if (width < 600 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click();
        await menu.focus();
        await page.keyboard.press('Enter');
        assert.equal(await menu.getAttribute('aria-expanded'), 'true');
        assert(!await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), `${route.dir}: open menu overflow at ${width}`);
        await page.keyboard.press('Escape');
        assert.equal(await menu.getAttribute('aria-expanded'), 'false');
      }
      if (width < 600 && await page.locator('.nav-toggle').getAttribute('aria-expanded') === 'true') await page.keyboard.press('Escape');
      if (route.dir === route.lang || route.dir === '') {
        const track = page.locator('.press-track');
        await track.scrollIntoViewIfNeeded();
        await page.locator('[data-press-next]').click();
        await page.waitForTimeout(500);
        assert(await track.evaluate(el => el.scrollLeft > 0), `${route.dir}: carousel did not move`);
        await page.goto(`${base}${route.dir ? '/'+route.dir+'/' : '/'}`);
        await page.screenshot({ path: `${out}/${route.lang}-${width}.png`, fullPage: true, animations: 'disabled' });
      }
      results.push({ route: route.dir, width, ...state });
    }
  }
  // Brand/intent edits must keep every language's hero readable, not only the
  // six that existed when this loop was written.
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const lang of LINGUE_PUBBLICATE) {
      await page.goto(`${base}/${lang === 'it' ? '' : `${lang}/`}`);
      contaHome++;
      await page.locator('h1').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
      const state = await page.evaluate(() => {
        const heading = document.querySelector('h1');
        const lead = document.querySelector('.hero .lead');
        const h = heading.getBoundingClientRect(), p = lead.getBoundingClientRect();
        return { title: heading.textContent, overflow: document.documentElement.scrollWidth > innerWidth + 1,
          overlap: h.bottom > p.top + 1, outside: h.left < 0 || h.right > innerWidth + 1 };
      });
      assert(state.title.includes('NO AI ACT'), `${lang}: product identity`);
      assert(!state.overflow && !state.overlap && !state.outside, `${lang}: hero layout at ${width}`);
      assert.equal(await page.locator('.locale-links a').count(), LINGUE);
      assert(await page.locator('.locale-links img').evaluateAll(images => images.every(image => image.complete && image.naturalWidth > 0)), `${lang}: missing flag`);
      assert(await page.locator('.locale-links a').evaluateAll(links => links.every(link => {
        const rect = link.getBoundingClientRect();
        return rect.width >= 44 && rect.height >= 44 && rect.left >= 0 && rect.right <= innerWidth;
      })), `${lang}: language touch targets at ${width}`);
      await page.screenshot({ path: `${out}/home-${lang}-${width}.png`, animations: 'disabled' });
    }
  }
  // Long localized headings and the activity must also fit narrow viewports.
  // Route and heading both come from their single sources: the transcribed
  // copies here listed six languages and six hand-written heading fragments,
  // and went stale on the seventh language and on every reworded heading.
  const TITOLO_EN = 'An evidence-based AI literacy classroom activity';
  const literacyGroup = cfg.pairs.find(group => group.en === 'en/ai-literacy');
  const literacyRoutes = Object.fromEntries(
    publishedLanguages(cfg).map(lang => [lang, literacyGroup[lang]]).filter(([, dir]) => dir));
  const titoloAtteso = lang => lang === 'en' ? TITOLO_EN
    : JSON.parse(readFileSync(`src/site/unified/${lang}.json`, 'utf8'))[TITOLO_EN]
      ?? "Un'attività di alfabetizzazione all'IA basata sulle prove";
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [lang, dir] of Object.entries(literacyRoutes)) {
      await page.goto(`${base}/${dir}/`);
      contaLiteracy++;
      assert(!await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), `${lang}: literacy overflow at ${width}`);
      const atteso = titoloAtteso(lang);
      const exercise = page.locator('h2').filter({ hasText: atteso });
      assert.equal(await exercise.count(), 1, `${lang}: missing literacy activity "${atteso}"`);
      await exercise.scrollIntoViewIfNeeded();
      assert(await exercise.isVisible());
      if (width === 390) await page.screenshot({ path: `${out}/literacy-${lang}-390.png`, animations: 'disabled' });
    }
  }
  // The fallback is usable without scripts, not a JS-only language router.
  const educationGroup = cfg.pairs.find(group => group.en === 'en/education');
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const lang of LINGUE_PUBBLICATE) {
      await page.goto(`${base}/${educationGroup[lang]}/`);
      contaEducation++;
      assert(!await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), `${lang}: education overflow at ${width}`);
      for (const en of ['en/ai-act-classroom-lab', 'en/ai-in-recruitment-and-employment']) {
        const dir = cfg.pairs.find(group => group.en === en)[lang];
        assert(await page.locator('main a').evaluateAll((links, suffix) => links.some(link => new URL(link.href).pathname === `/${suffix}/`), dir), `${lang}: missing contextual path to ${en}`);
      }
    }
  }
  // The fallback is usable without scripts, not a JS-only language router.
  const fallback = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const plain = await fallback.newPage();
  // #eu-topics was the id of the old six-language EU navigation; the unified
  // nav numbers its submenus (topics-0…n) in every language, so the assertion
  // had stopped describing the site. What matters is unchanged: without
  // scripts the submenus are open rather than collapsed behind a button.
  for (const lang of publishedLanguages(cfg).filter(l => l !== 'it' && l !== 'en')) {
    await plain.goto(`${base}/${lang}/`);
    assert.equal(await plain.locator('.locale-links a').count(), LINGUE);
    assert(await plain.locator('.nav-sub').first().isVisible(), `${lang}: submenus hidden without scripts`);
    assert(!await plain.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), `${lang}: no-JS overflow`);
  }
  assert.deepEqual(errors, []);
  writeFileSync(`${out}/results.json`, JSON.stringify({ generated: new Date().toISOString(), pass: true, results }, null, 2));
  // Counted, not asserted in prose: the literal "18 literacy layouts" stayed
  // at six languages while seven were being checked.
  console.log(`PASS: ${results.length} route/viewport checks, ${contaHome} home layouts, ${contaLiteracy} literacy layouts, ${contaEducation} education layouts, menus, images, carousel and no-JS navigation.`);
} finally {
  await browser?.close();
  server?.kill();
}
