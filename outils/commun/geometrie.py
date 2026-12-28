"""La géométrie de base des outils de contrôle, sans le banc pis sans le jeu : les empreintes, la grille des hauteurs pis les
rayons de vue. Tout est en mètres, dans le repère du jeu : x = est, z = sud, y = la hauteur.

Fait pour durer après la refonte visuelle : ça travaille sur les empreintes, les hauteurs pis les places des caméras, jamais
sur les modèles 3D, les textures ou les couleurs.
"""
import math
import numpy as np
from PIL import Image, ImageDraw


def polygone(pt):
    """[x0, z0, x1, z1, ...] -> [(x, z), ...]"""
    return [(float(pt[i]), float(pt[i + 1])) for i in range(0, len(pt) - 1, 2)]


def aire(p):
    """L'aire signée, comme le jeu la calcule (positive : les façades vers dehors)."""
    return sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p))) / 2


def oriente(poly, codes):
    """Met l'empreinte dans le sens du jeu (aire positive) pis garde la lettre de chaque côté avec son côté."""
    n = len(poly)
    codes = (codes or "").ljust(n, "A")[:n]
    if aire(poly) >= 0:
        return poly, codes
    q = poly[::-1]
    return q, "".join(codes[(n - 2 - k) % n] for k in range(n))


def normale(a, b):
    """La normale vers dehors du côté a->b d'une empreinte d'aire positive (la même formule que outils/carte/genere_carte.py)."""
    L = math.dist(a, b) or 1e-9
    return ((b[1] - a[1]) / L, -(b[0] - a[0]) / L)


class Grille:
    """Les bâtisses vues d'en haut : chaque case de c m garde la hauteur du toit qui la couvre (0 = rien)."""

    def __init__(s, polys_h, bornes, c=0.5):
        x0, z0, x1, z1 = bornes
        s.x0, s.z0, s.c = x0, z0, c
        s.nx, s.nz = int((x1 - x0) / c) + 1, int((z1 - z0) / c) + 1
        im = Image.new("F", (s.nx, s.nz), 0.0)
        d = ImageDraw.Draw(im)
        for poly, h in sorted(polys_h, key=lambda t: t[1]):
            if len(poly) >= 3:
                d.polygon([((x - x0) / c, (z - z0) / c) for x, z in poly], fill=float(h))
        s.h = np.asarray(im, dtype=np.float32)


def bornes_de(polys, pts, marge=20.0):
    xs = [x for p in polys for x, _ in p] + [float(v[0]) for v in pts]
    zs = [z for p in polys for _, z in p] + [float(v[2]) for v in pts]
    return min(xs) - marge, min(zs) - marge, max(xs) + marge, max(zs) + marge


def vus(g, V, X, pas=1.0, marge_debut=0.5, marge_fin=0.75, tol=0.05, bloc=2000):
    """V, X : tableaux (N, 3) de [x, y, z]. True là où rien bloque la vue de V à X : on suit le rayon aux pas m pis on regarde
    si un toit de la grille passe plus haut que le rayon. Les marges du début pis de la fin évitent de buter sur le mur visé."""
    V, X = np.asarray(V, dtype=np.float64), np.asarray(X, dtype=np.float64)
    out = np.ones(len(V), dtype=bool)
    for i in range(0, len(V), bloc):
        v, x = V[i:i + bloc], X[i:i + bloc]
        d = x - v
        L = np.maximum(np.hypot(d[:, 0], d[:, 2]), 1e-6)
        K = int(np.ceil(L.max() / pas))
        if K < 1:
            continue
        k = (np.arange(1, K + 1) * pas)[None, :]
        t = k / L[:, None]
        ok = (k > marge_debut) & (k < L[:, None] - marge_fin)
        px, py, pz = v[:, 0:1] + t * d[:, 0:1], v[:, 1:2] + t * d[:, 1:2], v[:, 2:3] + t * d[:, 2:3]
        cx, cz = np.floor((px - g.x0) / g.c).astype(np.int64), np.floor((pz - g.z0) / g.c).astype(np.int64)
        m = ok & (cx >= 0) & (cx < g.nx) & (cz >= 0) & (cz < g.nz)
        h = np.zeros(px.shape, dtype=np.float32)
        h[m] = g.h[cz[m], cx[m]]
        out[i:i + bloc] = ~((h > py + tol) & m).any(axis=1)
    return out


def visibles(g, Vs, X, n=None, R=150.0, au_dessus=False, qui=False):
    """Pour chaque point X, True si au moins un point de vue de Vs le voit : assez proche (R), du bon bord du mur (n, la
    normale vers dehors) ou plus haut que le toit (au_dessus), pis sans rien entre les deux. Avec qui=True, rend aussi, pour
    chaque point, le numéro d'un point de vue qui le voit (-1 si aucun)."""
    X = np.asarray(X, dtype=np.float64).reshape(-1, 3)
    res, vue = np.zeros(len(X), dtype=bool), np.full(len(X), -1)
    Vs = np.asarray(Vs, dtype=np.float64).reshape(len(Vs), -1)[:, :3] if len(Vs) else np.zeros((0, 3))
    if not len(X) or not len(Vs):
        return (res, vue) if qui else res
    dx, dz = Vs[None, :, 0] - X[:, None, 0], Vs[None, :, 2] - X[:, None, 2]
    dist = np.hypot(dx, dz)
    m = dist < R
    if n is not None:
        m &= (dx * n[0] + dz * n[1]) > 0.05 * dist
    if au_dessus:
        m &= Vs[None, :, 1] > X[:, None, 1] + 1.0
    ii, jj = np.nonzero(m)
    if len(ii):
        ok = vus(g, Vs[jj], X[ii])
        u, k = np.unique(ii[ok], return_index=True)
        res[u], vue[u] = True, jj[ok][k]
    return (res, vue) if qui else res


def points_long(a, b, n_out, hauteurs, pas=1.0, decal=0.1):
    """Des points le long du côté a->b, un peu en dehors du mur, à chaque hauteur."""
    L = math.dist(a, b)
    k = max(2, int(L / pas) + 1)
    out = []
    for i in range(k):
        t = (i + 0.5) / k
        x, z = a[0] + (b[0] - a[0]) * t + n_out[0] * decal, a[1] + (b[1] - a[1]) * t + n_out[1] * decal
        out += [(x, y, z) for y in hauteurs]
    return out


def colle(a, b, autres, ecart=0.35, part=0.5):
    """Le côté a->b touche-tu une autre bâtisse sur au moins « part » de sa longueur? autres : liste d'empreintes."""
    L = math.dist(a, b)
    if L < 0.5:
        return True
    ux, uz = (b[0] - a[0]) / L, (b[1] - a[1]) / L
    couvert = []
    for p in autres:
        for i in range(len(p)):
            c, d = p[i], p[(i + 1) % len(p)]
            M = math.dist(c, d)
            if M < 0.3 or abs(ux * (d[1] - c[1]) / M - uz * (d[0] - c[0]) / M) > 0.1:
                continue
            if abs((c[0] - a[0]) * -uz + (c[1] - a[1]) * ux) > ecart:
                continue
            t1, t2 = sorted(((c[0] - a[0]) * ux + (c[1] - a[1]) * uz, (d[0] - a[0]) * ux + (d[1] - a[1]) * uz))
            t1, t2 = max(t1, 0.0), min(t2, L)
            if t2 > t1:
                couvert.append((t1, t2))
    couvert.sort()
    total, fin = 0.0, 0.0
    for t1, t2 in couvert:
        t1 = max(t1, fin)
        if t2 > t1:
            total, fin = total + t2 - t1, t2
    return total >= part * L


def analyse(bat, g, Vc, Vs, voisins, Rc=150.0, Rs=400.0, prolonger_jusqu_a=30.0, dc=None):
    """La profondeur d'une bâtisse. bat : {"poly", "codes", "H", "boite"} (boite : une profondeur posée par le jeu, comme les
    12 m des nouvelles rues, qu'on prolonge pour voir jusqu'où la caméra verrait). Vc : les vues de la piste; Vs : du survol;
    dc : pour chaque vue de la piste, sa distance depuis le départ (pour dire d'où on voit)."""
    poly, codes, H = bat["poly"], bat["codes"], max(float(bat["H"]), 2.5)
    n = len(poly)
    cotes = [(poly[i], poly[(i + 1) % n], codes[i]) for i in range(n)]
    hts = (1.0, max(H - 0.5, 1.5))
    fac = [i for i, c in enumerate(cotes) if c[2] in "MR"]
    if not fac:
        fac = [max(range(n), key=lambda i: math.dist(cotes[i][0], cotes[i][1]))]
        sans_facade = True
    else:
        sans_facade = False
    i0 = max(fac, key=lambda i: math.dist(cotes[i][0], cotes[i][1]))
    a0, b0, _ = cotes[i0]
    nf = normale(a0, b0)
    m0 = ((a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2)
    prof = lambda x, z: (m0[0] - x) * nf[0] + (m0[1] - z) * nf[1]
    D = max(prof(x, z) for x, z in poly)
    r = {"profondeur_jeu_m": round(D, 1), "hauteur_m": round(H, 1), "sans_facade_sur_rue": sans_facade}
    vue_fac = False
    for i in fac:
        a, b, _ = cotes[i]
        X = points_long(a, b, normale(a, b), (1.5,), pas=2.0)
        vue_fac = vue_fac or bool(visibles(g, Vc, X, normale(a, b), Rc).any())
    r["facade_vue_piste"] = vue_fac
    pv, arr_p, arr_s, cote_s, sans_voisin = 0.0, False, False, False, []
    for i, (a, b, c) in enumerate(cotes):
        if i in fac:
            continue
        nn = normale(a, b)
        if c == "P" and not colle(a, b, voisins):
            sans_voisin.append(i)
        X = points_long(a, b, nn, hts)
        vp, vs = visibles(g, Vc, X, nn, Rc), visibles(g, Vs, X, nn, Rs)
        if vp.any():
            pv = max(pv, max(prof(x, z) for (x, _, z), v in zip(X, vp) if v))
        arriere = nn[0] * nf[0] + nn[1] * nf[1] < -0.7
        arr_p, arr_s = arr_p or (arriere and bool(vp.any())), arr_s or (arriere and bool(vs.any()))
        cote_s = cote_s or (not arriere and bool(vs.any()))
    cx, cz = sum(x for x, _ in poly) / n, sum(z for _, z in poly) / n
    toit = [(cx, H + 0.05, cz)] + [(cx + (x - cx) * 0.7, H + 0.05, cz + (z - cz) * 0.7) for x, z in poly]
    r.update(profondeur_vue_piste_m=round(min(pv, D), 1), arriere_vu_piste=arr_p, arriere_vu_survol=arr_s, cotes_vus_survol=cote_s,
             toit_vu_survol=bool(visibles(g, Vs, toit, None, Rs, au_dessus=True).any()), colles_sans_voisin=sans_voisin)
    mini = r["profondeur_vue_piste_m"]
    if bat.get("boite"):
        # on prolonge les deux côtés qui partent de la façade, comme si la bâtisse était plus creuse
        u = (-nf[0], -nf[1])
        pp, ps, de = D, False, None
        for coin, voisin in ((a0, poly[(i0 - 1) % n]), (b0, poly[(i0 + 2) % n])):
            nn = normale(voisin, coin) if coin is a0 else normale(coin, voisin)
            X = []
            d = D + 1.0
            while d <= prolonger_jusqu_a:
                X += [(coin[0] + u[0] * d + nn[0] * 0.1, y, coin[1] + u[1] * d + nn[1] * 0.1) for y in hts]
                d += 1.0
            (vp, qv), vs = visibles(g, Vc, X, nn, Rc, qui=True), visibles(g, Vs, X, nn, Rs)
            if vp.any():
                k = max((i for i in range(len(X)) if vp[i]), key=lambda i: prof(X[i][0], X[i][2]))
                if prof(X[k][0], X[k][2]) > pp:
                    pp, de = prof(X[k][0], X[k][2]), (None if dc is None else float(dc[qv[k]]))
            ps = ps or bool(vs.any())
        r.update(prolongement_vu_piste_m=round(pp, 1), prolongement_vu_survol=ps, prolongement_vu_de_d_m=de, essai_jusqu_a_m=prolonger_jusqu_a)
        mini = max(mini, pp if pp > D + 0.5 else 0.0)
    r["profondeur_minimale_m"] = round(math.ceil(mini * 2) / 2 + (0.5 if mini > 0 else 0.0), 1)
    r["verdict"] = verdict(r, bool(bat.get("boite")))
    return r


def verdict(r, boite):
    D, pv = r["profondeur_jeu_m"], r["profondeur_vue_piste_m"]
    if not r["facade_vue_piste"] and not pv and not r["toit_vu_survol"] and not r["cotes_vus_survol"]:
        return "jamais vue, ni de la piste ni du survol"
    if boite:
        pp = r.get("prolongement_vu_piste_m", D)
        if pp > D + 0.5:
            de = r.get("prolongement_vu_de_d_m")
            ou = f" (à {de:.0f} m du départ)" if de is not None else ""
            if pp >= r.get("essai_jusqu_a_m", 30.0) - 0.5:
                return f"trop courte : de la piste{ou}, on voit son côté jusqu'au bout de l'essai ({pp:.0f} m) : il lui faut sa vraie profondeur"
            return f"trop courte : de la piste{ou}, on voit son côté jusqu'à {pp:.0f} m (elle en fait {D:.0f})"
        if r.get("prolongement_vu_survol"):
            return f"assez creuse vue de la piste; du survol, on voit le bout de ses {D:.0f} m"
        return "assez creuse : de la piste, on voit pas ses côtés" if pv < 1 else f"assez creuse : de la piste, on voit {pv:.0f} m de ses côtés"
    if r["arriere_vu_piste"]:
        return "toute sa profondeur se voit de la piste"
    if pv < 1 and not r["arriere_vu_survol"]:
        return "ses côtés pis son fond se voient jamais de la piste : ils peuvent rester simples"
    if pv < D - 2 and not r["arriere_vu_survol"]:
        return f"le fond, passé {pv:.0f} m, se voit jamais : il peut rester simple"
    return "sa profondeur se voit en partie : correcte"


# ---- pour le contrôle des rues

def dans_poly(x, z, poly):
    """Le point (x, z) est-tu dans l'empreinte?"""
    dedans, n = False, len(poly)
    for i in range(n):
        (x1, z1), (x2, z2) = poly[i], poly[(i + 1) % n]
        if (z1 > z) != (z2 > z) and x < x1 + (z - z1) * (x2 - x1) / (z2 - z1):
            dedans = not dedans
    return dedans


def boite_auto(x, z, cap, L, demi):
    """Les quatre coins d'un char stationné (la même convention que le jeu : il pointe vers -sin(cap), -cos(cap))."""
    ex, ez = -math.sin(cap), -math.cos(cap)
    px, pz = -ez, ex
    return [(x + ex * L / 2 * a + px * demi * b, z + ez * L / 2 * a + pz * demi * b) for a, b in ((1, 1), (-1, 1), (-1, -1), (1, -1))]


def se_touchent(A, B):
    """Deux formes convexes (listes de coins) se touchent-tu? (les axes séparateurs)"""
    for P in (A, B):
        for i in range(len(P)):
            (x1, z1), (x2, z2) = P[i], P[(i + 1) % len(P)]
            nx, nz = z2 - z1, -(x2 - x1)
            a = [nx * x + nz * z for x, z in A]
            b = [nx * x + nz * z for x, z in B]
            if max(a) < min(b) or max(b) < min(a):
                return False
    return True


def dist_point_forme(x, z, P):
    """La distance d'un point à une forme convexe (0 dedans)."""
    if dans_poly(x, z, P):
        return 0.0
    m = 1e18
    for i in range(len(P)):
        (x1, z1), (x2, z2) = P[i], P[(i + 1) % len(P)]
        dx, dz = x2 - x1, z2 - z1
        t = max(0.0, min(1.0, ((x - x1) * dx + (z - z1) * dz) / ((dx * dx + dz * dz) or 1e-12)))
        m = min(m, math.hypot(x - x1 - t * dx, z - z1 - t * dz))
    return m


def dist_segment(x, z, a, b):
    return dist_point_forme(x, z, [a, b]) if a != b else math.hypot(x - a[0], z - a[1])


def apparie(ref, autres, rayon):
    """Les points de ref qui ont aucun point d'autres à moins de rayon m, pis l'inverse : (manquants, en_trop), des indices."""
    R, A = np.asarray(ref, dtype=np.float64).reshape(-1, 2), np.asarray(autres, dtype=np.float64).reshape(-1, 2)
    if not len(R) or not len(A):
        return list(range(len(R))), list(range(len(A)))
    d = np.hypot(R[:, None, 0] - A[None, :, 0], R[:, None, 1] - A[None, :, 1])
    return [int(i) for i in np.nonzero(d.min(axis=1) > rayon)[0]], [int(j) for j in np.nonzero(d.min(axis=0) > rayon)[0]]


def dedans_np(X, Z, P):
    """Les points (tableaux X, Z) qui sont dans l'empreinte P (pair-impair)."""
    m = np.zeros(np.shape(X), dtype=bool)
    with np.errstate(divide="ignore", invalid="ignore"):
        for k in range(len(P)):
            (x1, z1), (x2, z2) = P[k], P[(k + 1) % len(P)]
            if z1 != z2:
                m ^= ((z1 > Z) != (z2 > Z)) & (X < x1 + (Z - z1) * (x2 - x1) / (z2 - z1))
    return m


def chevauchements(polys, c=0.25):
    """Pour chaque empreinte, la surface (m²) qu'elle partage avec d'autres empreintes. On regarde le centre de chaque case de
    c m : deux bâtisses collées (un mur en commun) partagent rien, juste celles qui rentrent une dans l'autre."""
    if not polys:
        return []
    xs = [x for p in polys for x, _ in p]; zs = [z for p in polys for _, z in p]
    x0, z0 = min(xs) - c, min(zs) - c
    nx, nz = int((max(xs) - x0) / c) + 2, int((max(zs) - z0) / c) + 2
    compte, cases = np.zeros((nz, nx), dtype=np.uint16), []
    for p in polys:
        P = np.asarray(p, dtype=np.float64)
        i0, i1 = max(0, int((P[:, 0].min() - x0) / c) - 1), min(nx, int((P[:, 0].max() - x0) / c) + 2)
        j0, j1 = max(0, int((P[:, 1].min() - z0) / c) - 1), min(nz, int((P[:, 1].max() - z0) / c) + 2)
        X, Z = np.meshgrid(x0 + (np.arange(i0, i1) + .5) * c, z0 + (np.arange(j0, j1) + .5) * c)
        m = dedans_np(X, Z, P)
        compte[j0:j1, i0:i1] += m
        cases.append((j0, j1, i0, i1, m))
    return [float((m & (compte[j0:j1, i0:i1] >= 2)).sum()) * c * c for j0, j1, i0, i1, m in cases]


def dist_aux_bords(pts, polys):
    """Pour chaque point, la distance au mur le plus proche d'une des empreintes."""
    A = np.asarray([p[k] for p in polys for k in range(len(p))], dtype=np.float64)
    B = np.asarray([p[(k + 1) % len(p)] for p in polys for k in range(len(p))], dtype=np.float64)
    P = np.asarray(pts, dtype=np.float64).reshape(-1, 2)
    if not len(A) or not len(P):
        return np.full(len(P), np.inf)
    D = B - A; L2 = (D ** 2).sum(1); L2[L2 == 0] = 1e-12
    out = np.empty(len(P))
    for i in range(0, len(P), 128):
        Q = P[i:i + 128, None, :]
        t = np.clip(((Q - A) * D).sum(2) / L2, 0, 1)
        out[i:i + 128] = np.sqrt(((Q - (A + t[..., None] * D)) ** 2).sum(2)).min(1)
    return out


def plus_proche(pts, autres):
    """Pour chaque point, la distance au point d'autres le plus proche (inf s'il y en a pas)."""
    P, A = np.asarray(pts, dtype=np.float64).reshape(-1, 2), np.asarray(autres, dtype=np.float64).reshape(-1, 2)
    if not len(P) or not len(A):
        return np.full(len(P), np.inf)
    return np.concatenate([np.hypot(P[i:i + 256, None, 0] - A[None, :, 0], P[i:i + 256, None, 1] - A[None, :, 1]).min(1) for i in range(0, len(P), 256)])
