# Verifica finale · versione candidata locale

*Documento di lavoro interno. Non fa parte della build pubblica e non va allegato alla candidatura.*

Ramo: `candidatura/play4change-2027` · base `93874b3` (`main` pubblicato) · Node `v22.23.5` · nessun push, nessun tag, nessun deploy, nessun dato di produzione toccato.

---

## 1. Esito

**GO per la versione candidata locale, con riserve non bloccanti.**

I difetti P0 sono chiusi e ciascuno ha una prova che **è stata vista fallire**: la correzione è stata annullata una per una e il test corrispondente è diventato rosso (13 famiglie su 14; G10 è dimostrabile solo dallo smoke visivo, che infatti l'aveva trovato). La copertura dichiarata è documentata riga per riga in `COPERTURA.csv`: 98 percorsi fascicolo–lingua, 28 modalità–lingua, 259 pagine pubbliche, tutti PASS, nessuna riga «non eseguito». Non restano regressioni bloccanti.

Restano otto riserve non bloccanti, elencate al § 3 e dettagliate in `RELEASE_CANDIDATE.md` § 4: la più sostanziale è che gli indicatori della città si muovono allo stesso modo in tutti e quattordici i fascicoli — un rilievo esterno che i dati confermano e che non è stato corretto perché toccare punteggio e finali è una modifica strutturale, rinviata per scelta dell'autore.

**La decisione di pubblicare e di inviare la candidatura resta all'autore.** Da qui non è stato fatto alcun push, tag o deploy.

---

## 2. Che cosa è cambiato, e perché

Nove difetti chiusi, ciascuno con una prova che fallisce se torna indietro. In ordine di gravità.

### Il gioco diceva quali prove erano decisive prima che decidessi (G01 · P0)

In 14 fascicoli su 14 i due indizi marcati `decisive` coincidono con `relevantClues`: sono le prove su cui la classificazione regge o cade. Il gioco le indicava **prima della firma** in tre punti: il distintivo «PROVA DECISIVA» sulla scheda appena aperta, il messaggio di citazione «Citato «X» — prova decisiva», e la riga «Funzione: prova decisiva» nell'aiuto facoltativo di confronto. Chi apriva le schede leggeva la risposta invece di costruirla.

Ora la scheda mostra fonte e contenuto, la citazione conferma solo di aver citato, il confronto mostra i due documenti. Il giudizio dell'autore arriva nel rapporto, dopo la firma.

### La motivazione giusta si riconosceva dalla forma (G02 e G03 · P0)

Due scorciatoie cieche funzionavano meglio del ragionamento:

* **la più lunga.** In 98 combinazioni caso–lingua su 98 la motivazione attesa era l'unica più lunga: mediana 1,75 volte la migliore alternativa, punta 3,25. Chi sceglieva sempre il paragrafo più lungo chiudeva correttamente tutti e quattordici i fascicoli, in tutte e sette le lingue.
* **la posizione.** L'attesa stava all'indice 1 in sette fascicoli su quattordici: premere sempre «2» ne chiudeva metà, il doppio di quanto dia il caso.

Riscritte le alternative di tutti e quattordici i fascicoli in tutte e sette le lingue (133 stringhe), con un'alternativa più lunga dell'attesa in ogni combinazione: nessuna motivazione attesa è stata accorciata. L'ordine di presentazione è stato separato dall'ordine dei dati, e l'attesa ruota fra le tre posizioni (5/5/4 sui quattordici fascicoli), mentre gli indici salvati nelle bozze restano quelli dei dati.

Misura dopo: più lunga 0/98, più corta 24/98 (24%), premi sempre 1/2/3 = 36%/36%/29%. Con tre opzioni il caso dà il 33%: nessuna scorciatoia batte più il caso.

### L'esito sul territorio non seguiva la misura impartita (G04 · P0)

Il testo dell'esito era scelto dalla qualità complessiva del rapporto. Una decisione **parziale** riceveva quindi l'esito di una decisione giusta: su AX-031 lo stesso schermo diceva «Il sistema viene disattivato» sopra la nota investigativa che diceva «andava bloccato». E l'effetto cambiava anche per la motivazione scelta e per i reperti citati, che sul territorio non producono nulla.

Ora l'effetto segue la misura, in tre vie distinte e tutte vere: misura corretta, sistema spento quando andava governato, misura che mitiga senza fermare. Dopo una sospensione la storia non estende più il sistema ad altri uffici.

### Due etichette descrivevano lo stesso soggetto responsabile (G05 · P0)

«Deployer (chi lo usa)» e «Autorità pubblica utilizzatrice» descrivono lo stesso attore in tredici fascicoli su quattordici, perché chi usa il sistema è un ente pubblico. La soluzione attesa però alternava le due voci senza una regola apprendibile: lo stesso Comune era «autorita» in AX-031 e «deployer» in AX-115. Una lettura corretta veniva contata come errore a testa o croce, e l'errore pesava sull'esito.

Il confronto ora riconosce le due voci come la stessa posizione giuridica. **Nessuna soluzione è stata cambiata.**

### Il fallimento del consenso spariva dal pannello (G06 · P0)

Le vie di errore del registro di sessione erano corrette: nessun invio prima del consenso, nessuna conferma fittizia, nessun blocco della partita. Il pannello però appendeva «Operazione non confermata» al testo di stato dopo l'ultimo aggiornamento, e il primo evento di stato lo cancellava: restava scritto «Registro disattivato», senza traccia del tentativo fallito.

### Sette script di verifica premevano l'indice sbagliato (G07 · P0)

I salvataggi erano a posto. A essere rotti, dopo la correzione di G03, erano gli script: premevano `correctMotivation + 1`, cioè l'indice nei dati, e sceglievano un'altra motivazione. Il rapporto usciva parziale e `smoke:final-modes` falliva. Ora il tasto si chiede alla scena viva, così funziona anche sul pacchetto compilato.

### La mappa chiamava gli esiti con nomi suoi (G09 · P1)

Un fascicolo chiuso in parte portava «[ CASO CHIUSO ]», la stessa riga di uno chiuso bene; uno chiuso male portava «NON CONFORME» mentre lo stato visivo diceva «contestabile». Il rapporto li chiamava «PARZIALMENTE CONFORME» e «CONTESTABILE». Ora il nome è uno solo, letto dal rapporto firmato.

### Il riepilogo di release smentiva la sezione sui dati (S04 · P0)

Il README italiano diceva «nessun backend» e «nessuna chiamata di rete» mentre la sezione sui dati descriveva il registro facoltativo su Cloudflare. Ora sei righe distinguono account e profilazione, salvataggi locali, statistiche aggregate, registro di sessione con la sua finestra di conservazione, backend e chiamate di rete.

### Nomi propri tradotti e portoghese brasiliano (L01 e L02 · P1)

La traduzione automatica dei dizionari editoriali aveva tradotto anche ciò che non è lingua: `TypeScript` → «TipoScript» in spagnolo e portoghese, il motore `Phaser` → «el motor de Fase», `Vite build` → «Bouwen van vite», la rivista `Videogiochi italiani` → «Vidéogiochi italiani», e la **Media & Learning Association** — un'organizzazione reale che ha scritto di NO AI ACT — in «Association des médias et de l'apprentissage» e «Associação de Mídia e Aprendizagem». In una candidatura, il nome di chi ha scritto di te non è una stringa da tradurre.

Il dizionario editoriale portoghese era inoltre in variante brasiliana su 37 pagine: 54 stringhe riscritte in portoghese europeo. Il dizionario del gioco era già corretto.

---

## 3. Che cosa resta aperto

Elenco completo, con gravità e motivo, in `RELEASE_CANDIDATE.md` § 4. In breve:

* **gli indicatori della città sono uniformi** per tutti i quattordici fascicoli (rilievo Deliyannis, confermato nei dati): cambiarli è una modifica al punteggio e ai finali, rinviata per scelta;
* **la terminologia non è stata riletta su EUR-Lex**, che la rete di questa sessione rifiuta: serve una verifica umana;
* **nessuna revisione madrelingua** di tedesco, spagnolo, portoghese e olandese;
* **mobile e tastiera** sono provati su tre lingue su sette;
* **«Come funziona» non elenca le quattro modalità** (lo fa il press kit);
* **nessuna pagina 404 personalizzata**;
* **nessuna misura di efficacia didattica**, come il sito stesso dichiara.

---

## 4. Limiti di questa verifica

* **Nessuna verifica sul sito pubblico.** La rete di questa sessione rifiuta il dominio: tutto ciò che è scritto qui riguarda la copia locale. Una versione già online non è una versione verificata.
* **`eur-lex.europa.eu` non è raggiungibile** (403 dal proxy): la terminologia non è stata riletta sul testo ufficiale e la citazione dell'art. 3 punto 4 usata in G05 va confermata da una persona.
* **Nessuna revisione madrelingua.** Le cinque lingue più recenti (de, es, pt, nl) e le stringhe nuove in tutte e sette sono opera di questa sessione, senza revisione umana.
* **Nessuna misura di efficacia didattica.** Niente in questo documento riguarda l'apprendimento: solo il funzionamento.
