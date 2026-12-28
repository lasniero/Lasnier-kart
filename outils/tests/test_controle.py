"""Les essais du contrôle des rues, sur des cas inventés (pas besoin du banc ni du jeu)."""
import os, sys, math

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, "..", "commun"))
sys.path.insert(0, os.path.join(ICI, "..", "controles"))
import geometrie as geo


def test_dans_poly():
    carre = [(0, 0), (10, 0), (10, 10), (0, 10)]
    assert geo.dans_poly(5, 5, carre) and not geo.dans_poly(15, 5, carre)


def test_chars_qui_se_touchent():
    a = geo.boite_auto(0, 0, 0, 4.6, 0.9)
    assert geo.se_touchent(a, geo.boite_auto(0, 4.0, 0, 4.6, 0.9)), "deux chars à 4 m, bout à bout : ils se rentrent dedans"
    assert not geo.se_touchent(a, geo.boite_auto(0, 6.0, 0, 4.6, 0.9)), "à 6 m, ils se touchent pas"
    assert not geo.se_touchent(a, geo.boite_auto(2.5, 0, 0, 4.6, 0.9)), "côte à côte, 2,5 m entre les centres"


def test_distance_a_une_borne():
    a = geo.boite_auto(0, 0, 0, 4.0, 1.0)   # le char va de z = -2 à z = 2
    assert abs(geo.dist_point_forme(0, 5, a) - 3.0) < 1e-6
    assert geo.dist_point_forme(0, 0, a) == 0.0


def test_dos_d_ane():
    assert geo.dist_segment(0, 2, (-3, 0), (3, 0)) == 2.0


def test_arbres_apparies():
    inv = [(0, 0), (10, 0), (20, 0)]
    jeu = [(0.5, 0.3), (20, 3.5), (40, 0)]
    manq, trop = geo.apparie(inv, jeu, 4.0)
    assert manq == [1] and trop == [2], (manq, trop)


def test_chevauchement():
    a, b, c = [(0, 0), (10, 0), (10, 10), (0, 10)], [(8, 0), (18, 0), (18, 10), (8, 10)], [(30, 0), (40, 0), (40, 10), (30, 10)]
    ch = geo.chevauchements([a, b, c])
    assert abs(ch[0] - 20) < .01 and abs(ch[1] - 20) < .01 and ch[2] == 0, ch


def test_maisons_collees_se_chevauchent_pas():
    a, b = [(0, 0), (10, 0), (10, 12), (0, 12)], [(10, 0), (17.3, 0), (17.3, 12), (10, 12)]
    assert geo.chevauchements([a, b]) == [0.0, 0.0], "un mur en commun, c'est pas un chevauchement"


def test_distance_aux_murs():
    d = geo.dist_aux_bords([(5, 5), (15, 5), (5, 30)], [[(0, 0), (10, 0), (10, 10), (0, 10)]])
    assert abs(d[0] - 5) < 1e-9 and abs(d[1] - 5) < 1e-9 and abs(d[2] - 20) < 1e-9, d


def test_rapport():
    import controle_rue as cr
    R = [("A", "confirmé", "ok", []), ("B", "à corriger", "1 problème", ["ici"]), ("C", "à vérifier", "à voir", [])]
    texte, n = cr.rapport(R, None, 1)
    assert n["à corriger"] == 1 and n["à vérifier"] == 1 and n["confirmé"] == 1
    assert "## B" in texte and "- ici" in texte and "## A" not in texte


def test_createur_d_un_rond():
    import controle_rue as cr
    pile = ("    at poteau (http://127.0.0.1:8000/js/ville.js:24:73)\n    at borneFontaine (http://127.0.0.1:8000/js/ville.js:1858:12)\n"
            "    at Object.mobilier (http://127.0.0.1:8000/js/ville.js:2398:5)")
    assert cr.createur({"pile": pile}) == ("borneFontaine", "ville.js:1858"), cr.createur({"pile": pile})
    assert cr.createur({"pile": ""}) is None


def test_fait_pour_la_rue():
    import controle_rue as cr
    assert cr.permis({"pile": "    at poteau (http://h/js/ville.js:24:5)\n    at stationBixi (http://h/js/ville.js:1907:5)"})
    assert cr.permis({"pile": "    at poteau (http://h/js/ville.js:24:5)\n    at borneFontaine (http://h/js/ville.js:1858:5)"}) is None
