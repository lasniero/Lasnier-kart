"use strict";
// Les façades du boulevard Monk, relevées une par une dans Street View (août 2024) : chaque porte, fenêtre,
// vitrine pis enseigne à sa vraie place, avec ce qu'il y a pour vrai dans les vitres. Rien de générique.
// x : fraction de la largeur de la façade, vue de la rue, de gauche (0) à droite (1). y : mètres à partir du trottoir.

// ---------------------------------------------------------------- ce qu'on voit dans les vitres
// Un contenu = des couches séparées par « + » : "noir+store40+clim", "film60:#ebe5d6+aff:nuage".
const Vitres = (() => {
  const grad = (g, x, y, w, h, a, b) => { const d = g.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, a); d.addColorStop(1, b); g.fillStyle = d; g.fillRect(x, y, w, h); };
  const reflets = (g, w, h, k) => {
    g.save(); g.fillStyle = `rgba(255,255,255,${k})`; const p = Math.max(w, h) * .16;
    g.beginPath(); g.moveTo(w * .08, h); g.lineTo(w * .08 + p, h); g.lineTo(w * .62 + p, 0); g.lineTo(w * .62, 0); g.fill();
    g.globalAlpha = .55; g.beginPath(); g.moveTo(w * .5, h); g.lineTo(w * .5 + p * .4, h); g.lineTo(w * 1.04 + p * .4, 0); g.lineTo(w * 1.04, 0); g.fill(); g.restore();
  };
  const plis = (g, x, y, w, h, col, n) => { g.fillStyle = col; g.fillRect(x, y, w, h); g.strokeStyle = "rgba(0,0,0,.12)"; g.lineWidth = Math.max(1, w / n / 5); for (let i = 1; i < n; i++) { const a = x + (i * w) / n; g.beginPath(); g.moveTo(a, y); g.lineTo(a, y + h); g.stroke(); } };
  const C = {
    noir(g, w, h) { grad(g, 0, 0, w, h, "#3d4a61", "#1d2331"); reflets(g, w, h, .12); },
    clair(g, w, h) { grad(g, 0, 0, w, h, "#9db3cc", "#617691"); reflets(g, w, h, .2); },                  // la vitre reflète le ciel
    dedans(g, w, h, p, a) { grad(g, 0, 0, w, h, a || "#d9dccf", "#8f9389"); g.fillStyle = "rgba(30,32,40,.55)"; g.fillRect(0, h * .72, w, h * .28); reflets(g, w, h, .1); }, // intérieur éclairé (couleur des murs)
    store(g, w, h, p = 100, a) { const k = (h * p) / 100; grad(g, 0, 0, w, k, a || "#f1eee6", a || "#e2ded3"); g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, k - Math.max(2, h * .03), w, Math.max(2, h * .03)); },
    storeB(g, w, h, p = 100) { C.store(g, w, h, p, "#dccbaa"); },
    venitien(g, w, h, p = 100, a) { const k = (h * p) / 100; g.fillStyle = a || "#f2f0ea"; g.fillRect(0, 0, w, k); g.strokeStyle = "rgba(0,0,0,.16)"; g.lineWidth = Math.max(1, h / 64); for (let y = h / 22; y < k; y += h / 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } },
    rideau(g, w, h, p, a) { const c = a || "#f3eee2"; g.fillStyle = c; for (const s of [0, 1]) { g.beginPath(); const x0 = s ? w : 0, x1 = s ? w * .66 : w * .34; g.moveTo(x0, 0); g.lineTo(x1, 0); g.quadraticCurveTo(s ? w * .78 : w * .22, h * .55, x0, h * .92); g.closePath(); g.fill(); } },
    rideaux(g, w, h, p, a) { plis(g, 0, 0, w, h, a || "#efe7d8", Math.max(4, Math.round(w / (h / 8)))); },  // fermés
    voile(g, w, h, p = 100) { g.fillStyle = "rgba(246,244,238,.82)"; g.fillRect(0, 0, w, (h * p) / 100); g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = Math.max(1, w / 40); for (let x = w / 9; x < w; x += w / 9) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w * .02, (h * p) / 100); g.stroke(); } },
    film(g, w, h, p = 100, a) { g.fillStyle = a || "rgba(236,232,220,.93)"; g.fillRect(0, 0, w, (h * p) / 100); },     // pellicule givrée / opaque
    papier(g, w, h, p = 100, a) { g.fillStyle = a || "#f4f1e8"; g.fillRect(0, 0, w, (h * p) / 100); g.fillStyle = "rgba(200,190,160,.7)"; for (const [x, y] of [[0, 0], [w - w * .1, 0], [0, (h * p) / 100 - h * .05], [w - w * .1, (h * p) / 100 - h * .05]]) g.fillRect(x, y, w * .1, h * .05); },
    placard(g, w, h) { g.fillStyle = "#cfae78"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(120,80,40,.25)"; g.lineWidth = Math.max(1, h / 90); for (let y = h * .07; y < h; y += h * .09) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + h * .02, w * .6, y - h * .02, w, y); g.stroke(); } g.strokeStyle = "rgba(90,60,30,.35)"; g.strokeRect(1, 1, w - 2, h - 2); },
    carton(g, w, h, p = 40) { const k = (h * p) / 100; g.fillStyle = "#b98f5e"; g.fillRect(0, h - k, w, k); g.strokeStyle = "rgba(80,50,20,.3)"; g.strokeRect(w * .1, h - k + 2, w * .4, k - 4); },
    noirmat(g, w, h, p = 100, a) { g.fillStyle = a || "#22252c"; g.fillRect(0, 0, w, (h * p) / 100); },
    clim(g, w, h) { const cw = Math.min(w * .8, h * .9), ch = cw * .55, x = (w - cw) / 2, y = h - ch; g.fillStyle = "#e3e5e6"; g.fillRect(x, y, cw, ch); g.strokeStyle = "#9ea4aa"; g.lineWidth = Math.max(1, ch / 14); for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(x + cw * .08, y + (i * ch) / 5); g.lineTo(x + cw * .55, y + (i * ch) / 5); g.stroke(); } g.fillStyle = "#c8ccd0"; g.fillRect(x + cw * .62, y + ch * .15, cw * .3, ch * .7); },
    affiches(g, w, h, n = 3, a) { // des affiches collées dans la vitrine, aux couleurs vues sur la photo
      const cols = (a || "#ffffff,#1e64b4,#e8453c").split(","), R = hasard(cols.join("").length * 31 + n * 7 + w);
      for (let i = 0; i < n; i++) { const aw = w * (.16 + R() * .14), ah = Math.min(h * .4, aw * (1.25 + R() * .3)), x = w * .04 + (i * (w * .92 - aw)) / Math.max(1, n - 1), y = h * (.3 + R() * .35); g.fillStyle = cols[i % cols.length]; g.fillRect(x, y, aw, ah); g.fillStyle = "rgba(255,255,255,.75)"; g.fillRect(x + aw * .1, y + ah * .12, aw * .8, ah * .12); g.fillStyle = "rgba(0,0,0,.25)"; for (let k = 0; k < 3; k++) g.fillRect(x + aw * .12, y + ah * (.45 + k * .14), aw * (.76 - k * .1), ah * .06); }
    },
    ouvert(g, w, h) { const bw = Math.min(w * .5, h * .9), bh = bw * .3, x = w * .08, y = h * .14; g.fillStyle = "#1a1c22"; g.fillRect(x, y, bw, bh); g.strokeStyle = "#ff3b3b"; g.lineWidth = Math.max(1, bh * .08); g.strokeRect(x + bh * .1, y + bh * .1, bw - bh * .2, bh * .8); texteAjuste(g, "OUVERT", x + bw / 2, y + bh / 2, bw * .8, bh * .62, { col: "#ff5a4a", police: "Arial, sans-serif", gras: "700" }); },
    livres(g, w, h) { const R = hasard(w * 3 + h); for (let y = h * .55; y < h * .98; y += h * .15) { g.fillStyle = "#6b5440"; g.fillRect(0, y, w, Math.max(2, h * .02)); for (let x = 2; x < w - 3; ) { const bw = w * (.012 + R() * .018), bh = h * (.08 + R() * .05); g.fillStyle = ["#c0392b", "#2e86c1", "#f4d03f", "#27ae60", "#ecf0f1", "#8e44ad", "#e67e22"][(R() * 7) | 0]; g.fillRect(x, y - bh, bw, bh); x += bw + 1; } } },
    plantes(g, w, h) { const R = hasard(w + h * 5); for (let i = 0; i < Math.max(2, w / (h * .3)); i++) { const x = w * (.08 + R() * .84), y = h * .98, r = h * (.08 + R() * .07); g.fillStyle = "#7a5a3e"; g.fillRect(x - r * .5, y - r * .7, r, r * .7); g.fillStyle = R() < .5 ? "#3f8a32" : "#5aa83c"; g.beginPath(); g.ellipse(x, y - r * 1.2, r * 1.1, r * .9, 0, 0, TAU); g.fill(); } },
    rayons(g, w, h, p, a) { // les tablettes du magasin, vues par la vitrine
      grad(g, 0, 0, w, h, "#e9ecef", "#c9ced4"); const cols = (a || "#2f6fd0,#e8453c,#f2c230,#3fa65a,#ffffff").split(","), R = hasard(w * 7 + h);
      for (let y = h * .18; y < h * .95; y += h * .19) { g.fillStyle = "#9aa1aa"; g.fillRect(0, y, w, Math.max(2, h * .02)); for (let x = 2; x < w - 4; ) { const bw = w * (.025 + R() * .04), bh = h * (.06 + R() * .08); g.fillStyle = cols[(R() * cols.length) | 0]; g.fillRect(x, y - bh, bw, bh); x += bw + 1; } }
      reflets(g, w, h, .16);
    },
  };
  const perso = {};
  // "nom" , "nom60", "nom:#couleur", "nom60:#couleur", "aff:clé"
  function dessine(g, w, h, contenu, detail = false) {
    for (const c of contenu.split("+")) {
      if (c.startsWith("aff:")) { const f = perso[c.slice(4)]; if (f) { g.save(); f(g, w, h); g.restore(); } else console.warn("dessin inconnu", c); continue; }
      const m = /^([a-zA-Z]+)(\d+)?(?::(.+))?$/.exec(c); if (!m || !C[m[1]]) { console.warn("vitre inconnue", c); continue; }
      g.save(); C[m[1]](g, w, h, m[2] ? +m[2] : undefined, m[3]); g.restore();
    }
    if (!detail || contenu.includes("aff:")) return;
    // Reflet du ciel et ombre intérieure du cadre, précalculés dans la tuile.
    const ciel = g.createLinearGradient(0,0,w*.18,h);
    ciel.addColorStop(0,"rgba(143,195,237,.57)");
    ciel.addColorStop(.52,"rgba(156,198,226,.24)");
    ciel.addColorStop(.66,"rgba(41,68,76,.18)");
    ciel.addColorStop(1,"rgba(16,28,33,.37)");
    g.fillStyle=ciel; g.fillRect(0,0,w,h);
    const ombre = g.createLinearGradient(0,0,0,h);
    ombre.addColorStop(0,"rgba(8,17,28,.62)"); ombre.addColorStop(.12,"rgba(8,17,28,0)");
    ombre.addColorStop(.95,"rgba(8,17,28,0)"); ombre.addColorStop(1,"rgba(255,248,225,.18)");
    g.fillStyle=ombre; g.fillRect(0,0,w,h);
    g.strokeStyle="rgba(16,27,37,.6)"; g.lineWidth=4; g.strokeRect(0,0,w,h);
  }
  return { dessine, ajoute(nom, f) { perso[nom] = f; }, perso };
})();

// ---------------------------------------------------------------- petits outils pour écrire les relevés
// Fenêtres d'un étage : rangee(y0, y1, [[x0, x1, contenu], ...], sorte, cadre, o)
const rangee = (y0, y1, xs, sorte, cadre, o) => xs.map(([a, b, c, oo]) => ["fen", a, b, y0, y1, sorte, cadre, c, Object.assign({}, o, oo)]);
// Une fenêtre sous un arc de brique : la fenêtre, le dedans de l'arc (crème) pis l'arc de briques sur champ par-dessus
const arche = (a, z, y0, y1, sorte, cadre, contenu, dedans, brique, fl = .32) => [["fen", a, z, y0, y1, sorte, cadre, contenu], ["arc", a - .005, z + .005, y1 + .07, fl, dedans, brique]];
// Texte simple (lettres plates) dans une case, ajusté, pour les affiches
function ecrit(g, t, cx, cy, w, h, col, o = {}) { texteAjuste(g, t, cx, cy, w, h, Object.assign({ col, police: o.police || "Arial, Helvetica, sans-serif", gras: o.gras || "700" }, o)); }
// Un tag (une signature à la bombe) dans la case x, y, w, h : n lettres griffonnées d'un trait, penchées, qu'on lit pas (on copie pas la
// signature de personne), avec la couleur, la place pis la grandeur du vrai sur les images.
function griffonne(g, x, y, w, h, col, graine, n = 4, ep = .07) {
  const R = hasard(graine), lw = w / n; g.save(); g.strokeStyle = col; g.lineWidth = Math.max(1.4, h * ep); g.lineCap = "round"; g.lineJoin = "round";
  g.translate(x, y); g.transform(1, 0, -.2, 1, h * .2, 0); g.beginPath();
  for (let i = 0; i < n; i++) {
    const x0 = i * lw, k = 3 + ((R() * 3) | 0); g.moveTo(x0 + lw * .1, h * (.72 + R() * .22));
    for (let j = 0; j < k; j++) g.lineTo(x0 + lw * (.08 + .84 * R()), h * (.08 + .84 * R()));
    if (R() < .45) { const r = lw * (.22 + R() * .12); g.moveTo(x0 + lw * .55 + r, h * .5); g.arc(x0 + lw * .55, h * .5, r, 0, Math.PI * 2 * (.6 + R() * .4)); }
  }
  g.stroke();
  if (R() < .7) { g.beginPath(); g.moveTo(w * .04, h * .96); g.quadraticCurveTo(w * .5, h * (1.04 + R() * .1), w * .98, h * .8); g.stroke(); } // le soulignement
  g.restore();
}

// ---------------------------------------------------------------- les dessins dans les vitres (affiches, collants, lettrage)
Vitres.ajoute("nuage5831", (g, w, h) => { // le nuage blanc pis les étoiles collés dans la vitre de gauche du 5831
  g.fillStyle = "#cfe3ef"; g.strokeStyle = "#ffffff"; g.lineWidth = Math.max(2, w * .02);
  g.beginPath(); const cx = w * .42, cy = h * .66, r = w * .13; for (const [dx, dy, k] of [[-1.1, .2, .8], [-.4, -.35, 1], [.5, -.25, .95], [1.15, .2, .75], [0, .35, 1]]) { g.moveTo(cx + dx * r + k * r, cy + dy * r); g.arc(cx + dx * r, cy + dy * r, k * r, 0, TAU); } g.fill(); g.stroke();
  g.fillStyle = "#ffffff"; for (const [x, y, k] of [[.28, .3, 1], [.62, .25, .8], [.75, .42, .7]]) { const s = w * .045 * k; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? s * .45 : s; g.lineTo(w * x + Math.cos(a) * rr, h * y + Math.sin(a) * rr); } g.fill(); }
});
Vitres.ajoute("etoile5831", (g, w, h) => { g.fillStyle = "#4b8fd8"; const s = w * .06; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? s * .45 : s; g.lineTo(w * .7 + Math.cos(a) * rr, h * .22 + Math.sin(a) * rr); } g.fill(); });
Vitres.ajoute("alarme", (g, w, h) => { const s = Math.min(w, h) * .09; g.fillStyle = "#ffffff"; g.fillRect(w * .5 - s, h * .48, s * 2, s * 1.3); g.fillStyle = "#d8323a"; g.fillRect(w * .5 - s * .8, h * .48 + s * .2, s * .7, s * .9); g.fillRect(w * .5 + s * .1, h * .48 + s * .2, s * .7, s * .9); });
Vitres.ajoute("centreEducatifMonk", (g, w, h) => { // l'affiche bleue du coin de la vitre : « Centre éducatif Monk »
  const x = w * .04, y = h * .5, aw = w * .92, ah = h * .46; g.fillStyle = "#cfe6f5"; g.fillRect(x, y, aw, ah); g.fillStyle = "#1e64b4"; g.fillRect(x, y, aw, ah * .34);
  ecrit(g, "CENTRE ÉDUCATIF", x + aw / 2, y + ah * .17, aw * .9, ah * .22, "#ffffff"); ecrit(g, "MONK", x + aw / 2, y + ah * .5, aw * .7, ah * .3, "#1e64b4", { gras: "900" });
  g.fillStyle = "#e8f2f8"; g.fillRect(x + aw * .08, y + ah * .7, aw * .84, ah * .22); g.fillStyle = "#7a9bb5"; for (let i = 0; i < 3; i++) g.fillRect(x + aw * (.12 + i * .28), y + ah * .74, aw * .22, ah * .14);
});
Vitres.ajoute("promoProximed", (g, w, h) => { // l'affiche verte en haut à gauche de la vitrine de la pharmacie
  const x = w * .12, y = h * .08, aw = w * .62, ah = h * .2; g.fillStyle = "#7cc243"; g.fillRect(x, y, aw, ah); g.fillStyle = "#ffffff"; g.fillRect(x + aw * .06, y + ah * .2, aw * .5, ah * .16); g.fillRect(x + aw * .06, y + ah * .5, aw * .38, ah * .12); g.fillStyle = "#3f7d1e"; g.fillRect(x + aw * .66, y + ah * .14, aw * .28, ah * .72);
});

// Les fenêtres à arc de brique (linteau en arc surbaissé, brique sur champ)
const arcs = (els, couleur) => els.map((e) => (e[0] === "fen" ? [...e.slice(0, 8), Object.assign({}, e[8], { arc: couleur })] : e));
Vitres.ajoute("papiersGarderie", (g, w, h) => { // les feuilles blanches collées en haut de la vitrine du 6016 (écriture noire), pis « OUVERTE »
  const f = (x, y, fw, fh, lignes) => { g.fillStyle = "#fbfaf6"; g.fillRect(x, y, fw, fh); g.fillStyle = "#2a2a2a"; for (let i = 0; i < lignes; i++) g.fillRect(x + fw * .08, y + fh * (.18 + i * (.7 / lignes)), fw * (.84 - (i % 2) * .2), fh * .1); };
  f(w * .04, h * .06, w * .25, h * .1, 1); f(w * .04, h * .17, w * .25, h * .1, 1); f(w * .1, h * .28, w * .12, h * .09, 1);
  g.fillStyle = "#fbfaf6"; g.fillRect(w * .53, h * .06, w * .27, h * .1); ecrit(g, "OUVERTE", w * .665, h * .11, w * .25, h * .08, "#2a2a2a");
});
Vitres.ajoute("portrait6030", (g, w, h) => { // l'affiche avec un visage dans la fenêtre du deuxième, à droite
  const x = w * .58, y = h * .18, aw = w * .34, ah = h * .62; g.fillStyle = "#d9dde3"; g.fillRect(x, y, aw, ah); g.fillStyle = "#c79a7c"; g.beginPath(); g.ellipse(x + aw * .5, y + ah * .38, aw * .26, ah * .2, 0, 0, TAU); g.fill();
  g.fillStyle = "#3b3a40"; g.beginPath(); g.ellipse(x + aw * .5, y + ah * .24, aw * .28, ah * .1, 0, 0, TAU); g.fill(); g.fillStyle = "#2f3b52"; g.fillRect(x + aw * .15, y + ah * .62, aw * .7, ah * .38);
});
Vitres.ajoute("bonbons", (g, w, h) => { // les caisses de bois pleines de bonbons sur les tablettes, à gauche de la vitrine
  const R = hasard(77); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = w * (.06 + i * .22), y = h * (.22 + j * .16), bw = w * .18, bh = h * .1; g.fillStyle = "#b08654"; g.fillRect(x, y, bw, bh); g.fillStyle = ["#ff7aa8", "#ffd34d", "#7fd0ff", "#a6e05a", "#ff9a3c"][(R() * 5) | 0]; g.fillRect(x + bw * .08, y + bh * .1, bw * .84, bh * .35); }
});
Vitres.ajoute("candylabsFond", (g, w, h) => { // le comptoir bleu, le gros toutou blanc pis les néons rouges
  g.fillStyle = "#2c4f8f"; g.fillRect(w * .05, h * .58, w * .9, h * .2); g.fillStyle = "#f2f2f2"; g.beginPath(); g.ellipse(w * .45, h * .62, w * .06, h * .18, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(w * .45, h * .4, w * .05, 0, TAU); g.fill();
  g.strokeStyle = "#ff4a4a"; g.lineWidth = Math.max(2, h * .015); g.beginPath(); g.moveTo(w * .78, h * .2); g.lineTo(w * .93, h * .2); g.moveTo(w * .78, h * .27); g.lineTo(w * .9, h * .27); g.stroke();
});
Vitres.ajoute("yuSushi", (g, w, h) => { // les affiches de plats (Yu Sushi) collées dans la vitrine de Chez Ping
  g.fillStyle = "#fbf7ee"; g.fillRect(w * .04, h * .05, w * .92, h * .12); ecrit(g, "YU SUSHI", w * .5, h * .11, w * .8, h * .09, "#c0302a", { gras: "900" });
  const R = hasard(5); for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) { const x = w * (.06 + i * .46), y = h * (.22 + j * .25), bw = w * .42, bh = h * .21; g.fillStyle = "#f6f1e6"; g.fillRect(x, y, bw, bh); g.fillStyle = ["#e8a04a", "#d0503c", "#f0c040", "#7fbf4a", "#c0302a"][(R() * 5) | 0]; g.beginPath(); g.ellipse(x + bw * .5, y + bh * .55, bw * .34, bh * .3, 0, 0, TAU); g.fill(); }
});
Vitres.ajoute("barreaux", (g, w, h) => { g.fillStyle = "#2a2c30"; g.fillRect(0, 0, w, h); g.fillStyle = "#e9eaea"; for (let x = 0; x < w; x += Math.max(4, w / 26)) g.fillRect(x, 0, Math.max(2, w / 70), h); g.fillRect(0, h * .02, w, h * .03); g.fillRect(0, h * .95, w, h * .03); });
Vitres.ajoute("dollariumG", (g, w, h) => { // les affiches du bas de la vitrine de gauche du Dollarium
  const y = h * .5, hh = h * .45, p = [["#3fb36a", "DOLLARIUM"], ["#2b9fe0", ""], ["#7a4fc0", "VENTE AU DÉTAIL"]];
  p.forEach(([c, t], i) => { const x = w * (.02 + i * .33), bw = w * .31; g.fillStyle = c; g.fillRect(x, y, bw, hh); if (t) for (let k = 0; k < (i ? 1 : 4); k++) ecrit(g, i ? (k ? "GROSSISTE" : t) : t, x + bw / 2, y + hh * (i ? .4 : .18 + k * .2), bw * .86, hh * (i ? .2 : .15), "#ffffff"); if (i === 2) ecrit(g, "GROSSISTE", x + bw / 2, y + hh * .65, bw * .8, hh * .18, "#ffffff"); });
});
Vitres.ajoute("dollariumD", (g, w, h) => { // pis celles de droite : rose, jaune-orange, vert
  const y = h * .5, hh = h * .45; [["#e8466a"], ["#f2b33a"], ["#4fb85a"]].forEach(([c], i) => { const x = w * (.02 + i * .33), bw = w * .31; g.fillStyle = c; g.fillRect(x, y, bw, hh); if (i !== 1) for (let k = 0; k < 4; k++) ecrit(g, "DOLLARIUM", x + bw / 2, y + hh * (.18 + k * .2), bw * .86, hh * .15, "#ffffff"); });
});
Vitres.ajoute("boomJs", (g, w, h) => { // l'enseigne de Boom J's : la bande rouge, les photos de poulet, les grosses lettres jaunes
  g.fillStyle = "#151515"; g.fillRect(0, 0, w, h); g.fillStyle = "#c62828"; g.fillRect(w * .2, 0, w * .8, h * .3); ecrit(g, "MEILLEUR POULET JERK EN VILLE", w * .6, h * .15, w * .74, h * .22, "#ffffff");
  g.fillStyle = "#6b3b1f"; g.beginPath(); g.ellipse(w * .1, h * .5, w * .09, h * .38, 0, 0, TAU); g.fill(); g.fillStyle = "#4f8f2a"; g.fillRect(w * .02, h * .2, w * .08, h * .18);
  ecrit(g, "BOOM J'S CUISINE", w * .58, h * .56, w * .74, h * .36, "#f2d21a", { gras: "900" }); ecrit(g, "VILLE-ÉMARD   438-380-6285", w * .6, h * .87, w * .6, h * .16, "#ffffff");
});
Vitres.ajoute("verbeDeVie", (g, w, h) => { // le rond bleu avec « VERBE DE VIE » en blanc (sans le logo)
  const r = Math.min(w, h) * .3, cx = w * .5, cy = h * .45; g.fillStyle = "#ffffff"; g.beginPath(); g.arc(cx, cy, r * 1.06, 0, TAU); g.fill(); g.fillStyle = "#2f63c8"; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
  ecrit(g, "VERBE DE VIE", cx, cy + r * .1, r * 1.7, r * .36, "#ffffff", { gras: "900" }); ecrit(g, "ÉGLISE", cx, cy + r * .5, r * .9, r * .16, "#ffffff");
});
Vitres.ajoute("bouddha", (g, w, h) => { // la grande affiche noir et blanc d'une tête de Bouddha, sur le panneau à droite de Linda T
  g.fillStyle = "#1e1e20"; g.fillRect(0, 0, w, h); g.fillStyle = "#8d8d90"; g.beginPath(); g.ellipse(w * .5, h * .5, w * .3, h * .2, 0, 0, TAU); g.fill();
  g.fillStyle = "#5f5f63"; for (let i = 0; i < 18; i++) { g.beginPath(); g.arc(w * (.28 + (i % 6) * .09), h * (.26 + ((i / 6) | 0) * .04), w * .045, 0, TAU); g.fill(); }
  g.fillStyle = "#3a3a3d"; g.fillRect(w * .32, h * .48, w * .14, h * .02); g.fillRect(w * .54, h * .48, w * .14, h * .02); g.fillRect(w * .46, h * .6, w * .08, h * .02);
});
Vitres.ajoute("lindaT", (g, w, h) => { // le néon « Coiffure » bleu pis le OUVERT rouge, le lettrage blanc
  g.strokeStyle = "#4fc3ff"; g.lineWidth = Math.max(2, h * .012); g.font = `italic 700 ${Math.round(h * .08)}px Arial`; g.textAlign = "center"; g.strokeText("Coiffure", w * .35, h * .24);
  g.fillStyle = "#ff3b3b"; g.font = `700 ${Math.round(h * .06)}px Arial`; g.fillText("OUVERT", w * .7, h * .14); g.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 4; i++) g.fillRect(w * .15, h * (.4 + i * .06), w * .5, h * .018);
});
Vitres.ajoute("instacrispy", (g, w, h) => { // les affiches de l'Instacrispy : Kushikatsu, Brochettes Frites, 东北炸串, les photos de brochettes
  const col = (x, t, c) => { g.fillStyle = "#1a1a1a"; g.fillRect(x, h * .08, w * .12, h * .86); g.save(); g.translate(x + w * .06, h * .5); g.rotate(Math.PI / 2); texteAjuste(g, t, 0, 0, h * .8, w * .09, { col: c, police: "Arial, sans-serif", gras: "700" }); g.restore(); };
  col(w * .02, "Kushikatsu", "#ffffff"); col(w * .36, "Brochettes Frites", "#ffffff"); g.fillStyle = "#1a1a1a"; g.fillRect(w * .6, h * .08, w * .1, h * .86); ["东", "北", "炸", "串"].forEach((t, i) => ecrit(g, t, w * .65, h * (.2 + i * .2), w * .08, h * .14, "#ffffff"));
  const R = hasard(9); for (let i = 0; i < 10; i++) { g.fillStyle = ["#e8a04a", "#c0602a", "#f0c040", "#d04030"][(R() * 4) | 0]; g.fillRect(w * (.16 + (i % 2) * .08 + (i > 5 ? .58 : 0)), h * (.2 + ((i % 6) / 2 | 0) * .22), w * .06, h * .16); }
});
Vitres.ajoute("aLouer", (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.strokeStyle = "#d03030"; g.lineWidth = Math.max(2, w * .03); g.strokeRect(2, 2, w - 4, h - 4); ecrit(g, "À LOUER", w * .62, h * .5, w * .6, h * .3, "#d03030", { gras: "900" }); g.fillStyle = "#3b5fc4"; g.beginPath(); g.arc(w * .2, h * .5, Math.min(w, h) * .25, 0, TAU); g.fill(); });
Vitres.ajoute("spooks", (g, w, h) => { // le lettrage blanc « SPOOKS & SPANKS » sur la vitre foncée, pis le collant rond
  ["SPO", "OKS", "&", "SPA", "NKS"].forEach((t, i) => ecrit(g, t, w * .6, h * (.14 + i * .16), w * .7, h * .14, "#f4f4f2", { gras: "900" }));
  g.fillStyle = "#2a2a2a"; g.beginPath(); g.arc(w * .2, h * .45, w * .12, 0, TAU); g.fill(); g.strokeStyle = "#e8e8e8"; g.lineWidth = 2; g.stroke();
});
Vitres.ajoute("bieresImportees", (g, w, h) => { const x = w * .06, y = h * .4, aw = w * .88, ah = h * .55; g.fillStyle = "#151a2c"; g.fillRect(x, y, aw, ah); ecrit(g, "LA DESTINATION", x + aw / 2, y + ah * .1, aw * .9, ah * .1, "#ffffff"); ecrit(g, "DES BIÈRES IMPORTÉES", x + aw / 2, y + ah * .22, aw * .9, ah * .1, "#ffffff");
  const R = hasard(3); for (let i = 0; i < 12; i++) { g.fillStyle = ["#c0392b", "#f4d03f", "#2e86c1", "#27ae60", "#ecf0f1"][(R() * 5) | 0]; g.fillRect(x + aw * (.05 + (i % 6) * .15), y + ah * (.38 + ((i / 6) | 0) * .3), aw * .1, ah * .24); } });
Vitres.ajoute("depanneurD", (g, w, h) => { // la vitrine de droite : les barreaux blancs en dedans, les bandes bleues PEPSI de chaque bord, le OUVERT, les affiches
  g.fillStyle = "#1f4fa8"; g.fillRect(0, 0, w * .07, h); g.fillRect(w * .93, 0, w * .07, h); for (const x of [w * .035, w * .965]) { g.save(); g.translate(x, h * .4); g.rotate(Math.PI / 2); texteAjuste(g, "PEPSI", 0, 0, h * .3, w * .05, { col: "#ffffff", police: "Arial, sans-serif", gras: "900" }); g.restore(); }
  g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = Math.max(1, w * .006); for (let x = w * .1; x < w * .9; x += w * .04) { g.beginPath(); g.moveTo(x, h * .05); g.lineTo(x, h * .45); g.stroke(); }
  g.fillStyle = "#ff3b3b"; g.font = `700 ${Math.round(h * .06)}px Arial`; g.textAlign = "center"; g.fillText("OUVERT", w * .72, h * .2);
  [["#ffffff", .12, .58, "ARTICLES POUR VAPOTEURS"], ["#f2d58a", .4, .5, ""], ["#dfe8f2", .66, .55, ""], ["#3b6fd8", .8, .6, ""]].forEach(([c, x, y, t]) => { g.fillStyle = c; g.fillRect(w * x, h * y, w * .16, h * .32); if (t) ecrit(g, t, w * (x + .08), h * (y + .16), w * .14, h * .2, "#222222"); });
});
Vitres.ajoute("fishing", (g, w, h) => { const R = hasard(21); for (let i = 0; i < 6; i++) { const x = w * (.05 + (i % 3) * .31), y = h * (.12 + ((i / 3) | 0) * .4), aw = w * .26, ah = h * .34; g.fillStyle = ["#3a8fd0", "#e8e4d8", "#5aa04a", "#f2c230"][(R() * 4) | 0]; g.fillRect(x, y, aw, ah); g.fillStyle = "#6b7c8f"; g.beginPath(); g.ellipse(x + aw * .5, y + ah * .55, aw * .35, ah * .12, 0, 0, TAU); g.fill(); } });
// 5975 boul. Monk, la lunetterie Les Binocles (Street View de nov. 2022) : les présentoirs de lunettes dans la vitrine, des tiges
// verticales avec des montures accrochées une par-dessus l'autre. (Le logo, on le redessine pas.)
Vitres.ajoute("binocles5975", (g, w, h) => {
  const R = hasard(5975), cols = ["#1c1c20", "#6b4226", "#c9a46a", "#2c3e8c", "#9a9aa2", "#8c2f39"];
  for (let i = 0; i < 6; i++) {
    const x = w * (.1 + i * .16), r = w * .021; g.fillStyle = "rgba(225,225,230,.5)"; g.fillRect(x - 1, h * .28, 2, h * .66);
    for (let j = 0; j < 4; j++) { const y = h * (.36 + j * .15); g.strokeStyle = cols[(R() * cols.length) | 0]; g.lineWidth = Math.max(1.5, r * .4); g.beginPath(); g.arc(x - r * 1.15, y, r, 0, Math.PI * 2); g.moveTo(x + r * 2.15, y); g.arc(x + r * 1.15, y, r, 0, Math.PI * 2); g.moveTo(x - r * .15, y - r * .2); g.lineTo(x + r * .15, y - r * .2); g.stroke(); }
  }
});
Vitres.ajoute("pouletFouAuvent", (g, w, h) => { g.fillStyle = "#2f7fd0"; g.fillRect(0, 0, w, h); g.fillStyle = "#e86a2a"; g.fillRect(0, h * .72, w, h * .28); g.fillStyle = "#5fb04a"; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(w * (i / 6), h * .72); g.lineTo(w * (i / 6 + .06), h * .3); g.lineTo(w * (i / 6 + .12), h * .72); g.fill(); } });
Vitres.ajoute("tel6017", (g, w, h) => ecrit(g, "438 928-3690", w * .5, h * .5, w * .8, h * .6, "#d8b850"));
Vitres.ajoute("ongleSpa", (g, w, h) => { g.strokeStyle = "#3fe06a"; g.lineWidth = Math.max(2, h * .012); g.font = `700 ${Math.round(h * .08)}px Arial`; g.textAlign = "left"; g.strokeText("NEW", w * .05, h * .2); g.strokeStyle = "#ff3b3b"; g.strokeText("ARRIVAL", w * .38, h * .2);
  ecrit(g, "ONGLE SPA MIMI", w * .5, h * .34, w * .8, h * .07, "#d8b850", { police: "Georgia, serif", gras: "400" }); g.fillStyle = "#3f8a32"; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(w * (.12 + i * .15), h * .62, w * .05, h * .07, 0, 0, TAU); g.fill(); } g.fillStyle = "#d8b850"; g.fillRect(w * .05, h * .86, w * .9, h * .1); });
Vitres.ajoute("cartesAffaires", (g, w, h) => { // le néon rouge « CARTES D'AFFAIRES », le bonhomme sourire jaune, les affiches
  g.strokeStyle = "#ff3030"; g.lineWidth = Math.max(2, h * .012); g.font = `700 ${Math.round(h * .09)}px Arial`; g.textAlign = "center"; g.strokeText("CARTES", w * .32, h * .18); g.strokeText("D'AFFAIRES", w * .32, h * .32);
  g.fillStyle = "#f6d232"; g.beginPath(); g.arc(w * .2, h * .62, h * .1, 0, TAU); g.fill(); g.fillStyle = "#222"; g.beginPath(); g.arc(w * .17, h * .59, h * .015, 0, TAU); g.arc(w * .23, h * .59, h * .015, 0, TAU); g.fill(); g.strokeStyle = "#222"; g.lineWidth = Math.max(1, h * .012); g.beginPath(); g.arc(w * .2, h * .62, h * .06, .3, Math.PI - .3); g.stroke();
  const R = hasard(33); for (let i = 0; i < 5; i++) { g.fillStyle = ["#ffffff", "#f2d58a", "#3f6fb0", "#e8453c"][(R() * 4) | 0]; g.fillRect(w * (.45 + (i % 3) * .17), h * (.45 + ((i / 3) | 0) * .22), w * .14, h * .18); }
});
Vitres.ajoute("h2oHaut", (g, w, h) => { // la bande noire du haut des vitrines du H2O MMA avec les disciplines
  g.fillStyle = "#121216"; g.fillRect(0, 0, w, h); const t = ["BOOT CAMP", "CROSS TRAINING", "KICKBOXING", "", "MMA", "YOGA", "MUSCULATION · CARDIO", "H2OMMA.COM", "H2O"];
  t.forEach((x, i) => { if (!x) return; const cx = w * ((i + .5) / t.length); if (i >= 7) { g.fillStyle = "#1f5fc0"; g.fillRect(cx - w / t.length / 2 + 2, 2, w / t.length - 4, h - 4); } ecrit(g, x, cx, h * .5, (w / t.length) * .9, h * .55, "#ffffff", { gras: "900" }); });
});
Vitres.ajoute("h2oBas", (g, w, h) => { // le givré blanc avec la ligne bleue; à droite les deux affiches de combattants
  g.fillStyle = "rgba(236,238,240,.94)"; g.fillRect(0, h * .05, w, h * .95); g.fillStyle = "#1f5fc0"; g.fillRect(0, h * .45, w, h * .06);
  for (const x of [.8, .92]) { g.fillStyle = "#2b6fd0"; g.fillRect(w * (x - .055), h * .06, w * .11, h * .9); g.fillStyle = "#f2f2f2"; g.beginPath(); g.arc(w * x, h * .3, w * .016, 0, TAU); g.fill(); g.fillRect(w * (x - .018), h * .36, w * .036, h * .3); g.fillRect(w * (x - .045), h * .4, w * .09, h * .05); g.fillRect(w * (x - .02), h * .66, w * .015, h * .25); g.fillRect(w * (x + .005), h * .66, w * .015, h * .25); }
});
Vitres.ajoute("trouvailles", (g, w, h) => { // la pancarte bleue avec le téléphone, l'affiche « SLUSH », les tablettes
  g.fillStyle = "#f4f6fa"; g.fillRect(w * .02, h * .05, w * .14, h * .9); g.fillStyle = "#2f5fb0"; for (let i = 0; i < 9; i++) g.fillRect(w * .04, h * (.2 + i * .06), w * .1, h * .025); ecrit(g, "438", w * .09, h * .82, w * .12, h * .06, "#2f5fb0"); ecrit(g, "380-4181", w * .09, h * .89, w * .13, h * .06, "#2f5fb0");
  g.fillStyle = "#3f8fd0"; g.fillRect(w * .2, h * .55, w * .12, h * .35); ecrit(g, "SLUSH", w * .26, h * .62, w * .1, h * .07, "#ffffff");
  const R = hasard(44); for (let i = 0; i < 18; i++) { g.fillStyle = ["#e8453c", "#f2c230", "#5aa04a", "#9b59b6", "#ecf0f1"][(R() * 5) | 0]; g.fillRect(w * (.38 + R() * .55), h * (.3 + R() * .5), w * .05, h * .08); }
});
Vitres.ajoute("ferme", (g, w, h) => ecrit(g, "FERMÉ", w * .5, h * .3, w * .7, h * .07, "#1a1a1a", { gras: "900" }));
Vitres.ajoute("lignesBlanches", (g, w, h) => { g.fillStyle = "#ffffff"; for (let i = 0; i < 4; i++) g.fillRect(w * .1, h * (.2 + i * .17), w * .8, h * .06); });
Vitres.ajoute("blocsVerre", (g, w, h) => { g.fillStyle = "#cfd8de"; g.fillRect(0, 0, w, h); g.strokeStyle = "#9aa8b2"; g.lineWidth = 2; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo((w * i) / 4, 0); g.lineTo((w * i) / 4, h); g.moveTo(0, (h * i) / 4); g.lineTo(w, (h * i) / 4); g.stroke(); } });
Vitres.ajoute("primeTime", (g, w, h) => { g.fillStyle = "rgba(240,240,238,.92)"; g.fillRect(0, 0, w, h); g.fillStyle = "#c62828"; for (let i = 0; i < 5; i++) g.fillRect(w * .15, h * (.2 + i * .1), w * (.5 + (i % 2) * .2), h * .03); g.fillRect(w * .1, h * .72, w * .8, h * .035); });
Vitres.ajoute("coiffureModeles", (g, w, h) => { const R = hasard(61); for (let i = 0; i < 6; i++) { const x = w * (.04 + (i % 3) * .32), y = h * (.08 + ((i / 3) | 0) * .45), aw = w * .27, ah = h * .38; g.fillStyle = ["#e8e2d8", "#cfd8e2", "#f2d8c8"][(R() * 3) | 0]; g.fillRect(x, y, aw, ah); g.fillStyle = ["#3a2a20", "#8a5a30", "#c8a060", "#1a1a1a"][(R() * 4) | 0]; g.beginPath(); g.ellipse(x + aw * .5, y + ah * .4, aw * .3, ah * .3, 0, 0, TAU); g.fill(); g.fillStyle = "#e8c0a0"; g.beginPath(); g.ellipse(x + aw * .5, y + ah * .5, aw * .18, ah * .2, 0, 0, TAU); g.fill(); } });
Vitres.ajoute("soupeMission", (g, w, h) => { ecrit(g, "SOUPE POPULAIRE", w * .5, h * .16, w * .7, h * .06, "#ffffff"); ecrit(g, "MISSION", w * .5, h * .27, w * .8, h * .13, "#ffffff", { gras: "900" }); ecrit(g, "Au nom de l'amour", w * .5, h * .4, w * .8, h * .08, "#ffffff", { police: "Georgia, serif", gras: "400" }); });
// Les tags sur la porte verte à côté de la Soupe populaire (Street View, août 2024) : en haut, du blanc, un mauve pis un vert-jaune;
// en bas, du blanc pis une grosse boucle vert-jaune. Chaque tag à sa place pis à sa grandeur, griffonné (pas copié).
Vitres.ajoute("tagsPorteSoupe", (g, w, h) => {
  const B = "#f2f3ee", M = "#b993c6", J = "#c9d86a";
  for (const [x0, x1, y0, y1, col, n, gr] of [[.35, .88, .04, .13, B, 4, 41], [.1, .9, .13, .24, B, 6, 42], [.1, .6, .2, .26, M, 4, 43], [.55, .95, .26, .4, J, 3, 44],
    [.1, .75, .37, .45, B, 5, 45], [.15, .6, .55, .62, B, 4, 46], [.65, .92, .5, .62, B, 2, 47], [.15, .78, .61, .79, J, 3, 48]])
    griffonne(g, x0 * w, y0 * h, (x1 - x0) * w, (y1 - y0) * h, col, gr, n, Math.max(.07, 5.5 / ((y1 - y0) * h)));
});
// ---------------------------------------------------------------- les vraies photos (avec la permission des personnes)
// La vitre du milieu de l'AirMax : l'affiche avec la propriétaire de la compagnie (la sœur de Lasnier, qui a donné sa permission, déc. 2026),
// redressée à partir de la photo de Lasnier. Chaque photo a sa case de 256 x 512 dans une feuille à part.
const PHOTOS = {
  airmaxFille: "data:image/jpeg;base64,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",
  // La face gravée du monument aux morts du parc Garneau, redressée à partir de la photo d'Éric (déc. 2026), en gris.
  monumentGarneau: "data:image/jpeg;base64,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",
};
const Photos = {
  noms: Object.keys(PHOTOS), W: 512, H: 512, t: null,
  texture() {
    if (this.t) return this.t;
    const [c, g] = toile(this.W, this.H); g.fillStyle = "#9fb2c0"; g.fillRect(0, 0, this.W, this.H);
    const t = (this.t = textureDe(c, false, 8));
    if (typeof Image !== "undefined") this.noms.forEach((nom, i) => { const im = new Image(); im.onload = () => { g.drawImage(im, i * 256, 0, 256, 512); t.needsUpdate = true; }; im.src = PHOTOS[nom]; });
    return t;
  },
  uv(nom) { const i = Math.max(0, this.noms.indexOf(nom)); return [(i * 256 + 1) / this.W, 1 / this.H, (i * 256 + 255) / this.W, 511 / this.H]; },
};
// AirMax (6085-6087), d'après la photo de Lasnier (déc. 2026) : l'enseigne est enlevée, il reste juste la trace pâle de l'ancien rond pis des lettres
Vitres.ajoute("fantomeAirmax", (g, w, h) => {
  const k = "rgba(118,108,98,.26)"; g.strokeStyle = k; g.lineWidth = Math.max(2, h * .05); g.beginPath(); g.arc(h * .55, h * .48, h * .4, 0, TAU); g.stroke();
  ecrit(g, "AirMax", w * .58, h * .66, w * .66, h * .46, k, { gras: "900" });
});
const vague = (g, w, h, y, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * y); for (let i = 0; i <= 8; i++) g.lineTo(w * i / 8, h * (y + Math.sin(i * 1.3) * .02)); g.lineTo(w, h); g.closePath(); g.fill(); };
const vitreReflet = (g, w, h, y0, y1, c0, c1) => { const d = g.createLinearGradient(0, h * y0, w, h * y1); d.addColorStop(0, c0); d.addColorStop(1, c1); g.fillStyle = d; g.fillRect(0, h * y0, w, h * (y1 - y0)); };
Vitres.ajoute("airmaxG", (g, w, h) => { // la petite vitre du coin : les heures d'ouverture collées, la vague bleue en bas
  vitreReflet(g, w, h, 0, .29, "#a9bccb", "#cdd8e0"); vitreReflet(g, w, h, .29, 1, "#7d93a4", "#a3b5c2"); vague(g, w, h, .83, "#4fc3f0");
  g.fillStyle = "#30353d"; g.fillRect(w * .3, h * .63, w * .38, h * .13); g.strokeStyle = "#ffffff"; g.lineWidth = 1; g.strokeRect(w * .3, h * .63, w * .38, h * .13);
  ["lundi au vendredi", "8h à 17h", "samedi", "11 à 14h", "fermé de midi à 13h"].forEach((t, i) => ecrit(g, t, w * .49, h * (.645 + i * .024), w * .34, h * .02, "#ffffff", { gras: "400" }));
});
Vitres.ajoute("airmax1", (g, w, h) => { // « Parce qu'au Québec, » en haut; en bas le lettrage blanc, le téléphone, le site, deux fournaises, la vague bleue
  vitreReflet(g, w, h, 0, .29, "#8ea3b4", "#b8c7d2"); vitreReflet(g, w, h, .29, 1, "#6c8192", "#93a7b6");
  ecrit(g, "Parce qu'au Québec,", w / 2, h * .17, w * .9, h * .06, "#ffffff", { gras: "400" });
  ecrit(g, "Climatisation Géothermie", w / 2, h * .38, w * .88, h * .045, "#ffffff", { gras: "400" }); ecrit(g, "Thermopompe Chauffage", w / 2, h * .43, w * .84, h * .045, "#ffffff", { gras: "400" });
  ecrit(g, "514-732-6177", w / 2, h * .5, w * .7, h * .055, "#ffffff"); ecrit(g, "www.Air-max.ca", w / 2, h * .56, w * .7, h * .045, "#ffffff");
  vague(g, w, h, .82, "#4fc3f0");
  g.fillStyle = "#4a2a30"; g.fillRect(w * .16, h * .66, w * .3, h * .33); g.fillStyle = "#7a3e48"; g.fillRect(w * .52, h * .68, w * .36, h * .3);
  g.strokeStyle = "#5c2c34"; g.lineWidth = 1; for (let i = 1; i < 9; i++) { g.beginPath(); g.moveTo(w * (.52 + i * .04), h * .7); g.lineTo(w * (.52 + i * .04), h * .96); g.stroke(); }
});
Vitres.ajoute("airmax2", (g, w, h) => { g.fillStyle = "#9fb2c0"; g.fillRect(0, 0, w, h); }); // couverte par la vraie photo (Photos.airmaxFille)
Vitres.ajoute("airmax3", (g, w, h) => { // « ...mais l'été y fait chaud! » en rouge; en bas les climatiseurs blancs sur le bleu (pas de marque)
  g.fillStyle = "#bfe6f7"; g.fillRect(0, 0, w, h * .29); ecrit(g, "...mais l'été y fait chaud!", w / 2, h * .17, w * .92, h * .06, "#d8282a", { gras: "italic 700" });
  g.fillStyle = "#2f9fe0"; g.fillRect(0, h * .29, w, h * .71);
  g.fillStyle = "#f4f5f6"; g.fillRect(w * .45, h * .38, w * .5, h * .2); g.strokeStyle = "#9aa3ab"; g.lineWidth = 1; g.beginPath(); g.arc(w * .62, h * .48, h * .07, 0, TAU); g.stroke();
  g.fillStyle = "#f4f5f6"; g.fillRect(w * .05, h * .63, w * .85, h * .1); g.fillStyle = "#1f2226"; g.fillRect(0, h * .78, w * .62, h * .1); g.fillStyle = "#f4f5f6"; g.fillRect(w * .03, h * .8, w * .56, h * .03);
});
Vitres.ajoute("porteAirmax87", (g, w, h) => { vitreReflet(g, w, h, 0, .48, "#8ea3b3", "#b5c4cf"); g.fillStyle = "#f4f5f6"; g.fillRect(w * .06, h * .02, w * .22, h * .07); vague(g, w, h, .48, "#4fc3f0"); g.fillStyle = "#c9cdd2"; g.fillRect(0, h * .7, w, h * .3); });
Vitres.ajoute("porteAirmax85", (g, w, h) => { vitreReflet(g, w, h, 0, .72, "#7d93a4", "#b3c2cd"); g.fillStyle = "#c9cdd2"; g.fillRect(0, h * .72, w, h * .28); });
Vitres.ajoute("n6087", (g, w, h) => { vitreReflet(g, w, h, 0, 1, "#9db1c1", "#c6d3dc"); ecrit(g, "6087", w * .42, h * .55, w * .6, h * .6, "#1f3a6b", { gras: "900" }); });
Vitres.ajoute("n6085", (g, w, h) => { vitreReflet(g, w, h, 0, 1, "#9db1c1", "#c6d3dc"); ecrit(g, "6085", w * .5, h * .55, w * .7, h * .6, "#1f3a6b", { gras: "900" }); });
Vitres.ajoute("mosaique", (g, w, h) => { // les vitres en petits carreaux de verre gris-vert du temple
  const R = hasard(12); for (let y = 0; y < h; y += h / 14) for (let x = 0; x < w; x += w / 10) { const v = 120 + R() * 50 | 0; g.fillStyle = `rgb(${v - 10},${v + 4},${v})`; g.fillRect(x + 1, y + 1, w / 10 - 2, h / 14 - 2); } });
Vitres.ajoute("yoga", (g, w, h) => { const x = w * .35, y = h * .25, aw = w * .3, ah = h * .5; g.fillStyle = "#f4e8f0"; g.fillRect(x, y, aw, ah); ecrit(g, "Yoga", x + aw / 2, y + ah * .15, aw * .8, ah * .14, "#3a6fb0", { police: "Georgia, serif" }); g.fillStyle = "#e8a0b8"; g.beginPath(); g.ellipse(x + aw * .5, y + ah * .6, aw * .2, ah * .25, 0, 0, TAU); g.fill(); });
Vitres.ajoute("vallieres", (g, w, h) => { const R = hasard(19); for (let i = 0; i < 16; i++) { g.fillStyle = R() < .6 ? "#2f6fd0" : "#ffffff"; g.fillRect(w * (.04 + (i % 6) * .16), h * (.08 + ((i / 6) | 0) * .3), w * .1, h * .2); g.fillStyle = "#ffffff"; g.fillRect(w * (.05 + (i % 6) * .16), h * (.12 + ((i / 6) | 0) * .3), w * .08, h * .03); } });
Vitres.ajoute("boutique6245", (g, w, h) => { const R = hasard(8); g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 1; for (let i = 0; i < 14; i++) { const x = w * (.05 + R() * .9), y = h * (.05 + R() * .35); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, y); g.stroke(); g.fillStyle = ["#f2f2f2", "#9fc4e8", "#e8c0d0", "#f2d58a"][(R() * 4) | 0]; g.beginPath(); g.arc(x, y, w * .015, 0, TAU); g.fill(); } g.fillStyle = "rgba(255,255,255,.6)"; g.fillRect(w * .1, h * .6, w * .8, h * .08); });
Vitres.ajoute("umai", (g, w, h) => { ecrit(g, "UMAI", w * .5, h * .2, w * .7, h * .12, "#ffffff", { gras: "400" }); ecrit(g, "SUSHI & POKÉ", w * .5, h * .29, w * .6, h * .05, "#ffffff", { gras: "400" });
  const R = hasard(14); for (let i = 0; i < 8; i++) { g.fillStyle = "#f6f2e8"; g.fillRect(w * (.08 + (i % 4) * .22), h * (.38 + ((i / 4) | 0) * .18), w * .18, h * .15); }
  g.fillStyle = "#ff3b3b"; g.font = `700 ${Math.round(h * .05)}px Arial`; g.textAlign = "center"; g.fillText("OUVERT", w * .7, h * .78); });
Vitres.ajoute("denturo", (g, w, h) => { ecrit(g, "6269", w * .5, h * .12, w * .4, h * .1, "#ffffff"); g.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 3; i++) g.fillRect(w * .2, h * (.25 + i * .07), w * .6, h * .03); });
Vitres.ajoute("gatalEnseigne", (g, w, h) => { // les lattes verticales brun-gris, un octogone turquoise à chaque bout, le nom en blanc
  g.fillStyle = "rgba(0,0,0,.22)"; for (let x = 0; x < w; x += h * .09) g.fillRect(x, 0, Math.max(1, h * .02), h);
  const oct = (cx) => { const r = h * .4; g.fillStyle = "#4fb3ad"; g.strokeStyle = "#e8f4f2"; g.lineWidth = Math.max(1, h * .03); g.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + (i * Math.PI) / 4; g.lineTo(cx + Math.cos(a) * r, h / 2 + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); };
  oct(h * .55); oct(w - h * .55); ecrit(g, "DEPANNEUR GATAL", w / 2, h * .52, w - h * 2.6, h * .6, "#ffffff", { gras: "400" });
});
Vitres.ajoute("gatalBleue", (g, w, h) => { const x = w * .05, y = h * .62, aw = w * .62, ah = h * .33; g.fillStyle = "#3f7fd0"; g.fillRect(x, y, aw, ah); g.strokeStyle = "#ffffff"; g.lineWidth = Math.max(1, aw * .03); g.beginPath(); g.arc(x + aw * .5, y + ah * .45, ah * .25, 0, TAU); g.stroke(); });
Vitres.ajoute("biereVin", (g, w, h) => { const x = w * .1, y = h * .06, aw = w * .8, ah = h * .12; g.fillStyle = "#f4f2ee"; g.fillRect(x, y, aw, ah); ecrit(g, "BIÈRE-VIN", x + aw / 2, y + ah / 2, aw * .9, ah * .8, "#d0302a");
  const bx = w * .05, by = h * .74, bw = w * .9, bh = h * .2; g.fillStyle = "#2f6fd0"; g.fillRect(bx, by, bw, bh); g.fillStyle = "#f4f4f2"; g.fillRect(bx + bw * .1, by + bh * .15, bw * .8, bh * .7); });
Vitres.ajoute("liquidation", (g, w, h) => { const aw = w * .62, ah = h * .2, x = (w - aw) / 2, y = h * .76; g.fillStyle = "#ffffff"; g.fillRect(x, y, aw, ah);
  ecrit(g, "LIQUIDATION", x + aw / 2, y + ah * .2, aw * .9, ah * .3, "#d8344a"); ecrit(g, "D'INVENTAIRE", x + aw / 2, y + ah * .5, aw * .9, ah * .26, "#d8344a"); ecrit(g, "50%", x + aw * .75, y + ah * .8, aw * .4, ah * .28, "#1d1e21"); });
Vitres.ajoute("physioEnseigne", (g, w, h) => { g.fillStyle = "#8fd15a"; g.fillRect(0, h * .8, w, h * .05); g.fillStyle = "#ffffff"; g.fillRect(0, h * .87, w, h * .03);
  ecrit(g, "Physiothérapie", w * .5, h * .3, w * .2, h * .32, "#ffffff", { gras: "italic 700" }); ecrit(g, "Solution Active", w * .5, h * .58, w * .15, h * .22, "#8fd15a", { gras: "italic 700" }); });
Vitres.ajoute("lettragePhysio", (g, w, h) => { g.fillStyle = "rgba(255,255,255,.75)"; for (const [x, y, l] of [[.12, .28, .22], [.12, .33, .16], [.45, .3, .2], [.45, .35, .14], [.72, .29, .18], [.72, .34, .2]]) g.fillRect(w * x, h * y, w * l, Math.max(2, h * .018)); });
Vitres.ajoute("vallieresAuvent", (g, w, h) => { ecrit(g, "J.M.Vallières", w * .55, h * .45, w * .5, h * .55, "rgba(245,236,214,.85)", { police: "'Snell Roundhand', 'Brush Script MT', 'Segoe Script', cursive", gras: "400" }); });
// Les vitres du Subway, d'après Street View (août 2024), sans aucun logo : l'intérieur foncé du resto (les néons au plafond, les tables,
// les chaises de métal à pattes en A) pis ce qui est collé dans chaque vitre, à sa place. Les pancartes électorales sont sur le poteau
// du feu, dehors : pas dans la vitrine. Les rayures rouges pis le char qu'on voit dans certaines vitres, c'est des reflets : pas dessinés.
const restoDedans = (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, "#5a5550"); d.addColorStop(.5, "#3b3a3e"); d.addColorStop(1, "#47423d"); g.fillStyle = d; g.fillRect(0, 0, w, h);
  g.fillStyle = "#f3e7c0"; for (let x = w * .1; x < w; x += w * .45) g.fillRect(x, h * .035, w * .2, Math.max(1, h * .012)); // les néons au plafond
  g.fillStyle = "rgba(205,210,218,.11)"; g.beginPath(); g.moveTo(w * .15, 0); g.lineTo(w * .5, 0); g.lineTo(w * .1, h); g.lineTo(0, h); g.lineTo(0, h * .35); g.fill(); }; // un reflet sur la vitre
const chaisesA = (g, w, h, xs) => { for (const x of xs) { g.strokeStyle = "#a9adb2"; g.lineWidth = Math.max(1, w * .025); g.beginPath(); g.moveTo(w * (x - .07), h * .97); g.lineTo(w * x, h * .81); g.lineTo(w * (x + .07), h * .97); g.stroke(); g.fillStyle = "#6b6f75"; g.fillRect(w * (x - .08), h * .8, w * .16, Math.max(1, h * .014)); g.fillRect(w * (x + .06), h * .7, w * .02, h * .1); } };
const tableResto = (g, w, h, x0, x1) => { g.fillStyle = "#8a7966"; g.fillRect(w * x0, h * .755, w * (x1 - x0), Math.max(2, h * .018)); g.fillStyle = "#55575c"; g.fillRect(w * ((x0 + x1) / 2 - .02), h * .77, w * .04, h * .2); };
const lignesTxt = (g, x, y, w, n, ep, pas, col) => { g.fillStyle = col; for (let i = 0; i < n; i++) g.fillRect(x + (i % 2 ? w * .08 : 0), y + i * pas, w * (i % 2 ? .84 : 1), ep); }; // du petit texte qu'on peut pas lire de la rue
const rouleau = (g, x, y, l, e, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = "#d9b27a"; g.beginPath(); g.ellipse(0, 0, l / 2, e / 2, 0, 0, TAU); g.fill(); g.fillStyle = "#c08f52"; g.fillRect(-l * .3, -e * .08, l * .6, e * .16); g.fillStyle = "#6fae45"; g.fillRect(l * .36, -e * .3, l * .1, e * .6); g.restore(); }; // un wrap roulé
// Monk, la vitrine à gauche de la porte (deux carreaux) : à gauche une affiche blanche aux lettres vertes (cachée en partie par les pancartes du poteau)
Vitres.ajoute("subwayM1", (g, w, h) => { restoDedans(g, w, h); const x = w * .22, y = h * .31, aw = w * .42, ah = h * .45; g.fillStyle = "#efeee6"; g.fillRect(x, y, aw, ah);
  g.fillStyle = "#2e8b3e"; g.fillRect(x + aw * .1, y + ah * .08, aw * .55, ah * .06); g.fillRect(x + aw * .1, y + ah * .17, aw * .7, ah * .06); rouleau(g, x + aw * .5, y + ah * .62, aw * .7, ah * .16, -.25); rouleau(g, x + aw * .45, y + ah * .82, aw * .6, ah * .14, .15); });
// ... pis à droite : la bande « RESTAURANT » en haut, pis l'affiche « TOUT NOUVEAU / ROULÉS 12 POUCES / 6$ » avec les wraps en haut pis en bas
Vitres.ajoute("subwayM2", (g, w, h) => { restoDedans(g, w, h);
  g.fillStyle = "#34373c"; g.fillRect(w * .16, h * .095, w * .68, h * .065); ecrit(g, "RESTAURANT", w * .5, h * .128, w * .62, h * .045, "#f2f2f0", { gras: "700" });
  const x = w * .26, y = h * .33, aw = w * .52, ah = h * .45; g.fillStyle = "#f2eedd"; g.fillRect(x, y, aw, ah);
  rouleau(g, x + aw * .38, y + ah * .14, aw * .62, ah * .1, -.45); rouleau(g, x + aw * .66, y + ah * .2, aw * .55, ah * .09, -.3);
  ecrit(g, "TOUT NOUVEAU", x + aw / 2, y + ah * .35, aw * .8, ah * .06, "#b8961e", { gras: "800" });
  ecrit(g, "ROULÉS", x + aw / 2, y + ah * .44, aw * .62, ah * .08, "#2e7d32", { gras: "900" }); ecrit(g, "12 POUCES", x + aw / 2, y + ah * .53, aw * .86, ah * .08, "#2e7d32", { gras: "900" });
  g.strokeStyle = "#2e7d32"; g.lineWidth = Math.max(1, aw * .025); g.beginPath(); g.arc(x + aw * .5, y + ah * .65, aw * .11, 0, TAU); g.stroke(); ecrit(g, "6$", x + aw * .5, y + ah * .655, aw * .14, ah * .06, "#2e7d32", { gras: "900" });
  rouleau(g, x + aw * .45, y + ah * .86, aw * .72, ah * .12, .08); });
// la porte double vitrée du coin (6201) : à gauche le collant vert carré, le petit texte blanc, la bande foncée « SUBWAY » (en lettres simples)
// pis les deux collants rouges; à droite les heures, la plaque foncée, le petit collant blanc pis l'avis de papier
Vitres.ajoute("subwayPorteG", (g, w, h) => { restoDedans(g, w, h); g.fillStyle = "#2fa04a"; g.fillRect(w * .29, h * .12, w * .47, h * .12); g.fillStyle = "#e9f5ea"; g.fillRect(w * .42, h * .15, w * .2, h * .06);
  lignesTxt(g, w * .2, h * .255, w * .62, 3, Math.max(1, h * .008), h * .022, "#f4f4f0");
  g.fillStyle = "#26282b"; g.fillRect(w * .12, h * .36, w * .82, h * .11); ecrit(g, "SUBWAY", w * .53, h * .415, w * .7, h * .05, "#ffffff", { gras: "900" });
  for (const y of [.54, .64]) { g.fillStyle = "#d62b2b"; g.fillRect(w * .33, h * y, w * .38, h * .055); g.fillStyle = "#ffffff"; g.fillRect(w * .39, h * (y + .022), w * .26, Math.max(1, h * .01)); } });
Vitres.ajoute("subwayPorteD", (g, w, h) => { restoDedans(g, w, h); g.fillStyle = "rgba(20,22,26,.55)"; g.fillRect(w * .26, h * .22, w * .48, h * .14); lignesTxt(g, w * .3, h * .235, w * .4, 6, Math.max(1, h * .006), h * .02, "#e9e9e4");
  g.fillStyle = "#f4f4f0"; g.fillRect(w * .02, h * .39, w * .15, h * .05); g.fillStyle = "#26282b"; g.fillRect(w * .2, h * .37, w * .75, h * .1); lignesTxt(g, w * .26, h * .39, w * .62, 3, Math.max(1, h * .008), h * .025, "#e9e9e4");
  g.fillStyle = "#f6f5ef"; g.fillRect(w * .31, h * .49, w * .37, h * .07); lignesTxt(g, w * .35, h * .505, w * .29, 3, Math.max(1, h * .005), h * .016, "#8e9196"); });
Vitres.ajoute("n6201", (g, w, h) => { g.fillStyle = "#4a4640"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff4cf"; g.fillRect(w * .2, h * .08, w * .6, Math.max(2, h * .08)); ecrit(g, "6201", w * .48, h * .53, w * .36, h * .36, "#111214", { gras: "800" }); });
// Jolicoeur, de Monk vers l'ouest. La 1re vitrine (auvent sans nom) : le petit texte blanc, le collant orange pis le rond vert dans le carreau de gauche
Vitres.ajoute("subwayJ1a", (g, w, h) => { restoDedans(g, w, h); lignesTxt(g, w * .2, h * .43, w * .55, 3, Math.max(1, h * .008), h * .025, "#f2f2ee");
  g.fillStyle = "#e2552e"; g.fillRect(w * .26, h * .63, w * .3, h * .17); lignesTxt(g, w * .3, h * .66, w * .22, 3, Math.max(1, h * .008), h * .03, "#ffffff");
  g.fillStyle = "#3aa655"; g.beginPath(); g.arc(w * .58, h * .79, w * .085, 0, TAU); g.fill(); g.strokeStyle = "#ffffff"; g.lineWidth = Math.max(1, w * .015); g.beginPath(); g.arc(w * .58, h * .79, w * .05, 0, TAU); g.stroke(); });
Vitres.ajoute("subwayJ1b", (g, w, h) => { restoDedans(g, w, h); tableResto(g, w, h, .45, .9); chaisesA(g, w, h, [.18, .62]); });
// la 2e (auvent SUBWAY) : l'affiche du bol rond dans le carreau de gauche, du monde assis à une table dans celui de droite
Vitres.ajoute("subwayJ2a", (g, w, h) => { restoDedans(g, w, h); const x = w * .25, y = h * .31, aw = w * .55, ah = h * .47; g.fillStyle = "#f7f7f2"; g.fillRect(x, y, aw, ah);
  const cx = x + aw / 2, cy = y + ah * .38, r = aw * .4; g.fillStyle = "#e9e3cf"; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); g.fillStyle = "#4f9a3a"; g.beginPath(); g.arc(cx, cy, r * .86, 0, TAU); g.fill();
  for (const [dx, dy, c] of [[-.35, -.25, "#e8453c"], [.3, -.3, "#f2a33a"], [.05, .1, "#9fd36a"], [-.3, .3, "#e8d36a"], [.38, .22, "#c0392b"], [0, -.45, "#f6f1dc"], [-.05, .45, "#7a4a2a"]]) { g.fillStyle = c; g.beginPath(); g.arc(cx + dx * r, cy + dy * r, r * .2, 0, TAU); g.fill(); }
  g.fillStyle = "#7fbf3f"; g.fillRect(x + aw * .15, y + ah * .82, aw * .7, Math.max(1, ah * .04)); g.fillStyle = "#ffd21f"; g.fillRect(x + aw * .3, y + ah * .9, aw * .4, Math.max(1, ah * .035)); });
Vitres.ajoute("subwayJ2b", (g, w, h) => { restoDedans(g, w, h); tableResto(g, w, h, .1, .9);
  for (const [x, c] of [[.3, "#6d6f78"], [.68, "#8a5b4a"]]) { g.fillStyle = c; g.beginPath(); g.arc(w * x, h * .6, w * .08, 0, TAU); g.fill(); g.fillRect(w * (x - .12), h * .64, w * .24, h * .12); }
  g.fillStyle = "#f1f0ea"; g.fillRect(w * .47, h * .72, w * .06, h * .035); chaisesA(g, w, h, [.12]); });
// la 3e (auvent SUBWAY) : juste le resto, tables pis chaises
Vitres.ajoute("subwayJ3a", (g, w, h) => { restoDedans(g, w, h); tableResto(g, w, h, .4, .85); chaisesA(g, w, h, [.25, .72]); });
Vitres.ajoute("subwayJ3b", (g, w, h) => { restoDedans(g, w, h); tableResto(g, w, h, .1, .5); chaisesA(g, w, h, [.6]); });
// la petite vitre à côté de la porte blanche
Vitres.ajoute("subwayJ4", (g, w, h) => { restoDedans(g, w, h); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, 0, w, h); });
Vitres.ajoute("subwayAuvent", (g, w, h) => ecrit(g, "SUBWAY", w / 2, h * .45, w * .7, h * .5, "#ffffff", { gras: "900" }));
Vitres.ajoute("avocatVitre", (g, w, h) => { const x = w * .2, y = h * .12, aw = w * .6, ah = h * .5; g.fillStyle = "#1d1e24"; g.fillRect(x, y, aw, ah);
  ecrit(g, "ALAIN", x + aw / 2, y + ah * .14, aw * .8, ah * .14, "#ffffff"); ecrit(g, "GAGNON", x + aw / 2, y + ah * .3, aw * .8, ah * .14, "#ffffff"); ecrit(g, "AVOCAT", x + aw / 2, y + ah * .5, aw * .7, ah * .12, "#ffffff");
  g.fillStyle = "#ffffff"; g.fillRect(x + aw * .1, y + ah * .78, aw * .8, ah * .14); });
Vitres.ajoute("avocatAuvent", (g, w, h) => { ecrit(g, "Me Alain Gagnon", w / 2, h * .2, w * .7, h * .22, "#ffffff", { police: "Georgia, serif" }); g.fillStyle = "#f4f4f2"; g.fillRect(w * .1, h * .38, w * .8, h * .18); ecrit(g, "AVOCAT • LAWYER", w / 2, h * .47, w * .7, h * .14, "#1d1e21"); });
Vitres.ajoute("laminage", (g, w, h) => { ecrit(g, "Centre de Laminage et d'Encadrement inc.", w * .5, h * .42, w * .9, h * .42, "#ffffff", { police: "Georgia, serif", gras: "italic 700" }); g.fillStyle = "rgba(255,255,255,.8)"; g.fillRect(w * .7, h * .72, w * .18, h * .05); });
Vitres.ajoute("cadres", (g, w, h) => { const R = hasard(31); for (let i = 0; i < 7; i++) { const x = w * (.06 + R() * .78), y = h * (.25 + R() * .45), a = w * (.06 + R() * .07), b = a * (1.1 + R() * .4); g.fillStyle = ["#2b2d33", "#b08a50", "#f4f3ef"][i % 3]; g.fillRect(x, y, a, b); g.fillStyle = ["#9fc4e8", "#e8c0a0", "#c8d8b0", "#f2e0b0"][i % 4]; g.fillRect(x + a * .12, y + b * .12, a * .76, b * .76); } });
Vitres.ajoute("beverly", (g, w, h) => ecrit(g, "BEVERLY HILLS", w / 2, h * .42, w * .86, h * .12, "rgba(255,255,255,.9)", { gras: "400" }));
Vitres.ajoute("eddyEnseigne", (g, w, h) => { // les silhouettes de vélos peintes à gauche, « Bicycles EDDY » à droite
  g.strokeStyle = "#f4f4f2"; g.lineWidth = Math.max(1, h * .05); for (let i = 0; i < 4; i++) { const cx = w * (.08 + i * .1), r = h * .2; for (const dx of [-r * 1.3, r * 1.3]) { g.beginPath(); g.arc(cx + dx, h * .6, r, 0, TAU); g.stroke(); } g.beginPath(); g.moveTo(cx - r * 1.3, h * .6); g.lineTo(cx, h * .3); g.lineTo(cx + r * 1.3, h * .6); g.lineTo(cx, h * .6); g.closePath(); g.stroke(); }
  ecrit(g, "Bicycles", w * .62, h * .52, w * .14, h * .5, "#ffffff", { gras: "italic 700" }); ecrit(g, "EDDY", w * .8, h * .52, w * .2, h * .78, "#ffffff", { gras: "italic 900" }); });
Vitres.ajoute("cannondale", (g, w, h) => { g.fillStyle = "rgba(20,20,22,.85)"; g.fillRect(0, h * .04, w, h * .12); ecrit(g, "cannondale", w / 2, h * .1, w * .7, h * .09, "#ffffff", { gras: "400" }); g.fillStyle = "#e8eef4"; g.fillRect(w * .62, h * .3, w * .28, h * .4); g.strokeStyle = "#1d1e21"; g.lineWidth = Math.max(1, w * .006); g.beginPath(); g.arc(w * .69, h * .6, w * .04, 0, TAU); g.arc(w * .83, h * .6, w * .04, 0, TAU); g.stroke(); });
Vitres.ajoute("smithG", (g, w, h) => { // l'affiche de gauche : le haut blanc avec SMITH en foncé, « Suis ton instinct. » en bas (lettres simples, pas de logo)
  g.fillStyle = "#4a4d55"; g.fillRect(0, 0, w, h); g.fillStyle = "#ecebe7"; g.fillRect(0, 0, w, h * .16);
  ecrit(g, "SMITH", w / 2, h * .085, w * .62, h * .08, "#5a5c62", { gras: "400" }); ecrit(g, "Suis ton instinct.", w / 2, h * .9, w * .7, h * .045, "#ffffff", { gras: "400" });
});
Vitres.ajoute("smithD", (g, w, h) => { // l'affiche de droite : SMITH en blanc sur le foncé
  g.fillStyle = "#33363d"; g.fillRect(0, 0, w, h);
  ecrit(g, "SMITH", w / 2, h * .085, w * .62, h * .08, "#ffffff", { gras: "700" }); ecrit(g, "Suis ton instinct.", w / 2, h * .9, w * .7, h * .045, "#ffffff", { gras: "400" });
});
Vitres.ajoute("eddyVitrine", (g, w, h) => { ecrit(g, "Bicycles", w * .3, h * .1, w * .25, h * .07, "#ffffff", { gras: "italic 700" }); ecrit(g, "EDDY", w * .55, h * .1, w * .25, h * .09, "#ffffff", { gras: "italic 900" }); g.strokeStyle = "#2b2d33"; g.lineWidth = Math.max(1, w * .006); for (let i = 0; i < 3; i++) { const x = w * (.2 + i * .25); g.beginPath(); g.arc(x - w * .05, h * .72, w * .04, 0, TAU); g.arc(x + w * .05, h * .72, w * .04, 0, TAU); g.stroke(); } });
Vitres.ajoute("impot1", (g, w, h) => { g.fillStyle = "#1f5fc8"; g.fillRect(w * .04, h * .06, w * .92, h * .86); g.fillStyle = "#ffffff"; g.fillRect(w * .04, h * .06, w * .92, h * .14); ecrit(g, "Impôt Montréal Taxe", w / 2, h * .13, w * .85, h * .1, "#1f5fc8");
  g.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < 5; i++) g.fillRect(w * .1, h * (.3 + i * .09), w * .5, h * .03); g.fillStyle = "#ffffff"; g.fillRect(w * .1, h * .8, w * .8, h * .08); ecrit(g, "Préparation d'impôts", w / 2, h * .84, w * .75, h * .06, "#1f5fc8"); });
Vitres.ajoute("impot2", (g, w, h) => { g.fillStyle = "#1f5fc8"; g.fillRect(w * .04, h * .06, w * .92, h * .86); g.fillStyle = "#ffffff"; g.fillRect(w * .04, h * .06, w * .92, h * .14); ecrit(g, "Déclaration d'impôts", w / 2, h * .13, w * .85, h * .1, "#1f5fc8");
  g.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < 5; i++) g.fillRect(w * .1, h * (.3 + i * .09), w * .45, h * .03); g.fillStyle = "#e8323a"; g.fillRect(w * .66, h * .5, w * .24, h * .1); ecrit(g, "OUVERT", w * .78, h * .55, w * .2, h * .07, "#ffffff");
  g.fillStyle = "#ffffff"; g.fillRect(w * .1, h * .8, w * .8, h * .08); ecrit(g, "Estimation gratuite", w / 2, h * .84, w * .75, h * .06, "#1f5fc8"); });
Vitres.ajoute("impotPorte", (g, w, h) => { ecrit(g, "6335", w / 2, h * .08, w * .6, h * .06, "#ffffff"); g.fillStyle = "#f2d23a"; g.fillRect(w * .15, h * .2, w * .7, h * .22); g.fillStyle = "#1f5fc8"; g.fillRect(w * .15, h * .5, w * .7, h * .25); ecrit(g, "IMPÔT", w / 2, h * .62, w * .6, h * .1, "#ffffff"); });
// ---------------------------------------------------------------- les relevés, bâtisse par bâtisse
// mur : couleur du mur; mat : "brique" | "pierre" | "uni"; n : étages; p : couronne ("plat" | "corniche" | "gradins"); t : couleur des pierres pis garnitures.
// el : [sorte, ...]
//   ["vit", x0, x1, y0, y1, contenu, cadre, o]        vitrine (o.meneaux : fractions dans la vitrine; o.vitres : contenu par carreau; o.allege : couleur du bas)
//   ["porte", x0, x1, h, sorte, o]                    sorte : "verre" | "pleine" | "vitree" | "garage"; o.recul, o.marches, o.cadre, o.couleur, o.contenu, o.imposte, o.double
//   ["fen", x0, x1, y0, y1, sorte, cadre, contenu, o] sorte : "guil" | "fixe" | "coul" | "batt" | "imposte"; o.appui, o.linteau, o.cle, o.clim
//   ["ens", x0, x1, y0, y1, texte, fond, lettres, o]  enseigne (fond null : lettres seules); o.boite, o.lignes, o.police, o.couleurs
//   ["bande", x0, x1, y0, y1, couleur, prof, mat]     revêtement, panneau, pilier
//   ["garde", x0, x1, y, prof, cotes, fer]           garde-corps de fer d'un palier (cotes : "g" côté x0, "d" côté x1)
//   porte : o.y (porte montée, ex. sur une marche ou un palier), o.main (main courante), o.dans (une ou plusieurs portes au fond), o.boiteLettres
//   ["balcon", x0, x1, y, prof, couleur, fer] ["auvent", x0, x1, y0, y1, prof, c1, c2] ["chaine", x, y0, y1, couleur] ["clim", x, y]
const FACADES = {
  // 5831 boul. Monk (au nord du 5836) : 2 étages en brique rouge, le rez en brique peinte blanche, la grande vitrine du Centre éducatif Monk.
  1046866438: { n: 2, H:7.05, mur: "#9a4a36", mat: "brique", t: "#e6e1d8", p: "plat", el: [
    ["bande", 0, 1, 0, 3.55, "#ecebe6", .04, "brique"], ["bande", 0, 1, 0, .72, "#cdc6ba", .07, "pierre"],
    ["porte", .03, .11, 2.3, "pleine", { couleur: "#3b3f44", recul: .5, marches: 1, murNiche: "#e6e4de" }], // la porte reculée au bout nord (relevé des entrées)
    ["vit", .14, .97, .82, 3.0, "film62+noir", "#3b3f44", { meneaux: [.165, .335, .5, .665, .835], vitres: ["film62+aff:nuage5831", "film62", "film62+aff:alarme", "film62", "film62+aff:etoile5831+aff:alarme", "dedans:#cfe2c9+aff:centreEducatifMonk"] }],
    ["bande", 0, 1, 3.05, 3.55, "#e9e8e3", .1],
    ...rangee(4.34,5.98,[[.126,.19,"noir+voile"],[.272,.338,"noir"],[.51,.575,"noir+voile"],
      [.667,.732,"noir+voile"],[.896,.962,"noir"]],"guil","#373436",{appui:"#c3b7a2"}),
    ["boite",.392,.434,5.96,6.36,.34,"#c0bcb5"],["boite",0,1,6.92,7.05,.115,"#473d38"],
  ] },
  // 5836 boul. Monk, coin nord-est de Jacques-Hertel : 3 étages de brique, linteaux de pierre à clé, chaînes d'angle;
  // au rez, la fenêtre du Centre éducatif, l'entrée reculée beige, le panneau gris foncé avec la porte noire, pis la pharmacie Proximed.
  1046866437: { n: 3, R:{el:[
    // SIRR 2025, retour de la pharmacie. Le feuillage masque le fond de la parcelle.
    ["bande",0,.19,0,3.73,"#282c2f",.04],
    ["vit",.015,.178,.31,2.76,"noir","#212529",{meneaux:[.52]}],
    ["plaqueMonk",0,.19,2.89,3.54,"Pharmacie Ly Thanh Tran inc.","#167336","#ffffff"],
    ["chaine",0,3.75,10.6,"#d9d2c3"],
    ...rangee(4.5,6.1,[[.139,.202,"noir"],[.427,.49,"noir+voile"]],"imposte","#29282b",{linteau:"#b6a999"}),
    ["porte",.286,.346,2.15,"verre",{y:3.95,cadre:"#29282b"}],
    ["balcon",.245,.397,3.95,1.01,"#65564b","#1e2023"],
    ...rangee(7.6,9.2,[[.139,.202,"noir"],[.284,.35,"noir"],[.427,.49,"noir+voile"],[.702,.763,"noir"]],"imposte","#29282b",{linteau:"#b6a999"})
  ]}, mur: "#8b4836", mat: "brique", t: "#e4dccb", p: "plat", el: [
    ["chaine", 0, 3.75, 10.6, "#d9d2c3"], ["chaine", 1, 3.75, 10.6, "#d9d2c3"],
    ["bande", 0, .335, 0, 3.75, "#ecebe6", .04, "brique"], ["bande", 0, .335, 0, .7, "#bdb6aa", .07, "pierre"],
    ["vit", .07, .196, .78, 2.95, "dedans:#cfe2c9+aff:centreEducatifMonk", "#cfc6ad"],
    ["porte", .2, .33, 2.25, "pleine", { recul: .9, couleur: "#c4b78e", double: true, sol: "#b7b1a6", poignee: "#9a9a9a" }],
    ["bande", .335, .625, 0, 3.75, "#3a3c40", .03], ["porte", .35, .45, 2.2, "pleine", { couleur: "#1f2124", chambranle: "#2a2c30" }],
    ["bande", .62, 1, 0, 3.75, "#2f3135", .03], ["ens", .66, .985, 3.05, 3.62, "Proximed", "#3b3d42", "#ffffff", { boite: true, bord: "#2a2c30" }],
    ["vit", .635, .745, .32, 2.85, "rayons:#ffffff,#2f6fd0,#7cc243,#e8453c+aff:promoProximed", "#1e2023"], ["porte", .75, .81, 2.3, "verre", { cadre: "#1e2023", contenu: "rayons:#ffffff,#2f6fd0,#7cc243" }],
    ["vit", .815, .99, .32, 2.85, "rayons:#ffffff,#2f6fd0,#e8453c,#7cc243", "#1e2023"],
    ...rangee(4.5, 6.1, [[.08, .16, "noir+voile", { clim: true }], [.25, .32, "noir+rideau"], [.6, .69, "noir+voile", { clim: true }], [.78, .88, "noir+voile"]], "guil", "#f4f2ec", { appui: "#e4dccb", linteau: "#e4dccb", cle: true }),
    ["bande",.365,.557,3.76,7.18,"#786456",.012], ["clin",.365,.557,3.76,7.18,"#746354",.135,true],
    ...rangee(7.6, 9.2, [[.11, .18, "noir+rideau"], [.27, .34, "noir+voile"], [.61, .69, "noir"], [.78, .87, "noir+voile", { clim: true }]], "guil", "#f4f2ec", { appui: "#e4dccb", linteau: "#e4dccb", cle: true }),
    ["porte", .41, .56, 2.1, "vitree", { couleur: "#f4f2ec", double: true, y: 7.25 }],
    ["balcon", .365, .576, 7.25, 1.45, "#9a9690", "#1e2023"],
  ] },
  // 5902-5916 boul. Monk, coin sud-est de Jacques-Hertel : une seule bâtisse de 3 étages en brique orangée, corniche de brique
  // en denticules, arcs de brique au-dessus des fenêtres. OSM la coupe en deux : 1046866436 (bout nord) pis 1046866435 (bout sud).
  1046866436: { n: 3, mur: "#b5583c", mat: "brique", t: "#e8e2d6", p: "plat", el: arcs([
    ["porte", .005, .055, 2.4, "verre", { cadre: "#2b2726", recul: .3, marches: 1 }], /* la porte du commerce au coin, un peu reculée (relevé des entrées) */ ["vit", .065, .2, .55, 2.95, "dedans:#dcd6c8+affiches4:#ffffff,#2e86c1,#f4d03f,#e8453c", "#2b2726", { meneaux: [.5], allege: "#1d1d1f" }],
    ["vit", .21, .37, .55, 2.95, "dedans:#dcd6c8+affiches3:#ffffff,#1e64b4,#ffffff", "#2b2726", { allege: "#1d1d1f" }], ["bande", 0, .38, 2.95, 3.4, "#2b2726", .08],
    ["boite", .6, .69, 2.6, 3.3, .06, "#a74d34"], ["porte", .92, .99, 2.3, "vitree", { couleur: "#3a3a3c", imposte: .5, marches: 1 }],
    ...rangee(4.4, 6.0, [[.19, .26, "noir+voile"], [.65, .73, "noir+store30"], [.87, .95, "noir+voile"]], "guil", "#ffffff"),
    ["porte", .45, .53, 2.15, "vitree", { couleur: "#ffffff", y: 4.3 }], ["porte", .45, .53, 2.15, "vitree", { couleur: "#ffffff", y: 7.4 }],
    ...rangee(7.5, 9.1, [[.19, .26, "noir+voile"], [.65, .73, "noir"], [.87, .95, "noir+store50"]], "guil", "#ffffff"),
    ["balcon", .33, .62, 4.25, 1.0, "#a29d96", "#1e2023"], ["balcon", .33, .62, 7.35, 1.0, "#a29d96", "#1e2023"],
    ["corniche", 10.0, 10.5, "#a84f36", .12], ["dents", 9.75, 10.0, "#a84f36"],
  ], "#a04a32") },
  1046866435: { n: 3, mur: "#b5583c", mat: "brique", t: "#e8e2d6", p: "plat", el: arcs([
    ["vit", .12, .32, .55, 2.95, "dedans:#e3ddd0+ouvert+livres+affiches2:#ffffff,#27ae60", "#3a302b", { allege: "#2a2523" }],
    ["porte", .33, .52, 2.4, "verre", { cadre: "#3a302b", double: true, contenu: "dedans:#e3ddd0+affiches2:#ffffff,#f4d03f" }],
    ["vit", .53, .93, .55, 2.95, "dedans:#e3ddd0+livres+affiches4:#ffffff,#27ae60,#ffffff,#2e86c1", "#3a302b", { meneaux: [.5], allege: "#2a2523" }],
    ["bande", .1, .95, 2.95, 3.5, "#3a302b", .1],
    ...rangee(4.4, 6.0, [[.03, .11, "noir+voile"], [.24, .33, "noir+rideau"], [.82, .92, "noir+store40", { clim: true }]], "guil", "#ffffff"),
    ["porte", .36, .46, 2.15, "vitree", { couleur: "#ffffff", y: 4.3 }], ["porte", .48, .58, 2.15, "vitree", { couleur: "#ffffff", y: 4.3 }], ["porte", .44, .54, 2.15, "vitree", { couleur: "#ffffff", y: 7.4 }],
    ...rangee(7.5, 9.1, [[.03, .11, "noir"], [.24, .33, "noir+voile"], [.76, .85, "noir+voile"]], "guil", "#ffffff"),
    ["balcon", .33, .7, 4.25, 1.0, "#a29d96", "#1e2023"], ["balcon", .4, .62, 7.35, 1.0, "#a29d96", "#1e2023"],
    ["corniche", 10.0, 10.5, "#a84f36", .12], ["dents", 9.75, 10.0, "#a84f36"],
  ], "#a04a32") },
  // 6016-6024 boul. Monk (juste au sud de la caisse) : 2 étages de brique beige, parapet en gradins, cinq pilastres orange au rez.
  // OSM en fait deux : 1046866427 (bout nord) pis 1046866426 (bout sud).
  1046866427: { n: 2, mur: "#94806c", mat: "brique", t: "#cfcbc4", p: "gradins", el: [
    ["bande", 0, 1, 3.3, 3.55, "#25272b", .05],
    ["bande", .06, .16, 0, 3.3, "#f2662a", .1], ["vit", .16, .6, .25, 3.1, "film:rgba(240,240,238,.9)+aff:papiersGarderie", "#2a2c30"],
    ["bande", .6, .66, 0, 3.3, "#f2662a", .1], ["porte", .67, .99, 2.75, "verre", { cadre: "#1f2124", double: true, contenu: "noir+aff:alarme" }],
    ...rangee(4.25, 5.85, [[.17, .36, "noir"], [.52, .72, "noir"], [.86, .99, "noir"]], "croisee", "#5a5d63", { appui: "#cfcbc4", linteau: "#cfcbc4" }),
  ] },
  1046866426: { n: 2, mur: "#94806c", mat: "brique", t: "#cfcbc4", p: "gradins", el: [
    ["bande", 0, 1, 3.3, 3.55, "#25272b", .05],
    ["bande", 0, .1, 0, 3.3, "#f2662a", .1], ["vit", .1, .66, .25, 3.1, "noir", "#1f2124", { meneaux: [.5] }],
    ["bande", .66, .76, 0, 3.3, "#f2662a", .1], ["porte", .76, .86, 2.6, "pleine", { couleur: "#5a3b2c" }], ["bande", .86, 1, 0, 3.3, "#f2662a", .1],
    ...rangee(4.25, 5.85, [[.34, .62, "noir+store35"]], "croisee", "#5a5d63", { appui: "#cfcbc4", linteau: "#cfcbc4" }),
  ] },
  // 6030 boul. Monk : La Confiserie Candylabs. Brique rouge, rez gris foncé avec les lettres blanches, deux portes noires.
  1046866425: { n: 2, mur: "#a4523e", mat: "brique", t: "#e3ddd3", p: "plat", el: [
    ["bande", 0, 1, 0, 3.75, "#4a4d53", .035],
    ["porte", .015, .07, 2.3, "pleine", { couleur: "#1c1d20" }],
    ["vit", .085, .36, .3, 3.0, "dedans:#e6dcc8+aff:bonbons", "#26282c"], ["porte", .37, .52, 2.6, "verre", { cadre: "#26282c", contenu: "dedans:#d6d2c8", double: true, recul: 1.2, marches: 1, sol: "#9a5a3a" }] /* l'entrée reculée de 1,2 m avec sa marche de bois (relevé des entrées) */,
    ["vit", .53, .86, .3, 3.0, "noir+aff:candylabsFond", "#26282c", { meneaux: [.5] }],
    ["porte", .885, .975, 2.3, "pleine", { couleur: "#1c1d20", hublot: true }],
    ["ens", .22, .405, 3.18, 3.5, "LA CONFISERIE", null, "#ffffff"], ["ens", .43, .63, 3.18, 3.52, "CANDYLABS", null, "#ffffff"],
    ...[.1, .3, .5, .7, .9].map((x) => ["lampe", x, 3.62, "#2b2d33"]),
    ...rangee(4.3, 5.9, [[.07, .16, "noir+rideau"], [.27, .37, "noir+voile"], [.48, .59, "noir", { clim: true }], [.75, .875, "noir+aff:portrait6030"]], "coul", "#2b2d33"),
  ] },
  // 6225-6229 boul. Monk : Chez Ping. 3 étages de brique beige, un grand pilier de tuiles blanches à gauche,
  // l'enseigne jaune, les affiches du Yu Sushi, pis l'autre local fermé par une grille blanche. (Le haut, à droite, est caché par l'arbre.)
  547329999: { n: 3, mur: "#c9a978", mat: "brique", t: "#dcd6cc", p: "plat", el: [
    ["bande", 0, .15, 0, 11, "#dedbd4", .06, "pierre"], ["porte", .025, .12, 2.35, "verre", { cadre: "#2f5d8a" }],
    ["bande", .15, 1, 2.95, 3.6, "#1f2023", .05],
    ["ens", .16, .44, 2.98, 3.58, "CHEZ PING", "#f6d33a", "#c0302a", { lignes: [["CUISINE CHINOISE · THAÏLANDAISE · SUSHI", .8, "#c0302a"], ["CHEZ PING   461-1888", 1.6, "#c0302a"]] }],
    ["vit", .16, .42, .35, 2.85, "dedans:#efe6d0+aff:yuSushi", "#6b5440"], ["porte", .43, .52, 2.4, "verre", { cadre: "#6b5440", contenu: "dedans:#efe6d0" }],
    ["vit", .53, .6, .35, 2.85, "noir", "#3a3c40"], ["vit", .62, .99, .25, 2.85, "aff:barreaux", "#e9eaea"],
    ...rangee(4.4, 5.9, [[.17, .3, "noir+store30"], [.42, .52, "noir", { clim: true }], [.78, .9, "noir"]], "coul", "#6f7276", { appui: "#dcd6cc" }),
    ...rangee(7.5, 9.0, [[.17, .3, "noir+venitien40"], [.42, .52, "noir"], [.78, .9, "noir"]], "coul", "#6f7276", { appui: "#dcd6cc" }),
  ] },
  // 6235-6245 boul. Monk : le Dollarium. 3 étages de brique brun-rouge, le bandeau de bardeaux gris avec les lettres roses,
  // les vitrines pleines d'affiches DOLLARIUM / VENTE AU DÉTAIL / GROSSISTE.
  547330002: { n: 3, mur: "#77392c", mat: "brique", t: "#d9d3c9", p: "plat", el: [
    ["bande", 0, .92, 3.2, 4.0, "#4d4744", .25], ["ens", .2, .58, 3.42, 3.85, "DOLLARIUM", "#ffffff", "#e8466a", { gras: "900", z: .27 }],
    ["porte", .005, .07, 2.4, "pleine", { couleur: "#5a3e2e", marches: 1 }], /* la porte brune au bout nord (relevé des entrées) */ ["vit", .08, .32, .45, 3.1, "dedans:#e6e2da+affiches3:#ffffff,#e8453c,#1e64b4+aff:dollariumG", "#2a2c30", { meneaux: [.5] }],
    ["porte", .32, .48, 2.5, "verre", { cadre: "#2a2c30", double: true, contenu: "dedans:#e6e2da+affiches2:#ffffff,#f2c230", recul: .7 }],
    ["vit", .5, .78, .45, 3.1, "dedans:#e6e2da+aff:dollariumD", "#2a2c30", { meneaux: [.5] }],
    ["porte", .81, .88, 2.3, "pleine", { couleur: "#4a4c50", recul: .3 }], ["bande", .92, 1, 0, 3.2, "#cdbb9c", .03], ["porte", .935, .995, 2.1, "pleine", { couleur: "#f2f2f0" }],
    ...rangee(4.55, 6.0, [[.1, .18, "noir+venitien60"], [.25, .36, "noir+store30", { clim: true }], [.45, .62, "noir+voile"], [.71, .81, "noir+venitien100"]], "coul", "#f0efea", { appui: "#d9d3c9" }),
    ...rangee(7.55, 9.0, [[.12, .19, "noir+venitien50"], [.27, .4, "noir+voile", { clim: true }], [.47, .62, "noir+rideau"], [.72, .81, "noir+store60"]], "coul", "#f0efea", { appui: "#d9d3c9" }),
  ] },
  // 6247 boul. Monk : Boom J's Cuisine. 2 étages en déclin blanc, volets noirs au deuxième, la grande enseigne noire,
  // le bas en pierre beige, la porte de bois vitrée pis le néon OUVERT.
  1046879950: { n: 2, mur: "#f2f1ee", mat: "uni", t: "#e8e6e1", p: "plat", el: [
    ["vit", .02, .99, 2.95, 3.6, "aff:boomJs", "#151515", { ep: .05 }],
    ["bande", 0, 1, 0, .55, "#cdbb9c", .05, "pierre"],
    ["porte", .05, .2, 2.35, "vitree", { couleur: "#8a5a34", contenu: "dedans:#d9cfbf", recul: .4, marches: 1 }],
    ["vit", .25, .98, .6, 2.7, "noir+ouvert", "#8a8a86", { meneaux: [.42, .8], vitres: ["noir", "noir+ouvert", "noir+affiches1:#3f6fb0"] }],
    ...rangee(4.3, 5.8, [[.12, .3, "noir+voile"], [.62, .82, "noir+voile"]], "guil", "#f6f6f4"),
    ["boite", .06, .11, 4.3, 5.8, .04, "#1e1f22"], ["boite", .31, .36, 4.3, 5.8, .04, "#1e1f22"], ["boite", .56, .61, 4.3, 5.8, .04, "#1e1f22"], ["boite", .83, .88, 4.3, 5.8, .04, "#1e1f22"],
  ] },
  // 6255-6259 boul. Monk : brique en haut, pierre rustique au rez, deux pignons de pierre avec des portes en arc
  // (une de bois avec le « 4 », une blanche avec un hublot), le balcon à droite sur ses poteaux blancs.
  547330017: { n: 3, mur: "#87493a", mat: "brique", t: "#e8e4dc", p: "plat", el: [
    ["bande", 0, 1, 0, 3.4, "#a9a091", .05, "pierre"],
    ["pignon", .25, .41, 3.4, 1.3, .55, "#a9a091"], ["pignon", .48, .65, 3.4, 1.3, .55, "#a9a091"],
    ["porte", .29, .35, 2.3, "pleine", { couleur: "#6b4a34", marches: 2, recul: .4 }], ["porte", .54, .61, 2.3, "pleine", { couleur: "#f4f3ef", hublot: true, marches: 2, recul: .4 }],
    ...rangee(1.2, 2.2, [[.2, .24, "noir+voile"], [.66, .7, "noir+voile"]], "fixe", "#f4f3ef"), ["fen", .78, .91, 1.0, 2.6, "fixe", "#f4f3ef", "store"],
    ...rangee(4.1, 5.6, [[.04, .11, "noir+voile"], [.16, .28, "noir+voile"], [.6, .74, "noir+rideau"]], "guil", "#f4f3ef"),
    ["porte", .78, .86, 2.1, "vitree", { couleur: "#f4f3ef", y: 4.05 }], ["balcon", .77, .99, 3.95, 1.2, "#e9e7e2", "#1e2023"],
    ...rangee(7.1, 8.5, [[.02, .07, "noir"], [.21, .33, "noir+voile"], [.54, .67, "noir+voile"], [.84, .9, "noir"]], "guil", "#f4f3ef"),
  ] },
  // ---------------- côté ouest (la gauche de la façade, vue de la rue, c'est le sud)
  // 5845 boul. Monk, coin nord-ouest de Jacques-Hertel : Verbe de Vie. Brique brun foncé, bandeau de déclin blanc,
  // le rez peint en bleu avec les deux ronds « VERBE DE VIE », la porte blanche à imposte en arc.
  1046889127: { n:3,H:10.35,R:{el:[
    // Jacques-Hertel, vue de septembre 2023. Les balcons du retour sont distincts du pan coupé.
    ["porte",.031,.096,2.21,"pleine",{couleur:"#f2ede3",imposte:.82}],
    ["bande",.879,1,0,3.08,"#3458a8",.035],["bande",.879,1,3.08,3.9,"#efece5",.05],
    ...[3.96,7.03].flatMap(y=>[
      ...rangee(y+.49,y+2.15,[[.214,.274,"noir+voile"],[.687,.755,"noir"]],"guil","#eee9e1",{appui:"#d6cdbd"}),
      ["porte",.409,.478,2.15,"vitree",{y,couleur:"#edeae5"}],
      ["balcon",.355,.559,y,1.14,"#c2c0a5","#262328"]]),
    ["dents",9.75,9.96,"#957053"]
  ]},seg:{2:{el:[
    ["bande",0,1,0,3.1,"#3755a3",.035,null,{troue:true}],
    ["porte",.087,.913,2.51,"verre",{double:true,recul:.74,cadre:"#ad925b",murNiche:"#3755a3"}],
    ["boite",0,1,2.8,3.92,.14,"#e7e4d8"],
    ["plaqueMonk",.06,.94,2.94,3.74,"5845","#e7e4d8","#2e4c9c"],
    ...[3.96,7.03].flatMap(y=>[["porte",.23,.77,2.16,"vitree",{y,couleur:"#e5e4db"}],
      ["balcon",0,1,y,1.28,"#bcb69f","#32302b"]])
  ]}}, mur: "#55382b", mat: "brique", t: "#dcd6cc", p: "plat", el: [
    ["bande", 0, 1, 0, 3.1, "#3b5fc4", .04], ["bande", 0, 1, 0, .5, "#eceae4", .05], ["bande", 0, 1, 3.1, 3.9, "#efeeea", .06],
    ["clin",0,1,3.1,3.9,"#e4ddd2",.16,true],
    ["vit", .035, .355, .65, 2.8, "noir+aff:verbeDeVie", "#2c3f7a"], ["vit", .475, .8, .65, 2.8, "noir+aff:verbeDeVie", "#2c3f7a"],
    ["porte", .86, .95, 2.15, "pleine", { couleur: "#f4f3ef", imposte: .45, contImposte: "noir", chambranle: "#f4f3ef", marches: 1 }],
    ...[4.45,7.45].flatMap(y=>[.139,.389,.635].flatMap(x=>[
      ["fen",x,x+.101,y,y+1.56,"imposte","#ecebe6","noir+voile"],
      ["arc",x,x+.101,y+1.62,.07,"#e8e2d7","#694e3a",.14]])),
    ["dents",9.75,9.96,"#957053"],
  ] },
  // 5831-5837 boul. Monk (au nord du Verbe de Vie) : brique brune, porte blanche à imposte en arc, l'entrée reculée en bois
  // (avec des graffitis), pis le grand local placardé en contreplaqué, le bas en brique peinte blanche.
  // ---- relevés des entrées (déc. 2026), bâtisses qui étaient encore génériques ----
  // 5813 boul. Monk (au nord de Jacques-Hertel), partie sud : brique, bande de pierre au-dessus du rez, la porte vitrée noire du 5813 un peu reculée
  1046889130: { n:2,H:7.82, mur:"#a15943", mat: "brique", t: "#dcd6cc", p: "plat", el: [
    ["bande", 0, 1, 2.95, 3.6, "#d9d4c8", .06, "pierre"], ["bande", 0, .97, 0, 2.95, "#d6d7d4", .03],
    // la porte noire du 5821 au bout sud (grande vitre givrée, une marche dans son cadre), pis le local 5819 : deux vitrines sur leur muret
    // de brique pis la porte vitrée au cadre blanc au milieu, avec sa marche de béton (Street View, août 2024)
    ["porte", .035, .165, 2.35, "vitree", { numero:"5821", couleur: "#1d1e21", contenu: "film:rgba(226,229,227,.92)", marches: 1 }],
    ["bande", .22, .96, .14, .62, "#8a4a3a", .05, "brique"],
    ["vit", .23, .41, .62, 2.75, "noir", "#f4f3ef"], ["porte", .42, .57, 2.45, "verre", { cadre: "#f4f3ef", marches: 1 }], ["vit", .58, .95, .62, 2.75, "noir", "#f4f3ef"],
    ["porte",.094,.3,2.16,"verre",{y:4.01,cadre:"#26272b"}],
    ["balcon",.012,.398,4.01,1.02,"#35383d","#24242a"],
    ["fen",.638,.877,4.54,6.18,"batt","#eeeee9","noir+voile"],
    ... [.32,.54,.76].map(x=>["losange",x,7.06,.19,"#715141"]),
  ] },
  // partie nord du 5813 : les grandes vitres aux rideaux sur leur base de pierre, pis les deux portes noires vitrées côte à côte (une marche)
  1046889131: { n: 3, mur: "#7a4535", mat: "brique", t: "#dcd6cc", p: "plat", el: [
    ["bande", 0, 1, 2.95, 3.6, "#d9d4c8", .06, "pierre"], ["bande", .25, .62, .14, .6, "#d9d4c8", .06, "pierre"],
    // l'entrée du 5813 au bout sud : porte vitrée foncée reculée, au niveau du trottoir, entre le pilier de brique (boîte aux lettres) pis le numéro
    ["porte", .11, .2, 2.35, "verre", { cadre: "#1d1e21", contenu: "noir", recul: 1.06, numero:"5813", sol: "#a9a49c" }],
    ["vit", .26, .61, .6, 2.75, "noir+voile", "#1d1e21", { meneaux: [.33, .66] }],
    // le 5815 pis le 5817 : deux portes noires vitrées sur une seule longue marche de béton
    ["boite", .58, .98, 0, .31, .38, "#c9c4bb"],
    ["porte", .65, .76, 2.3, "verre", { cadre: "#1d1e21", y: .31 }], ["porte", .81, .92, 2.3, "verre", { cadre: "#1d1e21", y: .31 }],
    ...[3.91,7.01].flatMap(y=>[
      ...rangee(y+.35,y+2.14,[[.088,.18,"noir"],[.684,.777,"noir+voile"],[.834,.926,"noir"]],"guil","#222427"),
      ["porte",.276,.562,2.17,"verre",{y,double:true,cadre:"#232428",contenu:["noir+voile","noir"]}],
      ["balcon",.254,.589,y,.27,"#9b9184","#24242a"]]),
  ] },
  // la petite maison de brique rouge avec l'escalier extérieur noir jusqu'au balcon du deuxième, la porte du rez en dessous; au nord, la maison en déclin blanc
  1046889132: { n: 2, mur: "#9b3a30", mat: "brique", t: "#e6e1d8", p: "plat", el: [
    // Retour en déclin crème à droite, deux seuils à l’abri, corniche commune.
    ["bande",.716,1,0,6.23,"#dcd6c4",.012,null,{troue:true}],
    ["clin",.716,1,.18,6.18,"#d2cab4",.135],["boite",0,1,6.18,6.57,.62,"#59463e"],
    ["fen",.81,.921,.97,2.45,"guil","#423733","noir"],
    // l'escalier de fer part du trottoir au sud pis monte vers le nord jusqu'au balcon (Street View, août 2024)
    ["boite", .55, .88, 0, .48, 1.1, "#8f5a4a"], ["boite", .72, .88, 0, .31, 1.4, "#bdb8b0"], ["garde", .55, .72, .48, 1.1, "g"],
    ["porte", .58, .7, 2.2, "vitree", { recul:.52, couleur: "#f4f3ef", contenu: "noir", y: .48 }],
    ["vit", .2, .36, 1.0, 2.3, "noir", "#f4f3ef"], ["escalier", .53, -1, 3.3, "#1e2023", 0, null, null, { debut: 1.81, fin: .87 }], ["balcon", .53, .97, 3.3, 1.2, "#2b2d33", "#1e2023"],
    ["porte", .58, .7, 2.1, "vitree", { recul:.52, couleur: "#f4f3ef", y: 3.3 }],
    ...rangee(4.0, 5.5, [[.2, .36, "noir"], [.8, .9, "noir"]], "guil", "#f4f3ef"),
  ] },
  // entre Candylabs pis la caserne : le passage clôturé, avec sa grille de métal en retrait; le reste en brique pleine
  1046866424: { n: 2, mur: "#a14b3a", mat: "brique", t: "#e6e1d8", p: "plat", el: [
    ["porte", .02, .26, 2.5, "verre", { cadre: "#8e9196", recul: 1.6, contenu: "dedans:#4a4c50+aff:barreaux", murNiche: "#a14b3a", sol: "#8e8f93" }],
  ] },
  // la bâtisse de pierre à la tourelle : le perron de 7 marches jusqu'à la porte du rez surélevé, la double porte noire au niveau du trottoir
  // avec sa marquise, le soupirail à barreaux, pis les grandes fenêtres
  1046886048: { mur: "#cbc3b6", mat: "pierre", t: "#d9d2c6", p: "plat", el: [
    ["vit", .25, .33, .3, .8, "noir+aff:barreaux", "#3a3c40"], ["vit", .16, .24, 1.5, 2.8, "noir", "#f4f3ef"], ["vit", .29, .38, 1.5, 2.8, "noir", "#f4f3ef"],
    ["porte", .52, .6, 2.2, "pleine", { couleur: "#3a2f28", marches: 7 }],
    ["porte", .75, .9, 2.4, "pleine", { couleur: "#1d1e21", double: true }], ["auvent", .74, .91, 2.6, 2.9, .6, "#1d1e21"],
    ...rangee(4.0, 5.9, [[.16, .24, "noir"], [.29, .38, "noir"]], "guil", "#f4f3ef"),
  ] },
  1046889128: { n: 3, mur: "#6b4637", mat: "brique", t: "#dcd6cc", p: "plat", el: [
    ["bande",0,1,0,.83,"#eceae4",.05,"brique",{troue:true}], ["bande", 0, 1, 3.2, 3.8, "#d9d5cc", .06],
    ["boite", 0, .27, 0, .31, .4, "#bdb8b0"], // la longue marche de béton devant les deux portes (Street View, août 2024)
    ["porte", .03, .1, 2.2, "pleine", { couleur: "#f4f3ef", imposte: .45, chambranle: "#f4f3ef", y: .31 }],
    ["porte", .13, .25, 2.4, "vitree", { couleur: "#8a6440", recul: .6, contenu: "dedans:#d9cfbf", y: .31 }],
    ["losange",.196,9.61,.16,"#d9cdb2"],["losange",.48,9.61,.16,"#d9cdb2"],["losange",.79,9.61,.16,"#d9cdb2"],
    ["vit", .26, .86, .84, 3.0, "placard", "#7a5c3c", { meneaux: [.33, .66] }], ["bande", .86, 1, .6, 3.2, "#eceae4", .04, "brique"],
    ...rangee(4.45, 5.95, [[.117, .287, "noir+voile"], [.4, .48, "noir"], [.66, .77, "noir+store40"]], "guil", "#f4f3ef"),
    ...rangee(7.45, 8.95, [[.117, .287, "noir+voile"], [.4, .48, "noir"], [.64, .76, "noir+voile"]], "guil", "#f4f3ef"),
  ] },
  // 5912-5914 boul. Monk : l'Instacrispy. 3 étages de brique brun foncé, le rez peint blanc, l'enseigne jaune
  // (« Instacrispy » en lettres rouges pis « 好酒不见 U. — Brochettes Frit Asiatique »), le balcon noir du deuxième.
  1046886055: { n: 3, mur: "#5d4033", mat: "brique", t: "#e2ddd3", p: "plat", el: [
    ["bande", 0, 1, 0, 3.3, "#f3f1ec", .04, "brique"],
    ["ens", .16, .68, 2.78, 3.25, "Instacrispy", "#f4c534", "#c62828", { boite: true, bord: "#c9a02a", police: "Georgia, serif" }],
    ["ens", .68, .99, 2.78, 3.25, "", "#f4c534", "#ffffff", { boite: true, bord: "#c9a02a", lignes: [["好酒不见 U.", 1.4, "#ffffff"], ["Brochettes Frit Asiatique", .8, "#5a3a1a"]] }],
    ["porte", .065, .16, 2.2, "pleine", { couleur: "#f6f6f4", hublot: true, marches: 1 }],
    ["porte", .22, .33, 2.3, "verre", { cadre: "#e6e4df", contenu: "dedans:#cfcbc2", marches: 1 }], ["boite", .48, .63, 0, .31, .32, "#b9b4ab"],
    ["vit", .34, .97, .45, 2.7, "dedans:#e9e2d2+aff:instacrispy", "#e6e4df", { meneaux: [.33, .5] }],
    ...rangee(4.4, 5.9, [[.12, .24, "noir+voile"], [.62, .76, "noir+voile"]], "guil", "#f4f3ef", { linteau: "#cfc8bb" }),
    ["porte", .37, .47, 2.15, "vitree", { couleur: "#f4f3ef", y: 4.3 }], ["balcon", .27, .7, 4.25, 1.1, "#a29d96", "#1e2023"],
    ...rangee(7.45, 8.95, [[.13, .24, "noir+voile"], [.34, .45, "noir", { clim: true }], [.59, .72, "noir+voile"]], "guil", "#f4f3ef", { linteau: "#cfc8bb" }),
    ["bande", .26, .66, 7.05, 7.2, "#efeeea", .95],
  ] },
  // 5916-5920 boul. Monk : 2 étages de brique jaune avec la frise en zigzag; au rez, La Petite Pause pis Linda T Coiffure
  // Esthétique (le néon bleu, le OUVERT rouge, la grande affiche du Bouddha), l'auvent de métal noir.
  1046886054: { n: 2, mur: "#c6a77f", mat: "brique", t: "#e3dccd", p: "plat", el: [
    ["bande", 0, 1, 6.55, 6.85, "#a8875f", .05], ["dents", 6.2, 6.5, "#a8875f"],
    ["bande", 0, .035, 0, 3.5, "#d9c9a8", .08, "pierre"], ["bande", .44, .47, 0, 3.5, "#d9c9a8", .08, "pierre"], ["bande", .82, .85, 0, 3.5, "#d9c9a8", .08, "pierre"], ["bande", .97, 1, 0, 3.5, "#d9c9a8", .08, "pierre"],
    ["bande", .035, .44, 2.9, 3.5, "#8a6a48", .04], ["ens", .07, .33, 2.96, 3.42, "La Petite Pause", "#fbfaf6", "#6b4a2a", { police: "Georgia, serif" }],
    ["vit", .035, .44, .55, 2.8, "dedans:#e6d6bf+affiches5:#ffffff,#e8a04a,#c0302a,#f4d03f,#ffffff", "#2b2b2b", { meneaux: [.5] }],
    ["ens", .5, .74, 2.85, 3.42, "", "#141414", "#ffffff", { lignes: [["LINDA T", 1, "#ffffff"], ["COIFFURE · ESTHÉTIQUE", .8, "#ffffff"], ["(514) 932-2941", .7, "#ff4fa0"]] }],
    ["vit", .47, .6, .5, 2.8, "noir+aff:lindaT", "#2b2b2b"], ["porte", .6, .71, 2.5, "verre", { cadre: "#2b2b2b", recul: .4 }], ["porte", .79, .92, 2.4, "pleine", { couleur: "#1f1f22", marches: 1 }] /* la porte des logements au bout nord (relevé des entrées) */,
    ["vit", .71, .82, .2, 2.8, "aff:bouddha", "#2b2b2b"], ["vit", .85, .97, .2, 2.8, "noir", "#2b2b2b"],
    ["bande", .46, .86, 3.42, 3.56, "#1d1e21", .75],
    ...rangee(4.25, 5.75, [[.38, .47, "noir"], [.54, .63, "noir+rideau"], [.72, .82, "noir"]], "batt", "#2b2b2b", { appui: "#e3dccd" }),
  ] },
  // 5900-5906 boul. Monk, coin sud-ouest de Jacques-Hertel : brique brun-rouge, frise de brique jaune en haut,
  // deux balcons noirs au milieu, le rez en stucco pêche avec les cadres noirs, le bandeau de bardeaux bruns, la pancarte « À LOUER ».
  1046886056: { n: 3, mur: "#8a4a38", mat: "brique", t: "#dcd3c2", p: "plat", el: [
    ["bande", 0, 1, 10.0, 10.4, "#d8c08a", .04, "brique"], ["bande", 0, 1, 9.4, 9.7, "#d8c08a", .04, "brique"],
    ["bande", 0, 1, 0, 3.3, "#e8ccb2", .04], ["bande", 0, 1, 0, .45, "#1f1f22", .06], ["bande", 0, 1, 3.3, 3.95, "#5e4a3e", .35],
    ["porte", .03, .12, 2.3, "pleine", { couleur: "#1c1d20", marches: 1 }],
    ["vit", .16, .46, .8, 2.75, "noir+venitien25", "#1c1d20"], ["vit", .5, .8, .8, 2.75, "noir+papier20", "#1c1d20"],
    ["porte", .88, .97, 2.3, "pleine", { couleur: "#1c1d20", marches: 2 }], ["vit", .86, .99, 2.55, 3.25, "aff:aLouer", "#1c1d20"],
    ...rangee(4.5, 6.0, [[.07, .16, "noir+voile"], [.8, .89, "noir+voile"]], "guil", "#f4f3ef", { linteau: "#cfc8bb" }),
    ["porte", .4, .5, 2.15, "pleine", { couleur: "#3a2a28", y: 4.35 }], ["balcon", .26, .65, 4.3, 1.1, "#2b2d33", "#1e2023"],
    ...rangee(7.5, 9.0, [[.07, .16, "noir+voile"], [.8, .89, "noir"]], "guil", "#f4f3ef", { linteau: "#cfc8bb" }),
    ["porte", .4, .5, 2.15, "vitree", { couleur: "#f4f3ef", y: 7.4 }], ["balcon", .26, .65, 7.35, 1.1, "#2b2d33", "#1e2023"],
  ] },
  // 5921-5929 boul. Monk : 3 étages de brique brun foncé à corniche de brique, balcons de fer noir.
  // OSM la coupe en deux : 1046886051 (bout sud : Spooks & Spanks, les deux portes blanches) pis 1046886052 (bout nord : le dépanneur).
  1046886051: { n: 3, mur: "#523629", mat: "brique", t: "#d8d2c8", p: "plat", el: [
    ["bande", 0, .69, 0, 3.4, "#1d1d20", .04, "brique"],
    ["vit", .02, .38, .5, 3.0, "noir", "#1d1d20"], ["porte", .39, .49, 2.35, "verre", { cadre: "#1d1d20", contenu: "noir", recul: .2, marches: 2, marche: "#2a2b2e" }], ["vit", .51, .69, .3, 3.0, "noir+aff:spooks", "#1d1d20"],
    ["porte", .69, .81, 2.25, "pleine", { couleur: "#f4f3ef", imposte: .55, chambranle: "#f4f3ef", hublot: true, marches: 1 }], ["bande", .81, .85, 0, 3.4, "#c64a2c", .05, "brique"],
    ["porte", .85, .97, 2.25, "pleine", { couleur: "#f4f3ef", imposte: .55, chambranle: "#f4f3ef", hublot: true, marches: 1 }], ["bande", .97, 1, 0, 3.4, "#c64a2c", .05, "brique"],
    ...rangee(4.4, 5.9, [[.08, .17, "noir", { clim: true }], [.22, .31, "noir+voile"], [.54, .64, "noir+voile"]], "guil", "#f4f3ef", { linteau: "#cfc8bb" }),
    ["porte", .7, .79, 2.15, "vitree", { couleur: "#f4f3ef", y: 4.3 }], ["balcon", .34, .82, 4.25, 1.1, "#a29d96", "#1e2023"],
    ...rangee(7.5, 9.0, [[.13, .24, "noir"], [.58, .68, "noir+voile"]], "guil", "#f4f3ef", { linteau: "#cfc8bb" }),
    ["porte", .45, .54, 2.15, "vitree", { couleur: "#f4f3ef", y: 7.4 }], ["balcon", .2, .76, 7.35, 1.1, "#a29d96", "#1e2023"],
    ["dents", 10.05, 10.35, "#3e2a20"],
  ] },
  1046886052: { n: 3, mur: "#523629", mat: "brique", t: "#d8d2c8", p: "plat", el: [
    ["bande", 0, .07, 0, 3.4, "#c64a2c", .05, "brique"], ["bande", .9, 1, 0, 3.4, "#c64a2c", .05, "brique"], ["bande", .07, .9, 0, .6, "#f1efea", .05, "brique"],
    ["ens", .0, .45, 2.95, 3.5, "dépanneur", "#fbfbf9", "#1a1a1a", { gras: "900" }], ["ens", .48, .98, 2.95, 3.5, "dépanneur", "#fbfbf9", "#1a1a1a", { gras: "900" }],
    ["vit", .08, .27, .6, 2.85, "dedans:#ece8e0+aff:bieresImportees", "#d9d9d6"], ["porte", .27, .42, 2.45, "verre", { cadre: "#d9d9d6", contenu: "dedans:#ece8e0+affiches3:#ffffff,#f2d58a,#ffffff", marches: 2 }],
    ["vit", .42, .9, .6, 2.85, "dedans:#ece8e0+aff:depanneurD", "#d9d9d6"],
    ...rangee(4.4, 5.9, [[.03, .14, "noir+voile"], [.54, .66, "noir+voile"]], "guil", "#f4f3ef", { linteau: "#cfc8bb" }),
    ["porte", .27, .38, 2.15, "vitree", { couleur: "#f4f3ef", y: 4.3 }], ["balcon", .17, .75, 4.25, 1.1, "#a29d96", "#1e2023"],
    ...rangee(7.5, 9.0, [[.0, .08, "noir", { clim: true }], [.6, .7, "noir+voile"]], "guil", "#f4f3ef", { linteau: "#cfc8bb" }),
    ["porte", .35, .48, 2.15, "vitree", { couleur: "#f4f3ef", y: 7.4 }], ["balcon", .2, .5, 7.35, 1.0, "#a29d96", "#1e2023"],
    ["dents", 10.05, 10.35, "#3e2a20"],
  ] },
  // 5943-5945 boul. Monk : 2 étages de brique rouge à corniche de brique en denticules, la longue galerie blanche du deuxième,
  // la porte rouge à imposte.
  1046886050: { n: 2, mur: "#9a4b3a", mat: "brique", t: "#e3ddd2", p: "plat", el: [
    ["dents", 6.25, 6.55, "#7f3d2f"], ["bande", 0, 1, 6.55, 6.85, "#7f3d2f", .08],
    ...rangee(1.0, 2.7, [[.37, .5, "noir+voile"], [.57, .7, "noir+rideau"]], "guil", "#f4f3ef", { appui: "#e3ddd2" }),
    ["porte", .78, .88, 2.3, "pleine", { couleur: "#6e2a2a", imposte: .4, marches: 1 }],
    ["balcon", 0, 1, 3.9, 1.3, "#f2f1ee", "#f4f3ef"], ...[.02, .35, .68, .98].map((x) => ["boite", x - .012, x + .012, 0, 3.9, 1.25, "#f4f3ef"]),
    ...rangee(4.45, 5.95, [[.1, .2, "noir+voile"], [.62, .74, "noir+voile"]], "guil", "#f4f3ef"),
    ["porte", .33, .43, 2.15, "vitree", { couleur: "#f4f3ef", y: 4.1 }],
  ] },
  // 5951 boul. Monk : Eurofishing. Un étage, le grand bandeau de tôle brune nervurée (l'ancien lettrage tout pâli),
  // la petite enseigne « Fishing Tackles », l'auvent brun, les colonnes de brique beige (celle de droite couverte de lierre).
  1046886049: { n: 1.25, mur: "#d6c7aa", mat: "brique", t: "#d6c7aa", p: "plat", el: [
    ["bande", .1, .9, 3.3, 4.6, "#6f4d3f", .22], ["ens", .14, .45, 3.0, 3.3, "Fishing Tackles", "#ffffff", "#2a6fc0", { police: "Georgia, serif", boite: true, prof: .1, bord: "#d9d9d6" }],
    ["bande", .1, .9, 2.85, 3.0, "#5a3a2c", .9], ["bande", .0, .1, 0, 4.6, "#d6c7aa", .12, "brique"], ["bande", .9, 1, 0, 4.6, "#d6c7aa", .12, "brique"],
    ["porte", .11, .26, 2.45, "verre", { cadre: "#3a3a38", marches: 1 }], ["vit", .27, .72, .4, 2.7, "dedans:#e6e2d6+aff:fishing", "#3a3a38", { meneaux: [.5] }], ["porte", .74, .88, 2.45, "verre", { cadre: "#3a3a38" }],
    ["bande", .9, 1, .3, 4.4, "#4f7a32", .16],
  ] },
  // 5975 boul. Monk : la lunetterie Les Binocles (pas une galerie : sur Street View d'août 2024, une affiche « Galerie · Atelier » était
  // juste collée dans sa vitrine). Un étage tout noir devant, l'auvent noir au-dessus de la porte, le numéro blanc, pis l'enseigne en lame
  // blanche qui sort du mur au-dessus de la vitrine, « les binocles » écrit à la verticale en lettres noires (le dessin de lunettes du logo,
  // on le redessine pas).
  1046862592: { n: 1.3, mur: "#1b1b1d", mat: "uni", t: "#2a2a2c", p: "plat", el: [
    // le 5977 : la porte est reculée d'environ 60 cm sous son auvent noir (photo du trottoir, nov. 2026)
    ["porte", .05, .2, 2.4, "pleine", { couleur: "#2a2a2c", recul: .6, sol: "#3a3a3c" }], ["auvent", .02, .24, 3.0, 3.9, .9, "#151517"], ["ens", .03, .14, 3.95, 4.2, "5977", null, "#ffffff"],
    ["vit", .26, .72, .5, 2.9, "noir+aff:binocles5975", "#111113"], ["lame", .505, 3.4, 4.1, .62, "les binocles", "#ffffff", "#1b1b1d", "#1b1b1d"],
    ["porte", .75, .93, 2.6, "verre", { cadre: "#111113", recul: .25 }], ["auvent", .72, .98, 3.0, 3.9, .9, "#151517"], ["ens", .88, .99, 3.95, 4.2, "5975", null, "#ffffff"],
  ] },
  // 5981-5985 boul. Monk : la maison de brique rouge, porte blanche, perron avec garde-corps noirs, balcon au deuxième, la petite clôture.
  1046862591: { n: 2, mur: "#9b4a3b", mat: "brique", t: "#e6e1d8", p: "plat", el: [
    ...rangee(.9, 2.6, [[.15, .29, "noir+voile"], [.7, .83, "noir+rideau"]], "guil", "#f4f3ef"),
    // la galerie basse (3 marches) le long de la façade, avec son garde-corps noir : l'escalier arrive devant la porte du sud,
    // pis la 2e porte blanche est au bout nord, sur la même galerie (Street View, août 2024)
    ["boite", .18, .97, 0, .65, 1.3, "#8d8378"], ["boite", .42, .55, 0, .48, 1.6, "#9b968f"], ["boite", .42, .55, 0, .31, 1.9, "#9b968f"],
    ["garde", .18, .42, .65, 1.3, "g"], ["garde", .55, .97, .65, 1.3, "d"],
    ["porte", .42, .55, 2.2, "pleine", { couleur: "#f4f3ef", chambranle: "#f4f3ef", y: .65 }],
    ["porte", .84, .96, 2.2, "pleine", { couleur: "#f4f3ef", chambranle: "#f4f3ef", y: .65 }],
    ["balcon", .25, .7, 3.9, 1.0, "#9b968f", "#1e2023"], ...rangee(4.4, 5.9, [[.15, .29, "noir+voile"], [.55, .68, "noir+voile"]], "guil", "#f4f3ef"),
    ["porte", .38, .5, 2.1, "vitree", { couleur: "#f4f3ef", y: 4.0 }],
  ] },
  // 5987-5991 boul. Monk : la petite maison blanche en retrait (galerie blanche au deuxième), pis le déclin noir
  // avec le rez blanc, la fenêtre givrée avec son affiche pis la porte foncée.
  1046862590: { n: 2, mur: "#f2f1ee", mat: "uni", t: "#e6e1d8", p: "plat", segs: [
    // (relevé des entrées, déc. 2026) au nord : l'entrée des logements est un vestibule ouvert reculé d'environ 1,4 m, plancher vert pis une marche
    { el: [["porte", .38, .98, 2.3, "pleine", { couleur: "#f4f3ef", marches: 1, recul: 1.4, sol: "#3f8f4f", murNiche: "#f2f1ee" }], ["balcon", 0, 1, 3.4, 1.0, "#f2f1ee", "#f4f3ef"], ...rangee(4.0, 5.5, [[.25, .75, "noir+voile"]], "guil", "#f4f3ef"), ["auvent", 0, 1, 6.0, 6.4, .6, "#e8e6e1"]] },
    { el: [["bande", 0, 1, 3.3, 7.0, "#1f2024", .04], ["vit", .03, .46, .6, 2.7, "film:rgba(240,240,236,.92)+affiches1:#2f6fd0", "#f4f3ef"], ["porte", .49, .67, 2.3, "pleine", { couleur: "#2a2b2f", recul: .8, marches: 2 }],
      ["vit", .69, .97, .6, 2.7, "film:rgba(240,240,236,.92)+affiches1:#2f6fd0", "#f4f3ef"], // la porte du commerce est reculée entre les deux vitrines tapissées
      ...rangee(4.1, 5.6, [[.12, .55, "noir+voile"]], "coul", "#f4f3ef")] },
  ] },
  // 6021 boul. Monk : Poulet Fou. 2 étages de brique peinte gris foncé, la grande enseigne noire « POULET FOU »,
  // l'auvent bleu peint, la porte orange, l'enseigne verticale jaune au deuxième.
  1046862587: { n: 2.4, mur: "#3b3c44", mat: "brique", t: "#d6d2ca", p: "plat", el: [
    ["vit", 0, 1, 3.25, 3.95, "noirmat:#141414", "#141414", { ep: .05 }], ["ens", .18, .82, 3.35, 3.9, "POULET FOU", null, "#f08a2a", { gras: "900", z: .1 }],
    ["vit", .01, .82, 2.75, 3.2, "aff:pouletFouAuvent", "#2f7fd0", { ep: .04 }],
    ["vit", .02, .33, .35, 2.7, "dedans:#2f5fb0+affiches2:#ffffff,#f2c230", "#e8e6e1"], ["porte", .34, .47, 2.4, "verre", { cadre: "#e8e6e1", contenu: "dedans:#d6d2ca+affiches1:#ffffff", marches: 1 }],
    ["vit", .48, .8, .35, 2.7, "dedans:#2f5fb0+affiches2:#f2c230,#ffffff", "#e8e6e1"], ["porte", .84, .98, 2.4, "vitree", { couleur: "#e8562a", marches: 1 }],
    ...rangee(4.45, 5.95, [[.22, .34, "noir+voile"], [.44, .56, "noir+store30"], [.7, .83, "noir", { clim: true }]], "guil", "#f4f3ef"),
    ["ens", .9, .98, 4.2, 6.6, "POULET", "#f2b630", "#c62828", { boite: true, prof: .45 }],
  ] },
  // 6011-6017 boul. Monk : Ongle Spa Mimi. 3 étages de brique rouge, l'enseigne grise aux lettres dorées,
  // la devanture dorée avec le téléphone, le néon, les plantes, le OUVERT; deux balcons noirs à droite.
  1046862588: { n: 3, mur: "#9d4c3b", mat: "brique", t: "#e3ddd2", p: "plat", el: [
    ["ens", .01, .38, 3.2, 3.7, "ONGLE SPA MIMI", "#55504c", "#d8b850", { police: "Georgia, serif", gras: "400" }], ["bande", .38, 1, 3.2, 3.75, "#ecebe7", .05],
    ["bande", .01, .99, 0, 3.2, "#b9a24c", .03], ["vit", .02, .27, .55, 2.6, "noir+aff:ongleSpa", "#b9a24c"], ["vit", .02, .27, 2.62, 3.12, "noirmat:#1f1f1f+aff:tel6017", "#b9a24c"],
    ["boite", .02, .52, 0, .31, .3, "#c4c0b8"], // la longue marche devant la vitrine de gauche pis l'entrée reculée
    ["porte", .27, .5, 2.4, "verre", { cadre: "#b9a24c", double: true, contenu: "dedans:#e6e2da+affiches2:#ffffff,#ffffff", recul: .8, y: .31 }],
    ["vit", .52, .78, .45, 3.0, "dedans:#d8cfc2+ouvert", "#b9a24c"], ["porte", .82, .96, 2.45, "verre", { cadre: "#b9a24c", marches: 1 }],
    ...rangee(4.4, 5.9, [[.17, .3, "noir+venitien80"], [.68, .8, "noir+voile"]], "guil", "#f4f3ef"), ["porte", .52, .6, 2.1, "vitree", { couleur: "#f4f3ef", y: 4.25 }],
    ["balcon", .42, .82, 4.2, 1.1, "#a29d96", "#1e2023"], ...rangee(7.5, 9.0, [[.17, .29, "noir+venitien90"], [.5, .6, "noir+voile"], [.68, .78, "noir+voile"]], "guil", "#f4f3ef"),
    ["balcon", .42, .82, 7.3, 1.1, "#a29d96", "#1e2023"],
  ] },
  // 6003 boul. Monk : Rembourrage. 3 étages de brique rouge, l'enseigne « REMBOURRAGE », les deux auvents bleus,
  // le revêtement blanc, deux balcons de fer forgé noir l'un au-dessus de l'autre.
  1046862589: { n: 3, mur: "#a4533f", mat: "brique", t: "#e6e1d8", p: "plat", el: [
    ["ens", .0, .7, 3.2, 3.75, "REMBOURRAGE", "#f3e4e2", "#c62838", { boite: true, bord: "#2a2b33", police: "Georgia, serif" }], ["bande", .7, 1, 3.2, 3.75, "#ecebe7", .05],
    ["auvent", .0, .25, 2.65, 3.15, .7, "#2f5fb0"], ["auvent", .5, .77, 2.65, 3.15, .7, "#2f5fb0"], ["bande", .25, .5, 2.65, 3.15, "#c89a62", .06],
    ["vit", .01, .25, .45, 2.6, "dedans:#e1d8cc+affiches2:#ffffff,#c62838", "#2a2b33"], ["porte", .27, .47, 2.4, "verre", { cadre: "#2a2b33", contenu: "dedans:#e1d8cc+affiches1:#ffffff", recul: .5, marches: 1, sol: "#b7ab98" }],
    ["vit", .5, .77, .45, 2.6, "dedans:#e1d8cc+affiches2:#c62838,#ffffff", "#2a2b33"], ["porte", .82, .95, 2.4, "vitree", { couleur: "#8a8d92", contenu: "film:rgba(214,218,220,.9)", marches: 1 }],
    ...rangee(4.4, 5.9, [[.11, .26, "noir+voile"], [.79, .88, "noir+voile"]], "coul", "#f4f3ef"), ["porte", .43, .5, 2.1, "vitree", { couleur: "#f4f3ef", y: 4.3 }], ["porte", .55, .62, 2.1, "vitree", { couleur: "#f4f3ef", y: 4.3 }],
    ["balcon", .38, .72, 4.25, 1.0, "#ecebe7", "#1e2023"], ...rangee(7.5, 9.0, [[.11, .26, "noir+voile"], [.79, .88, "noir"]], "coul", "#f4f3ef"),
    ["porte", .43, .5, 2.1, "vitree", { couleur: "#f4f3ef", y: 7.4 }], ["porte", .55, .62, 2.1, "vitree", { couleur: "#f4f3ef", y: 7.4 }], ["balcon", .38, .72, 7.35, 1.0, "#ecebe7", "#1e2023"],
    ["bande", .38, .72, 9.6, 9.75, "#8a3a2c", .7],
  ] },
  // 6025 boul. Monk : 3 étages de brique rouge, porte noire à imposte, la vitrine givrée blanche sous le revêtement blanc,
  // deux balcons noirs (des chaises rouges sur celui du deuxième).
  1046862586: { n: 3, mur: "#9b4a3b", mat: "brique", t: "#e6e1d8", p: "plat", el: [
    // au sud : la porte noire vitrée du 6027 à ras du trottoir, pis l'entrée reculée de 1,2 m (murs gris), pis les vitrines givrées (relevé des entrées, déc. 2026)
    ["porte", .03, .11, 2.5, "verre", { cadre: "#1d1e21", contenu: "noir" }], ["ens", .03, .11, 2.62, 2.8, "6027", null, "#f4f3ef"],
    ["bande", .3, 1, 3.1, 3.8, "#efeeea", .05], ["porte", .13, .28, 2.3, "pleine", { couleur: "#1d1e21", imposte: .45, recul: 1.2, murNiche: "#b9bcc0", sol: "#8e8f93" }],
    ["vit", .3, .97, .4, 3.0, "film:rgba(242,242,240,.94)+affiches1:#e8a04a", "#f4f3ef", { meneaux: [.33, .66] }],
    ...rangee(4.4, 5.9, [[.1, .2, "noir+voile"], [.62, .74, "noir+voile"]], "guil", "#f4f3ef"), ["porte", .36, .46, 2.15, "vitree", { couleur: "#f4f3ef", y: 4.3 }], ["balcon", .25, .8, 4.25, 1.1, "#a29d96", "#1e2023"],
    ...rangee(7.5, 9.0, [[.08, .18, "noir+voile"], [.62, .74, "noir"]], "guil", "#f4f3ef"), ["porte", .3, .4, 2.15, "vitree", { couleur: "#f4f3ef", y: 7.4 }], ["balcon", .22, .72, 7.35, 1.1, "#a29d96", "#1e2023"],
  ] },
  // 6029 boul. Monk : la maison de brique orangée. La porte en arc en haut des cinq marches (l'auvent gris « 6029 MONK »),
  // la baie arrondie à droite avec ses trois fenêtres pis le soupirail à barreaux, le balcon noir au deuxième avec la porte-fenêtre en arc.
  1046862585: { n: 2, mur: "#c25e3e", mat: "brique", t: "#e8e4dc", p: "plat", el: [
    ["porte", .06, .22, 2.4, "verre", { cadre: "#7a7d82", marches: 5, imposte: .5 }], ["auvent", .02, .26, 3.65, 4.0, .9, "#6e7176"], ["ens", .07, .21, 3.72, 3.92, "6029 MONK", null, "#ffffff", { z: .5 }],
    ["baie", .34, .82, 3.6, 1.0, "#c25e3e"], ["fen", .38, .43, 1.4, 3.1, "fixe", "#2b2d33", "noir", { appui: "#e8e4dc", z: .62 }], ["fen", .5, .66, 1.4, 3.1, "fixe", "#2b2d33", "noir", { appui: "#e8e4dc", z: 1.0 }],
    ["fen", .73, .78, 1.4, 3.1, "fixe", "#2b2d33", "noir", { z: .62 }], ["fen", .52, .64, .25, .9, "fixe", "#2b2d33", "noir+aff:barreaux", { appui: false, z: 1.0 }],
    ["balcon", .26, 1, 3.95, 1.4, "#55575c", "#1e2023"], ["porte", .44, .7, 2.4, "vitree", { couleur: "#2b2d33", y: 4.05 }], ["fen", .1, .2, 4.4, 5.9, "guil", "#f4f3ef", "noir+voile"],
  ] },
  // 6031-6033 boul. Monk : Terry & Bill. L'enseigne blanche « TERRY & BILL / Lettrage / Imprimerie, Signalisation, Conception graphique »
  // (sans leur logo), le néon « CARTES D'AFFAIRES », le bonhomme sourire, la porte grise découpée.
  1046862584: { n: 2, mur: "#8f6a52", mat: "brique", t: "#ddd6cb", p: "plat", el: [
    ["ens", .02, .98, 3.0, 3.75, "", "#fbfbf9", "#1f4fa0", { boite: true, bord: "#d9d9d6", lignes: [["TERRY & BILL  ·  Lettrage", 1.3, "#1f4fa0"], ["IMPRIMERIE · SIGNALISATION · CONCEPTION GRAPHIQUE", .9, "#1f4fa0"]] }],
    ["porte", .03, .17, 2.3, "verre", { cadre: "#2a2a2c", contenu: "dedans:#e8e2d6+affiches2:#ffffff,#f2d58a", marches: 1 }],
    ["vit", .19, .78, .45, 2.85, "dedans:#e3ddd2+aff:cartesAffaires", "#2a2a2c", { meneaux: [.55] }],
    ["porte", .82, .96, 2.3, "pleine", { couleur: "#9fa3a8", hublot: true, marches: 1 }],
    ...rangee(4.3, 5.8, [[.15, .4, "noir+voile"], [.6, .85, "noir+store40"]], "coul", "#f4f3ef"),
  ] },
  // 6035-6045 boul. Monk : le H2O MMA. Le haut en béton gris à nervures verticales avec sa rangée de fenêtres,
  // la longue vitrine givrée avec la bande noire des disciplines (BOOT CAMP, CROSS TRAINING, KICKBOXING, MMA, YOGA...) pis les affiches de combattants.
  1046862583: { n: 2, mur: "#958b7d", mat: "uni", t: "#bdb6aa", p: "plat", el: [
    ["bande", 0, 1, 3.3, 4.1, "#c2bdb4", .06], ["bande", 0, 1, 0, .5, "#b8b2a8", .12],
    // (relevé des entrées, déc. 2026, vues de face pis en biais) : les vitrines H2O sont à ras; les deux entrées sont reculées d'environ 1,2 m,
    // celle du 6047 au bout sud (porte vitrée au fond, murs gris) pis celle du gym au bout nord
    ["porte", .0, .085, 2.5, "verre", { cadre: "#3a3c40", recul: 1.2, murNiche: "#b3aea5", sol: "#a7a39b", double: true }],
    ["vit", .09, .86, .5, 3.05, "aff:h2oBas", "#3a3c40", { meneaux: [.1, .2, .3, .4, .5, .6, .7, .8, .9], traverse: 2.6 }],
    ["vit", .09, .86, 2.6, 3.05, "aff:h2oHaut", "#3a3c40", { ep: .04 }],
    ["porte", .88, .97, 2.5, "verre", { cadre: "#3a3c40", recul: 1.2, murNiche: "#b3aea5", sol: "#a7a39b" }], ["bande", 0, .07, .5, 3.3, "#55575c", .03],
    ...rangee(4.6, 6.2, [[.035, .09, "noir+store20"], [.12, .15, "noir"], [.17, .25, "noir+venitien30"], [.29, .335, "noir"], [.36, .4, "noir"], [.42, .47, "noir+affiches1:#ffffff"], [.49, .535, "noir"], [.59, .71, "noir+venitien20"], [.73, .79, "noir"], [.84, .92, "noir"]], "coul", "#e6e4df", { appui: false }),
    ...[.12, .27, .42, .57, .72, .87].map((x) => ["boite", x, x + .006, 4.1, 7.2, .04, "#7e756a"]),
  ] },
  // 6047-6051 boul. Monk : Les Trouvailles. 2 étages de brique beige, l'auvent noir avec les lettres rouges pis les bannières rouges
  // (« LIQUIDATION »), la pancarte bleue du téléphone, la porte blanche avec le bloc de verre au-dessus.
  1046862582: { n: 2, mur: "#cfb48c", mat: "brique", t: "#e3dccd", p: "plat", el: [
    ["vit", .0, .86, 3.0, 3.6, "noirmat:#141414", "#141414", { ep: .04 }], ["ens", .2, .7, 3.05, 3.55, "LES TROUVAILLES", null, "#e8302a", { gras: "900", z: .1 }],
    ["ens", .03, .18, 3.1, 3.5, "LIQUIDATION", "#d8302a", "#ffffff", { z: .1 }], ["vit", .72, .85, 3.1, 3.5, "noirmat:#d8302a+aff:lignesBlanches", "#d8302a", { ep: .03 }],
    ["vit", .02, .64, .4, 2.85, "dedans:#e8e2d6+aff:trouvailles", "#2a2a2c"], ["porte", .66, .82, 2.5, "verre", { cadre: "#2a2a2c", contenu: "dedans:#e8e2d6+affiches2:#ffffff,#ffffff" }],
    ["bande", .86, 1, 0, 3.6, "#d6d2ca", .04], ["porte", .88, .98, 2.2, "pleine", { couleur: "#f4f3ef", hublot: true, marches: 1 }], ["vit", .89, .96, 2.55, 3.1, "aff:blocsVerre", "#d6d2ca"],
    ...rangee(4.3, 5.8, [[.08, .34, "noir+voile"], [.46, .78, "noir+rideau"]], "coul", "#6b4a34", { appui: "#e3dccd" }),
  ] },
  // 6053 boul. Monk : Prime Time Training Studio. Brique peinte rouge, la vitrine givrée avec le lettrage rouge (« FERMÉ » sur la porte),
  // l'enseigne blanche en haut (cachée en partie par l'arbre), la porte blanche.
  1046862581: { n: 2, mur: "#8e2b2b", mat: "brique", t: "#e3ddd2", p: "plat", el: [
    ["ens", .1, .62, 3.05, 3.6, "Prime Time Training Studio", "#f4f3ef", "#2a2a2c", { boite: true, bord: "#d9d6d0" }],
    ["vit", .05, .4, .45, 2.85, "aff:primeTime", "#d9d9d6"], ["boite", 0, .8, 0, .31, .35, "#c4c0b8"], ["porte", .4, .52, 2.4, "verre", { cadre: "#d9d9d6", contenu: "film:rgba(240,240,238,.9)+aff:ferme", y: .31 }],
    ["vit", .52, .78, .45, 2.85, "aff:primeTime", "#d9d9d6"], ["porte", .84, .96, 2.3, "pleine", { couleur: "#f4f3ef", hublot: true }],
    ...rangee(4.3, 5.8, [[.12, .4, "noir+voile"], [.55, .78, "noir"]], "coul", "#f4f3ef"),
  ] },
  // 6061-6063 boul. Monk : Coiffure Inter Plus. 3 étages de brique rouge, l'auvent rose « Coiffure Inter Plus »,
  // les vitrines pleines de photos de coiffures, une fenêtre en blocs de verre au deuxième, le balcon noir au troisième.
  1046862580: { n: 3, mur: "#9d4a3b", mat: "brique", t: "#e6e1d8", p: "plat", el: [
    ["bande", 0, 1, 3.05, 3.3, "#6b4a3a", .05], ["auvent", .2, .78, 2.6, 3.2, .9, "#e0525e"], ["ens", .24, .74, 2.68, 2.98, "Coiffure Inter Plus", null, "#ffffff", { police: "Georgia, serif", gras: "400", z: .93 }],
    ["vit", .03, .33, .5, 2.55, "dedans:#ece4d8+aff:coiffureModeles", "#c9b26a"], ["porte", .34, .48, 2.4, "verre", { cadre: "#c9b26a", contenu: "dedans:#ece4d8+affiches2:#ffffff,#e0525e", recul: .8 }],
    ["vit", .5, .7, .5, 2.55, "dedans:#ece4d8+aff:coiffureModeles+ouvert", "#c9b26a"], ["porte", .8, .93, 2.3, "pleine", { couleur: "#f4f3ef", marches: 1 }], ["bande", 0, 1, 0, .5, "#efeeea", .05],
    ["fen", .03, .19, 4.4, 5.9, "guil", "#f4f3ef", "noir+voile"], ["fen", .38, .53, 4.4, 5.9, "fixe", "#dfe6ea", "aff:blocsVerre"], ["fen", .72, .9, 4.4, 5.9, "guil", "#f4f3ef", "noir+voile"],
    ["fen", .0, .15, 7.5, 9.0, "guil", "#f4f3ef", "noir+voile"], ["porte", .3, .43, 2.15, "vitree", { couleur: "#f4f3ef", y: 7.4 }], ["porte", .62, .76, 2.15, "vitree", { couleur: "#f4f3ef", y: 7.4 }],
    ["balcon", .2, 1, 7.35, 1.2, "#2b2d33", "#1e2023"],
  ] },
  // 6067 boul. Monk : brique rouge en haut, le rez en pierre rustique grise, la grande vitrine noire vide, la porte noire avec ses deux lampes.
  1046862579: { n: 2, mur: "#9a4a3a", mat: "brique", t: "#d9d3c9", p: "plat", el: [
    ["bande", 0, 1, 0, 3.7, "#a9a49c", .05, "pierre"], ["vit", .04, .22, .35, 3.05, "noir", "#1d1e21"], ["porte", .23, .49, 2.6, "verre", { cadre: "#1d1e21", double: true, recul: 1.2, sol: "#9c9890" }], ["vit", .5, .72, .35, 3.05, "noir", "#1d1e21"], ["porte", .78, .9, 2.4, "pleine", { couleur: "#1d1e21", hublot: true }],
    ["lampe", .76, 2.7, "#1d1e21"], ["lampe", .92, 2.7, "#1d1e21"],
    ...rangee(4.3, 5.8, [[.15, .26, "noir"], [.4, .52, "noir+voile"], [.66, .78, "noir"]], "coul", "#1d1e21", { appui: "#d9d3c9" }),
  ] },
  // 6071-6075 boul. Monk : 3 étages de brique jaune; au rez, la Soupe populaire Mission (« Au nom de l'amour ») avec le cadre vert,
  // la grille pliante, la porte verte (avec ses tags) pis les deux pots de fleurs suspendus. Pas de pancarte de courtier (demande d'Éric).
  1046862578: { n: 3, mur: "#d9c49a", mat: "brique", t: "#e8e2d4", p: "plat", el: [
    ["bande", 0, 1, 0, 3.4, "#d9d3c4", .04], ["bande", .17, .98, 2.75, 3.0, "#2f7a4a", .06],
    ["porte", .02, .1, 2.4, "pleine", { couleur: "#2f9a5a", chambranle: "#d6ccae" }], ["ens", .025, .095, .35, 2.38, "", null, "#ffffff", { dessin: "aff:tagsPorteSoupe", z: .125, res: 200 }], ["vit", .17, .4, .35, 2.7, "noir+aff:soupeMission", "#2f7a4a"],
    ["porte", .41, .63, 2.5, "verre", { cadre: "#2f7a4a", recul: .5, contenu: "dedans:#d9d3c4+aff:barreaux" }], ["vit", .62, .9, .35, 2.7, "noir+aff:soupeMission+affiches1:#e8453c", "#2f7a4a"],
    ["boite", .2, .24, 3.15, 3.45, .3, "#b8643a"], ["boite", .72, .76, 3.15, 3.45, .3, "#b8643a"],
    ...rangee(4.4, 5.9, [[.25, .33, "noir+voile"], [.72, .8, "noir", { clim: true }]], "guil", "#f4f3ef"), // la pancarte du courtier : enlevée (demande d'Éric, déc. 2026)
    ...rangee(7.5, 9.0, [[.25, .33, "noir+voile"], [.72, .8, "noir+voile"]], "guil", "#f4f3ef"),
  ] },
  // 6077-6081 boul. Monk : 3 étages de brique peinte blanche, le rez en blocs de béton gris avec l'entrée en retrait au milieu.
  1046862577: { n: 3, mur: "#e9e9e6", mat: "brique", t: "#cfcfcb", p: "plat", el: [
    ["bande", 0, 1, 0, 3.5, "#86807a", .05], ["vit", .03, .14, .5, 2.9, "noir", "#55575c"],
    ["bande", .3, .45, 0, 3.5, "#9a948d", .18], ["bande", .62, .77, 0, 3.5, "#9a948d", .18], ["porte", .48, .6, 2.4, "verre", { cadre: "#4a4c50", recul: .8 }],
    ...rangee(4.3, 5.8, [[.15, .42, "noir+rideau"], [.6, .9, "noir+voile"]], "coul", "#55575c"),
    ...rangee(7.4, 8.9, [[.17, .43, "noir+voile"], [.48, .56, "noir"], [.64, .92, "noir", { clim: true }]], "coul", "#55575c"),
  ] },
  // 6083-6089 boul. Monk : AirMax, d'après la photo de Lasnier (déc. 2026) pis Street View de face (août 2024). Le rez au complet en aluminium
  // argent : la petite vitre du coin (les heures collées), la porte 6087 (une marche, son numéro dans l'imposte), les trois grandes vitres
  // avec leurs affiches (« Parce qu'au Québec, / l'hiver y fait froid... / ...mais l'été y fait chaud! », le téléphone, le site,
  // les fournaises, la femme aux bras ouverts, les climatiseurs, la vague bleue), le panneau plein, la porte 6085, pis le panneau de l'interphone.
  // En haut, la grande bande d'aluminium blanc : l'enseigne est enlevée, il reste la trace pâle du rond pis des lettres. Le balcon de fer forgé
  // noir est posé dessus, au deuxième, du côté de la ruelle.
  1046862576: { n: 2, mur: "#8c6c54", mat: "brique", t: "#d9d3c9", p: "plat", el: [
    ["boite", 0, 1, 2.75, 3.95, .25, "#eceeef"], ["ens", .04, .62, 3.05, 3.75, "", null, "#000000", { z: .256, dessin: "aff:fantomeAirmax" }],
    ["bande", 0, .14, 0, .75, "#c9cdd2", .03], ["bande", .251, .615, 0, .75, "#c9cdd2", .03], ["bande", .615, .79, 0, .75, "#aeb4ba", .03],
    ["bande", .79, .845, 0, 2.75, "#d6dade", .03], ["bande", .947, 1, 0, 2.75, "#cfd3d7", .03], ["boite", .962, .985, 1.3, 1.46, .06, "#8a8f95"],
    ["vit", .011, .134, .75, 2.7, "aff:airmaxG", "#c3c7cc", { traverse: [2.14] }],
    ["porte", .14, .251, 2.05, "verre", { cadre: "#c3c7cc", contenu: "aff:porteAirmax87", imposte: .62, contImposte: "aff:n6087", marches: 1 }],
    ["vit", .256, .79, .75, 2.7, "noir", "#c3c7cc", { meneaux: [.331, .672], traverse: [2.14], vitres: ["aff:airmax1", "aff:airmax2", "aff:airmax3"] }],
    ["photo", .4374, .6102, .75, 2.7, "airmaxFille"], // la vraie affiche de la vitre du milieu (photo de Lasnier, avec la permission de la propriétaire)
    ["porte", .845, .947, 2.05, "verre", { cadre: "#c3c7cc", contenu: "aff:porteAirmax85", imposte: .62, contImposte: "aff:n6085" }],
    ["balcon", .13, .44, 3.95, .3, "#eceeef", "#1e2023"],
    ...rangee(4.4, 5.9, [[.1, .22, "noir"], [.4, .52, "noir+voile"], [.7, .82, "noir"]], "fixe", "#efefec", { arc: "#5a3a2a" }), ["dents", 6.25, 6.55, "#5a3a2a"],
  ] },
  // 6211 boul. Monk : 3 étages de brique brun-rouge avec les cadres de béton beige autour des rangées de fenêtres,
  // le rez beige avec deux panneaux en creux pis le numéro, deux vitrines fermées par des grilles blanches, la porte noire.
  // Le Subway (6201 boul. Monk, coin Jolicoeur) : 3 étages de brique brun-rouge, les fenêtres groupées deux par deux dans des
  // cadres de béton, le rez en pierre grise rustique. Sur Monk : la porte noire des logements, la vitrine sous l'auvent vert
  // (l'affiche du sandwich), la porte double vitrée en retrait au coin, pis « SUBWAY » en lettres jaunes simples sur la pierre
  // (pas de logo). Sur Jolicoeur : le même lettrage au coin, quatre auvents verts (« SUBWAY » sur deux), les vitrines, la porte
  // blanche vitrée, la porte noire au bout, pis les deux cages d'escalier avec leurs fenêtres en quinconce.
  547329997: { n: 3, mur: "#8a4a38", mat: "brique", t: "#cfc8bc", p: "plat", el: [
    ["bande", 0, 1, 0, 4.65, "#b8b3ad", .1, "pierre", { troue: true }], // le rez de pierre, troué vis-à-vis des vitrines pis des portes
    ["porte", .06, .17, 2.6, "pleine", { couleur: "#1d1e24", recul: .15, chambranle: "#a8a39c", imposte: .4 }],
    ["vit", .23, .6, .9, 3.0, "noir", "#c9ccd0", { meneaux: [.5], vitres: ["aff:subwayM1", "aff:subwayM2"] }], ["auvent", .22, .6, 3.1, 3.7, .8, "#1f5f3a"],
    ["porte", .68, .86, 2.6, "verre", { cadre: "#c9ccd0", recul: .35, double: true, imposte: .5, marches: 1, contenu: ["aff:subwayPorteG", "aff:subwayPorteD"], contImposte: "aff:n6201" }],
    ["ens", .44, .93, 3.85, 4.6, "SUBWAY", null, "#ffd21f", { gras: "900", z: .16 }],
    ["bande", .12, .46, 5.2, 6.8, "#c9c2b5", .06], ["bande", .54, .88, 5.2, 6.8, "#c9c2b5", .06], ["bande", .12, .46, 7.95, 9.55, "#c9c2b5", .06], ["bande", .54, .88, 7.95, 9.55, "#c9c2b5", .06],
    ...rangee(5.37, 6.62, [[.14, .28, "noir+voile"], [.3, .44, "noir"], [.56, .7, "noir+voile"], [.72, .86, "noir"]], "guil", "#f4f3ef", { appui: false, z: .06 }),
    ...rangee(8.1, 9.4, [[.14, .28, "noir"], [.3, .44, "noir+voile"], [.56, .7, "noir"], [.72, .86, "noir+voile"]], "guil", "#f4f3ef", { appui: false, z: .06 }),
  ], R: { el: [
    ["bande", 0, 1, 0, 4.65, "#b8b3ad", .1, "pierre", { troue: true }], // le rez de pierre, troué vis-à-vis des vitrines pis des portes
    ["ens", .017, .18, 3.85, 4.6, "SUBWAY", null, "#ffd21f", { gras: "900", z: .16 }],
    ["vit", .25, .355, .9, 3.0, "noir", "#c9ccd0", { meneaux: [.5], vitres: ["aff:subwayJ1a", "aff:subwayJ1b"] }], ["auvent", .247, .357, 3.1, 3.7, .8, "#1f5f3a"],
    ["vit", .42, .52, .9, 3.0, "noir", "#c9ccd0", { meneaux: [.5], vitres: ["aff:subwayJ2a", "aff:subwayJ2b"] }], ["auventT", .416, .525, 3.05, 3.7, .8, "#1f5f3a", "aff:subwayAuvent"],
    ["vit", .588, .69, .9, 3.0, "noir", "#c9ccd0", { meneaux: [.5], vitres: ["aff:subwayJ3a", "aff:subwayJ3b"] }], ["auventT", .584, .694, 3.05, 3.7, .8, "#1f5f3a", "aff:subwayAuvent"],
    ["porte", .758, .798, 2.5, "verre", { cadre: "#f4f3ef", marches: 1 }], ["vit", .802, .854, 1.2, 2.8, "aff:subwayJ4", "#f4f3ef"], ["auvent", .753, .862, 3.1, 3.7, .8, "#1f5f3a"],
    ["porte", .921, .955, 2.5, "pleine", { couleur: "#1d1e24", chambranle: "#a8a39c", imposte: .4 }],
    ["bande", .055, .105, 5.1, 9.7, "#c9c2b5", .05], ["bande", .855, .905, 5.1, 9.7, "#c9c2b5", .05],
    ...[.065, .865].flatMap((x) => [[5.37, 6.4], [6.75, 7.55], [8.1, 9.4]].map(([y0, y1]) => ["fen", x, x + .03, y0, y1, "guil", "#f4f3ef", "noir", { appui: false, z: .05 }])),
    ["fen", 0.24, 0.285, 5.37, 6.62, "guil", "#f4f3ef", "noir+voile", { arc: "#6e3a2c" }],
    ["fen", 0.37, 0.41, 5.37, 6.62, "guil", "#f4f3ef", "noir", { arc: "#6e3a2c" }],
    ["fen", 0.47, 0.505, 5.37, 6.62, "guil", "#f4f3ef", "noir+voile", { arc: "#6e3a2c" }],
    ["fen", 0.6, 0.635, 5.37, 6.62, "guil", "#f4f3ef", "noir", { arc: "#6e3a2c" }],
    ["fen", 0.73, 0.765, 5.37, 6.62, "guil", "#f4f3ef", "noir+voile", { arc: "#6e3a2c" }],
    ["fen", 0.24, 0.285, 8.1, 9.4, "guil", "#f4f3ef", "noir", { arc: "#6e3a2c" }],
    ["fen", 0.37, 0.41, 8.1, 9.4, "guil", "#f4f3ef", "noir+voile", { arc: "#6e3a2c" }],
    ["fen", 0.47, 0.505, 8.1, 9.4, "guil", "#f4f3ef", "noir", { arc: "#6e3a2c" }],
    ["fen", 0.73, 0.765, 8.1, 9.4, "guil", "#f4f3ef", "noir", { arc: "#6e3a2c" }],
    ["fen", .6, .635, 8.1, 9.4, "guil", "#f4f3ef", "noir", { arc: "#6e3a2c", clim: true }],
  ] } },
  // Le bureau d'avocat sur Jolicoeur, collé sur le Subway : 2 étages de brique jaune, la marquise noire « Me Alain Gagnon »
  // avec « AVOCAT • LAWYER » dans la bande blanche, la porte double de bois brun, les deux fenêtres du rez à barreaux
  // (l'affiche « ALAIN GAGNON AVOCAT » dans celle de gauche), les deux fenêtres à stores verticaux en haut.
  9547329997: { n: 2, mur: "#c4a26a", mat: "brique", t: "#d8d0c0", p: "plat", R: { el: [
    ["fen", .119, .31, 1.2, 2.8, "fixe", "#4a4c50", "noir+aff:avocatVitre+aff:barreaux", { appui: "#cfc6b4" }],
    ["porte", .37, .65, 2.6, "vitree", { couleur: "#4a3426", double: true }],
    ["auventT", .34, .7, 2.95, 3.9, .9, "#1d1e21", "aff:avocatAuvent"],
    ["fen", .75, .93, 2.0, 2.83, "fixe", "#4a4c50", "noir+aff:barreaux", { appui: "#cfc6b4" }],
    ["fen", .11, .3, 4.33, 5.87, "fixe", "#e9e5dc", "noir+rideaux", { appui: "#cfc6b4" }], ["fen", .71, .89, 4.33, 5.87, "fixe", "#e9e5dc", "noir+rideaux", { appui: "#cfc6b4" }],
  ] } },
  547329998: { n: 3, mur: "#80463a", mat: "brique", t: "#d9caa8", p: "plat", el: [
    ["bande", 0, 1, 0, 3.6, "#d4c3a0", .04], ["bande", .06, .32, 2.85, 3.4, "#c8b690", .06], ["bande", .45, .71, 2.85, 3.4, "#c8b690", .06], ["ens", .36, .41, 2.62, 2.78, "6211", "#ffffff", "#1a1a1a"],
    ["vit", .04, .26, .2, 2.6, "noir+aff:barreaux", "#e9eaea"], ["porte", .28, .42, 2.45, "verre", { cadre: "#1d1e21", recul: 1.3 }], ["vit", .44, .76, .2, 2.6, "noir+aff:barreaux", "#e9eaea"],
    ["porte", .82, .92, 2.3, "pleine", { couleur: "#1d1e21", hublot: true }],
    ["bande", .1, .82, 4.0, 4.15, "#d9caa8", .06], ["bande", .1, .82, 5.9, 6.05, "#d9caa8", .06], ["bande", .1, .82, 7.1, 7.25, "#d9caa8", .06], ["bande", .1, .82, 9.0, 9.15, "#d9caa8", .06],
    ...rangee(4.25, 5.85, [[.16, .25, "noir+voile"], [.35, .55, "noir+rideau"], [.66, .76, "noir+voile"]], "coul", "#4a4c50", { appui: false }),
    ...rangee(7.35, 8.95, [[.16, .25, "noir+voile"], [.35, .55, "noir+voile"], [.66, .76, "noir+voile"]], "coul", "#4a4c50", { appui: false }),
  ] },
  // Le Temple de Sanatan Religion (Sanatan Dharma Temple) : deux bâtisses collées sous la même enseigne. Au sud, la brique
  // peinte blanche avec ses huit hautes fenêtres étroites entre des pilastres pis les vitrines bouchées de mosaïque de verre,
  // la porte brune avec son imposte pis la porte blanche; au nord, la brique brun foncé avec le rez en stuc (porte grise,
  // boîte aux lettres, vitrine à affiches), la fenêtre à guillotine pis la grande fenêtre à rideaux avec son garde-corps de fer.
  // La bande noire aux lettres jaunes (ॐ) court sur les deux.
  547330005: { n: 2, H: 7.9, mur: "#efefec", mat: "brique", t: "#e2e2de", p: "plat", el: [
    ["bande", .57, 1, 0, 7.9, "#5a3a2e", .02, "brique"], ["bande", .57, .69, .14, 3.0, "#d6cebf", .05],
    ["porte", .608, .663, 2.2, "pleine", { couleur: "#a3a8ae", marches: 1, cadre: "#8a8f95" }], ["boite", .585, .6, 1.3, 1.6, .08, "#2b2d33"],
    ["porte", .696, .751, 2.4, "verre", { cadre: "#c9ccd0", contenu: "dedans:#e6e2da+affiches1:#f2d23a" }], // la porte vitrée du local (au niveau, un seuil)
    ["vit", .757, .967, .4, 2.9, "dedans:#e6e2da+affiches3:#f2d23a,#e8453c,#ffffff", "#c9ccd0", { meneaux: [.5], allege: "#d6cebf" }],
    ["fen", .69, .77, 4.6, 6.0, "guil", "#f4f3ef", "noir+voile"],
    ["fen", .84, .97, 4.5, 6.1, "fixe", "#f4f3ef", "noir+voile", { appui: false }], ["balcon", .835, .975, 4.45, .22, "#1e2023", "#1e2023"],
    ["boite", .795, .815, 6.9, 7.2, .05, "#b9ab94"],
    ["vit", .02, .45, .35, 2.95, "aff:mosaique", "#d9d9d6", { meneaux: [.2, .4, .6, .8] }],
    ["rampe", .26, .615, .2, 1.25, 1, .175], // la rampe d'accès avec son garde-corps noir, devant les vitres, jusqu'aux deux portes (relevé des entrées)
    ["porte", .465, .525, 2.2, "pleine", { couleur: "#6b4a34", imposte: .35, marches: 1 }], ["porte", .54, .605, 2.2, "pleine", { couleur: "#f4f3ef", marches: 1 }],
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ["fen", .0769 * i + .016, .0769 * i + .061, 4.3, 6.4, "fixe", "#3a3c40", i === 4 ? "noir+store60" : "noir", { appui: false }]),
    ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ["bande", Math.max(0, .0769 * i - .016), Math.min(.615, .0769 * i + .016), 4.1, 6.6, "#f6f6f4", .09]),
    ["bande", 0, .615, 6.6, 6.75, "#f6f6f4", .09],
    ["ens", 0, 1, 3.0, 4.05, "", "#141414", "#f2d23a", { police: "Georgia, serif", lignes: [["ॐ   LE TEMPLE DE SANATAN RELIGION   ॐ", 1.35, "#f2d23a"], ["SANATAN DHARMA TEMPLE", 1, "#f2d23a"]] }],
  ] },
  // Le Dépanneur Gatal : 2 étages de brique brun foncé (losange de pierre en haut, arcs de brique sur champ), l'enseigne
  // de lattes brun-gris « DEPANNEUR GATAL » en lettres blanches avec un octogone turquoise à chaque bout, l'auvent de tôle
  // grise, la vitrine du OUVERT (papier blanc, affiche bleue en bas), l'entrée en retrait avec deux marches, la vitrine
  // « BIÈRE-VIN », pis le pilier beige avec la porte brune du logement. Le cadastre fait un renfoncement : seulement au rez.
  547330003: { n: 2, mur: "#5b3f30", mat: "brique", t: "#cfc4b4", p: "plat", aplatir: true, el: [
    ["bande", .742, 1, .14, 3.4, "#ddd0b8", .06],
    ["vit", .01, .18, .6, 2.85, "papier+ouvert+aff:gatalBleue", "#9aa0a6", { allege: "#b9b2a6" }],
    ["vit", .18, .326, .6, 2.85, "papier", "#9aa0a6", { allege: "#b9b2a6" }],
    ["porte", .36, .51, 2.3, "verre", { cadre: "#2a2b2f", recul: .9, marches: 2, contenu: "noir+aff:barreaux", main: .4 }], // la main courante noire (photo de Lasnier)
    ["vit", .55, .742, .6, 2.85, "rayons+aff:biereVin", "#9aa0a6", { allege: "#cfc8bc" }],
    ["porte", .818, .932, 2.15, "pleine", { couleur: "#6e5a48", recul: .2, marches: 1 }],
    ["boite", 0, .742, 2.95, 3.4, .45, "#b9bcbf"],
    ["ens", 0, 1, 3.45, 4.3, "", "#4a4542", "#ffffff", { boite: true, prof: .2, bord: "#3a3532", dessin: "aff:gatalEnseigne" }],
    ["fen", .114, .303, 4.35, 5.75, "guil", "#e9e5dc", "noir+voile", { arc: "#4a3026" }],
    ["fen", .432, .545, 4.4, 5.9, "guil", "#e9e5dc", "noir+voile", { arc: "#4a3026" }],
    ["fen", .689, .9, 4.5, 6.0, "guil", "#e9e5dc", "noir+voile", { arc: "#4a3026", milieu: .3 }],
    ["boite", .485, .53, 6.95, 7.2, .04, "#cfc6b4"],
  ] },
  // La boutique de décorations (6245) : 2 étages de brique beige. Au rez, la porte grise du logement sous le stuc gris,
  // l'entrée de la boutique en retrait sous son petit auvent bleu, le bandeau de tôle bleue, la vitrine en baie qui avance
  // (décorations blanches suspendues, l'affiche « LIQUIDATION D'INVENTAIRE »), le bas en tuiles bleues, la porte de bois brune.
  547330009: { n: 2, mur: "#e3d2ac", mat: "brique", t: "#e8e2d4", p: "plat", el: [
    ["bande", 0, .24, .14, 3.55, "#8e9094", .05],
    ["porte", .015, .12, 2.3, "pleine", { couleur: "#7a7d82", hublot: true, marches: 1 }],
    ["porte", .14, .23, 2.3, "verre", { cadre: "#1d1e21", recul: .8 }], ["boite", .13, .24, 2.62, 2.75, .5, "#3f5f9a"],
    ["bande", .09, .94, 2.7, 3.55, "#4f6e9a", .07],
    ["bande", .24, .28, .14, 2.7, "#f2f0ea", .06], ["bande", .79, .83, .14, 2.7, "#f2f0ea", .06],
    ["vit", .28, .43, .6, 2.6, "dedans:#ece8e0+aff:boutique6245", "#e8e8e4", { allege: "#3e5a8a" }],
    ["vit", .43, .66, .6, 2.6, "dedans:#ece8e0+aff:boutique6245+aff:liquidation", "#e8e8e4", { saillie: .35, allege: "#3e5a8a" }],
    ["vit", .66, .79, .6, 2.6, "dedans:#ece8e0+aff:boutique6245", "#e8e8e4", { allege: "#3e5a8a" }],
    ["porte", .83, .935, 2.3, "pleine", { couleur: "#7a4e2c", marches: 1, marche: "#e6e4df" }],
    ...rangee(4.3, 5.7, [[.22, .37, "noir+voile"], [.47, .62, "noir+rideau"], [.75, .87, "noir+voile"]], "guil", "#f4f3ef"),
    ["boite", .22, .37, 4.02, 4.22, .25, "#6b8f3a"], ["boite", .75, .87, 4.02, 4.22, .25, "#c86a8a"],
  ] },
  // J.M. Vallières : 2 étages de brique beige. L'auvent couleur sable avec « J.M.Vallières » en lettres attachées pâles,
  // les spots noirs au-dessus, la grande vitrine couverte d'affiches bleues pis blanches sur le muret de béton, le pilier
  // de stuc gris pis l'entrée vitrée en retrait au bout, à droite.
  547330007: { n: 2, mur: "#e3d2ac", mat: "brique", t: "#e8e2d4", p: "plat", el: [
    ["bande", .06, .7, .14, .55, "#c9c4ba", .14],
    // (relevé des entrées, déc. 2026) la porte vitrée du magasin est reculée au bout des vitrines; au nord, l'alcôve des logements
    // reculée d'environ 1 m, sur un palier d'une marche, avec la porte blanche au fond (pis l'escalier qu'on voit monter en dedans)
    ["vit", .08, .6, .55, 2.75, "dedans:#e6e2da+aff:vallieres", "#2a2b2f", { meneaux: [.38, .7] }],
    ["porte", .62, .71, 2.3, "verre", { cadre: "#1d1e21", recul: .6, sol: "#a0523c" }],
    ["bande", .71, .76, .14, 2.85, "#8e9094", .05],
    ["porte", .76, .99, 2.3, "pleine", { couleur: "#f4f3ef", recul: 1.0, dans: [.86, .93], fond: "#8e9094", murNiche: "#9a9ca0", marches: 1, sol: "#5a5c60" }],
    ["bande", .03, .97, 2.85, 3.5, "#55575c", .06],
    ["auventT", .05, .9, 2.8, 3.42, 1.0, "#c9a066", "aff:vallieresAuvent"],
    ...[.12, .3, .48, .66, .84].map((x) => ["lampe", x, 3.42, "#1e2023"]),
    ["fen", .25, .43, 4.3, 5.6, "coul", "#f4f3ef", "noir", { clim: true }],
    ["fen", .57, .74, 4.3, 5.6, "guil", "#f4f3ef", "noir+voile"],
  ] },
  // Physiothérapie Solution Active : 2 étages de brique beige. La longue bande bleue (« Physiothérapie » en blanc pis
  // « Solution Active » en vert, les deux lignes verte pis blanche, sans le logo), le cadre noir en dessous, les vitrines
  // noires (lettrage blanc à gauche, l'affiche « Yoga » pis les plantes à droite), trois portes vitrées, le bas de brique
  // noire, pis les deux grandes fenêtres en bandeau noires du deuxième (climatiseur à droite).
  547330010: { n: 2, mur: "#e3d2ac", mat: "brique", t: "#e8e2d4", p: "plat", el: [
    ["bande", 0, .99, 0, .52, "#2e2e30", .05, "brique"],
    ["bande", 0, .114, .52, 2.88, "#1d1e21", .06], ["bande", .449, .53, .14, 2.88, "#1d1e21", .06], ["bande", .589, .605, .52, 2.88, "#1d1e21", .06], ["bande", .886, .903, .52, 2.88, "#1d1e21", .06],
    ["vit", .114, .324, .52, 2.85, "noir+aff:lettragePhysio", "#1d1e21", { meneaux: [.33, .66] }],
    ["vit", .33, .378, .52, 2.85, "noir", "#1d1e21"],
    ["porte", .384, .449, 2.35, "verre", { cadre: "#1d1e21" }], ["porte", .53, .589, 2.35, "verre", { cadre: "#1d1e21" }],
    ["vit", .605, .886, .52, 2.85, "dedans:#d8d8d0+plantes+aff:yoga", "#1d1e21", { meneaux: [.33, .66] }],
    ["porte", .903, .978, 2.3, "verre", { cadre: "#1d1e21", imposte: .45 }],
    ["bande", 0, 1, 2.88, 3.32, "#1d1e21", .4],
    ["ens", .011, .917, 3.32, 4.25, "", "#1f3a9a", "#ffffff", { boite: true, prof: .42, bord: "#1f3a9a", dessin: "aff:physioEnseigne" }],
    ["vit", .103, .456, 4.57, 6.4, "noir", "#1d1e21", { meneaux: [.33, .66], traverse: 5.05 }],
    ["vit", .478, .832, 4.57, 6.4, "noir", "#1d1e21", { meneaux: [.25, .5, .75], traverse: 5.05 }], ["boite", .765, .825, 4.62, 5.0, .4, "#dcdfe1"],
  ] },
  // Église du Christ : 2 étages de stuc blanc, le bandeau foncé « ÉGLISE du CHRIST », les marches avec leurs rampes.
  547330013: { n: 1.7, mur: "#eeeeea", mat: "uni", t: "#dcdcd8", p: "plat", el: [
    ["ens", .05, .55, 2.9, 3.4, "ÉGLISE du CHRIST", "#2a2b30", "#ffffff", { police: "Georgia, serif" }], ["bande", 0, .65, 3.35, 3.5, "#f6f6f4", .5],
    ["porte", .58, .74, 2.3, "verre", { cadre: "#55575c", marches: 4 }], ...rangee(.9, 2.5, [[.08, .24, "noir+store50"], [.3, .48, "noir+store50"], [.82, .94, "noir"]], "fixe", "#55575c"),
    ...rangee(3.9, 5.2, [[.15, .3, "noir"], [.6, .75, "noir+voile"]], "fixe", "#55575c"),
  ] },
  // 6269 boul. Monk : le denturologiste. 2 étages de brique foncée, les balcons noirs, l'escalier de fer en colimaçon, la porte blanche,
  // le numéro pis le lettrage blanc dans la vitre.
  547330019: { n: 2, mur: "#4f342b", mat: "brique", t: "#e3ddd2", p: "plat", el: [
    // la galerie est montée à 1 m : les 5 marches arrivent à la porte, pis la galerie avec son garde-corps noir continue au nord (Street View en biais)
    ["porte", .46, .58, 2.3, "pleine", { couleur: "#f4f3ef", marches: 5 }], ["vit", .62, .9, 1.1, 2.8, "noir+aff:denturo", "#f4f3ef"], ["vit", .2, .4, .9, 2.6, "noir+voile", "#f4f3ef"],
    ["balcon", .58, 1, .99, 1.0, "#2b2d33", "#1e2023"], ["escalier", .3, -1, 3.95, "#2b2d33"],
    ...rangee(4.3, 5.8, [[.12, .26, "noir+voile"], [.56, .7, "noir"]], "guil", "#f4f3ef"), ["porte", .36, .48, 2.15, "vitree", { couleur: "#f4f3ef", y: 4.1 }],
    ["balcon", .3, 1, 4.05, 1.1, "#2b2d33", "#1e2023"], ["bande", .3, 1, 6.6, 6.8, "#3a3a3a", 1.1],
  ] },
  // 6283 boul. Monk : Umai Sushi & Poké. 3 étages de brique brun foncé, galeries blanches au deuxième pis au troisième,
  // le lettrage blanc « UMAI SUSHI & POKÉ » pis les menus collés dans la vitrine, le OUVERT, deux portes, les climatiseurs.
  547330021: { n: 3, mur: "#5d3a30", mat: "brique", t: "#e6e1d8", p: "plat", el: [
    ["vit", .04, .27, .45, 2.95, "noir+aff:umai", "#2a2b2f"], // (relevé des entrées) la vitrine, pis trois portes à ras du trottoir, pis la fenêtre au rideau blanc
    ["porte", .29, .39, 2.4, "verre", { cadre: "#2a2b2f" }], ["porte", .44, .54, 2.4, "vitree", { couleur: "#8e9196" }], ["porte", .59, .71, 2.4, "pleine", { couleur: "#3a3c40" }],
    ["vit", .74, .99, .6, 2.6, "noir+voile", "#2a2b2f"],
    ["fen", .46, .54, 2.0, 2.9, "fixe", "#2a2b2f", "noir+clim"], ["fen", .88, .97, 2.0, 2.9, "fixe", "#2a2b2f", "noir+clim"],
    ["balcon", .3, 1, 3.9, 1.3, "#f2f1ee", "#f4f3ef"], ["balcon", .3, 1, 7.0, 1.3, "#f2f1ee", "#f4f3ef"], ["bande", .3, 1, 9.9, 10.1, "#e8e6e1", 1.3],
    ...rangee(4.4, 6.1, [[.1, .25, "noir+voile"], [.4, .52, "noir+voile"], [.75, .88, "noir+voile"]], "guil", "#f4f3ef"),
    ...rangee(7.5, 9.2, [[.1, .25, "noir"], [.4, .52, "noir+voile"], [.75, .88, "noir+voile"]], "guil", "#f4f3ef"),
  ] },
  // 6285-6287 boul. Monk : la maison de brique rouge foncé avec la galerie de bois blanche sur deux étages, le treillis, la porte blanche,
  // la petite cour avec sa clôture noire pis les hortensias.
  // Le Centre de Laminage et d'Encadrement : 3 étages de brique brun foncé (rez haut), l'enseigne rouge en lettres blanches,
  // les deux vitrines pleines de cadres de chaque bord de l'entrée en retrait (tapis noir), la porte blanche des logements,
  // les balcons aux garde-corps de lattes beiges au 2e pis au 3e avec leurs portes-fenêtres blanches, la pergola de bois en haut.
  // Le cadastre dessine les balcons comme un avancé de la bâtisse : la façade est droite.
  547330026: { n: 3, H: 11.6, mur: "#5d3a30", mat: "brique", t: "#f2f1ee", p: "plat", aplatir: true, el: [
    ["vit", .04, .3, .6, 3.1, "dedans:#ecebe6+aff:cadres", "#f2f1ee", { allege: "#e6e4df" }],
    ["porte", .375, .556, 2.6, "verre", { cadre: "#1d1e21", recul: 1.0, sol: "#1d1e21" }],
    ["vit", .583, .79, .6, 3.1, "dedans:#ecebe6+aff:cadres", "#f2f1ee", { allege: "#e6e4df" }],
    ["porte", .82, .958, 2.5, "vitree", { couleur: "#f4f3ef", marches: 1, imposte: .45 }],
    ["auventT", .03, .79, 3.2, 4.0, .45, "#d8323a", "aff:laminage"], ["bande", 0, 1, 4.1, 4.6, "#f2f1ee", .14],
    ["balcon", .23, .76, 4.85, 1.5, "#f2f1ee", "#d9c08a"], ["porte", .486, .597, 2.3, "vitree", { couleur: "#f4f3ef", y: 4.95 }],
    ["fen", .175, .32, 5.2, 7.0, "guil", "#f4f3ef", "noir+voile", { appui: false }], ["fen", .65, .76, 5.2, 7.0, "guil", "#f4f3ef", "noir"],
    ["bande", .15, .85, 7.3, 7.6, "#f2f1ee", .1],
    ["balcon", .26, .74, 8.7, 1.3, "#f2f1ee", "#d9c08a"], ["porte", .486, .597, 2.2, "vitree", { couleur: "#f4f3ef", y: 8.8 }],
    ["fen", .21, .35, 9.0, 10.6, "guil", "#f4f3ef", "noir+voile", { appui: false }],
    ["boite", .26, .74, 11.2, 11.38, 1.3, "#5a3a26"], ["boite", .26, .28, 9.2, 11.2, 1.3, "#5a3a26"], ["boite", .72, .74, 9.2, 11.2, 1.3, "#5a3a26"],
  ] },
  // Le 6311 (sud du Laminage) : 3 étages de brique rouge, le petit auvent noir sur la porte vitrée, les balcons de fer noirs.
  547330028: { n: 3, H: 11.4, mur: "#9a4a3a", mat: "brique", t: "#e3ddd2", p: "plat", aplatir: true, el: [
    ["vit", .4, .58, .8, 2.6, "noir", "#1d1e21"], ["porte", .66, .9, 2.3, "verre", { cadre: "#1d1e21", marches: 1 }], ["boite", .35, 1, 2.75, 2.9, .9, "#1d1e21"],
    ["balcon", 0, .67, 4.6, 1.2, "#2b2d33", "#1e2023"], ["porte", .3, .42, 2.2, "vitree", { couleur: "#1d1e21", y: 4.7 }], ["fen", .82, 1, 5.0, 6.4, "guil", "#f4f3ef", "noir"],
    ["balcon", .03, .73, 8.0, 1.2, "#2b2d33", "#1e2023"], ["porte", .3, .42, 2.2, "vitree", { couleur: "#1d1e21", y: 8.1 }], ["fen", .82, 1, 8.4, 9.8, "guil", "#f4f3ef", "noir+voile"],
  ] },
  // Beverly Hills (6317) : 2 étages de brique rouge sous la bordure de tôle rouge, la vitrine au lettrage blanc pis l'enseigne
  // noire, la porte vitrée en haut de trois marches à rampes noires, l'escalier de fer noir pis le balcon noir du 2e.
  547330030: { n: 2, mur: "#b8442e", mat: "brique", t: "#e3ddd2", p: "plat", aplatir: true, el: [
    ["ens", .01, .25, 2.75, 3.1, "Beverly Hills", "#141416", "#ffffff", { police: "'Snell Roundhand', 'Brush Script MT', cursive", gras: "400" }],
    ["vit", .03, .24, .7, 2.65, "dedans:#e4e0d8+aff:beverly", "#1d1e21"],
    ["porte", .38, .52, 2.3, "verre", { cadre: "#1d1e21", marches: 3, imposte: .4 }],
    ["escalier", .85, -1, 3.75, "#1e2023"],
    ["balcon", .26, .68, 3.7, 1.0, "#2b2d33", "#1e2023"], ["porte", .36, .47, 2.2, "vitree", { couleur: "#f4f3ef", y: 3.8 }],
    ["fen", .1, .21, 4.2, 5.6, "guil", "#f4f3ef", "noir+venitien80"], ["fen", .62, .74, 4.2, 5.6, "guil", "#f4f3ef", "noir+venitien80"],
    ["bande", 0, 1, 6.5, 7.6, "#c8323a", .45],
  ] },
  // 6321-6327 : 3 étages de brique beige, les balcons blancs pis l'escalier extérieur blanc qui descend vers la gauche.
  547330031: { n: 3, mur: "#d8c08e", mat: "brique", t: "#f2f1ee", p: "plat", el: [
    ["fen", .1, .28, 1.0, 2.4, "guil", "#f4f3ef", "noir+voile"], ["fen", .3, .45, .2, .6, "fixe", "#f4f3ef", "noir", { appui: false }],
    ["porte", .6, .75, 2.2, "vitree", { couleur: "#f4f3ef", marches: 3 }], ["escalier", .55, -1, 3.95, "#f4f3ef"],
    ["balcon", .45, .97, 3.9, 1.4, "#f2f1ee", "#f4f3ef"], ["porte", .55, .68, 2.2, "vitree", { couleur: "#f4f3ef", y: 4.0 }], ["porte", .75, .88, 2.2, "vitree", { couleur: "#f4f3ef", y: 4.0 }],
    ["fen", .12, .28, 4.3, 5.7, "guil", "#f4f3ef", "noir+voile"],
    ["balcon", .45, .97, 7.0, 1.4, "#f2f1ee", "#f4f3ef"], ["porte", .55, .68, 2.2, "vitree", { couleur: "#f4f3ef", y: 7.1 }], ["porte", .75, .88, 2.2, "vitree", { couleur: "#f4f3ef", y: 7.1 }],
    ["fen", .12, .28, 7.4, 8.8, "guil", "#f4f3ef", "noir"],
  ] },
  // 6329-6333 : la même brique beige, l'autre escalier blanc, les balcons blancs; au sud, le bureau d'impôts d'un étage devant.
  547330033: { n: 3, mur: "#d8c08e", mat: "brique", t: "#f2f1ee", p: "plat", el: [
    // relevé de face (Street View, août 2024) : la porte blanche collée sur le bureau d'impôts en haut de ses 4 marches, la fenêtre,
    // l'escalier blanc en V (deux volées qui partent du même pied), pis la porte du nord en haut de ses marches
    ["porte", .35, .4, 2.2, "vitree", { couleur: "#f4f3ef", marches: 4 }], ["fen", .42, .55, 1.0, 2.4, "guil", "#f4f3ef", "noir+voile"],
    ["escalier", .47, 1, 3.95, "#f4f3ef"], ["escalier", .81, -1, 3.95, "#f4f3ef"],
    ["porte", .84, .91, 2.2, "vitree", { couleur: "#f4f3ef", marches: 3 }],
    ["balcon", .04, .44, 4.4, 1.4, "#f2f1ee", "#f4f3ef"], ["porte", .1, .2, 2.2, "vitree", { couleur: "#f4f3ef", y: 4.5 }], ["porte", .28, .38, 2.2, "vitree", { couleur: "#f4f3ef", y: 4.5 }],
    ["balcon", .6, .96, 3.9, 1.4, "#f2f1ee", "#f4f3ef"], ["porte", .66, .76, 2.2, "vitree", { couleur: "#f4f3ef", y: 4.0 }], ["porte", .82, .92, 2.2, "vitree", { couleur: "#f4f3ef", y: 4.0 }],
    ["balcon", .04, .44, 7.3, 1.4, "#f2f1ee", "#f4f3ef"], ["porte", .1, .2, 2.2, "vitree", { couleur: "#f4f3ef", y: 7.4 }], ["porte", .28, .38, 2.2, "vitree", { couleur: "#f4f3ef", y: 7.4 }],
    ["balcon", .6, .96, 7.0, 1.4, "#f2f1ee", "#f4f3ef"], ["porte", .66, .76, 2.2, "vitree", { couleur: "#f4f3ef", y: 7.1 }], ["porte", .82, .92, 2.2, "vitree", { couleur: "#f4f3ef", y: 7.1 }],
  ] },
  // Impôt Montréal Taxe (6335) : le rez d'un étage en avant, noir, les deux grandes affiches bleues pis la porte vitrée.
  9547330033: { n: 1, H: 4.2, mur: "#141416", mat: "uni", t: "#2a2b2f", p: "plat", el: [
    ["vit", .03, .46, .45, 3.3, "aff:impot1", "#141416"], ["vit", .48, .82, .45, 3.3, "aff:impot2", "#141416"],
    ["porte", .84, .97, 2.4, "verre", { cadre: "#f4f3ef", contenu: "noir+aff:impotPorte", imposte: .6 }],
  ] },
  // Bicycles Eddy (6341) : 3 étages de brique beige avec des bandes de brique rouge, les balcons de fer forgé noirs, la bande
  // noire avec les vélos peints pis « Bicycles EDDY », la vitrine du magasin (vélos, OUVERT), les portes noires des logements.
  547330036: { n: 3, mur: "#d6b98a", mat: "brique", t: "#e8e2d4", p: "plat", el: [
    ...[.0, .26, .52, .77].map((x) => ["bande", x, x + .03, 3.9, 10.7, "#9a4a36", .02, "brique"]),
    ["ens", .08, 1, 3.15, 3.7, "", "#141416", "#ffffff", { boite: true, prof: .12, bord: "#141416", dessin: "aff:eddyEnseigne" }],
    // les marches (Street View d'août 2024 de face, pis les photos de Lasnier) : toute la devanture est montée de deux marches de béton
    // qui font toute la largeur; les portes sont en haut, au niveau du palier
    ["boite", 0, 1, 0, .31, .58, "#bfbab1"], ["boite", 0, 1, 0, .48, .28, "#c9c4bb"],
    ["porte", .02, .08, 2.4, "pleine", { couleur: "#1d1e21", y: .48, hublot: true }],
    ["vit", .1, .168, .6, 2.9, "noir+aff:cannondale", "#2a2b2f"],
    ["porte", .17, .22, 2.4, "verre", { cadre: "#8e9196", y: .48 }], // la porte vitrée du Cannondale, entre ses deux vitrines
    ["vit", .222, .33, .6, 2.9, "noir", "#2a2b2f", { meneaux: [.5], vitres: ["noir+aff:smithG", "noir+aff:smithD"] }], // les deux affiches SMITH (le nom en lettres simples, pas de logo)
    // l'alcôve des logements, reculée au niveau du palier : les deux portes noires (6351-6349 pis 6347-6345) avec leur petite fenêtre,
    // pis le panneau gris avec la boîte aux lettres blanche
    ["porte", .35, .535, 2.4, "pleine", { couleur: "#1d1e21", hublot: true, recul: 1.2, y: .48, dans: [[.358, .404], [.418, .464]], fond: "#9a9ea4", boiteLettres: .505, cadre: "#26272b", sol: "#bdb8b0" }],
    ["vit", .55, .78, .6, 3.0, "dedans:#e8e8e4+aff:eddyVitrine+ouvert", "#2a2b2f"],
    ["porte", .79, .86, 2.5, "verre", { cadre: "#efefe9", y: .48 }], // la porte du magasin (6341), au cadre blanc
    ["porte", .88, .94, 2.4, "pleine", { couleur: "#1d1e21", y: .48, hublot: true }],
    ...rangee(4.4, 6.0, [[.07, .13, "noir+voile"], [.17, .22, "noir"], [.29, .34, "noir+voile"], [.38, .43, "noir"], [.55, .6, "noir+voile"], [.64, .68, "noir"], [.82, .88, "noir+voile"], [.95, .99, "noir"]], "guil", "#f4f3ef"),
    ["balcon", 0, .15, 4.3, 1.0, "#2b2d33", "#1e2023"], ["balcon", .27, .6, 4.3, 1.0, "#2b2d33", "#1e2023"], ["balcon", .79, .97, 4.3, 1.0, "#2b2d33", "#1e2023"],
    ...rangee(7.5, 9.1, [[.18, .23, "noir"], [.38, .43, "noir+voile"], [.55, .6, "noir"], [.64, .68, "noir+voile"], [.73, .77, "noir"], [.82, .88, "noir+voile"]], "guil", "#f4f3ef"),
    ["balcon", .45, .6, 7.4, 1.0, "#2b2d33", "#1e2023"], ["balcon", .79, .97, 7.4, 1.0, "#2b2d33", "#1e2023"],
  ] },
  547330023: { n: 2, mur: "#7a3a30", mat: "brique", t: "#e6e1d8", p: "plat", segs: [
    { el: [["fen", .2, .8, .9, 2.4, "guil", "#f4f3ef", "noir+voile"], ["fen", .2, .8, 4.0, 5.5, "guil", "#f4f3ef", "noir+voile"]] },
    { el: [// (relevé des entrées, déc. 2026) deux galeries basses à garde-corps blancs pis jupe en treillis, de chaque bord de la porte du milieu
    ["boite", .15, .34, .14, .6, 1.35, "#e8e6e1"], ["balcon", .15, .34, .64, 1.4, "#f2f1ee", "#f4f3ef"],
    ["boite", .58, .83, .14, .6, 1.35, "#e8e6e1"], ["balcon", .58, .83, .64, 1.4, "#f2f1ee", "#f4f3ef"],
    ["porte", .41, .52, 2.2, "vitree", { couleur: "#f4f3ef", marches: 3, recul: .3 }], ["balcon", 0, 1, 3.4, 1.4, "#f2f1ee", "#f4f3ef"], ["porte", .3, .7, 2.1, "vitree", { couleur: "#f4f3ef", y: 3.5 }], ["bande", 0, 1, 0, .7, "#f2f1ee", 1.4]] },
    { el: [["fen", .2, .8, .9, 2.4, "guil", "#f4f3ef", "noir+rideau"], ["fen", .2, .8, 4.0, 5.5, "guil", "#f4f3ef", "noir+voile"]] },
  ] },
  // ------------------------------------------------ autour du parc Garneau (Street View 2019-2020) : les façades sur la rue du Parc-Garneau
  // Côté nord (vu de la rue, la gauche = l'ouest) : le coin en brique beige avec son hall vitré turquoise pis la cage d'escalier en blocs de verre.
  1226656392: { n: 3, mur: "#c79a6a", mat: "brique", t: "#e6dccb", p: "plat", Rsegs: [
    { el: [["balcon", .05, .95, .9, 1.1, "#d9d4ca", "#1e2023"], ["balcon", .05, .95, 4.0, 1.1, "#d9d4ca", "#1e2023"], ["balcon", .05, .95, 7.1, 1.1, "#d9d4ca", "#1e2023"],
      ...[1.0, 4.1, 7.2].map((y) => ["fen", .2, .8, y, y + 2.1, "coul", "#f4f3ef", "noir+voile", { appui: false }])] },
    { el: [["bande", .35, .65, 2.9, 9.6, "#b98a5a", .06, "brique"], ["vit", .42, .58, 3.1, 9.4, "aff:blocsVerre", "#d9d4ca"],
      ["porte", .3, .7, 2.3, "vitree", { couleur: "#f4f3ef", marches: 2 }], ["boite", .22, .78, 2.75, 2.9, .9, "#e6dccb"]] },
    { el: [["vit", .12, .72, .6, 6.2, "noir", "#2f8f9a", { meneaux: [.33, .66], traverse: [2.5, 4.4] }],
      ...[1.4, 3.2, 5.0].map((y) => ["fen", .82, .92, y, y + .7, "fixe", "#e6dccb", "noir", { appui: false }])] },
  ] },
  // 6379 boul. Monk, au coin sud-est de Parc-Garneau sud (Street View d'août 2024, de face depuis Monk) : le mur sur Monk, en brique rouge,
  // deux étages sur un sous-sol (6 m de haut), trois rangées de fenêtres blanches à guillotine (la double au milieu), les petites fenêtres
  // du sous-sol, deux bandes de brique au-dessus des fenêtres, le débord blanc du toit. Pas de porte de ce bord-là. La façade sur
  // Parc-Garneau sud : pas d'image récente (photo à demander à Éric).
  547330051: { n: 2, H: 6.0, mur: "#93452f", mat: "brique", t: "#e8e6e1", p: "plat", el: [
    ["fen", .03, .11, 1.36, 2.69, "guil", "#f4f3ef", "noir"], ["fen", .40, .54, 1.36, 2.69, "guil", "#f4f3ef", "noir"], ["fen", .77, .86, 1.36, 2.69, "guil", "#f4f3ef", "noir+voile"],
    ["fen", .03, .11, 3.78, 5.08, "guil", "#f4f3ef", "noir+voile"], ["fen", .40, .54, 3.78, 5.08, "guil", "#f4f3ef", "noir"], ["fen", .77, .86, 3.78, 5.08, "guil", "#f4f3ef", "noir+voile"],
    ["fen", .03, .105, .17, .48, "fixe", "#f4f3ef", "noir", { appui: false }], ["fen", .33, .40, .17, .48, "fixe", "#f4f3ef", "noir", { appui: false }], ["fen", .43, .505, .17, .48, "fixe", "#f4f3ef", "noir", { appui: false }],
    ["bande", 0, 1, 2.75, 2.88, "#7a3626", .03, "brique"], ["bande", 0, 1, 5.2, 5.33, "#7a3626", .03, "brique"],
  ] },
  // ---- Côté nord, refait de face sur Street View (juin 2019, les plus récentes de la rue : trois photos prises dans la rue, chaque maison
  // placée par sa position mesurée). Les rez sont montés d'à peu près un mètre : chaque maison a sa GALERIE d'en bas avec ses marches pis son
  // garde-corps, le balcon du 2e, pis l'escalier extérieur qui monte au 2e (en tournant, ou tout droit pour la grise).
  // Le triplex de brique rouge (le 2375) : la galerie d'en bas avec ses 4 marches pis la porte blanche, le balcon noir du 2e avec ses trois
  // portes-fenêtres blanches, l'escalier de fer noir qui part du balcon pis descend en tournant vers l'est, le balcon du 3e (dalle blanche,
  // garde-corps noir) avec ses deux portes-fenêtres, une fenêtre de chaque bord à chaque étage.
  1226656391: { n: 3, mur: "#a8483a", mat: "brique", t: "#f2f1ee", p: "plat", R: { el: [
    ["boite", .246, .687, .89, 1.04, 1.5, "#d8d6d0"], ["boite", .25, .683, 0, .89, 1.38, "#c9c5bd"], ["garde", .246, .32, 1.04, 1.5, "g"], ["garde", .54, .687, 1.04, 1.5, "d"], ["perron", .32, .54, 1.04, 1.5, "#9b968f", "#1e2023"],
    ["porte", .41, .49, 2.05, "vitree", { couleur: "#f4f3ef", y: 1.04 }], ["fen", .15, .24, 1.8, 3.3, "guil", "#f4f3ef", "noir+voile"], ["fen", .66, .76, 1.8, 3.3, "guil", "#f4f3ef", "noir+voile"],
    ["balcon", .23, .642, 4.23, 1.2, "#e8e6e1", "#1e2023"], ["porte", .297, .386, 1.9, "vitree", { couleur: "#f4f3ef", y: 4.25 }], ["porte", .41, .493, 1.9, "vitree", { couleur: "#f4f3ef", y: 4.25 }], ["porte", .517, .603, 1.9, "vitree", { couleur: "#f4f3ef", y: 4.25 }],
    ["fen", .146, .246, 4.66, 6.1, "guil", "#f4f3ef", "noir+voile"], ["fen", .651, .749, 4.66, 6.1, "guil", "#f4f3ef", "noir+voile"], ["escalier", .58, 1, 4.23, "#1e2023"],
    ["balcon", .237, .642, 7.2, 1.0, "#e8e6e1", "#1e2023"], ["porte", .352, .435, 1.5, "vitree", { couleur: "#f4f3ef", y: 7.25 }], ["porte", .471, .553, 1.5, "vitree", { couleur: "#f4f3ef", y: 7.25 }],
    ["fen", .158, .257, 7.3, 8.7, "guil", "#f4f3ef", "noir+voile"], ["fen", .65, .749, 7.3, 8.7, "guil", "#f4f3ef", "noir"],
  ] } },
  // La maison grise de 2 étages (brique beige-gris, fondation de blocs de béton) : la galerie blanche d'en bas avec son treillis blanc pis ses
  // marches à droite, le balcon blanc du 2e, l'escalier blanc tout droit qui monte de la cour jusqu'au balcon, le débord gris du toit.
  1226656390: { n: 2, H: 7.1, mur: "#b9b1a2", mat: "brique", t: "#f2f1ee", p: "aucune", R: { el: [
    ["bande", 0, .25, 0, 1.2, "#9d9a94", .03, "pierre"],
    ["boite", .25, .6, .98, 1.13, 1.3, "#f2f1ee"], ["boite", .255, .595, 0, .98, 1.22, "#ecebe6"], ["garde", .25, .6, 1.13, 1.3, "g", "#f4f3ef"], ["perron", .6, .74, 1.13, 0, "#f2f1ee", "#f4f3ef"],
    ["porte", .38, .53, 2.3, "vitree", { couleur: "#f4f3ef", y: 1.13 }], ["fen", .66, .77, 2.1, 3.6, "guil", "#f4f3ef", "noir+voile"],
    ["balcon", .26, .76, 4.15, 1.2, "#f2f1ee", "#f4f3ef"], ["porte", .4, .54, 2.0, "vitree", { couleur: "#f4f3ef", y: 4.2 }], ["fen", .13, .325, 4.9, 6.2, "guil", "#f4f3ef", "noir+voile"], ["fen", .66, .79, 4.9, 6.2, "guil", "#f4f3ef", "noir+voile"],
    ["volee", .77, .93, 4.15, 1.2, 3.7, "#f2f1ee", "#f4f3ef"],
    ["corniche", 6.65, 7.1, "#9a9893", .6],
  ] } },
  // La maison de brique jaune de 2 étages au fronton décoré (vert pis rouge) : la galerie d'en bas au bord de bois brun avec son garde-corps
  // noir pis ses marches devant la double porte de bois vitrée, le balcon de bois du 2e au garde-corps noir avec sa porte de bois, une fenêtre
  // de chaque bord, l'escalier de fer noir qui descend du bout est du balcon en tournant vers l'est.
  1226656389: { n: 2, mur: "#d9c08a", mat: "brique", t: "#f2f1ee", p: "aucune", R: { el: [
    ["boite", .12, .86, .95, 1.1, 1.4, "#7a5236"], ["boite", .125, .855, 0, .95, 1.3, "#6a4a32"], ["garde", .12, .375, 1.1, 1.4, "g"], ["garde", .555, .86, 1.1, 1.4, "d"], ["perron", .375, .555, 1.1, 1.4, "#9b968f", "#1e2023"],
    ["porte", .375, .545, 2.4, "vitree", { couleur: "#6b4a34", y: 1.1, double: true }], ["fen", .2, .3, 1.9, 3.5, "guil", "#6b4a34", "noir+rideau"], ["fen", .635, .76, 1.9, 3.5, "guil", "#6b4a34", "noir+rideau"],
    ["balcon", .09, .86, 4.15, 1.2, "#7a5236", "#1e2023"], ["porte", .42, .52, 2.1, "vitree", { couleur: "#6b4a34", y: 4.2 }], ["fen", .19, .3, 4.5, 6.0, "guil", "#6b4a34", "noir+rideau"], ["fen", .63, .755, 4.5, 6.0, "guil", "#6b4a34", "noir+rideau"],
    ["escalier", .78, 1, 4.15, "#1e2023"],
    ["corniche", 6.45, 6.85, "#7a5236", .7], ["bande", .02, .98, 6.85, 6.97, "#b0403a", .72], ["fronton", .08, .92, 7.17, .5, .62, "#3d7a68"],
  ] } },
  // La maison de brique rouge de 2 étages au bout, près de Briand : la galerie d'en bas au garde-corps noir, la porte de bois, le balcon du 2e
  // (dalle grise, garde-corps noir) avec sa porte, une fenêtre de chaque bord (la gauche du haut avec son linteau de pierre), l'escalier de fer
  // noir qui descend du bout ouest du balcon en tournant vers l'ouest, la corniche en haut.
  1226656388: { n: 2, mur: "#a6463b", mat: "brique", t: "#f2f1ee", p: "aucune", R: { el: [
    ["boite", .25, .84, .95, 1.1, 1.4, "#9a9893"], ["boite", .255, .835, 0, .95, 1.3, "#8a8782"], ["garde", .36, .84, 1.1, 1.4, "d"], ["perron", .25, .36, 1.1, 1.4, "#9b968f", "#1e2023"],
    ["porte", .37, .49, 2.3, "vitree", { couleur: "#6b4a34", y: 1.1 }], ["fen", .1, .22, 1.9, 3.5, "guil", "#f4f3ef", "noir+voile"], ["fen", .63, .77, 1.9, 3.5, "guil", "#f4f3ef", "noir+voile"],
    ["balcon", .25, .84, 4.15, 1.2, "#9a9893", "#1e2023"], ["porte", .315, .485, 2.1, "vitree", { couleur: "#f4f3ef", y: 4.2 }], ["fen", .095, .22, 4.5, 6.0, "guil", "#f4f3ef", "noir+voile"], ["boite", .085, .23, 6.0, 6.22, .12, "#cfc8bc"], ["fen", .635, .77, 4.5, 6.0, "guil", "#f4f3ef", "noir+voile"],
    ["escalier", .25, -1, 4.15, "#1e2023"],
    ["corniche", 6.75, 7.2, "#8a7d72", .5],
  ] } },
  // ---- Côté sud, refait de face sur Street View (oct. 2020, les plus récentes : deux photos prises dans la rue, chaque maison placée par
  // sa position mesurée — l'ancien relevé était décalé d'une maison). Vu de la rue, la gauche = l'est.
  // Le duplex du bout est : la tour d'entrée de pierre beige-gris en saillie (la longue bande de blocs de verre, la porte de bois brune au
  // niveau du trottoir avec ses deux petites fenêtres de blocs de verre), pis la partie de brique rouge : 2 étages sur un demi-sous-sol à
  // barreaux, une grande fenêtre par étage, la base blanche, la corniche gris foncé. Pas de balcon, pas d'escalier.
  1226656379: { n: 2, H: 8.0, mur: "#a8483a", mat: "brique", t: "#f2f1ee", p: "aucune", Rsegs: [
    { el: [["bande", 0, 1, 0, 8.4, "#cbbfa8", .06, "pierre"], ["vit", .48, .75, 4.1, 6.5, "aff:blocsVerre", "#cbbfa8"], ["porte", .34, .78, 2.4, "pleine", { couleur: "#5a3a2a" }],
      ["vit", .1, .26, 1.33, 2.5, "aff:blocsVerre", "#cbbfa8"], ["vit", .85, .99, 1.33, 2.5, "aff:blocsVerre", "#cbbfa8"]] },
    { el: [["bande", 0, 1, 0, 1.2, "#e6e4df", .03, "pierre"], ["fen", .12, .42, .27, 1.05, "fixe", "#f4f3ef", "noir", { appui: false }], ["fen", .54, .875, .27, 1.05, "fixe", "#f4f3ef", "noir", { appui: false }],
      ["fen", .27, .79, 2.27, 3.83, "coul", "#f4f3ef", "noir+rideaux"], ["fen", .32, .8, 5.27, 6.83, "coul", "#f4f3ef", "noir+voile"], ["corniche", 7.3, 8.0, "#3b3d42", .35]] },
  ] },
  // Brique brun foncé, 2 étages : TOUT le blanc — la galerie d'en bas (dalle pis garde-corps blancs) avec ses marches au milieu, le balcon
  // couvert du 2e avec sa porte blanche, ses deux poteaux blancs pis son toit au petit fronton blanc, l'escalier blanc qui descend du bout
  // ouest du balcon, les linteaux blancs, la base blanche avec les fenêtres du sous-sol.
  1226656378: { n: 2, H: 8.6, mur: "#5e3229", mat: "brique", t: "#f2f1ee", p: "aucune", R: { el: [
    ["bande", 0, 1, 0, 1.1, "#ecebe6", .03, "pierre"], ["fen", .153, .29, .3, .9, "fixe", "#f4f3ef", "noir", { appui: false }], ["fen", .8, .89, .3, .9, "fixe", "#f4f3ef", "noir", { appui: false }],
    ["boite", .33, .818, 1.05, 1.2, 1.4, "#f2f1ee"], ["boite", .335, .813, 0, 1.05, 1.3, "#e9e8e3"], ["garde", .33, .517, 1.2, 1.4, "g", "#f4f3ef"], ["garde", .725, .818, 1.2, 1.4, "d", "#f4f3ef"], ["perron", .517, .725, 1.2, 1.4, "#f2f1ee", "#f4f3ef"],
    ["porte", .465, .63, 2.6, "vitree", { couleur: "#f4f3ef", y: 1.2 }], ["fen", .133, .33, 1.95, 4.15, "guil", "#f4f3ef", "noir+voile"], ["fen", .737, .913, 1.95, 4.15, "guil", "#f4f3ef", "noir+voile"],
    ["boite", .125, .34, 4.18, 4.4, .1, "#f2f1ee"], ["boite", .728, .922, 4.18, 4.4, .1, "#f2f1ee"],
    ["balcon", .33, .787, 4.83, 1.3, "#f2f1ee", "#f4f3ef"], ["porte", .458, .577, 2.1, "vitree", { couleur: "#f4f3ef", y: 4.85 }], ["fen", .133, .33, 5.27, 7.0, "guil", "#f4f3ef", "noir+voile"], ["fen", .726, .913, 5.27, 7.0, "guil", "#f4f3ef", "noir+voile"],
    ["boite", .125, .34, 7.02, 7.25, .1, "#f2f1ee"], ["boite", .718, .922, 7.02, 7.25, .1, "#f2f1ee"],
    ["colonne", .345, 1.2, 7.45, 1.22, .12, "#f4f3ef"], ["colonne", .772, 1.2, 7.45, 1.22, .12, "#f4f3ef"], ["boite", .33, .787, 7.45, 8.18, 1.32, "#f2f1ee"], ["fronton", .33, .787, 8.4, .95, 1.32, "#f2f1ee"],
    ["escalier", .785, 1, 4.83, "#f4f3ef"], ["corniche", 8.45, 8.6, "#d9d6cf", .2],
  ] } },
  // Brique rouge-brun, 2 étages : le balcon de bois brun du 2e sous son toit de tôle grise (les ornements noirs sur la corniche), l'escalier
  // foncé qui descend du bout est du balcon, la galerie de bois d'en bas avec son garde-corps noir pis ses marches de bois.
  1226656377: { n: 2, H: 8.0, mur: "#7a3a2e", mat: "brique", t: "#f2f1ee", p: "aucune", R: { el: [
    ["boite", .3, .88, .95, 1.1, 1.4, "#7a5236"], ["boite", .305, .875, 0, .95, 1.3, "#6a4a32"], ["garde", .42, .88, 1.1, 1.4, "d"], ["perron", .3, .42, 1.1, 1.4, "#8a5a3a", "#1e2023"],
    ["porte", .5, .63, 2.3, "vitree", { couleur: "#6b4a34", y: 1.1 }], ["fen", .1, .24, 2.0, 3.8, "guil", "#f4f3ef", "noir+voile"], ["fen", .75, .9, 2.5, 4.17, "guil", "#f4f3ef", "noir+voile"],
    ["balcon", .3, .88, 4.6, 1.3, "#7a5236", "#1e2023"], ["porte", .53, .64, 2.1, "vitree", { couleur: "#6b4a34", y: 4.65 }], ["fen", .1, .24, 5.5, 7.1, "guil", "#f4f3ef", "noir+voile"], ["fen", .71, .85, 5.6, 7.2, "guil", "#f4f3ef", "noir+voile"],
    ["escalier", .32, -1, 4.6, "#2a2b2e"],
    ["boite", .15, .85, 7.6, 7.75, 1.45, "#9a9da2"], ["fronton", .15, .85, 7.95, .7, 1.45, "#9a9da2"], ["corniche", 7.75, 8.0, "#5a4a42", .3],
    ["colonne", .02, 7.75, 8.25, .12, .1, "#1e2023"], ["colonne", .5, 8.6, 9.0, .12, .1, "#1e2023"], ["colonne", .98, 7.75, 8.25, .12, .1, "#1e2023"],
  ] } },
  // Le gros triplex de brique rouge sur deux terrains (ici la moitié est) : au 3e, la porte-fenêtre avec son petit balcon à dalle de bois
  // pis une fenêtre de chaque bord; au 2e, le balcon (dalle de bois, garde-corps noir) avec sa porte, une fenêtre à gauche; en bas, la porte
  // blanche avec sa petite galerie; l'escalier de fer noir qui part du bout est du balcon du 2e pis descend en tournant vers l'est.
  1226656376: { n: 3, mur: "#9e4234", mat: "brique", t: "#f2f1ee", p: "plat", R: { el: [
    ["boite", .4, .6, .5, .65, 1.1, "#8a8782"], ["garde", .565, .6, .65, 1.1, "d"], ["perron", .4, .565, .65, 1.1, "#9b968f", "#1e2023"], ["porte", .43, .565, 2.55, "vitree", { couleur: "#f4f3ef", y: .65 }],
    ["fen", .1, .22, 1.3, 3.15, "guil", "#f4f3ef", "noir+voile"], ["fen", .75, .88, 1.3, 3.15, "guil", "#f4f3ef", "noir+voile"],
    ["balcon", .335, .72, 4.15, 1.2, "#7a5236", "#1e2023"], ["porte", .46, .565, 2.1, "vitree", { couleur: "#f4f3ef", y: 4.2 }], ["fen", .025, .15, 4.72, 6.45, "guil", "#f4f3ef", "noir+voile"], ["fen", .235, .345, 4.72, 6.45, "guil", "#f4f3ef", "noir+voile"], ["fen", .75, .88, 4.72, 6.45, "guil", "#f4f3ef", "noir+voile"],
    ["escalier", .335, -1, 4.15, "#1e2023"],
    ["balcon", .375, .75, 7.5, 1.0, "#7a5236", "#1e2023"], ["porte", .46, .565, 1.75, "vitree", { couleur: "#f4f3ef", y: 7.55 }], ["fen", .22, .36, 7.8, 9.5, "guil", "#f4f3ef", "noir+voile"], ["fen", .75, .88, 7.8, 9.5, "guil", "#f4f3ef", "noir"],
  ] } },
  // L'autre moitié du gros triplex (ouest) : le balcon du 2e avec ses deux portes pis sa fenêtre, le petit balcon du 3e avec sa porte-fenêtre,
  // l'escalier de fer noir qui part du bout ouest du balcon du 2e pis descend en tournant vers l'ouest, la porte d'en bas.
  1226656375: { n: 3, mur: "#9e4234", mat: "brique", t: "#f2f1ee", p: "plat", R: { el: [
    ["boite", .5, .7, .5, .65, 1.1, "#8a8782"], ["garde", .5, .537, .65, 1.1, "g"], ["perron", .537, .7, .65, 1.1, "#9b968f", "#1e2023"], ["porte", .537, .643, 2.55, "vitree", { couleur: "#f4f3ef", y: .65 }],
    ["fen", .151, .274, 1.3, 3.15, "guil", "#f4f3ef", "noir+voile"], ["fen", .72, .85, 1.3, 3.15, "guil", "#f4f3ef", "noir+voile"],
    ["balcon", .455, .988, 4.15, 1.2, "#7a5236", "#1e2023"], ["porte", .455, .57, 2.1, "vitree", { couleur: "#f4f3ef", y: 4.2 }], ["porte", .865, .985, 2.1, "vitree", { couleur: "#f4f3ef", y: 4.2 }],
    ["fen", .151, .274, 4.72, 6.45, "guil", "#f4f3ef", "noir+voile"], ["fen", .672, .808, 4.72, 6.45, "guil", "#f4f3ef", "noir+voile"], ["escalier", .985, 1, 4.15, "#1e2023"],
    ["balcon", .283, .672, 7.5, 1.0, "#7a5236", "#1e2023"], ["porte", .426, .549, 1.75, "vitree", { couleur: "#f4f3ef", y: 7.55 }], ["fen", .126, .266, 7.8, 9.5, "guil", "#f4f3ef", "noir+voile"], ["fen", .643, .783, 7.8, 9.5, "guil", "#f4f3ef", "noir"],
  ] } },
  // Brique rouge, 2 étages sous la bordure noire : la galerie d'en bas sous le balcon noir, la porte blanche, l'escalier de fer noir à droite.
  1226656374: { n: 2, mur: "#a6463b", mat: "brique", t: "#f2f1ee", p: "plat", R: { el: [
    ["boite", .38, .78, .8, .95, 1.3, "#9a9893"], ["boite", .385, .775, 0, .8, 1.2, "#8a8782"], ["garde", .38, .45, .95, 1.3, "g"], ["garde", .56, .78, .95, 1.3, "d"], ["perron", .45, .56, .95, 1.3, "#9b968f", "#1e2023"],
    ["fen", 0.1, 0.28, 1.0, 2.4, "guil", "#f4f3ef", "noir+voile"], ["porte", .45, .56, 2.2, "vitree", { couleur: "#f4f3ef", y: .95 }], ["escalier", .88, -1, 3.95, "#1e2023"],
    ["balcon", .38, .78, 3.9, 1.1, "#2b2d33", "#1e2023"], ["porte", .45, .56, 2.1, "vitree", { couleur: "#f4f3ef", y: 4.0 }], ["fen", 0.1, 0.28, 4.3, 5.7, "guil", "#f4f3ef", "noir+voile"], ["bande", 0, 1, 6.9, 7.62, "#1d1e21", .25],
  ] } },
  // ---- Rue Briand, en face du coin nord-est du parc (Street View, oct. 2023, 6296 pis 6310 Briand). Vu de Briand, la gauche = le nord.
  // La maison de brique peinte gris pâle, 2 étages : la porte vitrée blanche, le balcon blanc en haut avec sa porte pis sa fenêtre.
  1228337790: { n: 2, H: 7.0, mur: "#d5d2cb", mat: "brique", t: "#f4f3ef", p: "plat", Rsegs: [
    { el: [["fen", .25, .75, 1.0, 2.3, "guil", "#f4f3ef", "noir+voile"], ["fen", .25, .75, 4.2, 5.6, "guil", "#f4f3ef", "noir+voile"]] },
    { el: [["porte", .3, .62, 2.2, "vitree", { couleur: "#f4f3ef", marches: 2 }], ["balcon", 0, 1, 3.9, 1.1, "#f2f1ee", "#f4f3ef"], ["porte", .38, .62, 2.1, "vitree", { couleur: "#f4f3ef", y: 4.0 }], ["fen", .7, .95, 4.2, 5.6, "guil", "#f4f3ef", "noir+voile"]] },
    { el: [["fen", .15, .85, 1.0, 2.3, "guil", "#f4f3ef", "noir+voile"], ["fen", .15, .85, 4.2, 5.6, "guil", "#f4f3ef", "noir+voile"]] },
  ] },
  // Le 6296 : brique beige en haut (la bande décorée sous le toit), pierre grise en bas, le demi-sous-sol à barreaux, deux balcons
  // à barreaux noirs avec leurs portes coulissantes; à droite, l'entrée en saillie avec sa porte grise, son petit toit pis sa lampe.
  1228337791: { n: 2, H: 7.8, mur: "#c9a47b", mat: "brique", t: "#f2f1ee", p: "plat", Rsegs: [
    { el: [["bande", 0, 1, 0, 3.6, "#8f8c87", .03, "pierre"]] },
    { el: [["bande", 0, 1, 0, 3.6, "#8f8c87", .03, "pierre"], ["porte", .18, .78, 2.2, "pleine", { couleur: "#66788a", marches: 3 }], ["boite", -.02, 1.02, 3.05, 3.17, .55, "#d9d6cf"], ["lampe", .9, 2.5],
      ["fen", .2, .8, 4.2, 6.3, "fixe", "#2b2d33", "noir+voile"], ["bande", 0, 1, 7.1, 7.5, "#dcc7a3", .05, "brique"]] },
    { el: [["bande", 0, 1, 0, 3.6, "#8f8c87", .03, "pierre"], ["fen", .22, .45, .3, .85, "fixe", "#2b2d33", "noir"],
      ["balcon", .03, .8, 1.55, 1.0, "#9a9893", "#1e2023"], ["fen", .06, .62, 1.6, 3.5, "coul", "#2b2d33", "noir+voile"], ["fen", .66, .78, 2.2, 3.3, "guil", "#2b2d33", "noir"],
      ["balcon", .03, .8, 4.35, 1.0, "#9a9893", "#1e2023"], ["fen", .06, .72, 4.4, 6.4, "coul", "#2b2d33", "noir+voile"], ["fen", .84, .98, 4.3, 6.4, "fixe", "#2b2d33", "noir"],
      ["bande", 0, 1, 7.1, 7.5, "#dcc7a3", .05, "brique"]] },
  ] },
  // Le 6310 : le rez en pierre blanche, l'étage en planches rouges sous le débord gris du toit plat. À gauche, les deux grandes
  // fenêtres en bande; à droite, le porche sous l'étage qui avance : la porte rouge foncé avec ses 3 marches, une fenêtre.
  1228337792: { n: 2, H: 6.6, mur: "#e4e1da", mat: "pierre", t: "#f4f3ef", p: "aucune", seg: {
    6: { el: [["fen", .28, .86, .9, 2.4, "fixe", "#f4f3ef", "noir+rideaux"], ["bande", 0, 1, 3.3, 6.4, "#c4473b", .04, "uni"], ["fen", .28, .86, 4.2, 5.4, "fixe", "#f4f3ef", "noir+voile"], ["corniche", 6.3, 6.6, "#55575c", .5]] },
    4: { el: [["porte", .12, .26, 2.1, "pleine", { couleur: "#6e2a25", marches: 3 }], ["fen", .5, .8, 1.1, 2.3, "fixe", "#f4f3ef", "noir+voile"], ["boite", 0, 1, 3.25, 6.4, .9, "#c4473b"],
      ["fen", .5, .8, 4.3, 5.4, "fixe", "#f4f3ef", "noir+voile", { z: .92 }], ["corniche", 6.3, 6.6, "#55575c", 1.4]] },
  } },
  // ---- Rue Briand, en face du parc, de Desmarchais jusqu'au sud de Parc-Garneau (Street View d'oct. 2023, pis de nov. 2022 pour voir
  // entre les branches). Vu de Briand, la gauche = le nord.
  // Le coin de Desmarchais : le duplex de brique orangée, symétrique, la galerie blanche au milieu sur deux étages (poteaux carrés,
  // fronton en pointe), les portes de bois, l'escalier noir qui monte à gauche, les fenêtres blanches à impostes dans leurs encadrements
  // pâles, les pierres d'angle, le solage gris avec ses fenêtres de sous-sol. Le cadastre dessine la galerie comme un bout de bâtisse :
  // on enlève ces coins-là (retire) pour que la façade soit droite derrière la galerie.
  1228337756: { n: 2, H: 7.3, mur: "#c4876a", mat: "brique", t: "#efebe3", p: "aucune", retire: [8, 9, 10, 11], seg: {
    7: { el: [["bande", 0, 1, 0, 1.15, "#a3a199", .03, "pierre"], ["chaine", 0, 1.15, 6.95, "#ece6db"], ["chaine", 1, 1.15, 6.95, "#ece6db"],
      ["fen", .13, .3, 1.85, 3.45, "croisee", "#f4f3ef", "noir+voile", { milieu: .76, linteau: "#ece6db" }], ["fen", .7, .87, 1.85, 3.45, "croisee", "#f4f3ef", "noir+voile", { milieu: .76, linteau: "#ece6db" }],
      ["fen", .13, .3, 4.75, 6.3, "croisee", "#f4f3ef", "noir+voile", { milieu: .76, linteau: "#ece6db" }], ["fen", .7, .87, 4.75, 6.3, "croisee", "#f4f3ef", "noir+voile", { milieu: .76, linteau: "#ece6db" }],
      ["fen", .17, .27, .45, .85, "fixe", "#f4f3ef", "noir", { appui: false }], ["fen", .73, .83, .45, .85, "fixe", "#f4f3ef", "noir", { appui: false }],
      ["boite", .33, .68, 1.0, 1.2, 1.6, "#c9c5bd"], ["perron", .42, .59, 1.2, 1.6, "#8f8d88", "#1e2023"],
      ["porte", .42, .58, 2.15, "vitree", { couleur: "#8a5a3a", y: 1.2, imposte: .35, cadre: "#f4f3ef" }], ["lampe", .62, 3.1],
      ["balcon", .33, .68, 4.15, 1.6, "#f2f0eb", "#f4f3ef"], ["porte", .4, .6, 2.1, "vitree", { couleur: "#5b3a2a", y: 4.15, imposte: .35, cadre: "#f4f3ef", double: true }],
      ["colonne", .345, 1.2, 3.95, 1.48, .22, "#f4f3ef"], ["colonne", .665, 1.2, 3.95, 1.48, .22, "#f4f3ef"], ["colonne", .345, 4.15, 6.95, 1.48, .2, "#f4f3ef"], ["colonne", .665, 4.15, 6.95, 1.48, .2, "#f4f3ef"],
      ["fronton", .32, .69, 6.95, .75, 1.6, "#ecebe7"], ["escalier", .335, -1, 4.15, "#1e2023", -.6],
      ["bande", 0, 1, 6.95, 7.12, "#a86f57", .06, "brique"], ["corniche", 7.12, 7.3, "#d4cfc6", .14]] },
  } },
  // Le triplex de brique brune, 3 étages : à gauche les balcons noirs (les portes doubles vitrées, le toit de tôle brune en haut) pis
  // l'escalier de fer noir qui monte au deuxième; à droite les fenêtres à linteaux de pierre; la corniche de tôle grise avec son fronton.
  1228337757: { n: 3, H: 10.4, mur: "#86604a", mat: "brique", t: "#c4bcae", p: "aucune", seg: {
    5: { el: [["bande", 0, 1, 0, .5, "#9d978c", .03, "pierre"],
      ["boite", .04, .6, 0, .5, 1.2, "#bdb8b0"], ["garde", .04, .6, .5, 1.15, "g", "#1e2023"],
      ["porte", .13, .23, 2.15, "pleine", { couleur: "#3a2c25", y: .5 }], ["porte", .39, .49, 2.15, "pleine", { couleur: "#3a2c25", y: .5 }],
      ["balcon", .02, .62, 3.6, 1.3, "#2b2d33", "#1e2023"], ["porte", .09, .27, 2.15, "verre", { cadre: "#2b2d33", y: 3.62, double: true }], ["porte", .36, .54, 2.15, "verre", { cadre: "#2b2d33", y: 3.62, double: true }],
      ["balcon", .02, .62, 6.6, 1.3, "#2b2d33", "#1e2023"], ["porte", .09, .27, 2.15, "verre", { cadre: "#2b2d33", y: 6.62, double: true }], ["porte", .36, .54, 2.15, "verre", { cadre: "#2b2d33", y: 6.62, double: true }],
      ["auvent", .02, .62, 9.0, 9.55, 1.3, "#5c4835", "#5c4835"], ["escalier", .25, -1, 3.6, "#1e2023"],
      ["fen", .7, .86, 1.2, 2.8, "guil", "#2b2d33", "noir+voile", { linteau: "#bdb5a6" }], ["fen", .7, .86, 4.25, 5.85, "guil", "#2b2d33", "noir+voile", { linteau: "#bdb5a6" }],
      ["fen", .7, .86, 7.25, 8.85, "guil", "#2b2d33", "noir+voile", { linteau: "#bdb5a6" }],
      ["corniche", 9.85, 10.4, "#8f8b86", .38], ["fronton", .36, .56, 10.4, .45, .32, "#8f8b86"], ["boite", .95, 1, 10.4, 10.95, .34, "#8f8b86"]] },
  } },
  // La maison de brique rouge foncé, 2 étages, le toit en pente de bardeaux bruns : tout en arcs (briques sur champ, le dedans crème),
  // la porte de bois rouge au milieu avec ses marches de bois, en haut la porte-fenêtre double avec son balcon noir.
  1228337759: { n: 2, H: 7.0, mur: "#6e4636", mat: "brique", t: "#cfc5b3", p: "aucune", seg: {
    5: { el: [["bande", 0, 1, 0, 1.2, "#a8a296", .03, "pierre"], ["fen", .74, .86, .45, .9, "fixe", "#2b2d33", "noir", { appui: false }],
      ...arche(.1, .3, 1.75, 3.1, "batt", "#1f2124", "noir+voile", "#d8ccb2", "#5a3628"), ...arche(.7, .9, 1.75, 3.1, "batt", "#1f2124", "noir+voile", "#d8ccb2", "#5a3628"),
      ["porte", .44, .56, 2.15, "vitree", { couleur: "#7a3b25", y: 1.2, cadre: "#3a2925" }], ["arc", .435, .565, 3.42, .26, "#d8ccb2", "#5a3628"],
      ["perron", .4, .6, 1.2, .05, "#8b6a4c", "#1e2023"],
      ...arche(.17, .29, 4.65, 5.95, "guil", "#1f2124", "noir+voile", "#d8ccb2", "#5a3628"), ...arche(.71, .83, 4.65, 5.95, "guil", "#1f2124", "noir+voile", "#d8ccb2", "#5a3628"),
      ["balcon", .37, .63, 4.1, .85, "#3a3b3f", "#1e2023"], ["porte", .41, .59, 2.0, "verre", { cadre: "#1f2124", y: 4.15, double: true }],
      ["arc", .405, .595, 6.2, .3, "#d8ccb2", "#5a3628"],
      ["corniche", 6.75, 7.0, "#4a3a32", .3], ["pente", 7.0, 8.1, 1.9, "#665347", .45]] },
  } },
  // La maison revêtue de pierre beige-gris, 2 étages : la baie qui avance (fenêtres en avant pis sur les côtés), la fausse mansarde de
  // bardeaux gris foncé en haut, la porte noire sous sa marquise de cuivre vert-de-gris.
  1228337760: { n: 2, H: 6.9, mur: "#b8ad9b", mat: "pierre", t: "#f4f3ef", p: "aucune", seg: {
    13: { el: [["pente", 6.0, 6.9, .55, "#55555a", .25]] },
    12: { el: [["fen", .3, .7, 1.4, 2.7, "guil", "#f4f3ef", "noir+voile"], ["fen", .3, .7, 4.25, 5.55, "guil", "#f4f3ef", "noir+voile"], ["pente", 6.0, 6.9, .55, "#55555a", .25]] },
    11: { el: [["fen", .12, .88, 1.4, 2.8, "croisee", "#f4f3ef", "noir+voile", { milieu: .5 }], ["fen", .12, .88, 4.25, 5.65, "croisee", "#f4f3ef", "noir+voile", { milieu: .5 }], ["pente", 6.0, 6.9, .55, "#55555a", .25]] },
    10: { el: [["fen", .3, .7, 1.4, 2.7, "guil", "#f4f3ef", "noir+voile"], ["fen", .3, .7, 4.25, 5.55, "guil", "#f4f3ef", "noir+voile"], ["pente", 6.0, 6.9, .55, "#55555a", .25]] },
    9: { el: [["porte", .1, .3, 2.15, "pleine", { couleur: "#1e1f22", marches: 2 }], ["auvent", .04, .38, 2.85, 3.2, .95, "#6fa79b", "#5f978b"],
      ["fen", .6, .88, 1.4, 2.7, "guil", "#f4f3ef", "noir+voile"], ["fen", .6, .88, 4.25, 5.55, "guil", "#f4f3ef", "noir+voile"], ["pente", 6.0, 6.9, .55, "#55555a", .25]] },
  } },
  // Le triplex de brique chamois, 3 étages : à gauche les balcons blancs à barreaux noirs, trois portes blanches par étage, deux en bas;
  // à droite les fenêtres blanches sous leurs arcs de brique pis l'escalier de fer noir qui monte au deuxième.
  1228337761: { n: 3, H: 10.2, mur: "#a98c6c", mat: "brique", t: "#e6e2da", p: "aucune", seg: {
    6: { el: [["bande", 0, 1, 0, .5, "#a59f94", .03, "pierre"],
      ["boite", .2, .56, 0, .5, 1.1, "#bdb8b0"], ["garde", .2, .56, .5, 1.05, "g", "#1e2023"],
      ["porte", .28, .37, 2.15, "vitree", { couleur: "#f4f3ef", y: .5, cadre: "#e6e2da" }], ["porte", .41, .5, 2.15, "vitree", { couleur: "#f4f3ef", y: .5, cadre: "#e6e2da" }],
      ["balcon", .02, .56, 3.6, 1.25, "#e8e6e0", "#1e2023"], ["balcon", .02, .56, 6.6, 1.25, "#e8e6e0", "#1e2023"],
      ...[3.62, 6.62].flatMap((y) => [[.08, .17], [.23, .32], [.4, .49]].map(([a, z]) => ["porte", a, z, 2.15, "vitree", { couleur: "#f4f3ef", y, cadre: "#e6e2da" }])),
      ["fen", .64, .82, 1.2, 2.75, "guil", "#f4f3ef", "noir+voile", { arc: "#8f7357" }], ["fen", .64, .82, 4.25, 5.8, "guil", "#f4f3ef", "noir+voile", { arc: "#8f7357" }],
      ["fen", .64, .82, 7.25, 8.8, "guil", "#f4f3ef", "noir+voile", { arc: "#8f7357" }],
      ["escalier", .5, 1, 3.6, "#1e2023"], ["dents", 9.55, 9.75, "#9a7f62"], ["corniche", 9.9, 10.2, "#b59a7a", .12]] },
  } },
  // Le triplex de brique rouge, 3 étages sur un demi-sous-sol : trois fenêtres larges par étage avec leurs linteaux de pierre, la porte
  // foncée en haut du perron de béton, le bas de pierre grise.
  1228337762: { n: 3, H: 10.6, mur: "#98654f", mat: "brique", t: "#c2bbb0", p: "aucune", seg: {
    6: { el: [["bande", 0, 1, 0, 1.3, "#a49c90", .03, "pierre"], ["fen", .08, .3, .35, 1.0, "coul", "#2b2d33", "noir+voile", { appui: false }],
      ["fen", .07, .31, 1.9, 3.3, "coul", "#2b2d33", "noir+voile", { linteau: "#b7afa3" }], ["porte", .52, .62, 2.15, "pleine", { couleur: "#2b2d33", y: 1.4, hublot: true }],
      ["perron", .49, .65, 1.4, .1, "#b9b4aa", "#1e2023"], ["fen", .69, .92, 1.9, 3.3, "coul", "#2b2d33", "noir+voile", { linteau: "#b7afa3" }],
      ...[4.7, 7.6].flatMap((y) => [[.07, .31], [.38, .62], [.69, .92]].map(([a, z]) => ["fen", a, z, y, y + 1.45, "coul", "#2b2d33", "noir+voile", { linteau: "#b7afa3" }])),
      ["corniche", 10.3, 10.6, "#c9c4bb", .15]] },
  } },
  // Le triplex de brique beige, 3 étages : à gauche les fenêtres blanches; à droite les galeries blanches à balustres sur leurs poteaux,
  // le toit de tôle blanche en haut, les portes blanches (celle d'en bas avec son hublot) pis l'escalier blanc qui monte au deuxième.
  1228337763: { n: 3, H: 10.2, mur: "#bf9e78", mat: "brique", t: "#f2efe8", p: "aucune", seg: {
    6: { el: [["bande", 0, 1, 0, .5, "#aaa498", .03, "pierre"],
      ["fen", .08, .26, 1.2, 2.75, "guil", "#f4f3ef", "noir+voile"], ["fen", .08, .26, 4.25, 5.8, "guil", "#f4f3ef", "noir+voile"], ["fen", .08, .26, 7.25, 8.8, "guil", "#f4f3ef", "noir+voile"],
      ["boite", .36, .72, 0, .5, 1.2, "#d9d6cf"], ["garde", .36, .72, .5, 1.15, "g", "#f4f3ef"], ["porte", .44, .54, 2.15, "pleine", { couleur: "#f4f3ef", y: .5, hublot: true, cadre: "#f2efe8" }],
      ["balcon", .36, .77, 3.6, 1.3, "#f2f1ee", "#f4f3ef"], ["balcon", .36, .98, 6.6, 1.3, "#f2f1ee", "#f4f3ef"],
      ...[3.62, 6.62].flatMap((y) => [[.42, .53], [.6, .71]].map(([a, z]) => ["porte", a, z, 2.15, "vitree", { couleur: "#f4f3ef", y, cadre: "#f2efe8" }])),
      ["colonne", .37, 0, 9.35, 1.22, .14, "#f4f3ef"], ["colonne", .97, 0, 9.35, 1.22, .14, "#f4f3ef"], ["auvent", .36, .98, 9.3, 9.75, 1.3, "#f2f1ee", "#e6e3dc"],
      ["escalier", .74, 1, 3.6, "#f2f1ee"], ["corniche", 9.9, 10.2, "#d8c6a8", .12]] },
  } },
};

// ------------------------------------------------------------------ les nouvelles rues (déc. 2026) : Denonville, Briand sud, Springland
// Règle « Nouvelles rues : la façade d'abord » : un plex décrit court d'après Street View (Denonville oct. 2020, Briand août 2024).
// o.n étages, o.y0 hauteur du rez (monté au-dessus du sous-sol), o.e[k] les ouvertures de l'étage k : ["f" fenêtre | "a" fenêtre en arc |
// "p" porte, a, z] (a, z : de gauche à droite en regardant la façade); o.g galeries [étage, a, z, fer, toit]; o.s escaliers [a, sens, fer];
// o.pe perrons [a, z, fer]; o.ss fenêtres du sous-sol; o.b baie vitrée [étage, a, z, couleur]; o.m fausse mansarde (couleur); o.pi pierre
// du bas (jusqu'à cette hauteur); o.v bandes verticales [[a, z, couleur]]; o.toit toit en pente (couleur). Une façade pas encore vue :
// juste le mur de sa couleur (à compléter à mesure, rien d'inventé).
function plex(o) {
  const el = [], y0 = o.y0 ?? 1, hE = 3, n = o.n || 2, fc = o.fc || "#f4f3ef", t = o.t || "#e8e6e1", FER = { n: "#1e2023", b: "#f2f1ee", v: "#2f6b3a", g: "#8b8d90", br: "#6e4a2e" }, fer = (f) => FER[f] || f || FER.n;
  if (o.pi) el.push(["bande", 0, 1, 0, o.pi, "#9a9690", .02, "pierre"]);
  for (const [a, z, c] of o.v || []) el.push(["bande", a, z, 0, y0 + n * hE, c, .03]);
  (o.e || []).forEach((r, k) => { const b = y0 + k * hE; for (const [s, a, z] of r) {
    if (s === "p") el.push(["porte", a, z, 2.05, "vitree", { couleur: o.pc || "#f4f3ef", y: b }]);
    else el.push(["fen", a, z, b + .85, b + 2.25, "guil", fc, k ? "noir+voile" : "noir", s === "a" ? { arc: t } : undefined]); } });
  for (const [a, z] of o.ss || []) el.push(["fen", a, z, .12, Math.max(.3, y0 - .25), "fixe", fc, "noir", { appui: false }]);
  for (const [k, a, z, c] of o.b || []) el.push(["baie", a, z, y0 + k * hE + .3, .6, c || "#f2f1ee"]);
  for (const [k, a, z, f, toit] of o.g || []) { const y = y0 + k * hE; el.push(["balcon", a, z, y, 1.3, k ? "#c9c6bf" : "#b9b4ab", fer(f)]); if (toit) el.push(["boite", a, z, y + 2.72, y + 2.82, 1.45, toit === true ? "#eceae4" : toit]); }
  for (const [a, sens, f] of o.s || []) el.push(["escalier", a, sens, y0 + hE, fer(f)]);
  for (const [a, z, f] of o.pe || []) el.push(["perron", a, z, y0, 1.2, "#b7b2aa", fer(f)]);
  if (o.bd) el.push(["bande", 0, 1, y0 + hE - .16, y0 + hE - .02, t, .03]);
  if (o.cor) el.push(["corniche", y0 + n * hE + .15, y0 + n * hE + .5, o.cor, .14]);
  if (o.m) el.push(["pente", y0 + n * hE - .1, y0 + n * hE + .9, .55, o.m]);
  if (o.toit) el.push(["pente", y0 + n * hE, y0 + n * hE + 2.2, 2.6, o.toit]);
  return { n, H: y0 + n * hE + (o.m ? 1 : o.toit ? 2.4 : .5), mur: o.mur, mat: o.mat || "brique", t, p: o.m || o.toit ? "aucune" : "plat", R: { el } };
}
const murSeul = (mur, n = 2, mat = "brique") => ({ n, H: 1 + n * 3 + .5, mur, mat, t: "#e2ddd4", p: "plat", R: { el: [] } }); // pas encore vue
{
  const R1 = "#a5482f", BR = "#8a4a36", OR = "#b5553a", BN = "#7a4b3a", f3 = (a, b, c) => [["f", ...a], ["p", ...b], ["f", ...c]];
  const duplexBlanc = (mur) => plex({ mur, e: [[["p", .15, .27], ["f", .45, .6], ["p", .72, .84]], [["p", .15, .27], ["f", .45, .6], ["p", .72, .84]]], g: [[0, .05, .95, "b"], [1, .05, .95, "b", true]], s: [[.4, 1, "b"]] });
  const duplexNoir = (mur, x = .8) => plex({ mur, e: [[["f", .1, .3], ["p", .45, .56], ["f", .7, .9]], [["p", .3, .42], ["f", .6, .8]]], g: [[1, .1, .7, "n"]], s: [[x, 1, "n"]] });
  Object.assign(FACADES, {
    1226656366: murSeul("#9a9a96"), 1226656367: murSeul("#9a9a96"),
    1108042964: murSeul("#a9aaa5"), 1108042965: murSeul("#a9aaa5"), 1108042966: murSeul("#a9aaa5"),
  });
}
// ---- Monk au nord de Jacques-Hertel (Street View août 2024; SIRR juil. 2025) : les façades sur Monk (el au premier niveau, comme
// celles de la carte : le côté le plus proche de Monk). Les vitrines pleines d'affiches pis les logos : pas reproduits (vitres foncées).
{
  function aile5800(sud) {
    const fer="#594238", beton="#ae9e87", el=[
      ["boite",0,1,17.99,18.87,1.29,"#aca18b"],
      ["boite",0,1,18.86,18.96,1.35,"#51493f"]];
    for(let j=1;j<70;j++)el.push(["boiteZ",j/70,j/70+.002,18,18.85,1.29,1.312,"#c1b69f"]);
    for(let i=0;i<6;i++){
      const y=1.09+2.82*i;
      for(const x of [.334,.541])el.push(["fen",x,x+.122,y+.62,y+2.17,"batt",fer,
        (sud?i===3:i===1)?"noir":"noir+voile",{appui:"#956e55",clim:!sud&&((i===2&&x>.5)||(i===3&&x<.5))}]);
      for(const [a,b] of [[.018,.286],[.717,.982]]){
        el.push(["porte",a+.087,a+.179,2.14,"verre",{y,cadre:fer,contenu:i%2?"noir+voile":"noir"}],
          ["balcon",a,b,y,1.18,beton,fer],
          ["boiteZ",a,b,y+.96,y+1.01,1.1,1.19,fer]);
      }
    }
    return el;
  }
  const monkF = (o, plus = []) => { const f = plex(o); f.el = f.R.el.concat(plus); f.R = undefined; return f; };
  Object.assign(FACADES, {
    // SIRR, juillet 2025, du passage vers le sud. Les fractions vont de gauche à droite.
    1046889138: {n:2,H:6.95,mur:"#9e4234",el:[
      ["porte",.04,.18,2.24,"verre",{recul:.32,cadre:"#502e27"}],
      ["auvent",.015,.205,2.49,2.93,.74,"#f4f3ef","#e6e4df"],
      ["fen",.23,.35,1,2.51,"guil","#eeeae2","noir"],
      ["porte",.48,.61,2.14,"vitree",{y:.48,couleur:"#f0eeeb"}],
      ["fen",.72,.86,1,2.51,"guil","#eeeae2","noir"],
      ["boite",.21,.91,0,.48,1.16,"#ae9987"],["perron",.45,.65,.48,1.16,"#bbb5a8"],
      ["garde",.21,.45,.48,1.16,"g","#f1f0ee"],["garde",.65,.91,.48,1.16,"d","#f1f0ee"],
      ["fen",.22,.34,4.07,5.64,"guil","#eeeae2","noir+voile"],
      ["porte",.48,.61,2.14,"vitree",{y:3.46,couleur:"#f1f0ee"}],
      ["fen",.72,.86,4.07,5.64,"guil","#eeeae2","noir"],
      ["balcon",.36,.82,3.46,1.2,"#c9c3ba","#f1f0ee"]]},
    1046889139: {n:2,H:7.3,mur:"#b27769",el:[
      ...rangee(4.12,5.65,[[.18,.395,"noir"],[.63,.84,"noir+voile"]],"coul","#544942"),
      ["porte",.04,.17,2.2,"vitree",{couleur:"#e3dcd2"}],
      ["porte",.22,.36,2.38,"verre",{recul:.52,cadre:"#716049"}],
      ["vit",.39,.953,1.03,2.85,"noir","#b49b71",{meneaux:[.5]}],
      ["boite",.03,.98,3.17,3.31,.62,"#cdc6b9"]]},
    1046889140: {n:2,H:6.62,mur:"#c1b69e",el:[
      ...rangee(3.68,5.18,[[.13,.412,"noir"],[.594,.87,"noir+voile"]],"coul","#554d42"),
      ...[.16,.5,.84].map(x=>["losange",x,5.86,.19,"#886b54"]),
      ["losange",.5,6.33,.18,"#886b54"],
      ["vit",.025,.967,.28,2.62,"placard","#262323",{recul:.24}],
      ["boite",0,1,2.67,2.78,.16,"#b7aa8e"]]},
    // 5733–5735 Monk, pan 2 sur Monk, pan 3 sur Denonville.
    1046889141: {n:2,H:8.1,mur:"#954535",mat:"brique",t:"#312d2c",p:"plat",
      el:[
        ["boite",0,1,7.96,8.1,.14,"#302d2e"],
        ...[.1,.425,.75].map(a=>["fen",a,a+.15,4.91,7.04,"guil","#2c2c2d","noir+voile",{linteau:"#d3b891",cle:true,appui:"#c3a681"}]),
        ["boite",0,1,3.28,4.35,.17,"#16181b"],["dentisteMonk"],
        ["boite",.44,1,0,1.11,.065,"#343336"],
        ["vit",.45,.985,1.15,3.22,"noir+voile","#222226",{meneaux:[.2,.4,.6,.8]}],
        ["porte",.022,.155,2.29,"vitree",{y:.32,couleur:"#222124",imposte:.56}],
        ["porte",.18,.325,2.29,"verre",{y:.32,cadre:"#202024",imposte:.56,numero:"5733"}],
        ["vit",.34,.418,.43,3.17,"noir+voile","#202024",{}],
        ["perron",.01,.435,.32,0,"#b9b5ae",null,.41]
      ], seg:{3:{el:[],couleur:"#bc9671"}}},
    1046889142: monkF({ mur: "#a5482f", n: 2 }), 1046889143: monkF({ mur: "#8a4a36", n: 2 }), 1046889144: monkF({ mur: "#a5482f", n: 3 }), 1046889145: monkF({ mur: "#8a4a36", n: 3 }), // le coin nord-ouest : vus de loin
    // En face du centre dentaire. Les deux pans sur Monk sont décalés de 49 cm.
    // X7rwB_5J_MliMgPMqe7CMg, août 2024.
    1046866439: { n:2, H:7.1, mur:"#dedfdb", mat:"uni", t:"#f5f4ee", p:"plat",
      el: [
        ["bande",0,1,3.48,7.08,"#87939f",.025,null,{troue:true}],
        ["boite",0,1,6.98,7.1,.13,"#efefeb"],
        ["boite",.01,.99,2.88,3.48,.13,"#f7f6f1"],
        ["vit",.06,.62,.59,2.71,"noir+voile","#32383f",{meneaux:[.333,.667]}],
        ["porte",.69,.895,2.44,"verre",{recul:.94,cadre:"#252c34",murNiche:"#eeeae4",sol:"#b3aca4"}],
        ...[.12,.426,.732].map(a=>["fen",a,a+.133,4.02,6.13,"guil","#f5f5f2","noir+voile"]),
        ...Array.from({length:46},(_,i)=>i/46).filter(x=>![.12,.426,.732].some(a=>x>a-.015&&x<a+.145)).map(x=>["boite",x,x+.002,3.5,6.98,.044,"#747f8c"])
      ],
      seg:{10:{mat:"uni",el:[
        ["bande",0,1,3.34,7.08,"#abd2c1",.025,null,{troue:true}], ["boite",0,1,6.98,7.1,.12,"#eff0ec"],
        ["porte",.045,.176,2.27,"verre",{marches:1,cadre:"#33373a"}],
        ["vit",.205,.61,.48,2.73,"noir","#38413e",{meneaux:[.5]}],
        ["porte",.62,.766,2.55,"verre",{cadre:"#38413e"}],
        ["vit",.78,.965,.48,2.73,"noir","#38413e"],
        ...[.215,.665].map(a=>["fen",a,a+.137,4.02,6.13,"guil","#353d42","noir+voile"])
      ]}}
    },
    // GIO Montréal, entrée en retrait à gauche et porte à droite de la vitrine.
    1046889137: {n:2,H:6.92,mur:"#e1dac8",mat:"uni",el:[
      ["clin",0,1,3.24,6.7,"#ddd5c2",.135],["boite",0,1,6.64,6.92,.21,"#594842"],
      ["bande",0,1,0,3.08,"#8c3929",.025,"brique",{troue:true}],
      ["boite",0,1,2.75,3.32,.42,"#3e3031"],
      ["porte",.07,.34,2.12,"verre",{recul:.7,marches:2,cadre:"#443936"}],
      ["vit",.37,.832,.94,2.7,"noir","#393735",{meneaux:[.5]}],
      ["plaqueMonk",.37,.832,2.36,2.69,"GIO Montréal","#ecebe6","#213735"],
      ["porte",.86,.98,2.22,"verre",{marches:1,cadre:"#51433c"}],
      ...rangee(3.92,5.59,[[.15,.27,"noir"],[.71,.84,"noir+voile"]],"guil","#413b37"),
      ["porte",.427,.556,2.08,"verre",{y:3.43,cadre:"#483f39"}],
      ["balcon",.317,.676,3.43,.9,"#948276","#3e4137"],
      ["boiteZ",.317,.676,3.45,4.35,.88,.92,"#525549"]]},
    1046889136: {n:2,H:7.18,mur:"#b85f3a",el:[
      ["bande",0,1,3.28,6.79,"#e0dfd6",.012,"brique",{troue:true}],
      ["bande",.18,.96,0,.74,"#e8e0cc",.03,"brique",{troue:true}],
      ["porte",.03,.147,2.15,"pleine",{couleur:"#f0eee9",hublot:"arc",imposte:.47,numero:"5775",marches:1}],
      ["vit",.202,.473,.77,2.8,"rayons:#edd899,#4a8156,#c25332","#a88a53",{meneaux:[.5]}],
      ["porte",.49,.648,2.21,"verre",{recul:.86,marches:2,cadre:"#856235"}],
      ["vit",.662,.947,.77,2.8,"rayons:#edd899,#4a8156,#c25332","#a88a53",{meneaux:[.5]}],
      ["plaqueMonk",.323,.831,2.73,3.25,"DÉPANNEUR DIAMANT","#eee8d4","#202239"],
      ["porte",.125,.25,2.12,"vitree",{y:3.39,couleur:"#f4f1e9"}],
      ["fen",.552,.777,4.08,5.6,"batt","#4a4943","noir"],
      ["balcon",.018,.972,3.39,1.07,"#b2a69c","#302724"],
      ...Array.from({length:9},(_,i)=>["arc",i/9+.005,(i+1)/9-.005,6.52,-.5,"#9e4939","#cec2a7",.09])]},
    1046889135: {n:2,H:7.54,mur:"#984936",el:[
      ["boite",0,.978,3,3.16,.62,"#28644f"],
      ["vit",.03,.378,.38,2.88,"noir","#344643",{meneaux:[.5]}],
      ["porte",.39,.54,2.16,"verre",{recul:.82,marches:1,cadre:"#e5dfd7",imposte:.38}],
      ["vit",.57,.806,.68,2.87,"noir+voile","#698b77"],
      ["porte",.842,.963,2.21,"pleine",{couleur:"#f3f1e6",imposte:.48,hublot:"arc"}],
      ...rangee(4.17,5.97,[[.16,.23,"noir"],[.26,.33,"noir"],[.36,.43,"noir"],[.67,.76,"noir+voile"]],"guil","#44332c"),
      ["porte",.836,.943,2.33,"vitree",{y:3.58,couleur:"#f5f2e8"}],
      ["balcon",.625,.977,3.58,1.04,"#45765f","#2d2927"]]},
    1046889134: {n:3,H:11.38,mur:"#a55237",el:[
      ["bande",0,1,0,3.81,"#e5e2da",.04,"brique",{troue:true}],
      ["porte",.049,.129,2.49,"verre",{marches:1,imposte:.48,cadre:"#1d1c20"}],
      ["vit",.194,.766,.43,3.15,"film62+noir","#202126",{meneaux:[.2,.4,.6,.8]}],
      ["boite",.19,.77,3.22,3.77,.13,"#1e1c22"],
      ["porte",.85,.943,2.72,"verre",{recul:1.09,cadre:"#17171a",imposte:.4}],
      ...[4.98,8.45].flatMap(y=>[.11,.363,.598,.817].flatMap(x=>[
        ["fen",x,x+.089,y,y+1.69,"guil","#252226","noir"],
        ["arc",x,x+.089,y+1.74,.102,"#242128","#bf7656",.15]])),
      ["dents",10.84,11.12,"#85402f"]]},
    1046889133: {n:3,H:10.45,mur:"#694035",el:[
      ...[.047,.894].map(a=>["porte",a,a+.077,2.28,"pleine",{couleur:"#f3f1ed",imposte:.55,marches:1}]),
      ["vit",.148,.36,.8,3.08,"film62+noir","#e7e1d3"],
      ["porte",.407,.59,2.27,"verre",{cadre:"#edeae1",recul:1.13,marches:1,imposte:.54}],
      ["vit",.638,.849,.8,3.08,"film62+noir","#e7e1d3",{meneaux:[.5]}],
      ...[3.65,6.94].flatMap(y=>[
        ...rangee(y+.62,y+2.32,[[.388,.47,"noir+voile"],[.652,.731,"noir"]],"guil","#edece4"),
        ...[.055,.876].flatMap(a=>[["porte",a,a+.077,2.14,"vitree",{y,couleur:"#f0ede8"}],
          ["balcon",Math.max(0,a-.09),Math.min(1,a+.137),y,1.14,"#a27d6d","#2b2726"]])])]},
    // les deux tours d'appartements, reculées derrière leur gazon
    1027523968: { n:6, H:18.9, mur:"#854736", t:"#e3dbcc", residence:5770 },
    // 5800, deux ailes de six niveaux et cage centrale en retrait.
    1420297761: {n:6,H:18.87,mur:"#a35946",t:"#b6ac92",seg:{
      0:{el:aile5800(false)},8:{el:aile5800(true)}
    },hall: [
      ["porte",.056,.944,2.28,"verre",{y:1.09,recul:.68,double:true,cadre:"#332822"}],
      ["boite",0,1,0,1.09,1.61,"#b9ac98"],
      ["perron",.025,.975,1.09,1.61,"#b8a895","#625848",.29],
      ["vit",.035,.965,4.03,5.73,"noir","#382f2b",{meneaux:[.33,.67]}],
      ["balcon",0,1,3.94,.72,"#bfb39f","#483b2f"],
      ["boite",0,1,3.38,3.95,.74,"#b6ab98"],
      ["boite",0,1,5.79,5.94,.86,"#927451"],
      ...[6.08,8.25,10.42,12.59].flatMap(y=>[
        ["vit",.013,.987,y,y+1.32,"noir+voile","#362c28",{meneaux:[.33,.67]}],
        ["boite",.34,.66,y+.46,y+.52,.15,"#342d29"],
        ["bande",0,1,y+1.4,y+2.09,"#967f5b",.035,"pierre"]]),
      ["boite",0,1,14.73,15.19,.23,"#bcaf95"]
    ]},
  });
}
// Briand, vers Springland. Vues vers l'est et l'ouest à 45.454809,-73.593642 (août 2024),
// puis vers l'est à 45.454523,-73.593532 et 45.454348,-73.593465 (SIRR, sept. 2025).
// Les fractions et hauteurs de galerie sont estimées. Les ouvertures sont données de gauche à droite.
{
  const blanc = "#eeeee9", noir = "#222326", seuil = "#cbc5ba";
  function duplex(mur, a, z, sens, fer, toit, opt = {}) {
    const { centre = .5, largeur = .14, fen = [.11, .26, .74, .89], poteau = fer } = opt;
    const rang = (haut) => {
      const q = { h0: .62, h1: 2.37, c: haut ? blanc : opt.cadre || blanc };
      const baie = (x, y) => opt.paire ? [["f", x, (x + y) / 2 - .007, q], ["f", (x + y) / 2 + .007, y, q]] : [["f", x, y, q]];
      const portes = haut && opt.deux ? [["p", .35, .47], ["p", .52, .64]]
        : [["p", centre - largeur / 2, centre + largeur / 2, haut ? {} : opt.porte]];
      return [...baie(fen[0], fen[1]), ...portes, ...baie(fen[2], fen[3])];
    };
    return maisonFace({ mur, y0: opt.base || .95, hE: opt.etage || 3.05, lin: opt.lin || seuil,
      e: [rang(false), rang(true)], g: [[0, a, z, fer, { pot: poteau }], [1, a, z, fer, { pot: toit && poteau, toit }]],
      s: [["tour", sens < 0 ? a : z, sens, 1, opt.escalier || fer, opt.bois]],
      pe: [[centre - .085, centre + .085, fer, 1.3]], plus: opt.plus }, true);
  }
  Object.assign(FACADES, {
    1226656368: duplex("#c69f65", .32, .72, -1, "#d9cdb7", false, { largeur: .2, fen: [.12,.25,.75,.88], plus: [["dents", 7, 7.24, "#ae8656"]] }),
    1226656369: duplex("#bb9566", .34, .7, -1, noir, blanc, { cadre: noir, porte: { c: noir, cadre: noir }, bois: "#946948" }),
    1226656370: duplex("#b88551", .31, .69, -1, blanc, blanc, { fen: [.09,.255,.73,.895], base: 1.06 }),
    1226656371: duplex("#8f715c", .31, .73, -1, noir, "#694937", { largeur: .21, centre: .52 }),
    1226656372: duplex("#765544", .34, .87, -1, "#39414c", blanc, { centre: .565, largeur: .2, fen: [.14,.28,.76,.91],
      porte: { double: true, recul: .38, c: "#79503c" } }),
    1228337772: duplex("#b45939", .27, .7, 1, noir, "#483932", { deux: true, bois: "#9c6849" }),
    1228337771: duplex("#81503d", .32, .68, 1, noir, "#423836", { fen: [.14,.26,.74,.86], plus: [["dents", 7, 7.3, "#70412f"]] }),
    1228337770: duplex("#75645d", .29, .69, 1, blanc, blanc, { escalier: noir, fen: [.1,.265,.73,.9] }),
    1228337769: maisonFace({ mur: "#eeede8", mat: "uni", n: 1, y0: .6, clin: [.55, 3.6, "#eeede8"],
      e: [[["f", .1, .28], ["p", .44, .56], ["f", .72, .9]]], g: [[0, .3, .7, "n", { toit: blanc }]], pe: [[.41,.59,"n",1.3]], toit: "#5a5c63" }, true),
    1228337768: duplex("#b5553a", .25, .64, 1, noir, "#323335", { paire: true, fen: [.045,.25,.7,.955],
      plus: [["chaine", 0, 0, 7, "#9a9a96"], ["chaine", 1, 0, 7, "#9a9a96"], ["fronton", .32, .68, 7.45, .52, .13, seuil]] }),
    1228337766: duplex("#a5482f", .32, .68, -1, blanc, blanc, { paire: true, fen: [.06,.285,.715,.94],
      plus: [["fronton", .3, .7, 6.82, .94, 1.45, blanc]] }),
    1228337765: maisonFace({ mur: "#e8e5dc", n: 1, y0: .64, e: [[["f", .13,.29, { h0: .49 }], ["p", .44,.56], ["f", .75,.91, { h0: .49 }]]],
      pe: [[.4,.6,"b",.12]], aw: [[0,.36,.64,"#224838"]] }, true),
    1228337764: maisonFace({ mur: "#634036", n: 3, y0: .8, hE: 3.05,
      e: [[["f", .45, .74, { s: "fixe", h0: .02, h1: 2.4 }], ["p", .8, .95, { recul: .46, s: "verre", cadre: "#4e282d" }]],
        ...[1,2].map(() => [["f", .08,.22], ["p", .36,.47], ["p", .56,.67], ["f", .81,.94]])],
      g: [1,2].map(i => [i,.27,.79,"b",{ dalle: "#963e35" }]), s: [["tour", .27,-1,1,"n"]],
      aw: [[0,.76,.99,"#58212d"]], pe: [[.79,.96,"n",.08]] }, true)
  });
}
// ---- Monk entre le parc Garneau pis Springland (Street View août 2024 : « 6379 », « 6393 », « 6423 », « 6445 Monk ») : la course remonte
// asteure par là. Les noms des commerces en lettres simples; les logos, les affiches pis les pancartes d'agent d'immeubles : pas reproduits.
{
  const monkF = (o, plus = [], R) => { const f = plex(o); f.el = f.R.el.concat(plus); f.R = R; return f; };
  const blancBalcons = (plus) => monkF({ mur: "#ecebe6", n: 3, y0: .15, e: [[], [["f", .1, .3], ["p", .45, .58], ["f", .72, .9]], [["f", .1, .3], ["p", .45, .58], ["f", .72, .9]]], g: [[1, .4, .63, "n"], [2, .4, .63, "n"]] },
    [["bande", 0, 1, 0, 3.0, "#b9bbbd", .03, undefined, { troue: true }]].concat(plus)); // le blanc de 3 étages aux balcons de fer forgé ronds
  Object.assign(FACADES, {
    // côté ouest, du parc vers Springland (a : le bout sud, en regardant la façade)
    547330038: monkF({ mur: "#d9d6cf", n: 2 }), // pas encore vue
    547330040: monkF({ mur: "#a9a69d", n: 2, y0: .15, e: [[["p", .7, .76]], [["f", .08, .25], ["p", .32, .4], ["f", .55, .7], ["f", .8, .92]]], g: [[1, .05, .45, "n"]] },
      [["vit", .05, .45, .7, 2.6, "noir", "#3a3c40"], ["boite", .1, .4, 2.7, 3.2, .06, "#d4541e"], ["vit", .78, .95, .6, 2.6, "noir", "#e9e7e1"]]),
    547330041: monkF({ mur: "#e3e1db", n: 2, y0: .15, e: [[], [["f", .15, .4], ["f", .6, .85]]] }, [["porte", .05, .17, 2.2, "verre"], ["vit", .25, .95, .5, 2.7, "noir", "#2f3236"]]),
    547330042: monkF({ mur: "#c9a57a", n: 2, y0: .15, e: [[], [["f", .12, .38], ["f", .6, .86]]] },
      [["bande", 0, 1, 0, .7, "#a5482f", .03, "brique"], ["vit", .05, .4, .7, 2.6, "dedans:#e6e2d6", "#d9d6cf"], ["porte", .45, .55, 2.3, "verre", { cadre: "#d9a62e", recul: .8 }], ["vit", .6, .95, .7, 2.6, "dedans:#e6e2d6", "#d9d6cf"]]),
    547330049: monkF({ mur: "#8f4a36", n: 2, y0: .15, e: [[], [["f", .3, .62]]], cor: "#9c9d9a" },
      [["porte", .04, .16, 2.3, "pleine", { couleur: "#2a2b2f" }], ["vit", .22, .98, .2, 2.75, "dedans:#e9e6df", "#1f2124"], ["ens", .22, .98, 2.85, 3.45, "CLINIQUE VÉTÉRINAIRE", "#1f2124", "#ffffff", { boite: true }]]), // la clinique vétérinaire
    547330043: monkF({ mur: "#ecebe6", n: 2, y0: .15, m: "#3d3f45", e: [[], [["f", .3, .62]]] },
      [["vit", .05, .55, .45, 2.65, "dedans:#e4efe0", "#e9e7e1"], ["porte", .6, .7, 2.2, "pleine", { couleur: "#2a2b2f" }], ["porte", .78, .9, 2.2, "vitree", { couleur: "#4e7d5a" }], ["ens", .05, .55, 2.75, 3.1, "FLEURISTE", "#f4f3ef", "#3b6e4a", { boite: true }]]),
    547330050: monkF({ mur: "#e1e0da", n: 2, y0: .15, m: "#3d3f45", e: [[], [["f", .2, .45], ["f", .6, .85]]] }, [["vit", .08, .7, .5, 2.65, "noir", "#2f3236"], ["porte", .76, .88, 2.2, "pleine", { couleur: "#2a2b2f" }]]),
    547330044: blancBalcons([["vit", .05, .55, .4, 2.6, "dedans:#e8f0f4", "#d9d6cf"], ["porte", .62, .72, 2.2, "verre"], ["vit", .76, .96, .4, 2.6, "noir", "#d9d6cf"]]),
    547330045: blancBalcons([["vit", .05, .8, .3, 2.6, "dedans:#e8f0f4", "#2f3236"], ["porte", .84, .95, 2.2, "verre"], ["ens", .05, .8, 2.7, 3.15, "CÉLESTE", "#2a63b8", "#ffffff", { boite: true }]]),
    547330046: monkF({ mur: "#b5553a", n: 2, y0: .15, e: [[], [["f", .2, .4], ["f", .6, .8]]] },
      [["bande", 0, 1, 0, 3.0, "#8c8f93", .04, undefined, { troue: true }], ["vit", .05, .75, .45, 2.6, "noir", "#2f3236"], ["porte", .8, .92, 2.2, "pleine", { couleur: "#2a2b2f" }], ["ens", .05, .75, 2.75, 3.15, "PÂTISSERIE MONK", "#4a4c52", "#f2f1ee", { boite: true }]]),
    547330047: monkF({ mur: "#9a5340", n: 2, y0: .15, e: [[], [["f", .1, .2], ["f", .3, .4], ["f", .6, .7], ["f", .8, .9]]], cor: "#a3a39e" },
      [["vit", .05, .48, .4, 2.55, "dedans:#e6dccb", "#2a2b2f"], ["porte", .5, .58, 2.2, "verre"], ["vit", .62, .97, .4, 2.55, "noir", "#2a2b2f"], ["auvent", .02, .98, 2.65, 3.15, .55, "#202124", "#202124"]], { el: [] }), // le coin de Springland (6448)
    // côté est, du parc vers Springland (a : le bout nord, en regardant la façade)
    547330052: monkF({ mur: "#a5482f", n: 2, y0: .15, e: [[["p", .88, .97]], [["f", .1, .3], ["p", .42, .52], ["f", .66, .86]]], g: [[1, .32, .62, "n"]] },
      [["vit", .02, .25, .6, 2.6, "dedans:#e9ecd9", "#e9e7e1"], ["porte", .3, .4, 2.2, "verre"], ["vit", .45, .78, .6, 2.6, "noir", "#e9e7e1"], ["ens", .02, .8, 2.7, 3.15, "WULI", "#c9c3e6", "#c8323a", { boite: true }], ["auvent", .38, .58, 5.4, 5.8, .6, "#2f8f4a", "#f4f3ef"]]),
    547330053: monkF({ mur: "#eeede8", n: 3, y0: .15, e: [[], [["f", .2, .45], ["f", .6, .85]], [["f", .2, .45], ["f", .6, .85]]] },
      [["bande", 0, 1, 0, 3.0, "#8d8a83", .04, "pierre", { troue: true }], ["vit", .08, .7, .4, 2.6, "noir", "#2a2b2f"], ["porte", .76, .9, 2.2, "pleine", { couleur: "#2a2b2f" }], ["dents", 9.0, 9.4, "#c8323a"]]), // le blanc aux demi-ronds rouges, le rez de pierre
    547330056: monkF({ mur: "#c9a57a", n: 2, y0: .15, e: [[], [["f", .2, .42], ["f", .6, .82]]] }, [["vit", .05, .7, .4, 2.55, "noir", "#2a2b2f"], ["porte", .75, .88, 2.2, "verre"], ["ens", .05, .7, 2.65, 3.1, "SHOOTERS CAFÉ", "#2a1d1d", "#d8323a", { boite: true }]]),
    547330055: monkF({ mur: "#e8e7e2", n: 3, y0: .15, e: [[], [["f", .1, .45], ["f", .55, .9]], [["f", .1, .45], ["f", .55, .9]]] }, [["vit", .05, .75, .4, 2.55, "dedans:#e8eef4", "#d9d6cf"], ["porte", .8, .92, 2.2, "verre"], ["auvent", .02, .75, 2.65, 3.05, .6, "#b8bcc2", "#9da2a8"]]),
    547330054: monkF({ mur: "#ecebe6", n: 2, y0: .15, e: [[], [["f", .1, .4], ["f", .55, .82]]] },
      [["vit", .04, .6, .4, 2.6, "noir", "#2a2b2f"], ["porte", .64, .74, 2.3, "verre", { cadre: "#1f2124" }], ["porte", .8, .9, 2.3, "verre", { cadre: "#1f2124" }], ["ens", .04, .62, 2.75, 3.25, "BOUTIQUE TACTIQUE", "#f4f3ef", "#1f2124", { boite: true, bord: "#1f2124" }]]),
    547330058: monkF({ mur: "#a5482f", n: 2, y0: .15, toit: "#55575e", e: [[], [["f", .2, .45], ["f", .6, .85]]] },
      [["bande", 0, 1, 0, .7, "#8d8a83", .04, "pierre"], ["vit", .05, .6, .7, 2.6, "dedans:#efe7d6", "#e9e7e1"], ["porte", .66, .76, 2.2, "vitree", { couleur: "#f4f3ef" }], ["ens", .05, .6, 2.7, 3.05, "ÉCOLE DE DANSE", "#1f2124", "#ffffff", { boite: true }]]),
    547330059: monkF({ mur: "#b5553a", n: 2, y0: .15, e: [[], [["f", .15, .35], ["f", .6, .8]]] },
      [["bande", .02, .5, .1, 2.7, "#e07a2e", .04, undefined, { troue: true }], ["vit", .08, .45, .5, 2.4, "dedans:#f0e6cf", "#e07a2e"], ["porte", .55, .65, 2.2, "vitree", { couleur: "#f4f3ef" }], ["vit", .7, .97, .5, 2.4, "noir", "#e9e7e1"], ["auvent", .7, .97, 2.5, 2.9, .6, "#e05a8a", "#f4f3ef"]]),
    547330057: monkF({ mur: "#8f4a36", n: 2, y0: .15, e: [[], [["f", .2, .4], ["f", .6, .8]]] },
      [["vit", .05, .55, .4, 2.6, "dedans:#f2efe6", "#e9e7e1"], ["porte", .6, .72, 2.2, "vitree", { couleur: "#f4f3ef" }], ["vit", .76, .96, .4, 2.6, "dedans:#f2efe6", "#e9e7e1"], ["ens", .1, .9, 2.75, 3.2, "BOUCHERIE MONK", "#f4f3ef", "#c8323a", { boite: true }]],
      { el: [["porte", .7, .8, 2.1, "pleine", { couleur: "#f4f3ef" }], ["boite", .45, .6, 1.0, 2.4, .04, "#8e2d2a"]] }), // le côté de Springland (SIRR mai 2024)
  });
}
// ------------------------------------------------------------------ Denonville pis Cardinal refaits d'en face (déc. 2026)
// Règles « Les maisons : les standards » : chaque façade d'après son image d'en face (Denonville : Street View oct. 2020, la plus
// récente; 1332108229 : juin 2019, floutée en 2020; Cardinal : sept. 2023), mesurée en proportion sur l'image (une porte ≈ 2,1 m, une
// marche ≈ 18 cm, un étage de plex ≈ 3 m), les vraies couleurs au soleil (brique, balcons, escaliers, portes, cadres).
// Images pis notes : releve/sv/den, releve/den2026.md. a, z : de gauche à droite en regardant la façade de la rue.
// maisonFace(o) : o.mur couleur du mur, o.mat ("brique" | "pierre" | "uni"), o.n étages, o.hE hauteur d'étage (3), o.y0 plancher du rez (1),
// o.fc cadres des fenêtres, o.t appuis, o.lin linteaux; o.e[k] l'étage k : ["f" fenêtre | "fa" fenêtre en arc | "p" porte, a, z, o]
// (fenêtre : { c cadre, s sorte, h0, h1 hauteurs dans l'étage, clim }; porte : { c couleur, s sorte, hublot, double, cadre });
// o.ss soupiraux [[a, z]]; o.g balcons pis galeries [[k, a, z, fer, o]] (o : { dalle, prof, toit, pot (poteaux), plein (panneau) });
// o.s escaliers : ["droit", haut, bas, k, couleur, z, w] | ["tour", a, sens, k, couleur] | ["coli", a, k, couleur, z, r, sens];
// o.aw auvents de tôle [[k, a, z, couleur]]; o.pe perrons [[a, z, fer, prof]]; o.pierre [y0, y1, couleur]; o.clin [y0, y1, couleur,
// pas, vert]; o.ch chaînes d'angle; o.cor corniche; o.dents corbeaux; o.m fausse mansarde; o.toit toit en pente; o.plus : d'autres
// morceaux tels quels.
// Les cotes de Denonville et de Briand sont en mètres avant mise à l’échelle.
// Cardinal conserve son ancien calcul jusqu’à la révision de ses propres relevés.
// Cotes locales en mètres. Estimations de la maquette à vérifier par adresse.
// Aucune dimension d’accès sur Denonville ne dépend de la position du trottoir.
const denonville = o => {
  const f = maisonFace(o, true);
  for (const e of f.R.el) {
    if (e[0] === "escalier") e[8] = o.volee;
    if (e[0] === "droit") e[8] = o.avance ?? 0;
    if (e[0] === "perron") {
      e[7] = o.giron ?? .28;
      if (o.sortie) e[8] = o.sortie;
    }
  }
  return f;
};
function maisonFace(o, metres = false) {
  const el = [], n = o.n ?? 2, fc = o.fc ?? "#f4f3ef", t = o.t ?? "#e2ddd4"; let y0 = o.y0 ?? 1, hE = o.hE ?? 3, par = o.par ?? .5, k = 1;
  // Hr : la hauteur du haut du mur (avec le parapet) mesurée sur l'image (déc. 2026, règle « rien par défaut ») : plus bas, le parapet
  // devient mince (15 cm) pis les étages rapetissent; plus haut, tout grandit pareil
  if (o.Hr) { const base = y0 + n * hE; if (o.m || o.toit) k = o.Hr / base; else if (o.Hr < base + par) { par = Math.min(par, .15); k = (o.Hr - par) / base; } else { k = o.Hr / (base + par); par *= k; } y0 *= k; hE *= k; }
  const H = y0 + n * hE, kp = Math.max(.92, Math.min(1.05, k)); // (les portes rapetissent moins)
  const FER = { n: "#1e2023", b: "#f2f1ee", v: "#2d5a36", br: "#6e4a2e", r: "#c0462c", g: "#8b8d90" }, fer = (f) => FER[f] || f || FER.n;
  if (o.pierre) el.push(["bande", 0, 1, o.pierre[0], o.pierre[1], o.pierre[2] || "#9a9690", .02, "pierre"]);
  if (o.clin) el.push(["clin", 0, 1, o.clin[0], o.clin[1], o.clin[2] || o.mur, o.clin[3], o.clin[4]]);
  for (const v of o.v || []) el.push(["bande", v[0], v[1], v[2] ?? 0, v[3] ?? H, v[4], .03]);
  (o.e || []).forEach((r, etage) => { const b = y0 + etage * hE, echelle = metres ? k : etage; for (const [s, a, z, q = {}] of r) {
    if (s === "p") el.push(["porte", a, z, (q.h || 2.05) * kp, q.s || "vitree", { couleur: q.c || "#f4f3ef", y: b, hublot: q.hublot, double: q.double, cadre: q.cadre, chambranle: q.cadre, recul: q.recul, numero: q.numero }]);
    else { el.push(["fen", a, z, b + (q.h0 ?? .85) * echelle, b + (q.h1 ?? 2.25) * echelle, q.s || "guil", q.c || fc, etage ? "noir+voile" : "noir", { linteau: s === "fa" ? undefined : q.lin ?? o.lin, clim: q.clim, appui: q.appui }]);
      if (s === "fa") el.push(["arc", a, z, b + (q.h1 ?? 2.25) * echelle + .04, -.5, q.dedans || "#3a4048", q.arc || o.mur, .16]); } } }); // la fenêtre en arc : le demi-cercle vitré pis l'anneau de brique
  for (const [a, z] of o.ss || []) el.push(["fen", a, z, .12, Math.max(.3, y0 - .25), "fixe", fc, "noir", { appui: false }]);
  for (const [etage, a, z, f, q = {}] of o.g || []) { const y = y0 + etage * hE, facteur = metres ? k : etage, pr = q.prof ?? 1.3;
    el.push(["balcon", a, z, y, pr, q.dalle || (etage ? "#c9c6bf" : "#b9b4ab"), fer(f)]);
    if (q.plein) el.push(["boiteZ", a, z, y, y + .95, pr - .05, pr, q.plein]);
    if (q.pot) for (const x of [a + .012, z - .012]) el.push(["colonne", x, y, y + (metres ? (q.toit ? 2.72 * k : hE - .2) : 2.7 * facteur), pr - .08, .1, q.pot]);
    if (q.toit) el.push(["boite", a - .01, z + .01, y + 2.72 * facteur, y + 2.84 * facteur, pr + .15, q.toit === true ? "#eceae4" : q.toit]); }
  for (const s of o.s || []) {
    if (s[0] === "droit") el.push(["droit", s[1], s[2], y0 + s[3] * hE, s[5] ?? 1.4, s[6] ?? .95, fer(s[4])]);
    else if (s[0] === "tour") el.push(["escalier", s[1], s[2], y0 + s[3] * hE, fer(s[4]), 0, s[5], s[6]]);
    else if (s[0] === "coli") el.push(["colimacon", s[1], s[4] ?? 1.05, s[5] ?? .8, y0 + s[2] * hE, fer(s[3]), s[6] ?? 1]); }
  for (const [etage, a, z, c] of o.aw || []) { const b = y0 + etage * hE, facteur = metres ? k : etage; el.push(["auvent", a, z, b + 2.35 * facteur, b + 2.7 * facteur, .55, c || "#eceae4", c || "#eceae4"]); }
  for (const [a, z, f, pr] of o.pe || []) el.push(["perron", a, z, y0, pr ?? .25, "#b7b2aa", f ? fer(f) : undefined]);
  if (o.ch) { el.push(["chaine", 0, .1, H, o.ch]); el.push(["chaine", 1, .1, H, o.ch]); }
  if (o.cor) el.push(["corniche", H + .1, H + .45, o.cor, .14]);
  if (o.dents) el.push(["dents", H - .05, H + .35, o.dents]);
  if (o.m) el.push(["pente", H - .1, H + .9, .55, o.m]);
  if (o.toit) el.push(["pente", H - .05, H + (o.toitH || 1.6), o.toitR || 2.6, o.toit]); // le toit en pente part du haut du mur (la boîte s'arrête là)
  const IY = { dents: [1, 2], boite: [3, 4], bande: [3, 4], arc: [3], boiteZ: [3, 4] }; // les hauteurs dans les « plus », à grandir avec k
  for (const p of o.plus || []) { const q = p.slice(); if (k !== 1) for (const i of IY[q[0]] || []) q[i] *= k; el.push(q); }
  return { n, H: H + (o.m ? 1 : o.toit ? 0 : par), mur: o.mur, mat: o.mat || "brique", t, p: o.m || o.toit ? "aucune" : "plat", R: { el } };
}
{
  // les briques pis les couleurs, prises au soleil sur les images
  const RO = "#b0583c", RR = "#a5482f", RF = "#8b3a2c", RB = "#8a4b38", BF = "#6b372c", TAN = "#b89a74", BEI = "#c4ad88", ROSE = "#c79a86",
    JB = "#9a7a4c", BORD = "#6b2c2d", BLA = "#f2f1ee", NOIRP = "#2b2c2f", ALU = { pot: "#f2f1ee" }, TOIT = { toit: "#eceae4" }, ALUT = { pot: "#f2f1ee", toit: "#eceae4" };
  const deux = (a) => [["f", .1, .24], ["p", .42, .54], ["f", .68, .82]].map((x) => x.slice()), duplex = (o) => maisonFace(Object.assign({ e: [deux(), deux()] }, o));
  // Repères verticaux communs, sans copier les accès ou le nombre de baies.
  const rangee2255 = o => denonville({...o, Hr:8.5, y0:1.18, hE:3.25, par:.82,
    e:o.e.map((rang,i)=>rang.map(([type,a,b,q])=>type==="f"
      ? [type,a,b,{...q,...(i?{h0:.4,h1:2.26}:{h0:.61,h1:2.45})}] : [type,a,b,q]))});
  Object.assign(FACADES, {
    // ================= Denonville, côté nord (de l'ouest, au coin de Briand, vers l'est)
    // 2309 en bas, 2307 en haut. Portillon à l’ouest. Cotes du palier estimées derrière la haie.
    1332108217: denonville({ volee: { debut: .74, fin: 1.74 }, Hr: 6.5, y0: .68, mur: RO, sortie: -1, giron: .26,
      e: [[["f", .08, .26, {s:"croisee"}], ["p", .37, .49, {numero:"2309",s:"pleine",hublot:"rect"}], ["f", .62, .81, {s:"croisee"}]],
          [["f", .22, .34], ["p", .46, .58, {numero:"2307",s:"pleine",hublot:"rect"}], ["f", .70, .82]]],
      g: [[0, .27, .70, "n", {prof:1.14,dalle:"#c2b9ab"}], [1, .32, .75, "n", {dalle:"#e8e6e1",toit:"#eceae4",pot:"#292932"}]],
      s: [["tour", .75, 1, 1, "n"]], pe: [[.17,.27,"n",1.14]] }),
    1332108218: denonville({ volee: { debut: .18, fin: 1.74 }, avance: 1.854, Hr: 6.5, mur: RF, e: [[["f", .24, .36], ["p", .47, .58, { numero: "2303" }], ["f", .66, .8]], [["f", .2, .34], ["p", .46, .58, { numero: "2305" }], ["f", .68, .81]]], g: [[1, .19, .68, "n", { dalle: "#e8e6e1", toit: "#d9d7d0" }]], s: [["tour", .19, -1, 1, "n"]], pe: [[.44, .61, "n"]] }), // « 2303/2305 », k00N
    1332108219: denonville({ avance: 1.932, Hr: 6.5, mur: RO, e: [[["f", .19, .3], ["p", .4, .5], ["f", .57, .67]], [["f", .19, .3], ["p", .41, .52], ["f", .57, .67]]], g: [[0, .29, .7, "b", ALU], [1, .29, .7, "b", ALUT]], s: [["droit", .7, 1, 1, "b"]] }), // k00N, k01N
    1332108220: denonville({ avance: 0.941, Hr: 6.5, mur: "#a44a33", e: [[["p", .43, .55], ["f", .68, .8]], [["f", .04, .16], ["p", .43, .55], ["f", .7, .82]]], g: [[1, .14, .71, "b", TOIT]], s: [["droit", .28, 0, 1, "b"]], pe: [[.41, .57, "b"]] }), // k01N
    1332108221: denonville({ Hr: 6.5, mur: "#b24f38", e: [[["f", .12, .26], ["p", .48, .6, { c: NOIRP }], ["f", .74, .88]], [["f", .21, .33], ["p", .48, .6, { c: NOIRP }], ["f", .74, .88]]], g: [[1, .36, .71, "n", TOIT], [0, .4, .7, "n", { prof: .9 }]] }), // k01N, k02N
    1332108222: denonville({ Hr: 6.3, mur: RR, fc: "#2a2b2e", e: [[["f", .15, .27], ["p", .4, .52, { c: NOIRP }], ["f", .66, .79]], [["f", .15, .28], ["p", .4, .52, { c: NOIRP }], ["f", .66, .8]]], g: [[1, .3, .65, "n", { toit: "#dcdad4" }]], s: [["droit", .62, .96, 1, "n"]], pe: [[.38, .54, "n"]] }), // k02N, cadres noirs
    1332108223: denonville({ Hr: 6.4, mur: "#7e4636", e: [[["f", .2, .35], ["p", .52, .64]], [["f", .2, .35], ["p", .52, .64], ["f", .74, .88]]], g: [[1, .45, .95, "n"]], pe: [[.5, .66, "n"]] }), // k02N (le haut caché par l'arbre)
    // la rangée au parapet décoré (corbeaux de brique pis losanges de pierre), k03N
    // 2261–2265, vu depuis 4GTFi35GD1Rsq_qRUcinzQ. Escalier à gauche en regardant la façade.
    1332108224: rangee2255({ volee: { debut: 1.16, fin: 1.81 }, Hr: 8.5, mur: RB, lin: "#dedbd4",
      e: [[["f", .135, .27], ["p", .47, .59, { numero: "2261" }], ["f", .76, .9]],
          [["f", .135, .27], ["p", .37, .49], ["p", .54, .66], ["f", .76, .9]]],
      g: [[0, .3, .79, "b", ALU], [1, .3, .79, "b", ALUT]], pe: [[.5, .67, "b", 1.3]],
      s: [["tour", .3, -1, 1, "b"]], plus: [["bande", 0, 1, 0, .85, "#b7b4ae", .02], ["losange", .2, 7.91, .21, "#dedbd4"], ["losange", .83, 7.91, .21, "#dedbd4"], ["boite", .29, .71, 8.5, 8.76, .14, "#82503b"], ["boite",.28,.72,8.76,8.84,.16,"#bab5ac"]] }),
    // Street View, oct. 2020, Z6CFlXACTmZt0BJWcVWFdw. Proportions estimées sur la vue frontale.
    1332108225: rangee2255({ volee: { debut: 0.81, fin: 1.89 },
      Hr: 8.5, mur: "#794734", lin: "#d9d3c6", y0: 1.18, hE: 3.25, par: .82,
      e: [
        [["f", .105, .245, { h0: .61, h1: 2.45 }], ["p", .435, .565, { numero: "2259" }], ["f", .75, .89, { h0: .61, h1: 2.45 }]],
        [["f", .105, .245, { h0: .4, h1: 2.26 }], ["p", .35, .475, { s: "pleine", hublot: "arc", numero: "2257" }],
         ["p", .53, .655, { s: "pleine", hublot: "arc", numero: "2255" }], ["f", .75, .89, { h0: .4, h1: 2.26 }]]
      ],
      g: [[0, .255, .755, "b", ALU], [1, .255, .755, "b", ALUT]],
      pe: [[.43, .59, "b", 1.3]], s: [["tour", .755, 1, 1, "b"]],
      plus: [["bande", 0, 1, 0, .95, "#aca59a", .02], ["colonne", .503, 4.43, 7.17, 1.22, .075, BLA],
             ["losange", .175, 7.91, .21, "#d9d3c6"], ["losange", .82, 7.91, .21, "#d9d3c6"],
             ["boite", .28, .7, 8.5, 8.76, .14, "#82503b"], ["boite", .27, .71, 8.76, 8.84, .16, "#bab5ac"]]
    }),
    // Correction de terrain, décembre 2026. Côté parc, la volée du 2255 ne se répète pas sur la façade voisine.
    1332108226: rangee2255({ pe: [[.435,.62,"b",1.3]], Hr: 8.5, mur: RB, lin: "#d9d3c6", e: [[["f", .1, .24], ["p", .46, .58]], [["f", .1, .24], ["p", .46, .58], ["f", .72, .86]]], g: [[0, .4, .98, "b", ALU], [1, .4, .98, "b", ALUT]], plus: [["dents", 7.0, 7.45, "#7c4232"], ["losange", .17, 6.9, .185, "#d9d3c6"], ["losange", .79, 6.9, .185, "#d9d3c6"]] }),
    1332108227: denonville({ mur: RR, y0: 1.18, lin: "#d9d3c6", e: [[["p", .55, .67], ["f", .74, .9]], [["f", .1, .26], ["p", .55, .67], ["f", .74, .9]]], g: [[0,.4,.71,"b"],[1,.38,.71,"b",ALUT]], pe: [[.53,.7,"b",1.3]] }),
    // les deux jumelles de brique rouge des années 60 (bandeaux de brique en soldat), k04N pis juin 2019
    1332108228: denonville({ y0: 1.25, hE: 3.1, mur: "#a24a33", fc: BLA,
      e: [[["f",.13,.24],["p",.355,.445,{s:"pleine",hublot:"arc"}],["f",.73,.84]],
          [["f",.13,.24],["p",.355,.445],["f",.73,.84]]],
      g: [[0,.25,.535,"b",ALU],[1,.25,.535,"b",ALU]], pe: [[.32,.43,"b",1.3]],
      plus: [["bande",0,1,0,1.1,"#e3dfd7",.02],["bande",0,1,3.55,3.68,"#8e3f2c",.02],["bande",0,1,6.65,6.78,"#8e3f2c",.02],["auvent",.24,.545,6.95,7.25,1.45,"#eceae4","#c84a3a"]] }),
    // HeW-QZSFjKUzgYjmAe5Tig, oct. 2020, cap 22°. Marches au rez seulement.
    1332108229: denonville({ y0: 1.25, hE: 3.1, mur: "#a24a33", fc: BLA,
      e: [0,1].map(()=>[["f",.16,.26,{s:"coul"}],["p",.515,.605],["f",.79,.89,{s:"coul"}]]),
      g: [[1,.45,.755,"b",{plein:"#cec8b6",pot:BLA,toit:"#eceae4"}],[0,.45,.755,"b",ALU]], pe: [[.59,.71,"b",1.3]],
      plus: [["bande",0,1,0,1.1,"#e3dfd7",.02],["bande",0,1,3.55,3.68,"#8e3f2c",.02],["bande",0,1,6.65,6.78,"#8e3f2c",.02]] }),
    1332108230: denonville({ mur: RB, pierre: [0, 3.9, "#c3b69c"], e: [[["f", .1, .4, { s: "coul" }], ["p", .62, .72, { c: "#d8c8a8" }]], [["f", .1, .4, { s: "coul" }], ["f", .62, .9, { s: "coul" }]]], plus: [["bande", 0, 1, 3.9, 4.05, "#ddd6c8", .03]] }), // pierre beige au rez
    1332108231: denonville({ Hr: 5.1, mur: "#eeede8", mat: "uni", n: 1, y0: .7, clin: [1.5, 3.4, "#eeede8"], pierre: [0, 1.5, "#bcb4a4"], e: [[["f", .14, .3, { s: "coul" }], ["p", .43, .55, { numero: "2217" }], ["f", .62, .78, { s: "coul" }]]], pe: [[.4, .58, "n", .3]], plus: [["boite", .38, .6, 2.9, 3.0, .7, "#f2f1ee"]] }), // la maison d'un étage « 2217 »
    1332108232: denonville({ Hr: 6.8, mur: RR, e: [[["p", .1, .22], ["f", .55, .7, { s: "coul" }], ["f", .78, .93, { s: "coul" }]], [["f", .1, .24, { s: "coul" }], ["p", .55, .66], ["f", .78, .93, { s: "coul" }]]], g: [[0, .46, .98, "b", ALU], [1, .46, .98, "b", ALUT]], plus: [["bande", 0, 1, 0, .6, "#ecebe6", .02]] }),
    1332108233: Object.assign(denonville({ Hr: 7.25, mur: JB, e: [[["p", .12, .24], ["f", .5, .68]], [["f", .4, .56], ["p", .14, .26]]], g: [[1, .1, .3, "n"]], aw: [[0, .08, .3]], cor: "#8a6a40", dents: "#8a6a40" }), { seg: { 3: { el: [["bande", 0, 1, 0, 7.25, "#a3462f", .012, "brique"], ["fen", .08, .15, 4.3, 5.2, "guil", "#f4f3ef", "noir+voile"], ["fen", .08, .15, 1.6, 2.5, "guil", "#f4f3ef", "noir"]] } } }), // brique jaune-brun; son mur de côté est (brique rouge, 2 petites fenêtres) se voit par l'entrée de gravier
    1248459748: Object.assign(denonville({ volee: { debut: 1.60, fin: 1.24 }, Hr: 6.35, mur: "#bdbdb8", mat: "uni", e: [[["p", .62, .74], ["f", .2, .38]], [["f", .2, .38], ["p", .62, .74]]], g: [[1, .5, .95, "n"]], s: [["tour", .45, -1, 1, "n"]] }), { seg: { 1: { el: [["bande", 0, 1, 0, 6.3, "#eeede8", .012], ["clin", 0, 1, .2, 6.25, "#eeede8"]] } } }), // crépi gris pâle; son côté ouest en clin blanc se voit par l'entrée
    1248459717: denonville({ avance: 1.302, Hr: 7.1, mur: ROSE, e: [[["p", .3, .48, { double: true }], ["f", .7, .84]], [["f", .06, .2], ["p", .43, .55], ["f", .7, .84]]], g: [[0, .28, .65, "b", ALU], [1, .28, .65, "b", ALUT]], s: [["droit", .28, .04, 1, "n"]], plus: [["losange", .45, 6.69, .23, "#a66f5c"]] }),
    1248459718: denonville({ volee: { debut: 0.88, fin: 2.35 }, Hr: 6.95, mur: RB, e: [[["f", .1, .3], ["p", .45, .56], ["f", .68, .88]], [["f", .1, .3], ["p", .45, .56], ["f", .68, .88]]], g: [[1, .36, .66, "n"], [0, .3, .66, "n", { prof: .9 }]], s: [["tour", .36, -1, 1, "n"]], aw: [[1, .08, .32], [1, .32, .68], [0, .66, .9]] }),
    1248459723: denonville({ volee: { debut: 1.602, fin: 1.736 }, Hr: 6.9, mur: "#a8462f", e: [deux(), deux()], g: [[1, .6, .98, "b", ALUT]], s: [["tour", .6, -1, 1, "b"]] }), // k09N à g. (de côté)
    1248459726: denonville({ volee: { debut: 1.690, fin: 1.636 }, Hr: 7.1, mur: RB, e: [[["f", .08, .25], ["p", .5, .62]], [["f", .08, .25], ["p", .52, .64], ["f", .7, .88]]], g: [[1, .24, .62, "n"], [0, .26, .62, "n", { prof: .9 }]], s: [["tour", .62, 1, 1, "n"]], plus: [["boite", .05, .92, 6.7, 6.82, 1.45, "#eceae4"]] }),
    1248459727: denonville({ Hr: 6.5, mur: RR, pierre: [0, 3.9, "#b9b1a2"], e: [[["f", .18, .34, { s: "coul" }], ["p", .38, .48], ["f", .62, .9, { s: "coul" }]], [["f", .06, .27, { s: "coul" }], ["p", .38, .48], ["f", .62, .9, { s: "coul" }]]], g: [[1, .34, .62, "n"]], aw: [[1, .02, .3], [1, .3, .98]], pe: [[.36, .5, "b"]] }), // « 2163 »
    1248459730: denonville({ volee: { debut: 1.18, fin: 1.28 }, Hr: 8.15, mur: "#cdb88c", hE: 3.2, e: [[["f", .18, .3], ["p", .45, .56], ["f", .72, .84]], [["f", .18, .3], ["p", .45, .56], ["f", .72, .84]]], ss: [[.18, .3], [.72, .84]], g: [[0, .14, .78, "b", ALU], [1, .3, .75, "b", { pot: BLA, toit: "#e4e2dc" }]], pe: [[.6, .76, "b"]], s: [["tour", .3, -1, 1, "b"]] }), // brique jaune-beige
    1248459733: denonville({ volee: { debut: 1.59, fin: 1.31 }, Hr: 7.45, mur: "#8f998e", e: [[["f", .1, .24], ["p", .45, .56], ["f", .76, .88]], [["f", .1, .24], ["p", .37, .47], ["p", .52, .62], ["f", .76, .88]]], g: [[1, .36, .75, "v", { toit: "#d8ccb0" }], [0, .36, .72, "v", { prof: .9 }]], s: [["tour", .36, -1, 1, "v"]] }), // brique peinte gris-vert, fer vert
    1248459736: denonville({ volee: { debut: 0.23, fin: 2.49 }, Hr: 7.2, mur: RR, m: "#55575c", e: [[["p", .5, .62], ["f", .75, .9]], [["f", .06, .22], ["p", .5, .62], ["f", .75, .9]]], g: [[1, .18, .72, "n", TOIT], [0, .4, .7, "n", { prof: .9 }]], pe: [[.5, .66, "n"]], s: [["tour", .1, -1, 1, "n"]] }),
    1248459697: denonville({ volee: { debut: 1.10, fin: 2.50 }, Hr: 7.35, mur: RR, m: "#55575c", e: [[["f", .06, .26], ["p", .43, .55]], [["f", .06, .26], ["p", .43, .55], ["f", .7, .88]]], g: [[1, .26, .66, "n", TOIT], [0, .26, .66, "n", { prof: .9 }]], pe: [[.27, .43, "n"]], s: [["tour", .66, 1, 1, "n"]] }),
    1248459698: denonville({ volee: { debut: 1.70, fin: 1.24 }, Hr: 6.5, mur: "#d8cba2", e: [[["p", .45, .57], ["f", .65, .8]], [["f", .15, .3], ["p", .45, .57], ["f", .7, .85]]], g: [[1, .41, .98, "n", TOIT]], s: [["tour", .45, -1, 1, "n"]] }), // brique crème
    // le triplex de 3 étages (k12N)
    1248459701: denonville({ mur: RB, n: 3, lin: "#ddd6c8", e: [[["f", .25, .42], ["p", .6, .7], ["f", .78, .95]], [["f", .25, .42], ["p", .6, .7], ["f", .78, .95]], [["f", .25, .42], ["p", .6, .7], ["f", .78, .95]]], g: [[1, .02, .38, "n", TOIT], [2, .02, .38, "n", TOIT]], s: [["coli", .3, 2, "n", 1.1, .85]] }),
    1248459702: denonville({ mur: RB, n: 3, lin: "#ddd6c8", e: [[["f", .05, .2], ["f", .38, .55], ["p", .7, .8]], [["f", .05, .2], ["f", .38, .55], ["p", .74, .84]], [["f", .05, .2], ["f", .38, .55], ["p", .74, .84]]], g: [[1, .62, .98, "n", { dalle: "#e4e2dc" }], [2, .62, .98, "b", { dalle: "#e4e2dc", plein: "#f0efea" }]], pe: [[.68, .82, "n"]] }),
    1248473283: denonville({ mur: RB, e: [[["f", .3, .45], ["p", .7, .82]], [["f", .3, .45], ["f", .68, .82]]], g: [[1, .02, .2, "n"]], s: [["droit", .02, -.25, 1, "n"]], plus: [["bande", .0, .2, 3.9, 7.4, "#eeede8", .03]] }), // le bout est

    // ================= Denonville, côté sud (de l'est, au parc, vers l'ouest à Briand : a = est)
    1248459622: denonville({ giron: 0.272, volee: { debut: .32, fin: 1.12 }, Hr: 9.0, mur: BF, e: [[["f", .1, .22], ["p", .38, .55, { s: "pleine", hublot: "ovale", numero: "2184" }], ["f", .78, .9]], [["f", .06, .17], ["p", .27, .37, { s: "pleine", hublot: "ovale", numero: "2180" }], ["p", .44, .54, { s: "pleine", hublot: "ovale", numero: "2182" }], ["f", .65, .76]]], ss: [[.82, .9]], g: [[1, .2, .62, "n", { dalle: "#ecebe6" }], [0, .2, .62, "n", { dalle: "#ecebe6", prof: 1.0 }]], s: [["tour", .2, -1, 1, "n"]], pe: [[.4, .56, "n", 1.0]] }), // à côté du parc, k08S
    1248459859: denonville({ Hr: 8.8, mur: ROSE, ch: "#e6e1d8", e: [[["f", .1, .27], ["p", .48, .6], ["f", .75, .9]], [["f", .1, .27], ["p", .48, .6], ["f", .75, .9]]], g: [[0, .3, .9, "b", ALU], [1, .3, .9, "b", ALUT]], s: [["droit", .82, .1, 1, "b"]] }), // saumon-rose, chaînes d'angle
    1248459860: denonville({ volee: { debut: 2.93, fin: 1.11 }, Hr: 8.6, mur: "#8a3328", e: [[["p", .12, .24], ["f", .45, .62]], [["p", .1, .22], ["f", .45, .62], ["f", .75, .9]]], g: [[1, .02, .3, "n"], [0, .02, .5, "n", { prof: .9 }]], s: [["tour", .55, 1, 1, "n"]] }), // rouge foncé, escalier tournant
    1248459861: denonville({ volee: { debut: 1.65, fin: 1.09 }, Hr: 8.6, mur: "#b4a08a", e: [[["f", .12, .26], ["p", .46, .58], ["f", .72, .86]], [["f", .12, .26], ["p", .46, .58], ["f", .72, .86]]], g: [[1, .33, .64, "b", ALUT], [0, .3, .64, "b", ALU]], s: [["tour", .64, 1, 1, "b", null, "#815437"]] }), // beige-taupe
    1248459862: denonville({ avance: 0.7, mur: "#cdb1a0", e: [[["f", .14, .3], ["p", .45, .56], ["f", .7, .82]], [["f", .14, .3], ["p", .52, .64], ["f", .7, .82]]], g: [[1, .38, .7, "n", TOIT], [0, .38, .7, "n", { prof: .9 }]], s: [["droit", .7, .96, 1, "n"]] }), // beige-rose pâle
    1248459863: denonville({ volee: { debut: 1.12, fin: 1.46 }, mur: RB, e: [[["p", .5, .62], ["f", .2, .35]], [["f", .1, .26], ["p", .5, .62], ["f", .72, .88]]], g: [[1, .3, .7, "n"], [0, .4, .7, "n", { prof: .9 }]], s: [["tour", .88, 1, 1, "n"]] }),
    1248459866: denonville({ y0: .52, sortie: 1, mur: "#eeede8", mat: "uni", clin: [0, 7.4, "#eeede8"], v: [[.0, .04, 0, 7.4, "#7a5434"], [.27, .33, 0, 7.4, "#7a5434"], [.72, .77, 0, 7.4, "#7a5434"], [.96, 1, 0, 7.4, "#7a5434"]], e: [[["p", .06, .19, { numero: "2216", cadre: "#7a5434" }], ["f", .34, .44], ["p", .54, .67, { numero: "2218", cadre: "#7a5434" }], ["f", .79, .90]], [["f", .34, .44], ["f", .79, .90]]], g: [[0, .02, .90, "br", { dalle: "#7d5a3c", prof: .92 }]], pe: [[.90, .98, "br", .92]] }), // clin blanc pis planches brunes
    1248459867: denonville({ mur: "#9a3e2e", n: 3, pierre: [0, 6.9, "#9b9890"], e: [[["f", .1, .3], ["p", .55, .68], ["f", .8, .95]], [["f", .1, .3], ["p", .55, .68], ["f", .8, .95]], [["f", .1, .3], ["p", .55, .68], ["f", .8, .95]]], g: [[1, .45, .98, "n"], [2, .45, .98, "n"]] }), // la paire de 3 étages, moitié est (fer noir)
    1248459868: denonville({ mur: "#9a3e2e", n: 3, pierre: [0, 6.9, "#9b9890"], e: [[["f", .05, .2], ["p", .42, .55], ["f", .7, .85]], [["f", .05, .2], ["p", .32, .44], ["f", .7, .85]], [["f", .05, .2], ["p", .32, .44], ["f", .7, .85]]], g: [[1, .02, .5, "b", ALU], [2, .02, .5, "b", ALUT]], pe: [[.4, .57, "b"]], plus: [["pignon", .4, .57, 3.3, .5, .25, "#a7a49c"], ["boite", .0, .1, 9.4, 9.9, .05, "#c9c3b5"]] }), // moitié ouest (alu blanc), porte à fronton de pierre
    1248384007: denonville({ giron: 0.216, mur: "#a4432f", e: [[["p", .58, .66, { c: "#d8c8a8" }], ["p", .7, .78, { c: "#d8c8a8" }]], [["f", .55, .78]]], g: [[1, .52, .98, "n"], [0, .45, .98, "n", { prof: .8, dalle: "#a4432f" }]], plus: [["boiteZ", .06, .42, .3, 6.9, 0, .55, "#d6c6a4"], ["fen", .1, .38, 1.4, 2.8, "coul", BLA, "noir", { z: .56, appui: false }], ["fen", .1, .38, 4.3, 5.9, "coul", BLA, "noir+voile", { z: .56, appui: false }], ["pente", 6.9, 7.5, .5, "#8b8d90"], ["perron", .45, .55, 1.0, .1, "#a4432f", "#1e2023"]] }), // la paire moderne à baies, moitié est
    1248384006: denonville({ giron: 0.211, mur: "#a4432f", e: [[["p", .2, .3, { c: NOIRP }], ["p", .34, .44, { c: NOIRP }]], [["f", .2, .45]]], g: [[1, .02, .5, "n"], [0, .02, .58, "n", { prof: .8, dalle: "#a4432f" }]], plus: [["boiteZ", .58, .94, .3, 6.9, 0, .55, "#d6c6a4"], ["fen", .62, .9, 1.4, 2.8, "coul", BLA, "noir", { z: .56, appui: false }], ["fen", .62, .9, 4.3, 5.9, "coul", BLA, "noir+voile", { z: .56, appui: false }], ["pente", 6.9, 7.5, .5, "#8b8d90"], ["perron", .5, .58, 1.0, .1, "#a4432f", "#1e2023"]] }), // moitié ouest (le drapeau)
    1248459850: denonville({ mur: "#a3462f", e: [[["f", .1, .3], ["f", .4, .6], ["p", .72, .86]], [["f", .12, .3], ["f", .4, .58], ["f", .7, .88]]], pe: [[.68, .9, undefined, .1]] }), // la petite (6,3 m), k04SO
    1248459853: denonville({ mur: RB, e: [[["f", .1, .26], ["f", .36, .52], ["p", .7, .82]], [["f", .1, .26], ["f", .38, .54], ["f", .68, .84]]], plus: [["boiteZ", .05, .9, 0, 1, 0, .9, "#b7b2aa"]], pe: [[.69, .83, undefined, .9]], giron: .23 }), // k03SE, dalle large et accès distinct estimé devant la porte
    1248459854: denonville({ giron: 0.22, volee: { debut: 1.29, fin: 0.55 }, mur: RB, lin: "#a8a59e", e: [[["p", .42, .52], ["f", .74, .86]], [["p", .37, .45], ["p", .48, .56], ["f", .74, .86]]], g: [[1, .32, .72, "b", ALUT], [0, .34, .86, "b", { pot: BLA, prof: .94 }]], s: [["tour", .3, -1, 1, "b"]], pe: [[.73, .86, "b", .94]] }), // galeries blanches, k03S; l'escalier blanc en courbe descend vers l'est
    1248459855: denonville({ volee: { debut: 1.15, fin: 0.53 }, mur: "#b45a3a", m: "#4d4f54", e: [[["f", .14, .26], ["p", .45, .56], ["f", .72, .84]], [["f", .14, .26], ["p", .45, .56, { numero: "2263" }], ["f", .72, .84]]], g: [[1, .32, .7, "n", { dalle: "#d9d7d0" }], [0, .4, .7, "n", { prof: 1.0 }]], s: [["tour", .7, 1, 1, "n"]], plus: [["boite", .38, .88, .14, .95, .95, "#f2f1ee"]] }), // jupe en treillis blanc, « 2263 »; l'escalier monte vers l'ouest
    1248459856: denonville({ mur: TAN, m: "#4d4f54", e: [[["p", .45, .57], ["f", .65, .85]], [["f", .2, .36], ["p", .48, .6], ["f", .7, .86]]], g: [[1, .38, .98, "n", { toit: "#f2f1ee" }], [0, .4, .9, "n", { dalle: "#8a6440" }]], s: [["droit", .36, 0, 1, "n"]] }), // beige-tan, mansarde, galerie de bois; l'escalier part du bout est pis monte vers l'ouest
    1248459857: denonville({ avance: 1.159, mur: BORD, fc: "#2a2b2e", e: [[["f", .1, .22], ["p", .45, .56], ["f", .76, .88]], [["f", .08, .2, { h1: 2.4 }], ["p", .43, .58, { c: NOIRP }], ["f", .78, .9, { h1: 2.4 }]]], g: [[1, .3, .82, "n"]], s: [["droit", .28, .0, 1, "n"]], plus: [["arc", .38, .63, 6.3, .6, "#3e1a1b", BORD, .25]] }), // bordeaux, la loggia en arc
    1248459858: denonville({ Hr: 6.3, mur: ROSE, e: [[["p", .1, .22], ["f", .38, .56], ["f", .7, .86]], [["f", .1, .26]]], g: [[0, .02, .45, "b", ALU]], pe: [[.08, .26, "b", 1.3]], plus: [["boiteZ", .38, .9, 4.0, 6.6, 0, .55, "#f2f1ee"], ["fen", .42, .86, 4.4, 6.2, "fixe", BLA, "noir+voile", { z: .56, appui: false }]] }), // la baie blanche
    1248459841: denonville({ Hr: 8.4, mur: RR, ch: "#ddd6c8", e: [[["f", .12, .3], ["p", .44, .56], ["f", .7, .88]], [["f", .12, .3], ["f", .46, .54, { c: "#ddd6c8" }], ["f", .7, .88]]], ss: [[.12, .3], [.7, .88]], pe: [[.42, .58, "n"]], plus: [["boite", .42, .58, 3.15, 3.35, .3, "#d6cfc0"], ["boite", .3, .7, 7.2, 7.8, .04, RR], ["boite", .28, .72, 7.8, 7.95, .1, "#ddd6c8"]] }), // pierre pâle, parapet à gradins
    1248459840: denonville({ giron: 0.21, mur: RR, n: 1, hE: 4.6, y0: 1.0, e: [[["f", .1, .16, { h0: 2.25, h1: 3.6 }], ["fa", .25, .32, { h0: 1.8, h1: 3.0 }], ["fa", .4, .47, { h0: 1.8, h1: 3.0 }], ["fa", .62, .69, { h0: 1.8, h1: 3.0 }], ["p", .83, .9, { s: "pleine" }]]], pe: [[.81, .92, null, .12]], ss: [[.12, .18], [.4, .47], [.62, .68]], toit: "#4d4f55", toitH: 1.2, toitR: 3.2, plus: [["bande", 0, .8, 0, 1.3, "#2f6f73", .03], ["fronton", .8, 1, 3.4, 1.0, .7, "#4d4f55"], ["boiteZ", .58, .64, 6.9, 8.6, -4.4, -3.8, "#6e4a2e"]] }), // la chapelle au coin de Briand (toit en croupe gris foncé, clocheton de bois)

    1248600602: denonville({ mur: "#5e2f28", n: 3, lin: "#ddd6c8", e: [[["f", .11, .2], ["p", .3, .37], ["f", .84, .9]], [["f", .11, .2], ["p", .3, .37], ["p", .4, .47], ["p", .53, .6], ["p", .67, .74], ["f", .84, .9]], [["f", .11, .2], ["p", .3, .37], ["p", .4, .47], ["p", .53, .6], ["p", .67, .74], ["f", .84, .9]]], g: [[1, .19, .44, "n", { dalle: "#e8e6e1" }], [1, .53, .79, "n", { dalle: "#e8e6e1" }], [2, .19, .44, "n", { dalle: "#e8e6e1" }], [2, .53, .79, "n", { dalle: "#e8e6e1" }]], s: [["coli", .49, 1, "r", 1.15, .85]] }), // juste à l'est du parc : le colimaçon peint rouge-orange, k12S
    1248351239: denonville({ mur: "#9c3f2e", n: 3, y0: .9, pierre: [0, 2.45, "#aaa59c"], fc: "#2a2b2e", e: [[["f", .3, .4, { s: "fixe" }], ["p", .51, .59, { c: "#2a2b2e", s: "verre", recul: .8, numero: "2110" }], ["f", .78, .88, { s: "fixe" }]], [["f", .3, .4, { s: "fixe" }], ["p", .46, .56, { c: "#2a2b2e", s: "verre" }], ["f", .78, .88, { s: "fixe" }]], [["f", .3, .4, { s: "fixe" }], ["f", .5, .6, { s: "fixe" }], ["f", .78, .88, { s: "fixe" }]]], ss: [[.3, .4], [.78, .88]], g: [[1, .41, .62, "n", { dalle: "#3a3b3e", prof: .9 }]] }), // le condo du coin est « 2110 » (le bout est pas vu en face), k13S
    // ================= Cardinal, côté sud, face au parc (sept. 2023; a = est)
    1248459902: maisonFace({ mur: RB, lin: "#9a9690", e: [[["f", .12, .3], ["p", .4, .52, { c: NOIRP }]], [["f", .12, .3], ["p", .4, .52, { c: NOIRP }], ["f", .62, .78]]], g: [[1, .38, .62, "b"], [0, .35, .62, "b", ALU]], s: [["droit", .62, .9, 1, "b"]], plus: [["boite", .36, .64, 6.75, 6.9, 1.6, "#7a5a3e"]] }), // à côté de la ruelle, auvent de bois
    1248459907: maisonFace({ mur: RB, lin: "#8c8a86", e: [[["f", .64, .8], ["p", .45, .56]], [["f", .08, .26], ["p", .48, .58], ["p", .62, .72], ["f", .76, .92]]], g: [[1, .45, .82, "n", { toit: "#3a3b3e" }], [0, .6, .82, "n", { prof: .9 }]], s: [["droit", .45, .05, 1, "n"]], pe: [[.42, .6, "n", .9]] }), // « 2130 »
    1248459908: maisonFace({ mur: "#cbb994", e: [deux(), deux()], g: [[1, .05, .6, "n"], [0, .05, .6, "n"]] }), // brique beige-jaune, balcons noirs
    1248459910: maisonFace({ mur: "#b7895a", mat: "uni", clin: [1.0, 7.0, "#b7895a", .15, true], v: [[0, .14, 0, 7, "#a8623e"], [.86, 1, 0, 7, "#a8623e"]], fc: "#3a3330", e: [[["f", .3, .42, { s: "fixe" }], ["f", .45, .57, { s: "fixe" }], ["f", .6, .72, { s: "fixe" }], ["p", .04, .12, { c: "#3a3330", s: "pleine" }]], [["f", .3, .42, { s: "fixe" }], ["f", .45, .57, { s: "fixe" }], ["f", .6, .72, { s: "fixe" }]]], g: [[1, .02, .14, "n"]], s: [["droit", .14, .02, 1, "n", .3]], pierre: [0, 1.0, "#9e9a92"] }), // clin de bois vertical
    1248459909: maisonFace({ mur: "#6e3a36", e: [[["f", .15, .28], ["p", .45, .56, { c: "#e8dcb4" }], ["f", .7, .82]], [["f", .15, .28], ["p", .45, .56, { c: "#e8dcb4" }], ["f", .7, .82]]], g: [[1, .38, .78, "n", { toit: "#e4e2dc" }]], s: [["coli", .22, 1, "b", 1.1, .8]], pe: [[.43, .58, "b", .2]] }), // « 2146/2148 », colimaçon d'alu blanc
    1331764307: maisonFace({ mur: "#6a4a3a", fc: "#2a2b2e", e: [[["f", .1, .45, { s: "fixe" }], ["p", .6, .7, { c: "#2a2b2e" }]], [["f", .1, .45, { s: "fixe" }], ["f", .6, .9, { s: "fixe" }]]], plus: [["bande", 0, 1, 3.85, 4.0, "#2b2c2f", .02]] }), // moderne, brique à damier brun pis noir
    // Cardinal, à l'ouest du 306 (Street View sept. 2023 : c0S pour 305, G4JbpBZ77MYwVOyWFrHC-A pour 304 à 302; positions en fractions de
    // l'est vers l'ouest). Ce que les images montrent pas (le 3e du 304, le bout ouest du 302) reste en brique unie.
    1331764305: maisonFace({ mur: RR, ch: "#b8b1a5", cor: "#b9b7b2", e: [[["f", .08, .34], ["p", .44, .58, { c: "#7d8a96" }], ["f", .7, .86]], [["f", .09, .34], ["p", .48, .6, { c: BLA }], ["f", .74, .97]]], g: [[0, .34, .88, "n", { prof: 1.2 }], [1, .35, .94, "n"]], s: [["droit", .39, .14, 1, "n"]] }), // brique rouge, l'escalier de fer noir droit jusqu'au balcon du 2e
    1331764304: maisonFace({ mur: "#cdb88f", n: 3, e: [[["f", .34, .7], ["p", .73, .93, { c: BLA }]], [["f", .8, .93, { s: "fixe", c: "#e8e6df" }]], []], g: [[0, .28, .71, "n", { plein: "#6b2c2d", prof: 1.3 }], [1, .28, .71, "#6d7b8a", { prof: 1.3 }]], aw: [[0, .72, .95, "#e8e8e6"]] }), // brique beige 3 étages, le balcon aux panneaux rouge vin, celui gris-bleu au 2e, la porte blanche sous l'auvent d'alu
    1331764303: maisonFace({ mur: RR, e: [[["p", .06, .16, { c: "#2f3033" }], ["f", .33, .51], ["f", .73, .9]], [["p", .06, .16, { c: "#2f3033", s: "verre" }], ["f", .33, .51], ["f", .73, .9]]], g: [[1, .03, .31, "n", { prof: .5 }]], pe: [[0, .3, "n", 1.4]] }), // brique rouge 2 étages, les marches de béton, le petit balcon de fer noir de la porte-fenêtre du 2e
    1331764302: maisonFace({ mur: RB, e: [[["f", .15, .3], ["p", .47, .57, { c: BLA }]], [["f", .15, .3], ["p", .52, .62, { c: BLA }]]], g: [[0, .43, 1, "b", ALU], [1, .34, 1, "b", ALUT]], s: [["droit", .47, .21, 0, "b"], ["droit", .85, .64, 1, "b"]] }), // brique brun-rouge, les galeries d'alu blanc avec le toit au 2e, les escaliers blancs
    1331764306: maisonFace({ mur: TAN, pierre: [0, 3.9, "#b3ab9b"], e: [[["p", .42, .54, { c: BLA }], ["f", .66, .9]], [["f", .4, .48, { h0: .5, h1: 2.4 }], ["f", .66, .9]]], g: [[1, .64, .92, "n", { prof: .3 }], [0, .64, .92, "n", { prof: .3 }]] }), // pierre au rez, balcons français
  });
}

// Caserne 33 pis la bibliothèque Marie-Uguay (Monk, s 218 à 257) : la brique rouge-brun pis le haut du couronnement (9,36 m), d'après
// Street View d'août 2024 (déc. 2026). La façade elle-même est dessinée par Speciaux.caserne (ville.js).
FACADES[367768966] = { mur: "#a46d58", H: 9.36 };
