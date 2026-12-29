#!/usr/bin/env python3
"""Essai de course avec chaque monture jouable, sur la version candidate.

Le banc est déterministe. On vérifie que les trois configurations terminent,
qu'aucun coureur ne tombe dans le recours fantôme et qu'aucune erreur JS
n'apparaît. En cas d'échec, le journal conserve aussi les voies candidates et les blocages latéraux.
Ce test ne remplace pas une vérification visuelle sur iPhone.
"""
import sys
import json
from pathlib import Path

ICI = Path(__file__).resolve().parent
sys.path.insert(0, str(ICI.parent / "commun"))
sys.path.insert(0, str(ICI.parent / "controles"))

from course_avant_apres import course
import jeu

MONTURES = ("kart", "hipster", "vieux")


def main():
    echecs = []
    for monture in MONTURES:
        r = course(jeu.RACINE, monture=monture)
        pas_finis = [s for s, fini in zip(r["sortes"], r["fini"]) if not fini]
        recours = [(s, t["recours"]) for s, t in zip(r["sortes"], r["st"]) if t["recours"]]
        print(f"\n[{monture}]")
        for s, fini, temps, st in zip(r["sortes"], r["fini"], r["temps"], r["st"]):
            print(f"  {s}: {'fini' if fini else 'PAS FINI'} en {temps:.2f}s; arrêt max {st['arret']:.1f}s; recours {len(st['recours'])}")
        for s, st in zip(r["sortes"], r["st"]):
            for numero, historique in enumerate(st.get("details", []), 1):
                print(f"  diagnostic recours {s} #{numero}:")
                for q in historique:
                    print("    " + json.dumps(q, ensure_ascii=False))
        if pas_finis:
            echecs.append(f"{monture}: coureurs pas finis: {', '.join(pas_finis)}")
        if recours:
            echecs.append(f"{monture}: recours fantôme: {recours}")
        if r["erreurs"]:
            echecs.append(f"{monture}: erreurs JavaScript: {r['erreurs'][:5]}")
    if echecs:
        print("\nÉCHECS:")
        for e in echecs:
            print(" - " + e)
        return 1
    print("\nLes trois montures terminent sans recours fantôme ni erreur JavaScript.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
