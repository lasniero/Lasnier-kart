// Depuis la racine, node outils/unity/parcours.cjs [--check]
const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const ctx = vm.createContext({window:{}, console, performance});
for (const f of ["outils/banc/three-maquette", ...["carte","nouvelles","arbres","outils","textures","arbres3d","facades","ville","autos","course"].map(n=>"js/"+n)]) {
  vm.runInContext(fs.readFileSync(f+".js","utf8"),ctx,{filename:f+".js"});
  if(f.startsWith("outils/")) ctx.THREE = ctx.window.THREE;
}
const {Parcours:p, Trajet:t} = vm.runInContext("({Parcours, Trajet})",ctx);
// Conserver les sommets du parcours et les courbes de Monk entre deux sommets.
// Données source en mètres (est, sud). Seule la vue Unity inverse le sud.
const points = [];
for (let i=1; i<p.cum.length; ++i) {
  const debut = p.cum[i-1], fin = p.cum[i];
  const n = Math.ceil((fin-debut)/5);
  for (let j=i===1?0:1; j<=n; ++j) {
    const d = j===n ? fin : debut+(fin-debut)*j/n;
    const {s,lat} = p.point(d);
    const {x,z} = t.point(s,lat);
    assert([d,x,z].every(Number.isFinite));
    assert(!points.length || d > points.at(-1).d);
    points.push({d,x,z});
  }
}
assert.equal(points[0].d,0);
assert.equal(points.at(-1).d,p.total);
p.P.forEach(([s,lat],i)=>{
  const a = t.point(s,lat), b = points.find(q=>q.d===p.cum[i]);
  assert(b && Math.hypot(a.x-b.x,a.z-b.z)<1e-6);
});
const file = "Assets/Parcours.json";
const data = JSON.stringify({version:1,points},(_,v)=>typeof v==="number"?+v.toFixed(4):v)+"\n";
if(process.argv.includes("--check")) assert(fs.readFileSync(file,"utf8")===data,"Régénérer le tracé Unity");
else fs.writeFileSync(file,data);
console.log(points.length,"points,",p.P.length,"sommets,",p.total.toFixed(2),"m de progression");
