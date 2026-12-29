#!/usr/bin/env python3
"""La comparaison avant/après au pixel : la même scène, aux mêmes places, avec le même hasard, dans deux versions du jeu. Pour
prouver qu'une optimisation change rien à ce qu'on voit (le prompt : « Chaque optimisation se prouve avec des images avant/après
pareilles, prises aux mêmes places »), pis pour voir tout de suite ce qu'un changement a touché. Ça change rien dans le jeu.

    python3 outils/controles/avant_apres.py                        la dernière version sauvée (HEAD) contre les fichiers d'astheure
    python3 outils/controles/avant_apres.py --avant ancienne-version/avant-outils-2026-12-28     une branche, un commit
    python3 outils/controles/avant_apres.py --apres /un/dossier/du/jeu                          un dossier (index.html + js/)
    python3 outils/controles/avant_apres.py --batisse 1248459840   trois vues d'une bâtisse (la face pis les deux coins)
    python3 outils/controles/avant_apres.py --rue denonville       la face de chaque bâtisse d'une rue (avec --tout : la piste aussi)
    --pas 200        une place de la piste aux 200 m (100 par défaut), trois vues chaque (devant, à gauche, à droite)
    --sans-survol    pas d'images du survol (sinon une aux 200 pas, du début à la fin)
    --tolerance N    un pixel compte comme changé s'il bouge de plus de N sur 255 (0 par défaut : pareil, c'est pareil au pixel)
    --taille 640x400 la grandeur des images
    --rapport F      garde aussi le rapport dans F (la preuve d'une optimisation : RELEVES_RUES/preuves/<date>-<sujet>.md)
    --three F        dessiner avec ce three.min.js (un vrai Three.js r128) au lieu de la maquette du banc
    --place N=x,y,z>cx,cy,cz   une place de plus, en mètres du monde (x est, y haut, z sud) : la caméra, pis ce qu'elle regarde;
                     ou N=monk:s,lat,h>s,lat,h en mètres de Monk (le long de la rue, à côté, de haut). Avec --place seul : juste ces places-là.

Ce que « pareil au pixel » prouve : le banc dessine avec la maquette de Three.js (outils/banc/three-maquette.js : mêmes noms,
mêmes maths, l'éclairage Lambert), pas avec le vrai Three.js du jeu publié. Pareil dans le banc veut dire : la même géométrie, les
mêmes couleurs pis textures, la même chose montrée ou cachée, les mêmes caméras. Ce que juste le vrai Three.js fait (les ombres
portées, le rendu exact des matières) se compare pas ici : avec --three et un vrai three.min.js, ou sur l'iPhone.

Les images vont dans /tmp/lasnier-essai/avant_apres/ : avant/, apres/, pis cote_a_cote/ (avant | après | ce qui a changé, en
magenta) pour chaque place qui a changé. La sortie vaut 1 si une place a changé. Une rue neuve : rien à changer ici, les places
viennent du parcours, du survol pis des empreintes des bâtisses (la face sur la rue, d'après les lettres M et R).
"""
import os, sys, json, math, time, shutil, subprocess, datetime, argparse
import numpy as np
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, "..", "commun"))
import geometrie as geo
import jeu

SCRIPT = "outils/controles/avant_apres.py"
SORTIE = os.path.join(os.environ.get("SORTIE", "/tmp/lasnier-essai"), "avant_apres")
CACHE = """()=>{ const cv = document.querySelector('canvas'), garde = new Set(); for (let e = cv; e; e = e.parentElement) garde.add(e);
  document.querySelectorAll('body *').forEach((e) => { if (!garde.has(e) && !e.contains(cv)) e.style.visibility = 'hidden'; }); }"""


# ---- les deux versions

def prepare(version, nom):
    """Un dossier du jeu pour cette version : un dossier tel quel, « . » pour les fichiers d'astheure, sinon une branche ou un
    commit sorti à part avec git worktree (enlevé à la fin). Donne (dossier, nettoie)."""
    if version in (".", jeu.RACINE):
        return jeu.RACINE, lambda: None
    if os.path.isdir(version) and os.path.exists(os.path.join(version, "index.html")):
        return os.path.abspath(version), lambda: None
    rev = lambda r: subprocess.run(["git", "rev-parse", "--verify", "-q", r + "^{commit}"], cwd=jeu.RACINE, capture_output=True, text=True)
    sha = rev(version)
    if sha.returncode:
        sha = rev("origin/" + version)
    if sha.returncode:  # une branche de sauvegarde qui est juste sur GitHub (ancienne-version/...) : on va la chercher
        if subprocess.run(["git", "fetch", "-q", "origin", version], cwd=jeu.RACINE, capture_output=True).returncode == 0:
            sha = rev("FETCH_HEAD")
    if sha.returncode:
        sys.exit(f"« {version} » : ni un dossier du jeu, ni une branche ou un commit (ici ou sur GitHub)")
    dos = f"/tmp/lasnier-{nom}-{sha.stdout.strip()[:10]}"
    subprocess.run(["git", "worktree", "remove", "--force", dos], cwd=jeu.RACINE, capture_output=True)
    shutil.rmtree(dos, ignore_errors=True)
    subprocess.run(["git", "worktree", "prune"], cwd=jeu.RACINE, capture_output=True)
    subprocess.run(["git", "worktree", "add", "--detach", "-q", dos, sha.stdout.strip()], cwd=jeu.RACINE, check=True, capture_output=True)
    return dos, lambda: (subprocess.run(["git", "worktree", "remove", "--force", dos], cwd=jeu.RACINE, capture_output=True), shutil.rmtree(dos, ignore_errors=True))


# ---- les places

def places_piste(b, pas=100):
    """Une place aux `pas` m du parcours, trois vues : devant, 35° à gauche, 35° à droite, à 1,8 m du sol."""
    return b.js(f"""()=>{{ const out = [];
      for (let d = 0; d < Parcours.total; d += {pas}) {{ const p0 = Parcours.point(d), p1 = Parcours.point(Math.min(d + 2, Parcours.total)),
          q0 = Trajet.point(p0.s, p0.lat), q1 = Trajet.point(p1.s, p1.lat); let fx = q1.x - q0.x, fz = q1.z - q0.z; const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
        for (const [nom, a] of [['devant', 0], ['gauche', -0.61], ['droite', 0.61]]) {{ const c = Math.cos(a), s = Math.sin(a), gx = fx * c - fz * s, gz = fx * s + fz * c;
          out.push({{ nom: 'piste-' + String(d).padStart(4, '0') + '-' + nom, pos: [q0.x - fx * 3, 1.8, q0.z - fz * 3], cible: [q0.x + gx * 25, 0.9, q0.z + gz * 25] }}); }} }}
      return out; }}""")


def places_batisses(b, ids=None, dossier=None, coins=True):
    """Devant la face de chaque bâtisse (son côté M ou R le plus long; sans façade sur une rue, son plus long côté libre), à 10 m,
    pis à 40° de chaque bord si coins."""
    fi = jeu.fiches()
    out = []
    for bt in jeu.lire_batisses(b):
        if ids and bt["id"] not in ids:
            continue
        if dossier and fi.get(bt["id"], {}).get("dossier") != dossier:
            continue
        P, codes = geo.oriente(geo.polygone(bt["pt"]), bt["f"])
        faces, quoi = [k for k in range(len(P)) if codes[k] in "MR"], "face"
        if not faces:  # pas de façade sur une rue (une annexe, une bâtisse en arrière) : son plus long côté libre
            faces, quoi = [k for k in range(len(P)) if codes[k] == "A"], "libre"
        if not faces:
            print(f"  {bt['id']} : aucun côté sur la rue ni libre, pas d'image")
            continue
        k = max(faces, key=lambda k: math.dist(P[k], P[(k + 1) % len(P)]))
        (x1, z1), (x2, z2) = P[k], P[(k + 1) % len(P)]
        mx, mz = (x1 + x2) / 2, (z1 + z2) / 2
        nx, nz = geo.normale(P[k], P[(k + 1) % len(P)])
        H = (bt.get("H") or 7)
        vues = [(quoi, 0.0)] + ([(quoi + "-coin-g", -0.7), (quoi + "-coin-d", 0.7)] if coins else [])
        for nom, a in vues:
            c, s = math.cos(a), math.sin(a)
            vx, vz = nx * c - nz * s, nx * s + nz * c
            out.append({"nom": f"batisse-{bt['id']}-{nom}", "pos": [mx + vx * 10, 1.7, mz + vz * 10], "cible": [mx, min(H * .45, 5), mz]})
    return out


def place_libre(b, texte):
    """« nom=x,y,z>cx,cy,cz » (le monde) ou « nom=monk:s,lat,h>s,lat,h » (le long de Monk) : une place à la main."""
    nom, reste = texte.split("=", 1)
    monk = reste.startswith("monk:")
    a, c = [[float(v) for v in m.split(",")] for m in reste.replace("monk:", "").split(">")]
    if monk:
        a, c = [b.js(f"()=>{{ const q = Trajet.point({v[0]}, {v[1]}); return [q.x, {v[2]}, q.z]; }}") for v in (a, c)]
    return {"nom": "place-" + nom, "pos": a, "cible": c}


# ---- les images

def photographie(dossier, places, survol, dest, taille, limite_survol=60):
    """Ouvre le jeu de ce dossier (même hasard, figé), prend chaque place pis, si survol, une image aux `survol` pas du survol."""
    os.makedirs(dest, exist_ok=True)
    w, h = taille
    b = jeu.ouvre(w=w, h=h, capture=False, racine=dossier)
    faits = []
    try:
        try:
            b.pg.wait_for_load_state("networkidle", timeout=15000)
        except Exception:
            pass
        b.js(CACHE)
        for p in places:
            b.js(f"()=>{{ const c = Jeu.essai.camera; c.position.set({p['pos'][0]}, {p['pos'][1]}, {p['pos'][2]}); c.lookAt({p['cible'][0]}, {p['cible'][1]}, {p['cible'][2]}); c.updateMatrixWorld(); Jeu.essai.dessine(); }}")
            b.pg.screenshot(path=os.path.join(dest, p["nom"] + ".png"), type="png")
            faits.append(p["nom"])
        if survol:
            b.js("()=>{ const J = Jeu.essai; J.equipe('kart'); J.survol(); }")
            for i in range(limite_survol):
                etat = b.js(f"()=>{{ const J = Jeu.essai; for (let k = 0; k < {survol} && J.etat === 'survol'; k++) J.pas(1); return J.etat; }}")
                if etat != "survol":
                    break
                b.js(CACHE)
                b.js("()=>Jeu.essai.dessine()")
                nom = f"survol-{i:02d}"
                b.pg.screenshot(path=os.path.join(dest, nom + ".png"), type="png")
                faits.append(nom)
        b.dit()
        erreurs = list(b.tous)
    finally:
        b.fin()
    return faits, erreurs


def compare(a, b, tolerance=0):
    """Deux images : combien de pixels ont changé (plus que la tolérance sur un des trois canaux), le pire écart, pis le
    rectangle [x0, y0, x1, y1] (inclus) où sont les changements."""
    A = np.asarray(Image.open(a).convert("RGB"), dtype=np.int16)
    B = np.asarray(Image.open(b).convert("RGB"), dtype=np.int16)
    if A.shape != B.shape:
        return {"pixels": int(A.shape[0] * A.shape[1]), "part": 1.0, "pire": 255, "boite": None, "masque": None, "taille_differente": True}
    ecart = np.abs(A - B).max(axis=2)
    m = ecart > tolerance
    n = int(m.sum())
    boite = None
    if n:
        ys, xs = np.nonzero(m)
        boite = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
    return {"pixels": n, "part": n / m.size, "pire": int(ecart.max()), "boite": boite, "masque": m}


def cote_a_cote(a, b, masque, dest):
    """avant | après | ce qui a changé (en magenta sur l'après pâli)."""
    A, B = Image.open(a).convert("RGB"), Image.open(b).convert("RGB")
    C = (np.asarray(B, dtype=np.float32) * .35).astype(np.uint8)
    if masque is not None:
        C[masque] = (255, 0, 255)
    w, h = A.size
    out = Image.new("RGB", (w * 3 + 8, h), (255, 255, 255))
    out.paste(A, (0, 0)); out.paste(B, (w + 4, 0)); out.paste(Image.fromarray(C), (2 * w + 8, 0))
    out.save(dest, quality=88)


def lance(avant, apres, places_de, survol, taille, tolerance, sortie=SORTIE, limite_survol=60):
    """Le tout : les deux versions, les mêmes places (calculées dans la version d'avant), les comparaisons. Donne le résultat."""
    shutil.rmtree(sortie, ignore_errors=True)
    os.makedirs(os.path.join(sortie, "cote_a_cote"), exist_ok=True)
    t0, env = time.time(), os.environ.get("RACINE")
    da, na = prepare(avant, "avant")
    db, nb_ = prepare(apres, "apres")
    try:
        b = jeu.ouvre(w=taille[0], h=taille[1], capture=True, racine=da)
        try:
            places = places_de(b)
        finally:
            b.fin()
        fa, ea = photographie(da, places, survol, os.path.join(sortie, "avant"), taille, limite_survol)
        fb, eb = photographie(db, places, survol, os.path.join(sortie, "apres"), taille, limite_survol)
    finally:
        na(); nb_()
        if env is None:
            os.environ.pop("RACINE", None)
        else:
            os.environ["RACINE"] = env
    res = []
    for nom in fa:
        if nom not in fb:
            res.append({"nom": nom, "manque": "après"})
            continue
        pa, pb = os.path.join(sortie, "avant", nom + ".png"), os.path.join(sortie, "apres", nom + ".png")
        c = compare(pa, pb, tolerance)
        if c["pixels"]:
            cote_a_cote(pa, pb, c["masque"], os.path.join(sortie, "cote_a_cote", nom + ".jpg"))
        c.pop("masque", None)
        res.append(dict(c, nom=nom))
    res += [{"nom": nom, "manque": "avant"} for nom in fb if nom not in fa]
    return {"avant": avant, "apres": apres, "places": len(places), "images": res, "erreurs_avant": ea, "erreurs_apres": eb,
            "duree": round(time.time() - t0), "tolerance": tolerance, "taille": taille, "sortie": sortie}


def rapport(r):
    ch = [i for i in r["images"] if i.get("pixels") or i.get("manque")]
    nom_v = lambda v: "les fichiers d'astheure" if v == "." else f"`{v}`"
    t = ["# Avant / après au pixel", "",
         f"_Généré par `{SCRIPT}` le {datetime.date.today().isoformat()} ({r['duree']} s) : on l'écrit pas à la main._", "",
         f"Avant : {nom_v(r['avant'])}. Après : {nom_v(r['apres'])}. {len(r['images'])} images de {r['taille'][0]}×{r['taille'][1]}, "
         f"le même hasard, le jeu figé; un pixel compte s'il bouge de plus de {r['tolerance']} sur 255. "
         + (f"Dessiné avec `{os.environ['THREE_JS']}`." if os.environ.get("THREE_JS") else
            "Dessiné avec la maquette de Three.js du banc : pareil veut dire la même géométrie, les mêmes couleurs pis textures, la même chose montrée ou cachée; "
            "les ombres pis le rendu exact du vrai Three.js se comparent pas ici."), "",
         f"**{len(r['images']) - len(ch)} pareilles au pixel, {len(ch)} changées.**", ""]
    if r["erreurs_avant"] or r["erreurs_apres"]:
        t += [f"Erreurs dans la console : {len(r['erreurs_avant'])} avant, {len(r['erreurs_apres'])} après.", ""]
        t += [f"- après : {e[:160]}" for e in r["erreurs_apres"][:5]] + [""]
    if ch:
        t += ["| Place | Pixels changés | Part | Pire écart | Où (x0, y0, x1, y1) |", "|---|---|---|---|---|"]
        for i in ch:
            if i.get("manque"):
                t.append(f"| {i['nom']} | image manquante {i['manque']} | | | |")
            else:
                t.append(f"| {i['nom']} | {i['pixels']} | {i['part'] * 100:.3f} % | {i['pire']} | {i['boite']} |")
        t += ["", f"Les images côte à côte (avant | après | ce qui a changé en magenta) : `{os.path.join(r['sortie'], 'cote_a_cote')}`."]
    return "\n".join(t) + "\n"


def main():
    ap = argparse.ArgumentParser(description="La comparaison avant/après au pixel")
    ap.add_argument("--avant", default="HEAD")
    ap.add_argument("--apres", default=".")
    ap.add_argument("--batisse", action="append")
    ap.add_argument("--rue")
    ap.add_argument("--tout", action="store_true")
    ap.add_argument("--pas", type=int, default=100)
    ap.add_argument("--sans-survol", action="store_true")
    ap.add_argument("--tolerance", type=int, default=0)
    ap.add_argument("--taille", default="640x400")
    ap.add_argument("--rapport")
    ap.add_argument("--three")
    ap.add_argument("--place", action="append")
    a = ap.parse_args()
    if a.three:
        if not os.path.exists(a.three):
            sys.exit(f"pas de fichier {a.three}")
        os.environ["THREE_JS"] = os.path.abspath(a.three)
    taille = tuple(int(v) for v in a.taille.lower().split("x"))
    seul = bool(a.batisse or a.rue or a.place)

    def places_de(b):
        p = []
        if not seul or a.tout:
            p += places_piste(b, a.pas)
        if a.batisse:
            p += places_batisses(b, ids=set(a.batisse))
        if a.rue:
            p += places_batisses(b, dossier=a.rue, coins=False)
        for t in a.place or []:
            p.append(place_libre(b, t))
        return p
    survol = 0 if (a.sans_survol or (seul and not a.tout)) else 200
    r = lance(a.avant, a.apres, places_de, survol, taille, a.tolerance)
    texte = rapport(r)
    with open(os.path.join(r["sortie"], "rapport.md"), "w", encoding="utf-8") as fh:
        fh.write(texte)
    if a.rapport:
        os.makedirs(os.path.dirname(os.path.abspath(a.rapport)), exist_ok=True)
        shutil.copy(os.path.join(r["sortie"], "rapport.md"), a.rapport)
    ch = [i for i in r["images"] if i.get("pixels") or i.get("manque")]
    print(f"{len(r['images']) - len(ch)} pareilles au pixel, {len(ch)} changées sur {len(r['images'])} ({r['duree']} s) -> {os.path.join(r['sortie'], 'rapport.md')}")
    for i in ch[:12]:
        print(f"  {i['nom']} : " + (f"image manquante {i['manque']}" if i.get("manque") else f"{i['pixels']} pixels ({i['part'] * 100:.3f} %), pire écart {i['pire']}, {i['boite']}"))
    return 1 if ch else 0


if __name__ == "__main__":
    sys.exit(main())
