-- v5.4.0 — the seventh language was rejected by the database itself.
--
-- journal_sessions.language carried a hand-written whitelist of six codes, so a
-- Dutch session passed every application check and then failed on
-- "CHECK constraint failed: language IN ('it','en','fr','de','es','pt')".
-- The whitelist is removed rather than extended: the language code is already
-- validated in analytics/journal-schema.ts against PLAYABLE_LANGUAGES, which
-- derives from release.config.json and therefore cannot go stale. Every other
-- constraint is preserved verbatim.
--
-- Both tables are rebuilt, in this order, so that no ON DELETE CASCADE fires:
-- dropping a parent table while foreign keys are enforced performs an implicit
-- DELETE FROM, which would empty journal_events. Renaming the parent first
-- re-points the child's foreign key at the renamed copy, so the child can be
-- rebuilt against the new parent before the old parent — by then childless —
-- is dropped.

ALTER TABLE journal_sessions RENAME TO journal_sessions_pre_nl;

CREATE TABLE journal_sessions (
  id TEXT PRIMARY KEY, token_hash TEXT NOT NULL UNIQUE, policy_version TEXT NOT NULL,
  adult_confirmed INTEGER NOT NULL CHECK(adult_confirmed=1),
  qualitative INTEGER NOT NULL CHECK(qualitative IN (0,1)),
  game_version TEXT NOT NULL, channel TEXT NOT NULL CHECK(channel IN ('production','beta')),
  language TEXT NOT NULL CHECK(length(language) BETWEEN 2 AND 8),
  mode TEXT NOT NULL, context_json TEXT NOT NULL CHECK(json_valid(context_json)),
  created_at INTEGER NOT NULL, last_seen_at INTEGER NOT NULL, active_until INTEGER NOT NULL,
  expires_at INTEGER NOT NULL, revoked_at INTEGER, event_count INTEGER NOT NULL DEFAULT 0,
  CHECK(expires_at>created_at)
);
INSERT INTO journal_sessions
  (id,token_hash,policy_version,adult_confirmed,qualitative,game_version,channel,language,mode,
   context_json,created_at,last_seen_at,active_until,expires_at,revoked_at,event_count)
SELECT id,token_hash,policy_version,adult_confirmed,qualitative,game_version,channel,language,mode,
   context_json,created_at,last_seen_at,active_until,expires_at,revoked_at,event_count
FROM journal_sessions_pre_nl;

CREATE TABLE journal_events_rebuilt (
  session_id TEXT NOT NULL REFERENCES journal_sessions(id) ON DELETE CASCADE,
  event_id TEXT NOT NULL, seq INTEGER NOT NULL CHECK(seq>0 AND seq<=10000),
  event_type TEXT NOT NULL, case_id TEXT, attempt_id TEXT,
  language TEXT NOT NULL, mode TEXT NOT NULL, phase TEXT NOT NULL,
  client_at INTEGER NOT NULL, elapsed_ms INTEGER NOT NULL, received_at INTEGER NOT NULL,
  properties_json TEXT NOT NULL CHECK(json_valid(properties_json) AND length(properties_json)<=32768),
  writing_cipher TEXT,
  PRIMARY KEY(session_id,event_id), UNIQUE(session_id,seq)
);
INSERT INTO journal_events_rebuilt
  (session_id,event_id,seq,event_type,case_id,attempt_id,language,mode,phase,
   client_at,elapsed_ms,received_at,properties_json,writing_cipher)
SELECT session_id,event_id,seq,event_type,case_id,attempt_id,language,mode,phase,
   client_at,elapsed_ms,received_at,properties_json,writing_cipher
FROM journal_events;

DROP TABLE journal_events;
ALTER TABLE journal_events_rebuilt RENAME TO journal_events;
DROP TABLE journal_sessions_pre_nl;

CREATE INDEX IF NOT EXISTS journal_events_case ON journal_events(session_id,case_id,seq);
CREATE INDEX IF NOT EXISTS journal_sessions_dates ON journal_sessions(created_at,expires_at);
