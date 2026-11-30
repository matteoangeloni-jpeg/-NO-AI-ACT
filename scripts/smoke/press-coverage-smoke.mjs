import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { preview } from 'vite';
import { chromium } from 'playwright';
import { smokeBrowserLaunchOptions } from './lib-browser.mjs';
import { PRESS_COVERAGE } from '../../src/site/press-coverage.mjs';
import { publishedLanguages } from '../../src/site/route-inventory.mjs';
import { readFileSync as leggi } from 'node:fs';
// The carousel is on every language's landing page; the list here stopped at six.
const LINGUE_PUBBLICATE = publishedLanguages(JSON.parse(leggi('scripts/seo/routes.config.json', 'utf8')));

const out = resolve('scripts/smoke/out/press-coverage');
mkdirSync(out, { recursive: true });
const server = process.env.BASE ? undefined : await preview({ preview: { host: '127.0.0.1', port: 0 } });
const base = process.env.BASE ?? `http://127.0.0.1:${server.httpServer.address().port}`;
let browser;
try {
  browser = await chromium.launch(smokeBrowserLaunchOptions());
  for (const width of [320, 390, 768, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
    await context.route(/cloudflareinsights\.com/, route => route.abort());
    for (const [lang, path] of LINGUE_PUBBLICATE.map(lang => [lang, lang === 'it' ? '/' : `/${lang}/`])) {
      const page = await context.newPage();
      await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });
      const section = page.locator('section[aria-labelledby="press-title"]');
      for (const { href } of PRESS_COVERAGE) assert.equal(await section.locator(`a[href="${href}"]`).count(), 1);
      assert.equal(await section.locator('time[datetime="2026-10-16"]').count(), 1);
      assert.equal(await section.locator('time[datetime="2026-10-03"]').count(), 1);
      assert.equal(await section.locator('time[datetime="2026-10-26"]').count(), 2);
      assert.equal(await section.locator('time[datetime="2026-10-30"]').count(), 1);
      const historical = section.locator('.press-item').filter({has:page.locator('time[datetime="2026-10-03"]')});
      assert.match(await historical.innerText(), /\b4\b[\s\S]{0,20}\b5\b/);
      assert.doesNotMatch(await historical.innerText(), /\bbeta\b|\bbêta\b/iu);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
      const track = section.locator('.press-track');
      await section.scrollIntoViewIfNeeded();
      // Lazy images outside the horizontal viewport load only when reached.
      // Visit every card before checking the complete carousel asset inventory.
      for (const image of await section.locator('.press-media img').all()) {
        await image.scrollIntoViewIfNeeded();
        await page.waitForFunction(img => img.complete && img.naturalWidth > 0, await image.elementHandle());
      }
      await track.focus(); await page.keyboard.press('Home');
      // Scrolling and the controls' requestAnimationFrame update settle separately.
      await page.waitForFunction(() => document.getElementById('press-track').scrollLeft <= 3
        && document.querySelector('[data-press-prev]').disabled);
      assert.equal(await section.locator('.press-media img').count(), PRESS_COVERAGE.length);
      assert(await section.locator('.press-media img').evaluateAll(imgs => imgs.every(img => {
        const url = new URL(img.currentSrc); return url.origin === location.origin && url.pathname.startsWith('/assets/press/');
      })));
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
      assert.equal(await section.locator('.press-controls svg').count(), 2);
      assert.equal(await section.locator('[data-press-prev]').isDisabled(), true);
      await section.locator('[data-press-next]').click();
      await page.waitForFunction(() => document.getElementById('press-track').scrollLeft > 20);
      await track.focus(); await page.keyboard.press('End');
      await page.waitForFunction(() => document.querySelector('[data-press-next]').disabled);
      const last = section.locator('.press-item').last();
      assert(await last.evaluate(el => el.getBoundingClientRect().right <= el.parentElement.getBoundingClientRect().right + 3));
      await section.screenshot({ path: resolve(out, `${lang}-${width}-last.png`) });
      await page.keyboard.press('Home');
      await page.waitForFunction(() => document.querySelector('[data-press-prev]').disabled);
      await page.keyboard.press('ArrowRight');
      await page.waitForFunction(() => document.getElementById('press-track').scrollLeft > 20);
      await section.locator('[data-press-prev]').click();
      await page.waitForFunction(() => document.getElementById('press-track').scrollLeft <= 3);
      assert(await section.locator('.press-copy').evaluateAll(elements => elements.every(el => el.scrollWidth <= el.clientWidth + 1)));
      await section.screenshot({ path: resolve(out, `${lang}-${width}.png`) });
      console.log(`PASS ${lang} ${width}px: six local images, dates, arrows, keyboard, boundaries, no overflow`);
      await page.close();
    }
    await context.close();
  }
  const animated = await browser.newContext({ viewport: { width: 390, height: 1000 }, reducedMotion: 'no-preference' });
  const rapid = await animated.newPage(); await rapid.goto(base);
  await rapid.locator('[data-press-next]').dblclick({ delay: 30 });
  await rapid.locator('.press-track').focus(); await rapid.keyboard.press('End');
  await rapid.waitForFunction(() => document.querySelector('[data-press-next]').disabled);
  await rapid.locator('[data-press-prev]').dblclick({ delay: 30 });
  await rapid.locator('.press-track').focus(); await rapid.keyboard.press('Home');
  await rapid.waitForFunction(() => document.querySelector('[data-press-prev]').disabled);
  await rapid.locator('.press-track').focus();
  for (let i=0;i<PRESS_COVERAGE.length;i++) await rapid.keyboard.press('ArrowRight');
  await rapid.waitForFunction(() => document.querySelector('[data-press-next]').disabled);
  await animated.close();
  console.log('PASS rapid repeated navigation with smooth motion');
  const noJS = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 1000 } });
  const fallback = await noJS.newPage(); await fallback.goto(base);
  assert.equal(await fallback.locator('.press-controls').isVisible(), false);
  assert.equal(await fallback.locator('.press-track a').count(), PRESS_COVERAGE.length);
  assert(await fallback.locator('.press-track').evaluate(el => el.scrollWidth > el.clientWidth));
  await noJS.close();
} finally {
  await browser?.close();
  if (server) await new Promise(resolve => server.httpServer.close(resolve));
}
