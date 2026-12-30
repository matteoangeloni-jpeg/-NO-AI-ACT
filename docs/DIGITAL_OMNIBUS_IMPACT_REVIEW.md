# Digital Omnibus on AI — revisione d'impatto su NO AI ACT

**Documento analizzato:** Regolamento (UE) 2026/1744 del Parlamento europeo e del
Consiglio dell'8 luglio 2026, che modifica i regolamenti (UE) 2024/1689,
(UE) 2018/1139 e (UE) 2023/1230 quanto alla semplificazione dell'attuazione
delle regole armonizzate sull'intelligenza artificiale (*Digital Omnibus on AI*).
Pubblicato in GU L del 24 luglio 2026.
ELI: http://data.europa.eu/eli/reg/2026/1744/oj

**Revisione:** 28 settembre 2026 · **Stato della lettura:** 41 pagine, 43 voci di
modifica mappate. Lette integralmente le voci che toccano contenuti insegnati dal
progetto (articoli 1, 2, 3, 4, 4a, 5, 6, 10, 11, 25, 27, 50, 57, 60a, 63, 99,
111, 113, Allegato I, Allegato XIV) **più, in una seconda passata, gli articoli
75, 75a-75d, 77 e 95-97**, che la prima stesura aveva letto in sintesi.

**E quella sintesi era costata un errore di classificazione.** Il §2.10 dava
l'enforcement come «impatto indiretto». Rileggendolo per esteso è risultato che
l'articolo 75(1) riscritto cambia *chi vigila e chi sanziona* per una fascia di
sistemi — un fatto che le pagine sanzioni non riportano. Da cui una regola per
chi aggiorna questo documento: una voce letta in sintesi non è una voce
classificata, e finché non è letta per esteso la sua gravità è una congettura.
Restano lette in sintesi gli articoli 28-30, 40-43, 56 e 64-72.

> Questo documento è una lettura didattica e operativa, non un parere legale.
> Serve a decidere che cosa correggere in NO AI ACT, non a interpretare la norma
> per terzi.

---

## 1. Executive summary

Il Digital Omnibus **non riscrive l'AI Act: lo posticipa, lo semplifica e in un
punto lo allarga.**

Tre conseguenze per il progetto, in ordine di gravità.

**La prima è un difetto di correttezza già in produzione.** Il sito insegna che
dal 2 agosto 2026 si applicano «la maggior parte degli obblighi, compresi i
sistemi ad alto rischio dell'Allegato III» e che «resta davanti una tappa sola:
il 2 agosto 2027». L'articolo 113 riscritto dice altro: l'alto rischio
dell'Allegato III slitta al **2 dicembre 2027**, quello dell'Allegato I al
**2 agosto 2028**. Le tappe rimaste non sono una ma almeno quattro. Questo è P0.

**La seconda è un'omissione.** L'articolo 5 acquista due nuove pratiche vietate —
immagini intime non consensuali e materiale pedopornografico generati o
manipolati con IA — applicabili dal **2 dicembre 2026**. La pagina «pratiche
vietate» non le nomina, perché quando è stata scritta non esistevano.

**La terza è una buona notizia, e va detta perché limita il lavoro.** Il gioco
è quasi indenne. Le carte norma citano art. 5, art. 50 e Allegato III e **non
contengono nessuna data**; le categorie su cui il giocatore classifica
(vietata / alto rischio / trasparenza / rischio minimo) non sono toccate nella
sostanza. Nessuno dei casi diventa sbagliato.

**Aggiornamento del 29 settembre — la distinzione fra correggere e aggiungere.**
Quanto sopra resta vero e non è stato smentito da niente: nessuna carta è stata
riscritta, nessun caso è diventato falso. Due cose sono però successe, ed è
utile tenerle separate.

*Correzione.* Le citazioni nominavano lo strumento originario, e chi le seguiva
sul testo consolidato trovava un articolo diverso da quello descritto —
l'articolo 5 è passato da otto a dieci lettere. Ora nominano anche il
regolamento modificativo, con una guardia che attraversa i dizionari.

*Aggiunta.* L'articolo 4a ha meritato un caso suo, il **quattordicesimo**:
«Il pregiudizio corretto», con la carta `norm_bias_detection`. Non era una
correzione — niente era sbagliato senza di esso — ma il dilemma è il più
giocabile dell'intero Omnibus, e il gioco esiste per quelli: per accorgersi che
un sistema discrimina bisogna trattare i dati che il GDPR protegge, e le sei
condizioni che lo consentono sono cumulative.

---

## 2. Modifiche normative rilevanti

### 2.1 Date di applicazione — **SUPERATO** quanto il sito dichiara

Articolo 113, terzo comma, riscritto dalla voce (40); considerando 40 concordante.

| Oggetto | Data |
|---|---|
| Capi I e II | 2 febbraio 2025 |
| **Nuovi divieti art. 5, par. 1, lett. b bis) e b ter), e art. 5, par. 1 bis e 1 ter** | **2 dicembre 2026** |
| Capo III sezioni 1, 2, 3 — alto rischio **Allegato III** (art. 6(2)) | **2 dicembre 2027** |
| Capo III sezioni 1, 2, 3 — alto rischio **Allegato I** (art. 6(1)) | **2 agosto 2028** |
| Articoli 102-110 | 27 luglio 2026 |
| Art. 50(2) per i sistemi generativi già sul mercato prima del 2 ago 2026 (art. 111(4)) | **2 dicembre 2026** |
| Alto rischio destinato alle autorità pubbliche (art. 111(2)) | **2 agosto 2030** |
| Sandbox normative operative in ogni Stato (art. 57(1)) | 2 agosto 2027 |

**Trappola verificata.** Il «2 agosto 2027» che compare nel testo è la data delle
**sandbox**, non dell'alto rischio. Chi corregge le pagine partendo da una
ricerca testuale rischia di riscrivere una data sbagliata con un'altra data
sbagliata. La data dell'alto rischio Allegato III è **2 dicembre 2027**.

**Motivo dichiarato del rinvio** (considerando 40): indisponibilità di standard,
specifiche comuni e linee guida, e ritardo nella designazione delle autorità
nazionali competenti. Non è un ammorbidimento degli obblighi: è uno slittamento
della loro esigibilità.

### 2.2 Nuove pratiche vietate — **MODIFICATO (allargamento)**

Voce (7). All'articolo 5(1), primo comma, si inseriscono:

- **b bis)** immissione sul mercato, messa in servizio o uso di un sistema di IA
  che genera o manipola immagini, video e audio **realistici** o materiale
  analogo delle parti intime di una persona fisica **riconoscibile**, o di una
  persona fisica riconoscibile che partecipi ad atti sessualmente espliciti,
  **senza il consenso** liberamente prestato, specifico, informato e
  inequivocabile di tale persona;
- **b ter)** generazione o manipolazione di materiale o **spettacoli** ai sensi
  dell'articolo 2, lettere c) ed e), della direttiva 2011/93/UE (materiale
  pedopornografico), salvo nei casi in cui sussista una **causa di
  giustificazione** ai sensi del diritto nazionale.

> **Attenzione alle versioni linguistiche.** I qualificatori del consenso non
> coincidono fra le lingue ufficiali. Il testo **italiano** ne elenca quattro —
> «liberamente prestato, specifico, informato e inequivocabile» — e **non**
> contiene «esplicito»; l'**inglese** («freely-given, specific, informed,
> unambiguous and explicit»), il **francese**, il **tedesco**, lo **spagnolo**,
> il **portoghese** e l'**olandese** ne elencano cinque, «esplicito» compreso.
> Quando si scrive in italiano va citata la formula italiana. Anche la lettera
> cambia nome: **b bis) / b ter)** in italiano, francese, spagnolo e olandese,
> **ba) / bb)** in inglese e tedesco, **b-A) / b-B)** in portoghese.

I nuovi paragrafi 1 bis e 1 ter delimitano la portata, e vanno insegnati insieme al
divieto, altrimenti il divieto sembra più ampio di quanto è:

- l'**immissione sul mercato** è vietata solo se quella generazione è la
  **finalità prevista** del sistema, **oppure** se progettazione, addestramento,
  architettura, capacità o funzioni la rendono un esito **ragionevolmente
  prevedibile e riproducibile** senza modifiche tecniche significative, e il
  sistema non ha misure di sicurezza adeguate a impedirla e a correggere gli
  abusi osservati o segnalati;
- l'**uso** è vietato solo se il deployer usa il sistema **proprio a quello
  scopo**;
- non è «manipolazione» un intervento che non aumenta l'esposizione delle parti
  intime né altera la natura delle attività raffigurate.

### 2.3 Articolo 4 — alfabetizzazione all'IA — **MODIFICATO**

Voce (5), articolo 4 interamente sostituito. Tre novità:

1. L'obbligo resta in capo a fornitori e deployer, ma il testo aggiunge
   esplicitamente: **«non impone di garantire un livello specifico di
   alfabetizzazione di alcun individuo»**. È un limite alla pretesa, non uno
   sconto sull'obbligo di *adottare misure*.
2. Commissione e Stati membri **devono sostenere e facilitare** gli sforzi dei
   fornitori e deployer, in particolare PMI; la Commissione pubblica esempi
   pratici sulla piattaforma unica di informazione (art. 62(3)(b)).
3. Il Board adotta **raccomandazioni** tenendo conto dei quadri europei di
   competenza, anche fissando obiettivi comuni.

**Impatto diretto su NO AI ACT**: è la disposizione su cui poggia l'intero
posizionamento «AI literacy» del progetto. Va aggiornata, ed è anche
un'opportunità — il progetto è esattamente una «misura» del tipo che l'articolo 4
chiede.

### 2.4 Articolo 4a — dati particolari per rilevare i bias — **NUOVO**

Voce (6). Consente eccezionalmente ai fornitori di sistemi ad alto rischio di
trattare categorie particolari di dati personali, alle sole condizioni di stretta
necessità per rilevare e correggere i bias, con sei garanzie cumulative
(impossibilità di usare altri dati incluse sintesi e anonimizzazione, limiti
tecnici al riutilizzo e pseudonimizzazione, controlli d'accesso documentati,
divieto di trasmissione a terzi, cancellazione a correzione avvenuta,
motivazione nel registro dei trattamenti). Il paragrafo 2 estende la facoltà ad
altri operatori senza crearne l'obbligo. In parallelo l'articolo 10(5) è
**soppresso**: la materia si sposta qui.

**Impatto**: riguarda la pagina «AI Act e GDPR», che oggi non ne parla.

### 2.5 Articolo 6 — che cosa è «componente di sicurezza» — **MODIFICATO**

Voce (8), nuovi paragrafi 1 bis, 1 ter e 1 quater. I sistemi usati **solo** per aspetti non legati
alla sicurezza — assistenza all'utente, ottimizzazione, efficienza del servizio,
automazione, comodità, controllo qualità — **non** sono componenti di sicurezza;
ma restano tali quelli il cui guasto metterebbe in pericolo salute e sicurezza.
Un prodotto sottoposto a valutazione di terza parte solo per rischi diversi da
salute e sicurezza non soddisfa la condizione dell'art. 6(1)(b).

### 2.6 Articolo 25 — catena del valore, fornitore e utilizzatore — **MODIFICATO**

Voce (12). Quando ricorrono le circostanze dell'art. 25(1), il fornitore
iniziale **cessa di essere fornitore** di quel sistema, ma deve cooperare con i
nuovi fornitori: documentazione tecnica, informazione su limiti e modalità di
guasto noti, accesso tecnico mirato. Non si applica se il fornitore iniziale ha
**chiaramente escluso** che il sistema sia trasformato in alto rischio. Il
paragrafo 4 esclude i terzi che rendono disponibili strumenti e componenti con
**licenza libera e open source**, diversi dai modelli GPAI.

**Impatto**: il gioco ha un passo decisionale «soggetto responsabile». La
modifica **chiarisce** una transizione, non ribalta la distinzione
fornitore/utilizzatore. Classificato **da monitorare**, non superato.

### 2.7 Articolo 27 — FRIA — **MODIFICATO (semplificazione)**

Voce (13). Il deployer può ora **rinviare** alle sezioni pertinenti della
valutazione d'impatto sulla protezione dei dati (art. 35 GDPR o art. 27 dir.
2016/680) o incorporarne parti. L'AI Office svilupperà un **modello di
questionario**, anche automatizzato.

### 2.8 Articolo 99 — sanzioni — **MODIFICATO**

Voce (38). Le sanzioni possono includere anche **avvertimenti e misure non
pecuniarie**, non solo multe. Gli Stati devono tenere conto degli interessi e
della **viabilità economica** di PMI e *small mid-cap*. Per le SMC vale il
**minore** fra percentuale e importo fisso. Aggiunta la violazione dell'art. 25(2)
e (4) fra le fattispecie sanzionabili.

### 2.9 Semplificazioni per PMI e small mid-cap — **NUOVO/MODIFICATO**

Nuove definizioni di PMI e **SMC** (art. 3(14a), (14b)); documentazione tecnica
in forma semplificata (art. 11(1)); sistema di gestione della qualità
semplificato (art. 63(1)); attenzione alle PMI nell'art. 1(2)(g).

### 2.10 Enforcement e governance — **NUOVO**, e l'impatto NON è indiretto

**Correzione a questa stessa revisione.** La prima stesura classificava questa
voce «impatto indiretto» e liquidava gli articoli 75a-75d in due righe. Era una
conseguenza dichiarata dei limiti del §1 — «lette in forma sintetica le voci su
enforcement» — e rileggendole per esteso la classificazione si è rivelata
sbagliata: l'articolo 75(1) riscritto cambia **chi vigila e chi sanziona** per
una fascia di sistemi, ed è un fatto che le pagine sanzioni non riportano.

**L'enforcement diventa a due corsie.** Voce (31), articolo 75(1) riscritto:
l'**AI Office è esclusivamente competente** per la vigilanza e l'applicazione
degli obblighi su

- i **sistemi** di IA basati su modelli per finalità generali, quando modello e
  sistema sono sviluppati dallo **stesso fornitore** o da fornitori della stessa
  impresa — con quattro eccezioni: prodotti coperti dall'Allegato I, sistemi del
  punto 2 dell'Allegato III, sistemi forniti da autorità di contrasto, autorità
  di frontiera e istituti finanziari nei limiti dell'art. 74(6), e sistemi del
  punto 8 dell'Allegato III quanto all'amministrazione della giustizia;
- i sistemi che **costituiscono o sono integrati in** una piattaforma o un
  motore di ricerca di dimensioni molto grandi designati ai sensi del DSA
  (Reg. UE 2022/2065).

La competenza esclusiva vale per i **fornitori** di quei sistemi; per gli
utilizzatori solo se sono anche fornitori o parte della stessa impresa.

**Con poteri veri, non di coordinamento.** Articoli 75a-75d: tutti i poteri di
un'autorità di vigilanza del mercato, ispezioni remote e **in loco** con facoltà
di entrare nei locali, esaminare e copiare dati, chiedere spiegazioni orali e
**apporre sigilli**; impegni resi vincolanti per decisione (art. 75b) e
riapribili; decisioni di inosservanza con sanzioni dell'art. 99(3)-(7) e
**penalità di mora**; recupero integrale dei costi di vigilanza dall'operatore
inadempiente; e **pubblicazione** delle decisioni con i nomi delle parti. Le
autorità nazionali possono chiedere all'AI Office di occuparsene, e l'Office
deve rispondere **entro quattro mesi**.

**Impatto**: `sanzioni-ai-act` e `en/ai-act-penalties` elencano tre soggetti che
sanzionano e si fermano ai **modelli** GPAI — «la Commissione, tramite l'Ufficio
per l'IA, può sanzionare direttamente i fornitori di modelli di IA per finalità
generali». Non è falso, è **incompleto in un punto che cambia la risposta
pratica**: un'impresa che costruisce un'applicazione sul proprio modello
leggerebbe quella pagina e concluderebbe che la vigila l'autorità nazionale,
mentre la vigila in via esclusiva l'AI Office. Stessa classe della pagina alto
rischio: non sbagliata, muta.

### 2.11 Articolo 77 — autorità dei diritti fondamentali — **MODIFICATO**

Voce (34). Le autorità nazionali che vigilano sul rispetto dei diritti
fondamentali possono chiedere e ottenere qualunque informazione o documentazione
creata o detenuta dall'autorità di vigilanza del mercato **in linguaggio
accessibile e in formato leggibile dalla macchina**, per via elettronica. La
nuova rubrica dell'articolo aggiunge «e cooperazione con le autorità di
vigilanza del mercato», e i paragrafi 1 bis e 1 ter impongono all'autorità di vigilanza
di **procurarsi quella documentazione dal fornitore o dall'utilizzatore** se non
la ha, senza indebito ritardo, più un dovere di assistenza reciproca.

**Impatto**: nessuna affermazione del sito diventa falsa. È però materiale utile
all'angolo del progetto — i diritti, non solo la conformità — e finora il sito
non dice che un'autorità antidiscriminazione ha un canale di accesso a quei
documenti.

### 2.12 Altre voci di governance, verificate e senza impatto

Nuovo articolo 60a: test in condizioni reali fuori dalle sandbox per i prodotti
dell'Allegato I sezione B. Nuovo Allegato XIV: codici e categorie per l'ambito di
designazione degli organismi notificati. Allegato I sezione A punto 1 soppresso;
il regolamento macchine (UE) 2023/1230 passa alla sezione B. Articolo 95(4) e
articolo 96(1): PMI, start-up e *small mid-cap* fra gli interessi da considerare
nei codici di condotta e nelle linee guida. Articolo 97: durata e revoca delle
deleghe, procedurale.

**Una data nuova da §2.1**: le linee guida della Commissione sull'attuazione
pratica degli articoli 8(2), 9(10) e 17(3) — complementarità e proporzionalità
rispetto alla legislazione dell'Allegato I sezione A — vanno pubblicate **entro
il 1º agosto 2027** (art. 96(1)(g)). È una scadenza per la Commissione, non per
gli operatori, e per questo sta qui e non nel calendario pubblico.

---

## 3. Impatto sul gioco

**Nessuna correzione obbligatoria.** Verificato leggendo i dati, non per
impressione:

- `src/game/data/norms.ts` — 13 carte norma, i testi vivono in `i18n`;
- i riferimenti normativi citati sono **art. 5, art. 50, Allegato III**;
- **nessuna data** compare nei testi delle carte norma (unico `2024` è il numero
  del regolamento);
- le categorie di classificazione non sono modificate nella sostanza.

Ne segue che i tredici casi restano validi e i salvataggi non vanno migrati.

**Opportunità, non obblighi:**

- le due nuove pratiche vietate sono materiale narrativo di prima qualità per un
  quattordicesimo caso, e coprono un tema che il gioco oggi non tocca;
- l'articolo 4a (bias e dati particolari) è un possibile caso sul confine fra
  AI Act e GDPR;
- l'articolo 25 potrebbe arricchire il passo «soggetto responsabile» con la
  transizione fornitore → nuovo fornitore.

Nessuna di queste è nello sprint corrente: vanno valutate dal game designer
contro il rischio di percezione da quiz.

## 4. Impatto sui 13 casi

Nessun caso diventa errato. Verifica per categoria:

| Categoria | Casi interessati | Esito |
|---|---|---|
| Pratiche vietate (art. 5(1)(a)-(h)) | social scoring, credito civico, riconoscimento emozioni, polizia predittiva | **confermato** — l'Omnibus aggiunge lettere, non ne modifica |
| Alto rischio Allegato III | lavoro, sanità, edtech, procurement, welfare | **confermato** nella classificazione; **cambia la data** da cui gli obblighi sono esigibili |
| Trasparenza art. 50 | chatbot, contenuti sintetici | **confermato**; modificato solo il paragrafo 7 (codici di buone pratiche) |
| GPAI | modello tuttofare | **confermato** |

**Da monitorare**: se un caso afferma o lascia intendere che un obbligo di alto
rischio sia *già esigibile oggi*, la frase va rivista. Non ho ancora esaminato i
testi dei casi uno per uno: è la prima verifica del prossimo passo.

## 5. Impatto sulle norm cards

**Confermato.** Nessuna carta norma contiene date; i riferimenti citati non sono
stati modificati nella sostanza. Nessuna riscrittura necessaria.

Possibile aggiunta futura, non urgente: una carta sulle nuove lettere b bis) / b ter).

## 6. Impatto sul sito editoriale

**Qui si concentra tutto il lavoro.** Pagine che dichiarano date, verificate una
per una:

| Pagina (IT + gemella EN) | Problema | Gravità |
|---|---|---|
| `tempi-applicazione-ai-act` / `en/ai-act-application-timeline` | dichiara l'alto rischio Allegato III applicabile dal 2 ago 2026 e «una tappa sola» rimasta | **P0** |
| `sanzioni-ai-act` / `en/ai-act-penalties` | «dal 2 agosto 2026 è scattata l'applicazione generale, che porta con sé la maggior parte degli obblighi» | **P0** ✅ |
| `sanzioni-ai-act` / `en/ai-act-penalties` | ✅ «chi applica le sanzioni» elencava tre soggetti e si fermava ai **modelli** GPAI. Aggiunta la quarta voce: competenza **esclusiva** dell'AI Office sui **sistemi** basati sul proprio modello e su quelli integrati in VLOP/VLOSE, con le quattro eccezioni (§2.10) | **P1** |
| `obblighi-trasparenza-ai-act` / `en/transparency-obligations` | ✅ corretto: l'art. 50 non è rinviato; l'art. 111(4) rinvia al 2 dicembre 2026 **solo l'art. 50(2)** e solo per i fornitori di sistemi già sul mercato | **P1** |
| `pratiche-vietate` | non nomina le lettere b bis) e b ter) | **P1** |
| `ai-act-per-docenti` / `en/ai-act-for-teachers` | cita date di applicazione | **P1** |
| `alfabetizzazione-ai` | poggia sull'articolo 4, riscritto | **P1** |
| `ai-act-e-gdpr` / `en/ai-act-and-gdpr` | ✅ integrati art. 4a (sei condizioni cumulative) e art. 27(4) riscritto | **P2** |
| `sistemi-ai-ad-alto-rischio` / `en/high-risk-ai-systems` | ✅ verificato: nessuna data, quindi nessuna affermazione falsa — ma nemmeno il *quando*. Aggiunte le date di esigibilità (2 dic 2027 / 2 ago 2028) | **P1** |
| `provider-deployer-ai-act` / `en/provider-deployer-ai-act` | ✅ aggiunto l'art. 25(2) riscritto: il fornitore iniziale cessa di essere fornitore ma deve cooperare, salvo che avesse escluso la trasformazione | **P2** |
| `fria-ai-act-valutazione-diritti-fondamentali` / `en/fria-…` | ✅ ripeteva l'art. 27(4) nella versione superata («la FRIA completa la DPIA»). Trovata verificando la coerenza, non era in questo elenco | **P1** |
| `ai-act-per-le-aziende` / `en/ai-act-for-business` | ✅ portavano ancora l'articolo 4 nella formulazione superata, in una costruzione che la mia prima scansione non cercava. Trovate dalla guardia di `verify:dist` | **P1** |

**Contenuto mancante, non errato**: nessuna pagina parla del Regolamento
2026/1744 *come oggetto*. È un vuoto editoriale reale e una domanda che il
pubblico si farà. Su come colmarlo, §6.1.

### 6.1 Pagina dedicata al Digital Omnibus: decisa, e la decisione è no

La skill `seo` impone di preferire il rafforzamento di una pagina già
indicizzata alla creazione di una nuova, e l'inventario di 68 rotte è vincolato
in `release.config.json`, nelle due sitemap e in più file di test. Quindi la
domanda non è «serve una pagina sull'Omnibus», ma «esiste già la pagina che
risponde a quella domanda». Esiste.

**Che cosa mostra la ricerca.** Interrogato il motore su entrambe le lingue. Va
detto che cosa sto riportando: la ricerca disponibile qui è geolocalizzata negli
Stati Uniti, quindi dice **chi compete e con quale angolo**, non le posizioni
che il proprietario vede dall'Italia.

| Lingua | Chi occupa la prima pagina | Angolo dominante |
|---|---|---|
| IT | studi legali (avvocatospera, avvocatosangermano, effediligence), consulenze (aipolicy, deepelse), portali professionali (fiscoetasse), stampa tech (Digitalic, CityNext) | «cosa è slittato», «nuove scadenze», «cosa cambia per PMI e PA» |
| EN | studi internazionali (DLA Piper, Gibson Dunn, Winston Taylor), fornitori di compliance (verifywise, alpacax, regulation-ai.eu), ricerca (Cloud Security Alliance) | «deferred, not cancelled», «what still applies» |

**L'intento dominante è già l'intento delle pagine calendario.** «Cosa è
slittato e cosa resta» è esattamente ciò che `tempi-applicazione-ai-act` e
`en/ai-act-application-timeline` fanno, e sono indicizzate. Una pagina nuova
competerebbe con loro sulla stessa query — cannibalizzazione — partendo da zero
di autorità, contro studi legali internazionali.

**Una convergenza che vale più di un posizionamento.** Il titolo di una nota
della Cloud Security Alliance è «EU AI Act's High-Risk Deadline: Deferred, Not
Cancelled». È la stessa distinzione che ho messo sulle pagine — «rinviati non
vuol dire aboliti» — arrivata per strada indipendente. Non prova niente sul
ranking; dice che l'inquadramento editoriale è quello giusto.

**E una verifica incrociata utile.** Le fonti indipendenti confermano tutte le
date derivate dal testo: Allegato III al 2 dicembre 2027, Allegato I al 2 agosto
2028, sandbox al 2 agosto 2027, marcatura dei contenuti al 2 dicembre 2026,
entrata in vigore il 27 luglio 2026. Confermano anche la restrizione
dell'articolo 111(4) al **solo articolo 50(2)** per i sistemi legacy, cioè la
correzione fatta oggi. La data dell'atto — **8 luglio 2026**, pubblicazione in
GU il 24 luglio — è verificata sull'intestazione del regolamento.

**Azione al posto della pagina nuova.** I titoli delle due pagine calendario non
contengono né «Digital Omnibus» né i termini con cui i concorrenti si presentano
(*scadenze*, *rinvio*, *deadlines*); le descrizioni sì, da questa tornata. Il
titolo è il segnale più forte, e una pagina già indicizzata risponde a un
cambio di titolo quasi subito, mentre un URL nuovo ha bisogno di settimane.
Proposta, da applicare con parità IT/EN nella stessa PR:

| | ora | proposto | car |
|---|---|---|---|
| IT | Tempi di applicazione dell'AI Act: le date che contano | **AI Act: scadenze e tempi dopo il Digital Omnibus** | 48 |
| EN | AI Act application timeline: the dates that matter | **AI Act deadlines and timeline after the Digital Omnibus** | 55 |

Entrambi sotto i 65 caratteri del cancello e sotto i 60 della troncatura — le
lunghezze sono contate sul `<title>` servito, non stimate. Gli URL **non**
cambiano: nessun redirect, nessuna rotta nuova, l'inventario resta 68.

> Nota, perché l'errore è istruttivo. La prima stesura di questa tabella diceva
> 47 e 54: numeri scritti *prima* di applicare i titoli e mai riconciliati con la
> misura, che era già stata stampata e diceva 48 e 55. Rilievo di Sourcery,
> verificato contando i `<title>` serviti. È la stessa classe di difetto che
> questo documento rimprovera altrove — un valore trascritto invece che derivato —
> comparsa proprio nella tabella su cui poggia la decisione.

**Quello che non affermo.** Che questo faccia salire le pagine. Da qui non si
osservano le posizioni italiane, e senza i dati di Search Console un effetto sul
ranking è una congettura. Quello che si osserva è un disallineamento fra il
titolo e il modo in cui la domanda viene posta.

## 7. Impatto sulle pagine education

Le pagine per docenti e le attività didattiche usano le scadenze come
contenuto. Vanno allineate insieme alle pagine normative, nella stessa PR, o
il sito si contraddice da solo.

## 8. Impatto su AI literacy

L'articolo 4 riscritto **rafforza** il posizionamento del progetto e va riflesso
con precisione: l'obbligo di adottare misure resta, ma non impone di garantire
un livello individuale. È una distinzione che il progetto può insegnare bene,
ed è esattamente il tipo di precisazione che distingue una fonte seria.

Nuovo elemento da citare: le raccomandazioni del Board e gli esempi pratici
della Commissione sulla piattaforma unica di informazione.

## 9. Timeline applicativa aggiornata

Vedi §2.1. Da usare come **fonte unica** per tutte le correzioni, in modo che le
pagine non divergano fra loro.

## 10. Elementi non ancora certi

- **Atti delegati attesi**: entro il 2 agosto 2027 la Commissione deve
  specificare quali requisiti degli articoli 9-15 e 17-25 possono essere
  limitati (art. 2(13)). Fino ad allora la portata della limitazione non è
  determinabile, e il sito **non deve** anticiparla.
- **Modello FRIA** dell'AI Office (art. 27(5)): annunciato, non ancora
  disponibile.
- **Codici di buone pratiche** sull'etichettatura dei contenuti sintetici
  (art. 50(7)): la Commissione può adottare un atto di esecuzione se li ritiene
  inadeguati. Esito aperto.
- **Recepimenti nazionali** delle sanzioni (art. 99(1)), ora estese a misure non
  pecuniarie.
- Non ho verificato se esistano rettifiche o corrigenda successivi al 24 luglio
  2026.

## 11. Azioni necessarie

1. ✅ **P0** — Correggere le date su `tempi-applicazione-ai-act` e
   `sanzioni-ai-act`, IT ed EN, usando §2.1 come fonte unica.
2. ✅ **P0** — Verificare i testi dei 13 casi per affermazioni di esigibilità
   immediata degli obblighi di alto rischio. **Verificato, nessun intervento
   dovuto**: in `src/game/` non compare nessuna data di applicazione (cercate
   tutte le forme «2 <mese> 20XX» e le date ISO) e nessun marcatore temporale di
   esigibilità («già oggi», «attualmente», «è obbligatorio», «already today»,
   «currently required»). I testi dei casi insegnano *quali* obblighi esistono,
   non *da quando* si possono pretendere: è per questo che il gioco sopravvive
   intatto a una riscrittura del calendario.
3. ✅ **P1** — Aggiungere le lettere b bis) e b ter) alla pagina pratiche vietate,
   con i limiti dei paragrafi 1 bis e 1 ter.
4. ✅ **P1** — Aggiornare la pagina sull'articolo 4 con il nuovo testo.
5. ✅ **P1** — Verificare trasparenza, alto rischio e pagine docenti. Esito:
   le pagine trasparenza portano ora l'eccezione dell'art. 111(4) *circoscritta
   al solo art. 50(2)*; le pagine alto rischio non contenevano date — mancanza,
   non errore — e ora dicono da quando gli obblighi sono esigibili; le pagine
   docenti erano state corrette nella tornata precedente.
6. ✅ **P2** — Integrare art. 4a e coordinamento FRIA-DPIA nella pagina AI Act e
   GDPR. Aggiunto anche l'art. 25(2) riscritto su `provider-deployer-ai-act` e
   l'art. 27(4) sulla pagina FRIA, che ripeteva la formulazione superata («la
   FRIA completa la DPIA»).
7. ✅ **P2** — Valutare una pagina dedicata al Digital Omnibus. **Decisa: NO
   pagina nuova.** Motivazione e prove in §6.1. Nel frattempo le pagine nominano
   il regolamento senza collegarlo, per non introdurre un collegamento interno
   rotto.
8. ✅ **P1** — Aggiunta alle pagine sanzioni la **seconda corsia di
   enforcement**: competenza esclusiva dell'AI Office sui sistemi basati sul
   proprio modello GPAI e su quelli integrati in VLOP/VLOSE, con le quattro
   eccezioni nominate e i poteri degli articoli 75a-75d. Era emersa solo
   rileggendo per esteso gli articoli che la prima stesura aveva letto in
   sintesi (§2.10). Aggiornata anche l'introduzione della sezione: chi sanziona
   dipende ora anche da *che tipo di sistema* è in causa.
9. ✅ **P2** — Applicata la proposta di §6.1: rititolate le due pagine calendario
   con «Digital Omnibus» e i termini con cui la domanda viene posta. URL
   invariati, inventario 68 invariato, `audit:seo` PASS.

### 11.1 Due cose scoperte correggendo, che valgono più delle correzioni

**L'eccezione dell'articolo 111(4) l'avevo scritta più larga del vero.** La
prima stesura del calendario diceva che i sistemi generativi già sul mercato
«hanno tempo fino al 2 dicembre 2026» per gli obblighi di trasparenza
dell'articolo 50. Il testo dice altro: l'articolo 111(4) rinvia **solo**
l'articolo 50(2), la marcatura dei contenuti sintetici, e solo per i *fornitori*
di quei sistemi. L'avviso sui deepfake e la dichiarazione del chatbot valgono
per tutti dal 2 agosto 2026. È lo stesso difetto che Sourcery aveva segnalato
sui paragrafi 1 bis e 1 ter — insegnare una norma più larga del vero — ripetuto da me
due commit dopo averlo riconosciuto.

**La guardia ha trovato un residuo che la scansione a mano aveva mancato.**
Aggiungendo al controllo di `verify:dist` le frasi superate, la prima stesura ha
bocciato la pagina `alfabetizzazione-ai` — falso positivo: non distingueva
«impone di garantire» da «**non** impone di garantire». Riscrivendola sulle sole
forme affermative è emerso il vero residuo: `ai-act-per-le-aziende` e
`en/ai-act-for-business` dicevano ancora «adoperarsi perché il personale abbia
un livello sufficiente» / «take measures so that the staff have a sufficient
level». Le avevo mancate perché avevo cercato «garantire» e «ensure», e quelle
due pagine usavano un'altra costruzione. Una guardia scritta sul difetto trova
più di una ricerca scritta sulle parole del difetto.

## 12. Azioni NON necessarie

Elencate perché non farle è una decisione, e va motivata.

- **Non** riscrivere le carte norma: non contengono date e i riferimenti citati
  reggono. *Aggiornamento del 29 settembre*: resta vero come **correzione** —
  nessuna carta è stata riscritta — ma le citazioni sono state completate, e al
  gioco è stata AGGIUNTA una carta che prima non c'era, sull'articolo 4a, col
  suo caso. Aggiungere non è riscrivere, e la distinzione conta: le tredici
  carte esistenti dicono ancora quello che dicevano.
- **Non** migrare i salvataggi: nessuna struttura dati cambia.
- **Non** cambiare le categorie di classificazione del gioco.
- **Non** dichiarare che gli obblighi di alto rischio «non si applicano»: sono
  rinviati nell'esigibilità, non aboliti. La differenza è sostanziale e il sito
  deve renderla.
- **Non** anticipare il contenuto degli atti delegati attesi.
- **Non** riformulare testi solo perché l'Omnibus usa parole diverse: contano le
  conseguenze normative.

## 13. Fonti primarie da monitorare

- Regolamento (UE) 2026/1744 — http://data.europa.eu/eli/reg/2026/1744/oj
- Regolamento (UE) 2024/1689 (AI Act) versione consolidata su EUR-Lex
- Piattaforma unica di informazione della Commissione (art. 62(3)(b))
- Atti delegati ex art. 2(13), attesi entro il 2 agosto 2027
- Modello FRIA dell'AI Office (art. 27(5))
- Codici di buone pratiche sull'etichettatura dei contenuti sintetici (art. 50(7))

---

## Legenda degli stati usati

| Stato | Significato |
|---|---|
| **confermato** | l'Omnibus non cambia la sostanza; i contenuti del progetto reggono |
| **modificato** | il testo cambia e il progetto va aggiornato |
| **superato** | quello che il progetto afferma oggi è falso e va corretto |
| **da monitorare** | cambia il contesto ma non ancora l'insegnamento; ricontrollare |
| **impatto su NO AI ACT** | indicato in ogni sezione |
