#!/usr/bin/env python3
"""TEL-01 · Raggruppamento esplorativo degli stili di gioco.

Legge gli export JSON delle singole sessioni scaricati dal registro consensuale
della dashboard privata (pulsante «Scarica sessione JSON»).

    python3 scripts/analysis/profili.py sessioni/*.json [--gruppi 4]

Dipendenze: pandas, numpy. Il k-means e' implementato qui in una ventina di
righe invece di aggiungere scikit-learn al progetto.

LIMITI, da riportare insieme a qualunque risultato:
  - la popolazione e' autoselezionata e composta di soli maggiorenni che hanno
    acconsentito. Non e' un campione rappresentativo dei giocatori e non va
    presentato come tale;
  - con poche decine di sessioni il raggruppamento non e' affidabile. E'
    esplorativo: suggerisce dove guardare, non dimostra che quei gruppi esistano;
  - l'identificatore di sessione non compare nell'output: le righe sono
    numerate dall'ordine di lettura;
  - i nomi dei gruppi li mette chi legge, non questo script. Qui i gruppi sono
    numerati e descritti dalle loro medie, perche' chiamarne uno «metodico»
    sarebbe un'interpretazione travestita da risultato;
  - `minuti_attivi` viene dagli heartbeat: e' una stima di presenza con la
    scheda visibile e attiva, non tempo di lettura ne' di apprendimento.
"""
import json
import sys
from collections import Counter
from pathlib import Path

import numpy as np
import pandas as pd

CARATTERISTICHE = ["reperti_aperti", "reperti_citati", "confronti", "revisioni",
                   "aiuti", "minuti_attivi", "casi_completati", "testi_salvati"]


def vettore(contenuto: dict, origine: str) -> dict | None:
    sessione, eventi = contenuto.get("session"), contenuto.get("events")
    if not isinstance(sessione, dict) or not isinstance(eventi, list):
        print(f"  saltato {origine}: non e' un export di sessione.", file=sys.stderr)
        return None
    tipi = Counter(str(e.get("event_type")) for e in eventi if isinstance(e, dict))
    attivo = sum(float(e.get("properties", {}).get("activeMs", 0) or 0)
                 for e in eventi if isinstance(e, dict) and e.get("event_type") == "heartbeat")
    # L'identificatore della sessione resta fuori dalla tabella: l'output
    # finisce in appunti e presentazioni, e un id accanto al profilo di gioco
    # di quella sessione la rende ritrovabile nel registro. Qui le righe sono
    # numerate dalla lettura, e il numero non riporta a nulla.
    return {"reperti_aperti": tipi["evidence_opened"], "reperti_citati": tipi["evidence_cited"],
            "confronti": tipi["evidence_compared"], "revisioni": tipi["hypothesis_revised"],
            "aiuti": tipi["hint_requested"], "minuti_attivi": round(attivo / 60000, 1),
            "casi_completati": tipi["case_completed"], "testi_salvati": tipi["writing_saved"]}


def kmeans(punti: np.ndarray, gruppi: int, semi: int = 20260101) -> np.ndarray:
    """k-means++ essenziale. Seme fisso: due esecuzioni sugli stessi dati devono
    dare lo stesso risultato, altrimenti non e' un'analisi, e' un sorteggio."""
    rng = np.random.default_rng(semi)
    centri = [punti[rng.integers(len(punti))]]
    while len(centri) < gruppi:
        distanze = np.min([((punti - c) ** 2).sum(axis=1) for c in centri], axis=0)
        totale = distanze.sum()
        scelta = rng.integers(len(punti)) if totale <= 0 else rng.choice(len(punti), p=distanze / totale)
        centri.append(punti[scelta])
    centri = np.array(centri, dtype=float)
    etichette = np.zeros(len(punti), dtype=int)
    for _ in range(100):
        nuove = np.argmin(((punti[:, None, :] - centri[None, :, :]) ** 2).sum(axis=2), axis=1)
        if np.array_equal(nuove, etichette) and _:
            break
        etichette = nuove
        for g in range(gruppi):
            if (etichette == g).any():
                centri[g] = punti[etichette == g].mean(axis=0)
    return etichette


def main() -> None:
    argomenti = sys.argv[1:]
    gruppi = 3
    if "--gruppi" in argomenti:
        indice = argomenti.index("--gruppi")
        gruppi = int(argomenti[indice + 1])
        del argomenti[indice:indice + 2]
    percorsi = [Path(a) for a in argomenti]
    if not percorsi:
        sys.exit(__doc__)
    righe = []
    for percorso in percorsi:
        if not percorso.is_file():
            sys.exit(f"{percorso}: file non trovato.")
        try:
            riga = vettore(json.loads(percorso.read_text(encoding="utf-8")), percorso.name)
        except (json.JSONDecodeError, UnicodeDecodeError) as errore:
            print(f"  saltato {percorso.name}: {errore}", file=sys.stderr)
            continue
        if riga:
            righe.append(riga)
    if not righe:
        sys.exit("Nessuna sessione leggibile.")
    tabella = pd.DataFrame(righe)
    tabella.index = pd.RangeIndex(1, len(tabella) + 1, name="riga")
    print(f"## {len(tabella)} sessioni consensuali lette\n")
    print(tabella.to_string())
    if len(tabella) < gruppi * 3:
        print(f"\nSessioni insufficienti per {gruppi} gruppi: ne servono almeno {gruppi * 3} "
              "perche' il raggruppamento dica qualcosa. Fermo qui di proposito.")
        return
    grezzi = tabella[CARATTERISTICHE].to_numpy(dtype=float)
    # Con meno vettori distinti dei gruppi chiesti, k-means++ ripescherebbe lo
    # stesso centro due volte e `argmin` assegnerebbe tutto al primo: lo script
    # direbbe «quattro gruppi» mostrandone tre. Meglio dirlo.
    distinti = len(np.unique(grezzi, axis=0))
    if distinti < gruppi:
        print(f"\nProfili distinti: {distinti}, meno dei {gruppi} gruppi chiesti. "
              f"Procedo con {distinti} {'gruppo' if distinti == 1 else 'gruppi'} invece di "
              "dichiararne piu' di quanti i dati ne contengano.")
        gruppi = distinti
    scarto = grezzi.std(axis=0)
    normalizzati = (grezzi - grezzi.mean(axis=0)) / np.where(scarto > 0, scarto, 1)
    tabella["gruppo"] = kmeans(normalizzati, gruppi)
    print(f"\n## Medie per gruppo ({gruppi} gruppi, esplorativo)\n")
    print(tabella.groupby("gruppo")[CARATTERISTICHE].mean().round(2).to_string())
    print("\n## Appartenenza\n")
    print(tabella[["gruppo"]].to_string())
    print("\nPopolazione autoselezionata di soli maggiorenni consenzienti: non e' un "
          "campione rappresentativo dei giocatori. I nomi dei gruppi li mette chi legge.")


if __name__ == "__main__":
    main()
