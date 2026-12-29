#!/usr/bin/env python3
"""Remplit le registre des rues (RELEVES_RUES/) avec ce que le jeu pis le dépôt savent déjà.

Pour chaque bâtisse du jeu, une fiche RELEVES_RUES/<rue>/maisons/<numéro OSM>.json :
  "auto"   est réécrite à chaque fois : d'où vient chaque affaire pis à quel point on en est sûr;
  "manuel" est jamais touchée par le script : le statut décidé, les photos d'Éric, les corrections, les notes.
Pis le tableau de chaque rue (RELEVES_RUES/<rue>/rue.md) pis celui de RELEVES_RUES/PROGRESSION.md.
La géométrie reste dans js/ (FACADES, CARTE, NOUV) : la fiche la décrit, elle la recopie pas.
Rouler : python3 outils/registre/genere.py   (ça ouvre le jeu dans le banc, sans internet)
"""
import os, sys, re, json, glob, unicodedata, datetime
from collections import Counter

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(ICI, "..", ".."))
REG = os.path.join(RACINE, "RELEVES_RUES")
sys.path.insert(0, os.path.join(ICI, "..", "banc"))
sys.path.insert(0, os.path.join(ICI, "..", "commun"))
import jeu as jeu_commun  # (genere.py a sa propre fonction jeu())

ORDRE_RUES = ["monk", "monk-nord", "briand", "briand-sud-springland", "denonville", "cardinal", "autres"]
TITRES = {"monk": "Boulevard Monk (pis les bâtisses de coin)", "monk-nord": "Monk au nord, près de Denonville pis du passage (NOUV.MN)", "briand": "Briand, en face du parc Garneau",
          "briand-sud-springland": "Briand au sud du parc Garneau, pis Springland", "denonville": "Rue Denonville",
          "cardinal": "Rue Cardinal", "autres": "Fiches de façade sans bâtisse dans la carte"}
NOUVELLES = {"briand-sud-springland", "denonville", "cardinal"}  # bâties avec la règle des 12 m de profondeur
# Ce qui est déjà décidé : écrit dans "manuel" juste à la création de la fiche, jamais par-dessus.
DEPART = {i: "à mesurer (un des 5 triplex pas encore mesurés)"
          for i in ("1248459701", "1248459702", "1248459866", "1248459868", "1248473283")}
DEPART_RUE = {"briand-sud-springland": "à refaire (tâche 136 : les façades de Springland pis Briand sud)"}
SPECIAUX = ("singh", "greenstop", "caserne", "cafe", "murale", "ecole", "caisse", "moderne")
ORDRE_MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."]
DATE = re.compile(r"\b(janv(?:ier)?|f[ée]vr(?:ier)?|mars|avr(?:il)?|mai|juin|juil(?:let)?|ao[ûu]t|sept(?:embre)?|"
                  r"oct(?:obre)?|nov(?:embre)?|d[ée]c(?:embre)?)\.?\s+(20[0-2]\d)\b", re.I)
ERIC = re.compile(r"photos?\s+(?:d['’]\s*|à\s+)Éric", re.I)
ADR = re.compile(r"\b(\d{3,5}(?:[-–]\d{1,5})?)\s*,?\s*(?:boul\.|boulevard|rue|av\.|avenue)?\s*"
                 r"(?:Monk|Denonville|Cardinal|Briand|Springland|Jolicoeur|De Biencourt|Jacques-Hertel|Allard|Beaulieu)\b")


def sans_accents(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


def dossier_de(nom):
    return re.sub(r"[^a-z0-9]+", "-", sans_accents(nom).lower()).strip("-")


def mois(tok):
    t = sans_accents(tok).lower()
    for p, v in (("janv", "janv."), ("fevr", "févr."), ("mars", "mars"), ("avr", "avr."), ("mai", "mai"), ("juin", "juin"),
                 ("juil", "juil."), ("aout", "août"), ("sept", "sept."), ("oct", "oct."), ("nov", "nov."), ("dec", "déc.")):
        if t.startswith(p):
            return v


def dates_de(txt):
    v = {f"{mois(m.group(1))} {m.group(2)}" for m in DATE.finditer(txt or "")}
    v.discard("déc. 2026")  # le mois des notes elles-mêmes, pas celui d'une image
    return sorted(v, key=lambda d: (d.split()[1], ORDRE_MOIS.index(d.split()[0])))


def age_ans(d):
    """L'âge d'une image en années, à partir de sa date (« oct. 2020 »)."""
    m, a = d.split()
    t = datetime.date.today()
    return (t.year + (t.month - 1) / 12) - (int(a) + ORDRE_MOIS.index(m) / 12)


ETIQ = {"empreinte": "empreinte", "profondeur": "profondeur", "facade": "façade", "etages": "étages", "hauteur": "hauteur", "couleurs": "couleurs"}


def cellule(v):
    return "" if v is None else str(v).replace("|", "\\|").replace("\n", " ")


def ecrit(chemin, texte):
    os.makedirs(os.path.dirname(chemin), exist_ok=True)
    if os.path.exists(chemin) and open(chemin, encoding="utf-8").read() == texte:
        return False
    with open(chemin, "w", encoding="utf-8") as f:
        f.write(texte)
    return True


def remplace_auto(chemin, nom, contenu, tete):
    d, f = f"<!-- AUTO:DEBUT {nom} -->", f"<!-- AUTO:FIN {nom} -->"
    bloc = f"{d}\n_Généré par `outils/registre/genere.py` : on l'écrit pas à la main._\n\n{contenu.rstrip()}\n{f}"
    t = open(chemin, encoding="utf-8").read() if os.path.exists(chemin) else tete.rstrip() + "\n"
    if d in t and f in t:
        t = t[:t.index(d)] + bloc + t[t.index(f) + len(f):]
    else:
        t = t.rstrip() + "\n\n" + bloc + "\n"
    return ecrit(chemin, t)


def jeu(inv=None):
    """Ce que le jeu a pour vrai, lu dans le banc : les listes de bâtisses pis le résumé de chaque fiche FACADES."""
    from banc import Banc
    b = Banc(w=200, h=150, mobile=False)
    try:
        return b.js("""()=>{
  const els = (f) => [...(f.el || []), ...((f.R && f.R.el) || []), ...(f.segs || []).flatMap((s) => s.el || []), ...(f.Rsegs || []).flatMap((s) => s.el || [])];
  const resume = (f) => { const t = {}; for (const e of els(f)) t[e[0]] = (t[e[0]] || 0) + 1;
    return { n: f.n ?? null, H: f.H ?? null, mur: f.mur ?? null, mat: f.mat ?? null, t: f.t ?? null, p: f.p ?? null, champs: Object.keys(f), pieces: t }; };
  const centre = (p) => { let x = 0, z = 0; for (const q of p) { x += q[0] / p.length; z += q[1] / p.length; } return [+x.toFixed(1), +z.toFixed(1)]; };
  const paires = (v, conv) => { const p = []; for (let i = 0; i < v.length; i += 2) p.push(conv(v[i], v[i + 1])); return p; };
  const out = { carte: [], nouv: [], bs: {}, fiches: {} };
  for (const x of CARTE.batiments) { const p = paires(x.pt, (a, b) => [a, b]);
    out.carte.push({ id: String(x.id), s: x.s, lat: x.l, cotes: x.f, n: x.n ?? null, c: x.c ?? null, t: x.t ?? null, sp: x.x ?? null, centre: centre(p), coins: p.length }); }
  for (const x of NOUV.BAT) out.nouv.push({ id: String(x.id), rue: x.rue, cote: x.cote, centre: centre(x.pts), coins: x.pts.length });
  for (const [id, v] of Object.entries(NOUV.BS)) { const p = paires(v, NOUV.G); out.bs[id] = { centre: centre(p), coins: p.length }; }
  out.listes = {};
  for (const [k, v] of Object.entries(NOUV)) { if (k === "BS" || !v || typeof v !== "object" || Array.isArray(v)) continue;
    const ids = Object.keys(v); if (!ids.length || !ids.every((i) => i.length >= 6 && !isNaN(+i) && Array.isArray(v[i]) && typeof v[i][0] === "number")) continue;
    out.listes[k] = {}; for (const i of ids) { const p = paires(v[i], NOUV.G); out.listes[k][i] = { centre: centre(p), coins: p.length }; } }
  for (const [id, f] of Object.entries(FACADES)) out.fiches[id] = resume(f);
  out.inv = INV.map(([a, b]) => NOUV.G(a, b));
  return out; }""".replace("INV.map", json.dumps(inv or []) + ".map"))
    finally:
        b.fin()


def bloc_js(src, motif):
    m = re.search(motif, src)
    if not m:
        return ""
    i, d = src.index("{", m.start()), 0
    for j in range(i, len(src)):
        d += {"{": 1, "}": -1}.get(src[j], 0)
        if d == 0:
            return src[i:j + 1]
    return ""


def commentaires(src):
    """Le commentaire écrit juste au-dessus de chaque fiche dans FACADES (js/facades.js)."""
    L = src.split("\n")
    i0 = next(i for i, l in enumerate(L) if l.startswith("const FACADES = {"))
    com, d, out = [], 1, {}
    for k, l in enumerate(L[i0 + 1:], i0 + 2):
        s = re.sub(r'"(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\'|`[^`]*`', '""', l).split("//")[0]
        if d == 1:
            m = re.match(r"\s*(\d{6,})\s*:", l)
            if l.strip().startswith("//"):
                com.append(l.strip()[2:].strip())
            elif m:
                out[m.group(1)] = (" ".join(com), f"js/facades.js:{k}")
                com = []
        d += sum(s.count(c) for c in "{[(") - sum(s.count(c) for c in "}])")
        if d <= 0:
            break
    return out


def speciaux_ids(src):
    sp = {}
    for l in src.split("\n"):
        noms = re.findall(r"\b(" + "|".join(SPECIAUX) + r")\b", l)
        if noms:
            for i in re.findall(r"\b(\d{8,})\b", l):
                sp.setdefault(i, noms[0])
    return sp


def fichiers_notes():
    l = ["NOTES-RELEVE.md", "PHOTOS-A-PRENDRE.md"]
    for motif in ("releve/*.md", "releve/notes/*.md", "releve/notes/*.txt"):
        l += sorted(os.path.relpath(p, RACINE) for p in glob.glob(os.path.join(RACINE, motif)))
    return [p for p in l if os.path.exists(os.path.join(RACINE, p))]


def index_notes():
    """Les lignes des notes de relevé qui nomment une bâtisse (par son numéro OSM, ou par son adresse sur Monk)."""
    par_id, par_adr = {}, {}
    for rel in fichiers_notes():
        for k, l in enumerate(open(os.path.join(RACINE, rel), encoding="utf-8", errors="replace"), 1):
            ref, l = f"{rel}:{k}", l.strip()
            for i in set(re.findall(r"\b(\d{8,})\b", l)):
                par_id.setdefault(i, []).append((ref, l))
            if "Monk" in l:
                for a in set(re.findall(r"\b(\d{4})\b", l)):
                    par_adr.setdefault(a, []).append((ref, l))
    return par_id, par_adr


def adresses_avancement():
    out, p = {}, os.path.join(RACINE, "releve", "notes", "avancement.md")
    if not os.path.exists(p):
        return out
    for l in open(p, encoding="utf-8"):
        m = re.match(r"\s*-\s*(\d{8,})\s+(\d{3,5}(?:[-–]\d{1,5})?)\b\s*(.*)$", l.rstrip())
        if m:
            reste = m.group(3).strip()
            p_ = re.match(r"\(([^)]*)\)", reste)
            nom = p_.group(1) if p_ else re.split(r"\s+[—–:-]\s+|\s*;\s*", reste)[0]
            out[m.group(1)] = (m.group(2), nom.strip()[:60] or None)
    return out


def cotes_nouv(nouv):
    """Le côté de la rue (nord/sud ou est/ouest) d'après où sont les bâtisses de chaque côté (cote = -1 ou 1 dans NOUV.BAT)."""
    g = {}
    for x in nouv:
        g.setdefault((x["rue"], x["cote"]), []).append(x["centre"])
    moy = {k: (sum(c[0] for c in v) / len(v), sum(c[1] for c in v) / len(v)) for k, v in g.items()}
    sens, res = {}, {}
    for rue in {k[0] for k in moy}:
        a, b = moy.get((rue, -1)), moy.get((rue, 1))
        if a and b:
            if abs(a[1] - b[1]) >= abs(a[0] - b[0]):
                sens[rue] = {-1: "nord" if a[1] < b[1] else "sud", 1: "sud" if a[1] < b[1] else "nord"}
            else:
                sens[rue] = {-1: "ouest" if a[0] < b[0] else "est", 1: "est" if a[0] < b[0] else "ouest"}
    ref = next(iter(sens.values()), None)
    for rue, c in moy:
        res[(rue, c)] = sens[rue][c] if rue in sens else (f"{ref[c]} (déduit d'une autre rue)" if ref else None)
    return res


def arbres_ville():
    """{(fichier, rue ou parc): (nombre d'arbres, lu le)} à partir des inventaires de la Ville déjà lus (releve/*.csv)."""
    res = {}

    def lu(p):
        m = re.search(r"lu le (\d{1,2} \S+ 20\d\d)", open(p, encoding="utf-8").readline())
        return m.group(1).strip() if m else None
    for rel, rue in (("releve/monk.csv", "Monk"), ("releve/parc.csv", "parc Garneau")):
        p = os.path.join(RACINE, rel)
        if os.path.exists(p):
            res[(rel, rue)] = (sum(1 for l in open(p, encoding="utf-8") if l.strip() and not l.startswith("#")), lu(p))
    p = os.path.join(RACINE, "releve", "rues.csv")
    if os.path.exists(p):
        d = lu(p)
        for l in open(p, encoding="utf-8"):
            if l.strip() and not l.startswith("#"):
                k = ("releve/rues.csv", l.split(",")[0].strip())
                res[k] = (res.get(k, (0,))[0] + 1, d)
    return res


def arbres_par_dossier(inv, xz, bats, arbres, rayon=40):
    """Les arbres de l'inventaire de la Ville comptés par la place : chacun va au dossier de la bâtisse la plus proche (à 40 m ou
    moins). {dossier: [(fichier, rue ou parc, nombre, lu le)]}"""
    centres = [(dos, x["centre"]) for dos, x in bats.values() if x.get("centre")]
    compte = {}
    for (src, rue, *_), (x, z) in zip(inv, xz):
        dd, dos = min(((x - c[0]) ** 2 + (z - c[1]) ** 2, dos) for dos, c in centres)
        if dd <= rayon * rayon:
            k = (src, rue or ("Monk" if "monk" in src else "parc Garneau" if "parc" in src else ""))
            compte.setdefault(dos, {}); compte[dos][k] = compte[dos].get(k, 0) + 1
    lu = {src: d for (src, _), (_, d) in arbres.items()}
    return {dos: [(src, rue, n, lu.get(src)) for (src, rue), n in sorted(v.items())] for dos, v in compte.items()}


def panos_denonville():
    """Les panos Street View de releve/denonville-2026.md : kN -> le numéro du pano pis sa place (« ~ » = à peu près)."""
    p, res = os.path.join(RACINE, "releve", "denonville-2026.md"), {}
    if os.path.exists(p):
        for l in open(p, encoding="utf-8"):
            m = re.match(r"-\s*(k\d+)\s+(\S+)\s+\((~?)(-?[\d.]+),\s*(-?[\d.]+)\)", l.strip())
            if m:
                res[m.group(1)] = {"pano": m.group(2), "lat": float(m.group(4)), "lon": float(m.group(5)), "a_peu_pres": bool(m.group(3))}
    return res


def main():
    inv = jeu_commun.arbres_inventaire()
    r = jeu([[a[4], a[5]] for a in inv])
    T = {f: open(os.path.join(RACINE, f), encoding="utf-8").read() for f in ("js/facades.js", "js/nouvelles.js", "js/ville.js")}
    coms, sp = commentaires(T["js/facades.js"]), speciaux_ids(T["js/ville.js"])
    sp.update({x["id"]: x["sp"] for x in r["carte"] if x.get("sp")})  # Speciaux[b.x] dans js/ville.js
    panos = panos_denonville()
    fen = set(re.findall(r"^\s*(\d{6,})\s*:", bloc_js(T["js/ville.js"], r"\bFEN\s*=\s*\{"), re.M))
    lignes_js = {}
    for f, src in T.items():
        for k, l in enumerate(src.split("\n"), 1):
            for i in set(re.findall(r"\b(\d{8,})\b", l)):
                lignes_js.setdefault(i, (f"{f}:{k}", l))
    osm = {}
    for p in sorted(glob.glob(os.path.join(RACINE, "donnees", "osm", "batiments_*.txt"))):
        for l in open(p, encoding="utf-8"):
            if ";" in l:
                osm[l.split(";")[0].strip()] = os.path.relpath(p, RACINE)
    fj = {str(e["id"]): e for e in json.load(open(os.path.join(RACINE, "releve", "notes", "facades.json"), encoding="utf-8"))}
    av, (par_id, par_adr), arbres, fiches = adresses_avancement(), index_notes(), arbres_ville(), r["fiches"]

    bats = {}
    for x in r["carte"]:
        bats[x["id"]] = ("briand" if "briand" in osm.get(x["id"], "") else "monk", dict(x, liste="CARTE.batiments (js/carte.js)"))
    cotes = cotes_nouv(r["nouv"])
    for x in r["nouv"]:
        bats.setdefault(x["id"], (dossier_de(x["rue"]), dict(x, liste="NOUV.BAT (js/nouvelles.js)", cote_txt=cotes.get((x["rue"], x["cote"])))))
    aussi_bs = set()
    for i, x in r["bs"].items():
        if i in bats:
            aussi_bs.add(i)
        else:
            bats[i] = ("briand-sud-springland", dict(x, id=i, liste="NOUV.BS (js/nouvelles.js)"))
    for nom_liste, liste in r.get("listes", {}).items():
        for i, x in liste.items():
            if i not in bats:
                bats[i] = ("monk-nord" if nom_liste == "MN" else dossier_de("nouv-" + nom_liste), dict(x, id=i, liste=f"NOUV.{nom_liste} (js/nouvelles.js)"))
    for i in fiches:
        bats.setdefault(i, ("autres", {"id": i, "liste": "FACADES seulement"}))
    arb_dos = arbres_par_dossier(inv, r.get("inv") or [], bats, arbres)

    def cle(kv):
        dos, x = kv[1]
        return (ORDRE_RUES.index(dos) if dos in ORDRE_RUES else 99, x.get("s", (x.get("centre") or [0])[0]), kv[0])

    rangs, compte, ecrites, faits = {}, {}, 0, set()
    for i, (dos, x) in sorted(bats.items(), key=cle):
        f = fiches.get(i)
        com, ref_com = coms.get(i, ("", ""))
        if not com and i in lignes_js:
            ref_com, l = lignes_js[i]
            com = l.split("//", 1)[1].strip() if "//" in l else ""
            ref_com = ref_com if com else ""
        adr, nom = av.get(i, (None, None))
        if not adr:
            m = ADR.search(com)
            adr = m.group(1) if m else None
        notes = list(par_id.get(i, []))
        if dos == "monk" and adr:
            notes += [n for n in par_adr.get(re.split(r"[-–]", adr)[0], []) if n not in notes]
        if not adr:
            for _, l in notes:
                m = ADR.search(l)
                if m:
                    adr = m.group(1)
                    break
        e = fj.get(i)
        cam = bool(e and e.get("cam"))
        eric = ([ref_com] if ERIC.search(com) else []) + [ref for ref, l in notes if ERIC.search(l)]
        ds = dates_de(" ".join([com] + [l for _, l in notes]))
        sources = []
        if eric:
            sources.append({"type": "photo d'Éric", "ou": eric[:6]})
        if cam:
            ouest = (e.get("lat") if e.get("lat") is not None else x.get("lat", 0)) > 0
            sources.append({"type": "Street View", "date": "août 2024", "date_vient_de": "l'en-tête de js/facades.js (le relevé des façades de Monk)",
                            "camera": {"lat": e["cam"][0], "lon": e["cam"][1], "cap": 247 if ouest else 67}, "ou": "releve/notes/facades.json"})
        if ds:
            sources.append({"type": "images datées (dates écrites dans les notes)", "dates": ds,
                            "ou": ([ref_com] if dates_de(com) else []) + [ref for ref, l in notes if dates_de(l)][:8]})
        sources.append({"type": "OpenStreetMap", "quoi": "l'empreinte", "ref": f"way/{i}", "ou": osm.get(i) or x.get("liste")})
        den = [(ref, l) for ref, l in notes if ref.startswith("releve/denonville-2026.md")]
        den_src = None
        if den and dos in ("denonville", "cardinal"):
            propres = dates_de(" ".join(l for _, l in den))
            if propres:
                date, vient = propres[-1], "les lignes de la bâtisse dans releve/denonville-2026.md"
            elif dos == "cardinal":
                date, vient = "sept. 2023", "NOTES-RELEVE.md (« Denonville pis Cardinal ») : Cardinal en sept. 2023"
            else:
                date, vient = "oct. 2020", "l'en-tête de releve/denonville-2026.md"
            den_src = {"type": "Street View", "date": date, "date_vient_de": vient, "ou": [ref for ref, _ in den][:4]}
            k = next((m for _, l in den for m in re.findall(r"\b(k\d+)([NS])\b", l)), None)
            if dos == "denonville" and k and k[0] in panos:
                den_src["camera"] = dict(panos[k[0]], cap=4 if k[1] == "N" else 184)
            sources.insert(len(sources) - 1, den_src)
        datee = bool(eric or cam or ds or den_src)
        pieces = sum(((f or {}).get("pieces") or {}).values())
        etat = (f"spéciale ({sp[i]})" if i in sp else "relevée" if pieces else "relevée (FEN)" if i in fen
                else "simple" if f else "sans fiche")
        n = f.get("n") if f else x.get("n")
        fi = {"empreinte": "confirmé (OSM)" if (i in osm or x.get("liste", "").startswith("NOUV")) else "estimé (pas dans les fichiers OSM du dépôt)",
              "profondeur": "estimé (la règle des 12 m des nouvelles rues)" if dos in NOUVELLES else "inconnu (à vérifier dans js/nouvelles.js)" if dos == "monk-nord" else "confirmé (OSM)",
              "facade": "inconnu" if etat == "sans fiche" else ("confirmé" if datee else "estimé (source pas notée)"),
              "etages": "inconnu" if n is None else ("confirmé" if datee and etat != "sans fiche" else "estimé"),
              "hauteur": "estimé" if ((f or {}).get("H") or n) else "inconnu",
              "couleurs": "estimé" if ((f or {}).get("mur") or x.get("c")) else "inconnu"}
        jeu_ = {"liste": x.get("liste"), "fiche_facades": bool(f), "fen": i in fen, "speciale": sp.get(i), "aussi_dans_NOUV_BS": i in aussi_bs}
        if f:
            jeu_.update({k: f[k] for k in ("n", "H", "mur", "mat", "t", "p")}, champs=f["champs"], pieces=f["pieces"])
        elif "c" in x:
            jeu_.update({"n": x.get("n"), "mur": x.get("c"), "t": x.get("t"), "vient_de": "js/carte.js (étages pis couleurs vus de la rue)"})
        if "s" in x:
            pos = {"repere": "Monk : s vers le sud depuis Jacques-Hertel, lat > 0 = ouest (m)", "s": x["s"], "lat": x["lat"],
                   "centre_xz": x.get("centre"), "cotes_empreinte": x.get("cotes")}
        elif "centre" in x:
            pos = {"repere": "monde : x = est, z = sud (m)", "centre_xz": x["centre"], "coins": x.get("coins")}
        else:
            pos = None
        if e:
            pos = dict(pos or {}, releve={k: e.get(k) for k in ("s0", "s1", "L", "lat", "n")})
        cote = ("ouest" if x["lat"] > 0 else "est") if dos == "monk" and "lat" in x else x.get("cote_txt")
        auto = {"etat": etat, "position": pos, "jeu": jeu_, "description": com or None, "description_ou": ref_com or None,
                "sources": sources, "fiabilite": fi, "notes": [ref for ref, _ in notes][:12]}
        chemin = os.path.join(REG, dos, "maisons", f"{i}.json")
        try:
            manuel = json.load(open(chemin, encoding="utf-8")).get("manuel")
        except (OSError, ValueError):
            manuel = None
        if not manuel:
            manuel = {"statut": DEPART.get(i) or DEPART_RUE.get(dos), "adresse": None, "nom": None, "photos_eric": [], "fiabilite": {}, "notes": ""}
        dates_img = [s["date"] for s in sources if s.get("date")] + ds
        manques = [f"{ETIQ[k]} : inconnu" for k, v in fi.items() if v.startswith("inconnu")]
        if not datee:
            manques.append("aucune source datée")
        if not (manuel.get("adresse") or adr):
            manques.append("pas d'adresse")
        if dates_img:
            plus = min(dates_img, key=age_ans)
            if age_ans(plus) > 3:
                manques.append(f"image la plus récente : {plus} (plus de 3 ans)")
        auto["manques"] = manques
        doc = {"id": i, "rue": TITRES.get(dos, dos), "adresse": adr, "nom": nom, "cote": cote, "auto": auto, "manuel": manuel}
        ecrites += ecrit(chemin, json.dumps(doc, ensure_ascii=False, indent=1) + "\n")
        faits.add(chemin)
        c = compte.setdefault(dos, Counter())
        c["FEN" if etat.startswith("relevée (") else etat.split(" (")[0]] += 1
        c["statut"] += bool(manuel.get("statut"))
        c["datee"] += datee
        c["eric"] += bool(eric)
        c["adresse"] += bool(manuel.get("adresse") or adr)
        c["manque"] += bool(manques)
        resume_src = ", ".join((["photo d'Éric"] if eric else []) + (["Street View août 2024"] if cam else []) + ([f"Street View {den_src['date']}"] if den_src else []) + ds)
        rangs.setdefault(dos, []).append([i, manuel.get("adresse") or adr, manuel.get("nom") or nom, cote, etat, manuel.get("statut"),
                                          n, (manuel.get("fiabilite") or {}).get("facade") or fi["facade"], resume_src, "; ".join(manques)])

    vieux = sorted(p for p in glob.glob(os.path.join(REG, "*", "maisons", "*.json")) if p not in faits)
    ordre = sorted(rangs, key=lambda d: ORDRE_RUES.index(d) if d in ORDRE_RUES else 99)
    for dos in ordre:
        c, rs = compte[dos], rangs[dos]
        arb = arb_dos.get(dos, [])
        arb_txt = ("; ".join(f"{n} sur « {rue} » ({src}, lu le {d})" for src, rue, n, d in arb)
                   + " (comptés par la place : chaque arbre va à la rue de la bâtisse la plus proche)") if arb else "pas encore lus pour cette rue (tâche 139)."
        tete = (f"# {TITRES.get(dos, dos)}\n\nUne fiche par bâtisse dans `maisons/` (le modèle : [MODELE_FICHE.md](../MODELE_FICHE.md)). "
                "Ce qui est écrit à la main en dehors du tableau généré reste quand le script repasse.\n")
        resume = (f"**{len(rs)} bâtisses** : {c['relevée']} relevées, {c['spéciale']} spéciales, {c['FEN']} en FEN, {c['simple']} simples, "
                  f"{c['sans fiche']} sans fiche. {c['datee']} ont une source datée, {c['eric']} une photo d'Éric, {c['adresse']} une adresse connue, {c['manque']} avec quelque chose qui manque (la dernière colonne).\n\n"
                  f"Arbres de la Ville : {arb_txt}\n\n")
        table = ("| Numéro OSM | Adresse | Nom | Côté | État | Statut décidé | Étages | Façade | Sources datées | Ce qui manque |\n|---|---|---|---|---|---|---|---|---|---|\n"
                 + "\n".join("| " + " | ".join(cellule(v) for v in rg) + " |" for rg in rs))
        remplace_auto(os.path.join(REG, dos, "rue.md"), "rue", resume + table, tete)
    lignes = ["| Rue | Bâtisses | Relevées | Spéciales | FEN | Simples | Sans fiche | Statut décidé | Source datée | Photo d'Éric | Avec un manque | Arbres de la Ville |",
              "|---|---|---|---|---|---|---|---|---|---|---|---|"]
    for dos in ordre:
        c = compte[dos]
        lignes.append(f"| [{TITRES.get(dos, dos)}]({dos}/rue.md) | {len(rangs[dos])} | {c['relevée']} | {c['spéciale']} | {c['FEN']} | {c['simple']} | "
                      f"{c['sans fiche']} | {c['statut']} | {c['datee']} | {c['eric']} | {c['manque']} | {sum(a[2] for a in arb_dos.get(dos, [])) or '—'} |")
    lignes += ["", "**Les arbres de la Ville déjà lus**", "", "| Fichier | Rue ou parc | Arbres | Lu le |", "|---|---|---|---|"]
    lignes += [f"| {src} | {rue} | {n} | {d or ''} |" for (src, rue), (n, d) in sorted(arbres.items())]
    if vieux:
        lignes += ["", f"Fiches de bâtisses qui sont plus dans le jeu (gardées, jamais effacées) : {len(vieux)}."]
    remplace_auto(os.path.join(REG, "PROGRESSION.md"), "progression", "\n".join(lignes), "# La progression des rues\n")

    print(f"fiches : {len(faits)} ({ecrites} écrites ou changées), vieilles fiches gardées : {len(vieux)}")
    for dos in ordre:
        print(f"  {dos} : {len(rangs[dos])} —", ", ".join(f"{k} {v}" for k, v in compte[dos].items()))
    print("côtés des nouvelles rues :", {f"{k[0]} {k[1]}": v for k, v in cotes.items()})
    print(f"spéciales : {len(sp)}, FEN : {len(fen)}, commentaires de fiche : {sum(1 for v in coms.values() if v[0])}")


if __name__ == "__main__":
    main()
