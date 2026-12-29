"""Ce que les outils de contrôle partagent pour lire le jeu : l'ouvrir dans le banc toujours de la même façon (hasard pis horloge
fixes), lire toutes les bâtisses avec leurs côtés, les points de vue de la course pis du survol, pis le registre des rues.
Rien ici touche aux fichiers du jeu : tout se passe dans le banc, en mémoire.

Fait pour durer après la refonte visuelle : ça lit des données (les empreintes, les hauteurs, les caméras, les listes d'objets),
pas les modèles 3D. Si la refonte change les noms (Parcours, Trajet, CARTE, NOUV, FACADES, Ville), c'est ici seulement qu'on ajuste.
"""
import os, glob, sys, json

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(ICI, "..", ".."))
REG = os.path.join(RACINE, "RELEVES_RUES")
sys.path.insert(0, os.path.join(ICI, "..", "banc"))

# Le hasard pis l'horloge fixes : deux ouvertures du même jeu donnent exactement les mêmes images.
INIT_FIXE = """(() => { let a = 20261228 >>> 0;
  Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let d = 1798500000000, p = 0; Date.now = () => (d += 16); performance.now = () => (p += 1000 / 60); })();"""

# Garde la liste complète des bâtisses que le jeu bâtit (celles de la carte pis celles des nouvelles rues), avec la lettre de
# chaque côté (M, R, P, A), au moment où le jeu la fait. Ça change rien au jeu.
INIT_CAPTURE = """(() => { const c = Array.prototype.concat; Array.prototype.concat = function (...a) { const r = c.apply(this, a);
  if (r.length > (window.__TOUTES ? window.__TOUTES.length : 50) && r[0] && r[0].pt && typeof r[0].f === "string") window.__TOUTES = r; return r; }; })();"""


# Qui a créé chaque obstacle rond ({x, z, r} : troncs, poteaux, bornes...) : la pile d'appels gardée au moment du push, pour savoir
# quoi est quoi sans deviner d'après la position (js/ville.js les met dans Ville.ronds sans dire ce que c'est).
INIT_ORIGINE = """(() => { const p = Array.prototype.push, W = new WeakMap(); window.__origine = W;
  Array.prototype.push = function (o) {
    if (arguments.length === 1 && o !== null && typeof o === 'object' && typeof o.r === 'number' && typeof o.x === 'number' && typeof o.z === 'number' && !W.has(o))
      W.set(o, (new Error().stack || '').split('\\n').slice(2, 7).join('\\n'));
    return arguments.length === 1 ? p.call(this, o) : p.apply(this, arguments); }; })();"""


def ouvre(w=320, h=240, fixe=True, capture=True, mobile=False, racine=None, origine=False):
    """Le banc, prêt : le jeu chargé, figé, avec le hasard fixe pis la liste des bâtisses gardée."""
    if racine:
        # Le banc construit une URL file:// : il lui faut un chemin absolu,
        # sinon racine="." devient file://./index.html (URL invalide dans Chrome).
        os.environ["RACINE"] = os.path.abspath(racine)
    import importlib, banc as _banc
    importlib.reload(_banc)
    init = (INIT_FIXE if fixe else "") + (INIT_CAPTURE if capture else "") + (INIT_ORIGINE if origine else "")
    b = _banc.Banc(w=w, h=h, mobile=mobile, init=init or None)
    b.js("()=>Jeu.essai.fige()")
    return b


def lire_batisses(b):
    """Toutes les bâtisses du jeu : numéro OSM, empreinte (x, z), lettres des côtés, hauteur, si elle vient d'une nouvelle rue."""
    return b.js("""()=>{ const T = window.__TOUTES || CARTE.batiments;
      return T.map((x) => { const F = FACADES[x.id];
        return { id: String(x.id), pt: x.pt, f: x.f || "", nv: !!x.nv, n: x.n ?? null, H: F && F.H != null ? F.H : null }; }); }""")


def vues_course(b, pas=5.0, ecarts=(-4, 0, 4), hauteurs=(1.6, 3.0)):
    """Les places d'où la caméra de la course regarde : la piste au complet, de chaque bord pis au milieu, à deux hauteurs.
    Chaque place : [x, y, z, d], d = la distance depuis le départ."""
    return b.js(f"""()=>{{ const v = []; for (let d = 0; d <= Parcours.total; d += {pas}) for (const e of {list(ecarts)}) {{
      const p = Parcours.point(d, e), q = Trajet.point(p.s, p.lat); for (const y of {list(hauteurs)}) v.push([q.x, y, q.z, d]); }} return v; }}""")


def vues_survol(b, chaque=9, monture="kart"):
    """Les places de la vraie caméra pendant le survol d'avant la course (aux 9 pas). Ça part le survol : à faire en dernier."""
    return b.js(f"""()=>{{ const J = Jeu.essai, v = []; J.equipe('{monture}'); J.survol(); let n = 0;
      while (J.etat === 'survol' && n++ < 6000) {{ J.pas(1); if (n % {chaque} === 0) {{ const c = J.camera.position; v.push([c.x, c.y, c.z]); }} }} return v; }}""")


def fiches():
    """Le registre des rues : numéro OSM -> {dossier, rue, adresse}."""
    out = {}
    for p in glob.glob(os.path.join(REG, "*", "maisons", "*.json")):
        d = json.load(open(p, encoding="utf-8"))
        m = d.get("manuel") or {}
        out[d["id"]] = {"dossier": os.path.basename(os.path.dirname(os.path.dirname(p))), "rue": d.get("rue"), "adresse": m.get("adresse") or d.get("adresse")}
    return out


def remplace_auto(chemin, nom, contenu, script, tete=None):
    """Remplace la section générée « nom » d'un fichier .md (ou l'ajoute à la fin), sans toucher au reste."""
    d, f = f"<!-- AUTO:DEBUT {nom} -->", f"<!-- AUTO:FIN {nom} -->"
    bloc = f"{d}\n_Généré par `{script}` : on l'écrit pas à la main._\n\n{contenu.rstrip()}\n{f}"
    t = open(chemin, encoding="utf-8").read() if os.path.exists(chemin) else (tete or f"# {os.path.basename(chemin)}\n")
    t = t[:t.index(d)] + bloc + t[t.index(f) + len(f):] if d in t and f in t else t.rstrip() + "\n\n" + bloc + "\n"
    os.makedirs(os.path.dirname(chemin), exist_ok=True)
    with open(chemin, "w", encoding="utf-8") as fh:
        fh.write(t)


def cellule(v):
    return "" if v is None else str(v).replace("|", "\\|").replace("\n", " ")


def origine(pile):
    """La pile d'appels gardée par INIT_ORIGINE : [(fonction, fichier, ligne)], la plus proche d'abord."""
    import re
    out = []
    for m in re.finditer(r"at (?:(?:new )?([\w$.<>]+) \()?[^\s()]*?([\w.-]+\.js):(\d+):\d+", pile or ""):
        out.append(((m.group(1) or "?").split(".")[-1], m.group(2), int(m.group(3))))
    return out


def arbres_inventaire():
    """Les arbres des inventaires de la Ville déjà lus (releve/*.csv) : (fichier, rue, code, DHP, lat, lon)."""
    out = []
    for p in sorted(glob.glob(os.path.join(RACINE, "releve", "*.csv"))):
        rel, tete = os.path.relpath(p, RACINE), None
        for l in open(p, encoding="utf-8"):
            l = l.strip()
            if not l:
                continue
            if l.startswith("#"):
                if "latitude" in l and "longitude" in l:
                    tete = [c.strip() for c in l.lstrip("# ").split(",")]
                continue
            if not tete:
                continue
            v = dict(zip(tete, [c.strip() for c in l.split(",")]))
            try:
                out.append((rel, v.get("rue", ""), v.get("code", ""), v.get("DHP(cm)", ""), float(v["latitude"]), float(v["longitude"])))
            except (KeyError, ValueError):
                continue
    return out
