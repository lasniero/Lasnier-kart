// node outils/controles/test_fps.cjs
const fs=require("node:fs"), vm=require("node:vm"), assert=require("node:assert/strict");
const source=fs.readFileSync("js/jeu.js","utf8");
const nouveau=vm.runInNewContext(source.slice(source.indexOf("  function compteurFPS"),source.indexOf("  let suiviFPS"))+";compteurFPS");
const res=()=>"780×1688";
for(const hz of [30,60,90,120]) {
  const c=nouveau();
  assert.equal(c.bilan(),"");
  const mesures=[];
  for(let i=0;i<=hz;i++) {
    const direct=c.image(1000*i/hz,res);
    if(direct) mesures.push(direct);
  }
  assert.equal(mesures.length,hz%4===0?4:3);
  assert.ok(mesures.every(m=>m===hz+" FPS"));
  c.pause();
  c.image(31000,res);
  for(let i=1;i<=30;i++) c.image(31000+1000*i/30,res);
  assert.ok(c.bilan().includes(((hz+30)/2).toFixed(1)+" FPS de moyenne · Min. sur 1 s 30.0 FPS"));
  c.image(32400,res);
  assert.ok(c.bilan().includes("Pire image 400 ms"));
}
console.log("Compteur testé à 30, 60, 90 et 120 FPS simulés, reprise et ralentissement inclus");
const creer=vm.runInNewContext(source.slice(source.indexOf("  function cadenceMobile"),source.indexOf("  const cadence=cadenceMobile"))+";cadenceMobile");
for (const [hz,mode,attendu,cible] of [[120,"120",120,120],[120,"60",60,60],[60,"120",60,120],[120,"auto",120,120],[60,"auto",60,60],[30,"auto",30,60],[90,"auto",90,120]]) {
  const c=creer(); c.regle(mode);
  let n=0;
  for(let i=0;i<hz*4;i++) if(c.image(i*1000/hz)) n++;
  assert.equal(n,4*attendu); assert.equal(c.cible,cible);
  c.repart(); assert.ok(c.image(0));
}
console.log("Cadences Auto, 60 et 120 testées avec écrans simulés");
// Une baisse passagère ne doit pas bloquer le reste de la course à 60.
for (const mode of ["auto","60","120"]) {
  const c=creer(); c.regle(mode);
  let t=0; c.image(t);
  function seconde(hz){
    let nb=0;
    for(let i=1;i<=hz;i++) if(c.image(t+1000*i/hz)) nb++;
    t+=1000;
    assert.equal(c.appels,hz);
    return nb;
  }
  seconde(60); seconde(60);
  assert.equal(c.cible,mode==="120"?120:60);
  seconde(120);
  assert.equal(c.cible,mode==="120"?120:60);
  seconde(120);
  assert.equal(c.cible,mode==="60"?60:120);
  assert.equal(seconde(120),mode==="60"?60:120);
  c.repart(); assert.equal(c.appels,0);
}
console.log("Retour automatique à 120, choix manuels et appels navigateur vérifiés");
const sonde=vm.runInNewContext(source.slice(source.indexOf("  function mesureSansScene"),source.indexOf("  let sonde="))+";mesureSansScene");
for(const hz of [30,60,90,120]){
 const test=sonde();
 let valeur=0;
 for(let i=0;i<2*hz&&!valeur;i++) valeur=test(i*1000/hz);
 assert.equal(valeur,hz);
}
console.log("Sonde sans rendu testée séparément à 30, 60, 90 et 120 appels/s simulés");
// Le choix temporaire ne doit pas écraser le mode de course mémorisé.
const select={addEventListener(_,fn){this.change=fn}}, bouton={addEventListener(){}};
const localStorage={getItem:()=>"120",setItem(){assert.fail("La sonde a modifié le mode mémorisé");}};
const menu=source.slice(source.indexOf('    const select=$("cadence")'),source.indexOf('    clic("b-passer"'));
const debut=source.indexOf("  function cadenceMobile");
const fin=source.indexOf("    if (!dernier) cadence.repart();",debut);
const simulation=vm.runInNewContext('let etat="titre",dernier=0,suiviFPS=true;'+source.slice(debut,fin)+'} '+menu+';boucle',
 {localStorage,$:id=>id==="cadence"?select:bouton,mesure:{},document:{hidden:false},test:false,requestAnimationFrame(){}});
select.value="test";select.change();
for(let t=0;t<2*60;t++)simulation(t*1000/60);
assert.equal(select.value,"120");
assert.equal(bouton.textContent,"60 appels/s sans 3D");
