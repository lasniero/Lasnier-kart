#!/usr/bin/env python3
"""La profondeur bâtisse par bâtisse : jusqu'où les caméras du jeu (la piste pis le survol) voient les côtés, l'arrière pis le
toit de chaque bâtisse, pis la profondeur qu'il lui faut pour jamais montrer son bout. Ça change rien dans le jeu : ça mesure,
pis ça écrit RELEVES_RUES/<rue>/profondeur.json, un tableau dans RELEVES_RUES/<rue>/rue.md pis le résumé dans PROGRESSION.md.
    python3 outils/controles/profondeur.py              toutes les rues
    python3 outils/controles/profondeur.py denonville   une rue (le nom de son dossier dans RELEVES_RUES)
Une rue neuve : rien à changer ici. Ses bâtisses entrent dans la liste du jeu pis dans le registre (outils/registre/genere.py),
pis l'outil les prend.
"""
import os, sys, json, time, math
import numpy as np

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, "..", "commun"))
import geometrie as geo
import jeu

SCRIPT = "outils/controles/profondeur.py"


def prepare(bats):
    """Les empreintes dans le sens du jeu, avec la hauteur (celle de la fiche FACADES, sinon les étages × 3 m + 1 m)."""
    out = []
    for b in bats:
        poly, codes = geo.oriente(geo.polygone(b["pt"]), b["f"])
        if len(poly) < 3:
            continue
        H = b["H"] if b["H"] else (b["n"] or 2) * 3 + 1
        out.append({"id": b["id"], "poly": poly, "codes": codes, "H": H, "boite": b["nv"] and codes == "RPAP"})
    return out


def voisins_de(p, tous, marge=1.0):
    xs, zs = [x for x, _ in p["poly"]], [z for _, z in p["poly"]]
    out = []
    for q in tous:
        if q is p:
            continue
        if min(x for x, _ in q["poly"]) > max(xs) + marge or max(x for x, _ in q["poly"]) < min(xs) - marge:
            continue
        if min(z for _, z in q["poly"]) > max(zs) + marge or max(z for _, z in q["poly"]) < min(zs) - marge:
            continue
        out.append(q["poly"])
    return out


def proches(V, p, R):
    cx = sum(x for x, _ in p["poly"]) / len(p["poly"]); cz = sum(z for _, z in p["poly"]) / len(p["poly"])
    r = max(math.dist((cx, cz), q) for q in p["poly"])
    return V[np.hypot(V[:, 0] - cx, V[:, 2] - cz) < R + r]


def main():
    rue = next((a for a in sys.argv[1:] if not a.startswith("-")), None)
    t0 = time.time()
    b = jeu.ouvre()
    try:
        bats = jeu.lire_batisses(b)
        Vc = np.array(jeu.vues_course(b), dtype=np.float64)
        Vs = np.array(jeu.vues_survol(b), dtype=np.float64)
        erreurs = list(b.err)
    finally:
        b.fin()
    polys = prepare(bats)
    g = geo.Grille([(p["poly"], p["H"]) for p in polys], geo.bornes_de([p["poly"] for p in polys], np.vstack([Vc[:, :3], Vs])))
    fi = jeu.fiches()
    par_rue = {}
    for p in polys:
        info = fi.get(p["id"], {"dossier": "autres", "adresse": None})
        if rue and info["dossier"] != rue:
            continue
        vc = proches(Vc, p, 150)
        r = geo.analyse(p, g, vc[:, :3], proches(Vs, p, 400), voisins_de(p, polys), dc=vc[:, 3])
        par_rue.setdefault(info["dossier"], []).append({"id": p["id"], "adresse": info.get("adresse"), "cotes": p["codes"], "boite_12m": p["boite"], **r})
    resume = []
    for dos, rs in sorted(par_rue.items()):
        rs.sort(key=lambda x: (-x.get("prolongement_vu_piste_m", 0) + x["profondeur_jeu_m"], x["id"]))
        d = os.path.join(jeu.REG, dos)
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, "profondeur.json"), "w", encoding="utf-8") as fh:
            json.dump({"outil": SCRIPT, "vues_piste": int(len(Vc)), "vues_survol": int(len(Vs)), "batisses": rs}, fh, ensure_ascii=False, indent=1)
        c = {"courtes": sum(1 for x in rs if x["verdict"].startswith("trop courte")),
             "survol": sum(1 for x in rs if "du survol, on voit le bout" in x["verdict"]),
             "simple": sum(1 for x in rs if "rester simple" in x["verdict"]),
             "jamais": sum(1 for x in rs if x["verdict"].startswith("jamais")),
             "sans_voisin": sum(1 for x in rs if x["colles_sans_voisin"])}
        resume.append((dos, len(rs), c))
        lignes = ["| Numéro OSM | Adresse | Profondeur dans le jeu (m) | Vue de la piste (m) | Profondeur minimale (m) | Du survol | Ce que ça donne |",
                  "|---|---|---|---|---|---|---|"]
        for x in rs:
            surv = ", ".join(t for t, v in (("le toit", x["toit_vu_survol"]), ("les côtés", x["cotes_vus_survol"]), ("l'arrière", x["arriere_vu_survol"])) if v) or "rien"
            vu = x.get("prolongement_vu_piste_m", x["profondeur_vue_piste_m"]) if x["boite_12m"] else x["profondeur_vue_piste_m"]
            v = x["verdict"] + (f"; {len(x['colles_sans_voisin'])} côté libre (sans voisin collé) : son mur se voit" if x["colles_sans_voisin"] else "")
            lignes.append("| " + " | ".join(jeu.cellule(t) for t in (x["id"], x["adresse"], x["profondeur_jeu_m"], vu, x["profondeur_minimale_m"], surv, v)) + " |")
        tete = (f"**{len(rs)} bâtisses** mesurées avec {len(Vc)} places de la caméra de la course pis {len(Vs)} du survol. "
                f"{c['courtes']} trop courtes vues de la piste, {c['survol']} dont le bout se voit du survol, {c['simple']} dont le fond "
                f"se voit jamais (il peut rester simple), {c['jamais']} jamais vues, {c['sans_voisin']} avec un côté libre marqué collé (le mur est là, sans voisin : il se voit).\n\n"
                "« Vue de la piste » : jusqu'où, à partir de la façade, la caméra de la course voit les côtés (pour une boîte de 12 m, "
                "en la prolongeant jusqu'à 30 m). « Profondeur minimale » : ce qu'il faut pour jamais voir le bout de la piste. "
                "Rien a changé dans le jeu.\n\n")
        jeu.remplace_auto(os.path.join(d, "rue.md"), "profondeur", tete + "\n".join(lignes), SCRIPT)
    if not rue:
        t = ["| Rue | Bâtisses | Trop courtes (piste) | Bout vu du survol | Fond jamais vu | Jamais vues | Côté libre marqué collé |", "|---|---|---|---|---|---|---|"]
        t += [f"| [{dos}]({dos}/rue.md) | {n} | {c['courtes']} | {c['survol']} | {c['simple']} | {c['jamais']} | {c['sans_voisin']} |" for dos, n, c in resume]
        jeu.remplace_auto(os.path.join(jeu.REG, "PROGRESSION.md"), "profondeur", "**La profondeur des bâtisses** (le détail dans chaque rue.md) :\n\n" + "\n".join(t), SCRIPT)
    print(f"vues : piste {len(Vc)}, survol {len(Vs)}; erreurs du jeu : {len(erreurs)}; {round(time.time() - t0)} s")
    for dos, n, c in resume:
        print(f"  {dos} : {n} bâtisses — trop courtes {c['courtes']}, bout vu du survol {c['survol']}, fond jamais vu {c['simple']}, "
              f"jamais vues {c['jamais']}, côté libre marqué collé {c['sans_voisin']}")
    return 0 if not erreurs else 1


if __name__ == "__main__":
    sys.exit(main())
