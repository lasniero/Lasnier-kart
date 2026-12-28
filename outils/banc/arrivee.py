import os, sys  # les chemins partent du dépôt
# Essai de l'écran d'arrivée (js/jeu.js, arrivee()) dans le vrai jeu : on choisit le véhicule, on part la course, on fait finir
# les rivaux voulus un par un dans l'ordre voulu (leur d juste avant la fin), pis le joueur ensuite (comme course_essai.py).
# On lit les trois textes de l'écran de fin pis on note toute erreur JavaScript.  python3 arrivee_test.py <choix> "<rivaux devant, séparés par des virgules>" ...
import sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from banc import Banc
choix = sys.argv[1]; scenarios = [[x for x in a.split(",") if x] for a in sys.argv[2:]]
b = Banc(w=390, h=844, mobile=False); b.js("()=>Jeu.essai.fige()")
b.js(f"()=>Jeu.essai.equipe('{choix}')")
print("véhicule choisi :", b.js("()=>Jeu.essai.choix"), "| rivaux :", b.js("()=>Jeu.essai.coureurs.map(c=>c.sorte)"))
for devant in scenarios:
    r = b.js("""()=>{ const devant = """ + json.dumps(devant) + """, J = Jeu.essai, out = { erreurs: [] };
      try {
        J.depart(); let n = 0; while (J.etat !== "course" && n++ < 2000) J.pas(1);
        out.depart = J.etat;
        for (const sorte of devant) { const c = J.coureurs.find((x) => x.sorte === sorte); c.d = Parcours.total - .05; c.v = Math.max(c.v, 8); let k = 0; while (!c.fini && k++ < 30) J.pas(1); }
        out.finis = J.coureurs.filter((c) => c.fini).map((c) => c.sorte);
        const d = Parcours.total - 12, p = Parcours.point(d); J.kart.remets(p.s, p.lat, Parcours.cap(d)); J.progK.i = Parcours.RETOUR; J.progK.d = d; J.cmd.gaz = true;
        n = 0; while (J.etat !== "fini" && n++ < 1500) J.pas(1); J.cmd.gaz = false;
        out.etat = J.etat; out.rang = J.rang;
      } catch (e) { out.erreurs.push(String(e && e.stack || e).split("\\n").slice(0, 2).join(" | ")); }
      const t = (id) => (document.getElementById(id) || {}).textContent;
      out.titre = t("f-titre"); out.temps = t("f-temps"); out.mot = t("f-mot"); return out; }""")
    print(json.dumps({"devant": devant, **r}, ensure_ascii=False))
print("erreurs JavaScript de la page :", len(b.err), [str(e)[:200] for e in b.err][:5])
b.fin()
