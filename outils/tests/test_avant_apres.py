"""Les essais de la comparaison avant/après au pixel. Les test_* se font sans le banc; les banc_* (python3 outils/tests/lance.py
--banc) ouvrent le jeu : la constance (deux fois la même version, pareil au pixel) pis la détection (une couleur changée)."""
import os, sys, tempfile, subprocess
import numpy as np
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, "..", "commun"))
sys.path.insert(0, os.path.join(ICI, "..", "controles"))


def _deux(A, B):
    d = tempfile.mkdtemp()
    Image.fromarray(np.asarray(A, dtype=np.uint8)).save(os.path.join(d, "a.png"))
    Image.fromarray(np.asarray(B, dtype=np.uint8)).save(os.path.join(d, "b.png"))
    return os.path.join(d, "a.png"), os.path.join(d, "b.png")


def test_difference_au_pixel():
    import avant_apres as aa
    A = np.full((40, 50, 3), 120); B = A.copy(); B[20:30, 10:20] = (200, 30, 30)
    c = aa.compare(*_deux(A, B))
    assert c["pixels"] == 100 and c["boite"] == [10, 20, 19, 29] and c["pire"] == 90, c


def test_pareil_c_est_zero():
    import avant_apres as aa
    A = np.random.default_rng(3).integers(0, 255, (30, 40, 3))
    c = aa.compare(*_deux(A, A))
    assert c["pixels"] == 0 and c["boite"] is None and c["pire"] == 0


def test_tolerance():
    import avant_apres as aa
    A = np.full((10, 10, 3), 120); B = A + 3
    assert aa.compare(*_deux(A, B), tolerance=4)["pixels"] == 0
    assert aa.compare(*_deux(A, B), tolerance=2)["pixels"] == 100


def test_cote_a_cote():
    import avant_apres as aa
    A = np.full((20, 30, 3), 50); B = A.copy(); B[5, 5] = 250
    a, b = _deux(A, B)
    c = aa.compare(a, b)
    dest = os.path.join(os.path.dirname(a), "c.jpg")
    aa.cote_a_cote(a, b, c["masque"], dest)
    assert Image.open(dest).size == (30 * 3 + 8, 20)


def _places_parvis(b):
    import avant_apres as aa
    p = b.js("""()=>{ const a = Trajet.point(105, -2), c = Trajet.point(106, 15); return [{ nom: 'parvis', pos: [a.x, 4, a.z], cible: [c.x, 0, c.z] }]; }""")
    return p + aa.places_piste(b, 5000)


def banc_constance():
    """Deux sessions du banc avec la même version (HEAD) : chaque image pareille au pixel, survol compris."""
    import avant_apres as aa
    r = aa.lance("HEAD", "HEAD", _places_parvis, 1000, (320, 200), 0, sortie=tempfile.mkdtemp(prefix="aa-constance-"), limite_survol=12)
    assert len(r["images"]) >= 5, r["images"]
    ch = [i for i in r["images"] if i.get("pixels") or i.get("manque")]
    assert not ch, ch


def banc_detection():
    """Dans une copie, le parvis de l'église passe en magenta : l'image qui le regarde change, celles du départ (Denonville) non."""
    import avant_apres as aa, jeu
    dos = tempfile.mkdtemp(prefix="lasnier-essai-couleur-")
    os.rmdir(dos)
    subprocess.run(["git", "worktree", "add", "--detach", "-q", dos, "HEAD"], cwd=jeu.RACINE, check=True, capture_output=True)
    try:
        p = os.path.join(dos, "js", "ville.js"); s = open(p, encoding="utf-8").read()
        a = 'teinte("#e9dccb"), 3);   // parvis de l\'église'
        assert a in s, "la ligne du parvis de l'église a changé dans js/ville.js : ajuster l'essai"
        open(p, "w", encoding="utf-8").write(s.replace(a, 'teinte("#ff00ff"), 3);   // parvis de l\'église'))
        r = aa.lance("HEAD", dos, _places_parvis, 0, (320, 200), 0, sortie=tempfile.mkdtemp(prefix="aa-detection-"))
    finally:
        subprocess.run(["git", "worktree", "remove", "--force", dos], cwd=jeu.RACINE, capture_output=True)
    im = {i["nom"]: i for i in r["images"]}
    assert im["parvis"]["pixels"] > 500, im["parvis"]
    loin = [n for n in im if n.startswith("piste-0000")]
    assert loin and all(im[n]["pixels"] == 0 for n in loin), [im[n] for n in loin]


def test_place_libre_monde():
    import avant_apres as aa

    class Banc:
        pass

    p = aa.place_libre(Banc(), "parvis=-1,2,-3>4,5,6")
    assert p == {"nom": "place-parvis", "pos": [-1.0, 2.0, -3.0], "cible": [4.0, 5.0, 6.0]}


def test_place_libre_monk():
    import avant_apres as aa

    class Banc:
        def js(self, expression):
            if "Trajet.point(10.0, 2.0)" in expression:
                return [1.0, 3.0, 5.0]
            return [7.0, 9.0, 11.0]

    p = aa.place_libre(Banc(), "feu=monk:10,2,1>20,3,4")
    assert p == {"nom": "place-feu", "pos": [1.0, 1.0, 5.0], "cible": [7.0, 4.0, 11.0]}
