// Depuis la racine : node outils/controles/test_ecran.cjs
// Simule les mesures et les événements de l’app installée, sans renderer WebGL.
const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const html = fs.readFileSync("index.html", "utf8");
const js = html.split("<script>").pop().split("</script>")[0];
assert.ok(html.includes("viewport-fit=cover"));
assert.ok(!html.includes('class="bande '));
assert.match(html, /#scene canvas\s*\{[^}]*width: 100%; height: 100%/);
async function essai(w, h, installe, agent = "iPhone") {
  const events = {}, style = {}, urls = [];
  let classe, lance, retard;
  const ecoute = (k, f) => events[k] = f;
  const contexte = {
    navigator: { userAgent: agent, standalone: installe, maxTouchPoints: 5 },
    matchMedia: () => ({ matches: false }),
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
    assert.equal(classe, "iphone-app");
    assert.equal(style["--largeur-app"], x+"px");
    assert.equal(style["--hauteur-app"], y+"px");
  };
  dimensions(w,h);
  events.orientationchange();
  contexte.innerWidth = h-48;
  contexte.innerHeight = w;
  retard();
  dimensions(h,w);
  contexte.screen = { width: h, height: w };
  events.resize();
  dimensions(h,w);
  contexte.innerWidth = w;
  contexte.innerHeight = h-62;
  events.vue();
  dimensions(w,h);
  events.visibilitychange();
  events.pageshow();
  dimensions(w,h);
}
(async () => {
  for (const [w,h] of [[375,667],[390,844],[402,874],[430,932],[440,956]]) await essai(w,h,true);
  await essai(440,956,false);
  await essai(768,1024,true,"iPad");
  console.log("Dimensions simulées correctes sur cinq formats, rotation, reprise, Safari et iPad");
})();
