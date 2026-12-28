import os, sys  # les chemins partent du dépôt
# La géométrie de la ville (bâtisses, rues, mobilier fusionnés) : combien de triangles sont tournés vers aucun point d'où la caméra
# peut regarder (la piste ±4 m, 1,6 pis 3 m de haut, pis tout le survol), collés face à face (murs mitoyens), ou sous le sol.
import sys, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "banc"))
from banc_mesure import Banc
t0 = time.time(); b = Banc(w=390, h=844, mobile=False)
b.js("()=>Jeu.essai.equipe('kart')")
# les points de vue du survol (la vraie caméra, aux 0,1 s)
b.js("()=>{ window.__vues=[]; const J=Jeu.essai; J.survol(); let n=0; while (J.etat==='survol' && n++<4000) { J.pas(1); if (n%9===0) { const c=J.camera.position; __vues.push([c.x,c.y,c.z]); } } }")
print("vues du survol :", b.js("()=>__vues.length"))
r = b.js("""()=>{ const J=Jeu.essai, V=J.ville, S=J.scene, cat=new Map(), nom=new Map(); for (const k in V.mats) if (!nom.has(V.mats[k])) nom.set(V.mats[k], k);
  for (const c of V.arbresLod) for (const m of c.proche.concat(c.loin)) cat.set(m, 1); for (const g of V.garees) for (const m of g.proche.concat(g.loin)) cat.set(m, 1);
  const vues = __vues.slice(); for (let d=0; d<=Parcours.total; d+=5) for (const e of [-4, 0, 4]) { const p=Parcours.point(d, e), q=Trajet.point(p.s, p.lat); vues.push([q.x, 1.6, q.z]); vues.push([q.x, 3.0, q.z]); }
  const NV = vues.length, VX = new Float64Array(NV), VY = new Float64Array(NV), VZ = new Float64Array(NV); vues.forEach((v,i)=>{ VX[i]=v[0]; VY[i]=v[1]; VZ[i]=v[2]; });
  const par = {}, plans = new Map(), tris = []; let ntot = 0;
  S.traverse((o)=>{ if (!o.isMesh || cat.has(o) || o.renderOrder < 0 || o.matrixAutoUpdate !== false || o.isInstancedMesh) return; const g=o.geometry, P=g.attributes.position && g.attributes.position.array; if (!P) return;
    const I = g.index ? g.index.array : null, n = (I ? I.length : P.length/3)/3, k = nom.get(o.material) || 'autre', dbl = o.material.side === 2, e = o.matrixWorld.elements;
    const W = (i)=>[e[0]*P[i*3]+e[4]*P[i*3+1]+e[8]*P[i*3+2]+e[12], e[1]*P[i*3]+e[5]*P[i*3+1]+e[9]*P[i*3+2]+e[13], e[2]*P[i*3]+e[6]*P[i*3+1]+e[10]*P[i*3+2]+e[14]];
    const st = par[k] || (par[k] = { tri: 0, dos: 0, colle: 0, sous: 0 }); st.tri += n; ntot += n;
    for (let t=0; t<n; t++) { const a=W(I?I[t*3]:t*3), b2=W(I?I[t*3+1]:t*3+1), c=W(I?I[t*3+2]:t*3+2);
      const ux=b2[0]-a[0], uy=b2[1]-a[1], uz=b2[2]-a[2], vx=c[0]-a[0], vy=c[1]-a[1], vz=c[2]-a[2]; let nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx; const L=Math.hypot(nx,ny,nz); if (!L) { continue; } nx/=L; ny/=L; nz/=L;
      const cx=(a[0]+b2[0]+c[0])/3, cy=(a[1]+b2[1]+c[1])/3, cz=(a[2]+b2[2]+c[2])/3, off=nx*cx+ny*cy+nz*cz;
      if (Math.max(a[1], b2[1], c[1]) < -.03) { st.sous++; continue; }
      if (!dbl) { const key=Math.round(nx*500)+','+Math.round(ny*500)+','+Math.round(nz*500)+','+Math.round(off*20); let pl=plans.get(key);
        if (!pl) { pl={ nx, ny, nz, off, vu: false }; for (let i=0;i<NV;i++) if (nx*VX[i]+ny*VY[i]+nz*VZ[i]-off > .02) { pl.vu=true; break; } plans.set(key, pl); }
        if (!pl.vu) { st.dos++; continue; } }
      if (Math.abs(ny) < .05) tris.push([nx, nz, off, cx, cy, cz, Math.min(a[0],b2[0],c[0]), Math.max(a[0],b2[0],c[0]), Math.min(a[1],b2[1],c[1]), Math.max(a[1],b2[1],c[1]), Math.min(a[2],b2[2],c[2]), Math.max(a[2],b2[2],c[2]), k]); } });
  // murs collés : deux faces verticales qui se regardent, à moins de 6 cm, qui se chevauchent
  const grille = new Map(), cle=(x,z)=>Math.floor(x/4)+','+Math.floor(z/4); tris.forEach((t,i)=>{ const k=cle(t[3],t[5]); (grille.get(k)||grille.set(k,[]).get(k)).push(i); });
  const colle = new Uint8Array(tris.length);
  tris.forEach((t,i)=>{ if (colle[i]) return; const gx=Math.floor(t[3]/4), gz=Math.floor(t[5]/4);
    for (let dx=-1; dx<=1 && !colle[i]; dx++) for (let dz=-1; dz<=1 && !colle[i]; dz++) for (const j of grille.get((gx+dx)+','+(gz+dz))||[]) { if (j===i) continue; const u=tris[j];
      if (t[0]*u[0]+t[1]*u[1] > -.995) continue; const sOff=t[2]+u[2]; if (sOff < -.06 || sOff > .005) continue; // (face à face : chacune devant l'autre, pas le dos à dos d'une planche mince)
      if (Math.min(t[7],u[7])-Math.max(t[6],u[6]) < -.02 || Math.min(t[9],u[9])-Math.max(t[8],u[8]) < .05 || Math.min(t[11],u[11])-Math.max(t[10],u[10]) < -.02) continue; colle[i]=1; colle[j]=1; break; } });
  tris.forEach((t,i)=>{ if (colle[i]) par[t[12]].colle++; });
  return { ntot, NV, plans: plans.size, par }; }""")
print("RESULTAT", json.dumps(r))
json.dump(r, open(os.path.join(os.environ.get("SORTIE", "/tmp/lasnier-essai"), "mesure3.json"), "w"))
b.dit(); print("erreurs :", len(b.err), "| durée", round(time.time() - t0), "s"); b.fin()
