import os, sys  # les chemins partent du dépôt
# Mesures pour la proposition d'optimisation (rien de changé dans le jeu) : l'inventaire de la scène, pis ce que coûte chaque image le
# long de la course pis du survol (appels de dessin, triangles, avec pis sans le passage des ombres).
import sys, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "banc"))
from banc_mesure import Banc
t0 = time.time()
b = Banc(w=390, h=844, mobile=False)
print("prêt en", round(time.time() - t0), "s")
INV = """()=>{ const J=Jeu.essai, S=J.scene, mats=J.ville.mats, nom=new Map(); for (const k in mats) nom.set(mats[k], k);
  const par={}; let tot=0, ombre=0, n=0, nVis=0, triVis=0;
  S.traverse((o)=>{ if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return; const g=o.geometry, pos=g.attributes.position;
    const tri=(g.index ? g.index.count : pos.count)/3*(o.isInstancedMesh ? o.count : 1), m=Array.isArray(o.material) ? o.material[0] : o.material;
    let k=nom.get(m); if (!k) k=(String((m&&m.type)||'sans-type').replace('Mesh','').replace('Material',''))+(m&&m.map?'+tex':'')+(o.isInstancedMesh?'+inst':'')+(m&&m.alphaTest?'+trou':'')+(m&&m.transparent?'+transp':'');
    const e=par[k]||(par[k]={tri:0,n:0,ombre:0,vis:0}); e.tri+=tri; e.n++; if (o.castShadow) e.ombre+=tri; let v=true; for (let p=o; p; p=p.parent) if (!p.visible) v=false; if (v) { e.vis+=tri; nVis++; triVis+=tri; }
    tot+=tri; n++; if (o.castShadow) ombre+=tri; });
  const tex=new Set(); S.traverse((o)=>{ if (!o.material) return; for (const m of [].concat(o.material)) for (const k of ['map','alphaMap']) if (m[k]) tex.add(m[k]); });
  let mo=0; for (const t of tex) { const im=t.image; const w=(im&&im.width)||0, h=(im&&im.height)||0; mo+=w*h*4*1.33; }
  const R=J.rendu; return { tot, ombre, n, nVis, triVis, par, tex: tex.size, texMo: +(mo/1048576).toFixed(1), ratio: R.getPixelRatio(), ombreMap: J.scene.children.filter(c=>c.isDirectionalLight).map(l=>[l.shadow.mapSize.x, l.shadow.camera.right-l.shadow.camera.left]) }; }"""
inv = b.js(INV); print("INVENTAIRE", json.dumps(inv, ensure_ascii=False))
FRAME = """()=>{ const J=Jeu.essai, R=J.rendu; J.dessine(); const t={c:R.info.render.calls, t:R.info.render.triangles};
  const au=R.shadowMap.autoUpdate; R.shadowMap.autoUpdate=false; R.render(J.scene, J.camera); const m={c:R.info.render.calls, t:R.info.render.triangles}; R.shadowMap.autoUpdate=au;
  const c=J.camera; return { t, m, cam:[+c.position.x.toFixed(1), +c.position.y.toFixed(1), +c.position.z.toFixed(1)] }; }"""
b.js("()=>Jeu.essai.equipe('kart')"); b.js("()=>{ const J=Jeu.essai; J.depart(); let n=0; while (J.etat!=='course' && n++<3000) J.pas(1); }")
tot = b.js("()=>Parcours.total"); print("course", round(tot), "m")
res = []
for d in list(range(0, int(tot) - 5, 40)) + [int(tot) - 8]:
    b.js(f"()=>{{ const J=Jeu.essai, p=Parcours.point({d}, 0); J.kart.remets(p.s, p.lat, Parcours.cap({d})); J.progK.d={d}; J.progK.i=Parcours.point({d}).i; for (let i=0;i<45;i++) J.pas(1); }}")
    r = b.js(FRAME); r["d"] = d; res.append(r)
print("COURSE", json.dumps(res))
# le survol
b.js("()=>Jeu.essai.survol()"); sv = []; vues = []
for k in range(48):
    b.js("()=>{ for (let i=0;i<22;i++) Jeu.essai.pas(1); }")
    vues.append(b.js("()=>{ const c=Jeu.essai.camera; return [c.position.x, c.position.y, c.position.z, c.quaternion.x, c.quaternion.y, c.quaternion.z, c.quaternion.w, c.fov, Jeu.essai.etat]; }"))
    if k % 2 == 1: r = b.js(FRAME); r["t"] = round((k + 1) * 22 / 90, 2); sv.append(r)
print("SURVOL", json.dumps(sv))
json.dump({"inv": inv, "course": res, "survol": sv, "vues_survol": vues}, open(os.path.join(os.environ.get("SORTIE", "/tmp/lasnier-essai"), "mesure1.json"), "w"))
b.dit(); print("erreurs :", len(b.err), "| durée", round(time.time() - t0), "s"); b.fin()
