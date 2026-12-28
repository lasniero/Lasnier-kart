import os, sys  # les chemins partent du dépôt
import sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "banc"))
from banc_mesure import Banc
b = Banc(w=390, h=844, mobile=False)
r = b.js("""()=>{ const J=Jeu.essai, V=J.ville, S=J.scene, cat=new Map(), nom=new Map(); for (const k in V.mats) if (!nom.has(V.mats[k])) nom.set(V.mats[k], k);
  for (const c of V.arbresLod) for (const m of c.proche.concat(c.loin)) cat.set(m, 'arbres'); for (const g of V.garees) for (const m of g.proche.concat(g.loin)) cat.set(m, 'garees');
  const L=[]; S.traverse((o)=>{ if (!o.isMesh || o.renderOrder<0 || o.matrixAutoUpdate!==false || o.isInstancedMesh) return; const g=o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
    const n=(g.index?g.index.count:g.attributes.position.count)/3; L.push([cat.get(o)||('ville:'+(nom.get(o.material)||'?')), Math.round(n), Math.round(g.boundingSphere.radius), Math.round(g.boundingSphere.center.x), Math.round(g.boundingSphere.center.z), o.castShadow?1:0]); });
  L.sort((a,b)=>b[1]-a[1]); const villes=L.filter(x=>x[0].startsWith('ville')), arb=L.filter(x=>x[0]==='arbres');
  const rayons=(arr)=>{ const r=arr.map(x=>x[2]).sort((a,b)=>a-b); return [r[0], r[Math.floor(r.length/2)], r[r.length-1]]; };
  return { top: villes.slice(0, 12), nVille: villes.length, rayonsVille: rayons(villes), nArbres: arb.length, rayonsArbres: rayons(arb), topArbres: arb.slice(0,4) }; }""")
print(json.dumps(r)); b.fin()
