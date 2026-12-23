// Les vrais arbres du trajet : l'inventaire des arbres publics de la Ville de Montréal (donnees.montreal.ca, CC BY 4.0)
// -> la place dans le jeu, la grosseur du tronc astheure, la hauteur pis la largeur du feuillage, l'allure de la sorte.
// Usage : node calcule.js  (écrit /home/claude/monk/js/arbres.js pis imprime un rapport)
const fs = require("fs");
global.window = {};
eval(fs.readFileSync("/home/claude/monk/js/carte.js", "utf8") + "\n" + fs.readFileSync("/home/claude/monk/js/outils.js", "utf8").split("// ------------------------------------------------------------------ triangulation")[0] + ";global.Trajet=Trajet;");

const lit = (f) => fs.readFileSync(__dirname + "/" + f, "utf8").split("\n").filter((l) => l && l[0] !== "#").map((l) => l.split(","));
const dates = new Map(lit("monk_dates.csv").map(([la, r, p]) => [la, [+r, +p]]));
const arbres = [];
for (const [c, d, la, lo] of lit("monk.csv")) { const [r, p] = dates.get(la); arbres.push({ rue: "Monk", c, d: +d, la: +la, lo: +lo, r, p }); }
for (const [c, d, la, lo, r, p] of lit("parc.csv")) arbres.push({ rue: "parc Garneau", c, d: +d, la: +la, lo: +lo, r: +r, p: +p });
for (const [rue, c, d, la, lo, r, p] of lit("rues.csv")) arbres.push({ rue, c, d: +d, la: +la, lo: +lo, r: +r, p: +p });

// La sorte -> [nom, allure dans le jeu, pousse du tronc (cm par année à Montréal), tableau DHP (cm) -> [hauteur (m), largeur du feuillage (m)]]
// Pousse : la moyenne des arbres de rue de New York est de 0,70 cm par année pis le févier pousse à 0,90 (Mailloux et coll., PLOS ONE, 2024);
// Montréal a un été plus court : à peu près 85 % de ça. Les jeunes poussent plus vite que les vieux.
// Hauteur pis largeur : des courbes de croissance d'arbres de ville par sorte (forme des équations du US Forest Service, Urban Tree Database),
// la largeur du chêne rouge d'après l'équation de New Haven (0,706 + 0,306 d - 0,00095 d², Yale), vérifiées sur les photos de Street View.
const T = {
  GLSK: ["févier Skyline", "fevier", .75, [[4, 3.4, 2.0], [10, 5.8, 4.3], [20, 8.5, 7.3], [30, 10.5, 9.5], [40, 12, 11], [50, 13.3, 12.3]]],
  FRPE: ["frêne de Pennsylvanie", "frene", .45, [[5, 4.5, 2.5], [10, 6.5, 4], [20, 9.5, 6.5], [30, 11.5, 8.5], [40, 13, 10], [50, 14.5, 11.5], [60, 15.5, 12.5], [80, 17, 14.5]]],
  ACSA: ["érable argenté", "argente", .8, [[4, 3.8, 2.1], [10, 6.8, 4.5], [20, 10, 7.5], [30, 12.5, 9.8], [40, 14.5, 11.8], [60, 17.5, 14.8], [80, 20, 17], [100, 22, 18.5]]],
  ACSP: ["érable argenté pyramidal", "argentePyr", .7, [[10, 7, 2.8], [20, 10.5, 4.4], [30, 13, 5.8], [40, 15, 7]]],
  ACPL: ["érable de Norvège", "norvege", .5, [[5, 3.8, 2.3], [10, 5.5, 4], [20, 8, 6.8], [30, 10, 8.8], [40, 11.5, 10.3], [60, 13.5, 12.5], [80, 15, 14]]],
  ACPC: ["érable de Norvège colonnaire", "colonne", .45, [[5, 4, 1.2], [10, 6, 2], [20, 8.5, 3], [40, 12, 4.5]]],
  ACFR: ["érable de Freeman", "freeman", .8, [[3, 3, 1.2], [5, 4.2, 2], [10, 6.5, 3.6], [20, 10, 6.5]]],
  ACMI: ["érable de Miyabe", "norvege", .5, [[5, 3.6, 2], [9, 5, 3.2], [15, 6.5, 4.8]]],
  ACSU: ["érable à sucre", "sucre", .45, [[9, 5.8, 3.6], [20, 9, 6.5], [40, 13.5, 10], [60, 16.5, 12.5]]],
  ACRU: ["érable rouge", "freeman", .7, [[5, 4.2, 2], [10, 6.5, 3.6], [20, 10, 6.5]]],
  GYDI: ["chicot févier", "chicot", .6, [[2, 2.5, .9], [5, 3.8, 1.8], [10, 5.8, 3.2], [20, 9, 5.8], [30, 11.5, 8]]],
  GIBI: ["ginkgo", "ginkgo", .4, [[3, 2.8, 1], [5, 3.6, 1.5], [10, 5.5, 2.6], [20, 8.5, 4.5]]],
  ULMU: ["orme", "orme", .8, [[5, 4.2, 2.6], [10, 6.5, 4.6], [15, 8, 6.2], [20, 9.5, 7.5], [30, 12, 9.5]]],
  QURU: ["chêne rouge", "chene", .6, [[5, 4, 2.2], [10, 6, 3.7], [20, 9, 6.4], [30, 11.5, 8.9]]],
  QUMA: ["chêne à gros fruits", "chene", .45, [[5, 3.8, 2.1], [10, 5.6, 3.5], [20, 8.5, 6], [30, 11, 8.5]]],
  QUPA: ["chêne des marais", "chene", .6, [[5, 4.2, 2], [10, 6.2, 3.4], [20, 9.5, 6]]],
  MALU: ["pommetier Spring Snow", "pommetier", .5, [[5, 3.2, 2.6], [8, 3.9, 3.4], [15, 5, 5], [25, 6, 6.5]]],
  MAPF: ["pommetier Prairifire", "pommetierPourpre", .5, [[5, 3.2, 2.6], [8, 3.9, 3.4], [15, 5, 5], [25, 6, 6.5]]],
  SYRE: ["lilas japonais", "lilas", .5, [[5, 3.2, 2.2], [8, 4, 3], [16, 5.5, 4.8]]],
  POSI: ["peuplier de Simon fastigié", "colonne", .9, [[5, 5, 1.2], [10, 7.5, 1.8], [20, 11, 2.8]]],
  POBA: ["peuplier baumier", "freeman", .9, [[5, 4.5, 1.8], [10, 7, 3]]],
  TICO: ["tilleul à petites feuilles", "tilleul", .6, [[5, 3.8, 2.2], [20, 8.5, 6], [50, 14.5, 10.5], [70, 17, 12.5]]],
  TIAM: ["tilleul d'Amérique", "tilleul", .6, [[5, 4, 2.3], [20, 9, 6.3], [50, 15, 11], [70, 17.5, 13]]],
  OSVI: ["ostryer de Virginie", "ostryer", .35, [[4, 3, 1.6], [5, 3.4, 2], [10, 5, 3.5], [20, 7.5, 6]]],
  CACA: ["charme de Caroline", "ostryer", .35, [[4, 3, 1.6], [10, 5, 3.5]]],
  CACO: ["caryer cordiforme", "frene", .4, [[5, 3.8, 1.8], [10, 5.5, 3]]],
  LIST: ["copalme d'Amérique", "freeman", .6, [[3, 2.8, 1.1], [10, 6, 3.2]]],
  AEHY: ["marronnier", "norvege", .5, [[4, 3, 1.6], [5, 3.4, 2], [10, 5.2, 3.6]]],
  AEOC: ["marronnier jaune", "norvege", .5, [[4, 3, 1.6], [10, 5.2, 3.6]]],
  PRPA: ["cerisier à grappes", "lilas", .5, [[5, 3.5, 2.6], [10, 5, 4]]],
  PHAM: ["phellodendron de l'Amour", "frene", .5, [[5, 3.6, 2.4], [10, 5.5, 4.5], [20, 8, 7.5]]],
  ZESE: ["zelkova", "orme", .6, [[3, 2.8, 1.2], [10, 6, 4]]],
  AMGR: ["amélanchier", "lilas", .4, [[5, 3.5, 2.5], [10, 5, 3.8]]],
  ALGL: ["aulne glutineux", "freeman", .7, [[7, 5, 2.6], [15, 8, 4.5]]],
  PLAC: ["platane Exclamation", "frene", .7, [[4, 3.2, 1.4], [10, 6, 3.5]]],
  COCO: ["noisetier de Byzance", "freeman", .45, [[10, 5.5, 3], [20, 8.5, 5]]],
  PYCA: ["poirier Chanticleer", "freeman", .7, [[5, 4, 1.6], [10, 6, 2.6]]],
  MAGR: ["pommetier Golden Raindrops", "pommetier", .5, [[5, 3.2, 2.2], [8, 3.9, 3], [15, 5, 4.5]]],
  PRVI: ["cerisier de Virginie Schubert", "pommetierPourpre", .5, [[5, 3.5, 2.4], [10, 5, 3.6], [15, 6, 4.8]]],
  PODE: ["peuplier deltoïde Siouxland", "freeman", 1.1, [[5, 4.5, 1.8], [10, 7.5, 3.2]]],
};
const interpole = (tab, d) => {
  if (d <= tab[0][0]) { const k = d / tab[0][0]; return [1.3 + (tab[0][1] - 1.3) * Math.sqrt(k), tab[0][2] * Math.sqrt(k)]; }
  for (let i = 1; i < tab.length; i++) if (d <= tab[i][0]) { const a = tab[i - 1], b = tab[i], t = (d - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  const a = tab[tab.length - 2], b = tab[tab.length - 1], t = Math.min(1.5, (d - b[0]) / (b[0] - a[0])); // au-delà du tableau : ça plafonne doucement
  return [b[1] + (b[1] - a[1]) * t * .5, b[2] + (b[2] - a[2]) * t * .5];
};
// La grosseur du tronc à une date : le DHP mesuré, plus la pousse depuis le relevé. Les deux premières années après la plantation,
// l'arbre s'installe pis pousse à moitié.
const tronc = (a, quand) => {
  const T0 = T[a.c]; let d = a.d, t = a.r;
  while (t < quand - 1e-6) {
    const dt = Math.min(1, quand - t), age = a.p ? t - a.p : 99, k = age < 2 ? .5 : d > 40 ? .6 : d > 20 ? .85 : 1;
    d += T0[2] * k * dt; t += dt;
  }
  return d;
};
const MAINTENANT = 2026.7; // la saison de pousse 2026 est finie
const TUTEURS = [[113.0, -16.4], [113.0, -22.0], [113.1, -10.8], [109.1, -21.3], [122.5, -17.2], [122.4, -23.6], [122.6, -10.8]]; // ville.js, coinBiencourt
const sortie = [], rapport = [];
for (const a of arbres) {
  const T0 = T[a.c]; if (!T0) { console.log("SORTE INCONNUE", a.c); continue; }
  const x = (a.lo + 73.5955) * 78077, z = (45.4575 - a.la) * 111132, q = Trajet.projette(x, z);
  if (q.s < -135 || q.s > 660) continue; // en dehors du bout de Monk qui est dans le jeu
  const d = tronc(a, MAINTENANT), [h, cd] = interpole(T0[3], d); let jeune = a.p >= 2024.5 ? 1 : 0, X = x, Z = z;
  // Le parvis De Biencourt : les jeunes arbres sur leurs tuteurs jaunes, à la place des photos de Lasnier (déc. 2026). La Ville met ceux du parvis
  // à peu près 10 m trop loin de Monk (les arbres « hors rue » sont moins précis) : on les ramène, pis chacun prend le tuteur le plus proche.
  if (/Biencourt/.test(a.rue)) {
    const p = { s: q.s, lat: q.lat + (a.rue === "Parvis De Biencourt" ? 9.5 : 0) };
    let m = null, dm = 2.6; for (const t of TUTEURS) if (!t.pris) { const e = Math.hypot(t[0] - p.s, t[1] - p.lat); if (e < dm) { dm = e; m = t; } }
    if (m) { m.pris = true; const c = Trajet.point(m[0], m[1]); X = c.x; Z = c.z; jeune = 2; } // 2 : les tuteurs sont déjà là (coinBiencourt)
  }
  sortie.push([+X.toFixed(2), +Z.toFixed(2), +h.toFixed(1), +cd.toFixed(1), +d.toFixed(1), T0[1], jeune]);
  rapport.push({ rue: a.rue, s: q.s, lat: q.lat, nom: T0[0], c: a.c, d0: a.d, r: a.r, d, h, cd, jeune, h24: interpole(T0[3], tronc(a, 2024.6))[0], p: a.p });
}
fs.writeFileSync("/home/claude/monk/js/arbres.js",
  "// Les arbres publics le long du trajet, d'après l'inventaire des arbres de la Ville de Montréal (donnees.montreal.ca, licence CC BY 4.0),\n" +
  "// lu le 23 décembre 2026 : la vraie place, la vraie sorte, pis la grosseur du tronc (DHP) mesurée par la Ville.\n" +
  "// La hauteur pis la largeur du feuillage sont calculées d'après la grosseur du tronc astheure (la pousse depuis la mesure),\n" +
  "// avec des courbes de croissance d'arbres de ville par sorte (voir NOTES-RELEVE.md). Fait par releve/arbres/calcule.js.\n" +
  "// [x, z, hauteur (m), largeur du feuillage (m), DHP astheure (cm), allure, tuteurs : 1 = planté depuis l'été 2024, 2 = ceux du parvis De Biencourt]\n" +
  "const ARBRES = [\n" + sortie.map((t) => "  " + JSON.stringify(t) + ",").join("\n") + "\n];\n");
// Le rapport
const parSorte = {}; for (const r of rapport) parSorte[r.nom] = (parSorte[r.nom] || 0) + 1;
console.log(sortie.length, "arbres;", Object.entries(parSorte).sort((a, b) => b[1] - a[1]).map(([n, k]) => n + " " + k).join(", "));
const parRue = {}; for (const r of rapport) parRue[r.rue] = (parRue[r.rue] || 0) + 1; console.log(JSON.stringify(parRue));
console.log("jeunes sur tuteurs :", rapport.filter((r) => r.jeune).length, "| plus haut :", rapport.reduce((m, r) => r.h > m.h ? r : m).nom, rapport.reduce((m, r) => r.h > m.h ? r : m).h.toFixed(1), "m");
fs.writeFileSync(__dirname + "/rapport.json", JSON.stringify(rapport));
