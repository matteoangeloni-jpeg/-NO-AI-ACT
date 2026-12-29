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

**(da compilare alla chiusura della batteria)**

## 4. Rischi residui

### Non bloccanti, documentati

| # | Rischio | Gravità | Riproduzione | Perché non è stato chiuso |
|---|---|---|---|---|
| R1 | **Indicatori della città uniformi** (rilievo Deliyannis, confermato). `OUTCOME_DELTAS` in `src/game/data/indicators.ts` è una tabella di tre righe applicata identica a tutti e 14 i fascicoli: chiudere bene una sorveglianza biometrica di massa muove la città esattamente come chiudere bene un obbligo di etichettatura | media | `src/game/data/indicators.ts`: nessuna variazione per caso, nessun peso per classificazione | Cambiare i delta è una modifica strutturale al punteggio e ai quattro finali, che l'autore ha esplicitamente rinviato a gennaio; non è validabile in questa sessione senza playtest. La differenziazione per caso oggi vive nella narrazione (conseguenza e nota), non nelle barre |
| R2 | **Commento della città estratto a caso** (`randomComment`): la stessa decisione può produrre commenti diversi fra una partita e l'altra, il che indebolisce il legame fra scelta e reazione e rende meno confrontabili due esecuzioni per un valutatore | bassa | `src/game/systems/IndicatorSystem.ts`, `randomComment()` | Renderlo deterministico per caso è un cambiamento di comportamento visibile: va deciso dall'autore, non introdotto di nascosto in chiusura |
| R3 | **Terminologia non riletta sulla fonte ufficiale**: `eur-lex.europa.eu` è rifiutato dalla rete di questa sessione (403 dal proxy). La citazione dell'art. 3 punto 4 usata in G05 e le disposizioni di contrasto aggiunte in G03c vengono dalla matrice legale del progetto, non da una rilettura del testo consolidato | media | `curl https://eur-lex.europa.eu/...` → `connect_rejected` | Nessun percorso alternativo autorizzato. Richiede una verifica umana con accesso a EUR-Lex. Nessuna soluzione del gioco è stata cambiata sulla base di queste citazioni |
| R4 | **Nessuna revisione madrelingua** di de, es, pt, nl e delle stringhe nuove in tutte e sette le lingue: sono opera di questa sessione | media | — | Richiede persone. Le prove automatiche coprono parità delle chiavi, assenza di fallback, nomi propri e variante portoghese, non la qualità di stile |
| R5 | **Mobile e tastiera provati su tre lingue**: `mobile-ux-smoke`, `analytics-smoke`, `beta-smoke`, `release-surprise-smoke` e `study02-smoke` hanno ancora `['it','en','fr']` scritto a mano | bassa | i file citati | I due script che il brief nominava (`final-modes`, `final-routes`) sono stati portati sugli inventari; estendere gli altri allunga la batteria oltre la finestra di oggi. `release-a11y`, `release-cases`, `localization` e `first-run-languages` erano già sulle 7 lingue |
| R6 | **«Come funziona» non elenca le quattro modalità** (le elenca il press kit, correttamente e in accordo col gioco) | bassa | `come-funziona/index.html` | È un'aggiunta editoriale in 7 lingue che richiede rigenerazione e un nuovo giro di audit: fuori dalla finestra di oggi, e l'informazione esiste altrove |
| R7 | **Nessuna pagina 404 personalizzata**: i percorsi sconosciuti ricevono la 404 di GitHub Pages | bassa | qualunque URL inesistente | Aggiungerla è una funzionalità nuova in 7 lingue; il reindirizzamento canonico dell'apex è invece coperto da `tests/canonicalRedirect.test.ts` |
| R8 | **Efficacia didattica non misurata**: nessuno studio controllato su apprendimento o trasferimento | — | `ricerca-e-metodologia/index.html` lo dichiara esplicitamente | È un limite del progetto, non un difetto: il sito lo dice già con parole proprie e va tenuto così nella candidatura |

### Bloccanti

Nessuno aperto al momento della consegna.

## 5. Checklist di pubblicazione (per l'autore, non eseguita qui)

1. Rileggere `revisione-candidatura/VERIFICA_FINALE.md` e questo file; decidere se i rischi residui sono accettabili per la candidatura.
2. Far rileggere a un madrelingua le stringhe nuove in de, es, pt, nl (R4) e le disposizioni citate in G03c (R3).
3. Se si pubblica: aggiornare `contentLastReviewed` e `releaseDate` in `release.config.json` — **non sono stati toccati qui**, perché cambiare date e attestazioni non spetta a questa sessione.
4. `git push -u origin candidatura/play4change-2027` (richiede autorizzazione esplicita: non eseguito).
5. Aprire la pull request verso `main` e far girare la CI (`.github/workflows/deploy.yml`: build, quattro gruppi smoke, guided-inquiry, poi Pages).
6. Dopo il deploy, verificare sul sito pubblico ciò che da qui non è verificabile: rese di `/de/` e `/nl/`, anteprime social, sitemap.
7. Applicare al D1 di produzione la migrazione `analytics/migrations/0008_journal_language_whitelist.sql`, se non è già applicata.
8. Solo dopo, preparare gli allegati della candidatura: **senza** registri interni, corrispondenza, nominativi o dati dei questionari.
