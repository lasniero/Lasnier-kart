#!/usr/bin/env python3
"""La course avant/après : la même course (le même hasard, le même départ) dans deux versions du jeu, pour voir si un changement
touche aux bolides. Pour chaque adversaire : son trajet aux demi-secondes (d pis e), son temps, son plus long arrêt (le compteur du
jeu, c.arrete) pis chaque fois que le dernier recours du jeu (arrêté 7 s, il passe en fantôme) a servi. Ça change rien dans le jeu.
    python3 outils/controles/course_avant_apres.py                 la dernière version sauvée (HEAD) contre les fichiers d'astheure
    python3 outils/controles/course_avant_apres.py --avant main --apres correction/une-branche
Le rapport va dans /tmp/lasnier-essai/course_avant_apres.md (pis --rapport F pour le garder). La sortie vaut 1 si un bolide finit
pas ou si le dernier recours a servi après.
"""
import os, sys, json, time, datetime, argparse

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, "..", "commun"))
sys.path.insert(0, ICI)
import jeu
from avant_apres import prepare

SCRIPT = "outils/controles/course_avant_apres.py"
SORTIE = os.environ.get("SORTIE", "/tmp/lasnier-essai")


def course(dossier, monture="kart", limite_s=300):
    """La course au complet dans ce dossier du jeu : le trajet de chaque adversaire aux 30 images (une demi-seconde)."""
    b = jeu.ouvre(w=200, h=150, capture=False, racine=dossier)
    try:
        b.js(f"""()=>{{ const J = Jeu.essai; if (J.choix !== '{monture}') J.equipe('{monture}'); J.depart(); window.__n = 0;
          window.__t = J.coureurs.map(() => []); window.__st = J.coureurs.map(() => ({{ arret: 0, d: 0, s: 0, recours: [], avant: false, hist: [], details: [] }})); }}""")
        for _ in range(int(limite_s * 60 / 240) + 1):
            r = b.js("""()=>{ const J = Jeu.essai, fmt = (v, n) => Number.isFinite(v) ? +v.toFixed(n) : null; for (let i = 0; i < 240; i++) { J.pas(1); __n++;
                J.coureurs.forEach((c, k) => { const t = __st[k];
                  if ((c.arrete || 0) > t.arret) { t.arret = c.arrete; t.d = Math.round(c.d); t.s = Math.round(Parcours.point(c.d).s); }
                  const fantome = (c.fantome || 0) > 0;
                  if (__n % 30 === 0) {
                    __t[k].push([fmt(c.d, 2), fmt(c.e, 2)]);
                    t.hist.push({ d: fmt(c.d, 1), s: fmt(Parcours.point(c.d).s, 1), e: fmt(c.e, 2),
                      eVoulu: fmt(c.eVoulu ?? c.e, 2), eCap: fmt(c.eCap ?? c.e, 2), voies: c.dbgVoies || null, coteBloque: !!c.dbgCoteBloque,
                      v: fmt(c.v, 2), arrete: fmt(c.arrete || 0, 1), gene: c.dbgGene, dbg: c.dbgV,
                      joueur: J.kart ? { d: fmt(J.kart.d, 1), s: fmt(Parcours.point(J.kart.d).s, 1),
                        lat: fmt(J.kart.lat, 2), v: fmt(J.kart.v, 2), sorte: J.kart.sorte } : null,
                      proches: J.coureurs.filter(o => o !== c && Math.abs(o.d - c.d) < 35).map(o => ({
                        sorte: o.sorte, d: fmt(o.d, 1), s: fmt(Parcours.point(o.d).s, 1),
                        lat: fmt(o.lat, 2), v: fmt(o.v, 2), fantome: fmt(o.fantome || 0, 1) })),
                      trafic: Array.isArray(J.trafic) ? J.trafic.filter(o => Math.abs(o.d - c.d) < 35).map(o => ({
                        sorte: o.sorte || o.type || "trafic", d: fmt(o.d, 1), lat: fmt(o.lat, 2), v: fmt(o.v, 2) })) : null,
                      pousses: (c.dbgPousse || []).slice(-8) });
                    if (t.hist.length > 16) t.hist.shift();
                  }
                  if (fantome && !t.avant) {
                    t.recours.push([Math.round(c.d), Math.round(Parcours.point(c.d).s)]);
                    t.details.push(t.hist.slice());
                  }
                  t.avant = fantome; }); }
              return J.coureurs.every((c) => c.fini); }""")
            if r:
                break
        out = b.js("""()=>({ sortes: Jeu.essai.coureurs.map((c) => c.sorte), fini: Jeu.essai.coureurs.map((c) => !!c.fini),
          temps: Jeu.essai.coureurs.map((c) => +(c.temps || 0).toFixed(2)), st: __st.map((t) => ({ arret: +t.arret.toFixed(1), d: t.d, s: t.s, recours: t.recours, details: t.details })), t: __t })""")
        b.dit()
        out["erreurs"] = list(b.tous)
    finally:
        b.fin()
    return out


def compare(A, B):
    """Pour chaque adversaire : pareil jusqu'au bout, ou le moment (en s depuis le départ) où son trajet change."""
    res = []
    for k, s in enumerate(A["sortes"]):
        ta, tb = A["t"][k], B["t"][k]
        n = min(len(ta), len(tb))
        i = next((i for i in range(n) if ta[i] != tb[i]), None)
        res.append({"sorte": s, "pareil": i is None and len(ta) == len(tb), "change_a_s": None if i is None else round(i * 0.5, 1),
                    "avant": {"fini": A["fini"][k], "temps": A["temps"][k], **A["st"][k]}, "apres": {"fini": B["fini"][k], "temps": B["temps"][k], **B["st"][k]}})
    return res


def rapport(av, ap, res, ea, eb, duree):
    nv = lambda v: "les fichiers d'astheure" if v == "." else f"`{v}`"
    t = ["# La course avant / après", "", f"_Généré par `{SCRIPT}` le {datetime.date.today().isoformat()} ({duree} s) : on l'écrit pas à la main._", "",
         f"Avant : {nv(av)}. Après : {nv(ap)}. La même course, le même hasard; le trajet de chaque adversaire comparé aux demi-secondes.", "",
         "| Bolide | Le trajet | Temps avant → après | Plus long arrêt avant → après | Dernier recours (7 s) avant → après |", "|---|---|---|---|---|"]
    for r in res:
        a, b = r["avant"], r["apres"]
        trajet = "pareil au centimètre jusqu'au bout" if r["pareil"] else f"change à {r['change_a_s']} s"
        rec = lambda x: ", ".join(f"à {d} m (s {s})" for d, s in x["recours"]) or "jamais"
        tps = lambda x: f"{x['temps']} s" if x["fini"] else "pas fini"
        t.append(f"| {r['sorte']} | {trajet} | {tps(a)} → {tps(b)} | {a['arret']} s (à {a['d']} m) → {b['arret']} s (à {b['d']} m) | {rec(a)} → {rec(b)} |")
    t += ["", f"Erreurs dans la console : {len(ea)} avant, {len(eb)} après."]
    return "\n".join(t) + "\n"


def main():
    ap = argparse.ArgumentParser(description="La course avant/après")
    ap.add_argument("--avant", default="HEAD")
    ap.add_argument("--apres", default=".")
    ap.add_argument("--rapport")
    a = ap.parse_args()
    t0, env = time.time(), os.environ.get("RACINE")
    da, na = prepare(a.avant, "avant")
    db, nb = prepare(a.apres, "apres")
    try:
        A, B = course(da), course(db)
    finally:
        na(); nb()
        if env is None:
            os.environ.pop("RACINE", None)
        else:
            os.environ["RACINE"] = env
    res = compare(A, B)
    texte = rapport(a.avant, a.apres, res, A["erreurs"], B["erreurs"], round(time.time() - t0))
    os.makedirs(SORTIE, exist_ok=True)
    with open(os.path.join(SORTIE, "course_avant_apres.md"), "w", encoding="utf-8") as fh:
        fh.write(texte)
    if a.rapport:
        os.makedirs(os.path.dirname(os.path.abspath(a.rapport)), exist_ok=True)
        with open(a.rapport, "w", encoding="utf-8") as fh:
            fh.write(texte)
    for r in res:
        b = r["apres"]
        print(f"  {r['sorte']:8s} {'pareil au bout' if r['pareil'] else 'change à ' + str(r['change_a_s']) + ' s'} | "
              f"{r['avant']['temps']} -> {b['temps']} s | arrêt max {r['avant']['arret']} -> {b['arret']} s | recours {len(r['avant']['recours'])} -> {len(b['recours'])}")
    mal = any(not r["apres"]["fini"] or r["apres"]["recours"] for r in res) or B["erreurs"]
    return 1 if mal else 0


if __name__ == "__main__":
    sys.exit(main())
