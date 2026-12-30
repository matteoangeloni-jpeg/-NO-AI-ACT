# Pubblicazione del 30 dicembre 2026 — passaggi su Cloudflare

Il sito pubblico sta su GitHub Pages e si pubblica da solo a ogni push su `main`
(`.github/workflows/deploy.yml`). Il collector delle statistiche, invece, sta su
Cloudflare e **non** si aggiorna con il sito: va distribuito a mano, e prima di
distribuirlo vanno applicate le migrazioni al D1 di produzione.

## Perché l'ordine conta

`project()` in `analytics/aggregation.ts` scorre le dimensioni del **Worker
distribuito**, non quelle che il client manda. Quindi:

- client nuovo + Worker vecchio → le dimensioni nuove non vengono scritte, e i
  lotti che contengono uno degli eventi nuovi (`rage_quit`, `screen_bounced`,
  `first_case_opened`) vengono **respinti interi** da `validateBatch`, perché
  quegli eventi non sono nell'elenco del Worker vecchio. I contatori esistenti
  continuano a funzionare, ma si perdono i lotti misti;
- Worker nuovo + schema D1 vecchio → una dimensione fuori dal vincolo `CHECK`
  fa fallire l'intera transazione di ingest. Per le categorie di dispositivo
  c'è una rete (il collector riscrive il lotto una volta senza profilo); per le
  dimensioni del contesto didattico della migrazione 0010 **non c'è**.

Ordine corretto: **migrazioni → Worker → client**.

## Comandi

Servono le credenziali Cloudflare dell'account (`wrangler login`, oppure
`CLOUDFLARE_API_TOKEN` con i permessi «D1 Edit» e «Workers Scripts Edit»).

```sh
# 1. che cosa risulta già applicato
npx wrangler d1 migrations list no-ai-act-player-insights \
  --config deploy/cloudflare/insights.jsonc --remote

# 2. applicare le migrazioni mancanti (0008, 0009, 0010)
npx wrangler d1 migrations apply no-ai-act-player-insights \
  --config deploy/cloudflare/insights.jsonc --remote

# 3. solo dopo, distribuire il collector e la dashboard
npx wrangler deploy --config deploy/cloudflare/insights.jsonc

# 4. verifica: la dashboard dichiara se la raccolta è attiva
#    https://insights.no-ai-act.eu/  →  riga «Raccolta ... sul backend»
```

`DEVICE_PROFILE=true` e `COLLECTION_ENABLED=true` stanno già in
`deploy/cloudflare/insights.jsonc`: il passo 3 li porta in produzione, e non
serve toccarli dal pannello.

## Dopo la pubblicazione

Da verificare sul sito pubblico, perché da una sessione non è verificabile:
rese di `/de/` e `/nl/`, anteprime social, sitemap (punto 6 della checklist in
`revisione-candidatura/RELEASE_CANDIDATE.md`).
