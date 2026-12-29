# CHECKLIST — versione candidata Play4Change 2027

Base di confronto: ramo `candidatura/play4change-2027`, partito da `93874b3`
(uguale a `origin/main`), albero pulito, v5.4.0, Node v22.23.5, npm 10.9.9,
`package-lock.json` presente. Nessun `engines` né `packageManager` dichiarati
in `package.json` (annotato come rischio minore di riproducibilità).

Stati usati: da fare · in corso · corretto da ritestare · verificato · già
conforme · non riprodotto · bloccato · rinviato. Solo una prova consente
«verificato» o «già conforme».

## Esito iniziale dei cancelli, prima di qualsiasi intervento

Registrato il 2026-12-28T19:01Z su `93874b3`, log in
`prove/base-cancelli.log`.

| Comando | Esito iniziale |
|---|---|
| `npm run typecheck` | passato, nessun errore |
| `npx vitest run` | 107 file, 1792 test passati |
| `npm run audit:localization` | 259 pagine, `errors: []` |
| `npm run audit:seo` | PASS, 259 rotte, 0 difetti |
| `npm run build` | completato |
| `npm run verify:dist` | PASS |

Copertura dichiarata e copertura effettiva coincidono: 7 lingue, 37 pagine per
lingua = 259 URL, 14 fascicoli, 4 modalità (`turno`, `libera`, `sorpresa`,
`ripasso`). Quindi 98 combinazioni caso–lingua e 28 percorsi modalità–lingua.

## Voci di preparazione

| ID | Priorità | Ambito | Problema riprodotto | Modifica e file | Prova di accettazione | Stato | Residuo |
|---|---|---|---|---|---|---|---|
| A01 | — | repository | — | ramo dedicato `candidatura/play4change-2027` creato da `93874b3`; nessun reset, nessuna pulizia | `git status` pulito, base registrata sopra | verificato | nessuno |
| A02 | — | inventari | — | nessuna: la copia locale coincide con la base dichiarata | `publicRoutes()` = 259 (37×7); `PLAYABLE_CASES` = 14; `MODES` = 4; `LANGUAGES` = 7 | già conforme | la verifica sul sito pubblico non è possibile da qui (rete chiusa verso il dominio) |
| A03 | — | cancelli | — | — | tabella qui sopra, log conservato | verificato | nessuno |

## Gioco

| ID | Priorità | Lingua e ambito | Problema riprodotto | Modifica e file | Prova di accettazione | Stato | Residuo |
|---|---|---|---|---|---|---|---|
| G01 | P0 | 7 lingue · reperti decisivi | **sì**: in 14/14 casi gli indici `decisive` coincidono con `relevantClues`, e il gioco li indicava prima della firma in tre punti — distintivo «PROVA DECISIVA» sulla scheda aperta, messaggio di citazione «— prova decisiva», riga «Funzione:» nell'aiuto di confronto | `DossierCard.ts` non riceve più la funzione; `EvidenceScene.ts` conferma solo la citazione (`ui.evidence.citedConfirm`, nuova in 7 lingue); `EvidenceCompareOverlay.ts` mostra fonte e contenuto; il rapporto resta invariato | `tests/evidenceJudgementTiming.test.ts` (4 controlli) + `gameplay-smoke` con regola invertita e nuova asserzione sul rapporto | verificato | il giudizio ora appare solo dopo la firma; da ricontrollare in Q04 su partita reale |
| G02 | P0 | 7 lingue · 98 combinazioni | **sì**: vedi G03 | riscritte le alternative di tutti e 14 i fascicoli in tutte e 7 le lingue (133 stringhe), ancorate ai fatti del fascicolo; in ciascuna combinazione un'alternativa è più lunga dell'attesa, così l'attesa non è mai un estremo; motivazione attesa e indici semantici invariati; strumento `prove/g02-riscrittura.mjs` | lunghezze prima/dopo in `prove/g03-motivazioni.csv`; typecheck pulito, 1802 test verdi, smoke `core` PASS | verificato | nessuna alternativa è stata accorciata: sono state allungate quelle sbagliate, non tagliata quella attesa |
| G03 | P0 | 7 lingue · motivazioni | **sì**, due difetti distinti: (a) in 98/98 la motivazione attesa era la più lunga in assoluto (mediana 1,75×, punta 3,25×); (b) l'attesa stava all'indice 1 in 7 fascicoli su 14, quindi premere sempre «2» ne chiudeva metà — il doppio del caso | (a) riscrittura G02; (b) `src/game/data/motivationOrder.ts`: il passo 4 presenta le motivazioni in un ordine derivato (posizione = indice del caso % 3 → 5/5/4), mentre gli indici salvati restano quelli dei dati, quindi le bozze già salvate continuano a valere | `prove/g03-motivazioni.mjs` + `.log`: più lunga 0/98, più corta 24/98 (24%), premi sempre 1/2/3 = 36%/36%/29% — nessuna scorciatoia batte il caso (33%); guardia `tests/motivationShortcuts.test.ts` (5 controlli, soglia 5 su 14) | verificato | il controllo è sulla distribuzione, non su un singolo fascicolo: con tre opzioni il caso dà 4,67 su 14 |
| G04 | P0 | 7 lingue · conseguenze | **sì**: l'esito sul territorio era scelto dalla qualità complessiva del rapporto, non dalla misura. `consequenceFor` dava `consequenceCorrect` a tutto ciò che non fosse 'wrong', quindi una decisione PARZIALE leggeva l'esito di una giusta: su AX-031 «Il sistema viene disattivato» sopra e «andava bloccato» nella nota, nello stesso schermo. E l'effetto cambiava anche per la motivazione scelta e per i reperti citati, che sul territorio non producono nulla | `CaseSystem.ts`: nuovo `territoryEffect(caso, misura)` con tre vie — `stopped` (misura fra quelle corrette → l'esito di quella misura), `overblocked` (sistema spento quando andava governato → nuovo testo `ui.consequence.territoryOverblock`, uguale per i 14 fascicoli perché descrive il servizio interrotto), `continues` (misura che mitiga o non tocca il punto → `consequenceWrong`). `ConsequenceScene.ts` sceglie testo e intestazione da lì; nuova intestazione `territoryLabelPartial` quando la misura mitiga. Due stringhe nuove per lingua, 14 in tutto | `tests/partialConsequence.test.ts` (7 controlli, 98 combinazioni per via): dopo una sospensione il danno non prosegue mai; sui cinque fascicoli che il brief nomina (AX-047, 115, 128, 141, 152) due misure diverse danno due esiti diversi e, dove spegnere non è la misura giusta, tre misure danno tre esiti. Typecheck pulito, 1809 test verdi | verificato | l'esito del «sistema spento» è un testo solo per tutti e quattordici: scriverne uno per fascicolo sono 98 stringhe narrative nuove e la scelta spetta all'autore. La qualità della motivazione resta dov'era, nella nota a tre gradi |
| G05 | P0 | 7 lingue · responsabilità | **sì**: «Deployer (chi lo usa)» e «Autorità pubblica utilizzatrice» descrivono lo stesso attore in 13 fascicoli su 14 (chi usa il sistema è un ente pubblico), ma la soluzione attesa alternava le due voci senza regola apprendibile — lo stesso Comune è «autorita» in AX-031 e «deployer» in AX-115. Una lettura corretta veniva contata come errore a testa o croce, e l'errore pesava sull'esito | `ReportSystem.ts`: nuovo `sameResponsibleSubject`; `gradeSubject` riconosce le due voci come lo stesso soggetto. **Nessuna soluzione toccata**: i soggetti attesi restano quelli. Fondamento registrato nel codice e qui: Reg. (UE) 2024/1689 art. 3 punto 4 («deployer» comprende «un'autorità pubblica … che utilizza un sistema di IA sotto la propria autorità»), consolidato EUR-Lex del 27 luglio 2026, controllo del 29 dicembre 2026 | `tests/responsibleSubjectLabels.test.ts` (5 controlli): nei sei fascicoli citati dal brief (AX-031, 052, 063, 121, 141, 152) l'altra voce della coppia vale come piena; nessun'altra coppia è equiparata; l'equivalenza non inghiotte il soggetto parziale. Aggiornati due esempi in `tests/decisionIssues.test.ts`, che usavano «deployer» come esempio di errore su un fascicolo che attende «autorita». Typecheck pulito, 1814 test verdi | verificato | **per revisione umana**: la coppia «Provider»/«Fornitore esterno» si sovrappone in alcuni fascicoli (in AX-163 chi ha sviluppato il filtro è anche il fornitore esterno), ma un integratore o rivenditore non è il fornitore ai sensi dell'art. 3 punto 3: manca un fondamento verificabile per equipararle e la regola resta com'è. Resta inoltre senza voce di glossario «Autorità pubblica utilizzatrice» (`SUBJECT_TERMS.autorita = null`): puntarla a «Deployer» suggerirebbe la risposta, e `tests/termHints.test.ts` lo vieta di proposito |
| G06 | P0 | consenso e registro | **in parte**: le tre regole tenevano già — nessun invio prima del consenso (`record()` esce subito se la concessione manca), nessuna conferma fittizia (una `start` non confermata non apre sessione), nessun blocco della partita (nessuna via di errore solleva eccezioni). Difetto trovato nel pannello: il messaggio «Operazione non confermata» veniva **appeso** al testo di stato dopo l'ultimo refresh, quindi il primo evento `session-journal-status` lo cancellava e il pannello tornava a dire «Registro disattivato» senza traccia del tentativo fallito | `sessionJournalNotice.ts`: il fallimento della concessione diventa uno stato del pannello (`operationError`), come già per l'export, e sopravvive ai refresh finché non si ritenta. Nessuna modifica a `SessionJournal.ts`: le vie di errore erano corrette | `tests/journalConsentPaths.test.ts` (12 controlli, dati sintetici e `fetch` di prova): le cinque risposte che il brief chiede — successo, rifiuto (403), timeout (TimeoutError), servizio indisponibile (503), nuovo tentativo — più revoca non confermata (la coda si svuota, la concessione resta per ritentare), export fallito che non restituisce dati inventati, segnale di privacy sopravvenuto che cancella un registro ripreso. Verificato anche che il nuovo tentativo riconsegni gli **stessi** identificativi e che il worker scarti i doppioni (`ON CONFLICT(session_id,event_id) DO NOTHING`). Typecheck pulito, 1826 test verdi | verificato | le caselle partono entrambe deselezionate e il consenso ai testi è separato (già conforme, ora sotto guardia). Resta da provare su partita reale in Q04; il pannello non è stato riprovato a mano in tutte e 7 le lingue |
| G07 | P0 | salvataggi | **no sul salvataggio, sì sugli script**: nuova partita, ripresa, bozza, cambio lingua e migrazione v1→v2 si comportano correttamente — `persist()` è disarmato durante il Ripasso (`if (!this.isReviewing)`), la copia di lavoro è profonda e `endReview()` rimette l'originale. Il difetto era negli script di verifica: sette di essi premevano `correctMotivation + 1`, cioè l'indice nei dati, e con l'ordine derivato di G03 sceglievano un'altra motivazione — il rapporto usciva parziale e `smoke:final-modes` falliva | `DecisionScene.ts` espone l'ordine di presentazione (`get motivationSlots`), `scripts/smoke/lib-decision.mjs` ha il nuovo `motivationKey(page)` che lo legge dalla scena viva (funziona anche sul pacchetto compilato) e gli otto script lo usano. In più `final-modes-smoke.mjs` ora gira su **tutte e sette** le lingue (`PLAYABLE_LANGUAGES` invece di `['it','en','fr']`) e non cerca più i pulsanti con espressioni regolari che contenevano solo italiano, inglese e francese | `tests/saveContinuity.test.ts` (10 controlli): il cambio lingua lascia invariato tutto il resto del salvataggio in tutte e 7 le lingue, gli identificativi non sono tradotti, la bozza sopravvive, il Ripasso seleziona esattamente i fascicoli chiusi male e si dichiara indisponibile quando non ce n'è. Guardia aggiuntiva in `tests/motivationShortcuts.test.ts`: nessuno script preme più l'indice nei dati. Typecheck pulito, 1837 test verdi | corretto da ritestare | `smoke:final-modes` su 28 percorsi modalità–lingua è in esecuzione; l'esito va riportato qui. Il percorso completo in browser (gioca, ricarica, cambia lingua, entra ed esci dal Ripasso) resta provato da quello script, non da unit test |
| G08 | P1 | primo accesso | da verificare | — | — | da fare | — |
| G09 | P1 | discussione e feedback | da verificare | — | — | da fare | — |
| G10 | P1 | accessibilità | da verificare | — | — | da fare | — |

### Fascicoli

| ID | Caso | Verifica da chiudere | Stato |
|---|---|---|---|
| AX-031 | `case_scoring` | metodo: utilità dichiarata, dati usati, conseguenze | da fare |
| AX-047 | `case_lavoro` | premessa CV e registri di convalida umana | da fare |
| AX-052 | `case_media` | autore, etichettatura, verificabilità del falso | da fare |
| AX-063 | `case_scuola` | l'introduzione non deve risolvere il caso | da fare |
| AX-071 | `case_ospedale` | medie e sottogruppi, costo della sospensione | da fare |
| AX-088 | `case_biometria` | titoli che anticipano la regola | da fare |
| AX-102 | `case_credito` | pertinenza del confronto, differenza con AX-031 | da fare |
| AX-115 | `case_chatbot` | informazione all'utente contro intervento umano | da fare |
| AX-121 | `case_procurement` | quale decisione supporta il sistema acquistato | da fare |
| AX-128 | `case_edtech` | benefici e rischi del supporto precoce | da fare |
| AX-134 | `case_gpai` | modello, sistema e decisione concreta | da fare |
| AX-141 | `case_predpol` | circolo previsioni–controlli, ordine di blocco | da fare |
| AX-152 | `case_frodi` | benefici e falsi positivi insieme, esito parziale | da fare |
| AX-163 | `case_bias` | condizioni e garanzie dell'audit verificabili | da fare |

## Sito

| ID | Priorità | Ambito | Problema riprodotto | Modifica e file | Prova di accettazione | Stato | Residuo |
|---|---|---|---|---|---|---|---|
| S01 | P1 | sorgenti e pagine | da verificare | — | — | da fare | — |
| S02 | P1 | primo incontro | da verificare | — | — | da fare | — |
| S03 | P1 | uso didattico | da verificare | — | — | da fare | — |
| S04 | **P0** | privacy e accuratezza | da verificare | — | — | da fare | — |
| S05 | P1 | navigazione e indicizzazione | da verificare | — | — | da fare | — |

## Revisione linguistica

| ID | Priorità | Ambito | Problema riprodotto | Modifica e file | Prova di accettazione | Stato | Residuo |
|---|---|---|---|---|---|---|---|
| L01 | P1 | 7 lingue | da verificare | — | — | da fare | — |
| L02 | P1 | glossario e terminologia UE | da verificare | — | — | da fare | — |

## Ricontrollo

| ID | Ambito | Stato | Note |
|---|---|---|---|
| Q01 | copertura reale degli script | da fare | da ispezionare `final-modes-smoke.mjs` e `final-routes-smoke.mjs` |
| Q02 | rigenerazione pulita | da fare | `npm ci` non ancora eseguito in questa sessione |
| Q03 | test funzionali | da fare | — |
| Q04 | partita dal primo accesso | da fare | — |
| Q05 | prove visive e negative | da fare | — |
| Q06 | secondo passaggio da revisore | da fare | — |
