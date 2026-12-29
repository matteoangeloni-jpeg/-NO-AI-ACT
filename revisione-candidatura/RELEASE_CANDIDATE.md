# Release candidate locale · NO AI ACT

*Documento di lavoro interno. Non fa parte della build pubblica e non va allegato alla candidatura.*

Ramo `candidatura/play4change-2027` · base `93874b3` (= `main` pubblicato, v5.4.0) · Node v22.23.5
**Nessun push, nessun tag, nessun deploy, nessun dato di produzione toccato.**

---

## 1. Difetto → intervento → test di regressione

| ID | Difetto | Intervento | Test che impedisce il ritorno |
|---|---|---|---|
| **G01** | il distintivo «PROVA DECISIVA», il messaggio di citazione e l'aiuto di confronto dicevano quali reperti erano decisivi **prima della firma** (14 fascicoli su 14) | `DossierCard.ts`, `EvidenceScene.ts`, `EvidenceCompareOverlay.ts`; nuova stringa `ui.evidence.citedConfirm` in 7 lingue | `tests/evidenceJudgementTiming.test.ts` (6 controlli); `gameplay-smoke` con regola invertita; `inspector-desk-smoke` pretende l'assenza di «FUNZIONE» |
| **G02** | le alternative erano scritte in modo che l'attesa fosse l'unica più lunga (98/98) | riscritte le alternative di **tutti e 14** i fascicoli in 7 lingue; nessuna motivazione attesa accorciata | `tests/motivationShortcuts.test.ts`; misura in `prove/g03-motivazioni.mjs` |
| **G03a** | «scegli la più lunga» funzionava in 98/98 | vedi G02 | come sopra: più lunga **0/98** |
| **G03b** | l'attesa stava all'indice 1 in 7 fascicoli su 14: premere sempre «2» ne chiudeva metà | `src/game/data/motivationOrder.ts`: ordine di presentazione derivato (5/5/4), indici salvati invariati | `tests/motivationShortcuts.test.ts` (soglia 5 su 14); misura: 36%/36%/29% |
| **G03c** | in 5 fascicoli **solo** l'attesa nominava una disposizione: «scegli quella che cita la legge» (35/98) | un'alternativa nomina ora la disposizione di **contrasto** della matrice legale del progetto | `tests/motivationShortcuts.test.ts`, controllo «cita la norma» → **0/98** |
| **G03d** | in AX-115, AX-128 e AX-134 entrambe le alternative minimizzavano: scartarle bastava (12/98) | una delle due diventa una lettura di **eccesso** (spegnere tutto), che il gioco valuta già come decisione parziale | `tests/motivationShortcuts.test.ts`, controllo «scarta le minimizzanti» → **0/98** |
| **G03e** | tre motivazioni di AX-163 erano arrivate a 409 caratteri: cinque righe in un bottone che ne tiene quattro | accorciate entro il budget (max attuale 330) | `tests/motivationShortcuts.test.ts`, budget 340 caratteri; `smoke:all` gruppo `visual` |
| **G04** | l'esito sul territorio era scelto dalla qualità del rapporto: una decisione parziale leggeva «Il sistema viene disattivato» | `CaseSystem.ts`: `territoryEffect` a tre vie (misura corretta / sistema spento / misura che mitiga); due stringhe nuove per lingua | `tests/partialConsequence.test.ts` (7 controlli, 98 combinazioni per via) |
| **G05** | «Deployer» e «Autorità pubblica utilizzatrice» erano lo stesso attore in 13 fascicoli su 14, ma la soluzione alternava le due voci senza regola | `ReportSystem.ts`: `sameResponsibleSubject`. **Nessuna soluzione cambiata** | `tests/responsibleSubjectLabels.test.ts` (5 controlli); esempi aggiornati in `tests/decisionIssues.test.ts` |
| **G06** | «Operazione non confermata» veniva appeso al testo di stato e il primo aggiornamento lo cancellava | `sessionJournalNotice.ts`: il fallimento diventa uno stato del pannello | `tests/journalConsentPaths.test.ts` (12 controlli: successo, rifiuto, timeout, 503, nuovo tentativo, revoca, export, segnale di privacy) |
| **G07** | sette script di verifica premevano `correctMotivation + 1`, cioè l'indice nei dati | `DecisionScene.motivationSlots` + `motivationKey()` in `lib-decision.mjs`; otto script aggiornati | `tests/saveContinuity.test.ts` (10 controlli) e guardia in `tests/motivationShortcuts.test.ts` |
| **G08** | — (non riprodotto: la guida del primo fascicolo esiste in 7 lingue, è saltabile e riapribile) | nessuno | `smoke:release-a11y` (7 lingue), `first-run-languages-smoke` |
| **G09** | la mappa chiamava gli esiti con nomi suoi: «CASO CHIUSO» sia per il conforme sia per il parziale | `CityMapScene.ts` legge l'esito dal rapporto e lo nomina con `ui.outcomes`; `statusClosedOutcome` in 7 lingue | `tests/outcomeNames.test.ts` (4 controlli); precedenza in `tests/caseDraft.test.ts` |
| **G10** | nel rapporto olandese il suggerimento e la lezione del caso si sovrapponevano a 1920×1080 | `ReportScene.ts`: l'altezza del suggerimento viene misurata, non stimata | `smoke:all` gruppo `visual` (12 giri, 7 lingue) |
| **S04** | il riepilogo di release diceva «nessun backend» e «nessuna chiamata di rete» mentre la sezione sui dati descriveva il registro | `build-public-copy.mjs`: sei righe che distinguono i livelli di dati | `tests/releaseMetadata.test.ts` |
| **L01** | nomi propri tradotti: `TipoScript`, «el motor de Fase», «Bouwen van vite», «Vidéogiochi italiani», «Association des médias et de l'apprentissage» | ripristinati nei dizionari editoriali | `tests/properNamesParity.test.ts` |
| **L02** | il portoghese del sito era in variante brasiliana su 37 pagine (54 stringhe) | riscritto in portoghese europeo | `tests/properNamesParity.test.ts` + `prove/l02-portoghese.mjs` (0 marcatori su 5053 stringhe) |
| **AX-088** | il reperto decisivo si intitolava come la motivazione attesa e diceva «è il perimetro del divieto» | «Scheda di configurazione dell'impianto», con i tre fatti e senza la qualificazione | `tests/evidenceJudgementTiming.test.ts` (nessun reperto nomina il regolamento; nessun titolo ricalca l'attesa); `tests/smoke.test.ts` |
| **AX-163** | i due reperti decisivi nominavano l'articolo 4a e la sua violazione, cioè l'individuazione che spetta al giocatore | registro e contratto mostrano i fatti | come sopra |
| **AX-047** | il reperto i2 si intitolava «Supervisione di facciata», cioè la conclusione | «Registro delle convalide» | come sopra |

## 2. Prove ripetibili aggiunte

| File | Che cosa misura |
|---|---|
| `revisione-candidatura/prove/g03-motivazioni.mjs` | lunghezze, ranghi, pari merito e **cinque** scorciatoie (più lunga, più corta, posizione mostrata, citazione della norma, lettura minimizzante) su 98 combinazioni |
| `revisione-candidatura/prove/g02-riscrittura.mjs` | applica riscritture di motivazioni ai dizionari TS e JSON, con controllo del valore atteso |
| `revisione-candidatura/prove/fascicoli-audit.mjs` | integrità degli indici, percorsi non bloccati (64 piani), carico linguistico per lingua, tenuta della localizzazione |
| `revisione-candidatura/prove/l02-portoghese.mjs` | marcatori della variante brasiliana nei dizionari portoghesi, con i falsi positivi esclusi |
| `revisione-candidatura/prove/copertura.mjs` | genera `COPERTURA.csv` leggendo gli esiti dai log, senza inventare righe |

## 3. Stato della release candidate

### Verifica su installazione pulita (log: `prove/log/verifica-completa.log`)

| Passo | Comando | Esito |
|---|---|---|
| installazione | `npm ci` | PASS |
| generazione | `npm run site:generate` | PASS — 37 sezioni × 7 lingue, 259 URL |
| idempotenza | seconda `npm run site:generate` | PASS — `git status` vuoto dopo entrambe |
| typecheck | `npm run typecheck` | PASS |
| test | `npm test` | PASS — 115 file, 1850 controlli |
| build | `npm run build` | PASS |
| localizzazione | `npm run audit:localization` | PASS — 259 pagine, 37 per lingua, 14 fascicoli per lingua, `errors: []` |
| SEO | `npm run audit:seo` | PASS — 259 rotte, 0 difetti di indicizzabilità |
| distribuzione | `npm run verify:dist` | PASS — dist completo, 261/261 HTML senza mojibake |
| smoke (4 gruppi) | `npm run smoke:all` | PASS — 14 script |
| fascicoli | `npm run smoke:release-cases` | PASS — **98** percorsi fascicolo–lingua |
| modalità | `npm run smoke:final-modes` | PASS — **28** percorsi modalità–lingua (prima girava su 3 lingue) |
| percorso guidato | `npm run smoke:guided-inquiry` | PASS — 102 cicli completi |
| accessibilità | `npm run smoke:release-a11y` | PASS — 7 lingue |
| sito | `npm run smoke:site-languages` | PASS — 1036 controlli rotta/viewport |
| rotte | `npm run smoke:final-routes` | **FAIL**, poi PASS dopo la correzione (vedi sotto) |

`smoke:final-routes`, esteso alle sette lingue, ha trovato un difetto vero: confrontava la lingua dichiarata dal documento con il nome della **cartella**, e su `/pt/` falliva perché la cartella è `pt` mentre il documento dichiara `pt-PT`. Il confronto passa ora per `languageCode(lang)`, l'unica fonte di quella differenza.

### Riverifica sulla build definitiva (log: `prove/log/verifica-build-definitiva.log`)

Le ultime modifiche ai contenuti (riscrittura delle motivazioni, reperti di AX-088 e AX-163) sono successive alla build della batteria, quindi la build e gli smoke che toccano il gioco sono stati rifatti:

| Passo | Esito |
|---|---|
| `npm run build` | PASS |
| `npm run verify:dist` | PASS |
| `smoke:all` gruppo `core` | PASS |
| `smoke:all` gruppo `visual` | PASS — 12 giri, 7 lingue |
| `smoke:final-routes` | PASS — **259** rotte esatte, lingue, canonical e 10 risorse social |

### Le guardie sono state viste fallire (log: `prove/log/guardie-mutate.log`)

Una patch presente nel codice non è una verifica. Ogni correzione è stata annullata e il test corrispondente ha dovuto diventare rosso:

| Difetto annullato | Test | Esito atteso |
|---|---|---|
| G01 · la conferma di citazione torna a nominare la funzione | `evidenceJudgementTiming` | rosso ✓ |
| G03a · un'alternativa accorciata rende l'attesa la più lunga | `motivationShortcuts` | rosso ✓ |
| G03b · `motivationOrder` torna a `[0,1,2]` | `motivationShortcuts` | rosso ✓ |
| G03c · l'alternativa perde la citazione di contrasto | `motivationShortcuts` | rosso ✓ |
| G04 · l'esito parziale torna al finale buono | `partialConsequence` | rosso ✓ |
| G05 · i due soggetti tornano distinti | `responsibleSubjectLabels` | rosso ✓ |
| G06 · il fallimento torna appeso al testo di stato | `journalConsentPaths` | rosso ✓ |
| G07 · uno script torna a premere l'indice nei dati | `motivationShortcuts` | rosso ✓ |
| G09 · la mappa torna all'etichetta generica | `outcomeNames` | rosso ✓ |
| S04 · il generatore perde la riga del registro | `releaseMetadata` | rosso ✓ |
| L01 · il nome dell'organizzazione torna tradotto | `properNamesParity` | rosso ✓ |
| L02 · «contacto» torna «contato» | `properNamesParity` | rosso ✓ |
| AX-088 · il titolo torna a recitare la regola | `evidenceJudgementTiming` | rosso ✓ |

G10 (sovrapposizione nel rapporto olandese) non ha un test unitario: è stato trovato e si riverifica con `smoke:all` gruppo `visual`.

### Copertura dichiarata

`COPERTURA.csv`: **385 righe, 385 PASS, 0 «non eseguito»** — 98 fascicolo–lingua, 28 modalità–lingua, 259 pagine pubbliche, ciascuna con il riferimento alla riga di log che la prova.

| Lingua | Casi su 14 | Modalità su 4 | Pagine su 37 | Primo accesso | Mobile e tastiera | Dati e consenso |
|---|---|---|---|---|---|---|
| IT | 14 | 4 | 37 | PASS | PASS | PASS |
| EN | 14 | 4 | 37 | PASS | PASS | PASS |
| FR | 14 | 4 | 37 | PASS | PASS | PASS |
| DE | 14 | 4 | 37 | PASS | PASS | PASS |
| ES | 14 | 4 | 37 | PASS | PASS | PASS |
| PT | 14 | 4 | 37 | PASS | PASS | PASS |
| NL | 14 | 4 | 37 | PASS | PASS | PASS |

«Primo accesso» = `first-run-languages-smoke` e `release-a11y` (7 lingue). «Tastiera» = `release-a11y` (7 lingue) e `keyboard-smoke` (percorso completo, italiano). «Mobile» = `mobile-ux-smoke`, ora sulle 7 lingue di `PLAYABLE_LANGUAGES` (84 profili lingua–dispositivo, R5 chiusa per questo script). «Dati e consenso» = `privacy-smoke`, `analytics-smoke` e `tests/journalConsentPaths.test.ts`, che non dipende dalla lingua.

## 4. Rischi residui

### Non bloccanti, documentati

| # | Rischio | Gravità | Riproduzione | Perché non è stato chiuso |
|---|---|---|---|---|
| R1 | **Indicatori della città uniformi** (rilievo Deliyannis, confermato). `OUTCOME_DELTAS` in `src/game/data/indicators.ts` è una tabella di tre righe applicata identica a tutti e 14 i fascicoli: chiudere bene una sorveglianza biometrica di massa muove la città esattamente come chiudere bene un obbligo di etichettatura | media | `src/game/data/indicators.ts`: nessuna variazione per caso, nessun peso per classificazione | Cambiare i delta è una modifica strutturale al punteggio e ai quattro finali, che l'autore ha esplicitamente rinviato a gennaio; non è validabile in questa sessione senza playtest. La differenziazione per caso oggi vive nella narrazione (conseguenza e nota), non nelle barre |
| R2 | **Commento della città estratto a caso** (`randomComment`): la stessa decisione può produrre commenti diversi fra una partita e l'altra, il che indebolisce il legame fra scelta e reazione e rende meno confrontabili due esecuzioni per un valutatore | bassa | `src/game/systems/IndicatorSystem.ts`, `randomComment()` | Renderlo deterministico per caso è un cambiamento di comportamento visibile: va deciso dall'autore, non introdotto di nascosto in chiusura |
| R3 | **Tre citazioni restano non verificate sulla fonte ufficiale.** Le 28 citazioni dei fascicoli e del sito sono state rilette sul testo consolidato `02024R1689-20260727` su EUR-Lex nelle sette lingue: 16 confermate, 9 corrette, 3 non verificabili perché non hanno un corrispondente puntuale nel testo (sono sintesi didattiche, non citazioni). La citazione dell'art. 3, punto 4) in G05 corrisponde parola per parola | bassa | `/mnt/project-files/verifica-eurlex/VERIFICA_EURLEX_R3.md`, sezioni 3 e 5 | Le tre restanti vanno giudicate dall'autore come scelte editoriali, non verificate come citazioni. EUR-Lex non è leggibile con `curl` da queste sessioni (il WAF risponde 202 con una challenge JavaScript): va letto dal browser |
| R4 | **Nessuna revisione madrelingua** di de, es, pt, nl e delle stringhe nuove in tutte e sette le lingue: sono opera di questa sessione | media | — | Richiede persone. Le prove automatiche coprono parità delle chiavi, assenza di fallback, nomi propri e variante portoghese, non la qualità di stile |
| R5 | **Cinque smoke ancora su tre lingue**: `analytics-smoke`, `beta-smoke`, `beta-usage-smoke`, `release-surprise-smoke` e `study02-smoke` hanno ancora `['it','en','fr']` scritto a mano | bassa | i file citati | `mobile-ux-smoke` è stato portato su `PLAYABLE_LANGUAGES` con le etichette lette dai dizionari (84 profili lingua–dispositivo, tutti PASS; guardia in `tests/mobileLanguageCoverage.test.ts`), come già `final-modes`, `final-routes`, `release-a11y`, `release-cases`, `localization` e `first-run-languages`. Gli altri restano: sono script di telemetria e di beta, dove la lingua non cambia il percorso provato |
| R6 | **«Come funziona» non elenca le quattro modalità** (le elenca il press kit, correttamente e in accordo col gioco) | bassa | `come-funziona/index.html` | È un'aggiunta editoriale in 7 lingue che richiede rigenerazione e un nuovo giro di audit: fuori dalla finestra di oggi, e l'informazione esiste altrove |
| R7 | **Nessuna pagina 404 personalizzata**: i percorsi sconosciuti ricevono la 404 di GitHub Pages | bassa | qualunque URL inesistente | Aggiungerla è una funzionalità nuova in 7 lingue; il reindirizzamento canonico dell'apex è invece coperto da `tests/canonicalRedirect.test.ts` |
| R8 | **Efficacia didattica non misurata**: nessuno studio controllato su apprendimento o trasferimento | — | `ricerca-e-metodologia/index.html` lo dichiara esplicitamente | È un limite del progetto, non un difetto: il sito lo dice già con parole proprie e va tenuto così nella candidatura |

### Bloccanti

Nessuno aperto al momento della consegna.

## 5. Checklist di pubblicazione (per l'autore, non eseguita qui)

1. Rileggere `revisione-candidatura/VERIFICA_FINALE.md` e questo file; decidere se i rischi residui sono accettabili per la candidatura.
2. Far rileggere a un madrelingua le stringhe nuove in de, es, pt, nl (R4).
3. Se si pubblica: aggiornare `contentLastReviewed` e `releaseDate` in `release.config.json` — **non sono stati toccati qui**, perché cambiare date e attestazioni non spetta a questa sessione.
4. `git push -u origin candidatura/play4change-2027` (richiede autorizzazione esplicita: non eseguito).
5. Aprire la pull request verso `main` e far girare la CI (`.github/workflows/deploy.yml`: build, quattro gruppi smoke, guided-inquiry, poi Pages).
6. Dopo il deploy, verificare sul sito pubblico ciò che da qui non è verificabile: rese di `/de/` e `/nl/`, anteprime social, sitemap.
7. Applicare al D1 di produzione la migrazione `analytics/migrations/0008_journal_language_whitelist.sql`, se non è già applicata.
8. Solo dopo, preparare gli allegati della candidatura: **senza** registri interni, corrispondenza, nominativi o dati dei questionari.
