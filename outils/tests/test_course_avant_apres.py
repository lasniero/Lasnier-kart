"""Essais unitaires de la comparaison des trajectoires de course, sans ouvrir le navigateur."""
import os
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, "..", "commun"))
sys.path.insert(0, os.path.join(ICI, "..", "controles"))

import course_avant_apres as ca


def etat(trajet, fini=True, temps=120.0, arret=0.0, recours=None):
    return {
        "sortes": ["hipster"],
        "t": [trajet],
        "fini": [fini],
        "temps": [temps],
        "st": [{
            "arret": arret,
            "d": 0,
            "s": 0,
            "recours": recours or [],
        }],
    }


def test_course_identique():
    trajet = [[0.0, 0.0], [1.0, 0.0], [2.0, 0.1]]
    r = ca.compare(etat(trajet), etat(trajet))[0]
    assert r["pareil"] is True
    assert r["change_a_s"] is None


def test_course_detecte_premier_changement():
    avant = etat([[0.0, 0.0], [1.0, 0.0], [2.0, 0.0]])
    apres = etat([[0.0, 0.0], [1.0, 0.2], [2.0, 0.2]])
    r = ca.compare(avant, apres)[0]
    assert r["pareil"] is False
    assert r["change_a_s"] == 0.5


def test_course_detecte_trajet_plus_court():
    avant = etat([[0.0, 0.0], [1.0, 0.0], [2.0, 0.0]])
    apres = etat([[0.0, 0.0], [1.0, 0.0]])
    r = ca.compare(avant, apres)[0]
    assert r["pareil"] is False


def test_rapport_signale_recours():
    avant = etat([[0.0, 0.0]], recours=[[1500, 151]])
    apres = etat([[0.0, 0.0]], recours=[])
    r = ca.compare(avant, apres)
    texte = ca.rapport("main", ".", r, [], [], 12)
    assert "hipster" in texte
    assert "à 1500 m (s 151)" in texte
    assert "jamais" in texte
