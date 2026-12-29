-- TEL-01 · Il contesto didattico entra nella lista chiusa delle dimensioni:
-- difficolta', percorso, pubblico e budget di minuti dichiarato. Erano gia' nel
-- registro consensuale ma non negli aggregati, che percio' non sapevano
-- distinguere una classe di scuola da un corso per aziende.
--
-- Come per la 0009, il vincolo CHECK e' l'unica ragione di questa migrazione:
-- senza, ogni riga di contesto farebbe fallire l'intera transazione di ingest e
-- fermerebbe anche i contatori esistenti. Va applicata PRIMA di distribuire il
-- client v5.5, non dopo. Le quattro dimensioni di dispositivo della 0009 sono
-- riportate qui verbatim: toglierle ricreerebbe il guasto che quella ha chiuso.
CREATE TABLE counters_v4 (
  day TEXT NOT NULL CHECK(length(day)=10),
  version TEXT NOT NULL CHECK(length(version)<=32),
  event TEXT NOT NULL CHECK(length(event)<=32),
  dimension TEXT NOT NULL CHECK(dimension IN ('all','language','mode','caseId','phase','result','durationBucket','hintUsed','tutorialVersion','classificationPair','caseEvidenceQuality','caseDecisionQuality','caseFinalEvaluation','caseDuration','caseRevision','abandonmentPhase','technicalError','accessibilitySetting','deviceClass','osFamily','browserFamily','country','difficulty','mission','audience','durationBudget')),
  value TEXT NOT NULL CHECK(length(value)<=96),
  count INTEGER NOT NULL CHECK(typeof(count)='integer' AND count>0 AND count<=100000),
  PRIMARY KEY(day,version,event,dimension,value)
) WITHOUT ROWID;

INSERT OR IGNORE INTO counters_v4(day,version,event,dimension,value,count)
  SELECT day,version,event,dimension,value,count FROM counters;
DROP TABLE counters;
ALTER TABLE counters_v4 RENAME TO counters;
