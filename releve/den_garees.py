import os, sys  # les chemins partent du dépôt
# Les coureurs sur Denonville avec les chars stationnés : la distance la plus petite à un char (le coin du kart compris), pis s'ils arrêtent
import sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "outils", "banc"))
from banc import Banc
b = Banc(w=390, h=844, mobile=True)
b.js("()=>Jeu.essai.fige()"); b.js("()=>Jeu.essai.equipe('kart')"); b.js("()=>Jeu.essai.depart()")
b.js("""()=>{ window.__G = Ville.GAREES.filter(a=>a.nv); window.__min = Jeu.essai.coureurs.map(()=>[99, 0]); window.__lent = Jeu.essai.coureurs.map(()=>0);
  window.__mesure = () => { const J=Jeu.essai; J.coureurs.forEach((c, i) => { if (c.d < 15 || c.d > 205) return; const x=c.x, z=c.z;
    for (const a of __G) { const ex=-Math.sin(a.cap), ez=-Math.cos(a.cap), dx=x-a.x, dz=z-a.z, u=Math.abs(dx*ex+dz*ez)-a.L/2, v=Math.abs(-dx*ez+dz*ex)-a.demi;
      const dist=Math.hypot(Math.max(u,0),Math.max(v,0))+Math.min(Math.max(u,v),0)-.75; if (dist < __min[i][0]) __min[i]=[+dist.toFixed(2), +c.d.toFixed(0)]; }
    if (c.v < 2 && c.d > 20) __lent[i]++; }); }; }""")
for k in range(22):
    b.js("()=>{ for (let i=0;i<120;i++) { Jeu.essai.pas(1); __mesure(); } }")
print("nb chars Denonville :", b.js("()=>__G.length"))
print("coureurs [d, v] :", b.js("()=>Jeu.essai.coureurs.map(c => [+c.d.toFixed(0), +c.v.toFixed(1)])"))
print("plus proche d'un char [distance m, à d] :", b.js("()=>__min"))
print("pas lents (v<2) :", b.js("()=>__lent"))
b.dit(); print("erreurs :", len(b.err)); b.fin()
