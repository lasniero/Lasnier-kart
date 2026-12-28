import os, sys  # les chemins partent du dépôt
# Par sorte d'affaire (arbres, chars stationnés, ville, ce qui bouge, ciel) : ce que chaque image dessine, avec pis sans les ombres.
import sys, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "banc"))
from banc_mesure import Banc
t0 = time.time(); b = Banc(w=390, h=844, mobile=False)
CLASSE = """()=>{ const J=Jeu.essai, V=J.ville, S=J.scene, cat=new Map();
  for (const c of V.arbresLod) for (const m of c.proche.concat(c.loin)) cat.set(m, 'arbres');
  for (const g of V.garees) for (const m of g.proche.concat(g.loin)) cat.set(m, 'garees');
  const tot={}; S.traverse((o)=>{ if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return; let k=cat.get(o);
    if (!k) k = o.renderOrder < 0 ? 'ciel' : o.matrixAutoUpdate === false ? 'ville' : 'bouge'; o.userData.__cat=k;
    const g=o.geometry, n=(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1); const e=tot[k]||(tot[k]={tri:0,n:0,ombre:0}); e.tri+=n; e.n++; if (o.castShadow) e.ombre+=n; });
  window.__liste={}; S.traverse((o)=>{ if (o.userData && o.userData.__cat) (window.__liste[o.userData.__cat]=window.__liste[o.userData.__cat]||[]).push(o); });
  return tot; }"""
print("CLASSES", json.dumps(b.js(CLASSE)))
MESURE = """()=>{ const J=Jeu.essai, R=J.rendu, S=J.scene, cam=J.camera; J.dessine();
  const rend=(ombre)=>{ const au=R.shadowMap.autoUpdate; R.shadowMap.autoUpdate=ombre; R.render(S, cam); R.shadowMap.autoUpdate=au; return [R.info.render.calls, R.info.render.triangles]; };
  const out={ tout: rend(true), sansOmbre: rend(false) };
  for (const k of ['arbres','garees','ville','bouge']) { const L=window.__liste[k]||[], av=L.map(m=>m.visible); L.forEach(m=>m.visible=false);
    const a=rend(true), s=rend(false); L.forEach((m,i)=>m.visible=av[i]);
    out[k]={ main:[out.sansOmbre[0]-s[0], out.sansOmbre[1]-s[1]], ombre:[(out.tout[0]-out.sansOmbre[0])-(a[0]-s[0]), (out.tout[1]-out.sansOmbre[1])-(a[1]-s[1])] }; }
  rend(true); return out; }"""
b.js("()=>Jeu.essai.equipe('kart')"); b.js("()=>{ const J=Jeu.essai; J.depart(); let n=0; while (J.etat!=='course' && n++<3000) J.pas(1); }")
res = []
for d in [0, 100, 200, 280, 360, 440, 560, 700, 840, 1000, 1200, 1320, 1440, 1600, 1760, 1950]:
    b.js(f"()=>{{ const J=Jeu.essai, p=Parcours.point({d}, 0); J.kart.remets(p.s, p.lat, Parcours.cap({d})); J.progK.d={d}; J.progK.i=Parcours.point({d}).i; for (let i=0;i<45;i++) J.pas(1); }}")
    r = b.js(MESURE); r["d"] = d; res.append(r); print(json.dumps(r))
b.js("()=>Jeu.essai.survol()"); sv = []
for k in range(1, 11):
    b.js("()=>{ for (let i=0;i<180;i++) Jeu.essai.pas(1); }")
    if b.js("()=>Jeu.essai.etat") != "survol": break
    r = b.js(MESURE); r["t"] = k * 2; sv.append(r); print("survol", json.dumps(r))
json.dump({"course": res, "survol": sv}, open(os.path.join(os.environ.get("SORTIE", "/tmp/lasnier-essai"), "mesure2.json"), "w"))
b.dit(); print("erreurs :", len(b.err), "| durée", round(time.time() - t0), "s"); b.fin()
