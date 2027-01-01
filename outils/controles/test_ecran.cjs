// Depuis la racine : node outils/controles/test_ecran.cjs
// Simule les mesures et les événements de l’app installée, sans renderer WebGL.
const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const html = fs.readFileSync("index.html", "utf8");
const js = html.split("<script>").pop().split("</script>")[0];
assert.ok(html.includes("viewport-fit=cover"));
assert.ok(!html.includes('class="bande '));
assert.doesNotMatch(html, /#scene\s*\{[^}]*min-(width|height):\s*100lv/);
assert.match(html, /#scene canvas\s*\{[^}]*width: 100%; height: 100%/);
assert.match(html, /#choix\s*\{[^}]*grid-template-columns: repeat\(5, minmax\(0, 1fr\)\)/);
assert.equal((html.match(/role="radio"/g)||[]).length,5);
const manifeste = JSON.parse(fs.readFileSync("manifest.json","utf8"));
const racine = "https://raw.githack.com/lasniero/Lasnier-kart/";
assert.equal(manifeste.orientation,"any");
assert.equal(manifeste.display,"standalone");
assert.ok(manifeste.display_override.includes("fullscreen"));
for (const ref of ["main","a".repeat(40)]) {
  const url = racine+ref+"/manifest.json";
  assert.equal(new URL(manifeste.scope,url).href,racine);
  assert.equal(new URL(manifeste.start_url,url).href,racine+"main/index.html");
}
async function essai(w, h, installe, agent = "iPhone") {
  const events = {}, style = {}, urls = [];
  let classe, lance, retard;
  const ecoute = (k, f) => events[k] = f;
  const contexte = {
    navigator: { userAgent: agent, standalone: installe && agent === "iPhone", maxTouchPoints: 5 },
    matchMedia: q => ({ matches: installe && agent === "Android" && q.includes("standalone") }),
    window: { THREE: {}, addEventListener: ecoute, visualViewport: { addEventListener: (k,f) => ecoute("vue", f) } },
    innerWidth: w, innerHeight: h-62, screen: { width: w, height: h },
    document: {
      documentElement: { classList: { add: k => classe = k }, style: { setProperty: (k,v) => style[k] = v } },
      addEventListener: ecoute, createElement: () => ({}),
      head: { append(s) { urls.push(s.src); s.onload(); } },
      getElementById: () => ({ style: {} })
    },
    Jeu: { lance() { lance = true; } },
    setTimeout: (f, ms) => { if (ms === 350) retard = f; else f(); }, clearTimeout: () => {}
  };
  await vm.runInNewContext(js, contexte);
  assert.ok(lance);
  for (const fichier of ["ville","facades"]) assert.ok(urls.some(u => u.startsWith("js/"+fichier+".js?v=")));
  if (!installe || agent === "iPad") return assert.equal(classe, undefined);
  const dimensions = (x,y) => {
    assert.equal(classe, "mobile-app");
    assert.equal(style["--unite"], Math.min(x,y)/100+"px");
    assert.equal(style["--largeur-app"], x+"px");
    assert.equal(style["--hauteur-app"], y+"px");
  };
  dimensions(w,h-62);
  const decor = () => parseFloat(style["--hauteur-scene"]);
  assert.equal(decor(), agent === "iPhone" ? h : h-62);
  // Capture 709 × 1536 : le jeu se terminait à la ligne 1435.
  if (agent === "iPhone") {
    const vue = contexte.window.visualViewport;
    const ecran = contexte.screen;
    contexte.screen = {width:709,height:1536};
    Object.assign(vue,{width:709,height:1435});
    events.vue();
    dimensions(709,1435);
    assert.equal(decor(),1536);
    contexte.screen = ecran;
  }
  // Comme sur la capture, le système peut annoncer un écran 25 % plus grand.
  const vue = contexte.window.visualViewport;
  Object.assign(vue,{width:w*.8,height:h*.8});
  events.vue();
  dimensions(Math.round(w*.8),Math.round(h*.8));
  assert.ok(Math.abs(decor()-h*.8)<=2, "respecter le zoom");
  Object.assign(vue,{width:0,height:0});
  events.orientationchange();
  contexte.innerWidth = h-48;
  contexte.innerHeight = w;
  retard();
  dimensions(h-48,w);
  contexte.innerWidth = h;
  contexte.screen = { width: h, height: w };
  events.resize();
  dimensions(h,w);
  assert.equal(decor(),w);
  contexte.innerWidth = w;
  contexte.innerHeight = h-62;
  Object.assign(vue,{width:w,height:h});
  events.vue();
  dimensions(w,h);
  assert.equal(decor(),h);
  vue.width = w-20;
  events.visibilitychange();
  dimensions(w-20,h);
  vue.width = w;
  events.pageshow();
  dimensions(w,h);
}
(async () => {
  for (const [w,h] of [[375,667],[390,844],[402,874],[430,932],[440,956]]) await essai(w,h,true);
  for (const [w,h] of [[360,800],[412,915],[432,960]]) await essai(w,h,true,"Android");
  await essai(440,956,false);
  await essai(768,1024,true,"iPad");
  console.log("Dimensions simulées correctes sur cinq formats iPhone et trois Android, rotation, reprise, Safari et iPad");
})();
