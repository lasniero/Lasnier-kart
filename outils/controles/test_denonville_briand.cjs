// Depuis la racine : node outils/controles/test_denonville_briand.cjs
// Contrôle hors écran avec les vraies fonctions de construction, sans télécharger Three.js.
const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const ctx = vm.createContext({ console, window: {}, performance, assert });
function charger(fichier, adapter = s => s) {
  vm.runInContext(adapter(fs.readFileSync(fichier, "utf8")), ctx, { filename: fichier });
}
charger("outils/banc/three-maquette.js", s => s + "\nglobalThis.THREE = window.THREE");
for (const nom of ["carte","nouvelles","arbres","outils","textures","arbres3d","facades"]) charger("js/" + nom + ".js");
// Exposer les fonctions internes dans le banc seulement.
charger("js/ville.js", s => s.replace("return { batir, murs,", "return { ciel, poidsDen, dPl, cellules, zDe, courN, courS, bordN, bordS, FACE, atelier, ELEMENTS, nouvellesRues, batiments, ch, accesGaleries, reculCour, nouvellesBatisses, batir, murs,"));
charger("js/autos.js");
charger("js/course.js");
vm.runInContext(`
const den = NOUV.BAT.filter(b => b.rue === "Denonville");
const parc = CARTE.batiments.filter(b => b.id >= 1228337756 && b.id <= 1228337792);
const sud = Object.keys(NOUV.BS).map(Number).filter(id => id >= 1226656368 && id <= 1226656372 || id >= 1228337764 && id <= 1228337772);
assert.equal(den.length, 53);
assert.equal(parc.length, 10);
assert.equal(sud.length, 13);
const ids = new Set([...den, ...parc].map(b => b.id).concat(sud));
const liste = CARTE.batiments.concat(Ville.nouvellesBatisses()).filter(b => ids.has(b.id));
assert.equal(liste.length, 76);
const compter = (el, type) => el.filter(e => e[0] === type).length;
let fenetres = 0, quarts = 0;
// Inventaire de travail distinct des données du jeu. Un ajout exige une
// vérification de la vue de cette adresse avant de faire évoluer la liste.
const inventaire = {
  droit: [1248459717,1248459856,1248459857,1248459859,1248459862,1248473283,
    1332108219,1332108220,1332108222],
  quart: [1248459622,1248459697,1248459698,1248459718,1248459723,1248459726,1248459730,1248459733,1248459736,1248459748,1248459854,
    1248459855,1248459860,1248459861,1248459863,1332108217,1332108218,1332108224,1332108225],
  colimacon: [1248459701,1248600602],
  perron: [1248384006,1248384007,1248459622,1248459697,1248459702,1248459727,1248459730,1248459736,
    1248459840,1248459841,1248459850,1248459853,1248459854,1248459858,1248459866,1248459868,
    1332108217,1332108218,1332108220,1332108222,1332108223,1332108224,1332108225,1332108226,1332108227,1332108228,1332108229,1332108231]
};
const observes = { droit: [], quart: [], colimacon: [], perron: [] };
let margeMin = Infinity;
// Contrôle en coordonnées du monde, indépendant de la formule de recul des galeries.
// Vérifier aussi les extrémités des rampes et des limons, au-delà du pied des marches.
function verifierCour(b, pieces, recul) {
  const axeRue = b.cote > 0 ? NOUV.trotN : NOUV.trotS;
  const ligne = [[-60,axeRue[0][1]],...axeRue];
  const A = Ville.atelier(0);
  A.recul = recul;
  Ville.FACE(A,b.pts[0],b.pts[1], L => {
    for (const e of pieces) {
      if (observes[e[0]]) observes[e[0]].push(b.id);
      else if (!["balcon","boiteZ","escalier","volee","rampe"].includes(e[0])) continue;
      assert.ok(!["escalier","volee"].includes(e[0]), b.id+" volée non répertoriée");
      const debut = [A.uni.P.length,A.grille.P.length];
      Ville.ELEMENTS[e[0]](A,L,e);
      if (e[0] === "quart" && [1248459723,1248459726,1248459622].includes(b.id)) {
        const t = e[1], pied = t.point(t.longueur,0,0);
        const [x,z] = b.id === 1248459622 ? [.2*L-.98,2.59] : b.id === 1248459723 ? [.30*L,3.206] : [.96*L-.20,3.106];
        assert.ok(Math.hypot(pied[0]-x,pied[2]-z)<.01, "Pied déplacé "+b.id);
        // Les deux dernières marches rendues doivent faire face au trottoir de k9N.
        const [a,c] = NOUV.trotN, dx=c[0]-a[0], dz=c[1]-a[1];
        const P=A.uni.P, plats=[];
        for(let j=debut[0];j<P.length;j+=36) {
          if(P[j+1]===P[j+4] && P[j+1]===P[j+7] && P[j+1]===P[j+10] && P[j+1]<.65) plats.push(j);
        }
        assert.equal(plats.length,2);
        for(const j of plats) {
          const u=P[j+3]-P[j], v=P[j+5]-P[j+2];
          assert.ok(Math.abs(Math.hypot(u,v)-t.largeur)<.001);
          const angle=Math.asin(Math.abs(u*dz-v*dx)/Math.hypot(u,v)/Math.hypot(dx,dz))*180/Math.PI;
          assert.ok(angle<1, b.id+" marche de travers "+angle);
        }
      }
      for (const [k,f] of [A.uni,A.grille].entries()) for (let j=debut[k]; j<f.P.length; j+=3) {
        const x=f.P[j], z=f.P[j+2];
        const i = ligne.findIndex((p,n) => n > 0 && x <= p[0]);
        const a=ligne[i-1], c=ligne[i];
        assert.ok(a && x >= a[0], b.id+" hors du tronçon "+x);
        const axe = a[1]+(x-a[0])*(c[1]-a[1])/(c[0]-a[0]);
        const marge = Math.min(b.cote*(axe-z),Ville.dPl(NOUV.trotBriandE,x,z),Ville.dPl(NOUV.trotBriandE2,x,z)) - .9;
        assert.ok(marge >= -1e-6, b.id+" "+e[0]+" marge "+marge+" m");
        margeMin = Math.min(margeMin,marge);
      }
    }
  });
  Ville.ch.forges.clear();
}
for (const b of liste) {
  const F = FACADES[b.id], faces = [F.R, ...Object.values(F.seg || {}), ...(F.Rsegs || [])].filter(Boolean);
  assert.ok(faces.length, String(b.id));
  for (const {el} of faces) {
    for (const e of el) if (e[0] === "fen") {
      assert.ok(e[1] < e[2] && e[3] < e[4] && e[4] <= F.H, b.id + " fenêtre " + e.slice(1,5));
      fenetres++;
    }
  }
  if (!F.R) continue;
  const i = b.f.indexOf("R") * 2, p = b.pt.concat(b.pt);
  assert.ok(i >= 0);
  const L = Math.hypot(p[i]-p[i+2],p[i+1]-p[i+3]), recul = Ville.reculCour(b.id);
  const {pieces, trajets} = Ville.accesGaleries(F.R.el, L, recul);
  if (b.id === 1332108217) {
    assert.equal(pieces.filter(e=>e[0]==="fen" && e[3]<3).length,2);
    const bas=pieces.find(e=>e[0]==="balcon" && e[3]<2);
    const acces=pieces.find(e=>e[0]==="perron");
    assert.ok(bas && acces && acces[2]<=bas[1],"Galerie et accès ouest du 2309");
  }
  if (b.id === 1248459853) {
    const dalle = pieces.find(e => e[0] === "boiteZ");
    const marches = pieces.filter(e => e[0] === "perron");
    assert.equal(marches.length, 1);
    const m = marches[0], porte = pieces.find(e => e[0] === "porte");
    assert.ok(dalle && dalle[1] === .05 && dalle[2] === .9, "Conserver le long perron de béton");
    assert.ok(dalle[4] === m[3] && dalle[6] === m[4], "Raccorder les marches au bord de la dalle");
    assert.ok(m[1] <= porte[1] && m[2] >= porte[2] && m[2]-m[1] < (dalle[2]-dalle[1])/2,
      "Accès localisé devant la porte, indépendant de la largeur du balcon");
  }
  assert.equal(trajets.length, compter(F.R.el, "escalier"));
  for (const e of pieces.filter(e => e[0] === "quart")) {
    const t = e[1], g = pieces.find(x => x[0] === "balcon" && x[3] === e[3]);
    assert.equal(g[7].sens, e[2]);
    const debut = t.point(0,0,0), fin = t.point(t.longueur,0,0);
    assert.ok(Math.abs(debut[0] - L*g[e[2] > 0 ? 2 : 1]) < .001);
    assert.ok((fin[0]-debut[0])*e[2] > 0 && fin[2] > debut[2] && fin[2] <= recul);
    assert.ok(fin[0] >= t.largeur/2 && fin[0] <= L-t.largeur/2);
    quarts++;
  }
  const maison = den.find(d => d.id === b.id);
  if (maison) {
    // Les sommets de chaque accès doivent rester fixes même si le plan de rue évolue.
    function sommets(r) {
      const A = Ville.atelier(0);
      A.recul = r;
      for (const e of Ville.accesGaleries(F.R.el,L,r).pieces) {
        if (observes[e[0]] || e[0] === "balcon") Ville.ELEMENTS[e[0]](A,L,e);
      }
      const points = [...A.uni.P,...A.grille.P];
      Ville.ch.forges.clear();
      return points;
    }
    assert.deepEqual(sommets(recul),sommets(recul+2),String(b.id));
    if (b.id === 1248459866) {
      const g = pieces.find(e => e[0] === "balcon" && e[3]<2);
      const pe = pieces.find(e => e[0] === "perron");
      assert.equal(g[7].sens,1);
      assert.ok(!g[7].face);
      assert.equal(pe[1],g[2]);
      assert.equal(pe[8],1);
      const A = Ville.atelier(0);
      Ville.ELEMENTS.perron(A,L,pe);
      for (let j=0;j<A.uni.P.length;j+=3) {
        assert.ok(A.uni.P[j]>=g[2]*L-1e-6 && A.uni.P[j]<=L);
        assert.ok(A.uni.P[j+2]>=-1e-6 && A.uni.P[j+2]<=g[4]+1e-6);
      }
      Ville.ch.forges.clear();
    }
    verifierCour(maison,pieces,recul);
    for (const g of pieces.filter(e => e[0] === "balcon" && e[3] < 2)) {
      // Seul un accès attesté ouvre la rampe. Une porte seule ne prouve pas un escalier.
      const perron = pieces.find(e => e[0] === "perron" && Math.abs(e[3]-g[3]) < .04 && e[1]<g[2] && e[2]>g[1]);
      if (perron) assert.ok(g[7]?.face, b.id + " garde-corps fermé");
    }
    for (const d of pieces.filter(e => e[0] === "droit")) {
      // Au 1248473283, la volée longe l’aile ouest en retrait côté stationnement.
      if (b.id !== 1248473283) assert.ok(d[2] >= 0 && d[2] <= 1, String(b.id));
    }
  }
  if (b.id >= 1332108226 && b.id <= 1332108229) {
    for (const porte of pieces.filter(e=>e[0]==="porte")) {
      const dalle=pieces.find(e=>e[0]==="balcon" && Math.abs(e[3]-porte[5].y)<.01 && e[1]<=porte[1] && e[2]>=porte[2]);
      assert.ok(dalle,b.id+" seuil sans dalle");
      if (porte[5].y<2) {
        const m=pieces.find(e=>e[0]==="perron");
        assert.ok(m && m[4]===dalle[4] && m[3]===dalle[3] && m[2]-m[1]<dalle[2]-dalle[1]);
        assert.deepEqual(dalle[7].face,[m[1]*L,m[2]*L]);
      }
    }
    if(b.id>=1332108228) assert.equal(compter(pieces,"fen"),4);
    assert.equal(compter(pieces, "balcon"), 2);
    assert.ok(!pieces.some(e => ["droit","quart","escalier","colimacon"].includes(e[0])));
  }
  if (b.id === 1332108225) {
    assert.equal(pieces.filter(e => e[0] === "porte" && e[5].hublot === "arc").length, 2);
    assert.equal(compter(pieces, "fen"), 4);
    assert.equal(pieces.filter(e => e[0] === "porte").map(e => e[5].numero).join(","), "2259,2257,2255");
    assert.ok(pieces.some(e => e[0] === "balcon" && e[7]?.face));
    assert.equal(pieces.find(e => e[0] === "quart")[2], 1);
  }
}
for (const [type,attendus] of Object.entries(inventaire)) assert.deepEqual(observes[type].sort(),attendus,type);
console.log("Denonville, marge minimale au trottoir en mètres",margeMin.toFixed(3));
for (const id of [1228337760,1228337761,1228337762,1228337763]) assert.ok(FACADES[id].seg);
for (const id of [1228337766,1228337768,1228337770]) assert.equal(compter(FACADES[id].R.el, "escalier"), 1);
assert.equal(FACADES[1228337764].n, 3);
assert.equal(FACADES[1228337765].n, 1);
assert.equal(FACADES[1228337771].n, 2);
CARTE.batiments = liste;
NOUV.BAT = den;
NOUV.BS = {};
NOUV.MN = {};
Enseignes.dessine = Enseignes.unique = Enseignes.ajoute = () => [0,0,1,1];
// Contrôle de la scène complète au panneau de dos d’âne. Prendre les sommets
// effectivement dessinés et les triangles du trottoir, après transformation.
const marches = new Map();
for (const type of ["perron","quart"]) {
  const tracer = Ville.ELEMENTS[type];
  Ville.ELEMENTS[type] = (A,L,e,...args) => {
    const debut = [A.uni.P.length,A.grille.P.length];
    tracer(A,L,e,...args);
    for (const [k,f] of [A.uni,A.grille].entries()) for (let i=debut[k];i<f.P.length;i+=3) {
      const x = f.P[i], z = f.P[i+2];
      if (x < 61 || x > 77 || z < -375 || z > -359) continue;
      if (!marches.has(type)) marches.set(type, []);
      marches.get(type).push([x,z]);
    }
  };
}
Ville.batiments();
Ville.nouvellesRues();
// Haie du 2309, contrôler les plantes réellement envoyées au moteur.
const haie=[...Ville.cellules.values()].flatMap(c=>c.plantes).filter(p=>p.o.haie2309);
const pied=haie.filter(p=>p.y<=HT);
const devant=pied.filter(p=>p.x>-51.6), cote=pied.filter(p=>p.z<=-395.25).sort((a,b)=>a.z-b.z);
assert.ok(devant.some(p=>p.x< -51) && devant.some(p=>p.x> -46),"Haie de part et d’autre du portillon");
assert.ok(cote.length>1 && cote[0].z< -408.7 && cote.at(-1).z> -395.5,"Retour le long de Briand");
for(let i=1;i<cote.length;i++) assert.ok(Math.hypot(cote[i].x-cote[i-1].x,cote[i].z-cote[i-1].z)<.55);
for(const p of haie){
  assert.equal(Ville.solXZ(p.x,p.z).type,"gazon");
  const feuillage=new Forge();
  Arbres3D.buisson(feuillage,p.x,p.y,p.z,hasard(p.graine),p.o);
  for(let i=0;i<feuillage.P.length;i+=3){
    const x=feuillage.P[i],z=feuillage.P[i+2];
    assert.equal(Ville.solXZ(x,z).type,"gazon","Feuillage hors terrain "+x+" "+z);
  }
  assert.ok(p.x< -50.95 || (p.x> -49.35 && p.x< -44.95),"Portillon et escalier libres");
}
assert.ok(Ville.murs.some(([x,z,u,v])=>x< -51 && u< -51 && Math.abs(z-v)>13 && Math.max(z,v)< -395),"Collision de clôture sur Briand");
console.log("Haie du 2309, deux côtés, passages libres et collision latérale");
// L’éclairage doit revenir à celui du reste de la ville avant les intersections.
for (const x of [0,29,92,145,195]) {
  const centre=(Ville.bordN(x)+Ville.bordS(x))/2;
  assert.equal(Ville.poidsDen(x,centre),1);
  assert.equal(Ville.poidsDen(x,centre+24),0);
  assert.equal(Ville.poidsDen(x,centre-24),0);
}
for(const x of [-46.5,216]){
  const centre=(Ville.bordN(x)+Ville.bordS(x))/2;
  assert.equal(Ville.poidsDen(x,centre),0);
  const milieu=Ville.poidsDen(x-Math.sign(x)*4.5,centre);
  assert.ok(milieu>.49 && milieu<.51);
}
const renduDen=Ville.ciel(new THREE.Scene());
const soleilDen={color:new THREE.Color(0xfff2d6),shadow:{radius:1},intensity:.6};
const cielDen={groundColor:new THREE.Color(0xb9a6d0),intensity:.74};
const eclaire=x=>renduDen.eclairageDen({x,z:(Ville.bordN(x)+Ville.bordS(x))/2},soleilDen,cielDen);
eclaire(92);
assert.ok(soleilDen.shadow.radius>1 && soleilDen.shadow.radius<1.6);
assert.equal(renduDen.nuages.visible,false);
const rayonDen=soleilDen.shadow.radius;
eclaire(-42);
assert.ok(soleilDen.shadow.radius>1 && soleilDen.shadow.radius<rayonDen);
eclaire(-54);
assert.equal(soleilDen.shadow.radius,1);
assert.equal(renduDen.nuages.visible,true);
assert.equal(renduDen.nuages.material.opacity,1);
assert.equal(renduDen.nuages.material.depthWrite,true);
for(const cle of ["verreDen","briqueDen","chausseeDen"])
  assert.ok([...Ville.ch.forges].some(([nom,f])=>nom.startsWith(cle+"|") && f.I.length),cle);
assert.equal(soleilDen.intensity,.6);
assert.equal(cielDen.intensity,.74);
assert.deepEqual(cielDen.groundColor,new THREE.Color(0xb9a6d0));
assert.deepEqual(soleilDen.color,new THREE.Color(0xfff2d6));
assert.ok([...Ville.ch.forges].some(([nom,f])=>nom.startsWith("pelouseDen|") && f.I.length));
const alignement = [...Ville.cellules.values()].flatMap(c=>c.arbres).filter(t=>t.naturel && NOUV.arbresRue.some(([x])=>x===t.x));
assert.equal(alignement.length,38);
assert.ok(alignement.every(t=>t.den));
assert.equal([...Ville.cellules.values()].flatMap(c=>c.arbres).filter(t=>t.den).length,38);
const mature=alignement.find(t=>t.x===NOUV.arbresRue.find(r=>r[2]===64593)[0]);
assert.equal(mature.nom,"norvege");
const boisDen=new Forge(), feuillesDen=new Forge(), rngDen=hasard(mature.graine);
Arbres3D.arbre(boisDen,feuillesDen,0,0,0,rngDen()*TAU,mature.nom,mature.h,mature.cd,mature.d,mature.cr,rngDen,null,null,true,mature.den);
for(const f of [boisDen,feuillesDen]){
  assert.ok(f.P.length>0);
  for(const valeurs of [f.P,f.N,f.C,f.U]) assert.ok(valeurs.every(Number.isFinite));
  assert.ok(f.I.every(i=>i>=0 && i*3<f.P.length));
}
assert.ok(boisDen.P.some((v,i)=>i%3===1 && v>4));
const baieDen=Ville.atelier(-10,true);
baieDen.baiesDen=true;
baieDen.refletDen=new Forge();
baieDen.ens.empile(12,0,0);
const debutDen=baieDen.ens.P.length;
Ville.ELEMENTS.fen1(baieDen,4,["fen",.25,.75,1,3,"guil"],teinte("#996644"));
baieDen.ens.depile();
assert.equal(baieDen.ens.P.length,debutDen);
assert.equal(baieDen.refletDen.P[0],13,"Repère du reflet de la fenêtre");
const vitrageDen=baieDen.refletDen.P.filter((_,i)=>i%3===2);
assert.ok(vitrageDen.length && vitrageDen.every(z=>z<-.1 && z>-.14),"Vitrage en retrait");
const erable=NOUV.arbresRue.find(r=>r[2]===64579);
assert.equal(erable[3],2261);
const jeune=alignement.find(t=>t.x===erable[0]);
assert.equal(jeune.nom,"freeman");
assert.equal(jeune.d,3);
const feuilles=new Forge();
const tirage=hasard(jeune.graine);
Arbres3D.arbre(new Forge(),feuilles,0,0,0,tirage()*TAU,jeune.nom,jeune.h,jeune.cd,jeune.d,jeune.cr,tirage,null,
  (x,z)=>Ville.sousRoues(x+jeune.x,z+jeune.z).type!=="rue",true,jeune.den);
const haut=Math.max(...feuilles.P.filter((_,i)=>i%3===1));
console.log("Sommet de l’érable du 2261 (m)",haut);
assert.ok(haut>2 && haut<3.5);
for(const id of [1332108224,1332108225,1332108226]){
  const baies=FACADES[id].R.el.filter(e=>e[0]==="fen");
  assert.ok(baies.length>=3);
  for(const [,,,bas,haut] of baies){
    const [a,b]=bas<4?[1.79,3.63]:[4.83,6.69];
    assert.ok(Math.abs(bas-a)<.001 && Math.abs(haut-b)<.001);
  }
}
for (const t of alignement) {
  const source=NOUV.arbresRue.find(([x])=>x===t.x);
  assert.ok(source);
  if(source[2]===249883){assert.equal(t.z,source[1]);continue;}
  const nord=source[1]<(Ville.bordN(t.x)+Ville.bordS(t.x))/2;
  const bord=(nord?Ville.bordN:Ville.bordS)(t.x);
  const distance=(bord-t.z)*(nord?1:-1);
  assert.ok(distance>t.d/200 && distance<1);
  assert.equal(Ville.solXZ(t.x,t.z).type,"trottoir",JSON.stringify(source));
  assert.ok(Ville.ronds.some(r=>r.x===t.x && r.z===t.z && r.r>=t.d/200));
}
for(const x of [-40,0,75,120,180,210]) {
  for(const [cour,bord,sens,largeur] of [[Ville.courN,Ville.bordN,1,2.99],[Ville.courS,Ville.bordS,-1,2.86]]) {
    const pente=(cour(x+.5)-cour(x-.5));
    assert.ok(Math.abs((bord(x)-cour(x))*sens/Math.hypot(1,pente)-largeur)<.015);
    assert.equal(Ville.solXZ(x,bord(x)-sens*.01).type,"trottoir");
    assert.equal(Ville.solXZ(x,bord(x)+sens*.01).type,"rue");
  }
}
for (let d=Parcours.cum[1];d<=Parcours.cum[3];d+=.25) {
  const p=Parcours.point(d), q=Trajet.point(p.s,p.lat);
  assert.ok(alignement.every(t=>Math.hypot(t.x-q.x,t.z-q.z)>t.d/200+1),"Tronc sur le parcours");
  if (d>=Parcours.cum[2]) assert.equal(Ville.solXZ(q.x,q.z).type,"rue");
}
const tronc=new Forge();
Arbres3D.arbre(tronc,new Forge(),0,0,0,0,"norvege",10,8,38,.65,hasard(43),null,null,true);
for(let i=0;i<72;i+=3){
  const [a,b,c]=tronc.I.slice(i,i+3).map(k=>tronc.P.slice(3*k,3*k+3));
  const u=b.map((v,j)=>v-a[j]), w=c.map((v,j)=>v-a[j]);
  assert.ok((u[1]*w[2]-u[2]*w[1])*a[0]+(u[0]*w[1]-u[1]*w[0])*a[2]>0,"face du tronc inversée");
}
console.log("37 fosses et collisions, largeurs nord et sud et tour du tronc vérifiés");
const trianglesTrottoir = [];
for (const [nom, f] of Ville.ch.forges) if (nom.startsWith("betonDen|")) {
  for (let i=0;i<f.I.length;i+=3) {
    const points = f.I.slice(i,i+3).map(j => [f.P[3*j], f.P[3*j+2]]);
    if (points.every(([x]) => x < 59) || points.every(([x]) => x > 79) ||
        points.every(([,z]) => z < -375) || points.every(([,z]) => z > -360)) continue;
    trianglesTrottoir.push(points);
  }
}
assert.ok(trianglesTrottoir.length);
for (const type of ["perron","quart"]) {
  assert.ok(marches.get(type)?.length, type);
  let distance = Infinity;
  for (const [x,z] of marches.get(type)) for (const tri of trianglesTrottoir) {
    const signes = tri.map(([a,b],i) => {
      const [c,d] = tri[(i+1)%3];
      return (c-a)*(z-b)-(d-b)*(x-a);
    });
    assert.ok(Math.min(...signes)<=1e-8 && Math.max(...signes)>=-1e-8, type+" dans le trottoir");
    distance = Math.min(distance,Ville.dPl([...tri,tri[0]],x,z));
  }
  console.log(type, "distance au trottoir rendu en mètres", distance.toFixed(3));
  assert.ok(Number.isFinite(distance));
  // Le perron doit rester attaché au bout ouest de la galerie, même en rendu détaillé.
  if (type === "perron") {
    const [a,b] = den.find(m => m.id === 1248459866).pts;
    const dx = a[0]-b[0], dz = a[1]-b[1], L = Math.hypot(dx,dz);
    for (const [x,z] of marches.get(type)) {
      const u = ((x-b[0])*dx+(z-b[1])*dz)/L, v = ((z-b[1])*dx-(x-b[0])*dz)/L;
      assert.ok(u >= .90*L-1e-6 && u <= L && v >= -1e-6 && v <= .92+1e-6);
    }
  }
}
let triangles = 0;
for (const f of Ville.ch.forges.values()) {
  for (const valeurs of [f.P,f.C,f.N,f.U]) assert.ok(valeurs.every(Number.isFinite));
  assert.ok(f.I.every(i => Number.isInteger(i) && i >= 0 && 3*i < f.P.length));
  assert.equal(f.I.length % 3, 0);
  triangles += f.I.length/3;
}
assert.ok(triangles > 0);
console.log(liste.length, "bâtisses,", fenetres, "fenêtres,", quarts, "quarts tournants sur les faces R,", triangles, "triangles");
`, ctx);
