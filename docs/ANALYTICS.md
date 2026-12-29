# Analytics e telemetria aggregata

**V5.2, 22 novembre 2026:** questo documento descrive il protocollo aggregato
precedente. È ora affiancato dal [registro di sessione con consenso](v5/SESSION_JOURNAL.md),
che registra dati pseudonimi individuali solo per maggiorenni consenzienti.

Stato documentale: 30 ottobre 2026. Il codice supporta contatori locali e un
trasporto first-party aggregato. Il template Worker nel repository mantiene
`COLLECTION_ENABLED: false`; build beta/produzione possono configurare il client
first-party separatamente. Il repository, da solo, non prova lo stato live del
deploy, del database o della raccolta.

La documentazione v2 e disponibile in:

- [TELEMETRY_SCHEMA_V2.md](TELEMETRY_SCHEMA_V2.md)
- [TELEMETRY_DATA_DICTIONARY_V2.json](TELEMETRY_DATA_DICTIONARY_V2.json)
- [TELEMETRY_PRIVACY_SECURITY_V2.md](TELEMETRY_PRIVACY_SECURITY_V2.md)
- [TELEMETRY_MIGRATION_V2.md](TELEMETRY_MIGRATION_V2.md)
- [RESEARCH_MODE_ARCHITECTURE.md](RESEARCH_MODE_ARCHITECTURE.md)
- [TELEMETRY_IMPLEMENTATION_REPORT.md](TELEMETRY_IMPLEMENTATION_REPORT.md)

Il worktree corrente accetta wire schema 1 e 2 ed emette schema 2. La presenza nel
repository non dimostra che schema 2 sia revisionato, distribuito o live.

Il contratto completo, il catalogo eventi, le metriche, i test e i rischi sono
in [PLAYER_TELEMETRY_4_0.md](PLAYER_TELEMETRY_4_0.md).
La fonte eseguibile degli schemi e `src/game/systems/analyticsSchema.ts`;
il sistema riutilizzato e `src/game/systems/AnalyticsSystem.ts`.

## Configurazione effettiva

| Provider | Comportamento |
| --- | --- |
| `off` | Default produzione. Nessun contatore, log o invio analytics. |
| `console` | Default sviluppo senza variabili. Contatori aggregati in memoria; la console mostra solo quantita diagnostiche. Zero trasporto. |
| `plausible`, `umami` | Adapter preesistenti, bloccati nel singleton distribuito. Testati con trasporti finti. |
| `first-party` | Solo build beta/produzione esplicita, origin/endpoint attesi e raccolta automatica configurata; invia celle aggregate minimizzate. |

Per provider non first-party, la configurazione resta deny-by-default. Per il
provider `first-party`, `envConfig()` autorizza l'endpoint solo con release channel
`beta` o `production`, origin attesa e build esplicitamente configurata.
Un provider sconosciuto resta spento. DNT forza `off`, anche in sviluppo.
`enable()` non puo riaccendere un provider risolto a `off`.

Il gioco include un avviso/controllo di disattivazione per la raccolta first-party
e rispetta DNT/GPC. Questo non stabilisce esenzioni dal consenso: informativa,
base giuridica, preferenze applicabili, destinazione e infrastruttura richiedono
verifica umana sul deploy reale.

## Memoria e rete

- I contatori contengono solo combinazioni di valori del vocabolario chiuso.
- Nessuna sequenza di eventi grezzi, identificatore personale o timestamp viene
  memorizzato nel buffer o incluso nei payload.
- Due clock monotoni e gli indici dei reperti dell'attuale tentativo servono
  localmente per durate per intervalli e deduplicazione. Non vengono esportati.
- Massimo 512 celle; massimo 1.000.000 osservazioni per cella. Scarti, duplicati
  e saturazioni hanno contatori diagnostici, senza conservare il dato scartato.
- Nessun tracking in localStorage, sessionStorage, cookie o nel salvataggio.
- Il buffer viene eliminato con `disable()` o distruzione del documento.
- Con provider first-party autorizzato, il gioco chiama `flush()` periodicamente e
  quando il documento diventa nascosto; usa fetch keepalive, non un beacon.
- `flush()` richiede comunque corrispondenza esatta dell'endpoint e configurazione
  di build. Errori di trasporto non interrompono il gameplay.
- Gli errori sincroni/asincroni vengono gestiti; il gameplay continua e le celle
  non confermate restano nel buffer limitato. Una risposta Plausible marcata
  `x-plausible-dropped: 1` non viene considerata una conferma.

## v5.5 — che cosa arriva davvero in produzione (TEL-01)

Fino alla v5.4 l'adapter `analytics/beta-usage.ts` mappava **12 eventi su 34** e,
per i casi completati, ricostruiva soltanto `{language, mode, phase, caseId}`.
Poiché `AnalyticsSystem.record()` scarta ciò che l'adapter non mappa, gli altri
eventi non venivano nemmeno contati in memoria: la dashboard privata mostrava
`n.d.` su aiuti, errori di citazione, esiti, decisioni inviate, durate di caso e
di sessione e sull'intera sezione didattica — **per costruzione, non per assenza
di giocatori.**

Dalla v5.5 l'adapter mappa **trenta nomi di evento** (dodici che c'erano già e
diciotto riammessi o nuovi) e, sui casi, `result`,
`durationBucket` e `hintUsed`. Restano conteggi aggregati di vocabolari chiusi,
con la stessa soglia 10 e la stessa finestra di 90 giorni: nessun
identificatore, nessun testo libero, nessuna lettura e nessuna archiviazione sul
terminale. La base giuridica non cambia.

Inoltre:

- `interface_error` e `accessibility_used` esistevano nello schema,
  nell'allowlist e nella dashboard ma **nessuno li emetteva**. Ora sono
  collegati ai segnali che il gioco già produce. Il codice `audio` resta
  scollegato di proposito: l'unico `catch` del sottosistema audio copre una
  sorgente già ferma, che non è un guasto.
- Il contesto didattico (`difficulty`, `mission`, `audience`, `durationBudget`)
  entra fra le dimensioni, su un solo evento — `audience_selected` — per non
  moltiplicare le celle su tutto il catalogo. Conseguenza dichiarata: le
  metriche di sessione si segmentano per pubblico, quelle per singolo caso no.
- Nuovi segnali: `first_case_opened`, `rage_quit` (caso aperto e lasciato entro
  30 secondi senza aprire un reperto, citarne uno o chiedere aiuto) e
  `screen_bounced` (schermata chiusa sotto i 3 secondi).
- Il lotto passa da 10 a 32 celle rispettando anche il tetto di 1000
  osservazioni, e la consegna avviene anche al cambio di fase.
- **La migrazione 0010 va applicata al D1 prima di distribuire il client.**
  Come per la 0009, una dimensione assente dal vincolo `CHECK` fa fallire
  l'intera transazione di ingest e ferma anche i contatori esistenti.

### Quello che resta fuori, e perché

La **retention a 1, 7 e 30 giorni non è calcolabile** e non per una
dimenticanza: non esiste alcun identificatore che sopravviva alla visita. Il
registro consensuale vive in `sessionStorage` della singola scheda, è attivo 24
ore e il consenso non si trasferisce ad altre schede o visite. Qualunque numero
chiamato «retention» prodotto da questi dati sarebbe inventato. I sostituti
onesti — rapporto riprese/avvii, completamento di percorso, confronto fra
versioni — sono in [analytics/analysis/README.md](../analytics/analysis/README.md).

La **coda aggregata non viene archiviata sul dispositivo.** L'art. 5(3)
ePrivacy copre anche l'archiviazione, non solo la lettura, e le Linee guida EDPB
2/2023 v2.0 precisano che la durata è irrilevante e che le esenzioni non sono
analizzate. Ma la ragione decisiva è un'altra: la riga «Nessun tracking in
localStorage, sessionStorage, cookie o nel salvataggio» qui sotto è un impegno
già pubblicato, e persistere la coda lo renderebbe falso. Al suo posto la
consegna è più frequente. Se un giorno servisse davvero, è una decisione a sé:
informativa aggiornata e quella riga da riscrivere, non un dettaglio tecnico.

Le statistiche delle pagine pubbliche e i contatori first-party del gioco sono
flussi distinti. I contatori gameplay pubblici includono solo aperture/avvii,
riprese, fasi e completamenti/uscite minimizzati. Schema 2 aggiunge categorie
chiuse e bande su decisione/evidenza, accessibilita ed errori tecnici; non include
testo libero, prove/indici, punteggi numerici o identificatori di giocatore.

## Verifica locale

```text
npm run typecheck
npm test
npm run build
npm run smoke:analytics
BASE=http://localhost:4212 npm run smoke:privacy
```

Su PowerShell usare `$env:BASE='http://localhost:4212'` prima dello smoke privacy.
Serve il preview della build sulla porta scelta.
Lo smoke analytics avvia e chiude autonomamente un server di sviluppo locale
sulla 4213, con provider console, e usa esclusivamente fixture sintetiche.
`ANALYTICS_TEST_PORT` permette di scegliere un'altra porta libera.
Il server 4212 del gioco non viene arrestato dallo smoke.

Solo nelle build di sviluppo `window.playerTelemetry` espone letture di
`snapshot()` e `diagnostics()`, senza comandi di attivazione o invio.
La build di produzione non espone questo handle.

## Backend aggregato

Il backend riceve celle schema 1/2 validate tramite `validateAggregate()` e somma `count`,
non richieste HTTP. Proietta margini giornalieri indipendenti e sopprime in lettura
le celle sotto 10 eventi. Schema 2 aggiunge report compositi giornalieri chiusi;
la soglia resta per eventi, non persone, e non e privacy differenziale. Conserva
contatori per 90 giorni UTC inclusivi e ricevute
hash di deduplicazione per circa 24 ore. Celle mancanti/soppresse non sono zero.
Non usare metriche native di "visitatori unici" come sinonimo di giocatori.
Rapporti e percentuali devono mostrare numeratore, denominatore, finestra, versione,
dimensione, soglia e clipping di retention. Non sono funnel individuali e non
misurano efficacia, apprendimento o pensiero critico.

## Backend e dashboard dello Sprint B

Implementazione e controlli: [PLAYER_INSIGHTS_4_0.md](PLAYER_INSIGHTS_4_0.md) e
[PLAYER_INSIGHTS_SECURITY_PRIVACY.md](PLAYER_INSIGHTS_SECURITY_PRIVACY.md).
L'esistenza del codice non implica attivazione, accesso Cloudflare, dati reali o
conformita legale. La modalita ricerca e disabilitata, non implementata nel runtime
e non distribuita; resta separata dalla telemetria pubblica.

## Categorie di dispositivo (DIS-01)

Le statistiche aggregate includono quattro dimensioni di contesto, ricavate dal
collector e **mai inviate dal gioco**:

| Dimensione | Valori | Origine |
| --- | --- | --- |
| `deviceClass` | `mobile`, `tablet`, `desktop`, `other` | User-Agent + `Sec-CH-UA-Mobile` |
| `osFamily` | `android`, `ios`, `windows`, `macos`, `linux`, `chromeos`, `other` | User-Agent + `Sec-CH-UA-Platform` |
| `browserFamily` | `chrome`, `edge`, `firefox`, `safari`, `samsung`, `opera`, `other` | User-Agent |
| `country` | ISO 3166-1 alpha-2, oppure `ZZ` | `CF-IPCountry`, già calcolato da Cloudflare |

Il confine scelto, e perché:

- **Nessuna lettura dal terminale.** Il client non tocca schermo, modello,
  memoria, processori, font o `navigator.userAgentData`: leggere quei dati e
  spedirli sarebbe «accesso a informazioni archiviate nel terminale» ai sensi
  dell'art. 5(3) ePrivacy (art. 122 Codice privacy), e le Linee guida EDPB
  2/2023 (v2.0, 7 ottobre 2024) ci arrivano attraverso il criterio
  dell'istruzione impartita al browser. Qui non si impartisce nessuna
  istruzione: si legge quello che il browser allega da sé alla POST che il
  gioco fa comunque. Nessun `Accept-CH`, quindi nessun hint ad alta entropia.
- **Nessun dato grezzo conservato.** User-Agent e indirizzo IP restano in
  memoria per il tempo di una richiesta; nel D1 entra solo la categoria.
- **Nessuna impronta ricomponibile.** Le quattro dimensioni finiscono in
  contatori marginali separati (`counters`), non nelle tuple dei
  `composite_counters`: non esiste una riga che tenga insieme dispositivo,
  sistema, browser e paese di una stessa sessione.
- **Stesse garanzie dei contatori esistenti**: soglia 10 per cella giornaliera,
  finestra di 90 giorni, rispetto di DNT/GPC, disattivazione dalla barra del
  gioco (se il client non invia, non c'è richiesta da cui ricavare niente).
- **Base giuridica**: statistiche di prima parte del titolare, senza consenso ma
  con informativa, nella linea delle Linee guida cookie del Garante del 10
  giugno 2021 per gli analitici di prima parte. L'informativa aggiornata è in
  `public/game-statistics.html`, nelle sette lingue.

Cosa resterebbe fuori e richiederebbe un consenso esplicito: risoluzione dello
schermo, modello del dispositivo, versione esatta di sistema e browser, memoria,
numero di processori, hint ad alta entropia, qualunque identificatore stabile.

### Ordine di attivazione

1. applicare la migrazione `0009_device_dimensions.sql` al D1 di produzione (il
   vincolo `CHECK` sulle dimensioni è l'unica ragione della migrazione);
2. solo dopo, impostare la variabile `DEVICE_PROFILE=true` sul Worker.

Invertire i due passi farebbe fallire l'intera transazione di ingest. Perché
l'errore costi al massimo le categorie nuove, il collector riscrive il lotto una
volta senza profilo quando la prima transazione viene rifiutata: i contatori di
utilizzo restano, le categorie di dispositivo no. Con `DEVICE_PROFILE` assente o `false`
non viene scritta nessuna categoria e la sezione «Dispositivi e contesto» della
dashboard mostra `n.d.`.
