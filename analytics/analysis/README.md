# Analisi dei contatori aggregati

Tre strumenti, nessun servizio nuovo da tenere acceso e nessuna seconda
dashboard: la dashboard privata resta l'unico posto dove guardare i numeri.

| Strumento | Che cosa fa | Che cosa legge |
|---|---|---|
| [`queries.sql`](queries.sql) | Sette interrogazioni salvate: attrito per caso, confusioni di classificazione, imbuto di primo utilizzo, tempo al primo caso, pubblico didattico, salute tecnica, rimbalzi | il D1, con `wrangler d1 execute` |
| [`../../scripts/analysis/attrito.py`](../../scripts/analysis/attrito.py) | Indice di attrito per caso e imbuto di primo utilizzo | gli export CSV scaricati dalla dashboard |
| [`../../scripts/analysis/profili.py`](../../scripts/analysis/profili.py) | Raggruppamento esplorativo degli stili di gioco | gli export JSON delle singole sessioni consensuali |

Gli script Python leggono **file già scaricati**: non si collegano al database.
Una seconda via di accesso ai dati sarebbe un rischio in cambio di niente.
Dipendenze: `pandas` e `numpy`. Il k-means di `profili.py` è scritto a mano in
una ventina di righe invece di aggiungere scikit-learn al progetto.

```sh
npx wrangler d1 execute no-ai-act-player-insights --remote --file analytics/analysis/queries.sql
python3 scripts/analysis/attrito.py ~/Downloads/export-all.csv ~/Downloads/export-caseId.csv
python3 scripts/analysis/profili.py ~/Downloads/no-ai-act-session-*.json --gruppi 3
```

## Tre regole di lettura, che valgono per tutti e tre

**Un conteggio assente non è uno zero.** Il collector sopprime le celle
giornaliere sotto le dieci osservazioni, alla grana più fine, prima di
qualunque somma. Con pochi giocatori si ottengono zero celle, non celle
piccole. Nessuno strumento qui sostituisce i mancanti con zeri o stime.

**I conteggi sono marginali e indipendenti per dimensione.** Sommare due
dimensioni diverse non ricostruisce una sessione: non c'è nessun identificativo
che le colleghi, ed è deliberato. Le metriche di sessione si possono segmentare
per pubblico didattico; l'incrocio con l'esito dei singoli casi no.

**La retention a 1, 7 e 30 giorni non è calcolabile.** Nessun identificativo
sopravvive alla visita: niente cookie, nessun tracciamento in `localStorage`,
registro consensuale limitato alla singola scheda per 24 ore. Qualunque numero
chiamato «retention» prodotto da questi dati sarebbe inventato. I sostituti
onesti sono il rapporto riprese/avvii, il completamento di percorso e il
confronto fra versioni del gioco.
