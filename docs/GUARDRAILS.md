# Guardrails — checks before every feature PR

## Temporary Statistics Notice

The desktop reclaimed-space assertion waits up to five seconds for Phaser's
asynchronous canvas resize after the notice is hidden. The maximum lost space
remains 40px; hiding the DOM notice alone is not sufficient to pass.

- `npm run smoke:usage-notice` checks automatic dismissal, restored game space,
  the persistent shield control, explicit close, Escape and keyboard focus.
- Dismissing the notice must not change collection; the opt-out remains reachable.

Operational contract that protects the shipped v1.1 product. Automated tests
enforce all of it; run `npm test` before opening any feature PR.

## Bounded aggregate telemetry
- The game sends only the approved, gated, first-party aggregate transport in
  `AnalyticsSystem`. Production uses the versioned allowlisted schema; Do-Not-Track,
  GPC and the in-game opt-out stop subsequent sends. Raw answers, free text,
  reports, persistent player identifiers and detailed interaction sequences are forbidden.
  Analytics A also hard-gates remote approval independently of provider env,
  validates a closed versioned schema, and removes the CF beacon from /play/.
  Local dev counters never flush automatically and never enter the save schema.
- Enforced by `tests/privacyGuards.test.ts`.

## Save compatibility
- localStorage key is **`no-ai-act-save-v2`** (`version: 2`), with an explicit,
  tested migration from the legacy **`no-ai-act-save-v1`** key (which is kept
  as a downgrade snapshot — see `release.config.json.saveSchema`).
- Loading is additive-safe: missing fields are filled from `defaultSave()`,
  unknown future fields are preserved, and an unknown future `version` returns
  the defaults **without wiping storage** (no destructive migration).
- If the format ever must change again: introduce a **new key** (`…-save-v3`)
  + an explicit, tested migration. Never a silent lossy rewrite.
- Enforced by `tests/saveCompat.test.ts` (and `tests/savesystem.test.ts`).

## Gameplay invariants
- Case solutions (classification, measures, responsible subject, motivation,
  relevant clues), starting indicators, per-outcome deltas, ending thresholds
  and progression constants are **pinned**.
- Changing any of them is a deliberate decision; changing a **case solution**
  additionally requires AI Act / policy review.
- Enforced by `tests/gameplayInvariants.test.ts`.

## `/play/` SEO + privacy policy
- `/play/` stays `noindex, follow`, keeps its self canonical, has social
  metadata, and is **excluded from the sitemap** (which stays at **62** public
  URLs — 29 IT + 33 EN, pinned in `release.config.json`). Enforced by `tests/privacyGuards.test.ts`, `tests/socialMeta.test.ts`,
  `tests/navigationAudit.test.ts`.

## No external forms
- **Tally was removed from the public product.** The game and the website ship
  **zero** third-party form scripts, embeds, links or IDs — no feedback,
  survey or questionnaire mechanism of any kind, and no replacement provider.
  Feedback/data collection is intentionally NOT part of the public build.
- Enforced by `tests/noExternalForms.test.ts` (source + pages) and by the
  external-host allowlist in `tests/privacyGuards.test.ts`.


## Search Console / Sitemap readiness
- Advertised sitemaps (robots.txt): **`/sitemap-it.xml`**, **`/sitemap-en.xml`** · Kept for compatibility (not advertised): **`/sitemap.xml`** (a sitemap index) · Robots: **`https://www.no-ai-act.eu/robots.txt`**
- **Google Search Console reads the two language sitemaps directly and reliably** (IT → 29 pages, EN → 33 pages, 62 total), so `robots.txt` advertises **those two** and **no longer** the `/sitemap.xml` index. The index file still exists (valid `<sitemapindex>` listing the two children) purely for compatibility — GSC just kept its `/sitemap.xml` row in a stale "Couldn't fetch" state, so we stopped routing crawlers through it.
- Each child is a `<urlset>`: `sitemap-it.xml` = root `/` + Italian pages (29); `sitemap-en.xml` = `/en/` pages (33). `tests/sitemapGscReadiness.test.ts` enforces (build-independent, from source): valid, well-formed XML with the `0.9` namespace; the **combined children are exactly the 62** absolute-HTTPS canonical public URLs — all on the **`https://www.no-ai-act.eu/` www host**, never `http://`, never the apex `https://no-ai-act.eu/`, no localhost / `github.io` / `.pages.dev`, no query strings, hashes, duplicates (within or across children), assets, or `/play/` — split by language with no overlap, every URL mapping to a real page whose **self-canonical equals the sitemap URL**; `robots.txt` advertises **exactly the two child sitemaps** (absolute https www), never the `/sitemap.xml` index, the stale `http://`, or the apex variant.
- **Live check after deploy** (opt-in — needs external egress, so it is not in CI):
  - `node scripts/seo/check-sitemap-live.mjs`
  - `node scripts/seo/check-sitemap-live.mjs https://www.no-ai-act.eu`
  It drives off whatever `robots.txt` advertises (accepting the two child sitemaps directly), follows an advertised `sitemapindex` if it ever finds one, and prints per-file counts (**29 IT + 33 EN = 62**), a robots.txt diagnostic block (directive count + values, no `/sitemap.xml`/`http://`/apex), a compatibility check of `/sitemap.xml` (present + root type), **Googlebot-like user-agent parity**, any `http://` / non-www / query / `/play/` URLs, and sampled page canonical/`noindex` checks.

### Post-deploy owner checklist
1. GitHub Pages deploy is green.
2. Cloudflare → **Purge Everything**.
3. Open `https://www.no-ai-act.eu/sitemap-it.xml` and `/sitemap-en.xml` in a browser (each should render XML, no login).
4. Run `node scripts/seo/check-sitemap-live.mjs` → **PASS**.
5. In Google Search Console keep/submit only the two child sitemaps (see below).

### Google Search Console — Domain property (`no-ai-act.eu`)
The active property is the **Domain property** `sc-domain:no-ai-act.eu`. GSC already accepts the two language sitemaps — keep/submit **only** these:

> `https://www.no-ai-act.eu/sitemap-it.xml`
> `https://www.no-ai-act.eu/sitemap-en.xml`

- **Do not resubmit `https://www.no-ai-act.eu/sitemap.xml`** while its GSC row is stuck in a stale/"Couldn't fetch" state — the child sitemaps cover all 70 URLs (33 IT + 37 EN) in the current source tree.
- If the red `/sitemap.xml` row **cannot be deleted** from GSC, **ignore it** — it does not affect indexing now that the children are accepted.
- **Do not** submit HTTP (`http://…`), apex (`https://no-ai-act.eu/…`), or duplicate variants.

### If Search Console still says "Impossibile recuperare" for a child sitemap while it opens as XML
The files themselves are fine when they return 200, real XML, the correct namespace and 29 + 33 = 62 canonical URLs. If fetch still fails, work the deploy path rather than rewriting the files:
- Open `/sitemap-it.xml` and `/sitemap-en.xml` in the browser — both should render as XML.
- Run `node scripts/seo/check-sitemap-live.mjs https://www.no-ai-act.eu` → **PASS**.
- **Purge Cloudflare** (Purge Everything) so a stale/error response isn't cached.
- Check **Cloudflare → Security → Events** for the sitemap paths — confirm Googlebot is **not** being challenged or blocked (Bot Fight Mode / a WAF rule / a managed challenge can trigger "Couldn't fetch").
- Confirm a Googlebot-like fetch returns the XML (the live script's *"Googlebot same XML"* line).
- **Wait 24–72 hours and retry** — GSC re-fetches on its own schedule; "Couldn't fetch" often clears on its own.
- **Do not** keep re-submitting duplicate HTTP/HTTPS or www/apex variants.

## Browser smoke tests (reproducible from a clean clone)

`smoke:european-site` covers all 39 DE/ES/PT introductory pages at desktop,
390px and 320px, including open menus, press images, carousel movement and
no-JavaScript language navigation. It is part of `smoke:all`.

Playwright is a committed `devDependency` and every browser smoke is wired as
its own npm script, so the full browser gate reproduces from a fresh clone
with only committed dependencies:

| script | what it would catch |
|---|---|
| `smoke:gameplay` | a case that cannot be played through with a pointer; a scene transition slower than the budget; a spoiler shown before the decision |
| `smoke:keyboard` | a core action reachable only with a pointer; the reading layer out of step with the scene; the outcome never announced |
| `smoke:draft` | a case draft that does not survive leaving and re-entering the file |
| `smoke:privacy` | a request to a host outside the allowlist; an external form; `/play/` losing its `noindex` |
| `smoke:analytics` | invalid or duplicate counters, mismatched UI events in IT/EN/FR, offline or DNT breaking play, any telemetry request in the isolated dev fixture |
| `smoke:layout` | text or controls under the page chrome; a panel that clips its own content; a heading that repeats itself |
| `smoke:audio` | silence where a theme should play; clipping; every theme collapsing onto the same loudness |
| `smoke:action-layer` | a drawn button with no real button behind it; a focus ring off its target; the TAB escaping an open panel; one ENTER firing two actions |
| `smoke:inspector-desk` | the evidence comparison not opening from exhibits or decision; background desk actions remaining focusable behind it; Full-HD comparison screenshots failing |
| `smoke:press-pages` | a v2.3 guide or press kit missing its primary content; horizontal overflow at desktop/mobile widths; a press screenshot no longer being Full HD |
| `smoke:press-coverage` | missing press links or dates, misleading attribution, or homepage overflow at desktop/mobile widths |
| `smoke:visual-language` | a state glyph the font cannot draw (it renders as an empty box, so one of the three signals vanishes); two texts landing on top of each other; text spilling past the bottom edge of the report paper; a canvas rendered at fewer pixels than the screen. Runs the whole flow six times: Italian and English, reduced motion on and off, 1280×720, Full HD and Full HD at 2× device pixel ratio |


```bash
npm ci
npx playwright install chromium
npm run build
npm run smoke:all
```

`npm run smoke:all` (`scripts/smoke/run-all.mjs`) requires a built `dist/`,
starts `vite preview` on port 4200, waits until `http://127.0.0.1:4200`
responds, runs each smoke in the table above sequentially, exits with the
first non-zero smoke status, and always tears the
preview server down (success, failure or Ctrl-C — no orphaned processes).

To run one smoke against a server you manage yourself:

```bash
npx vite preview --port 4200   # in another terminal, after npm run build
npm run smoke:gameplay         # or any other script in the table above
```

Each smoke honours `BASE` (default `http://localhost:4200`) and
`CHROMIUM_PATH` (to use a system Chromium instead of Playwright's download).

These smokes are **enforced in CI**: `.github/workflows/deploy.yml` installs
Chromium and partitions the complete catalog into `core`, `layout`, `visual`
and `mobile` on independent runners. Each group runs sequentially after build
and `verify:dist`. `SMOKE_GROUP` selects a group; an omitted value runs the
entire catalog locally. Unknown groups or an incomplete/duplicate partition
fail closed. `fail-fast: false` lets every group complete.

Only `core` uploads the Pages artifact after its smoke gate. Deployment depends
on the entire build matrix, so every group must succeed before publication.
`tests/ciReproducibility.test.ts` guards the complete partition and this wiring.

## Before a feature PR — checklist
1. `npm run typecheck` — clean.
2. `npm test` — full suite green (includes all guardrails above).
3. `npm run build` — clean.
4. `npm run smoke:all` — every browser smoke green (see above).
5. Confirm: no new external host, no console errors, `/play/` noindex, no
   external forms, no gameplay/scoring/case/ending/save changes.
# Mobile Gameplay 4.0

## Aggregate usage release check

Version 4.0 explicitly enables the first-party collector in `.env.production`.
Only the exact www/beta origins may send; previews and unconfigured providers
stay off. DNT/GPC override automatic collection. The former blanket claim of no
gameplay network traffic does not apply to these bounded aggregate batches.

After building, run `USAGE_TEST_CHANNEL=production node scripts/smoke/beta-usage-smoke.mjs`
(set the environment variable separately in PowerShell). This intercepts all
traffic locally and checks actual cases, automatic collection, duplicate delivery,
opt-out, reload, mobile/desktop layout and DNT/GPC with a local Worker/D1.
No observed production counters are seeded by the smoke.

Run the same script without that variable after an explicit automatic beta build
to test the isolated beta artifact. Privacy notice: `public/game-statistics.html`.

`npm run smoke:mobile-ux` verifica il percorso a tocco in tutte le lingue
giocabili (`PLAYABLE_LANGUAGES`, etichette lette dai dizionari),
le dimensioni dei target, il reflow, il testo al 200%, la rotazione e il ripasso.
Fa parte di `smoke:all`; sostituisce il vecchio percorso mobile basato sulle
coordinate del canvas in `gameplay-smoke.mjs`.
