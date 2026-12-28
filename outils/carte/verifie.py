import os, sys  # les chemins partent du dépôt
"""Verifie les donnees OSM transcrites : dessine le plan et sort des stats."""
import json, math, os, sys
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "donnees", "osm")  # les données OSM gardées dans le dépôt
LAT0, LON0 = 45.4575, -73.5955
KY = 111132.95 - 559.85 * math.cos(2 * math.radians(LAT0)) + 1.175 * math.cos(4 * math.radians(LAT0))
KX = 111412.84 * math.cos(math.radians(LAT0)) - 93.5 * math.cos(3 * math.radians(LAT0))


def pts(s):
    v = s.split()
    assert len(v) % 2 == 0, s[:60]
    out = []
    for i in range(0, len(v), 2):
        lon = -(73.59 + int(v[i]) * 1e-7)
        lat = 45.45 + int(v[i + 1]) * 1e-7
        out.append(((lon - LON0) * KX, (lat - LAT0) * KY))
    return out


def area(p):
    return 0.5 * sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p)))


def lire():
    b = {}
    for f in ("nord", "centre", "sud", "briand"):
        with open(os.path.join(D, f"batiments_{f}.txt")) as fh:
            for ln in fh:
                ln = ln.strip()
                if ln:
                    i, s = ln.split(";")
                    assert i not in b, i
                    b[i] = pts(s)
    return b


if __name__ == "__main__":
    b = lire()
    net = json.load(open(os.path.join(D, "reseau.json")))
    print("batiments", len(b), "sommets", sum(len(p) for p in b.values()))
    monk = pts(net["monk"])
    L = sum(math.dist(monk[i], monk[i + 1]) for i in range(len(monk) - 1))
    print("monk longueur", round(L, 1))
    for i, p in b.items():
        a = abs(area(p))
        seg = [math.dist(p[k], p[(k + 1) % len(p)]) for k in range(len(p))]
        if a < 12 or max(seg) > 60 or a > 1500:
            print("  a verifier", i, "aire", round(a, 1), "cote max", round(max(seg), 1))
    fig, ax = plt.subplots(figsize=(11, 22), dpi=100)
    for i, p in b.items():
        ax.fill([q[0] for q in p], [q[1] for q in p], fc="#d9d0c9", ec="#8a7f78", lw=0.6)
        if "--ids" in sys.argv:
            cx = sum(q[0] for q in p) / len(p); cy = sum(q[1] for q in p) / len(p)
            ax.text(cx, cy, i[-4:], fontsize=5, ha="center", va="center")
    ax.plot([q[0] for q in monk], [q[1] for q in monk], "r-", lw=2)
    for n, t, s in net["rues"]:
        q = pts(s); ax.plot([k[0] for k in q], [k[1] for k in q], "b-", lw=1.5)
        ax.text(q[0][0], q[0][1], n, fontsize=7, color="b")
    for s in net["ruelles"]:
        q = pts(s); ax.plot([k[0] for k in q], [k[1] for k in q], "k:", lw=1)
    for s in net["places"]:
        q = pts(s); ax.fill([k[0] for k in q], [k[1] for k in q], fc="#e8e0ff", ec="#9080c0", lw=0.5)
    q = pts(net["parc"]); ax.fill([k[0] for k in q], [k[1] for k in q], fc="#cfe8c0", ec="g", lw=0.5, zorder=0)
    for s in json.load(open(os.path.join(D, "sentiers.json"))):
        q = pts(s); ax.plot([k[0] for k in q], [k[1] for k in q], "-", color="#b08050", lw=1)
    q = pts(net["arbres"]); ax.plot([k[0] for k in q], [k[1] for k in q], "g.", ms=4)
    q = pts(net["lampes"]); ax.plot([k[0] for k in q], [k[1] for k in q], "y*", ms=6)
    for n, s in net["commerces"]:
        q = pts(s)[0]; ax.plot([q[0]], [q[1]], "m.", ms=4); ax.text(q[0], q[1], n, fontsize=5.5, color="m")
    ax.set_aspect("equal"); ax.set_xlim(-130, 170); ax.set_ylim(-330, 330); ax.grid(alpha=0.3)
    fig.tight_layout(); fig.savefig(os.path.join(D, "..", "plan.png"))
