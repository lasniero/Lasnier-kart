#!/usr/bin/env python3
"""Refait les tableaux générés de BIBLIOTHEQUE_ARCHITECTURALE.md, GENERATEUR_FACADES.md pis outils/LISEZMOI.md
en lisant le code du jeu pis des outils (pas besoin du banc). À rouler après chaque pièce, fonction ou outil ajouté :
    python3 outils/docs/index_bibliotheque.py
"""
import os, re, glob, json

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(ICI, "..", ".."))


def lire(f):
    return open(os.path.join(RACINE, f), encoding="utf-8").read()


def cellule(v, n=None):
    s = re.sub(r"\s+", " ", str(v or "")).strip().replace("|", "\\|").replace("`", "'")
    return s if n is None or len(s) <= n else s[: n - 1] + "…"


def code(v, n=110):
    s = cellule(v, n)
    return f"`{s}`" if s else ""


def table(entete, rangs):
    return ("| " + " | ".join(entete) + " |\n|" + "---|" * len(entete) + "\n"
            + "\n".join("| " + " | ".join(r) + " |" for r in rangs) + "\n")


def bloc(src, motif, depuis=0):
    m = re.compile(motif).search(src, depuis)
    if not m:
        return None, 0
    i, d = src.index("{", m.start()), 0
    for j in range(i, len(src)):
        d += {"{": 1, "}": -1}.get(src[j], 0)
        if d == 0:
            return src[i:j + 1], i
    return None, 0


def entrees(b):
    """Les entrées du premier niveau d'un objet JS : (nom, paramètres, position dans le bloc)."""
    res, i, n, depth, att = [], 1, len(b), 1, True
    while i < n - 1:
        c = b[i]
        if c in " \t\r\n":
            i += 1
            continue
        if b.startswith("//", i):
            j = b.find("\n", i)
            i = n if j < 0 else j
            continue
        if b.startswith("/*", i):
            i = b.index("*/", i) + 2
            continue
        if depth == 1 and att:
            att = False
            m = re.match(r'["\']?([A-Za-z_$][\w$]*)["\']?\s*(\(|:)', b[i:i + 200])
            if m:
                if m.group(2) == "(":
                    j = k = i + m.end()
                    d = 1
                    while d and k < n:
                        d += {"(": 1, ")": -1}.get(b[k], 0)
                        k += 1
                    res.append((m.group(1), "(" + re.sub(r"\s+", " ", b[j:k - 1]) + ")", i))
                    i = k
                    continue
                res.append((m.group(1), "", i))
                i += m.end()
                continue
        if c in "\"'`":
            q, i = c, i + 1
            while i < n and b[i] != q:
                i += 2 if b[i] == "\\" else 1
            i += 1
            continue
        if c in "{([":
            depth += 1
        elif c in "})]":
            depth -= 1
        elif c == "," and depth == 1:
            att = True
        i += 1
    return res


def ligne_de(src, pos):
    return src.count("\n", 0, pos) + 1


def texte_ligne(src, pos):
    a, z = src.rfind("\n", 0, pos) + 1, src.find("\n", pos)
    return src[a: z if z >= 0 else len(src)]


def fin_com(l):
    return l.split("//", 1)[1].strip() if "//" in l else ""


def remplace_auto(chemin, nom, contenu):
    d, f = f"<!-- AUTO:DEBUT {nom} -->", f"<!-- AUTO:FIN {nom} -->"
    bloc_ = f"{d}\n_Généré par `outils/docs/index_bibliotheque.py` à partir du code : on l'écrit pas à la main._\n\n{contenu.rstrip()}\n{f}"
    t = open(chemin, encoding="utf-8").read() if os.path.exists(chemin) else f"# {os.path.basename(chemin)}\n"
    t = t[:t.index(d)] + bloc_ + t[t.index(f) + len(f):] if d in t and f in t else t.rstrip() + "\n\n" + bloc_ + "\n"
    with open(chemin, "w", encoding="utf-8") as fh:
        fh.write(t)


V, FA, NO, TX = lire("js/ville.js"), lire("js/facades.js"), lire("js/nouvelles.js"), lire("js/textures.js")
TOUT = V + FA + NO


def objet(src, fichier, motif, depuis=0, usages=False):
    b, st = bloc(src, motif, depuis)
    if not b:
        return "_(pas trouvé dans le code)_\n"
    rangs = []
    for nom, sig, off in entrees(b):
        pos = st + off
        r = [f"`{nom}`", code(sig, 90), f"{fichier}:{ligne_de(src, pos)}"]
        if usages:
            r.append(str(len(re.findall(r'\[\s*"' + re.escape(nom) + r'"\s*,', TOUT))))
        r.append(cellule(fin_com(texte_ligne(src, pos)), 110))
        rangs.append(r)
    ent = ["Nom", "Paramètres", "Où"] + (["Utilisée (fois dans le code)"] if usages else []) + ["Note dans le code"]
    return f"{len(rangs)} en tout.\n\n" + table(ent, rangs)


def fen():
    b, st = bloc(V, r"\bFEN\s*=\s*\{")
    ids = re.findall(r"^\s*(\d{6,})\s*:", b or "", re.M)
    return f"{len(ids)} bâtisses ont encore une vieille fiche de fenêtres (`FEN`, js/ville.js:{ligne_de(V, st)}) : " + ", ".join(ids) + ".\n"


def especes():
    rangs = []
    for f in ("js/arbres.js", "js/arbres3d.js"):
        src = lire(f)
        for m in re.finditer(r"\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*\{", src):
            b, _ = bloc(src, re.escape(m.group(0)), m.start())
            e = entrees(b) if b else []
            if len(e) >= 5:
                rangs.append([f"`{m.group(1)}`", f"{f}:{ligne_de(src, m.start())}", str(len(e)), cellule(", ".join(x[0] for x in e), 400)])
    return table(["Table", "Où", "Entrées", "Les noms"], rangs) if rangs else "_(aucune table de 5 entrées ou plus)_\n"


def fonctions():
    L, rangs = V.split("\n"), []
    for k, l in enumerate(L):
        m = re.match(r"\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)", l)
        if m:
            c, j = fin_com(l), k - 1
            while not c and j >= max(0, k - 2) and L[j].strip().startswith("//"):
                c, j = L[j].strip()[2:].strip(), j - 1
            rangs.append([f"`{m.group(1)}`", code(m.group(2), 70), f"js/ville.js:{k + 1}", cellule(c, 120)])
    return f"{len(rangs)} fonctions.\n\n" + table(["Fonction", "Paramètres", "Où", "Note dans le code"], rangs)


def options(nom):
    b, st = bloc(FA, r"\bfunction " + nom + r"\(")
    if not b:
        return "_(pas trouvé dans le code)_\n"
    vus = {}
    for l in b.split("\n"):
        for c in re.findall(r"\bo\.(\w+)", l):
            if c not in vus:
                m = re.search(r"\bo\." + c + r"\s*(?:\?\?|\|\|)\s*([^,;)]+)", b)
                vus[c] = [f"`{c}`", code(m.group(1), 30) if m else "", code(l.strip(), 120)]
    return (f"`{nom}(o)` commence à js/facades.js:{ligne_de(FA, st)}. {len(vus)} options.\n\n"
            + table(["Option", "Défaut", "La première ligne qui s'en sert"], list(vus.values())))


def champs():
    vus = {}
    for k, l in enumerate(V.split("\n"), 1):
        for c in re.findall(r"\b(?:F0|F)\.(\w+)", l):
            vus.setdefault(c, [f"`{c}`", f"js/ville.js:{k}", code(l.strip(), 120)])
    return (f"{len(vus)} champs lus sous `F` ou `F0` (la fiche de la bâtisse) dans js/ville.js.\n\n"
            + table(["Champ", "Où", "La première ligne qui le lit"], list(vus.values())))


def premiere_phrase(lignes):
    """Le début d'une docstring jusqu'à la fin de sa première phrase (pas coupé au bout de la ligne)."""
    t = []
    for l in lignes:
        s = l.strip()
        fin = '"""' in s or "'''" in s
        s = s.replace('"""', "").replace("'''", "").strip()
        if s:
            t.append(s)
        if fin or not s or re.search(r"[.!?»)]$", s):
            break
    t = " ".join(t)
    m = re.search(r"^(.+?[.!?])(\s|$)", t)
    return (m.group(1) if m else t).strip()


def description(p):
    doc = False
    lignes = list(open(p, encoding="utf-8", errors="replace"))[:25]
    for k, l in enumerate(lignes):
        s = l.strip()
        if not s or s.startswith("#!") or "les chemins partent du dépôt" in s:
            continue
        if doc:
            return premiere_phrase(lignes[k:])
        if s.startswith(('"""', "'''")):
            t = s[3:].strip()
            if t:
                return premiere_phrase([t] + lignes[k + 1:])
            doc = True
            continue
        if s.startswith(("#", "//")):
            t = s.lstrip("#/ ").strip()
            if t and not t.startswith("-*-"):
                return t
            continue
        if re.match(r"(import|from)\s", s) or s.startswith(("set -e", "(function", '"use strict"', "'use strict'")):
            continue
        break
    return "(pas de description dans le script)"


def outils():
    rangs = []
    for motif in ("outils/*.py", "outils/*.sh", "outils/*/*.py", "outils/*/*.js", "releve/*.py", "releve/*.js"):
        for p in sorted(glob.glob(os.path.join(RACINE, motif))):
            rangs.append([f"`{os.path.relpath(p, RACINE)}`", cellule(description(p), 170)])
    return table(["Outil", "Ce qu'il fait (sa première phrase)"], rangs)


def exemples():
    """Pour chaque pièce : les bâtisses du registre qui s'en servent (refaire le registre avec outils/registre/genere.py avant)."""
    par_piece, base = {}, os.path.join(RACINE, "RELEVES_RUES")
    for p in sorted(glob.glob(os.path.join(base, "*", "maisons", "*.json"))):
        d = json.load(open(p, encoding="utf-8"))
        a, m = d.get("auto") or {}, d.get("manuel") or {}
        conf = ((m.get("fiabilite") or {}).get("facade") or (a.get("fiabilite") or {}).get("facade") or "").startswith("confirmé")
        nom = m.get("adresse") or d.get("adresse")
        lien = f"[{(nom + ' ' if nom else '') + d['id']}](RELEVES_RUES/{os.path.relpath(p, base)})"
        for pc in (a.get("jeu") or {}).get("pieces") or {}:
            par_piece.setdefault(pc, []).append((conf, lien))
    b, _ = bloc(V, r"\bELEMENTS\s*=\s*\{")
    rangs = []
    for nom, _, _ in entrees(b):
        l = par_piece.get(nom, [])
        ok = [x for x in l if x[0]]
        rangs.append([f"`{nom}`", str(len(l)), str(len(ok)), ", ".join(x[1] for x in (ok or l)[:3]) or "pas encore sur une bâtisse du registre"])
    return ("Combien de bâtisses du registre se servent de chaque pièce, combien sont confirmées sur une image datée, pis jusqu'à "
            "trois bâtisses à regarder avant d'en faire une neuve (les confirmées d'abord).\n\n"
            + table(["Pièce", "Bâtisses", "Confirmées", "Où la voir"], rangs))


if __name__ == "__main__":
    B, G = os.path.join(RACINE, "BIBLIOTHEQUE_ARCHITECTURALE.md"), os.path.join(RACINE, "GENERATEUR_FACADES.md")
    O = os.path.join(RACINE, "outils", "LISEZMOI.md")
    sections = [(B, "elements", objet(V, "js/ville.js", r"\bELEMENTS\s*=\s*\{", usages=True)),
                (B, "exemples", exemples()),
                (B, "speciaux", objet(V, "js/ville.js", r"\bSpeciaux\s*=\s*\{")),
                (B, "vitres", objet(FA, "js/facades.js", r"\bconst C\s*=\s*\{", depuis=max(0, FA.find("const Vitres")))),
                (B, "matieres", objet(TX, "js/textures.js", r"\bMatieres\s*=\s*\{")),
                (B, "fen", fen()), (B, "especes", especes()), (B, "fonctions", fonctions()),
                (G, "maisonface", options("maisonFace")), (G, "plex", options("plex")), (G, "champs", champs()),
                (O, "outils", outils())]
    for chemin, nom, contenu in sections:
        remplace_auto(chemin, nom, contenu)
        print(f"{os.path.relpath(chemin, RACINE)} [{nom}] : {contenu.splitlines()[0][:90]}")
