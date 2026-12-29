-- TEL-01 · Interrogazioni salvate per i contatori aggregati.
--
-- Da eseguire con:  npx wrangler d1 execute no-ai-act-player-insights --remote \
--                     --file analytics/analysis/queries.sql
-- oppure una query alla volta con --command.
--
-- Tre avvertenze che valgono per tutte le query qui sotto.
--
-- 1. La soglia. Il collector sopprime le celle giornaliere sotto le dieci
--    osservazioni alla grana piu' fine, prima di qualunque somma. Un conteggio
--    assente NON e' uno zero: e' un dato che non esiste in forma pubblicabile.
--    Per questo ogni query usa NULLIF sui denominatori e nessuna sostituisce i
--    mancanti con zero. Con pochi giocatori si ottengono zero celle, non celle
--    piccole.
-- 2. I conteggi sono marginali e indipendenti per dimensione. Sommare due
--    dimensioni diverse non ricostruisce una sessione: non c'e' nessun
--    identificativo che le colleghi, ed e' deliberato.
-- 3. Gli alias storici. In produzione i casi completati, lasciati e le sessioni
--    concluse arrivano come usage_case_completed, usage_case_left e
--    usage_session_completed. I nomi canonici restano per i client vecchi, quindi
--    ogni query accetta entrambi.

-- ---------------------------------------------------------------------------
-- 1. Indice di attrito per caso.
--    Dove i giocatori si fermano, chiedono aiuto e consumano tempo.
-- ---------------------------------------------------------------------------
WITH per_caso AS (
  SELECT value AS case_id,
         SUM(CASE WHEN event = 'case_started' THEN count END)                               AS avviati,
         SUM(CASE WHEN event IN ('case_completed','usage_case_completed') THEN count END)   AS completati,
         SUM(CASE WHEN event IN ('case_abandoned','usage_case_left') THEN count END)        AS lasciati,
         SUM(CASE WHEN event = 'rage_quit' THEN count END)                                  AS attrito,
         SUM(CASE WHEN event = 'hint_requested' THEN count END)                             AS aiuti,
         SUM(CASE WHEN event = 'citation_error' THEN count END)                             AS errori_citazione
  FROM counters
  WHERE dimension = 'caseId'
  GROUP BY value
)
SELECT case_id, avviati, completati, lasciati, attrito, aiuti, errori_citazione,
       ROUND(1.0 * lasciati / NULLIF(avviati, 0), 3) AS tasso_abbandono,
       ROUND(1.0 * attrito  / NULLIF(avviati, 0), 3) AS tasso_attrito,
       ROUND(1.0 * aiuti    / NULLIF(avviati, 0), 3) AS aiuti_per_avvio
FROM per_caso
ORDER BY tasso_abbandono DESC;

-- ---------------------------------------------------------------------------
-- 2. Mappa delle confusioni concettuali.
--    Quale categoria di rischio viene scambiata con quale. E' la metrica piu'
--    preziosa che il sistema produce: non dice solo CHE si sbaglia, ma CON COSA
--    si confonde la categoria giusta.
-- ---------------------------------------------------------------------------
SELECT substr(value, 1, instr(value, '|') - 1) AS case_id,
       substr(value, instr(value, '|') + 1)    AS scelta_verso_riferimento,
       SUM(count)                              AS episodi
FROM counters
WHERE dimension = 'classificationPair'
GROUP BY case_id, scelta_verso_riferimento
ORDER BY episodi DESC;

-- ---------------------------------------------------------------------------
-- 3. Imbuto di primo utilizzo (FTUE).
--    Ogni gradino e' un conteggio marginale indipendente: il rapporto fra due
--    gradini e' una proporzione fra eventi, non una coorte di persone seguite.
-- ---------------------------------------------------------------------------
SELECT gradino, osservazioni FROM (
  SELECT 1 AS n, 'aperture'            AS gradino, SUM(CASE WHEN event = 'game_opened'       THEN count END) AS osservazioni FROM counters WHERE dimension = 'all'
  UNION ALL
  SELECT 2, 'lingua scelta',                       SUM(CASE WHEN event = 'language_selected' THEN count END) FROM counters WHERE dimension = 'all'
  UNION ALL
  SELECT 3, 'percorso scelto',                     SUM(CASE WHEN event = 'audience_selected' THEN count END) FROM counters WHERE dimension = 'all'
  UNION ALL
  SELECT 4, 'avvii',                               SUM(CASE WHEN event = 'game_started'      THEN count END) FROM counters WHERE dimension = 'all'
  UNION ALL
  SELECT 5, 'tutorial avviati',                    SUM(CASE WHEN event = 'tutorial_started'  THEN count END) FROM counters WHERE dimension = 'all'
  UNION ALL
  SELECT 6, 'primo caso aperto',                   SUM(CASE WHEN event = 'first_case_opened' THEN count END) FROM counters WHERE dimension = 'all'
  UNION ALL
  SELECT 7, 'decisioni inviate',                   SUM(CASE WHEN event = 'decision_submitted' THEN count END) FROM counters WHERE dimension = 'all'
  UNION ALL
  SELECT 8, 'casi completati',                     SUM(CASE WHEN event IN ('case_completed','usage_case_completed') THEN count END) FROM counters WHERE dimension = 'all'
) ORDER BY n;

-- ---------------------------------------------------------------------------
-- 4. Tempo fino al primo caso.
--    Quanto ci mette chi apre il gioco a entrare nel primo caso. Le fasce sono
--    il dato memorizzato: non esistono millisecondi da cui ricavarle.
-- ---------------------------------------------------------------------------
SELECT value AS fascia, SUM(count) AS sessioni
FROM counters
WHERE dimension = 'durationBucket' AND event = 'first_case_opened'
GROUP BY value
ORDER BY CASE value WHEN 'under_1m' THEN 1 WHEN '1_to_5m' THEN 2 WHEN '5_to_15m' THEN 3
                    WHEN '15_to_30m' THEN 4 WHEN '30m_plus' THEN 5 END;

-- ---------------------------------------------------------------------------
-- 5. Sessioni per pubblico didattico.
--    Il contesto viaggia su audience_selected soltanto, quindi queste righe
--    contano le sessioni che hanno dichiarato quel profilo — non si possono
--    incrociare con l'esito dei singoli casi, perche' negli aggregati non
--    esiste nulla che colleghi le due cose.
-- ---------------------------------------------------------------------------
SELECT 'pubblico' AS tipo, value AS profilo, SUM(count) AS sessioni FROM counters WHERE dimension = 'audience'       GROUP BY value
UNION ALL
SELECT 'difficolta',       value,            SUM(count)            FROM counters WHERE dimension = 'difficulty'     GROUP BY value
UNION ALL
SELECT 'percorso',         value,            SUM(count)            FROM counters WHERE dimension = 'mission'        GROUP BY value
UNION ALL
SELECT 'budget minuti',    value,            SUM(count)            FROM counters WHERE dimension = 'durationBudget' GROUP BY value
ORDER BY tipo, sessioni DESC;

-- ---------------------------------------------------------------------------
-- 6. Salute tecnica e accessibilita'.
--    Prima della v5.5 queste due righe erano sempre vuote: gli eventi
--    esistevano nello schema ma nessuno li emetteva.
-- ---------------------------------------------------------------------------
--    `technicalError` vale `caso|codice`, e `*|codice` per gli errori globali
--    che non hanno un caso: qui si legge solo il codice, altrimenti lo stesso
--    errore comparirebbe spezzato su tante righe quante sono le schermate.
SELECT 'errore tecnico' AS tipo, substr(value, instr(value, '|') + 1) AS codice, SUM(count) AS episodi FROM counters WHERE dimension = 'technicalError'       GROUP BY codice
UNION ALL
SELECT 'accessibilita',          value,                                         SUM(count)            FROM counters WHERE dimension = 'accessibilitySetting' GROUP BY value
ORDER BY tipo, episodi DESC;

-- ---------------------------------------------------------------------------
-- 7. Rimbalzi per fase.
--    Schermate chiuse sotto i tre secondi. Dice dove l'interfaccia non si fa
--    leggere; non dice perche'.
-- ---------------------------------------------------------------------------
SELECT value AS fase, SUM(count) AS rimbalzi
FROM counters
WHERE dimension = 'phase' AND event = 'screen_bounced'
GROUP BY value
ORDER BY rimbalzi DESC;
