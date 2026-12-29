#!/usr/bin/env python3
"""TEL-01 · Indice di attrito per caso e imbuto di primo utilizzo.

Legge gli export CSV della dashboard privata. Non si collega al database: una
superficie di accesso ai dati in piu' sarebbe un rischio in cambio di nulla.

    python3 scripts/analysis/attrito.py export-all.csv export-caseId.csv ...

Dalla dashboard servono almeno gli export delle dimensioni `all` e `caseId`
(il collegamento «Esporta CSV» cambia dimensione con il filtro). Lo script
accetta sia `/api/export.csv` sia `/api/export/aggregate-counts.csv`.

Dipendenze: pandas. Nessun scikit-learn.

Tre cose che questo script NON fa, di proposito:
  - non sostituisce con zero i conteggi mancanti. Sotto le dieci osservazioni
    giornaliere il collector sopprime la cella: assente non vuol dire zero;
  - non calcola retention a 1, 7 o 30 giorni. Non esiste nessun identificativo
    che colleghi due visite, quindi quel numero non e' calcolabile e qualunque
    valore prodotto qui sarebbe inventato;
  - non incrocia dimensioni diverse. I conteggi sono marginali e indipendenti.
"""
import sys
from pathlib import Path

import pandas as pd

ALIASES = {"usage_case_completed": "case_completed", "usage_case_left": "case_abandoned",
           "usage_session_completed": "session_completed"}
RICHIESTE = ("day_utc", "event", "dimension", "value", "event_count")


def carica(percorsi: list[Path]) -> pd.DataFrame:
    telai = []
    for percorso in percorsi:
        telaio = pd.read_csv(percorso, dtype=str)
        mancanti = [c for c in RICHIESTE if c not in telaio.columns]
        if mancanti:
            sys.exit(f"{percorso}: colonne mancanti {mancanti}. Serve un export della dashboard.")
        telaio["event_count"] = pd.to_numeric(telaio["event_count"], errors="coerce")
        telaio["event"] = telaio["event"].replace(ALIASES)
        telai.append(telaio[list(RICHIESTE)])
    if not telai:
        sys.exit("Nessun file da leggere.")
    return pd.concat(telai, ignore_index=True).drop_duplicates()


def somma(dati: pd.DataFrame, dimensione: str, evento: str, per_valore: bool = False):
    righe = dati[(dati.dimension == dimensione) & (dati.event == evento)]
    if righe.empty:
        return None
    return righe.groupby("value")["event_count"].sum() if per_valore else righe["event_count"].sum()


def nd(valore) -> str:
    return "n.d." if valore is None or pd.isna(valore) else f"{int(valore)}"


def rapporto(numeratore, denominatore) -> str:
    if numeratore is None or denominatore is None or not denominatore:
        return "n.d."
    return f"{100 * numeratore / denominatore:.1f}%"


def attrito(dati: pd.DataFrame) -> pd.DataFrame:
    eventi = ["case_started", "case_completed", "case_abandoned", "rage_quit",
              "hint_requested", "citation_error"]
    colonne = {evento: somma(dati, "caseId", evento, per_valore=True) for evento in eventi}
    presenti = {k: v for k, v in colonne.items() if v is not None}
    if "case_started" not in presenti:
        sys.exit("Nessun `case_started` sulla dimensione caseId: serve l'export di quella dimensione.")
    tabella = pd.DataFrame(presenti)
    avviati = tabella.get("case_started")
    tabella["tasso_abbandono"] = (tabella.get("case_abandoned") / avviati).round(3) if "case_abandoned" in tabella else pd.NA
    tabella["tasso_attrito"] = (tabella.get("rage_quit") / avviati).round(3) if "rage_quit" in tabella else pd.NA
    tabella["aiuti_per_avvio"] = (tabella.get("hint_requested") / avviati).round(3) if "hint_requested" in tabella else pd.NA
    ordine = "tasso_abbandono" if "case_abandoned" in tabella else "case_started"
    return tabella.sort_values(ordine, ascending=False)


def imbuto(dati: pd.DataFrame) -> None:
    gradini = [("aperture", "game_opened"), ("lingua scelta", "language_selected"),
               ("percorso scelto", "audience_selected"), ("avvii", "game_started"),
               ("tutorial avviati", "tutorial_started"), ("primo caso aperto", "first_case_opened"),
               ("decisioni inviate", "decision_submitted"), ("casi completati", "case_completed")]
    print("\n## Imbuto di primo utilizzo")
    print("Proporzioni fra conteggi di eventi, non coorti di persone seguite nel tempo.\n")
    precedente = None
    for nome, evento in gradini:
        valore = somma(dati, "all", evento)
        print(f"  {nome:<20} {nd(valore):>8}   passaggio dal gradino precedente: {rapporto(valore, precedente)}")
        # Un gradino assente azzera il confronto, come nella dashboard: due
        # gradini non adiacenti non si paragonano.
        precedente = valore


def main() -> None:
    percorsi = [Path(a) for a in sys.argv[1:]]
    if not percorsi:
        sys.exit(__doc__)
    for percorso in percorsi:
        if not percorso.is_file():
            sys.exit(f"{percorso}: file non trovato.")
    dati = carica(percorsi)
    print("## Indice di attrito per caso")
    print("Celle soppresse sotto la soglia appaiono come NaN, non come zero.\n")
    print(attrito(dati).to_string())
    imbuto(dati)
    print("\nNota: retention a 1, 7 e 30 giorni non e' calcolabile da questi dati "
          "(nessun identificativo fra visite). Vedi docs/ANALYTICS.md.")


if __name__ == "__main__":
    main()
