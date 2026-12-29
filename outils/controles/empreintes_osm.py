#!/usr/bin/env python3
"""Récupère les empreintes OSM des bâtisses trop courtes, sans modifier le jeu.

Une seule requête à l'API officielle OSM est faite sur le petit rectangle Denonville/Cardinal.
Le JSON produit conserve les coordonnées OSM et leur projection dans le repère du jeu.
Les empreintes ne sont PAS appliquées à js/nouvelles.js : il faut d'abord vérifier que
l'arête de façade correspond à la façade déjà relevée.
"""
import datetime
import json
import math
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

RACINE = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SORTIE = os.path.join(RACINE, "RELEVES_RUES", "preuves", "empreintes-osm-34.json")
API = "https://api.openstreetmap.org/api/0.6/map"
# Rectangle serré couvrant Denonville et les bâtisses de Cardinal.
BBOX = (-73.5963, 45.4599, -73.5925, 45.4612)
LAT0, LON0 = 45.4575, -73.5955
R = math.pi / 180
KY = 111132.95 - 559.85 * math.cos(2 * LAT0 * R) + 1.175 * math.cos(4 * LAT0 * R)
KX = 111412.84 * math.cos(LAT0 * R) - 93.5 * math.cos(3 * LAT0 * R)
FACADE = re.compile(
    r"\[\s*(\d+)\s*,\s*(-?\d+)\s*,\s*([-+0-9.eE]+)\s*,\s*([-+0-9.eE]+)"
    r"\s*,\s*([-+0-9.eE]+)\s*,\s*([-+0-9.eE]+)\s*\]"
)


def xy(lat, lon):
    return [(lon - LON0) * KX, -(lat - LAT0) * KY]


def distance(a, b):
    return math.hypot(a[0] - b[0], a[1] - b[1])


def targets():
    ids = set()
    for rue in ("denonville", "cardinal"):
        p = os.path.join(RACINE, "RELEVES_RUES", rue, "profondeur.json")
        with open(p, encoding="utf-8") as f:
            data = json.load(f)
        ids.update(str(b["id"]) for b in data["batisses"] if b.get("verdict", "").startswith("trop courte"))
    src = open(os.path.join(RACINE, "js", "nouvelles.js"), encoding="utf-8").read()
    facades = {}
    for m in FACADE.finditer(src):
        if m.group(1) in ids:
            ident, cote = m.group(1), int(m.group(2))
            lat0, lon0, lat1, lon1 = map(float, m.groups()[2:])
            facades[ident] = {"cote": cote, "W": xy(lat0, lon0), "E": xy(lat1, lon1)}
    manquantes = sorted(ids - set(facades))
    if manquantes:
        raise RuntimeError("Façades introuvables dans js/nouvelles.js : " + ", ".join(manquantes))
    return ids, facades


def main():
    ids, facades = targets()
    q = urllib.parse.urlencode({"bbox": ",".join(map(str, BBOX))})
    req = urllib.request.Request(
        API + "?" + q,
        headers={"User-Agent": "LasnierKart-OSM-footprint-audit/1.0 (https://github.com/lasniero/Lasnier-kart)"},
    )
    try:
        with urllib.request.urlopen(req, timeout=90) as response:
            raw = response.read()
    except (urllib.error.URLError, TimeoutError) as exc:
        print("Impossible de joindre l'API OpenStreetMap :", exc, file=sys.stderr)
        return 2

    root = ET.fromstring(raw)
    nodes = {
        n.attrib["id"]: (float(n.attrib["lat"]), float(n.attrib["lon"]))
        for n in root.findall("node")
    }
    ways = {}
    for way in root.findall("way"):
        ident = way.attrib["id"]
        if ident not in ids:
            continue
        refs = [n.attrib["ref"] for n in way.findall("nd")]
        if not refs or any(ref not in nodes for ref in refs):
            ways[ident] = {"erreur": "nœud manquant dans la réponse OSM"}
            continue
        ll = [nodes[ref] for ref in refs]
        poly = [xy(lat, lon) for lat, lon in ll]
        fac = facades[ident]
        best = None
        for i in range(len(poly) - 1):
            a, b = poly[i], poly[i + 1]
            direct = distance(a, fac["W"]) + distance(b, fac["E"])
            inverse = distance(a, fac["E"]) + distance(b, fac["W"])
            if direct <= inverse:
                score, sens, ecarts = direct, "W vers E", (distance(a, fac["W"]), distance(b, fac["E"]))
            else:
                score, sens, ecarts = inverse, "E vers W", (distance(a, fac["E"]), distance(b, fac["W"]))
            if best is None or score < best["somme_ecarts_m"]:
                best = {"arete": i, "sens": sens, "somme_ecarts_m": round(score, 3),
                        "ecart_max_m": round(max(ecarts), 3)}
        tags = {t.attrib["k"]: t.attrib["v"] for t in way.findall("tag")}
        ways[ident] = {
            "fermee": len(refs) >= 4 and refs[0] == refs[-1],
            "noeuds": refs,
            "latlon": [[round(lat, 8), round(lon, 8)] for lat, lon in ll],
            "xz": [[round(x, 3), round(z, 3)] for x, z in poly],
            "tags": tags,
            "correspondance_facade": best,
            "facade_a_verifier": not best or best["somme_ecarts_m"] > 4.0,
        }

    manquants = sorted(ids - set(ways))
    resultat = {
        "source": "OpenStreetMap API 0.6 map",
        "attribution": "© les contributeurs d'OpenStreetMap, ODbL",
        "recupere_utc": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "bbox": list(BBOX),
        "repere": {"lat0": LAT0, "lon0": LON0, "kx": KX, "ky": KY, "x": "est", "z": "sud"},
        "attendues": len(ids),
        "recues": len(ways),
        "manquantes": manquants,
        "batisses": ways,
    }
    os.makedirs(os.path.dirname(SORTIE), exist_ok=True)
    with open(SORTIE, "w", encoding="utf-8") as f:
        json.dump(resultat, f, ensure_ascii=False, indent=2)
        f.write("\n")
    ok = sum(1 for v in ways.values() if v.get("fermee") and not v.get("facade_a_verifier"))
    print(f"{len(ways)}/{len(ids)} empreintes OSM reçues; {ok} fermées avec façade qui correspond à moins de 4 m.")
    print("Fichier :", os.path.relpath(SORTIE, RACINE))
    if manquants:
        print("Ways absentes :", ", ".join(manquants))
    return 0 if len(ways) == len(ids) else 1


if __name__ == "__main__":
    raise SystemExit(main())
