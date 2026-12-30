# CHANGELOG — NO AI ACT

## [Non rilasciato]

- Statistiche aggregate: quattro categorie di contesto (tipo di dispositivo,
  sistema operativo, famiglia di browser, paese della connessione) ricavate dal
  collector dalle intestazioni che il browser invia da sé, senza alcuna lettura
  dal terminale e senza conservare User-Agent o indirizzo IP.
- Dashboard privata: nuova sezione «Dispositivi e contesto», con i limiti di
  lettura dichiarati accanto ai grafici.
- Migrazione D1 `0009_device_dimensions.sql` e interruttore `DEVICE_PROFILE`,
  spento finché la migrazione non è applicata. Informativa statistiche aggiornata
  nelle sette lingue.
- Statistiche aggregate: l'adapter di produzione inviava 12 eventi su 34 e, per i
  casi completati, scartava esito, durata e uso degli aiuti. La dashboard mostrava
  perciò `n.d.` su aiuti, errori di citazione, esiti, decisioni inviate, durate e
  sull'intera sezione didattica — per costruzione, non per assenza di giocatori.
  Ora l'adapter mappa trenta nomi di evento, sempre come conteggi aggregati di vocabolari chiusi,
  con la stessa soglia 10, la stessa finestra di 90 giorni e nessun identificatore.
- `interface_error` e `accessibility_used` erano nello schema, nell'allowlist e
  nella dashboard ma nessuno li emetteva: ora sono collegati ai fallimenti dello
  storage, agli errori non gestiti, alla perdita del contesto WebGL e alle quattro
  impostazioni di accessibilità.
- Contesto didattico (difficoltà, percorso, pubblico, budget di minuti dichiarato)
  fra le dimensioni aggregate, su un solo evento per non moltiplicare le celle.
  Nuovi segnali di primo utilizzo e di attrito: tempo fino al primo caso,
  abbandoni immediati senza alcuna azione, schermate chiuse sotto i tre secondi.
- Report composito `case_performance`: selezionava solo i nomi canonici degli
  eventi di caso, mentre in produzione l'adapter li rinomina, e restava perciò
  vuoto proprio dove il gioco gira. Ora accetta entrambi i nomi.
- Imbuto di primo utilizzo: un gradino senza conteggio pubblicabile azzera il
  confronto invece di far paragonare due gradini non adiacenti (dashboard e
  `attrito.py`). I guasti dello storage all'avvio, prima che `main.ts` registri
  il destinatario, non si perdono più. Il ripasso dichiara il contesto didattico
  come ogni altra sessione. Le impostazioni di accessibilità si rileggono a ogni
  inizio sessione, e la pressione di Tab non conta più come loro attivazione.
- Dashboard privata: sezioni «Primo utilizzo» e «Attrito». Sette interrogazioni
  SQL salvate e due script di analisi che leggono gli export già scaricati, senza
  collegarsi al database. Informativa statistiche: dichiarate le categorie contate.
- Migrazione D1 `0010_learning_context_dimensions.sql`, da applicare **prima** di
  distribuire il client: come per la 0009, una dimensione assente dal vincolo
  `CHECK` fa fallire l'intera transazione di ingest.
- `accessibilitySetting` esce dalle combinazioni dei contatori compositi: come
  contatore marginale con soglia 10 resta un dato di prodotto, ma in tupla con
  caso, codice d'errore, fase di uscita e durata diventava più identificante di
  quanto la soglia giustifichi, e un'impostazione di accessibilità può rivelare
  una condizione di salute (art. 9 GDPR). Il dato non si perde: continua a essere
  contato per dimensione e la dashboard continua a mostrarlo.
- Lo smoke della dashboard privata era rosso da prima di queste modifiche: due
  form con gli stessi nomi di campo rendevano ambiguo il selettore e lo fermavano
  prima delle sezioni. Ora passa, e copre anche i riquadri nuovi.

## [5.2.1] — 2026-11-22

- Ripristinati doctype e metadati nella testa del documento di gioco dopo una
  regressione di serializzazione del BOM; aggiunti controlli DOM alla suite e al dist.
- Pubblicazione beta vincolata al ramo di produzione beta e all’artefatto verificato.
- Registro dettagliato, sei lingue e client precedenti V5.2.0 mantenuti; nessuna
  nuova raccolta identificativa e nessun test browser.


## [5.2.0] — 2026-11-22

- Registro delle singole sessioni con consenso 18+, testi con consenso separato,
  coda per scheda, invii idempotenti, export e cancellazione; retention di 90 giorni.
- Dashboard privata con timeline, tentativi, filtri congiunti ed export JSON/CSV.
  Corrette le etichette degli eventi storici che nascondevano i casi completati.
- Consenso, informativa, gioco, sito e note di rilascio nelle sei lingue.
  I 14 casi e le migrazioni dei salvataggi sono conservati.
- Nessuno smoke test richiesto. Nessuna ricostruzione di percorsi storici, garanzia
  di consegna completa, misura validata del pensiero critico o attivazione di Study 02.
  [Contratto e limiti](docs/v5/SESSION_JOURNAL.md).

## [5.1.0] — 2026-11-21

- Gioco completo in DE/ES/PT europeo, allineato alle sei lingue del sito: tutti i
  14 casi, percorso guidato, norme, glossario, report e testi accessibili.
- Selettore su due righe, dodici risorse docente, avvisi privacy e interfaccia beta
  tradotti; salvataggi v1/v2 e client precedenti del collector preservati.
- Note della release nelle sei lingue, URL esistenti e tag precedenti conservati.
  [Copertura, controlli e limiti](docs/v5/SIX_LANGUAGE_LOCALIZATION.md).
- Nessuno smoke test per questa release, come richiesto. Revisione bilingue umana
  e validazione educativa ancora aperte; nessun dato individuale aggiunto.

## [5.0.1] — 2026-11-21

- Guida docente e report con risorse francesi, etichette tradotte IT/EN/FR e sei collegamenti.
- Dossier metodologico completo e note V5.0.0/V5.0.1 nelle tre lingue del gioco:
  [indice multilingue](docs/v5/README.md).
- Metadati V5.0.1, archivio immagini V5.0.0 conservato con provenienza esplicita;
  contatori aggregati compatibili anche con il client V5.0.0.
- Verifiche statiche, test unitari e build; nessuna nuova esecuzione degli smoke test
  per questa correzione, come richiesto dal proprietario. Limiti nelle note di rilascio.

## [5.0.0] — 2026-11-21

- Percorso guidato specifico per tutti i 14 casi in italiano, inglese e francese:
  mediazioni nella sequenza investigativa, fonti valutabili e collegamenti spiegati.
- Ipotesi iniziale preservata, revisioni motivate e argomentazione autonoma
  fissata prima del feedback; riflessione successiva e debrief finale distinti.
- Dialoghi semantici con isolamento di mouse, touch e tastiera dalla scena;
  salvataggi v1/v2 compatibili e nessun nuovo punteggio di pensiero critico.
- Dossier metodologico con matrici A/B/C, CEPAJe, LM–GM, DigComp 3.0 e
  bibliografia europea; Study 02 locale con forme parallele e rubrica solo umana.
- Metadati, citazioni, pagine e press kit aggiornati alla V5.0.0. Le annotazioni
  del percorso guidato restano temporanee e fuori da salvataggi e telemetria.
- Verifiche e limiti: `docs/RELEASE_NOTES_v5.0.0.md` e `docs/v5/TEST_RESULTS.md`.
  Nessuna dichiarazione di efficacia educativa o validazione scientifica.

## Registro storico delle iterazioni verso la 4.0

Le voci seguenti conservano lo stato dichiarato nel momento in cui furono
scritte; lo stato attuale è descritto nella release V5 e nel README. I
laboratori sperimentali non costituiscono servizi pubblici di ricerca.

### Dashboard - gate di pubblicazione
- Stato raccolta, copertura delle celle e retention visibili senza confondere
  dati mancanti con zero o ultimo giorno disponibile con ultimo evento ricevuto.
- Grafici temporali e proiezioni con tabelle; logout locale revoca la sessione.
- Pipeline analytics locale riconciliata e gate cloud/privacy documentati in
  docs/DASHBOARD_RELEASE_GATE_4_0.md. Raccolta OFF, nessun deploy.

### Player Insights - laboratorio sperimentale
- Palette coerente con il sito e nuova vista predittiva sui contatori aggregati.
- Cinque baseline confrontate tramite MAE temporale; nessuna imputazione a zero
  delle celle mancanti, nessuna previsione individuale o attivazione analytics.
- Login locale esplicito con sessione in memoria per browser senza dialogo Basic.
- Metodi e limiti in docs/PREDICTIVE_LAB_4_0.md.

### Beta e infrastruttura unificata 4.0 - non pubblicata
- Build beta separata IT/EN/FR con banner, noindex e feedback solo locale.
- Salvataggi beta isolati senza modificare lo schema o importare dati stabili.
- Configurazioni Pages, Worker Insights e D1 riutilizzati; controlli hostname
  separano amministrazione e futuro collector sul dominio beta. Raccolta OFF.
- Inventario cloud in sola lettura, istruzioni operative/privacy e rollback in
  docs/BETA_INFRASTRUCTURE_4_0.md; nessun deploy o modifica alla produzione.
- 1378 test passati, smoke beta/Insights/D1 locale e regressione build stabile.

### Final QA 4.0 - solo candidata locale
- Corretto l'ordine Sorpresa: avvio coerente con l'anteprima, senza nuova estrazione.
- Il primo briefing rispetta il piano scelto anche da tastiera; Libera apre la mappa.
- Nuovo smoke delle quattro modalita nelle tre lingue e diario incrementale del
  gate generale, senza ridurre le asserzioni o la matrice responsive.
- Protocollo umano completato con obiettivo/scelta modalita, scheda uniforme e
  istruzioni NVDA/VoiceOver; nessun risultato umano o assistivo inventato.
- Esiti e limiti nel rapporto docs/FINAL_QA_4_0.md. Analytics remoto OFF;
  nessun push, merge, deploy o attivazione Cloudflare.
- Gate generale completato anche sulla build corretta (12/12), 36 profili IT/EN/FR,
  1371 test, 42 percorsi casi e 107 route pubbliche locali verificati. GO per
  playtest controllati; invio stampa/pubblicazione e telemetria reale NO-GO.

### Sprint C - candidata locale e validazione
- Nuova matrice 14 casi x IT/EN/FR con firma, debrief, conseguenze e ripristino,
  pipeline contro D1 locale e verifiche mirate di focus/breakpoint.
- Corretti snapshot filtri/CSV, segnalazione retention parziale, ricerca desktop
  e semantica delle finestre modali al cambio di presentazione.
- Report con stato delle componenti e limiti, release notes, pre-deploy, rollback,
  protocollo e sei schede umane vuote. Nessuna attestazione di conformita o
  efficacia; gate complessivo e playtest umano ancora da completare.
- Raccolta remota disattivata, nessun deploy o attivazione Cloudflare.

### Sprint Analytics B 4.0 (solo ambiente di test)
- Backend Workers/D1 separato dal gioco; schema Sprint A riutilizzato, quote,
  deduplicazione transazionale dei batch, contatori marginali e retention 90 giorni.
- Dashboard privata Player Insights con autenticazione, dati sintetici locali,
  confronti descrittivi, denominatori espliciti e CSV aggregato protetto.
- Configurazione fail-closed: raccolta disattivata, asset autenticati, nessun
  account Cloudflare modificato. Ponte client non importato dal gioco.
- Test unitari, smoke browser responsive e smoke reali workerd/D1 locali;
  documentazione sicurezza, privacy e autorizzazioni in docs/PLAYER_INSIGHTS_4_0.md.

### Sprint Analytics A 4.0 (revisione locale)
- AnalyticsSystem riutilizzato con schema versionato, vocabolari chiusi,
  contatori aggregati limitati in memoria e nessun identificatore persistente.
- Avvii/riprese, tentativi, reperti, firma, aiuti, tutorial, debrief e ripasso
  strumentati; alias case_result deduplicato nel completamento canonico.
- Provider remoto bloccato anche con le vecchie variabili di configurazione;
  nessun flush automatico. /play/ non carica piu il beacon Cloudflare.
- Test su privacy, duplicazioni, offline, DNT e flussi UI IT/EN/FR;
  catalogo, metriche e rischi in docs/PLAYER_TELEMETRY_4_0.md.

### Sprint Mobile UX 4.0 (revisione locale)
- Presentazione adattiva HTML per schermi compatti: testo leggibile, scorrimento
  verticale e target touch da 48px; desktop Phaser conservato.
- Documenti, citazioni, mappa e motivazioni collegati alle stesse azioni del
  gioco. Guida, confronto, rapporto, debrief e ripasso disponibili a tocco.
- Focus dei pannelli, nomi accessibili, contenuti delle norme e ricerca archivio
  completati; metadati probatori e avvisi disponibili anche nella vista mobile.
- IT/EN/FR, verifiche di rotazione e testo al 200%, nuovi smoke nel gate.
  Nessuna modifica a casi, valutazione, schema dei salvataggi o analytics.
- Diagnosi, confronti, verifiche e limiti in `docs/MOBILE_UX_4_0_REVIEW.md`.

### Sprint Gameplay 4.0 (revisione locale)
- Guida contestuale del primo fascicolo del Turno, ignorabile e richiamabile,
  nelle tre lingue. Riusa apertura, citazione, confronto e firma esistenti.
- Riepilogo con spiegazione dei cinque elementi valutati; nessun nuovo punteggio.
- Conseguenze con valori prima/dopo e variazioni effettive, anche nel reading layer.
- Debrief in due viste: rilievo/prove decisive e norma/riflessione. Collegamento
  al ripasso esistente, eseguito in memoria senza sovrascrivere i rapporti originali.
- Modalita descritte per obiettivo, assistenza e conclusione; durata esplicitamente
  stimata. Nessuna modifica ai casi, alla matrice legale o allo schema v2.
- Eventi UX sul bus interno, senza nuove trasmissioni. Protocollo di playtest
  con sei partecipanti e verifiche documentate in `docs/GAMEPLAY_4_0_REVIEW.md`.

### Added
- **Lingua francese.** Il gioco è giocabile integralmente in français : dizionario
  completo (1 408 stringhe), quattordici dossiers verificati uno per uno dalla
  carte civique alla fiche normative, selezione della lingua a tre pulsanti.
  Le prime tredici pagine sintetiche sono in `src/site/fr-content.mjs`;
  altre 24 traduzioni integrali dei blocchi principali sono in `src/site/fr/`.
  Generazione: `npm run site:fr`. Totale: 37 pagine FR, ancora senza deploy.
- **`docs/GLOSSAIRE_FR.md`** — terminologia dalla versione ufficiale francese del
  regolamento, separata dal vocabolario della finzione, con quattro passaggi
  **segnalati e non tradotti** là dove una traduzione autorevole andava inventata.
- **Inventario pubblico: 70 → 83 → 107 rotte** (33 IT + 37 EN + 37 FR), con
  sitemap francese e hreflang reciproci. Le quattro coppie EN/FR senza pagina
  italiana mantengono EN come x-default.
- Controlli sulle traduzioni integrali (copertura, hash fonte, struttura,
  riferimenti e navigazione), smoke delle 37 pagine FR desktop/mobile e
  persistenza linguistica; due percorsi FR nello smoke del linguaggio visivo.
- `docs/FR_LOCALIZATION_REVIEW.md`, piani operativi Gameplay/Analytics e
  riscontro circoscritto dei quattro punti normativi in `GLOSSAIRE_FR.md`.

### Fixed
- Pulsante del reading layer e lingua del documento aggiornati dopo caricamento
  o cambio della lingua; avviso mobile capace di riconoscere il francese salvato.
- Inventari di build/verifica estesi anche alle quattro coppie EN/FR; collegamenti
  assoluti conteggiati correttamente nell'audit e in site-insight.
- `tests/localizationParity.test.ts` — chiavi rimaste nella lingua di partenza,
  stringhe vuote, e collegamenti che portano fuori dalla propria lingua.

### Changed
- **Il cambio lingua non è più un ciclo.** Con due lingue `nextLanguage` era un
  interruttore; alla terza diventava «premi finché non indovini». Ora è una
  selezione: un pulsante per lingua, una pressione, etichetta propria
  (endonimo) leggibile da uno screen reader.
- `scripts/diag/play-case.mjs` legge il numero di reperti invece di pretenderne
  tre, e sa rispondere alla scena incidente. Senza questo, sei dossiers su
  quattordici risultavano rotti — in italiano come in francese.
- Nove test che fissavano due lingue sono stati **derivati**: elenco delle
  lingue, figli del sitemap index, direttive di robots.txt, conteggi per lingua,
  `og:locale` e alternates. Erano diventati rossi su un cambiamento voluto.

### Tooling
- **graphify** (Apache-2.0, `graphifyy` su PyPI) installato come strumento di
  sviluppo: mappa il repository in un grafo interrogabile con tree-sitter,
  **senza chiamare alcun modello** nel percorso che usiamo. Comandi:
  `npm run graph:install`, `graph:update`, `graph:ask`. Documentato in
  `docs/STRUMENTO_GRAPHIFY.md`.
  Prima misura: 2655 nodi, 5995 archi, 166 comunità su 296 file; il nodo più
  connesso è `L()` con 125 archi, cioè l'i18n è lo snodo architetturale.
- `tests/toolArtifacts.test.ts` — gli artefatti degli strumenti di sviluppo
  restano fuori dal repository e dal `dist`, e nessun host nuovo entra in
  `runtimeHostAllowlist`. Nasce perché `graphify-out/graph.html` carica
  vis-network da unpkg.com: innocuo nel repository, rottura di una promessa
  pubblica se finisse nel sito.

### Known limitations
- **Le prime tredici pagine francesi restano sintetiche.** Tutte le 37 rotte EN
  hanno ora un equivalente FR, ma la parita editoriale integrale delle prime
  tredici non e dichiarata. Le 24 nuove pagine mantengono il contenuto principale
  completo; stato e limiti in `docs/FR_LOCALIZATION_REVIEW.md`.
- **Non esiste un'immagine social francese**: le pagine riusano quelle per
  categoria, che non contengono testo di lingua. Una copertina francese va
  disegnata.
- Il rimando al dottorato resta alla pagina **inglese** dell'ateneo, che non
  pubblica una versione francese.

### Changed
- **Licenze, dalla versione successiva a v2.0.0**: il codice passa da MIT a
  **GPL-3.0-or-later**, i contenuti narrativi e didattici da CC BY 4.0 a
  **CC BY-SA 4.0**. Entrambe sono copyleft: chi modifica e ridistribuisce deve
  mantenere aperto il risultato, e nessuno può includere questo lavoro in un
  prodotto proprietario chiuso. Uso, gioco e adozione in aula restano liberi e
  senza obblighi.
- Il testo integrale della GPL è in `LICENSES/GPL-3.0.txt` e viene copiato nella
  build distribuita, come richiesto dalla licenza stessa.
- **Le versioni fino a v2.0.0 compresa restano MIT + CC BY 4.0.** I diritti già
  concessi su quelle versioni non sono revocati e non possono esserlo: chi ne ha
  ottenuto una copia continua a poterla usare a quelle condizioni.
- Copyright intestato a Matteo Angeloni, autore unico secondo la cronologia del
  repository, al posto dell'entità collettiva "NO AI ACT project contributors".

## [2.0.0] — 2026-07-18

Release "research-grade": vedi `docs/RELEASE_NOTES_v2.0.0.md` per il dettaglio.

### Added
- Modello di apprendimento tipizzato + matrice legale machine-readable; capitoli tematici; autocontrollo locale facoltativo; fiducia e riflessione metacognitiva.
- 2 nuovi casi (polizia predittiva vietata; punteggio antifrode welfare ad alto rischio) → 13 casi totali, con dossier di progettazione.
- Strato di lettura semantico sincronizzato con Phaser + percorso completo da tastiera + keyboard smoke; fallback dichiarato del mobile guard.
- Infrastruttura di citazione (CITATION.cff, come citare, ricerca e metodologia, press kit); 4 nuove coppie di pagine tematiche IT/EN (56 URL pubblici); audit SEO come gate CI; runbook Search Console.

### Changed
- Schema salvataggi v2 (`no-ai-act-save-v2`) con migrazione esplicita e testata dai salvataggi 1.x (chiave v1 conservata come snapshot).
- Punteggio e soluzioni 1.x invariati (fixture golden estese a 13 casi).

## [Unreleased]

### Added
- Landing pubblica bilingue (IT su `/`, EN su `/en/`) come livello di
  presentazione SEO/GEO sopra al gioco, costruita come pagine statiche dal
  build Vite multipagina.
- Il gioco Phaser è ora servito da `/play/` (comportamento invariato).
- SEO multilingua: `canonical`, `hreflang` (it/en/x-default), meta description e
  Open Graph su entrambe le landing.
- Dati strutturati schema.org (`WebSite`, `SoftwareApplication`,
  `LearningResource`, `FAQPage`) su entrambe le landing.
- File statici per crawler e motori AI: `public/robots.txt`,
  `public/sitemap.xml`, `public/llms.txt`.
- Documenti AI-readable: `docs/NO_AI_ACT_PROJECT_BRIEF.md`,
  `docs/TEACHER_QUICK_START.md`, `docs/LEGAL_DISCLAIMER.md`.
- Popup di playtest tramite form esterno Tally (modale) sulle landing, senza
  backend e senza dati personali obbligatori.
- Stile "dossier investigativo" per le landing (`src/styles/landing.css`), solo
  font di sistema.

### Polish (post-launch)
- Micro-animazioni CSS sobrie sulle landing (entrata hero, hover su card e casi,
  glow su CTA), tutte solo CSS.
- Rispetto di `prefers-reduced-motion`: in `reduce` animazioni, transizioni,
  transform e smooth scroll sono disattivati.
- Credit autore nel footer IT/EN ("Ideato e sviluppato da Matteo Angeloni" /
  "Designed and developed by Matteo Angeloni").
- Sezione disclaimer resa pulita e intenzionale (rimossa l'inclinazione del
  riquadro "timbro").
- Handoff lingua dalla landing al gioco: `/play/?lang=it` apre in italiano,
  `/play/?lang=en` in inglese; `/play/` senza query resta invariato. La query è
  validata e instradata nel sistema i18n esistente, senza dati personali.

### Analytics
- Aggiunto Cloudflare Web Analytics (statistiche aggregate, privacy-friendly,
  senza cookie e senza dati personali) sulle pagine pubbliche IT/EN e su `/play/`
  come solo pageview. Lo script è inserito nell'HTML, fuori dal codice Phaser.
- Nessun evento di gameplay, nessuna risposta/caso/decisione/report/progresso/
  export viene tracciato o inviato. Niente Google Analytics, niente advertising
  pixel, niente cookie banner. Tally invariato.
- Testo privacy delle landing aggiornato per citare Cloudflare Web Analytics e
  distinguere le statistiche aggregate sulle pagine dal fatto che il gioco non
  invia risultati o report a server esterni.

### Notes
- Nessun nuovo caso, nessuna modifica di gameplay o di logica di valutazione.
- Nessun backend, nessun account, nessun dato personale: il popup di feedback è
  un form esterno e non salva dati nel repository.
- Nessun version bump: la landing è un livello di presentazione, non una release
  di gioco.

## [0.6.0] - 2026-06-21

Advanced Case Pack: da 7 a 11 casi. Nessun backend/account/dashboard, nessun
dato personale; compatibile con i salvataggi v0.5. Nessuna modifica di gameplay
o di logica di valutazione.

### Added
- Advanced Case Pack: 4 nuovi casi giocabili.
- Caso chatbot pubblico: "Lo sportello che risponde sempre".
- Caso procurement AI: "La gara opaca".
- Caso piattaforma educativa adattiva: "La classe profilata".
- Caso GPAI / modello generativo: "Il modello tuttofare".
- Nuovo percorso/missione "Casi avanzati" (~75–90 min).
- Nuove voci di glossario (chatbot pubblico, procurement AI, GPAI, EdTech
  adattiva, documentazione tecnica, lock-in, data governance, escalation umana).
- Learning card per i 4 nuovi casi.
- Supporto del fascicolo città ai nuovi casi.

### Improved
- Copertura più ampia di scenari di governance vicini all'AI Act.
- Trattamento più forte di contesto d'uso, responsabilità del deployer,
  documentazione, supervisione umana e contestabilità.
- Documentazione di debrief/playtest per i casi avanzati.

### Privacy
- Nessun backend.
- Nessun account.
- Nessuna dashboard classe.
- Nessuna raccolta di dati personali.
- L'export docente resta locale e anonimo.
- Analytics remoti off di default.

### Tests / Validation
- Suite test ampliata da 138 a 148.
- Typecheck e build verdi.
- Smoke headless (Chromium reale) verificata per la PR v0.6.
- Deploy GitHub Pages verde.

### Notes
- La v0.6.0 resta una simulazione didattica, non consulenza legale.
- Review giuridica terza raccomandata prima di un uso istituzionale/pubblico
  formale.
- I casi GPAI, chatbot, EdTech e procurement sono volutamente inquadrati per
  contesto d'uso, non come divieto generalizzato.

## [0.5.0] - 2026-06-20

Investigation & Learning Layer. Nessun nuovo caso, nessun cambiamento di
gameplay o di logica di valutazione. Compatibile con i salvataggi v0.4.

### Added
- Investigation & Learning Layer.
- Tassonomia tipizzata delle fragilità decisionali (`DecisionIssueType`),
  derivata dalla logica di valutazione esistente.
- Analisi della decisione nel rapporto ispettivo (perché regge / è contestabile
  / parziale / non conforme, con il punto debole specifico).
- Schede didattiche per tutti i 7 casi (cosa insegna, errore tipico, domanda di
  discussione, concetti AI Act, segnale di comprensione, uso in aula), IT/EN.
- Reperti più investigativi: micro-tag di funzione (minimizza, prova decisiva,
  effetto concreto, contesto) per i casi lavoro, ospedale e credito.
- Fascicolo città: effetti sistemici qualitativi (fiducia pubblica, diritti
  fondamentali, opacità amministrativa, rischio contenzioso, efficienza dei
  servizi), derivati dagli esiti — tendenze, non punteggi.
- Glossario operativo: 13 voci consultabili dall'archivio, IT/EN, con casi
  collegati e cautele "non significa che…".
- Export docente migliorato (locale): fragilità tipizzate, concetti AI Act
  emersi e fascicolo città nel `.txt`.

### Improved
- Utilità del debrief docente (locale, anonimo).
- Leggibilità dei reperti e interpretazione di fonti e contraddizioni.
- Contenuto dell'export sicuro per la privacy (il `.json` resta privo di dati
  personali).
- Documentazione per l'uso in aula e per i playtest.

### Fixed
- Rimosso il 404 benigno su `/favicon.ico` con un favicon SVG bundlato
  (`<link rel="icon">` nello shell HTML).

### Privacy
- Nessun backend.
- Nessun account.
- Nessuna dashboard classe.
- Nessuna raccolta di dati personali.
- L'export docente resta locale e anonimo.

### Notes
- La v0.5.0 resta una simulazione didattica, non una consulenza legale.
- Review giuridica terza raccomandata prima di un uso istituzionale/pubblico
  formale.

### Tests
- 108 → 138 test (tassonomia, fascicolo città, schede, glossario, export).

## v0.4.0 — Progressione, difficoltà e caso credito/welfare

- **Caso 7 — Il credito civico / Civic Credit**: caso-specchio sul confine tra
  social scoring vietato (art. 5), welfare predittivo ad alto rischio
  (Allegato III) e valutazione di affidabilità economica. 6 reperti con
  etichette-fonte, classificazione corretta "pratica vietata" motivata
  sull'aggregazione di comportamenti sociali e l'accesso a servizi essenziali.
- **Difficoltà selezionabili** (base / standard / expert): la modalità *base* è
  più indulgente (perdona i vizi lievi di fondamento, mostra un suggerimento
  mirato dopo un errore); *standard* (default) ed *expert* mantengono la
  severità storica. Salvata localmente.
- **Missioni/percorsi** (demo / laboratorio / completo / avanzato): durate e
  obiettivi consigliati, casi evidenziati sulla mappa con "★ CONSIGLIATO".
  Nessun blocco artificiale dei casi; default sicuro = percorso completo.
- **Meccanica investigativa**: etichette-fonte sui reperti (amministrativa,
  tecnica, vendor, reclamo, pubblica, log, interna) + riga "Prove decisive"
  nel rapporto.
- **Modalità docente**: il debrief locale ora riporta missione, difficoltà e
  una nota privacy esplicita. Export .txt/.json invariato — nessun dato personale.
- **Mobile guard**: overlay DOM per smartphone in portrait (IT/EN), nasce e
  scompare con l'orientamento; non tocca il canvas né il desktop.
- Test: 88 → 108 (difficoltà, missioni, caso 7, mobile guard, parità i18n).

## v0.3.0 — Rapporto ispettivo e modalità docente

- **Rapporto ispettivo**: la decisione diventa un atto motivato in 4 passi
  (classificazione → misura → soggetto responsabile → motivazione predefinita)
  fondato sui reperti citati; esito a 4 livelli: CONFORME / PARZIALMENTE
  CONFORME / CONTESTABILE / NON CONFORME, con documento timbrato.
- **Regola didattica**: una decisione corretta ma motivata male (prove non
  pertinenti, soggetto errato, motivazione debole) è CONTESTABILE, mai
  conforme; l'eccesso di cautela non è mai NON CONFORME.
- **Soggetto responsabile**: provider / deployer / autorità pubblica /
  responsabile umano designato / fornitore esterno, con soggetto pieno e
  parziale per caso.
- **Feedback tipizzato**: 7 tipi di errore, un rilievo dominante e max 2
  rilievi secondari nel rapporto.
- **Modalità docente**: debrief locale a fine partita (esiti, rilievi, norme,
  indicatori, tempo, 3 domande di discussione) con export .txt/.json e stampa;
  nessun dato personale, nessuna rete.
- **Eventi imprevisti** (3): telex urgenti su Lavoro, Ospedale e Media Center
  con tre risposte e piccoli effetti sugli indicatori, protocollati nel rapporto.
- **Norme consultabili** durante la decisione (overlay in sola lettura).
- **Accessibilità**: scala colore invertita per "Controllo sociale" (alto =
  allarme); scorciatoie 1–3/1–5/1–7 estese ai nuovi passi.
- Test: 67 → 85+ (matrice esiti rapporto, debrief senza dati personali,
  parità i18n sui nuovi testi, delta eventi).

## v0.2.0 — Multilingua, musica, casi completi

- Localizzazione IT/EN completa (sistema i18n tipato), selettore in menu.
- Musica procedurale Web Audio per livello con crossfade e volume dedicato.
- Casi 5 (Ospedale Predittivo) e 6 (Sorveglianza Urbana) giocabili — 6/6.
- Meccanica di citazione dei reperti (≥2) con effetto sull'esito.
- Analytics privacy-by-design opzionale (off in produzione di default).
- Credits in-game essenziali; doppia licenza MIT + CC BY 4.0 con notice
  distribuiti nella build.

## v0.1.0 — Vertical slice

- 4 casi giocabili, carte norma, indicatori, 3 finali, salvataggio locale,
  asset 100% procedurali, accessibilità di base, licenze tracciate.
