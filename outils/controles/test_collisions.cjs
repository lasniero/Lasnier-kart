// Depuis la racine : node outils/controles/test_collisions.cjs
// Contrôle hors écran avec les vraies fonctions de construction, sans télécharger Three.js.
const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const ctx = vm.createContext({ console, window: {}, performance, assert });
function charger(fichier, adapter = s => s) {
  vm.runInContext(adapter(fs.readFileSync(fichier, "utf8")), ctx, { filename: fichier });
}
charger("outils/banc/three-maquette.js", s => s + "\nglobalThis.THREE = window.THREE");
for (const nom of ["carte","nouvelles","arbres","outils","textures","arbres3d","facades"]) charger("js/" + nom + ".js");
// Exposer les fonctions internes dans le banc seulement.
charger("js/ville.js", s => s.replace("return { batir, murs,", "return { secondaire, liaisonTable, dalleTable, ilot, cellules, ELEMENTS, nouvellesRues, batiments, batir, murs,"));
charger("js/autos.js");
charger("js/course.js");
charger("js/kart.js");
vm.runInContext(`
CARTE.batiments = [];
NOUV.BAT = NOUV.BAT.filter(b=>b.rue==="Denonville" || b.rue==="Cardinal");
NOUV.BS = {};
NOUV.MN = {};
Enseignes.dessine = Enseignes.unique = Enseignes.ajoute = () => [0,0,1,1];
const types = new Set();
for (const nom of ["quart","perron","droit","colimacon","escalier","volee"]) {
  const construire = Ville.ELEMENTS[nom];
  Ville.ELEMENTS[nom] = (...args) => {
    const n = Ville.murs.length;
    construire(...args);
    assert.ok(Ville.murs.length >= n+3,nom+" sans contour");
    types.add(nom);
  };
}
Ville.batiments();
for (const nom of ["quart","perron","droit","colimacon"]) assert.ok(types.has(nom),nom);

Ville.nouvellesRues();
Obstacles.charge(Ville.murs,Ville.ronds);
const arbresPassage=[...Ville.cellules.values()].flatMap(c=>c.arbres);
for(const [x,z] of NOUV.arbresPassage){
 const arbre=arbresPassage.find(t=>t.x===x&&t.z===z);
 assert.ok(arbre?.naturel && arbre.h>0 && arbre.d>0,"Arbre du passage absent");
 assert.equal(Ville.solXZ(x,z).type,"gazon","Tronc sur une allée");
}
const bois=new Forge(),feuilles=new Forge(),loin={fb:new Forge(),ff:new Forge()};
Arbres3D.arbre(bois,feuilles,0,0,0,1,"norvege",12,8,38,.65,hasard(91),loin,null,true);
for(const g of [bois,feuilles,loin.fb,loin.ff]){
 assert.ok(g.P.length>0 && [g.P,g.C,g.N,g.U].every(tab=>tab.every(Number.isFinite)),"Arbre invalide de près ou de loin");
}
for(const a of [Ville.secondaire,Ville.liaisonTable,Ville.dalleTable]){
 for(const [x,z] of a)assert.equal(Ville.solXZ(x,z).type,"trottoir","Raccord "+x+","+z);
}
assert.equal(Ville.solXZ(-96.8,-392.8).type,"trottoir");
assert.ok(Obstacles.rayon(-96.8,-394.5,-96.8,-392.8)<1,"Table sans collision");
assert.ok(Obstacles.rayon(-96,-386,-96,-388)<1,"Bordure absente");
for(const sorte of ORDRE_MONTURES){
 const k=new Kart({sorte});
 for(let d=Parcours.cum[4];d<Parcours.cum[6]-.55;d+=.15){
  const point=u=>{const p=Parcours.point(u);return Trajet.point(p.s,p.lat)};
  const a=point(d),b=point(d+.1);
  k.cap=Math.atan2(b.x-a.x,b.z-a.z);
  for(const r of [-.42,.42]) Obstacles.degage(a.x+r*Math.sin(k.cap),a.z+r*Math.cos(k.cap),.58,
   ()=>assert.fail(sorte+" bloqué "+a.x+" "+a.z),a.x,a.z);
 }
}
console.log("Passage Albert-Millaire, tracé central libre pour les cinq montures");
// Repères de la scène en mètres, indépendants du calcul des contours.
assert.ok(Ville.murs.every(m=>m.every(Number.isFinite)));
function essai(nom,x,z,dx,dz) {
  const l=Math.hypot(dx,dz), nx=-dz/l, nz=dx/l;
  const rayon = Obstacles.rayon(x+nx*.3,z+nz*.3,x-nx*.3,z-nz*.3);
  assert.ok(Math.abs(rayon-.5)<.03,nom+" bord mal placé "+rayon);
  for(const angle of [0,.18,-.18]) for(const recul of [false,true]) {
    const k=new Kart({sorte:"kart"});
    const v=recul ? REGL.recul : REGL.vmax;
    k.cap=Math.atan2(-nx,-nz)+angle+(recul?Math.PI:0);
    Object.assign(k,{x:x+nx*1.65,z:z+nz*1.65,vx:-nx*v,vz:-nz*v,temps:1});
    assert.ok(Ville.dansNouv(k.x,k.z),nom+" hors zone");
    let touche=false;
    for(let i=0;i<26;i++) {
      k.avanceTemps(1/90,{gaz:!recul,frein:recul},e=>{if(e==="mur") touche=true});
      const distance=(k.x-x)*nx+(k.z-z)*nz;
      assert.ok(distance>.90,nom+" traversé "+distance);
    }
    assert.ok(touche,nom+" sans choc");
  }
}
essai("clôture en fer",179.767,-378.192,.998,.0675);
// La clôture du fond est hors zone de conduite, vérifier son segment directement.
assert.ok(Obstacles.rayon(89.76,-398.4,89.76,-398.9)<1,"Clôture en bois");
essai("clôture blanche",11.34,-389.572,.998,.0675);
essai("pied de la volée blanche au parc",118.761,-382.949,.898,.057);
essai("côté de la volée",119.266,-383.787,.11,-1.733);
assert.equal(Obstacles.rayon(13.63,-389.1,13.63,-389.7),1,"Ouverture condamnée");
console.log("24 impacts en marche avant et arrière, ouverture libre");
`,ctx);
