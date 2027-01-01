// node outils/controles/test_fps.cjs
const fs=require("node:fs"), vm=require("node:vm"), assert=require("node:assert/strict");
const source=fs.readFileSync("js/jeu.js","utf8");
const nouveau=vm.runInNewContext(source.slice(source.indexOf("  function compteurFPS"),source.indexOf("  let suiviFPS"))+";compteurFPS");
const res=()=>"780×1688";
for(const hz of [30,60,90,120]) {
  const c=nouveau();
  assert.equal(c.bilan(),"");
  for(let i=0;i<hz;i++) assert.equal(c.image(1000*i/hz,res),undefined);
  assert.equal(c.image(1000,res),hz+" FPS · 780×1688\nMoy. "+hz+" · Bas "+hz);
  c.pause();
  c.image(31000,res);
  for(let i=1;i<=30;i++) c.image(31000+1000*i/30,res);
  assert.ok(c.bilan().includes(((hz+30)/2).toFixed(1)+" FPS de moyenne · Min. sur 1 s 30.0 FPS"));
  c.image(32400,res);
  assert.ok(c.bilan().includes("Pire image 400 ms"));
}
console.log("Compteur testé à 30, 60, 90 et 120 FPS simulés, reprise et ralentissement inclus");
