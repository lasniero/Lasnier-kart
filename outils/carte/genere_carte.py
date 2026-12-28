import os, sys  # les chemins partent du dépôt
"""Transforme les donnees OSM brutes (donnees/osm/) en js/carte.js, en metres.

Repere du jeu : x = est, z = sud, origine = 45.4575 N, 73.5955 O.
Chaque batiment garde son empreinte OSM exacte (seuls les points alignes
sont enleves). Les etages et couleurs viennent de ce qu'on voit dans la rue,
parce qu'OSM ne les a pas pour ce coin-la.
"""
import json, math, os
from verifie import lire, pts, area, D

RACINE = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
CARTE_JS = os.path.join(RACINE, "js", "carte.js") if "--ecrire" in sys.argv else os.path.join(os.environ.get("SORTIE", "/tmp/lasnier-essai"), "carte.js")  # par défaut on touche pas au jeu : --ecrire pour remplacer js/carte.js


def xz(p):                      # (est, nord) -> (x, z)
    return [(x, -y) for x, y in p]


def simplifie(p, tol=0.06):
    p = list(p)
    if len(p) > 2 and math.dist(p[0], p[-1]) < 1e-6:
        p.pop()
    change = True
    while change and len(p) > 4:
        change = False
        for i in range(len(p)):
            a, b, c = p[i - 1], p[i], p[(i + 1) % len(p)]
            L = math.dist(a, c)
            if L < 1e-6:
                continue
            d = abs((c[0] - a[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (c[1] - a[1])) / L
            if d < tol or math.dist(a, b) < 0.12:
                p.pop(i)
                change = True
                break
    return p


def dedans(pt, poly):
    x, y = pt
    r = False
    j = len(poly) - 1
    for i in range(len(poly)):
        xi, yi = poly[i]
        xj, yj = poly[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            r = not r
        j = i
    return r


net = json.load(open(os.path.join(D, "reseau.json")))
sentiers = json.load(open(os.path.join(D, "sentiers.json")))
monk = xz(pts(net["monk"]))
# s = 0 au centre de l'intersection Jacques-Hertel
i0 = 5
cum = [0.0]
for i in range(1, len(monk)):
    cum.append(cum[-1] + math.dist(monk[i - 1], monk[i]))
cum = [c - cum[i0] for c in cum]
cum[i0] = 0.0


def projette(x, z, ligne=monk, cumul=cum):
    """-> (s, lat) ; lat > 0 = cote ouest (a droite en descendant vers le parc)."""
    best = None
    for i in range(len(ligne) - 1):
        ax, az = ligne[i]
        bx, bz = ligne[i + 1]
        dx, dz = bx - ax, bz - az
        L = math.hypot(dx, dz)
        t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (L * L)))
        px, pz = ax + dx * t, az + dz * t
        d = math.hypot(x - px, z - pz)
        if best is None or d < best[0]:
            lat = ((x - px) * -dz + (z - pz) * dx) / L
            best = (d, cumul[i] + t * L, lat if abs(lat) > 1e-9 else 0.0, (dx / L, dz / L))
    return best[1], math.copysign(best[0], best[2]), best[3]


# ---------------------------------------------------------------- styles vus dans la rue
# n = etages, c = couleur du mur, t = garnitures, rc = rez-de-chaussee,
# a = auvent, e = enseigne [texte, fond, lettre], b = balcons, p = parapet
S = {
 # cote ouest (a droite)
 "1046886056": dict(n=3, c="#f08c46", t="#ffe6bd", rc="#ffd3a6", e=["PASTAMALFI", "#fff6e0", "#2e9c4b"], b=1, p="corniche"),
 "1046886055": dict(n=3, c="#8a6a5c", t="#e8d0b0", rc="#f4f1ea", e=["BROCHETTES · FRITES", "#ffd23c", "#d6262b"], b=1, p="corniche"),
 "1046886054": dict(n=2, c="#e3c99a", t="#6b5a52", e=["COIFFURE · ESTHÉTIQUE", "#22222a", "#ffffff"], p="plat"),
 "1046886053": dict(n=2, c="#c96a4a"),
 "1046886052": dict(n=3, c="#9a8f86", t="#ffe9cc", e=["DÉPANNEUR", "#e4e4e8", "#3a3a46"], b=1, p="gradins"),
 "1046886051": dict(n=3, c="#6e4a3e", t="#ffe6bd", rc="#24242c", b=1, p="corniche"),
 "1046886050": dict(n=2, c="#b5654a", t="#f7f3ea", rc="maison", b=1, p="corniche"),
 "1046886049": dict(n=1.25, c="#7a5446", t="#5a3a2c", e=["EUROFISHING", "#5a3a2c", "#f4e6cf"], p="plat"),
 "1046886048": dict(n=3.4, c="#bdb6cc", t="#efeaf5", rc="pierre", p="plat", x="tourelle"),
 "1046886047": dict(n=3, c="#f6e3b4", t="#cfa56a", p="plat"),
 "1046862592": dict(n=1.3, c="#26262e", t="#1b1b22", rc="#1d1d24", a=["#1b1b22", "#2a2a33"], p="plat"),
 "1046862591": dict(n=2, c="#f8f4ea", t="#8fc7e8", a=["#ffffff", "#9fd6f2"], p="plat"),
 "1046862590": dict(n=2, c="#c9483a", t="#ffe9cc", rc="maison", p="gradins"),
 "1046862589": dict(n=2.4, c="#515a78", t="#2d3248", e=["POULET FOU", "#1c1c24", "#ffd23c"], a=["#3d8ff0", "#ffffff"], p="plat"),
 "1046862588": dict(n=3, c="#bf4239", t="#f5e1c8", rc="#b8a06a", e=["ONGLE SPA", "#ece0c8", "#5a4a3a"], b=1, p="gradins"),
 "1046862587": dict(n=2, c="#f0603a", t="#ffd9b0", a=["#2f6fd0", "#ffffff"], b=1, p="corniche"),
 "1046862586": dict(n=2, c="#b0704c", t="#f3e2c4", e=["TERRY & BILL LETTRAGE", "#ffffff", "#2b63c9"], p="plat"),
 "1046862585": dict(n=2, c="#d9784a", t="#f2e4cf", rc="maison", p="corniche"),
 "1046862584": dict(n=2, c="#efe7dc", t="#9a8f88", p="plat"),
 "1046862583": dict(n=2, c="#9a958c", t="#6f6a62", rc="#e8edf2", e=["BOOT CAMP · KICKBOXING · MUAY THAI · BJJ · MMA", "#2f6fc4", "#ffffff"], p="plat"),
 "1046862582": dict(n=2, c="#fbd576", t="#a8552f", e=["LES TROUVAILLES", "#c9302c", "#ffffff"], p="plat"),
 "1046862581": dict(n=2, c="#b9564a", t="#f1dcc0", rc="#c9404a", e=["PRIME TIME TRAINING STUDIO", "#ffffff", "#c9302c"], p="plat"),
 "1046862580": dict(n=3, c="#cc6146", t="#f7e6cd", a=["#d6262b", "#ffffff"], e=["COIFFURE INTER PLUS", "#d6262b", "#ffffff"], b=1, p="plat"),
 "1046862579": dict(n=2, c="#8d5646", t="#d8cfc6", rc="pierre", p="corniche"),
 "1046862578": dict(n=3, c="#f4f1ea", t="#8a8f9a", rc="#8d8f98", p="plat"),
 "1046862577": dict(n=2, c="#e8c97a", t="#ffe3bf", rc="#f4f4f6", p="gradins"),
 "1046862576": dict(n=2, c="#c9483a", t="#f5e0c0", a=["#2e9c4b", "#2e9c4b"], p="corniche"),
 "544416191":  dict(n=3, c="#dc4b3c", t="#8a4a35", rc="singh", p="plat", x="singh"),
 "547329997": dict(n=3, c="#b9644a", t="#efe3d2", rc="pierre", e=["SOUS-MARINS", "#1f8a4c", "#ffe04a"], p="plat", x="subway"),
 "547329998": dict(n=4, c="#c8553f", t="#d9cfbf", rc="#ddd0b4", p="plat"),
 "547329996": dict(n=2, c="#efe6d0", t="#ffffff", e=["PIZZA SILVANA", "#e8322c", "#ffd23c"], b=1, p="plat", x="silvana"),
 "547330005": dict(n=2, c="#f2f0ec", t="#d9d6cf", rc="#8d939b", e=["ॐ LE TEMPLE DE SANATAN RELIGION ॐ", "#16161a", "#f2c94c"], p="plat"),
 "547330003": dict(n=2.2, c="#6e4a3e", t="#6a6f86", rc="#e8e4dc", e=["DÉPANNEUR GATAL", "#3d5f86", "#ffffff"], p="plat"),
 "547330009":  dict(n=2, c="#f6dca0", t="#5a86b8", p="plat"),
 "547330007": dict(n=2, c="#f6dca0", t="#4f7fc0", e=["J. M. VALLIÈRES DÉCORATION", "#4f7fc0", "#ffffff"], p="plat"),
 "547330010": dict(n=2, c="#e6cf9a", t="#8a6a4a", rc="#2a2c33", e=["PHYSIOTHÉRAPIE SOLUTION ACTIVE", "#2a55a8", "#ffffff"], p="plat"),
 "547330013":  dict(n=1.7, c="#646c8c", t="#3a4058", rc="#3d445e", e=["ÉGLISE DU CHRIST", "#f5f5fb", "#3a4a8c"], p="plat"),
 "547330019": dict(n=2, c="#9b4046", t="#2e2a36", rc="maison", e=["DENTUROLOGISTE", "#f5f5fb", "#c23b50"], b=2, p="plat"),
 "547330021": dict(n=3, c="#a6463b", t="#f8f5f0", rc="#2a2c33", e=["UMAI SUSHI & POKÉ", "#23324f", "#ffffff"], b=1, p="plat"),
 "547330023":  dict(n=2, c="#cf8f5e", t="#f8e8cc", rc="maison", b=1, p="corniche"),
 "547330026": dict(n=3, c="#c15842", t="#f5ead8", e=["CENTRE DE LAMINAGE ET D'ENCADREMENT", "#e03a48", "#ffffff"], b=1, p="plat"),
 "547330028":  dict(n=4, c="#ea8f58", t="#8a4a30", rc="maison", b=1, p="plat"),
 "547330030":  dict(n=2, c="#e04a33", t="#b01f38", rc="maison", b=1, p="plat", x="escalier"),
 "547330031":  dict(n=2, c="#e6cb98", t="#a8895a", rc="maison", b=1, p="plat", x="escalier"),
 "547330033": dict(n=3, c="#e3c48e", t="#f8f5f0", rc="#2f5fa8", b=1, p="corniche"),
 "547330036": dict(n=2, c="#fbfaf5", t="#1c1c22", rc="#1c1c22", e=["BICYCLES EDDY", "#1c1c22", "#ffffff"], p="plat"),
 "547330039":  dict(n=2, c="#c2bbb0", t="#3a3a46", rc="maison", b=1, p="plat"),
 "547330038":  dict(n=2, c="#b3a697", t="#4a4450", p="plat"),
 "547330040":  dict(n=2, c="#d6c29e", t="#7a5f48", e=["BISTRO KILIMANJARO", "#2e7d4f", "#ffd23c"], p="plat"),
 # cote est (a gauche)
 "1046866436": dict(n=3, c="#c8553f", t="#ffe9c9", p="corniche"),
 "1046866435": dict(n=3, c="#c8553f", t="#ffe9c9", b=1, p="corniche"),
 "1046866433": dict(n=3.35, c="#b0704e", t="#ffeccb", rc="ecole", p="plat", x="ecole"),
 "1046866430": dict(n=3, c="#f4f1ea", t="#3a3a46", rc="#33323d", p="plat", x="moderne"),
 "1046866431": dict(n=3, c="#b87450", t="#33323d", p="plat"),
 "1046866432": dict(n=3, c="#c98a5c", t="#33323d", p="plat"),
 "1046866429": dict(n=3.25, c="#d7dde6", t="#4a4f5e", rc="#8fa0b4", p="plat", x="caisse"),
 "1046866428": dict(n=3.25, c="#d7dde6", t="#4a4f5e", rc="#8fa0b4", p="plat", x="caisse"),
 "1046866427": dict(n=2, c="#cfa586", t="#5a5560", rc="#ff7a2e", p="gradins"),
 "1046866426": dict(n=2, c="#ee6d40", t="#e8502a", rc="#f4f4f6", p="plat"),
 "1046866425": dict(n=2, c="#c8553f", t="#2a2c33", rc="#2a2c33", e=["LA CONFISERIE  CANDYLABS", "#2a2c33", "#ffffff"], p="plat"),
 "1046866424": dict(n=2, c="#dd5a40", t="#f7dfc0", p="plat"),
 "367768966":  dict(n=3, c="#d4503c", t="#ffe3bf", rc="caserne", p="plat", x="caserne"),
 "544416192":  dict(n=4, c="#bd7048", t="#4a3d3a", rc="greenstop", p="plat", x="greenstop"),
 "1226656398": dict(n=3, c="#d4503c", t="#2f8f5a", b=1),
 "547330000": dict(n=2, c="#c8553f", t="#ffeccb", rc="#17171c", p="corniche", x="moods"),
 "1426461441": dict(n=1, c="#e0402f", x="terrasse"),
 "547329999": dict(n=3, c="#f4d58e", t="#a8845a", e=["CHEZ PING", "#e03a2f", "#ffe04a"], p="plat"),
 "547330002": dict(n=3, c="#9a4a3a", t="#5a3a32", rc="#5a3a32", e=["DOLLARIUM", "#5a3a32", "#ff8fb0"], p="plat"),
 "1046879950": dict(n=2, c="#f4f4f2", t="#2e2e38", e=["BOOM J'S CUISINE", "#26302a", "#ffd23c"], p="gradins"),
 "547330017":  dict(n=3, c="#b0704e", t="#f8f5f0", rc="pierre", b=1, p="plat"),
 "547330016":  dict(n=3, c="#f0b070", t="#39b5c4", rc="cafe", e=["MONK CAFÉ", "#23324f", "#ffffff"], p="plat", x="cafe"),
 "547330051":  dict(n=2, c="#d5704c", t="#ffe9cc", rc="maison", b=1, p="corniche"),
}
BRIQUES = ["#e2603c", "#d4503c", "#c96a4a", "#f08c46", "#b0704e", "#f4d58e", "#e6cb98", "#cf8f5e", "#bf5a44",
           "#f5cf82", "#a6463b", "#efe7dc", "#e08145", "#c15842"]
GARNITURES = ["#ffe9cc", "#fff6e6", "#f7dfc0", "#efe3d2", "#8a5a44", "#5a86b8", "#3fa99a"]
PETITS = {"1226656404", "1226656408", "1226656411", "1339110515", "1046889129", "1226656448", "1226656453", "1226656455",
          "1226656454", "1226656456", "1226656460", "1226656400", "1226656481", "1226656485", "1426461429", "1226656497",
          "1226656516", "1226656517", "1248507968", "1424688499", "1424688500", "1424688501", "1226656373", "1453789619",
          "1453789620", "1226656457", "1226656458", "1226656459"}


def hachage(i):
    h = 2166136261
    for ch in i:
        h = ((h ^ ord(ch)) * 16777619) & 0xFFFFFFFF
    return h


bats = {}
for i, p in lire().items():
    q = simplifie(xz(p))
    # sens horaire vu du dessus (x est, z sud) -> normale exterieure = (dz, -dx) apres normalisation ci-dessous
    if area(q) < 0:
        q.reverse()
    bats[i] = q

rues = [(n, t, xz(pts(s))) for n, t, s in net["rues"]]


def dist_ligne(x, z, ligne):
    b = 1e9
    for i in range(len(ligne) - 1):
        ax, az = ligne[i]; bx, bz = ligne[i + 1]
        dx, dz = bx - ax, bz - az
        t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)))
        px, pz = ax + dx * t, az + dz * t
        d = math.hypot(x - px, z - pz)
        if d < b:
            b, best = d, (px, pz)
    return b, best


sortie = []
for i, q in bats.items():
    codes = ""
    for k in range(len(q)):
        a, b = q[k], q[(k + 1) % len(q)]
        L = math.dist(a, b)
        nx, nz = (b[1] - a[1]) / L, -(b[0] - a[0]) / L      # normale exterieure (polygone d'aire > 0 en x,z)
        mx, mz = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        mit = any(j != i and dedans((mx + nx * 0.5, mz + nz * 0.5), r) for j, r in bats.items()
                  if abs(r[0][0] - mx) < 70 and abs(r[0][1] - mz) < 70)
        if mit:
            codes += "P"; continue
        s, lat, _ = projette(mx, mz)
        d, (px, pz) = dist_ligne(mx, mz, monk)
        if abs(lat) < 17.5 and (nx * (px - mx) + nz * (pz - mz)) / max(d, .01) > 0.8 and -60 < s < 700:
            codes += "M"; continue
        ok = False
        for n, t, l in rues:
            d, (px, pz) = dist_ligne(mx, mz, l)
            if d < 15 and (nx * (px - mx) + nz * (pz - mz)) / max(d, .01) > 0.8:
                ok = True; break
        codes += "R" if ok else "A"
    cx = sum(v[0] for v in q) / len(q); cz = sum(v[1] for v in q) / len(q)
    s, lat, _ = projette(cx, cz)
    h = hachage(i)
    st = dict(S.get(i, {}))
    if i in PETITS:
        st.setdefault("n", 0.8)
    st.setdefault("n", [2, 2, 3, 2, 3][h % 5])
    st.setdefault("c", BRIQUES[(h >> 3) % len(BRIQUES)])
    st.setdefault("t", GARNITURES[(h >> 7) % len(GARNITURES)])
    if i == "208635310":
        st["x"] = "eglise"; st["c"] = "#b7b0c8"; st["n"] = 5
    rec = dict(id=int(i), s=round(s, 1), l=round(lat, 1), f=codes, pt=[round(v, 2) for xy in q for v in xy], **st)
    sortie.append(rec)
sortie.sort(key=lambda r: r["s"])

# ------------------------------------------------ ouvertures du trottoir (rues, ruelles, entrees)
def s_de(txt):
    x, z = xz(pts(txt))[0]
    return round(projette(x, z)[0], 1)

ouv = []
for n, t, l in rues:
    s0 = min((projette(*l[0]), projette(*l[-1])), key=lambda r: abs(r[1]))[0]
    cotes = [(1 if projette(*p)[1] > 0 else -1) for p in (l[0], l[-1]) if abs(projette(*p)[1]) > 12]
    if n == "Rue Jacques-Hertel":
        s0 = 0.0
    for c in cotes:
        ouv.append([round(s0, 1), c, 5.0 if t == "r" else 4.0, n])
for txt, c, demi, nom in [("63818 94629", -1, 2.8, "ruelle"), ("63818 94629", 1, 2.8, "ruelle"), ("60057 84642", -1, 2.8, "ruelle"),
                          ("55419 72239", 1, 2.8, "ruelle"), ("55419 72239", -1, 3.0, "ruelle"), ("55949 73761", -1, 3.0, "stationnement"),
                          ("53025 65877", 1, 2.8, "ruelle"), ("53025 65877", -1, 2.8, "ruelle"), ("51109 60771", -1, 2.6, "ruelle"),
                          ("50621 59471", 1, 3.6, "entree"), ("49555 56644", 1, 2.4, "entree"),
                          ("61119 87461", 1, 3.0, "parvis"), ("46022 47261", -1, 2.8, "ruelle"), ("44588 43459", -1, 2.8, "ruelle"), ("44588 43459", 1, 2.8, "ruelle")]:
    ouv.append([s_de(txt), c, demi, nom])
ouv.sort()

arbres = []
for x, z in xz(pts(net["arbres"])):
    s, lat, _ = projette(x, z)
    if any(dedans((x, z), q) for q in bats.values()):
        continue
    if abs(lat) < 6.9:
        _, _, (tx, tz) = projette(x, z)
        k = math.copysign(7.0, lat) - lat
        x, z = x - tz * k, z + tx * k
    arbres += [round(x, 2), round(z, 2)]

P = lambda t: [round(v, 2) for xy in xz(pts(t)) for v in xy]
carte = dict(
    monk=[round(v, 2) for xy in monk for v in xy],
    s0=round(-(cum[0]), 2),
    rues=[[n, t, [round(v, 2) for xy in l for v in xy]] for n, t, l in rues],
    ruelles=[P(t) for t in net["ruelles"]],
    places=[P(t) for t in net["places"]],
    sentiers=[P(t) for t in sentiers],
    parc=P(net["parc"]),
    ouvertures=ouv,
    arbres=arbres,
    lampes=P(net["lampes"]),
    bornes=P(net["bornes"]), bancs=P(net["bancs"]), poubelles=P(net["poubelles"]),
    arrets=[[n, *P(t)] for n, t in net["arretsbus"]],
    bixi=[P(t) for t in net["bixi"]],
)
os.makedirs(os.path.dirname(CARTE_JS), exist_ok=True)
with open(CARTE_JS, "w") as f:
    f.write("// Le vrai boulevard Monk, de la rue Jacques-Hertel au parc Garneau.\n"
            "// Données © les contributeurs d'OpenStreetMap, licence ODbL (openstreetmap.org/copyright),\n"
            "// extraites le 20 décembre 2026. En mètres : x = est, z = sud, origine 45.4575 N 73.5955 O.\n"
            "// Fichier généré par outils/genere_carte.py : change les styles là-bas, pas ici.\n"
            "const CARTE = {\n")
    for k, v in carte.items():
        f.write(f"  {k}: {json.dumps(v, ensure_ascii=False, separators=(',', ':'))},\n")
    f.write("  // pt = empreinte, f = type de chaque façade (M = donne sur Monk, R = autre rue, A = arrière, P = mur mitoyen)\n"
            "  // n = étages, c = mur, t = garnitures, rc = rez-de-chaussée, a = auvent, e = enseigne, b = balcons, p = parapet, x = spécial\n"
            "  batiments: [\n")
    for r in sortie:
        f.write("    " + json.dumps(r, ensure_ascii=False, separators=(",", ":")) + ",\n")
    f.write("  ],\n};\n")

if __name__ == "__main__":
    print("batiments", len(sortie), "arbres", len(arbres) // 2, "taille", os.path.getsize(CARTE_JS))
    print("s : Jolicoeur", s_de("54225 69076"), "Biencourt", s_de("61119 87461"), "parc N", s_de("49910 57576"), "parc S", s_de("47270 50565"), "Springland", s_de("43439 40414"))
    for o in ouv:
        print("  ouverture", o)
    for r in sortie:
        if "M" in r["f"] and -30 < r["s"] < 600:
            m = [k for k, ch in enumerate(r["f"]) if ch == "M"]
            q = [(r["pt"][2 * k], r["pt"][2 * k + 1]) for k in range(len(r["pt"]) // 2)]
            lat = [round(abs(projette(*q[k])[1]), 1) for k in m]
            print("  %-11s s=%6.1f l=%6.1f n=%s %s" % (r["id"], r["s"], r["l"], r["n"], r["f"]), "front lat", min(lat), r.get("e", [""])[0])
