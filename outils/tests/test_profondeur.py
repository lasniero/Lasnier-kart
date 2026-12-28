"""Les essais de l'outil de profondeur, sur des rues inventées pour l'essai (pas besoin du banc ni du jeu)."""
import os, sys
import numpy as np

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, "..", "commun"))
import geometrie as geo


def boite(x0, z0, largeur, prof):
    """Une maison dont la façade est sur z = z0 (la rue est du côté des z plus grands), creuse vers les z plus petits.
    Les points sont dans le sens du jeu (aire positive) pis les côtés dans l'ordre façade, gauche, arrière, droite."""
    return [(x0 + largeur, z0), (x0, z0), (x0, z0 - prof), (x0 + largeur, z0 - prof)]


def rue(xs=range(-60, 72, 2), z=8.0, y=1.6):
    return np.array([[x, y, z] for x in xs], dtype=np.float64)


def scene(maisons, H=9.0):
    polys = [{"poly": m, "codes": "RPAP", "H": H, "boite": True} for m in maisons]
    pts = rue()
    g = geo.Grille([(p["poly"], p["H"]) for p in polys], geo.bornes_de([p["poly"] for p in polys], pts))
    return polys, g, pts


def test_ligne_de_vue():
    mur = [(4, -1), (6, -1), (6, 1), (4, 1)]
    g = geo.Grille([(mur, 10.0)], (-5, -5, 15, 5))
    assert not geo.vus(g, [[0, 1.6, 0]], [[10, 1.6, 0]])[0], "le mur doit cacher"
    assert geo.vus(g, [[0, 1.6, 3]], [[10, 1.6, 3]])[0], "à côté du mur, on voit"
    assert geo.vus(g, [[0, 30, 0]], [[10, 1.6, 0]])[0], "de haut, on voit par-dessus"


def test_maison_seule_trop_courte():
    polys, g, V = scene([boite(0, 0, 10, 12)])
    r = geo.analyse(polys[0], g, V, np.zeros((0, 3)), [])
    assert r["facade_vue_piste"]
    assert r["profondeur_vue_piste_m"] >= 11, r
    assert r["prolongement_vu_piste_m"] > 12.5, r
    assert r["verdict"].startswith("trop courte"), r["verdict"]


def test_maison_au_milieu_d_une_rangee():
    maisons = [boite(x, 0, 10, 12) for x in range(-40, 60, 10)]
    polys, g, V = scene(maisons)
    m = polys[4]
    voisins = [p["poly"] for p in polys if p is not m]
    r = geo.analyse(m, g, V, np.zeros((0, 3)), voisins)
    assert r["profondeur_vue_piste_m"] < 1, r
    assert r["prolongement_vu_piste_m"] <= 12.5, r
    assert r["colles_sans_voisin"] == [], r
    assert r["verdict"].startswith("assez creuse"), r["verdict"]


def test_bout_de_rangee():
    maisons = [boite(x, 0, 10, 12) for x in range(-40, 60, 10)]
    polys, g, V = scene(maisons)
    bout = polys[0]
    r = geo.analyse(bout, g, V, np.zeros((0, 3)), [p["poly"] for p in polys if p is not bout])
    assert r["colles_sans_voisin"] == [1], r
    assert r["profondeur_vue_piste_m"] >= 11, r


def test_sens_du_mur():
    m = boite(0, 0, 10, 12)
    g = geo.Grille([(m, 9.0)], (-30, -30, 30, 30))
    X = geo.points_long(m[1], m[2], geo.normale(m[1], m[2]), (1.0,))
    assert geo.visibles(g, [[-20, 1.6, -6]], X, geo.normale(m[1], m[2])).all(), "de son bord, on voit le côté"
    assert not geo.visibles(g, [[20, 1.6, -6]], X, geo.normale(m[1], m[2])).any(), "de l'autre bord, jamais"


def test_survol_voit_le_toit():
    polys, g, V = scene([boite(x, 0, 10, 12) for x in range(-40, 60, 10)])
    r = geo.analyse(polys[4], g, V, np.array([[-30.0, 60.0, 30.0]]), [p["poly"] for p in polys if p is not polys[4]])
    assert r["toit_vu_survol"], r
    assert r["prolongement_vu_survol"], r


def test_orientation():
    p, c = geo.oriente(boite(0, 0, 10, 12)[::-1], "APRP")
    assert geo.aire(p) > 0 and c == "RPAP", (p, c)
