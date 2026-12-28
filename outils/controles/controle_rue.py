#!/usr/bin/env python3
"""Le contrôle automatique des rues : tout ce qui se vérifie sans les yeux, avant de montrer une rue à Éric. Ça change rien dans
le jeu. Le rapport va dans RELEVES_RUES/CONTROLE.md (ou RELEVES_RUES/<rue>/controle.md pour une rue); la sortie vaut 1 s'il y a
quelque chose à corriger.
    python3 outils/controles/controle_rue.py                 toute la carte
    python3 outils/controles/controle_rue.py denonville      une rue (le nom de son dossier dans RELEVES_RUES)
    python3 outils/controles/controle_rue.py --course        plus une course au complet (tout le monde finit, personne pogné)

Ce qu'il regarde, c'est ce que le jeu a vraiment placé, pas juste les listes de données : le jeu tasse des arbres, des lampadaires
pis des bornes sur le trottoir, en saute d'autres. Les positions viennent de Ville.ronds (chaque tronc, poteau, borne pis lampadaire
dessiné), de Ville.GAREES (les chars stationnés), pis des empreintes des bâtisses. Le sol vient du jeu lui-même (Ville.sousRoues
sur Monk, Ville.solXZ dans les nouvelles rues), juste là où il dit vrai : sur Monk jusqu'au bout du trottoir (12,3 m du milieu),
pis dans les entrées pis les rues de côté juste en travers du trottoir (9,5 m). Plus loin, c'est compté « pas vérifié ».

Une rue neuve : rien à changer ici tant que le jeu la dessine avec ses fonctions (les ronds, GAREES, solXZ). Une liste d'arbres
neuve s'ajoute dans COLLECTE (une ligne, pour savoir quoi est quoi pis comparer à l'inventaire).
"""
import os, sys, json, time, glob, math, subprocess, datetime
import numpy as np

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, "..", "commun"))
import geometrie as geo
import jeu

SCRIPT = "outils/controles/controle_rue.py"
REF_MESURE = os.path.join(ICI, "reference_mesure.json")
EXT, TRAVERSE = 12.3, 9.5  # (js/ville.js) le bout du trottoir de Monk; jusqu'où une entrée ou une rue de côté est dessinée en travers

COLLECTE = """()=>{ const T = window.__TOUTES || CARTE.batiments, EXT = __EXT__, TRAVERSE = __TRAVERSE__;
  const paires = (a) => { const o = []; if (a) for (let i = 0; i + 1 < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
  const pts = (a) => (a || []).filter((p) => Array.isArray(p) && p.length >= 2 && typeof p[0] === 'number').map((p) => [p[0], p[1]]);
  // le sol sous un point : [sorte, hauteur, 1 si le jeu le sait vraiment là]
  const sol = (x, z) => { try {
      if (Ville.dansNouv(x, z)) { const r = Ville.solXZ(x, z); return [r.type, r.h, 1]; }
      const q = Trajet.projette(x, z), a = Math.abs(q.lat), c = q.lat > 0 ? 1 : -1, r = Ville.sousRoues(q.s, q.lat);
      const ouv = CARTE.ouvertures.some((o) => o[1] === c && Math.abs(o[0] - q.s) < o[2]);
      const sur = r.type === 'rue' ? !(ouv && a > TRAVERSE) : (r.type !== 'trottoir' || a <= EXT);
      return [r.type, r.h, sur ? 1 : 0];
    } catch (e) { return ['?', null, 0]; } };
  const autour = (x, z, d) => [[d, 0], [-d, 0], [0, d], [0, -d]].map(([dx, dz]) => sol(x + dx, z + dz));
  const W = window.__origine, ronds = Ville.ronds.map((o) => ({ x: o.x, z: o.z, r: o.r, sol: sol(o.x, o.z), autour: autour(o.x, o.z, Math.max(o.r, .15)), pile: W ? (W.get(o) || '') : '' }));
  const donnees = [], met = (sorte, src, l) => l.forEach(([x, z]) => donnees.push({ sorte, src, x, z }));
  met('arbre', 'ARBRES (js/arbres.js, inventaire de la Ville)', (typeof ARBRES !== 'undefined' ? ARBRES : []).map((a) => [a[0], a[1]]));
  for (const k of ['arbresRue', 'arbresPassage', 'arbresParc']) met('arbre', 'NOUV.' + k, pts(NOUV[k]));
  met('arbre OSM', 'CARTE.arbres', paires(CARTE.arbres));
  met('lampadaire', 'CARTE.lampes', paires(CARTE.lampes));
  met('borne-fontaine', 'CARTE.bornes', paires(CARTE.bornes));
  met('poteau', 'NOUV.poteaux', pts(NOUV.poteaux));
  pts(NOUV.lampesBriand).forEach(([s, l]) => { const q = Trajet.point(s, l); donnees.push({ sorte: 'lampadaire', src: 'NOUV.lampesBriand', x: q.x, z: q.z }); });
  const bancs = paires(CARTE.bancs).map(([x, z]) => ({ x, z, r: .3, sol: sol(x, z), autour: autour(x, z, .3) }));
  const garees = Ville.GAREES.map((a, i) => { let bo = 0; try { if (!a.nv && a.s != null) bo = Ville.bosse(a.s, a.lat); } catch (e) {}
    return { i, nom: a.nom, x: a.x, z: a.z, y: a.y ?? null, cap: a.cap, L: a.L, demi: a.demi, nv: !!a.nv, sol: sol(a.x, a.z), bosse: bo }; });
  const g = globalThis.__arbres;
  return { batisses: T.map((b) => ({ id: String(b.id), pt: b.pt, f: b.f || '' })), ronds, donnees, bancs, garees, dosDane: pts(NOUV.dosDane),
           journal: g ? { places: g.places, sautes: g.sautes, deplaces: g.deplaces.length } : null }; }""".replace("__EXT__", str(EXT)).replace("__TRAVERSE__", str(TRAVERSE))

MESURE = """()=>{ let tri = 0, mesh = 0; Jeu.essai.scene.traverse((o) => { if (!o.isMesh) return; mesh++; const g = o.geometry;
  if (!g || !g.attributes || !g.attributes.position) return; const P = g.attributes.position, I = g.index;
  tri += (I ? (I.count ?? I.array.length) : (P.count ?? P.array.length / 3)) / 3 * (o.isInstancedMesh ? (o.count || 1) : 1); });
  return { triangles: Math.round(tri), morceaux: mesh }; }"""


def nb(n, signe=False):
    return (f"{n:+,}" if signe else f"{n:,}").replace(",", " ")


def arbres_inventaire():
    """Les arbres des inventaires de la Ville déjà lus (releve/*.csv) : (fichier, rue, code, DHP, lat, lon)."""
    out = []
    for p in sorted(glob.glob(os.path.join(jeu.RACINE, "releve", "*.csv"))):
        rel, tete = os.path.relpath(p, jeu.RACINE), None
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


def simule(b, monture="kart", limite_s=300):
    """Une course au complet avec les adversaires. Pour chacun : fini ou pas, son temps, son plus long arrêt (le compteur du jeu,
    c.arrete, qui compte pas quand il vrille après un coup), pis chaque fois que le dernier recours du jeu (7 s arrêté) a servi."""
    b.js(f"()=>{{ const J = Jeu.essai; J.equipe('{monture}'); J.depart(); window.__st = J.coureurs.map(() => ({{ arret: 0, d: 0, s: 0, recours: [], avant: false }})); }}")
    r = None
    for _ in range(int(limite_s * 60 / 240) + 1):
        r = b.js("""()=>{ const J = Jeu.essai; for (let i = 0; i < 240; i++) { J.pas(1); J.coureurs.forEach((c, k) => { const t = __st[k];
            if ((c.arrete || 0) > t.arret) { t.arret = c.arrete; t.d = Math.round(c.d); t.s = Math.round(Parcours.point(c.d).s); }
            const f = (c.fantome || 0) > 0; if (f && !t.avant) t.recours.push([Math.round(c.d), Math.round(Parcours.point(c.d).s)]); t.avant = f; }); }
          return { fini: J.coureurs.map((c) => !!c.fini), d: J.coureurs.map((c) => Math.round(c.d)), sortes: J.coureurs.map((c) => c.sorte),
                   temps: J.coureurs.map((c) => (c.temps ? +c.temps.toFixed(1) : null)),
                   st: __st.map((t) => ({ arret: +t.arret.toFixed(1), d: t.d, s: t.s, recours: t.recours })) }; }""")
        if all(r["fini"]):
            break
    return r


def zone_de(rue):
    """Le rectangle (x0, z0, x1, z1) d'une rue, d'après les fiches de ses bâtisses, plus 40 m."""
    xs, zs = [], []
    for p in glob.glob(os.path.join(jeu.REG, rue, "maisons", "*.json")):
        c = ((json.load(open(p, encoding="utf-8")).get("auto") or {}).get("position") or {}).get("centre_xz")
        if c:
            xs.append(c[0]); zs.append(c[1])
    return (min(xs) - 40, min(zs) - 40, max(xs) + 40, max(zs) + 40) if xs else None


def dedans(z0, x, z):
    return z0 is None or (z0[0] <= x <= z0[2] and z0[1] <= z <= z0[3])


# Ce qui est fait pour être dans la rue (pas une erreur) : la fonction qui le place, ou un mot dans les lignes de code juste avant
# l'appel. Une affaire neuve faite pour la rue (une saillie, une balise...) s'ajoute ici, avec sa raison.
PERMIS_DANS_LA_RUE = [
    ("stationBixi", "les stations BIXI sont dans la voie de stationnement, comme à Montréal"),
    ("potelet", "les potelets flexibles sont faits pour la rue (passages pis saillies, d'après les images)"),
    ("panneauDetour", "le DÉTOUR de la rue barrée au parc Garneau, comme sur les photos"),
    ("balise flexible", "la balise PRIORITÉ PIÉTONS sur la ligne du centre"),
]
_SOURCES = {}


def permis(o):
    """La raison pour laquelle ce rond est fait pour être dans la rue, ou None."""
    fr = [f for f in jeu.origine(o.get("pile")) if f[1] != "banc.py"]
    for nom, fichier, ligne in fr[:4]:
        if fichier not in _SOURCES:
            chemin = os.path.join(jeu.RACINE, "js", fichier)
            _SOURCES[fichier] = open(chemin, encoding="utf-8").read().splitlines() if os.path.exists(chemin) else []
        autour = " ".join(_SOURCES[fichier][max(0, ligne - 3):ligne])
        for mot, raison in PERMIS_DANS_LA_RUE:
            if nom == mot or mot in autour:
                return raison
    return None


GENERIQUES = {"poteau", "auBord", "dans", "dansXZ", "ateXZ", "?", "anonymous", "push"}
NOMS = {"arbreReel": "arbre", "jeuneArbre": "jeune arbre", "borneFontaine": "borne-fontaine", "poteauBois": "poteau de bois", "arche": "l'arche"}


def createur(o):
    """La fonction du jeu qui a placé ce rond, d'après sa pile d'appels : (nom, « fichier:ligne ») ou None."""
    fr = [f for f in jeu.origine(o.get("pile")) if f[1] != "banc.py"]
    if not fr:
        return None
    f = next((f for f in fr if f[0] not in GENERIQUES), fr[0])
    return f[0], f"{f[1]}:{f[2]}"


def nom_de(o, donnees, rayon=3.5):
    """Ce qu'un rond du jeu est : la fonction qui l'a placé, sinon la donnée la plus proche (le jeu tasse les choses d'un mètre ou deux)."""
    c = createur(o)
    if c:
        return f"{NOMS.get(c[0], c[0])} ({c[1]})"
    best, bd = None, rayon
    for d in donnees:
        dd = math.hypot(d["x"] - o["x"], d["z"] - o["z"])
        if dd < bd:
            best, bd = d, dd
    return f"{best['sorte']} ({best['src']})" if best else f"un objet rond de {o['r']:.2f} m"


def controles(d, inv, mesure, ref, erreurs, course, zone, rue):
    """Tous les contrôles : une liste de (titre, statut, ce qu'on a trouvé, lignes de détail)."""
    R = []
    R.append(("Le jeu part sans erreur", "confirmé" if not erreurs else "à corriger", f"{len(erreurs)} erreur(s) dans la console", erreurs[:5]))
    c = subprocess.run([sys.executable, os.path.join(jeu.RACINE, "outils", "commentaires.py"), os.path.join(jeu.RACINE, "js")], capture_output=True, text=True)
    R.append(("Pas de code caché derrière un « // »", "confirmé" if c.returncode == 0 else "à corriger", "outils/commentaires.py sur js/",
              [] if c.returncode == 0 else (c.stdout + c.stderr).strip().splitlines()[:5]))

    # ---- rien dans la rue
    ronds = [o for o in d["ronds"] if dedans(zone, o["x"], o["z"])]
    bancs = [dict(o, banc=True) for o in d["bancs"] if dedans(zone, o["x"], o["z"])]
    dans, bord, pas_su, faits = [], [], 0, {}
    for o in ronds + bancs:
        t, _, sur = o["sol"]
        touche = (t == "rue" and sur) or any(a[0] == "rue" and a[2] for a in o["autour"])
        raison = permis(o) if touche else None
        if raison:
            faits[raison] = faits.get(raison, 0) + 1
        elif t == "rue" and sur:
            dans.append(o)
        elif any(a[0] == "rue" and a[2] for a in o["autour"]):
            bord.append(o)
        elif not sur:
            pas_su += 1
    nom = lambda o: "banc (CARTE.bancs)" if o.get("banc") else nom_de(o, d["donnees"])
    R.append(("Rien dans la rue : arbres, poteaux, lampadaires, bornes-fontaines, bancs", "à corriger" if dans else ("à vérifier" if bord else "confirmé"),
              f"{len(ronds)} affaires rondes placées par le jeu pis {len(bancs)} bancs; {len(dans)} dans la rue, {len(bord)} qui touchent la bordure; "
              f"{pas_su} plus loin que ce que le sol du jeu connaît (pas vérifiées); {sum(faits.values())} faites pour la rue (pas comptées)",
              [f"{nom(o)} à x {o['x']:.1f}, z {o['z']:.1f}" + (" : dans la rue" if o in dans else " : touche la bordure") for o in (dans + bord)[:15]]
              + [f"Fait pour la rue, pas compté : {n} × {r}" for r, n in faits.items()]))

    # ---- les chars stationnés
    gar = [g for g in d["garees"] if dedans(zone, g["x"], g["z"])]
    bornes = [(o["x"], o["z"]) for o in d["ronds"] if (createur(o) or ("",))[0] == "borneFontaine"]
    polys = [(b["id"], geo.oriente(geo.polygone(b["pt"]), b["f"])[0]) for b in d["batisses"]]
    corr, verif, hors = [], [], 0
    for g in gar:
        n = f"char {g['i']} ({g['nom']}) à x {g['x']:.1f}, z {g['z']:.1f}"
        B = geo.boite_auto(g["x"], g["z"], g["cap"], g["L"], g["demi"])
        for bx, bz in bornes:
            dd = geo.dist_point_forme(bx, bz, B)
            if dd < 5:
                corr.append(f"{n} : à {dd:.1f} m d'une borne-fontaine (jamais à moins de 5 m)")
        if any(geo.dans_poly(g["x"], g["z"], p) for _, p in polys):
            corr.append(f"{n} : dans une bâtisse")
        if g["bosse"] and g["bosse"] > 0.02:
            corr.append(f"{n} : sur un dos d'âne")
        if g["nv"] and len(d["dosDane"]) >= 2 and geo.dist_segment(g["x"], g["z"], tuple(d["dosDane"][0]), tuple(d["dosDane"][1])) < 3:
            corr.append(f"{n} : sur le dos d'âne de Denonville")
        t, h, sur = g["sol"]
        if not sur:
            hors += 1
        elif t == "trottoir":
            corr.append(f"{n} : sur le trottoir")
        elif t != "rue":
            verif.append(f"{n} : posé sur « {t} »")
        if g["nv"] and sur and g["y"] is not None and h is not None and abs(g["y"] - h) > 0.12:
            verif.append(f"{n} : à {g['y'] - h:+.2f} m du sol (y flotte ou s'enfonce?)")
    for i in range(len(gar)):
        for j in range(i + 1, len(gar)):
            a, b = gar[i], gar[j]
            if math.hypot(a["x"] - b["x"], a["z"] - b["z"]) > 8:
                continue
            if geo.se_touchent(geo.boite_auto(a["x"], a["z"], a["cap"], a["L"] - .1, a["demi"] - .05), geo.boite_auto(b["x"], b["z"], b["cap"], b["L"] - .1, b["demi"] - .05)):
                ax, az = -math.sin(a["cap"]), -math.cos(a["cap"])
                de = (a["L"] + b["L"]) / 2 - abs((b["x"] - a["x"]) * ax + (b["z"] - a["z"]) * az)
                corr.append(f"les chars {a['i']} ({a['nom']}) pis {b['i']} ({b['nom']}) rentrent un dans l'autre"
                            + (f" de {de:.2f} m" if 0 < de < 3 else "") + f" (x {a['x']:.1f}, z {a['z']:.1f})")
    R.append(("Les chars stationnés : pas sur une borne, un dos d'âne, un trottoir, une bâtisse ou un autre char",
              "à corriger" if corr else ("à vérifier" if verif else "confirmé"),
              f"{len(gar)} chars, {len(bornes)} bornes-fontaines dessinées; {len(corr)} à corriger, {len(verif)} à vérifier; "
              f"{hors} dans des stationnements hors de la rue (le sol là, pas vérifié)", (corr + verif)[:15]))

    # ---- les bâtisses
    dz = [(i, p) for i, p in polys if dedans(zone, *p[0])]
    ch = geo.chevauchements([p for _, p in dz])
    fi = jeu.fiches()
    chev = [f"{i} ({fi.get(i, {}).get('dossier', '?')}{', ' + fi[i]['adresse'] if fi.get(i, {}).get('adresse') else ''}) : {a:.1f} m² dans une autre"
            for (i, _), a in zip(dz, ch) if a > 1.0]
    R.append(("Les bâtisses rentrent pas une dans l'autre", "à vérifier" if chev else "confirmé",
              f"{len(dz)} bâtisses; {len(chev)} qui partagent plus d'1 m² avec une autre (un mur en commun compte pas)", chev[:15]))

    # ---- les arbres : l'inventaire de la Ville -> les données du jeu -> ce qui est dessiné
    arbres_d = [(t["x"], t["z"]) for t in d["donnees"] if t["sorte"] == "arbre"]
    inv_xz = d.get("inv_xz", [])
    if inv:
        P = np.asarray(inv_xz, dtype=np.float64)
        d_arb, d_bat = geo.plus_proche(P, arbres_d), geo.dist_aux_bords(P, [p for _, p in polys])
        carte = [k for k in range(len(inv)) if (d_bat[k] <= 25 or d_arb[k] <= 15) and dedans(zone, *inv_xz[k])]
        manq = [k for k in carte if d_arb[k] > 4]
        R.append(("Les arbres de l'inventaire de la Ville sont dans les données du jeu (à 4 m près)", "à vérifier" if manq else "confirmé",
                  f"{len(carte)} arbres de l'inventaire dans la carte ({len(inv) - len(carte)} plus loin); {len(manq)} sans arbre du jeu à 4 m. "
                  "Pas encore d'inventaire lu pour Denonville, Cardinal, Briand sud pis Springland, Monk nord (tâche 139)",
                  [f"{inv[k][2]} (DHP {inv[k][3]} cm, {inv[k][0]}{', ' + inv[k][1] if inv[k][1] else ''}) à x {inv_xz[k][0]:.1f}, z {inv_xz[k][1]:.1f}, "
                   f"l'arbre du jeu le plus proche à {d_arb[k]:.1f} m" for k in manq[:15]]))
    tr = [(t["x"], t["z"], t["src"]) for t in d["donnees"] if t["sorte"] == "arbre" and dedans(zone, t["x"], t["z"])]
    d_ronds = geo.plus_proche([(x, z) for x, z, _ in tr], [(o["x"], o["z"]) for o in d["ronds"]])
    pas = [(x, z, s) for (x, z, s), dd in zip(tr, d_ronds) if dd > 6]
    j = d.get("journal") or {}
    R.append(("Chaque arbre des données est dessiné (à 6 m près, le jeu en tasse)", "à vérifier" if pas else "confirmé",
              f"{len(tr)} arbres dans les données; {len(pas)} pas dessinés (le jeu saute ceux qui tombent dans la rue, sur une allée ou dans les jeux du parc). Le journal du jeu sur Monk : {j.get('places', '?')} placés, "
              f"{j.get('deplaces', '?')} tassés, {len(j.get('sautes') or [])} sautés (pas de place libre)",
              [f"{s} à x {x:.1f}, z {z:.1f}" for x, z, s in pas[:15]]))

    # ---- le registre pis la profondeur
    reg, prof = [], []
    for p in sorted(glob.glob(os.path.join(jeu.REG, "*", "maisons"))):
        dos = os.path.basename(os.path.dirname(p))
        if rue and dos != rue:
            continue
        man = [m for f in glob.glob(os.path.join(p, "*.json")) for m in (json.load(open(f, encoding="utf-8")).get("auto") or {}).get("manques", [])]
        fac, vieux = sum(1 for m in man if m.startswith("façade")), sum(1 for m in man if "plus de 3 ans" in m)
        if fac or vieux:
            reg.append(f"{dos} : {fac} façades pas relevées, {vieux} bâtisses avec une image de plus de 3 ans")
        pj = os.path.join(jeu.REG, dos, "profondeur.json")
        if os.path.exists(pj):
            n = sum(1 for x in json.load(open(pj, encoding="utf-8"))["batisses"] if x["verdict"].startswith("trop courte"))
            if n:
                prof.append(f"{dos} : {n} bâtisses trop courtes vues de la piste (le détail : RELEVES_RUES/{dos}/rue.md)")
    R.append(("Les fiches : chaque façade relevée, des images de 3 ans ou moins", "à vérifier" if reg else "confirmé", f"{len(reg)} rue(s) avec des manques", reg))
    R.append(("La profondeur des bâtisses (outils/controles/profondeur.py)", "à vérifier" if prof else "confirmé",
              "les bâtisses du jeu changent juste avec l'OK d'Éric" if prof else "aucune trop courte", prof))

    # ---- ce que la scène pèse
    if ref is None:
        R.append(("Ce que la scène pèse (triangles, morceaux)", "confirmé", f"{nb(mesure['triangles'])} triangles, {nb(mesure['morceaux'])} morceaux : la référence vient d'être créée", []))
    else:
        plus = mesure["triangles"] > ref["triangles"] * 1.02 or mesure["morceaux"] > ref["morceaux"] * 1.02
        R.append(("Ce que la scène pèse (triangles, morceaux)", "à vérifier" if plus else "confirmé",
                  f"{nb(mesure['triangles'])} triangles ({nb(mesure['triangles'] - ref['triangles'], True)}), {nb(mesure['morceaux'])} morceaux "
                  f"({nb(mesure['morceaux'] - ref['morceaux'], True)}) par rapport à la référence du {ref.get('date', '?')}",
                  ["Ça a monté de plus de 2 % : la règle « Mesure » dit de le dire à Éric."] if plus else []))

    # ---- la course
    if course is not None:
        pas_fini = [s for s, f in zip(course["sortes"], course["fini"]) if not f]
        recours = [f"{s} : arrêté 7 s, le dernier recours du jeu l'a sorti de là, à {dd} m du départ (Monk, s = {ss} m)" for s, t in zip(course["sortes"], course["st"]) for dd, ss in t["recours"]]
        R.append(("La course au complet : tout le monde finit, personne reste pogné", "à corriger" if pas_fini else ("à vérifier" if recours else "confirmé"),
                  "; ".join(f"{s} : " + (f"fini en {t} s" if f else f"pas fini (rendu à {dd} m)") + f", plus long arrêt {st['arret']} s (à {st['d']} m, Monk s = {st['s']})"
                            for s, f, t, dd, st in zip(course["sortes"], course["fini"], course["temps"], course["d"], course["st"])),
                  [f"{s} a pas fini" for s in pas_fini] + recours))
    R.append(("Ce qui se vérifie pas tout seul", "impossible à vérifier tout seul", "ça prend les images pis les yeux",
              ["La ressemblance de chaque façade avec ses photos : releve/contours.py pis releve/compare.py, maison par maison.",
               "Les lettres à l'envers : les deux faces de chaque enseigne pis pancarte, à l'œil.",
               "Le sol plus loin que le trottoir de Monk (stationnements, cours, bouts de rues de côté) : à l'œil.",
               "Les trous dans les entrées reculées pis les couleurs au soleil : à l'œil, sur les captures côte à côte (avant_apres.py les prend)."]))
    return R


def rapport(R, rue, duree):
    n = {s: sum(1 for r in R if r[1] == s) for s in ("à corriger", "à vérifier", "confirmé", "impossible à vérifier tout seul")}
    t = [f"# Le contrôle {'de la rue ' + rue if rue else 'des rues'}", "",
         f"_Généré par `{SCRIPT}` le {datetime.date.today().isoformat()} ({duree} s) : on l'écrit pas à la main._", "",
         f"**{n['à corriger']} à corriger, {n['à vérifier']} à vérifier, {n['confirmé']} confirmés.** Le contrôle change rien dans le jeu.", "",
         "| Contrôle | Résultat | Ce qu'on a trouvé |", "|---|---|---|"]
    t += [f"| {jeu.cellule(r[0])} | {r[1]} | {jeu.cellule(r[2])} |" for r in R]
    for r in R:
        if r[3]:
            t += ["", f"## {r[0]}", ""] + [f"- {x}" for x in r[3]]
    return "\n".join(t) + "\n", n


def main():
    rue = next((a for a in sys.argv[1:] if not a.startswith("-")), None)
    if rue and not os.path.isdir(os.path.join(jeu.REG, rue)):
        sys.exit(f"pas de dossier RELEVES_RUES/{rue}")
    t0 = time.time()
    b = jeu.ouvre(origine=True)
    try:
        d = b.js(COLLECTE)
        inv = arbres_inventaire()
        d["inv_xz"] = b.js(f"()=>{json.dumps([[a[4], a[5]] for a in inv])}.map(([la, lo]) => NOUV.G(la, lo))") if inv else []
        mesure = b.js(MESURE)
        b.dit()
        erreurs = list(b.tous)
        course = None
        if "--course" in sys.argv:
            course = simule(b)
            b.dit()
            erreurs = list(b.tous)
    finally:
        b.fin()
    ref = json.load(open(REF_MESURE, encoding="utf-8")) if os.path.exists(REF_MESURE) else None
    if ref is None:
        json.dump(dict(mesure, date=datetime.date.today().isoformat()), open(REF_MESURE, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    R = controles(d, inv, mesure, ref, erreurs, course, zone_de(rue) if rue else None, rue)
    texte, n = rapport(R, rue, round(time.time() - t0))
    sortie = os.path.join(jeu.REG, rue, "controle.md") if rue else os.path.join(jeu.REG, "CONTROLE.md")
    with open(sortie, "w", encoding="utf-8") as fh:
        fh.write(texte)
    print(f"{n['à corriger']} à corriger, {n['à vérifier']} à vérifier, {n['confirmé']} confirmés ({round(time.time() - t0)} s) -> {os.path.relpath(sortie, jeu.RACINE)}")
    for r in R:
        print(f"  [{r[1]}] {r[0]} : {r[2]}")
    return 1 if n["à corriger"] else 0


if __name__ == "__main__":
    sys.exit(main())
