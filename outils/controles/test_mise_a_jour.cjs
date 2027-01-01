// Depuis la racine : node outils/controles/test_mise_a_jour.cjs
const assert = require("node:assert/strict"), fs = require("node:fs"), vm = require("node:vm");
const html = fs.readFileSync("index.html","utf8");
const js = html.split("<script>").pop().split("</script>")[0];
const a = "a".repeat(40), b = "b".repeat(40);
const base = "/lasniero/Lasnier-kart/";
async function menu(ref, search = "", installe = false, sha = b, page = html) {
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
      if (url.endsWith("/index.html")) {
        etat.menu = url;
        assert.equal(o.redirect, "error");
        return { ok:true, text:async()=>page };
      }
      assert.ok(url.endsWith("/git/ref/heads/main"));
      if (etat.sha === null) throw Error("hors ligne");
      if (etat.pause) await etat.pause;
      return { ok:true, json: async () => ({object:{sha:etat.sha}}) };
    },
    DOMParser: class { parseFromString() { return { head:{querySelector:()=>({})},body:{querySelector:()=>true},querySelector:()=>({textContent:js,remove(){}}) }; } },
    window: { THREE: {}, addEventListener:(k,f)=>events[k]=f, location: {hostname:"raw.githack.com", pathname:base+ref+"/index.html", search,
      reload: () => { etat.recharge = true; }, replace: url => { etat.destination = url; } } },
    document: { documentElement:{},
      body:Object.assign(element("body"),{replaceWith(){etat.remplace=true;},appendChild(s){etat.script=s.textContent;}}), getElementById:element, addEventListener:(k,f)=>events[k]=f,
      createElement:()=>({}), head:{querySelector:()=>({replaceWith(){etat.style=true;}}),append(s){urls.push(s.src);s.onload();}} },
    navigator:{standalone:installe,userAgent:"test"}, matchMedia:()=>({matches:false}),
    Jeu:{lance:()=>{etat.lance=true;}}
  };
  vm.createContext(contexte);
  await vm.runInContext(js,contexte);
  if (etat.script) {
    assert.ok(etat.remplace && etat.style);
    assert.equal(contexte.window.lasnierDocument,sha);
    await vm.runInContext(etat.script,contexte);
  }
  return etat;
}
(async()=>{
  const initial = await menu("main","",true);
  for (const test of [initial,await menu("main","?revision="+a,true),
          await menu("main","?revision="+b,true),await menu(a,"",true)]) {
    assert.equal(test.destination,undefined);
    assert.equal(test.menu,base+b+"/index.html");
    assert.equal(test.urls.length,24);
    assert.ok(test.urls.slice(1).every(url=>url.startsWith(base+b+"/js/")));
    assert.ok(test.lance);
    assert.match(test.elements["etat-maj"].textContent,/ · App$/);
  }
  const incomplet=await menu("main","?maj="+b,true,b,"<html></html>");
  assert.equal(incomplet.destination,undefined);
  assert.match(incomplet.elements["etat-maj"].textContent,/Réessayer/);
  initial.sha=a;
  await initial.events["b-majclick"]();
  assert.equal(initial.destination,undefined);
  assert.ok(initial.recharge);
  const relance=await menu("main","?maj="+a,true,a);
  assert.equal(relance.menu,base+a+"/index.html");
  assert.equal(relance.destination,undefined);
  const courant = await menu(b,"",true);
  assert.match(courant.elements["etat-maj"].textContent,/À jour/);
  assert.ok(courant.lance);
  assert.equal(courant.urls.length,24);
  assert.ok(courant.urls.slice(1).every(url=>url.startsWith(base+b+"/js/")));
  await courant.events["b-majclick"]();
  assert.match(courant.elements["etat-maj"].textContent,/Version vérifiée/);
  assert.equal(courant.destination,undefined);
  courant.sha = a;
  await courant.events["b-majclick"]();
  assert.equal(courant.destination,undefined);
  assert.ok(courant.recharge);
  // L’ancien index appelle Jeu.lance avec le nouveau script après sa propre vérification.
  const jeu = fs.readFileSync("js/jeu.js","utf8");
  const migration = jeu.slice(jeu.indexOf("  function ancienMenu("),jeu.indexOf("  // Prise pour les essais"));
  const lien = {hostname:"raw.githack.com",pathname:base+"main/index.html",search:"?revision="+b,
    replace(url) { this.destination=url; }};
  vm.runInNewContext(migration+";lance()",{window:{location:lien},URLSearchParams});
  assert.equal(lien.destination,base+"main/index.html?maj="+b);
  for (const [pathname,search] of [[base+b+"/index.html","?revision="+b],[base+"main/index.html","?revision=invalid"]]) {
    assert.equal(vm.runInNewContext(migration+";ancienMenu(lien)",{lien:{...lien,pathname,search},URLSearchParams}),false);
  }
  const fixe = await menu(a);
  assert.equal(fixe.requetes,0);
  assert.match(fixe.elements["etat-maj"].textContent,/Navigateur/);
  await fixe.events["b-majclick"]();
  assert.equal(fixe.destination,base+a+"/index.html?maj="+b);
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
  assert.ok(!course.recharge);
  console.log("Mise à jour simulée OK : lancement, bouton, version courante, panne et course");
})();
