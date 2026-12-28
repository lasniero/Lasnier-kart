import os, sys  # les chemins partent du dépôt
# Y a-tu quelque chose d'arrêté sur les lignes jaunes en face de la caserne (côté ouest, s 196-248, lat > 3,2)? Pis au début de la course?
import sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "outils", "banc"))
from banc import Banc
b = Banc(w=390, h=844, mobile=True)
b.js("()=>Jeu.essai.fige()"); b.js("()=>Jeu.essai.equipe('kart')")
q = """()=>{ const J=Jeu.essai, l=[]; const tous=[...J.trafic.tous(), J.police, J.autoArret, J.ruelle, J.bus, ...J.coureurs];
  for (const o of tous) { if (!o || o.s == null || o.lat == null) continue; const vis = o.m ? o.m.visible !== false : (o.racine ? o.racine.visible !== false : true);
    if (vis && (o.actif ?? true) && o.s > 194 && o.s < 250 && o.lat > 3.2 && o.lat < 7.5) l.push([o.constructor.name, +o.s.toFixed(1), +o.lat.toFixed(2), +(o.v||0).toFixed(1)]); }
  const g = Ville.GAREES.filter(a=>!a.nv && a.s > 194 && a.s < 250 && a.lat > 0).map(a=>[+a.s.toFixed(1), +a.lat.toFixed(2)]); return {l, g}; }"""
print("avant le départ :", b.js(q))
b.js("()=>Jeu.essai.depart()")
vus = {}
for k in range(120):
    b.js("()=>{ for (let i=0;i<30;i++) Jeu.essai.pas(1); }")
    r = b.js(q)
    for o in r["l"]:
        if o[3] < .4: vus.setdefault(o[0], []).append((k, o[1], o[2]))
print("arrêtés dans la zone pendant la course (pas, s, lat) :", {k: v[:6] for k, v in vus.items()}, {k: len(v) for k, v in vus.items()})
b.dit(); print("erreurs :", len(b.err)); b.fin()
