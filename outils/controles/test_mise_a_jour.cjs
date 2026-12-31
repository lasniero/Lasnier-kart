// Depuis la racine : node outils/controles/test_mise_a_jour.cjs
const assert = require("node:assert/strict"), fs = require("node:fs"), vm = require("node:vm");
const html = fs.readFileSync("index.html","utf8");
const js = html.split("<script>").pop().split("</script>")[0];
const a = "a".repeat(40), b = "b".repeat(40);
const base = "/lasniero/Lasnier-kart/";
async function menu(ref, search = "", installe = false, sha = b) {
  const events = {}, urls = [], classes = new Set(), elements = {};
  const etat = { urls, events, classes, sha, elements, requetes: 0 };
  const element = id => elements[id] ||= {
    style: {}, classList: { remove() {}, contains: k => classes.has(k) },
    addEventListener: (type,fn) => events[id+type] = fn
  };
  const contexte = {
    URLSearchParams, AbortController, console, clearTimeout,
    setTimeout: (fn,ms) => ms === 40 ? fn() : setTimeout(fn,ms),
    fetch: async (url,o) => {
      etat.requetes++;
      assert.equal(o.cache,"no-store");
      assert.ok(url.endsWith("/git/ref/heads/main"));
      if (etat.sha === null) throw Error("hors ligne");
      if (etat.pause) await etat.pause;
      return { ok:true, json: async () => ({object:{sha:etat.sha}}) };
    },
    window: { THREE: {}, location: {hostname:"raw.githack.com", pathname:base+ref+"/index.html", search,
      replace: url => { etat.destination = url; } } },
    document: { body:element("body"), getElementById:element, addEventListener:(k,f)=>events[k]=f,
      createElement:()=>({}), head:{append(s){urls.push(s.src);s.onload();}} },
    navigator:{standalone:installe,userAgent:"test"}, matchMedia:()=>({matches:false}),
    Jeu:{lance:()=>{etat.lance=true;}}
  };
  await vm.runInNewContext(js,contexte);
  return etat;
}
(async()=>{
  const initial = await menu("main","",true);
  assert.equal(initial.destination,base+"main/index.html?revision="+b);
  assert.equal(initial.urls.length,0);
  const restaure = await menu("main","?revision="+a,true);
  assert.equal(restaure.destination,initial.destination);
  const courant = await menu("main","?revision="+b,true);
  assert.ok(courant.lance);
  assert.equal(courant.urls.length,24);
  assert.ok(courant.urls.slice(1).every(url=>url.startsWith(base+b+"/js/")));
  await courant.events["b-majclick"]();
  assert.match(courant.elements["etat-maj"].textContent,/À jour/);
  assert.equal(courant.destination,undefined);
  const fixe = await menu(a);
  assert.equal(fixe.requetes,0);
  await fixe.events["b-majclick"]();
  assert.equal(fixe.destination,initial.destination);
  for (const sha of [null, "adresse invalide"]) {
    const echec=await menu("main","",true,sha);
    assert.ok(echec.lance);
    assert.equal(echec.elements["b-maj"].disabled,false);
    assert.equal(echec.destination,undefined);
    assert.match(echec.elements["etat-maj"].textContent,/Réessayer/);
  }
  const course=await menu(a);
  let fin;
  course.pause = new Promise(resolve=>fin=resolve);
  const attente = course.events["b-majclick"]();
  course.classes.add("course");
  fin();
  await attente;
  assert.equal(course.destination,undefined);
  console.log("Mise à jour simulée OK : lancement, bouton, version courante, panne et course");
})();
