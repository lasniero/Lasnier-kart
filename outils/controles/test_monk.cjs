// Depuis la racine, node outils/controles/test_monk.cjs
// Contrôle hors écran avec les vraies fonctions de construction, sans télécharger Three.js.
const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const ctx = vm.createContext({ console, window: {}, performance, assert });
function charger(fichier, adapter = s => s) {
  vm.runInContext(adapter(fs.readFileSync(fichier, "utf8")), ctx, { filename: fichier });
}
charger("outils/banc/three-maquette.js", s => s + "\nglobalThis.THREE = window.THREE");
for (const nom of ["carte","nouvelles","arbres","outils","textures","arbres3d","facades"]) charger("js/" + nom + ".js");
// Exposer les fonctions internes dans le banc seulement.
charger("js/ville.js", s => s.replace("return { batir, murs,", "return { murTrous, habitations5770, atlasMonk, stationnementMonk, placesMonk, bornesMonk, supportsMonk, dPl, cellules, zDe, courN, courS, bordN, bordS, FACE, atelier, ELEMENTS, nouvellesRues, batiments, ch, accesGaleries, reculCour, nouvellesBatisses, batir, murs,"));
charger("js/autos.js");
charger("js/course.js");
vm.runInContext(`
const b=Ville.nouvellesBatisses().find(b=>b.id===1046889141);
assert.equal(b.f.indexOf("M"),2);
assert.ok(b.l>0 && b.s < -145);
const clinique=FACADES[b.id];
assert.equal(clinique.el.filter(e=>e[0]==="fen").length,3);
assert.ok(clinique.el.some(e=>e[0]==="dentisteMonk"));
assert.ok(clinique.el.some(e=>e[0]==="porte" && e[5].numero==="5733"));
assert.ok(!JSON.stringify(FACADES[1046866439]).includes("5733"));
assert.equal(FACADES[1027523968].residence,5770);
const halls=Ville.habitations5770(28,8.3);
assert.ok(halls.some(e=>e[0]==="porte" && e[5].numero==="5770" && e[5].recul>0));
assert.ok(halls.some(e=>e[0]==="perron" && e[3]===1.32));
const ailes=Ville.habitations5770(26,15.4);
assert.equal(ailes.filter(e=>e[0]==="balcon").length,12);
for(const [,a,b,y] of ailes.filter(e=>e[0]==="balcon"))
  assert.ok(ailes.some(e=>e[0]==="porte" && e[1]>=a && e[2]<=b && e[5].y===y));
const secteur=CARTE.batiments.concat(Ville.nouvellesBatisses()).filter(b=>b.s>=-134 && b.s<0 && Math.abs(b.l)<31 && FACADES[b.id]);
assert.deepEqual(secteur.map(b=>b.id).sort(),[1027523968,1046866437,1046866438,1046889127,1046889128,1046889130,1046889131,1046889132,1046889133,1046889134,1046889135,1046889136,1046889137,1046889138,1046889139,1046889140,1420297761]);
const bandes=[];
Ville.murTrous({mur:{quad(a,b,c){bandes.push([a[0],b[0],a[1],c[1]])}}},8,7,teinte("#714136"),"mur",2.4,[[4,5,5.4,3.3],[4,5,2.68,-.05]]);
assert.deepEqual(bandes.filter(([x,z])=>x<5&&z>4),[[4,5,2.68,3.3],[4,5,5.4,7]]);
const nombre=(el,type)=>el.filter(e=>e[0]===type).length;
assert.equal(nombre(FACADES[1046889134].el,"fen"),8);
assert.equal(nombre(FACADES[1046889136].el,"plaqueMonk"),1);
assert.equal(nombre(FACADES[1046889127].seg[2].el,"balcon"),2);
assert.equal(nombre(FACADES[1046889127].R.el,"balcon"),2);
assert.equal(nombre(FACADES[1046866437].R.el,"balcon"),1);
for(const k of [0,8])assert.equal(nombre(FACADES[1420297761].seg[k].el,"balcon"),12);
let portes=0;
for(const b of secteur){
 const f=FACADES[b.id];
 const faces=[f.el,f.R?.el,f.hall,...Object.values(f.seg||{}).map(x=>x.el)].filter(Boolean);
 if(f.residence===5770) for(let k=17;k<=37;k++)faces.push(Ville.habitations5770(k,8.3));
 assert.ok(faces.length && !f.tour);
 for(const el of faces)for(const p of el.filter(e=>e[0]==="porte")){
   portes++;
   if(!(p[5]?.y>HT+.02)) continue;
   assert.ok(el.some(e=>["boite","perron","balcon"].includes(e[0]) && e[1]<=p[1] && e[2]>=p[2] && Math.abs((e[0]==="boite"?e[4]:e[3])-p[5].y)<.01),b.id+" porte sans support");
 }
}
const pieces=Ville.accesGaleries(FACADES[1046889132].el,8,3.8).pieces;
assert.equal(pieces.find(e=>e[0]==="balcon")[7].sens,-1);
assert.ok(pieces.some(e=>e[0]==="quart"));
assert.equal(new Set(Ville.placesMonk.flatMap(a=>a.slice(2))).size,115);
assert.equal(new Set(Ville.bornesMonk.map(a=>a[2])).size,10);
assert.equal(new Set(Ville.supportsMonk.map(a=>a[2])).size,Ville.supportsMonk.length);
// Même placement des textures que sur mobile, sans pixels dans le banc Node.
Ville.atlasMonk.g=new Proxy({}, {get:()=>()=>{}});
const rectangles=[];
const reserve=Ville.atlasMonk.dessine;
Ville.atlasMonk.dessine=function(w,h){
  const uv=reserve.call(this,w,h,()=>{});
  for(const r of rectangles) assert.ok(uv[2]<=r[0]||r[2]<=uv[0]||uv[3]<=r[1]||r[3]<=uv[1],"plaques superposées");
  rectangles.push(uv);
  return uv;
};
Ville.atlasMonk.init=()=>{};
Ville.atlasMonk.unique("dentiste5733",640,96,()=>{});
for(const b of secteur){
 const f=FACADES[b.id];
 for(const e of [f.el,f.R?.el,...Object.values(f.seg||{}).map(x=>x.el)].flat().filter(e=>e?.[0]==="plaqueMonk"))
   Ville.atlasMonk.unique("monk-"+e[5],e[5]==="5845"?96:288,44,()=>{});
}
Ville.stationnementMonk();
assert.ok(rectangles.length>=126);
assert.equal(Ville.ronds.length,79+10+Ville.supportsMonk.length);
for(const r of Ville.ronds){
 const q=Trajet.projette(r.x,r.z);
 assert.ok(Math.abs(q.lat)-r.r>=Ville.bordure(Math.sign(q.lat),q.s)-.01,JSON.stringify(q));
}
console.log(secteur.length,"immeubles du tronçon,",portes,"portes explicites,",Ville.ronds.length,"supports et bornes");
`,ctx);
