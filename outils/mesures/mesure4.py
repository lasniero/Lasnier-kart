import os, sys  # les chemins partent du dépôt
# Ce qui bouge : combien de morceaux (appels de dessin) par objet; pis la grandeur des textures.
import sys, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "banc"))
from banc_mesure import Banc
b = Banc(w=390, h=844, mobile=False); b.js("()=>Jeu.essai.equipe('kart')")
r = b.js("""()=>{ const J=Jeu.essai, V=J.ville, S=J.scene, cat=new Map(); for (const c of V.arbresLod) for (const m of c.proche.concat(c.loin)) cat.set(m,1); for (const g of V.garees) for (const m of g.proche.concat(g.loin)) cat.set(m,1);
  const nomme = new Map([[J.kart, 'kart du joueur'], [J.bus, 'autobus'], [J.police, 'police'], [J.pompier, 'camion de pompier'], [J.ruelle, 'char de ruelle'], [J.autoArret, 'char qui se tasse']]);
  J.coureurs.forEach((c)=>nomme.set(c, 'bolide '+c.sorte));
  const racines = new Map(); for (const [o, n] of nomme) { const r = o && (o.racine || o.m || o.mesh || o.groupe); if (r) racines.set(r, n); }
  const g = {}; S.traverse((o)=>{ if (!o.isMesh || cat.has(o) || o.renderOrder < 0 || o.matrixAutoUpdate === false) return; let top=o, nomR=null; for (let p=o; p && p!==S; p=p.parent) { if (racines.has(p)) nomR=racines.get(p); top=p; }
    const k = nomR || ('autre:' + (top.children ? top.children.length : 0) + (o.isInstancedMesh ? ':inst' : '')); const geo=o.geometry, n=(geo.index?geo.index.count:geo.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);
    const e=g[k]||(g[k]={meshes:0,tri:0,groupes:new Set()}); e.meshes++; e.tri+=n; e.groupes.add(top); });
  const out={}; for (const k in g) out[k]={ meshes:g[k].meshes, objets:g[k].groupes.size, tri:Math.round(g[k].tri) }; 
  const tex=new Map(); S.traverse((o)=>{ if (!o.material) return; for (const m of [].concat(o.material)) for (const k of ['map','alphaMap']) if (m[k]) { const im=m[k].image; tex.set(m[k], [(im&&im.width)||0, (im&&im.height)||0]); } });
  return { bouge: out, textures: [...tex.values()].sort((a,b)=>b[0]*b[1]-a[0]*a[1]) }; }""")
print(json.dumps(r)); b.fin()
