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
  function dessine(g, w, h, contenu) {
    for (const c of contenu.split("+")) {
      if (c.startsWith("aff:")) { const f = perso[c.slice(4)]; if (f) { g.save(); f(g, w, h); g.restore(); } else console.warn("dessin inconnu", c); continue; }
      const m = /^([a-zA-Z]+)(\d+)?(?::(.+))?$/.exec(c); if (!m || !C[m[1]]) { console.warn("vitre inconnue", c); continue; }
      g.save(); C[m[1]](g, w, h, m[2] ? +m[2] : undefined, m[3]); g.restore();
    }
  }
  return { dessine, ajoute(nom, f) { perso[nom] = f; }, perso };
})();

// ---------------------------------------------------------------- petits outils pour écrire les relevés
// Fenêtres d'un étage : rangee(y0, y1, [[x0, x1, contenu], ...], sorte, cadre, o)
const rangee = (y0, y1, xs, sorte, cadre, o) => xs.map(([a, b, c, oo]) => ["fen", a, b, y0, y1, sorte, cadre, c, Object.assign({}, o, oo)]);
// Texte simple (lettres plates) dans une case, ajusté, pour les affiches
function ecrit(g, t, cx, cy, w, h, col, o = {}) { texteAjuste(g, t, cx, cy, w, h, Object.assign({ col, police: o.police || "Arial, Helvetica, sans-serif", gras: o.gras || "700" }, o)); }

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
Vitres.ajoute("galerie5975", (g, w, h) => { g.fillStyle = "rgba(255,255,255,.85)"; ecrit(g, "Galerie · Atelier", w * .5, h * .1, w * .8, h * .07, "#ffffff", { gras: "400", police: "Georgia, serif" }); for (let i = 0; i < 3; i++) g.fillRect(w * .3, h * (.2 + i * .05), w * .4, h * .015); });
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
Vitres.ajoute("courtier", (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.fillStyle = "#d8323a"; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * .62, 0); g.lineTo(w * .5, h * .7); g.lineTo(0, h * .7); g.fill(); g.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < 3; i++) g.fillRect(w * .05, h * (.15 + i * .15), w * .3, h * .06); g.fillStyle = "#555"; for (let i = 0; i < 2; i++) g.fillRect(w * .05, h * (.78 + i * .1), w * (.6 - i * .2), h * .05); });
// ---------------------------------------------------------------- les vraies photos (avec la permission des personnes)
// La vitre du milieu de l'AirMax : l'affiche avec la propriétaire de la compagnie (la sœur de Lasnier, qui a donné sa permission, déc. 2026),
// redressée à partir de la photo de Lasnier. Chaque photo a sa case de 256 x 512 dans une feuille à part.
const PHOTOS = {
  airmaxFille: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAIAAQADASIAAhEBAxEB/8QAHAAAAQUBAQEAAAAAAAAAAAAABQECAwQGBwAI/8QATxAAAgEDAwEGAgYHAwkGBQUBAQIDAAQRBRIhMQYTIkFRYXGBBxQykaGxFSNCUmLB0XKS8BYkJTNDU4Ky4Rdjc5Oi0jRUg4TxCDVEZMJ0/8QAGgEAAgMBAQAAAAAAAAAAAAAAAQIAAwQFBv/EACURAAICAgIBBQEBAQEAAAAAAAABAhEDIRIxBBMiMkFRFGFCcf/aAAwDAQACEQMRAD8Au/oGyklWaWIPIilQWxgA9etCdQ0ixv75tOgjRbaFVlv7nwhVU8rED5M3U+YX40Mu+1Is7QXM11a6s+3CDuSjKxGFJXO3GevU1kNV7RCC3FtD9WmbcZJBFnDyn7Tu37XsPIcV2JTj+HMSYQ7W/ouScJbRrDbDwLsiUFlzyxHXHp7VlbzTrFLUTi6ZgWx3YRQ3xxVOJrrU9SSBGElxO+ME45+PkKN6D2Wv7+WSSykt0vrWcxSW9wmdrDpx5g+/FU029FvSK2idkrnWWElurRWP/wAzcJgN/ZUct+Vbix7BaKkawm2mupz1kaQgsfgOAKI22n9s4kBvP0XMAOkY8ZH4AUTtNduLBnhu9Duo5AAT3ALE+5Jq+MEuyuUn9MBXf0facttI9sjwNHkuTM5GBzt4PnxVhPo8tu6XF1eRtgEhLtwAfPGaJX/aixkhljEVykkqd2I5U2eLOcn4Vq7eUTRLLDIssTDIdDuB+dWKEWxXKSRhk7CyRDEOr6tF/ZvTz99KvZDU42zD2i1lOcg/WQ2K3EsyQoHldVRmCgnzJ6CllG9AASpzkFeCCPOj6UQc5GJHZ7tFGf1XanVueu4oaX9Edr0A2dqb1v7duhrZb7lBzHby46kMUJpFuYt4WXEEp6JKdufgehoejH8J6jMebLtsgBXtAr4OfHYqaTb27Q5Gq2EhH79j0+6tm91axrmW4t1X13g0qXFu43LNAV9RIKDwxYfVZinve3KFd82iN5eO2Zc0jar21BJNroMuOmNy1sjfWxISLdcP5JAO8/HoPvpdt1LyzJaL6R4kf7zwPuqPDAPqsxc3aHtbZ20k93pOimKNSzN3zDgdcDz+VVrTt1r9yUEHZuzuSwDHuZ3woI8yRgffWzutPhkuFVYjcXBglw1w+88jAHPA554qTQ5Um0aywckQqChwSuOPzFI8CsPqmX/yq14EGTsipx5LeinjtnqUKs03ZG+woySlyjYFbMJGf2P/AE1FKLaE4YL3nkiICx+VH+dEWUyCduXeNHfspq+GGVZGRgR99OPby2Xb33ZvX42ToRErfGtCdPO8vZvHZBjl4hEHV/iOin3FTJZOPAZYAh84oSH+8nHzofzjeqZv/tB0gHEum67GwPiVrTOPup3/AGgdnzu7yLVU553WLVo47KyjXZDCqop6KSST65/nTmtIiSVhVfdmP5Uf5yeqZz/L/sruIa7u0B/es3FOHbvsizDOrAAjGGt3GPwo89hAELKocAeIE8t7ik/RdjLyIUZD645FD+f/AEnqgc9suyMgwuvWqEHjejD8xUkfarss7YGu6dn3YjNT2vZjTYYliS1RwM4aUBjyc46dBUcPZvSp4yJ9PtQ6cn9UuCP3ulL/ADv9D6pMdY7PSLhNZ0xlby74D86X9IaOzKqazpzMxwuZ1FUh2F7PCR5BpcG5sk5QEH+lMfsL2fPH6MtAP/CFL/OyeqguGsi4Md7ZtnkBZ0P86ZPZQ3JwJ7Zd3G8SrkD76Cv9H3Z4g7dNt/kpGfxrCdutA07TbO3fT7RLfLkSbSTuGRxyaSeFwVseM1J0YOWQAkkjA5JrUdnex95qWya9L2lq2Ci7cyyj+EeQ9z91absb2ISF0uNQjWa9xu2PzHb/AC/ab8B5V0i1tI7bJXLSHkyHlj/SrseK9sqlOujM2HZGyTSksn0+CS0BDGGX7bn1LfvH1oRoFnb6Dr1/Y6kZFhutptrvfyigkBXPqucZ+FdFAIwBy3WhmpW8Fy6mOGG7m+y8WAwdT1BbovTrV7gltFak/sUQXUUyxx3bbWHgLeJTU63N9GCslqZP4onxmgOkKYJrjSHd4DbyC4tCWPgyfs+654+FaS0u4roMFIS4XmWBhh4j7j09D0qKmKUbuazvWjivLbOG5Eyjw8eRqlJ2be0PfaFfT2bEZEZfcjf4960M0STLtlQOp/eqnLaXFvDI2mTMrhSRG3iGfLGaZwsiZkWu5k1uJu00kqdzINrpzGrLz0Xgk+Z8q3NtNFcxiW3mjnRv2kYEf9KGab3EbGK6ONykBZlyrZ6n0+dQXvZ3uJReaDILS5HPd9YpPb2pEnEjYd2nPwrzKCuxgGXOcMARQrRtWS+ma0nDWepx8PbtyD/Zz1+FFcv0Me4+qn+Rp00wUIsKIQyRxqfUIBSNbwyH9ZBC+eu5AadmT/dcf2hXt7f7mTn3GKJKFUBECKFVB0VBgfcKXhRk8D1PFN2St1cRj+Hk/fSrbxg7iu5v3n8RokIBKo1JWjDSZixhV9D60P0GJ4W1G3iSGHZeOWyNzMG5HHSid4m4wMpYFZQp2n9luDVWwlibXNYSKSNwO5Zthzg7SP5Uj7CWjAWP6yeZs/unaB91NiRbUYKKF/3irz/xVbxzSedMQaMEAq2QemDTSQcohy3mfJf+teMMR/2adfSpAMAAcAdBRIMCBVAXGAMZFKAAMU6vevrQIN25+dMMR7zeCFB+0B+1Uo5xmvHr0qEEA60x40ZgzqGIGBnyFS8E0hXmoQbg+9eI9adikPpQIKFzx7GuZfSOv+iozjpJ/wD6FdRXyrmv0krjR/8A6p/5lqnP8GW4/kjdafFF9WRbJ45oRzvjYPk+pIp1zNDbKGuZVjB6Bup+A6mqc+i6bc3CztZQpcMpBeLMZIPXO0gN7ZpLeOzsZHW2u4EmB8RCB2B9jyQfhVtlJPFm6iWSUgW8hzHFGcmT+0R/yjgedWgkndhFCRKOAoXkD4dKoONPR3lWRjKeXbu5CT7jaOD8KuQySvEvdW8m3HDzttBHz8VMiAnXdKSa6t7xJ7iCaMFO9j8WPPLL5j1qhp11qEHaa2t9XltZzPaMlrdQjCyhWyQ3o/x4rTEFuJJnf1SHwr+HJ+dCtc0e3uo7UdxIIlm3OIeGXg4I9OcfGklFraDFhnHsw+IrzIWjPlQXsted+b60uLiSe9tJjG8kuQWTA24Ht/Oj2BTp2hWqI5IkddjorIOApHFVPq8tod1nl4h9qFj+VX691PHlRICb3T7HXYCWDR3KfZlTwyRkevqKHrrN/pUyWOsQLcO/ht7oSBEk9NxPA96Pz2qTMHUmKZeVkT+dU79Pr0X6P1OCCQSdGY4Dn1B8mpHH7QyHLeaisRkudGdAoJcJcqzDHmB5jzA9KIRskiI8bB0cBlZeQQfOsrpuq3nZy/i0rXWjNpkLa36liEz9lZM+Xl7GjkEF5ppmRUS7tjIXVNwjljzyQB9kjPQCgpEYQA++qt9erZ93mKWZ3P8Aqol3OR6gf14poa9nlCtBJp8KruaZmSRnz+wPIY8/ur1qksTSmEu5lO4zztlvQAY8vQU92AhvEnurG4N3/mtuB4YVbEjAYPjcdPgvzqI29rpuq6d9VjitobiN4Nq8Anhl69TRPuI3Iaf9aw4Bby+A8qpSWVvqlibe6wTESgZeGibPDj36UGiJhHnp5jrXvjVPSriWe2ZbkD61buYJcHqV6N8xzV3n0oognFJS4HQUuKNkG0oNeIFKBxQCJXj1paQ8GoQ9ilHNeApRxmoQSmng0/Axmmt19qBCVRyBXN/pJH+hSev60/8AMtdKUeIfCucfSUv+g5vLEn81qrN8GWYvkjUW2L0DvZEkLKCLWGXwgY/2j/tH2HFEEh2IFzsUdEiHdqPu5qO2jSSzgCoPsA7iPs+496spGF4DEj3q1FTECD9+QfCRqasKAkkFz/ExNTY9K8KIomMDpxXiOBnyORinVVur+C3ZUcliW2sF/Z9zRJdAGSNbH6Q7aRQO71aydTjyljIOfmK0/GcjmstqV7A/a7TZmDOltBOqFepbIyR7YNaiKWN4RLuAQqGOeMZHnSpVYbTocRxSVFb3UNxJKkTEtEcHjg/Cp8UxBKjniS4iMUw3IfwPqKmA4r2KmiAm9t45rGSw1uMXeny+HefL0z6H3obA932WMVveXkl1opG23uXQSSQeisfMVqSAQQQGB4KnzoZe2KiB7MsV0+6zG4IBMTHoV9OaSUV2g2ecma1YLZzzyTKe7lfbGrD1Az4R5486IqpCqGO5gApPrihPZOSW60tIrppJLuydrZw2DyvAJ+VFkkjkLCOSNyvBCnOKMdojPY9KguUWFluEADJgSfxoTz91WwOlIyKysCAykbSOopgAucnT9XM0si/VL7ahYj/VyqML8Qw/KiXQ4IwfSql1bNPZ3VjuBZUEkDY54OV+4jFTafcC/sYbpMkSL4uPssPtA+nNLYUSgc17gYz5nA96coqte3CW8MTysETv1RmPCjryT5CiQnI4zjgUuBUFvcLdoZLVj3BJUTFT4sHqvqP4ulWFQj7Ts3oW/rU/0gmKTGTzT8c0mDUCJXvM04CvedQg3ApCOOBT8Ukm2NN0rKierHAoN12EkTqprnP0lL/oCfPUSH8xW9bU4QivbrJOMfbA2qB865z9Il93+lXcTJEmCZB+sBc4I8vSs+bLDi1Zdig7To3unzgadakg5ZRgBTVhmIADDk9ABVGxJNrDtG59u0e3PJNEIoygJZizZ5Pka0GY8oJFOxS+VeHJ6UQCYOBxx61ndZTN7IuRzKBz/ZAo2jbNRkiJO2WMSLznpwfhQrU4ZJdQk7qNpMSKTtHQYHNGLVoEloE9qNJnTW9NvLe7ZhExWaJlHjjfCk5HmMDj0q1ZancCBY50EttuK7HxmRPY+Xt8KK68rNOvdKzN3eQFGT9ofjWTsLho7rU9KuI3W6srhpFBU5MLjcD8M8U0WhGmujRtqtyhuBGkCqkgVQV6L0+flU1xrapKDHCxhRd0g6u3svpQ2TIF3LsIjZHKkr9o4BGPuqOGJpFdkYxrIuFkxgAkeEZNPxT7F5SQTOr3IO82kfchgOG5IPTB/nTn1ktNIltbCRFzguxU8AEnHwNDITZtE7qJ5bpiQEVsKg/e45yPSiOjxJJqZ3ruCwhlz0BwKjUURSk9BBdQQ2UU+w75QxVVPG4dRmqsmqW82n+OJu9kOzu932c+efxq/fxKlnuiRR3LiQADAHPIrMwoJb1bZcGP6wyEZz0OP+Wkikx5NxMzJ2lii117SaWSGO/Ux3SqrILa4U4UEkclgPL1rZaZqVnY2+2aBop2YJlee+PJ48gAOKt9qbVHsyI4kJKOwUqMZUgg+x461nbLWpl1K/0qCGOKWNlkE7LuaSJlz4M8DBzSwpJpkldpo0sepQ3kiRFri0JBfxLw4x9n58/dQ5dUitokt9ORoVJMv63xlkI8s9Khtt51G1SS4WfGNu39kbjx+dMjUfUVbbys4AOM4BXy+6reCF5s0SXcd3E13aF4pLc7R3q7Qc/s/Dp86zkE8X19ri5lme3mm7wlDtERwM+H0yMmtO91b6hFfLGpdYONzYIY4PI9qAiJPr+AmdyoxH7xKAc/Gkj2O3oMLrWnOVK3at3nKkK2MHoenT3qjqz20yNaTy99A90FlVTlUQHxFj556YoMlpqrW4Gn/ULazj7lCZwWaOQEjAA+0u0/fTtM0i3iFvE7yE2BlQENgNw2Sw+PPtR4p6JyZpgzyT2DPfRRq27u4IPsyrnw/cOKZqV/3JmigliEiwk5VssrccemaC2abo9KQkruaQEjrnK5xUVlbRNp8+RuMUTMrHqCMc0VBIHN9Gq09mmsIHd97svLevvVjZUOjqf0TasB+xx95pZbhEBJKkgEkKNx+fkKpk6ZdFWTBD5VWe8gU4jLzv8AuxDI++snqnayzjjAklN3MOe6gOUX2Z+mfYZrHaj2h1C9zGZmgj6d1B4QB/EeprDk8ytRRsx+I5bZ0TVe0dvZZE91HDJ5RQr3snz8hWSv+180u4WVsAf99cnvH+S9BWREh3EFTj1B614yOSo2Y4555rHPPOXbNcPHhH6DV5qV9drG11eyyZ42g7VI+AxQHVFCW11hRkwvz91EFLFFJGDjPHnQzVXZoboHyhk4+QqtNt7LJRVHatMUNbodgJBPxJz1NEkBbl2y3oBxUOjov1FAU53Ng4q+BXds4bIdvyqnNHqC3bSwyRS23AW227XHkTuPBont9q9tNSxQPZzO2qXLXkL20mAkcbNnEY/b465JOfSiu0Yz5N5+tNurOG7hWO4UsFbepVirI3qCORVb6vdWm5rd2ul6leEl/wDa/wA8H3oWMW2A+fr5/D4Vnu1ts8C2+t2i/wCdWPEmBzJCT4lPrjrRT9KwIALh4oXyBsuN0DAn2II+44q5JPAse26XuhICpWQeFgRzhhwaD2FdjLd4bu3jnhw1vKodAQCAPb0qZ1Drtcbkx9kjis1ocv6G1g6JJIJLaVTLZzZyHT048xWpx91RSsDRCkMcYYRxogbhtq4yPenRxrH4Y0VVHACjFSfCk+NNbJRHOVWJmdGkUDlFGSaB6Rptx9fS6ubcW6rkhCQTnJ25+VaLAzSYA6D3oqVAceRDNbxSshlQPszgHpz1486zPbHsnFq8EFxp+INTszvgwxVJB17tseR8q1mK8Bg/4zSu3oYzXZVrDV9NjnFp9Wu7eQpPH5xyeY+Ht5UTuNFspQF7t0j3Bu7RsDI8/agHaOQ9le0C9okUnSb4rb6lEnJib9mcD0HnWwRklRJIpFlikXekinIZfIg0IzfTZHBdkMNrDDbtBBGIo3Bzt5Jz51X/AEXb70dWYSrt8f7wHt0q/wCnFJg7jTWSiomnW8drNbwh40kbeTuyQw6YqidBjkunmuLqVwxyyIAoJ9aNAUmDRUmnYHFPQJ/RAWOIRzFJIXZkO3IOSDz6niqw0HdK5mumKvuJCLtwT0HuM+tHyPWkxz0o+pIDxxBA0iYfVW+sANDC8TYGODnBHvzQWS1khs+8aYlLe3kJXkA8dfjx+NbNRkmsnrZ7vQtSYnGLdxn8KSctNstxxVqjlUTKEVQeAM8DrmkZmzj7s801QVOByAMZ6Yp205Un7j/j864b7O4qo9jxEHJ9Pf8ApXuMYJ8880jMRkdPh5f0rykZPoBSkL8X2BhSVx1HOaG6yAY7nacZik4687aIKN4ThtuBznrQ/U14uMBf9TLyD/AaKFl0d10mRBYRZLYJY7scHnyq8u5vIge9UNOk7nTozg5A5y/mT05q6u8jnAzySDn5V27OCyQD0pcGkQbV9hXmYKQD19POiQ9zSjP3V4HjNOFQgh3bcHlfQ81RXTlibdYXNzYAkkxwMO7Y+uxgVHyxV407y4qEMT2wt7y1hs71twuLO4V0vLeMCKVD9pJYv2Wx0YcVsYZFniSZD4ZFDD50940ljeOZQ0UilHHqp60C7LvJai50m4YmSzcqGPXZ+yfupKpjdh4Dik255p+CD0po8qcB4jmvAU6kAxUIJjPFeC06vGoQZIiyRvHIiyROCrowyGB6g1irNX7E63bWDCSXs3qkvdWrFv8A4Gc892c/sHyrcUO7RaPFr2iXmmTnaJ08D+ccg5Rh6EGlkn2uxohAjGQeoOKbQTsfqs+p6VHHqQ7vV7X/ADe7Q+brxvHqCOaOAHNMnaAxOeleHlTwprwTmiQZjJr2PLqaUpk8VFJ3f1mCMth8nI59MioQkT7YxWO7WZTs9q2DjEZX/wBQrYzEREbAA5ORnoaxnbiRT2d1R04DEfi4qvI/ay3F8kcvL+fIJ6mvYYgkA8eXn/8AilwV3ElflSM4CDxbfLOelcY7KPBUAYtyaYzAsABj+I+dNWUftYBHVv8AHSkePfxvGWPUedAFhBDiMDILEDDL1NUL1h9aljxlu6lzg/8AdmpISot1yDkADBPFV50X64rxngxuMf8AA1EWT0d50UQizQxqFUElSevPPXz4NFMAccf0rLfR0s/+R2mvOzzM0SnfJKGyMcDgdB0x1460ee4xtgtUBmctszwqgdWb2zXZT0cRrZYZiMKnU9D7etOEarz5nkk9ahhtIY2MrNI8jfakZiC3wXoBU4jJ4wUUdB1phaPcYxXgPKpNuK9tqBI8U/B8qXbjrTlHHFSyDceVZ3tDF9T1jTNXiViwcWk23ncH4UkfHitHIyxozyOqRqMs7HAUe5oReldUtzHOvd6RJjfyUkuccgL5ouQDu4J8qTJJJWxoxcnSCKTQyECN8sc+BQSVI6gjyrwkjb9sA+jeE/jUEWuSWa91bRNbRAbAI1AwPb+tLaX0i3Kl3+sWkp2OknjKMT1IPkT19qzf2Jao0fyyrstLhs7cHHoQadjrxjFLf2FrHcki2RVddymMbWB6YyPP41EI5oY2kVnubdeq7f1kX9RTR8qMnTEfjtK0Ox714g5pd2VDLtKsMq3qPalAJ6nHyrVZQeXJPNeKmnbPQk0mzHXpUIZnXbBtPvn1i1VmhcD62kf2o/SVfXHmKLabqMd2keXjLOu5HT7Eo9R7+oohtweg+B6H2rN32myaPK81jbvdaTI3eTWiHxQN5yRH+VJ8RjRE48mNJ4jyEx8TVLRb2G6RliuvrKk7o5CeWX93Hkw9KJYxT3fRCpLFcuTmaOIZIOwEnHxqtJHs1GEBn2kqS27Jot5HPTzzQ68i33sE0qqdpU7W+yoz1oNkXZDqG2K3lJvkkI8AyQSCT61j+3JaPsveI5y+6MEk/wAQrXw2q91cS2swX9dKQvhAdhwOBx08/OuX9sbiX9H3biQiPv0jmgJwEYDgqDzg/dVOSdRZfjj7kZPvSQhB8R46cn+lOKg9QACcHJ5JqtbODEUUDcT8zXpXUKoyM+x5Fcujp8hJ5I7fghSzNgZ+yfQVTNw0d2yIwLNxgc49cVLIBOdrA8DoPX1oYsuyRg23LEhT6URXINiVktVIGSeikdBXoJDJewB2yCH4xjHgaqlizTwoIR9leTVuzjCXdoCwdiGyc5/ZapQrZ3mxs10DQNP02AMxhUW8RBBaR8HOB555+HXyqxYLsYhAk8zHMkq8xR46Kp8wPb3JqpNpmuz3SyzTaUFRGRY43lUAseTnGenFTm11xx3Tppi24GO6indAw9M7eB8K6ilRzHEJPcRxOA5Z5DgqmMuQc8/DinwM7KpfC5HI6nNUYI9ViLBdO07BOeL1jz65K5qQPqhP6ywtsegvx/7abmheJfPxH314uB1IqiJNRPXRk+V9Gc0qzX/no0w/s3UR/nR5E4lzevuflUN1dpawPNKMIBx6k+1RiW8Iy2kXgHTAliJ/5qq2ovnn+uXemXKyo22CE7WEI/fODy/5Usp0rDGDbLFvaSzgXOrtFG4IaOCRdywnHAI6FvXrzTptPtrx83d2ZHxxtTb/ANahaaWR+8n0bUWwMKFUHaPv6n1q1bX8CrltC1SEL0Hc/wAhmudkySkzfCKgtD4dO+rwMDuMQHDKm4gfz/OpoLBLkIyYYbcLKgIUfzHwNTfpqKKMOLC+QY5zbOSK9+nonUF4bqIHza2YY+WKroLk2XNQRZkdPIMCD61UiPdspUMuOvPPxpW1OwCgSySPG5wzdy4YHyPTpXmvbEg5uhwPt7SNw+7rU4ti2NubPAM1sDtGWeJR1/iX0PqKrIQeQcjyOKJQ6jYocNdxhgcjOcZ/60O1O4sba4D/AFqBIJRuU7sAHzHt61uwSaVMy5Yq7RMAKXyoemqaewJXUrMgefejH305NT0987dRsif/AB1rVZTRdwTXunTI+FV1u7Vvs3tq3wmX+te+swZ4urY//WX+tSyGa7SaRDYXkGvWVqoaHK3GzgoG6yL7+taHTrpLy3R1ILbQxI6H0I9jT3khkz+uSRGUq0YlVVb45rJWtpc9m9Ze2ku1TTrt/wDMZV2slt6xvz5+tV3xY1WbG7lit7Yy3LrHCOWZvSsn2o1Zr7Tb4WFvughULJNMxjBG4HCgjnIo4tvaz3M8l5bIbkJ3brK+9dvntB4ql26GOzUyjGzaqovkB8PTFLkbp0PBb2A9Kmv49PlNlaWt1E0sx2vIyuGwMZ8scdawH0hw3r6g99cWq26xhISDIrHkZ6Dmuo9nrUv2atbi2BdJN7AA8ZJ/rXJe3VtqEOuSrqbO7gDbI2cEeWPas+T4GjG1yMxFuid5FIbem4AHkUyJ3MfiQ5BwamLAqQBkkjkdV9qjk8UDBFIKtng9azmiyLvJHJOMgeH3FOS1cou9AFUHxU6JU+pujbg7NkZpGEs3gQlhgcDjIqEH2vhjj7o5ZgQcUSiG3U7M8heBg9Rw1TWVisNmiTeFum0/tUsTqmradFGBhpQCfPkHig2Q+iv0np5JI1KwPwukP86eL2zblbuzPuJ0/rWO/wAjuyysIo9J08yOoKDuycnHQ/8ASoz2B7Oby0+i27HG4hl7pR8AOflW+jCzcpPA/KTwN/ZlU/zp4GRwyEY/eH9axUX0e9nmjz+goQzAnLAqB6dKmj+jvs0kfOlgfxbnGPxopMFI2KRuw8KZ+HNOEEg/2Tc+1Ypfo77OFWb6jOik5GLiRcD+9Xj9H/Z9eFGoJjPC30o6fOjTJo24gk69y/8AcpDEwGNjj221yG60LTnvpLazl1O0aODvRm/ld5DnBHXjbwffOfKm6V2eurssItU1iFRwWW9fn5ZqmWRRdMsjjclaOv8AdkdY2H/DSgEcAN+NcxPZXUolxH2j10f/AHbU5ez+soP1fabW/ndH+lK8qG9JnTQ2D1YH1zSrIQc7nz/aNcw/Q/aONR3fajWOPWUH/wDzVW4h7YWw3R9o9TkX/wARf/bU9aAVif0dbM7DGZG+G6vd63nI3PTx1xez1btMbvurjtLfQknG5u7bj3BX8a0EFv22Iy3agOCTt220eCPfIqLNB/YrxSXZ0nvCAMuflSd6TnxDnqCBzXOG/wAtIgzfp5Tt5wbWJjXu97chjs1izbAyA9oni9POissbFcWdFypyCEI90X+lNKx9DFCR7xKf5VjbWDtvLbxzpr2kFXXdtbT849jz1FLMnbtVBj1HQZmOMA2LKDn/AIquTYnFGt+q2uSDbWuD/wBwn9KabCxP/wDBsiPT6un9KykL9v3RzKvZ2J1ONpjc7v4hg08ydu1wNnZpz7iUfzo2wUaX9Gaduz+jrHP/AICf0qI6LpTZJ0yyO7r+pHNAVuu3eOdP7NOeeksopVve26jL6N2fb/7qUfyqBDj6JpDnL6VZMfUx/wDWmSaBo8pzLplq3thsfdmgh1LtsOP8mtIf+xeuM/eKzmrfSTrmjkfpPslEiEsqut4xVivXHFJKX0wpfhvP8ntG2gDT4lC/ZVHdQPkGqrc9k9AuGzcaXBJ/bdyfxasXH9KGoy20lwnZdDBGrM5GoKCoA3HgjPQ8etRzfS20AQy9m5DuUNmK9V+vrxSNxY6TNe3YPsswI/QlsM+Ydx/OoT9HvZYj/wDaFH9mdx/OskPpostwV9Avtx8u/Spx9Mmmg4bQNVU4z/rIzxQ9gfcaMfR12YV9yac6HyxcNx99PbsB2fZEQwXbKo2r+vxgDy6Vm1+mXRgAW0fVwf4dh/nUqfTBoTcnS9aXH/dof50vsDcw1/2faCRjZe8Hj9eCR94qB/o30IzLMj6gsqnIIlXg+R6UPX6YOzm7D2usL7fVwf51KPpc7LhgGj1ZPXda8fnUqBLmbns1p6w6RYSqSs0kKMSed3AotGHAONqnJBG8gD5UC7DzvN2P0ie3YyRCIK6OckMDgkH09j6Vo4CxZmmZRnoAOEA8yferUyloatupChufn0r2wSZBYbByx9fYUvek5ebwpjcI1HiA9W9qrJchrqOEABFYNkHIAAPX51OVAoneMHwY/WMM4J6UIkbdDduw8UWSUPVT06+hog0pa7DuxSLmMv8AunyJ+eKz1zesbu6hA3OzKsqZ8gT5+/BquWQKiZHtGxtO0shRijuXdX8gfq7Dj51ruzVglppNuvJbu1LMerN5k+pNZHtDILzXtOtzlH71BkDkHxdPlxW+04qNOh2klQoAJ6nFUvb2aYuo6FaME80ncj0qZmr2agaIe4U/s017RD5VbBpMg9aFJk2ujJ69oEM470RAsB1HWqvZW7exulsZ3L2zZCJJ1U+qn0/hPyraSxh1wRwaxfay0ktUa6t1DFTl1IyCPUe9UTi4O0aISU1xZtXtY2G1gMEYBNVEtwscYYYKnuz/ACod2I1wazprBkImhbZIhbOfRgfxrRyw95G/7xH3kU69ytGea4uirp+1ReW/7MTd4B/C6k/mDVqJR3UeOMqp/Cqm3Zdyy5I7y1KEEeYyQfxNXGUYhQcHj7gK34ncTLPs9tGPtUm3A6DrTpSI1LHy5pglUTYcgKwGM8Z6/wBKtEGXEiQbN2OWAxjy8/njmqmoXk0SQLYxRfWZLhYMT9I89GOPXPFU7+6vGlniSKNUkALShiVEeMdR0YHp69Kzl9qjfo8oJZJJHGXd+CrK4C9Og2jPrVU5r6Hii5c3N2LS3TUJGI754Ze7dwxIbhgR6HI9wa5V22lkF+jQu/d8+FiTz06GulyXdrPMiBmEZxIVJwqEdcH3rl3bwzjUW78HcwXG7y5GCfSs0pNl8VRsey+jaPqGm22oazbxx3ZUQLtbbyBtKEeT85+FCO2fYaz7MzwpPfXEcEwzExwyn5+vxoh9Hmhy3tgb271EzQMXBgKbmWRDjcCfOtj2ptbztB2al+uWy215ZRpLE5KtkDkg54BIotXGwJ+44p+jdDeTZJqbs5P7nl8cVNEujRxRj9JSTInC7h4gPTpXQuznZSz1PRI7i+du/uQXt27tV7rk4YjzJPl0xWPulSCZklmEbKuS31OPqGwePes/J/poopRPoYYLJeyL6qyEH8qoa7Fp8MkcumXZnVhscYIKkdDRq40OGaX/ADjUZH3AFGEKnI9sULuNHjNnO8cs6yBti92Bh/Qn2qWCgMJ9y4c7mHmBTolD3NqX+00m3n3qg0ksaqzDvSTg+HBB6c1esu9a4tGcIipcIpOfLIp7JR9H/Qvcrddjzb58dpcuh9lYBx8uta+6uoYnBky4HMcQ5aRs8EjyXPTPxrjv0S6o1nd6hYMxEd3AkgVRkl0OBx1PBPHHTngV0efVIDBta5W1meTakcaGRmPTJYjxMfbwiro5NGVx2O1W7e3urhb4gSzJlVHjCdDjHn59aqvdmO+tZRgJ+reRCwOM58h8Rx5UM1th3Kkbt8gOx3YmQjzD+R9j7VWtbqK4SXugveLbmKRR1LqOce+3B+RqtysfiaSdy+mFj4nkkK78cZ6gH2wOtAGugJNMuWjYjeTKytliAeAR6g/hT7DUFvlurFJEa2Di7iYDGQMZB+B8qG3V79Tuu9jZZdzYG44Kk58Xw5pXKwpFHtC3d6lYatcFGWW4SXehwPtkED1GPyNbrTyDplvtGBzwfKuY6rd/pq90rS2McMJnG/YOiLkn8FP31qeyXaW1fs/NcXblQl28cSAEuUKgrx64qKWy1RtGrApwoVZdodMvpjFb3K97nhHGCfhREsMdKikFxZMBkZpdvnih+oava6dCJLpyM9FUZLH2FV7DWbq+QSQWQjjboJWwxqc0T029hnFC9diElm/GeCMetX7e43EJOhilPQE5B+BqDUQTGVA5PXNLkdxDj1JWc27J3j6N2nI5EFyCvPQ4/mM9K65HIGAIzkY+6uOah/mPaMxSSd1HO25HPKq/9D0NdS0yYzWEbkESINrqeoI45qrHNplvkQtWS626raLKT0YIWDYA3HHP31KbgNeyhSBsAjUk8A9f51BqINzpd4i7d6oSVbyI5B+8CoxpsiQyN+kLYyEgKJQQQSOS3310McznTQWUJPCoLZDjGRUABa6iwvjxu59QCMH51ZjsLpbZmhktZYyQijJA4HPwp9lBMJmluba2aPu9weS42YGfF5eVWuZUc/7ayXFhNG7OwjLPsihXapx1OB1PJ5PpWO1PVrW1hkMEE1zcbVn72MEqEP73oRXTu13Zf9KW1reIzxlc7YlnDCTOeIz5euTXKL3R9ZtkNkdJuZIUkfLpIGzHx1IPJz+VZsjdl8KaK51ETXbxOi92cAqU8RzyGHzHIrPdob1ri6EzMzxiRSXdckc4II/lRT9E6nvnY6bfr4QpzEST8MUCFky3sMd9bXETzsIx3wZMZONw/exVa72W6O1/RPcWzaPqFkoV+5uGPeYxuV1Bya0PbALbaDPBAW3SWwhTGM7n8I/OuddlxcaLHeWmiQqzT7e93qXJAPU+fTPSrUvaSfXe0ka7imnWamVY16HA2qSep5JI9MU/qKMaFhBymaey2QJBFGfBFtjHwUY/lXH7yJ++vJnUhYmkLHAzy/oTz1rotxfLBbXE7MQsMbNx5nGBj5msYlzb3U6RT2rbio3SyEYO3oT71iUrZvywUUkUt6wWdo+yaIB+4I+yzN5kAnpU1qpOmuxDIZJO6TI6Z9c1bZxCIy4gnxJuyzgkc5BHv7UyG6WWJpIlhWNZCSwYsvrk56GmspMVq9jJaalciQhYjkjPmf8A80zTFXfZsEJPeoTnofEK0HauRpbRJ49jzW5yW6+Ank4rOof18RXgCZCCOmNwq2L0KdH+jtwuuMjLIySWrZERAcYwcr7jk4861WpzR3WHjuO8ZU2EhsBgBjluin4Vhex12trrmnysQFAxn90leCK2WpW8VrqEgBLI0uZoz4RhuRx6dM+lS9FNFm8uZnVYLmdYpJEV4oicoMDwtnyyBgjzoZBO2nXUjyo2JBtUlcHggkc+nr59KEXyy/pQgRoEDYRXckbPJfhV2+uXuYzFIq4DEIBy64APX0pLGJILmO3jSYEqpJLAc4BGB93Sorq4+s2QlIHeRgReA4DN5H34qkGlto2R8NHJhlweF9jUUu9YApwEmG7GevPUULGojleTT+19iJjHukBikVB9lZEZcfHkUW7M30ejdk7+6aLdIl4Y9+Op2Dge3lWWt2KdotPaQvsN1GCc9MnHX44rpWl9n7a60K5sdRzsF2WZIzgAhQMf486KZbCqtnPpdYv2aC/msbcW8zHYR4CdvUqf8ZrqPZbV49a0pLiJiSOHB6qfegc/Z2OeCDT7tjPY2x/UKBtZB6Z9K0fZ3SYdNaT6urLGyKu0nOMdKdtfQz62VNeeK0Rppo+8ZFLKD6+WK53qF/2gs4rfUri7aCO6Zu7jBwAB049D5ffXV9Vs0vFdJEDIwwRQqXRYZ0hhmh7yCNsrFINyj5GgtOyKSaB3YrthLqT/AFHVYkFxtDK44DfLyNbaXxJ65FC7PQ9NhKOtpGJFGFbbggdcUX8IGPKj2VSavRznt/p4ljSUADacHjjmi/0b6nLcaWbe6Jd4GMRdvtYHk3rVjtfErWE6kZGM1k+wV40Ot93niUbH8uR9k/mPlWe6f/hrrnCzqcqsiN6dMkfaUjBH3UUtoxcRxDvUjgIG1HUMAcYPzqjG4YYOGBFWbINBCTbwiSdGLs8keUVBzg89cVuxHKyBoMjWRQ3AicDnaBlj5HA6UAn3OspzGy7SCrKfH7n51ej1W8jSx7nT7XNyhkB7/aNvGAT6ktTLKVNTS3kcW8csgkjaNX7wEoSDyOMcfhV1lBkNUtxbXy/WLWUyIwlDKwbaWGc4B96kixdOFRRHdOAuZAymQ+YGMjnj8Kuatbrda4vfRd3G7gd5EoXCAfZAPXPWh8RaXVl+tyTxQhwI3iCNhV6ZPmccUR0ynaSSliJLVoiDt3d509RjqcVg/pCJbtF2eR95VS8oOegDDOBXR5bKaZ2RLec3G5huPG/xfteh9awv0r2/6I13Qrv9dHFsdBvcYwcbgxH7J5GfSkmtWWQe6Ksmv22jI1815LGrbliktWBkRhnGPYedT6BZ3NnodvPqCsb67xI+4AME/ZBHkTkkj3FZjsZpUepduSPqpXTrDddGKQZxkfqwT5+I5HwroeopNNMzbsn3rFmdKjf40FdsBapcRCNYWPMmWKk8lR0/Gs/NDmSa5mkYRpE2VYZxmj11Y3F9OiW1r3rr4DI/hTPXOT5D2ovZaBa6WFuNRcXd1yV3LiOP+yvmfc1VDoszJynozGnaFf6rbxNa27La7+8E8+IeSMcA8n7qZqmiX2kCX6xEncXDKsUiyh1JA/aPr7GtVea4sbjDFm6Dzz8KH67d3d5FBbpZXDKT3sj92SE4OPnzRtAeFpWzJ3gkZY0aJZDMRE208AHzOPestEGgkSGVNjRyhDnrncK29qJpHlDAHKAJ3aZxjqT6Gsr2hjMd5azkELKBknqWVgKtiyhhe2O14WHG0D8q0lzdyTWkTNIGJXaTWWJIMTeWBRmEO0YUt4SeMUsitFmSeWSNAWG0DaMnqOop0rQxqrQAqxUbsnnNVpRzsAB89wFeXPdnn76QYslhLESruMDcC/QE+9QzQrb3J7uTvEAypIwScenkOadHKwhEYwVH+M14EPGyNjHDbsc5+NRMgIuoXmv9OjLFBNcRKGHAGXHOa7B2Yx3WoR4w6X0rEHzyBz+BrjmqpKk8MsDHdGRIpB81IP8AKuj9l+11tq2uXdrZ2j21q8H1kd9jvGmB8a8fshSMU8XsZPTRtWxzgc063OecgigOp6g8abIDmVztXP50StL22VVSOQEKAvJ5J86eM03QXCVWEGUGmDhsHyqv+krAvJGbuAyquWjD+IfKhy3ctpgzZNuf2+pT4+1NKaXQqiw8FJApCOfhVeK6VwMEffnPvUxbPNFSTEaa0AO0SGSGRT0PFc0Zn0nXbaaM4UOGPv5Gupasm/1rneo3On6haWLxyp3ySsjqD4s7iDxWNupM6GLcaOt2cwkRHU7kYZPuDV62+sGd44nDQ91yCfCTkjJ9cVmuzVzm27iT7cR4owZvq15bymJJMqUXeemSOBW3xZ2jm+TDjJoJ3FoGkS2vzaizS1aMBE3HJC5KjPUDJzQOwtmaNbaW5Lm0Pdm6gTajIAccL9k4xn50UvLqZVCD6lHNwFZARx04J8iPyoeJRJY3USeO4mbuVQMVBA5w2OorWZButyER93axRM7Ro8SyRsT15YHPI4/Gs5NfTSQkG3iSYfaUBl59RWjnks+4EiRPp8illkZJSxJUDKjPUZPFU551kkk3W90AZAQS6cjB64oDIj0zXDM2Lu2xKfC0neMCCWyWBAzurB//AKg9Qt7xNIO1ZpIYXYSKrDA3dCDxmupWUz2NhNLMu9ICWC4A5bHRvX09K4p2xt5NS7daXHcJN9T2vJJ3nRlRyx9vQUs9qhsa9xrewWnrp+jLFK3eXcqJLcOepcrwufRRgVomsi/C4G/jnyFZvT9QMd25nKLvBZI16qvvRU6ntuNwOcjyPQVjzpRezo4k2tFu+WK2gUR8KnC/CgXaiSeSySSEFgByF61Z1C472AKCSait45ZMb/8AVoMnPnWZv8NMFTtlHSNKj08pdXuJLlhkK3RP+tFJNdjLbRIV8gAf5Vne0WrBAQG8WKy1oLrUJg8JxzncTgAVG6LlBz3Iv9rnS5176xBFK6AMZO5JUMwUYJwefeszraM1nZvwyJduqEOXGCAevxrX31pp1np8Usp7uR5hC+W8Lbgc59KD9p0U6OskCxBYrpMbDwRjGfuqyMrMOWPGVECjdEgPkBRe3KkJ3gdEyM7OSB5ketCYj+rT4Cr1vI2RgjgU0jMi7I8cchEJkeM9O8UA/PFI8MoQSOmIicBqgMhXjOfjUsTDusYHOetIMJnYckAjyB6GnpIuxscNnp5H+lR+AMyvlfQjnHtj0ppAJIPA6ZHSoQjcK5bzx0qrot6uldprC6c4hD93If4XG0/mD8quIVO4N06HH5UJ1KASI+7hcHkUQrR0uW4SzuRPfnZbL4O8b7KnPX2q7dWsd6kb2Fyg3eNXRxz8KrdkbyLX+zML3Cq8u0210nluAxn5jBqr2M7KRNHqthLM8MtveqY2U8906ZGB58gilUWzappqzS6VpUdsu6VklkzuLsFyT61bu5bWNW7+aEAgjDOKqWnZQ4j+s308hLlXVMINvkaG9oezlhDpyIsTyTuAiovPeEk8k+3GfarODS6K+UZS7FsJ4Vvu606eOWDrsDbgnw9B7VqYGynqazHZ/QYND02CCJQZ+ssoGN7efy9KPwNtJz50sdMrypN6Kuuyd3byPjhUJ/CuF6NGJdbgwBudvTnnNdZ7fX4tdHuSG8br3a4/ebgVzXszbEdobYOCDGpkYenkPxofrHh0kdR0y4e21CFGAw8eWPuOlaydxthZmIil3RHCgnkZGOeCCKxWsM9vqVg8PGIyMeR58/uNaF5En0WVu9aNFxNuyAUx15PQY5z5Yqvw8lSpi+XC1yJb2/LWe25e4M4ydoC8cce/IpI0tIou8uJM97EHjy5A245OfLmhLm2uirpfI524B72Jsge46+tGrB0SNIlih3MRGWVFYBfXGeTmuupI5dFIXaxQpJD3cywtuAlwWXy8+tPhW61GxjmUR9zDvUMXAPqSePPNXrHRlue+ijSLvdxZWkiOCAecjPmegHvSaSJLGWeBLSAgknc8bjjGMdeAfWpdk6AuoZWxkVmjeEBV3B8bWJ64HJ4zWK1W9gl7RR7mhS3htJXEceerOozuPXPHFbzWVs7PT5bRLFmv7iNFaONyxzyc/PisjfdmY9LsZNSmPfam+2MKG8MSg5Cr6ncQSfapWyyCBoMv1ggBFdBm4lJ4G79kUQ0+5V12Dh14OaEMhiCRuGcwvtKr1mkPLH4CiWmw4laZ9pYthlQ/ZIrP5ceUbN+CVOg7b25cb2B2DpnzqZCNrdOBUoYvCAo4qvPmMcedc+jSnsxlzo02pX0s1wwitFkxnzYU3UXjtoxBbKAVGFA86N6hM0UZjAx51mNTnj392SBI2d5zggemPWpd6L+fGPJlPuZby5gZrxkiUhdndhhu67vQ1X11ZU7N3ckiOr9/ExV2zkA4z7fCpdL722dmdRDaxsCrsOGUjGV+Br3aUwt2V1ARuHUSRk7Tzz61dFUc+c3N2yFXPdouwg4q7BhVXP2iOaprwq4ohZRNJA8mRhASTxgc8Z/6UzM6HSqpUEHxDyxTYS2GBOfSvISGJJ//ABTw2Mk/lSDDVkKSbm5YHzqOWYzTxIWAEsirnOMZIH86lKiRcllXnBBPNC7+N9uVYADkMOCPPNQiOhfSRosOnPZ3dnAkFsR9WkVBhQy/ZPxI+8isS4WXdngAdfWuvdntXbWOzlhJqNuiy3UZaSN1yjBTgOAfI4yKEdo+xtrqCvJo6x2t0p5i6RP7Y/ZY+o49RWmWFtcoic6dMxH0d6j+j+0psmcLbagO7UZ4Eq5Kn58iuk3oS21VLiN1imaPAJHBGentzXGNXgu7O9aOaOS3vbVgQrDDRkHIPw9OoIrtdhcx67pFlfqFxcxCRlPk/Rh8mBqpF8JfTJ/0scYaSAE8kszNn5VJbJ37d624rnjcMfcvlTIdOjSQPhS3xzRBFxViv7JJxXxI5o8+IDAFVpJBErFvOrN9cx28LtI4UAZJJ6CuS9sO2i3Ze1sZHFscq8ifacfup8fNqpmrdIMNq2J2w1yG7uzLu329u5WFV/20nQt/ZXpn15qt2DimvL26vnBP6xYxnzCjJ/NaBNaN3Rub4Im1QEhXBESDoMe9dB7E2YtbYQFQJI03SA9d7De33ZVflQy1jx0WQbk7DWs+K7zg4ijhbPxfP5UU0dNomtp0DxAspU/txsOV/E1Q1gbbjUg58XcwRqD67Sf51F2y1huzPZY6nAqy3Ra3VI36OScsPbwg/eKx4ovlofJL2nEta0U6F2ln0+dIh9WmMQJ4VozyrZ91IPxqpNayw3IhQMzMw2iJicE9OR511v6RNA/yv0jT+1PZpGuJRbhmg/2k8HUYHm6eIEeY6ciue9jeyV72nvOGmtdFjk/zi4AILMP9nGPNuoz+z511YpswOuxOy2marq2pGOwW5uVhysrpctHFGf4nzx8Bk+1dX0jsrLBcSXF/rOoSM6hPq9tO6RBcdMklj79KOWsENjbRWFjDHBaQgBIkGcAevln3PNL3xSItncSccHP4n8+nxrVHHRU5JksIt7C3VIIxFGF2jJJbHpuPJ+FCNYuGuomRMb1bwqemfI/zp1/KzbBk5UZVumPUj/3H5UMnkDSNlSY3xuA4yD6k9F9+pqygxRn1buJEICqSrLEWySig+KRvj5UR0swpcSpEMpgEyE8uaG6gVQyGSTcjODcS44bH2Yk9qncTQyQyMI/rjsBEiHiJPMkedVzjcWi+LrZtLUgxjA4IpY41BkeXkDoKZpciSwZDK5HmD1qte3ioSpIBNctqnRrTvoiubFJZjczt0+zGvp70OuL7Sora6RrW32FG3KUAJOOOepOaGaxrzBXUMVwcfE+lZWS8EkjM3eOmRuboN2M4oJfhZN1H3CSwM0UHgiaYACVXY4ZfPaDxUWtSTS9j9R74KrK6KqqgGBn1HWnqZZHiZFVY8ZDOOnqAfhTNZ47LasDnO+PJPmc1YjC3ZIFOxSM8Gplc4A9DmoMHPGcf9anRQVOQc0H2IStLz4QB7VN3oVSh6Ng5I6fCq6gDoW+FOYttwD4R6UBj0siqN1N7PyWc+uRJqML3CbWaG2AyJZRghWHpjJx04qKVi4x18qr2mp3OhX316zELzKjR7JRkEHrg9R0HNQK7O0SySArdyNv2W+Gwu0Kw5xj7hRTS0PdruOSACx9WPJP31k9A1G11XTJXl1a0e4uoMNDHIAYmx0KnnINa+wbNqrZDNtCkj94cGulilyiUZY03RBrmi6TrSRrqtlHcFOEkyVcD03A5x7GqcVhYaBZQw6cBbWRkK90zk4dufCT5n09aKsrMwXmhXbXT1vuyeo25VmIUTAKcElTmjkgqbS2Ljk+SRejkVgNrgnHTzof2i7Q2WgWRub2X+xEpy0h8gBXIdI1PUT2n0+zm1G6jtJbhEk75gxIxnbnyz0603tZCLvUJLh5FQHI8RztHoB5VjinI2SiolLtL2t1LX7hxcv3NsTxbxnj2yf2qj0fTw5ae4JCheC3GOfw8/uqC2jtrZxI53yL4lBHhOPzq6JJ9Vl+rWKAGQiMMMgnPmR7AfhT8VECt6L7PHc6g8rxCSzslUsANokYY2r8WbA+Ga6X2ZtH+qQtcENcSsO8ccAsSSx/CsNDZx3GtxafZgNb2WHcDnfORtQe+BzXS0mg063Du/hiHcxkcl5CPER+VYM0nkkkjTXCAP1NhPd3IUgmacYOf2Rxmsb9MuowPNY6RIhZILfvlIP2XbgH+6D19TW4s4Z527zAtVxgbgHl65BweF5zTb/shoepXQutVsmv7tmB72Z23PjorAYBUelaMPiTi7ZlyZotUiv8ARMzW/wBH2iSb9wMcu0Zz/tmI+GKPXEvhDO21eRydqEn8/lUck0FugQJDAi8KiAcfBBxQ+4uGhUSM6wZJ8co3yH+yvQV0oQUTK3bJmmyejFP2EKYBx+6nmfc1TkuN8oycgnd1zn4+Rx69B71Tmm2I2UlAkO496+HkHmXP7CeePOqklwrznjK94Cc46H7JI8v4V+ZpwqJdmDTKMpv2jdn7WT+97/E8UHu7tLdC07Ab/Dzltx9P4m/AVHrPaGK3kltodngH66eU+FMnjwjqazt7q0KT9+8kt1Oq+BpeCxz0VRwijr70rkkOos0t7Pb2enQ6pqwkUruWCCUAEt5Ngf4FYm31Ke5uHYMReTNjxHiNKWDVpbu4c6lAboM25i3RTjHhHln2ogbPT2tpIbS1lF3hd2ZsrFkcbsdT7ffVUprssSCPZvX0spzb7h9WxtUsftN54qW81mG4umKvuK5IGeRQPs9o+n3n6rUJrppkfdCLbCBgBkhs+fvmjs/Z5bbRm1XBtf1xgfjKyD3YZ6jFY8zjJ2i/Hk4Gburi6v2CW+0OrNsyODnzPvUs8fcxt3ylgTggHGfekFqphEaXioWYdM5GTnFTx2ErW3dLKh5wWkUsx9KRaK5ycnbBhhL3IKowgjyqsDjYcZx7mkvkT/J3VsZy8kZzuzz60Tk0udnYR3CREdBtJwcdcetV9Ws3tdAv1kfduKN88iimIIhIX/HrU0J56c1AnX5n8zU0RG8c4+NCXYq6JHGAGyOa9kBceftUz2+9cxkP8KrMuzIBPPQYpRh8IMSmTu43BBBEi5Azxn4jy96r3gWSJIzCkUgBzKCcufU56fKrCFigDZwKb3bE+AEkDHTPFQhV0bOi6hFqVhJZT30bGJYZoiylWHLZ8sdM9RWx7O/SS0mvxWusWNtbRXjiI3EErEI3RSVPBGcAny61j5BuHhGBj7/ahOp2oMb7fC3Qe1WQyOL0RpM+lDKFlkDcMvBFNicSuYm2lJAVINZPRdZXVNGsb+OZXLxItxgjKSgYZWHkcjPPXNHrKdVDSt1XHHrXR5JxM3GmcD7RafJbag0VwcPHJKWweTg9fbyq+bZ9Z0zTbx3Y3Dxsk7ADLlHI3f2sYz69a0X0gWDJJdyW8QM81wyo5GTggMzfLAxRWHREtI7S3WeBbazQBYpEIfplnJ9SSSfbHpWTDttG2fxTMvbdm4YpQJlRsgYLeeOCff5UYEKaHpsl0V5VSsEeB4s8A/Fjz8MVoNIsY5Q144kNspIR5OA/XlV8h5D76pi1fWNaTIza27BxnoZMcfcOcfD1qvyp1pD4F9sk7FaO1jpyTz//ABkhLF/Rz9p/lnAospFxc99+qNuAFt13cYB5Y56EGrUxVWMaeGOJRkHp04H86jiia4bnf4iGYMRkKPIfnS+HjtubE8jJekXLdyIjM+4lv9Wrr4gfU0+4lJXGx5MAeFTj35PrVOW4BlUAgKBkHPl6/wCOtUtQuow0ayTSq21ikcQOc56nHzrpmPslu7vuABJLBakqSRGN7j2z0oZfXBjTv1/UYJP1i58UhBHRVP8A0qpPeSRpmCKOwOOZJ/FJ7gZ/nig0mpROzzxOCFJUXs43+IcYjTz+P41GyyMS9dTyrGrKMd540SbOZiBkySeir5CqBvGgnW4i7yVQd5jf7RZuhb1d+uP2VqjPfCQooWWWaVhuNwfHcY+zlR0QHn34FVrvUhbI8LEtJHJuSZxlmlP2mP8ACOKWx+IF1Z2ivZo5JDJNvLTsD9pz1x8BgCq0ME8jqEQsrA7dvt/SrVpY3F4X2gtg+KR2AC+ZZj5cck/AUXhS3tLVlspFYs4UztJtII/YGfLzJ8yaolOhwVbPHZXMETZed22s2cBM+X9rPn0HxrSdnO5ittQj7mRe5O1iX3E8tQ1FRNMmh+rROYj3sb7huHOQPQDOfjWq0JRNo2oMBueVi7jABG08dPjWXJNyBZWj0XULeykvoyGsWAKsp5BJ/ax09DRK6uH1K3cLJBGEjM7EgoJhwNpUY5B8+tA5p2RGUSyYfqisQp+I6UttdvHE8YA2sd3I6Hpx6VWEhaIR3MStMMck4Lgk+XOakL5ZHVyqowYjkinzOUwwRTjKg9SM1Wtg9u7iUbkxgg1CD2S1Lfq5HL+p9Koa06r2dvEVi3CnLc/tCrXeKJtxUFPQVUvQt1ouoLEhXCqcN/aqIBAW2kjHRjzn3NPiw0i54BIBprod7jPRm/5jSLlefMU0hEE+4ZXbu3Yp5HGDV2G2cdy9vDKZGY4eRQUxjgcedSixjGwCW5YkgEfViMHGa1WgXVxY2EkMdtJKgwytLYs2crjPB4pR0jCaoJLa9nglXxLgnB6ZAP8AOrkOl3Mhkw2wxQrN5+IN0r3aeFm12+McDIu4eEIVAO0dAefvrZaHbQSTo5kZZZNLjGx1PJAqEZzQg8A9SM1WuIUeI5DFyevliiWlqZb60jbJDuAeKmuI1/REbkDcshQnHJ5NREMxZXF5o98LzTZO7lHhcEblkX911/aH5eVde7Ga9a9pLOWS2TuLmFQLi0JyY/RlP7Sn1+Vc0mijAORTexUF6O3eltpkzQzd4TI6jI7kDLhh0II4x6kVdjm46FcbO13dpEjLO8ffTwgFVxu2Z9B5sfU9KDros2o6j9ZvT3NrjdKmeXIPC+2eMn5UYuI5dihHKtIzSMzgZx7/AAFBdZ1yK2s9tuW7kHYjE+OZvarZTWNX+khGU5UiTWL3v7hLK0C7vsqgHAH8gKvQW8WmWOQDwM+59/iSMn4Cq3ZbSnt4XvdQXFzJ4sN/s18h8TVnU5Sdp4LMSy59eg+OOTWBJzds0zko+1FKLf8AVjuyzySFpSDxkjp8uB99TQDEDyd2JN+QBnaMe/tVeMuRGsYB7x2IYDke3zqed1UIkY3qvhweFwOhP866+OKikkYm7ZTuJ9gdgx2cMWK+QOMgfgo9cVR1G4aPTXJuXt9r4bul3yE55HHkMY+Rp88oVi5lO4frDIvHTgMo9jwo9qqSXKx2LJI2yNkaErE3P9hT1ZhjGfMhqsbDFGNvp0S53NA7g/t37gbef3f+martJLLMJ/rBCRf6y8ZdqKmcEIOc/LJqG4tBb3ipL3It5MFJPtFkIyWLN6DqfImpjfwW1057yWeNT4IlQBEHQcngceYHWqbZdWgnDZS3Znt9Jhd4LjIe+/aI4JCjOQfUmp9V7PwaNZPea1dxABCLezXwyPg+FQOgGeSfnVay7SXzRD6uRaiUboWWMsGbeM8/2QfvqTWraKXUkR5UaNssyuQe6LElgM0k50DZmpL28/VCaCKO3kG4Qq+FODnknljn1q6sl3dtHBZWpQqTO251OScc/Dp99Uo4O8WJbvLKp/V7R0XOCaufV8XjyW0nduIg8rnjhuFHwwKzt2Ajv72e1gU/VsGbc6mVgSMccgdSPL760ej3TQQzTRQPMrQxs8SNtzu69aya6ZLcKES5hY8hQ7tznPAyMDnPxroFlZQtbx5jUAWELFSOGIIz91Vy6AgS17G8mG0mZME896vT76cl1ahQUsZMeZ3imSrC1xKBCx69BgfAVZLxyFO8dWxlwSMeH934ilHK2o6laWlqZJLO4CpmR9rA4GQM9fMmqLdpNJRImFpeksuTlQfwzVTtg5ltoI4pF7tuJAPPB3CsrM6lAroe8TjfnqKKjZGbJe0ekGVQbe7OD9nYB/OrC3en3ljdvZxyJGx2HcMcgg1z6NlEuMk7h+NFrC5ki0+ezQYEmG7xT4hz09KfhQpoJ8ieUA8d4w/9Rph4HI/xmpJmUXc43c96/BH8RpJANpOM8cUr7FR0AELctkbvGPCPTZjNWYriKy0+S5dCV2qqoTjccHjNCrdwSGbWLVSyjhYSSOOlV9ZuXZILVb6O5RPEdyCPDY4+PHnQHK90ReXUsrxAzTvu8APmegrT2AktbqwW8ykv1Jo+GIOAWwD8qE9mm7m++tSLFIYvCqIxJBYEZ9sVa1vUAmq6btibwRuCMFs8H064oEMTYMIby1dshFkXOOvWiE4I0qZD1W5P50Y0jQraR2mZNSYBhsJiQDryQCc0ImXvIL2GA72FwzDOFJGevtRIAr1ykYx1rdfRFpISxuNZlTMl0zRRE+UKHxEf2n4+C1iI9OvNV1W3022Ciac4LbtwiXzc48gOfurt9lZxWGnw2tquy1t41iTP7qjH3+fxJq7DC3b6Em6QD7WX5gjSM7szZaQL1KDgJ/xGh/ZjSpbzUDqF+o7xf9Wg5SEeg9SPM0aktDq12sndhLVTw/RpSPT0A/rUmo3SWkEVtZozNKdqiPq59fYVTndy/wAL8b4wpdkt5L9alFrBxGGw5z9o/wCM0M1Ms8jBn7tTyoznw9FI9uOtXoojb2EkWQbp42JI/Y4/PFUljO5Y2EZt4xgyk4KYI4B+/ij46uVsWfVDkJjgM2NpOQFPG7PmPQDk0PknV0KFGdd5xF03YHmfSptQvbd7fxBkiiYIg3dB6588mgd1P4NjyYBIwkf2mz1BzXSTKKFuLlhLGd4LEEPIg4B+zhfYcKD65NDNWvWtoQyEIwJKbBgLjhgD+6M7M9SzsaguLgmYAiNWTwfq+du0cqvqFHGfNnNCO0l09xNGFwRtQKQcn7OcY9NzZoSkWJFltaS6REntLWVdhRRINwjBPO0eQ46emKP9mdI0qSU3M+n2wjgBmZiGIAUEkkE+uaxmkWj3E+EG4AEk+XAOP5V1d7T6h2K1iV0Bd7V8eXh3H+tV2ySdaMVqEv14C8mQ7CwkWCMhQmSFAUDoAMU3WtASa5Z5JQrtDvQA52kbchvbGeaZauZNBiLoIwJdqEE5+Pr5fhV2afvdNjZblAYpikoLAkbhjPzOKxOTbsJnpNKeC1mKzwxLA4iMksn6vk5GKmttMlYTXFtexT96iliH2qhUjODj5YxSazAw05Y9wRprpF3noOfPyNe0eZLfTUFxHHcFxOQpI42HyNGwFWJHikPMk2HACs/h65x0zjNbewt2e0tIt6lnscbscA7h5/Os87kWu6IRSujK7KOqgjoR544rQ6dw2m5O1JbZ1AB49aWXREBdShFirTLNLI28x7c4AbPWqlnOZYppZZCojxxnyNXNffv0lgiwCjd6QPPnA5rNwXAurgJBwoQEknODmiloZsg7TSb7m3gYHDoz7s++OazMzEjaGLeXtRntT3h1C22sdqw8Y8vFQZUYyHJG7OasiBi2iZYMfIffRC1JZyASMDmqAbbOMDkeXtV+03biRgqwwaYBqb5M3lzgDiZ/+Y01TuTB4xT7tsalcg9DNIMf8ZpdoHIHNUy7FXRo4e1U0SRYsLYlAFLE9cD0xVO61l7u7kuJrWIlxjavlQ+KINHuJIpdoAxigMGLHtPcafA0drb26ozbjkZJNQ6hr93d3Nte7o4pofCoReBnPUUIZOeaTAEbbhnkVAh6LtjfIiK8aO3m4QDNBZ7+NZpR9T795mBRAcnJ6ADzOfKqNxcRpkLGWY4Awckk9AK6d2F7LxaQkWq6lHu1B1/VR4yLYHyz5OfM+XlRjGyFzsJ2ZOh2T3N6qDVLoBp8YxEvURD2Hn6n4UavFSaRY2XvWAysQPA/iP8AU1Df6jhPHcLZxjrswzEfE8fcKEi6lvEYW0T2mntzJM3haX2BPJz69BVksqS4wBGDbthG71MCdLaJUurp/C2CQqD0z5+9NggVLmSTavehCS2cn04z0HT8abpln3JknZcTSJuWM8FF8h/jmpY2DXV3tDnJSMjy/wAefzrLKMv+i20uimLkC5uIcDaqYDnyIABI+80D1CV97IVjCKeQR5bSSf8ArV65nzJcxZVC5faT5npj7+KGXoFzZiZG/WxKN2457xf2W+8EfGtOKNUxJFS0bYl0pbfG6DK43DoME1Rv5SkMygralcqzqwZgM9B6k+Rqyl7MrzboVmjwwP7BK4HGR7+tCr7uXkCwBYpE4w32k8+D0b49RWpMRIE3M5hfdEgQDACD9kj7CZ9edx98VTC9/cqmRhNsfB6YwM/g33Uy6iZLhR3bqjHjcfCB1OD6+por2ds0nZC75U7VwBjrGQOfju++g3ZYa/sToWyBbm6G2EIPix2jI+/H3Vqe0k6y9mtWG5VBgPlkAZFDLeYsoUMBuI4GVLH1PoD6VZ15ZJuzOpRW0TSs8QTu0G4nJGelWVUTPJ2zE2lzZw2e6PZKgKgiNSeT04py2Fkg8MFqu/EoZsqc55DDNCNO5MiSqYO6aMkSZXbjIyPeq2pOZbiULGjw94x70tn5D1z5Vz+JZyLUun2eoC/7mZoEMjq6MGZck9Bk+XtRDT5re10qSBLiDZ4UVBajMZIKEjP7x6+9DZLyO1u5knl2CQE+Ic+xA/nS6DbRGyY28srMzxqTIvI4OSPXnnijRLNA8Md3aSi7eNpI9pDrCqMDjHOKIR2w+o6fGq+IQyhWPrisU07GS5I8TMuB4iGYA+nTNbPTZDJZabuJDFZRjzHB4pWRGavRLBZzPLIXdR41C48OefuoTpTiSaVMKMKMDHOM+WKM626zF4A6rvwhK+fn99CY1ht4xHAMeTts9Tjk+vtRQ34BO0xA1grnhIUAx0JwTQjd4CNvJ6kVPqsxk1S9Od4L7QQeuBjIqmMkNuOcD4VYkBsljZVnTcOcY+NELfkjHBweKExue9jJVlJ6MRxiiMDOWXBXAz4gME0wpqtSz9fuhhdnfyYGOQd586fG+5Ru5Ne1Uf6Rux5i4l/5zVeM44qmXZF0EFdVj5fHljFeVuDVdfEOCOPU1aSBzEGCkg9cUBkMlGJcfwgmqN1cBYpMHAGMk0VuIWe9aNUbG0EkDpxQIW8t7fCxtuZppAibug68n2A5+VRKwmu7K2kOk91qF9bibU3w1vDwTCCOvxPr5VqLcahd3TMJpDOy4ZAcRRf2yOvwH307RdDgtLaG3tI9kMaBDIw/WTHHUnyHnitEI0tYGjhUKSPF7fCr8eCU3voMskYrXZSjs4oVA8Ms+4bpHHVs+Q8qluDFGVmmCvInKKOmc5yR8cfhUcrSd3+r5BGWwcfef8cZqmwAnXen60txuHXPmf8Am+6taxRjpGfm2XtOdpL9jJGA8iuXbOSW4OPwpsIKXlxl8lgkmfUhufwIofJcNZmIRsM71fABIXHQA/Dg+5om7q15DcIT3ci8HphWHIPw4+6smeFFsWANcC297Osi7kDd4oHXHX86rRX0dlKkoijVFUB1cE5B5ZT+Y9KJ9qoWDRXUbYcJ3bHHOM//AJ4rKy3DD/WbsHJI27h7Hn86OKpRGkXNVgjt+7ktT3kM3ijfGSRu5UjpkefrxQK7dySg8KuSTxt5zzxVxL5LWOa2vQXsJSGIjGXiYdHX3GefUUPvIpoJFW4MbQdUeM5Einoy+oP4cirUQHFpXYbpC8YzjPGTnnI+HX4+9GNGKiRknTYcfaAB49T5EZGPXg1UjtiJW3IpOQ3dqwyCPTPoPLzPwq9p8To26HrnG1+ePQ+3GB/Z96ZIjZqbMFQrAq6Meo5x6e4Plipu0CXEnZ64js0IndowoTqctkj7qqWMcqsSI2VmByyjlv7Q+HnQ/wCkjUZrLs/atBKVma7RQFODgKxI+PTmrKuNIpk6AV2jx2stpdv3BVl3974tnPBPtUKWXfWbxQzxNswSWyMny+VJpUSapZzXMcyTO7KJO9PQ54VhU0+kfrGWJImc5BUyED2xnpWJpp0w3exup26PdRNDOHcRd3lk5GeSeelT9m0htYLpLm4VFZt0e0mRjjyPpUlyDCxSK5EaRKPCrA58PvUunSKoCtJC8rdQ0RJzihRLoGtFMkjKJbPuWODIoIfbnOSD5+VE9J1MC8gjiTwp3i/rM5yQentU99BDJIEW+7rcwLBosYTGcfPFNgtYY9Yt3FxgO5IIjPoaDQHIgMNttedbaHk7ixByTQy9le3AlRI/AHOAnUbTzzRARxyZ3X6AK2dmw88+lZ28NuDfxnVeO6l8JRiB58fKio2WKWjDi5V44yQFk2+L3PXNeQliTu98eVWF0q1Jz+k1Pt3JqSPTIFBP6QiY+uwjNWcBeRUtZZYbmMjGFBG1uRg+1EIAAQAaYmnI0q4vYzg+Smr0Vkq7c3SAA8nuzRolmp1Yf6Wvgf8A5mX/AJ2qsBkdOlWtYH+mL8elzMP/AFmqxyvIFZpdhXRe0sb5J48Ah4j1HTB8j5UQjmDWSjKqy5Gc8mhmlv8ArJAOhQ5qysUZQMQSTnp0pRkF5psWqnAVjGoyPOofo1sxd6xf38gykCiFM/vP1+5QR86p6gT9QjIBC90SCfPrR/6KkC9nriQ8B7t93vhVH86u8eNz2TI/abtQEXcVAC8D3+NUWJ3JJOx25wRVuUgQknzGM4oZK7NOwU7Y8fZ3cgjgE+3U11DMtjJ5HaQ5JVACCpGcjz6eppjzqrOI2coqnO0ZZh1Y59M4FKJi+VRSEC7kaRskZ4GfT4VVmlaFQrCMqwwXHGFXrx7moMkMaS5eKQoEYE4JkPQnqR8OlM0q+EUTWd3MxRnYwzMQByfs+3Ofx9aSSV9mGDFgMoNnmfOhOoMtw2WlUuHJEbgDdgc/486oyw5Isi9mr1ZPrtg2chxw4HVXXkZHlWKmCySSRCQrwuxmyQT1OPxoroWrTW1xBDekGCVdrHzjYdMH0AzwfKva9pf+cMbBi0iZkeBftKMfaVfNfh0+FYcUuEnFl8lqzMPGySkbioUYDKMZJ69ecEU21lUxC0vmbudxkikUAtAx67Qf2TjkeflUpAYO5bGFztJwwwPP59KichJ1MIBOQfEDxtGdufPoPvrYiodJatbTKjujYIKOpLq4zjeuf2c5+GPar0ShCpAl27gOOoAGMH3+yffdSWsirCIH/WruICjgoTxkA++7irCIYmjaNVUNjaxPAGeg+dFEbCGkMzSd2JOc5XrkeeM+ntWZ+le4Bt9Dt1IbImmLDnPIX+RrR6YhSZ0O4EgOsmeQw8h6ViPpQn3a/aQAjEFlGMDoCxLH+VXY1bM+Z1EzOnXs1hc99bHqAsiE+GRfQ/yPlR2y1PUL/vWtXtSysMrJgSInoR+18azHGOa8CVdXVmVx0ZTgircnjqa/0ywyuPZ0DdCHkeK1Rm5BYA5IFQPLKfBH3y4x4o3OfyoLYdoJO9U6gHdwMLLGOpxgFlHn7inwSG8gnEIyFKMGWTcSM4I9RXOnhlB7RqjNS6D0MwaRjJFM288hpSUYhSuSD7GrsMpmn0+VcqBO8eDIPTpWPhbCgFpA2TjOa0dtI0lpYNJ1+t8ZHODkVVLQ6Vkk7ukcn+rZifttKOOaxep94V1ErLCYwXUETL1JFaR4YgWaQuWUlucFRWP7RXMVzbuY4Ixh0G6MgqF6gfGjj7HekDwsh6PF/wCetLsmHUx/+ctDF2E48JJ9s/hViCxnmIEVu3PmRgH51pSvopuuy7EsglXPdnPH+tFEIe83gL3Y5/3q17R+zFxdurmVUVTy6gkA+nuaXVdPbSr9IO8EqMgdGxgkZwQfnTyxSUeTWhFmg5cU9mw1xgut6krcEXUv/OaoGQebCj+uXci9pNRjGzuxdOpJ6jJNNknCBQ+MNkZHlXNm6kzVHaA9hd92xlidGDLjrjzq8ZpmhLonhHUhs1Zs5N9wI0JZ2G7ATqMdRxR+CyuJ7bdCsTDGTiQAg46EHBzQTvoLtGWvbsyaXZEMDjvRjPXmtN9FdzG2nXVqWy8UyyBc84dcZHzXFJe2Ba1WOYqHQt/syetBdBvU0vtNaRk7Le4iFu8gXABz4WI/tYHwNX4XxmmSW0dQvZgtmgzzyfc4Pn91CLibflmRpMjG7HAxgceZPXireqMDYwLIG27ypAPQ+nFCUmdy0femNlONp+1jk54rpFKRaEm6EMpJZckAgccYHHlTAAEO+OTJIGdwAwOuSfzqmk7d3GrNFJkoSuC2OM/aqT6wZbFjJwwVmCAYDHPp1PFQaj0koSPvnZmQkykJ5emD/gUMlYzodsY5XkleQTyB/wBanuiEQqEKHbyG5z5k1TM0clwBFMChYb2I2ggDjHnmkYyRQuAqyow7zIbcMHIODR2Rzf6RbzxzCK5tpAsb7sZyQApby5wATx5HrQK7eB0aMElgpU7jUujXsVrcNa3LCSxuEMLIRyqEAZ9x54PPArD5GKnziX45WuLL7TrqB7u5RI9SViPEm0sVGT8+mR19M0NnheKQRlSXzjJYFSvADD+Lg9at32+3Z9O1ZgJYlKxXMgLLIgxs3Y5IwOG6r7ipu8bYlrqsJSUxjEqkMB0Gc9HU7vjVmN6EaoHRW42BXiJZs8k4wTjPxGSav5CQr9plGPCRyDzk/fSrZvudv1ezG1trgEj2U8g8jj0qRY5IpGQyZXG1iFyOgwferkV2W9MTvFcRszBgAuBxk9c+1ct7b3S3fa7VZEO5Em7lD7IoQfka65p8kVgk13vXZBE07deqqW8/LiuDtK0rtK+S8jGRviSSfzrRhWzL5L1R4EZp1MJrw6VqMTJMUgUbwwGGHO4cH76QflTlo1aBbXRahvruJvDcEgHOJFD1fTXbtViVobVhHIJB4WUlvvoP8akH51W/HhLtDetOPTCb6xcurqIbdA32gNx/nVGaOKVQslvbhBzhY8DPr8aaDtXLHA96M6RoOoaliSOPubf/AH0o2g/AdTTR8fHH6BLPkfbBUcaoP1aqueBsUA/LzNaLS9BeQJLf5iRuREftN8fQe1aLTNCtdNwyAy3I6zSDn5Dyq6U5P4mtEMcV0jHlzyekUBCsahEUKq8KF4AFZXt9Coj06cDxh3jPwwCK2jJ1oB20tPrHZ2eTgNaus4z5jOCPjz+FHyI3iZX40qzRbH9oJEXtLq36uUsLuTkP/Efaqr3sbE7rRmZhjPeYOKm7SXDJ2k1dFAIF3JyT/FQi7UXMobeFYHzPyrzUoJuz0bm10GtN1FLbU7edbN0cPtDd57efxrX2/aZpLZTNDAynjEmOccVzO3tjHMjfWUADZ4fkD1+NFbi+hhtLDvZoV4dQ8qkEEN5BevFBRUegxm5dm6XXbU5zYBMnrDLt+YFBe0K6bqSrvlmhIztZgCQfiKDW+opLErLNDhskD7Hn1welPmuzJH3Z8QJ/Y2t/Ojex7NtoepprGiSxCWOS9t0Ak2H7RHRgDzhh19wRQlJsPHgHD5UsCBtHTn061jE1CfRr+11GylEc6MwxIhVXHmjeRBrQX1xFcwR6ppRP1SbK92uGe3fGWjPw4I9QQRWzHl5IFbDEDG1eNGLEgKylm58wSAKRLgyOAW7xgAfDkcDIJHpQa2vpLhSktxKHXohGQMEEH36flVm2uf1BeUPnLbQ3AUdfx6Yq1SQaL7u829gpTLgFEAPlwT7VQVpBJI0uMEZJQjkdM+mKdPfMYlH6uNNx+ycH3z54qrNIHZ2JjC84CrndkdMf4FKwoUYYBEO1CRkgjkE8c1TmthODEQrMeMhiTnd5gfCp23g7cxJsXICc4AGdvw6U2FgUTc+1R5LlW55+7NK9hNBoLvruiPYTTKmrWP2HIBWSMsQoOev8jj1ocL+WENFPB1yzK36socMcgdAfs/jVDT5pNNvba+RYyIQqTRkkhkYHcp+IHXyIFa7U7KPU1LQDvbruhcwnPiu7cYw3/iLypHtWeuEq+g3YNgkJbFoYjs654decYOevTy4qxFBcEoZUaPf9nfIMAZ6Hn260JsgzwEqGTcdwDnPhIz06keRonaxEBvCAdp2DJxkZPA8v61fHZWyTtU6WXYrWZZGQvLbmHC5OGYhQM1xDof511H6VLwwdnNPsiGWa7m75w37kYHPzZvwrlvnWzEqRi8iVuh2aciu8iJGpd3YKqqMkk9AKYOlGOyKxP2n0xrgFoI5TPIAcEqiliPwqxulZnS5Oi/P2I7SQxhjpUjg9RG6uR8RQe706/smxd2F3B7vC2K3kX0y2bzFpdEQQ4woG5G2/FSfyo/afS3ojt3NwL2ABRkGZJVHHTa4FZ15Brfio5Vpuk6hqPNlaySepyFH3k1prDsFfSENf3MFup6rGO9b+ldATtP2M1VszNYuSM7rmwKn+9GcVbh0/srfAGwntkJ6fU9UMZ/uyU68gqfjfhnNM7MaVppDRWxmnXpLP4zn1A6D7qLMNwySSaMHsqdhNpqOqIOoMkKXK/ehqlJoupxnbHqWlzEeU8b27fjxViyoon48/oHMnWoWWiD6brka5/RS3A9bW5SU/HGc1QuJZbc4vdN1G2P8A3tu2PvGavhkj+mOeCa+iFkqrfWSX9nPZy8RzRspb93jIPyIFTDUbGRtouYlbphjtP40l2j3Flcx2ciGWSJkjYMCMkY6/OrW04vZnUZRktGb7TQue0usEA4N1Jg4zxmgbSGJ2hKjvfNWXp6fhRztRatJ2s1rxMo+uSDqcDny8qAmzkWXe7YBYrmVufiea8zez0rX2WSHSFS8aqnkxTH41bt9yx7ZLiJUEY2hiOOTyAeh96z8/1yW5KjJiD92FBJ3Ag846YyKKXMcrXFpa4AWaNFkUj9kEk/0osCTsnWC6aNSFmkIA3bGRucfGkWK5MbFYbneOnC4ol3UFr36WkCxnlvAm3OOnWoJ3DxcHLIN59jjFVci5KijqK3aaLA8zyJMLgqRxnBHHFN7JamINZ/R+oDOn6ke4mCjBV/8AZuPcHj4Gr80rSaGHkbL/AFgZIrKNP3FxDctyYpllPvhs08JU7Ins1msWtxo920Ny+7GSkhbKyr5YPkfX8qcbxJVVmkCqMDxjODj26ijvaspe2aun6yFsy27qM4UjIIz8T+Nc/aTumKhsBT+zx75zWx6Y62aSS5Q7BuxnG0Hjr0OfenrPIGCMY93Tw/D1PJ+FA45gWTaQpHkfv+/FE7WLLrlcvxtjZgP8etFEZbbwk9/s39ft+2BjyxVmMozGMBgzKyDeMADgcnz/AJVQhQllTKbBy2R58ZGc1YRd80jBZDgngZPTJ/oc0SE8lv3sLkmMo3I8RU+IMPDjqOOaOaA0skI05pF+uQu1xp86N4t/iJjHoDtGPcY86E2CiPvFTPl4h1GAByfjTJTlRJFuWfdlZM5IJ58Pvls+xpZRtERpZUi1mJ762iIvY4/88twCgPrJH6c9V+NesW2DDcl/ErPk8dADUKSLrFwL7SmdNXiJkngj8Dz4/wBpGPNv3l6HqPOpbJINUv22SiC+ZsGPkI59VH7DZ8jxUgKzA/Srd/WNftIVUosFmmVz0LsWP8qxePSjvbi7F32u1V0O6NJzCh/hTw/mDQPJ9K3Q6Obl3I8BxRLQSVuryQdYtPu3P/lEfzoYWIHK0R0kkWmuzL4e60yUfHe6J/OhkftZMa9yM9CNPNlBHMLtZw2JHjKspX+EHzp8sFjKxb9JFXbkrNbtx6cgkdMVS5CnI6DIOelMVtyI38IB+Nc6joWT3dv9WZNs9tMrDIaB84+PoaRbqePBSaRcfxZ/OofU+te/OoAKWfaHVLRg1veyoR02nb+WK0Vh9J/aqzAVdTnkXzWR+8B+TZrE9aSmWgHUbX6YdUUj67Yafcepa3VWx8Uwa0Fj9NVoABPplzAB52t46j+6wIrhucV7zpk2iOmfRcX0n9l9SULdyzjPUXdnFP8AiMGrUV52Jvypjl0MOxB6zWjf0zXzWDjrzSq+D4SVPsaZZJIRwi/o7B2ownbbXMlY0N1Id2eCeOo9aAXQ766ffM3dGUlTjwbSAcmtB2hT67r2oXMWZIJZ+8TnbkYHPPzodfGNYNrB+9aPGFGQMHz+6ue37rLK9tArRmaLUbiWeZY4n8KByec44Hw54olPGpSCeVg8Qj2gYJOdx2tkUPiCkzFcq4C5KsfFkE4wePTpRNBFIbO1LHvWhL5XHhwB6/GpJkj1RZjuUluWQSbpCpTGDjjryfjVBnkaZx3ywpC+1g8R8eegU/0zVqKBUuJ2DttVTtwPXk4HyqqO57wQxSTb2xnI+wc5BxmkWywnuZQdBch1cd7uyKzixG4kiiQ7WeRUDAZIJIGcfjRfVkC6fBbxvkK+Wc+YwT/Oq2jRh9Z05QPt3UQH94Vp8bC8r/wpyZFjOg3GkR2Fq1natPIE+28khdnI43c5A+ArK3ehvtLoAUBGBt+4f1roeqrhmKZ3F25bocmgc7oF6MeTuA5z5YNbHEtizHQaYYY0keNuSQfED/jzq9DGxlEOzMZIOHHnyck+1Xy8nfRsGAUDOCOBz5/D8q8YVSNgVImHRceWDj2paGIEm7qNSVGxiFDN0QZGSD74PWrUAywBDhmUKSfCB9nOfbrUU4WOJY8sqSA/Z6jk8HPXkU0M0akBQWXgFuCmScDPnz6+lEBdkTEJG9lAHDMT4iQuRgdTyagVMIuZodpH2RlsgBeR91WTK8kbmQFWJ25z9oLjz+XWkXYCVJARjhu7IHiwQMeg9fI0QHrQNFwP1WSCpHkcdc+RrSW/aS+tbO5u7xopjbQvJ3rxjeyqvHi6k5x8qz8axM3Bbc2Dt6dOmPbnFD+1100PZW4G4lr2ZbcE8ZUeJv8AlHNRRsEnSs5zlnO6Q5dvEx9zyfxpOhp2CeT1pMGtS6Oc9serjGGolYKq9nO1Eo8rWCP+9OP/AG0IPWicI29iu0Enm9xZw/EZdv5UmX4j4l7kZiYL3UhK8YPn7VBF/qV69SDn1p9znuWx6VHa8wHI/wBp/KsJtFz7V7jGfOlbypPhRAJxXjivUh6/GoATilpBXiahDzUlKab50SHaO+f1H30F1q4KyhTEJA6FeTwOaDdxcf7+f+5V7S4G+tqZpm2gdZE44FYqRLbLWjSO0s6sU2oq7SQB7dfOmSAfW7PKln+qyAEHBzhcYqvqMYjvZoskncdu1ODV/T5FnlkVmQPABEjMoG4EDgH7qklZIOtMkivJHeVHjRAsbEooIZSCBg/gc0Jluil+3djc4UZJJwPQ8UbEDKiyOUIcEySAAnIHt5Vn5yWkDbh+sQZCjA6nk02HE8kuKGnNQjZ55XnCFz9n3zk+tEOy6d52o0lf/wCyhPyyf5UO2jGMdKN9h1Ddq7Alv9X3kg48whrvQxrHDijl83OabOhag5VlHJyCcAcjPlQK8BeRUGWA5bJ4GeOfXFFbl23bVYnA+zjcTkZ/6e1UWZu+5TgADA/a8ufWsjOrEGRxKzkSsFTGQoOcn29utSuFaIAHB5ALHkfD0HnzU84C3A74MgY8iNeehHOfSqTElkQojjOWHQEfl50o1iPbI9wzAMI92NpG3Iz1HmaZ3IWTvQCAGOOeM5GMY6GrDbUT9ae9UAAhDz5cA1XUyKjkZwmSdp24GD9n8KBC9GiIiySvgEDGeCp559/l1zUm8TbVXeSq4JHAbODn4VLI4WybhSQFKDb4cY6fj+dVSrqybFG8EFADknI45/xiiKWpYSYx3R2lSPCeoz8enlxWU+keZhPpVkTzFAZ3xjG5zgdP4VrUWveGQGIO44YljnI54Gawnbq4M/azUcE7IWW3XP8AAoH55p4K2V5n7QFXjS16rzCNxzROUBfo/vT0aTVoF+IWJj/Ohp6US1QBPo+sySQJNXlJOOPDEoGfvqrN8S3D8jO2EPf30MWA28lcZx1BqCa0axcwvktw2D5cUo6boyCwOQQfOpb3c11KWHw5zxWI1lQg9MUhwKlx7io2GDRIMwfSmN1qTzpG5qAG+VJzS5rxNQggrx61480hokOu7R6p/eFRyuIGhZmATcwJXnqPSo+7sv8AdW/3/wDWqd1EkksaWyorNuHhPHB4JrCr+xrQQt5I7iVPsrsY+EyAlQfPIqvp8EdvPdygd7LNGCccFcfnmqOoW8ccSNApWUN3bbR9o4ySKnivXiZcweBIeGHXOBmilS0BO2Mvr2R2e3QqsaDJwxIRT5fGqCckt6/lXk8XO3aGbvCufuJ+VSY2/Cu14eBRjzfbOf5OXk+KGGtH9HkXedp0c/Yit5XY4zgbdv5ms4eta/6PICRqs64DbI4AfMZJY4Pl0Fa8j9rZVhVzRo9VmWJ3ZQ4V1yCG8h1A9sVVUiSORmlwoBbxLxkjgUy7V1mVlCOxALMzfaIxnPtUMEpRRIPEBlcM23dzkZH31z2ddEMqTyhu8LKoXOWUMecAjrxmmySLlP1hkAJBzjrweQPn8MVIs+JsjcpUgAgjgcVDHMhyrExsMgtu68EdB6YpQnp5WQBFJkHGJBjBH+OKgkGXd92WzkEpgMvXI8unlVsfV2iy7eHI46BuvNefCBnQuBIQoUgnI6kD0HNQhZPeT28YCvH3aDCgcnH4fGqSkyXEeYyWwAPIA89Ph7+tHYLYNb5iB5XGMAkHqMj50Mu4TbzESImAAMAHBPnx65qAsvaNg6haBmfwyqJAwxnBzn4ACuRXk/1u8ubk/anmkl/vMTXWJGFho1/ebWzDbySqWOfEV2gfea5Ag2oq+gAqzF+mfyHpIUUtepKuMp41276IrW1n7CLHdRpIHvJmKHGMZUdCCD0riB612H6IblZOzEsG7xQTsDn+LDD+dJPaLcXZqr7sL2dvyzNpdsCepFunHzUg1n7v6I9BlUbBLA+OWWeRMn4MGFaXURCI7SacxmOC4Vn3NtAVsqSeRwN1W4IV2p9WknULwDBcMV/MiqnBGi2cxu/oYVgTZapcj0yscv5FTWf1D6Itctye6uLSQeXexyRE/PBH413DMyjabtyw5JniV+PTyqWK5u05XuHHl3bPFn8xS+kmRTPme67B9o7dz/o4TAcZgmR/wyDQa80bU7In65p17BjzeBsffjFfWT3Tuf19m8o9f1coHyODUBm08KQ8Hcbjj/UvGT/d4oekHkj5DJUMVLKGHkePzpMenNfWNzpOhagXWaK2nYdVdo3x8Qwz+NA736M+zV0CyafChPO5I2T8UbH4UHjZOSPmrB54PFJx5EV3W++h3SnZjbXk8J8gtwG/51H50CvPoa1BQTZX7OPIPCG/FGP5UnFoOj2Iv92n90Uy5IjiXu0BBPKoQpOR5H1oZhf3YP7pp7RIzBnWPaB0UHnis/8APk/BHnhXZNazmR8bQroeGZhu58jVC9ll+tmIucMdo46epz8M0tzbxSvFEqxxrjcTyeapWqN9cnyzYQCMDyz1P4fnRx4eU1BhlkUYuRbTxOW6Z6ewpxpyqAOBim+tegUeKo4/K9jD14rof0e25i7OXU4wTNcttH7wRQPzJrnnn8+nrXUezqdx2M0pQoJdDKTnBG5mOfuqvN8TR4qudkV6g8Upjy4G04bIPp7n4UDu40aaRZXCbTh9pPhX296M3ErEKrSKDy4ydvr6eYodMY95Yk7XJwVHOPPnz8qwM6qB4RXdtrd4SoGFIHTNWGhZo8MqbsDdhQARz+dWIoFiKGZIgyrnK8BgcnI/nUzyxhXLlI9pB8a9ff3HNAJUi3RzvEoeVSPAEH7ORnOfLmmKkjJuIddzqF8RIySo4HvirjJyphYFBhiSx6DHI8zz19qbEUlURhQjiTO8tzjkg5+OKgAtC7uYxjxnAPiyrYGK9rcca2STurjuyOc8j1oRHbyhg92RtDDIV9qjOfvPFabTraLU9Int5Mh2UMik54Uf4+NQDAvaa8jufo11PaAk690Gx5KZBkfA1yQ/aNdE7RWr6R2OvUmkjb63JFbRqp9G3sceoArndW4ujLnez1NNOpDVpnEojouu6lojyNpdyYBLgSKVDK2OmQaHeVNoNWFNp2jaH6Q9Smtpba/sdOu4JkMcgKMhYHr0oPaalo0W3u7TWdNYdGsr4OB/wsB+dAzSUjxxZYs8kbq07TmAf5n201iD+HULISL96k0WtO2Gu4Ag1nstqfs7G3Y/fjFcwz7U1lDDDAH4jND0fxjryP1HaLftbrsa7rvso00Z/bsLpZR8utS/9o2nQkDUrDWbD3mtiQPmK4lGndNuiLRN6xsVP4GidtrmsWyhYNWvgPINKXH3Nmh6cl9h9eD7R2a27cdl7/hdWssnjbcLsP4ii1tLpl2Va0ntJfQwXGPyP8q4TJ2iv5gfrsWm3v8A/wBNkhP3rioRd6ZKc3HZ22V/3rK4khP45AouE0FZMb+z6FMcyA7J7pOepYPj7xUZlmVge9gkP/eRY/EGuFW2o2UJ/wA0v+0unH0S4WdR8uM0Xg7UalEo+rdsYmAH2NQsSpPzAob+0MnF9Mqbh7/dXmJYjrk4A4puRTZX7uJ5BnwAnHvXTutnEu9AS5vSl6zQHClj9nrgURt1KxqW+2wDMcdT60DwBOhwOWHXz5rRquQCfOuZ4cVLI5nQ8n2wUUIelRnipWFRtXTZiIZeEYnjjNdkjVrbQdPgQDMdtGBnyOwZ/OuQwQtcXMUK5JlkWMAeeSBXZdcdYhhlIUEr9r04rNnNviLbAM6CUFZAoTdtwvGeODn2qi1phH8Ry43A/s/44+VEhy5UsUjXB9TnqBmoXbcg3FN5JDRkZUY5B+R++sbOiihtUyPujA4GUXJ2tnpxUs5fMUw7thnOHUYU4Hl5D+tPTOAAoUgllfGD8PfkcV5hGVO47BGCuU5Pn1z8BQDZEJJGU75I1VeeRwB7flUm5lWNyp294n6wEfvdfhivCIRq2VEZJPhPn16mp2SIwsA2S00Y3OMZ/Wfd7UAMmubfdFvVldl5fjjkfgemK92cn+p32SO627clz0Y46+1WAwEWYyB4/DyMsOvSo541inZV4VwBkr0PxpgWC/poBhsNPjUfq5b2SQH/AOmMf834VyquzfSNbLqP0fpcKCZ9PljlbJyVB8LZ+TD7q42QKth0ZcvYlJilr1OUCYpuOKfSEcUSDCK8chdxHhzjNKRXvzqEGc0uMUuKSiKepfnSgV7bUIeANKBzSjpS0RWJinLlehpMetPXpRFNDj3qvfZEAA5JYVf+pyeoqOaweSIjIU5zuNJ5HlweNqPY2HxJqacujKGIvqcSA52uGPwrSJju1Pnih0FkYbiR2IJ9R8aIxAiJM4HHqKp8BpJ2W+atoQ1E3Wntj95f7wqM4/eX766NoxUwr2ShE/ajTFI4WXvD6eFS3P3CuiX8qNONyeLPGeM+4+dYjsB3S69JcTSRpHDbucs4GSSB51qLq6hfLG5twh4yZAf51j8iW0dLxI+1siaM5V2ViY8kseVzn1+NelhZJQcHw8MVfqemfhz0p4vYHuGIurcoSGKiUDjpxz19abLeWrEK17bx5/aMq4GT6ef8qz2jYisRGoVWw4ACkMCOAQPu5NRsD9XYliXOcqv9kfL9rFL+kLYqxNxagNk+GVcg7TjJ9eleE9gzIs15CTkMSsygcuOeDx0FAh5kMaMSjls4Cudhxluefar9mMSSpOg4MZ+1kZDnFDGv7Jo2/wA5s13c/wCuBOfF51LDqWmw3DsdQsVUqBtabLNhwevl1qAD8YjVkXCK2Mk46cDH50+NQ4aNyrBhuxu5Y5NDhr+nqqq2rWbRsAwXvxxg5x/6aRNf0dSAutWLgesoBGMdD/w/jUFovz2LX+l6ppdu3ivLd4VYjGXxlcn4gDNcMUEjxKVYdVPkfMffXao+0GiR3MMy6zYrcRAk7pch/h6YI+dcu7Zmw/yo1CXTLqCeyncXEbxNlQXGWX5Nn76si6Kssb2BjSUm5f3h8c14uo6uv31ZyRnpi1400so/bUfOl3KejofnU5IHFi0hpCQDjcAaUD0OfbFHkiUxKWvbefP8adsJ8j9xqckDg2Nr2aeI3/df+4f6UvcyZ4SQ/CNv6VOS/QcX+DPKl61IttIRnZKR/wCG39KcttMekUx+ETf0o81+g4S/CLNOBqZbO4JwLa4J9oW/pUw067A/+Euf/Jf+lHmv0HpyP//Z",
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
  1046866438: { n: 2, mur: "#9a4a36", mat: "brique", t: "#e6e1d8", p: "plat", el: [
    ["bande", 0, 1, 0, 3.55, "#ecebe6", .04, "brique"], ["bande", 0, 1, 0, .72, "#cdc6ba", .07, "pierre"],
    ["porte", .03, .11, 2.3, "pleine", { couleur: "#3b3f44", recul: .5, marches: 1, murNiche: "#e6e4de" }], // la porte reculée au bout nord (relevé des entrées)
    ["vit", .14, .97, .82, 3.0, "film62+noir", "#3b3f44", { meneaux: [.165, .335, .5, .665, .835], vitres: ["film62+aff:nuage5831", "film62", "film62+aff:alarme", "film62", "film62+aff:etoile5831+aff:alarme", "dedans:#cfe2c9+aff:centreEducatifMonk"] }],
    ["bande", 0, 1, 3.05, 3.55, "#e9e8e3", .1],
    ...rangee(4.45, 6.0, [[.04, .14, "noir+voile"], [.38, .47, "noir+voile"], [.56, .65, "noir+venitien30"], [.83, .92, "noir+clim"]], "guil", "#ffffff", { appui: "#e6e1d8" }),
  ] },
  // 5836 boul. Monk, coin nord-est de Jacques-Hertel : 3 étages de brique, linteaux de pierre à clé, chaînes d'angle;
  // au rez, la fenêtre du Centre éducatif, l'entrée reculée beige, le panneau gris foncé avec la porte noire, pis la pharmacie Proximed.
  1046866437: { n: 3, mur: "#8b4836", mat: "brique", t: "#e4dccb", p: "plat", el: [
    ["chaine", 0, 3.75, 10.6, "#d9d2c3"], ["chaine", 1, 3.75, 10.6, "#d9d2c3"],
    ["bande", 0, .335, 0, 3.75, "#ecebe6", .04, "brique"], ["bande", 0, .335, 0, .7, "#bdb6aa", .07, "pierre"],
    ["vit", .07, .196, .78, 2.95, "dedans:#cfe2c9+aff:centreEducatifMonk", "#cfc6ad"],
    ["porte", .2, .33, 2.25, "pleine", { recul: .9, couleur: "#c4b78e", double: true, sol: "#b7b1a6", poignee: "#9a9a9a" }],
    ["bande", .335, .625, 0, 3.75, "#3a3c40", .03], ["porte", .35, .45, 2.2, "pleine", { couleur: "#1f2124", chambranle: "#2a2c30" }],
    ["bande", .62, 1, 0, 3.75, "#2f3135", .03], ["ens", .66, .985, 3.05, 3.62, "Proximed", "#3b3d42", "#ffffff", { boite: true, bord: "#2a2c30" }],
    ["vit", .635, .745, .32, 2.85, "rayons:#ffffff,#2f6fd0,#7cc243,#e8453c+aff:promoProximed", "#1e2023"], ["porte", .75, .81, 2.3, "verre", { cadre: "#1e2023", contenu: "rayons:#ffffff,#2f6fd0,#7cc243" }],
    ["vit", .815, .99, .32, 2.85, "rayons:#ffffff,#2f6fd0,#e8453c,#7cc243", "#1e2023"],
    ...rangee(4.5, 6.1, [[.08, .16, "noir+voile", { clim: true }], [.25, .32, "noir+rideau"], [.6, .69, "noir+voile", { clim: true }], [.78, .88, "noir+voile"]], "guil", "#f4f2ec", { appui: "#e4dccb", linteau: "#e4dccb", cle: true }),
    ["bande", .39, .54, 4.25, 6.4, "#7a5a3c", .04],
    ...rangee(7.6, 9.2, [[.11, .18, "noir+rideau"], [.27, .34, "noir+voile"], [.61, .69, "noir"], [.78, .87, "noir+voile", { clim: true }]], "guil", "#f4f2ec", { appui: "#e4dccb", linteau: "#e4dccb", cle: true }),
    ["porte", .41, .56, 2.1, "vitree", { couleur: "#f4f2ec", double: true, y: 7.4 }],
    ["balcon", .32, .6, 7.25, 1.1, "#9a9690", "#1e2023"],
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
  1046889127: { n: 3, mur: "#55382b", mat: "brique", t: "#dcd6cc", p: "plat", el: [
    ["bande", 0, 1, 0, 3.1, "#3b5fc4", .04], ["bande", 0, 1, 0, .5, "#eceae4", .05], ["bande", 0, 1, 3.1, 3.9, "#efeeea", .06],
    ["porte", .01, .1, 2.5, "verre", { cadre: "#b08a3e", recul: .8, murNiche: "#3f63b8", sol: "#8e8f93" }], // l'entrée vitrée reculée au coin (relevé des entrées)
    ["vit", .13, .33, .65, 2.8, "noir+aff:verbeDeVie", "#2c3f7a"], ["vit", .4, .76, .65, 2.8, "noir+aff:verbeDeVie", "#2c3f7a"],
    ["porte", .86, .95, 2.15, "pleine", { couleur: "#f4f3ef", imposte: .45, contImposte: "noir", chambranle: "#f4f3ef", marches: 1 }],
    ...rangee(4.45, 5.95, [[.14, .23, "noir+voile"], [.37, .46, "noir+voile"], [.6, .69, "noir+rideau"], [.78, .9, "papier"]], "guil", "#f4f3ef"),
    ...rangee(7.45, 8.95, [[.14, .22, "noir+voile"], [.4, .48, "noir+voile"], [.63, .71, "noir+voile"]], "guil", "#f4f3ef"),
  ] },
  // 5831-5837 boul. Monk (au nord du Verbe de Vie) : brique brune, porte blanche à imposte en arc, l'entrée reculée en bois
  // (avec des graffitis), pis le grand local placardé en contreplaqué, le bas en brique peinte blanche.
  // ---- relevés des entrées (déc. 2026), bâtisses qui étaient encore génériques ----
  // 5813 boul. Monk (au nord de Jacques-Hertel), partie sud : brique, bande de pierre au-dessus du rez, la porte vitrée noire du 5813 un peu reculée
  1046889130: { n: 3, mur: "#7a4535", mat: "brique", t: "#dcd6cc", p: "plat", el: [
    ["bande", 0, 1, 2.95, 3.6, "#d9d4c8", .06, "pierre"], ["bande", 0, .97, 0, 2.95, "#d6d7d4", .03],
    // la porte noire du 5821 au bout sud (grande vitre givrée, une marche dans son cadre), pis le local 5819 : deux vitrines sur leur muret
    // de brique pis la porte vitrée au cadre blanc au milieu, avec sa marche de béton (Street View, août 2024)
    ["porte", .035, .165, 2.35, "vitree", { couleur: "#1d1e21", contenu: "film:rgba(226,229,227,.92)", marches: 1 }],
    ["bande", .22, .96, .14, .62, "#8a4a3a", .05, "brique"],
    ["vit", .23, .41, .62, 2.75, "noir", "#f4f3ef"], ["porte", .42, .57, 2.45, "verre", { cadre: "#f4f3ef", marches: 1 }], ["vit", .58, .95, .62, 2.75, "noir", "#f4f3ef"],
    ...rangee(4.3, 5.9, [[.1, .35, "noir+voile"], [.6, .85, "noir"]], "fixe", "#1d1e21"), ...rangee(7.3, 8.9, [[.1, .35, "noir"], [.6, .85, "noir"]], "fixe", "#1d1e21"),
  ] },
  // partie nord du 5813 : les grandes vitres aux rideaux sur leur base de pierre, pis les deux portes noires vitrées côte à côte (une marche)
  1046889131: { n: 3, mur: "#7a4535", mat: "brique", t: "#dcd6cc", p: "plat", el: [
    ["bande", 0, 1, 2.95, 3.6, "#d9d4c8", .06, "pierre"], ["bande", .25, .62, .14, .6, "#d9d4c8", .06, "pierre"],
    // l'entrée du 5813 au bout sud : porte vitrée foncée reculée, au niveau du trottoir, entre le pilier de brique (boîte aux lettres) pis le numéro
    ["porte", .11, .2, 2.35, "verre", { cadre: "#1d1e21", contenu: "noir", recul: .6, sol: "#a9a49c" }],
    ["vit", .26, .61, .6, 2.75, "noir+voile", "#1d1e21", { meneaux: [.33, .66] }],
    // le 5815 pis le 5817 : deux portes noires vitrées sur une seule longue marche de béton
    ["boite", .58, .98, 0, .31, .38, "#c9c4bb"],
    ["porte", .65, .76, 2.3, "verre", { cadre: "#1d1e21", y: .31 }], ["porte", .81, .92, 2.3, "verre", { cadre: "#1d1e21", y: .31 }],
    ...rangee(4.3, 5.9, [[.26, .61, "noir+voile"], [.65, .76, "noir"], [.81, .92, "noir"]], "fixe", "#1d1e21"), ...rangee(7.3, 8.9, [[.26, .61, "noir"], [.65, .76, "noir"], [.81, .92, "noir"]], "fixe", "#1d1e21"),
  ] },
  // la petite maison de brique rouge avec l'escalier extérieur noir jusqu'au balcon du deuxième, la porte du rez en dessous; au nord, la maison en déclin blanc
  1046889132: { n: 2, mur: "#9b3a30", mat: "brique", t: "#e6e1d8", p: "plat", el: [
    // la façade est toute en brique (le déclin crème, c'est la maison d'à côté). La porte du rez (blanche, vitrée) est sous le balcon, sur un palier monté de deux marches avec son garde-corps noir;
    // l'escalier de fer part du trottoir au sud pis monte vers le nord jusqu'au balcon (Street View, août 2024)
    ["boite", .55, .88, 0, .48, 1.1, "#8f5a4a"], ["boite", .72, .88, 0, .31, 1.4, "#bdb8b0"], ["garde", .55, .72, .48, 1.1, "g"],
    ["porte", .58, .7, 2.2, "vitree", { couleur: "#f4f3ef", contenu: "noir", y: .48 }],
    ["vit", .2, .36, 1.0, 2.3, "noir", "#f4f3ef"], ["escalier", .56, -1, 3.3, "#1e2023"], ["balcon", .53, .97, 3.3, 1.2, "#2b2d33", "#1e2023"],
    ["porte", .58, .7, 2.1, "vitree", { couleur: "#f4f3ef", y: 3.4 }],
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
    ["bande", 0, 1, 0, .6, "#eceae4", .05, "brique"], ["bande", 0, 1, 3.2, 3.8, "#d9d5cc", .06],
    ["boite", 0, .27, 0, .31, .4, "#bdb8b0"], // la longue marche de béton devant les deux portes (Street View, août 2024)
    ["porte", .03, .1, 2.2, "pleine", { couleur: "#f4f3ef", imposte: .45, chambranle: "#f4f3ef", y: .31 }],
    ["porte", .13, .25, 2.4, "vitree", { couleur: "#8a6440", recul: .6, contenu: "dedans:#d9cfbf", y: .31 }],
    ["vit", .26, .86, .6, 3.0, "placard", "#7a5c3c", { meneaux: [.33, .66] }], ["bande", .86, 1, .6, 3.2, "#eceae4", .04, "brique"],
    ...rangee(4.45, 5.95, [[.1, .18, "noir+voile"], [.4, .48, "noir"], [.66, .77, "noir+store40"]], "guil", "#f4f3ef"),
    ...rangee(7.45, 8.95, [[.1, .17, "noir+voile"], [.4, .48, "noir"], [.64, .76, "noir+voile"]], "guil", "#f4f3ef"),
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
  // 5975 boul. Monk : la galerie. Un étage tout noir devant, l'auvent noir au-dessus de la porte, le numéro blanc.
  1046862592: { n: 1.3, mur: "#1b1b1d", mat: "uni", t: "#2a2a2c", p: "plat", el: [
    // le 5977 : la porte est reculée d'environ 60 cm sous son auvent noir (photo du trottoir, nov. 2026)
    ["porte", .05, .2, 2.4, "pleine", { couleur: "#2a2a2c", recul: .6, sol: "#3a3a3c" }], ["auvent", .02, .24, 3.0, 3.9, .9, "#151517"], ["ens", .03, .14, 3.95, 4.2, "5977", null, "#ffffff"],
    ["vit", .26, .72, .5, 2.9, "noir+aff:galerie5975", "#111113"],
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
  // la grille pliante, la porte verte, les deux pots de fleurs suspendus pis la bannière rouge d'un courtier au deuxième.
  1046862578: { n: 3, mur: "#d9c49a", mat: "brique", t: "#e8e2d4", p: "plat", el: [
    ["bande", 0, 1, 0, 3.4, "#d9d3c4", .04], ["bande", .17, .98, 2.75, 3.0, "#2f7a4a", .06],
    ["porte", .02, .1, 2.4, "pleine", { couleur: "#2f9a5a", hublot: true }], ["vit", .17, .4, .35, 2.7, "noir+aff:soupeMission", "#2f7a4a"],
    ["porte", .41, .63, 2.5, "verre", { cadre: "#2f7a4a", recul: .5, contenu: "dedans:#d9d3c4+aff:barreaux" }], ["vit", .62, .9, .35, 2.7, "noir+aff:soupeMission+affiches1:#e8453c", "#2f7a4a"],
    ["boite", .2, .24, 3.15, 3.45, .3, "#b8643a"], ["boite", .72, .76, 3.15, 3.45, .3, "#b8643a"],
    ...rangee(4.4, 5.9, [[.25, .33, "noir+voile"], [.72, .8, "noir", { clim: true }]], "guil", "#f4f3ef"), ["vit", .38, .62, 4.4, 5.3, "aff:courtier", "#d8323a", { ep: .03 }],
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
  // Brique rouge, 3 étages : le balcon noir au 2e, le balcon blanc au 3e, les portes blanches.
  1226656391: { n: 3, mur: "#a8483a", mat: "brique", t: "#f2f1ee", p: "plat", R: { el: [
    ["porte", .55, .66, 2.2, "vitree", { couleur: "#f4f3ef", marches: 2 }], ["fen", 0.15, 0.3, 1.0, 2.3, "guil", "#f4f3ef", "noir+voile"], ["fen", 0.75, 0.88, 1.0, 2.3, "guil", "#f4f3ef", "noir+voile"],
    ["balcon", .25, .9, 3.9, 1.2, "#2b2d33", "#1e2023"], ["porte", .35, .46, 2.1, "vitree", { couleur: "#f4f3ef", y: 4.0 }], ["porte", .55, .66, 2.1, "vitree", { couleur: "#f4f3ef", y: 4.0 }], ["fen", 0.08, 0.2, 4.3, 5.7, "guil", "#f4f3ef", "noir+voile"],
    ["balcon", .25, .9, 7.0, 1.2, "#f2f1ee", "#f4f3ef"], ["porte", .35, .46, 2.1, "vitree", { couleur: "#f4f3ef", y: 7.1 }], ["porte", .55, .66, 2.1, "vitree", { couleur: "#f4f3ef", y: 7.1 }], ["fen", 0.08, 0.2, 7.4, 8.8, "guil", "#f4f3ef", "noir"],
  ] } },
  // Brique rouge, 3 étages : l'escalier de fer noir en colimaçon, les portes-fenêtres blanches, les balcons noirs.
  1226656390: { n: 3, mur: "#9e4234", mat: "brique", t: "#f2f1ee", p: "plat", R: { el: [
    ["porte", .12, .26, 2.2, "vitree", { couleur: "#f4f3ef", marches: 2 }], ["fen", 0.7, 0.88, 1.0, 2.3, "guil", "#f4f3ef", "noir+voile"], ["escalier", .62, -1, 3.95, "#1e2023"],
    ["balcon", .05, .95, 3.9, 1.2, "#2b2d33", "#1e2023"], ["porte", .15, .3, 2.2, "vitree", { couleur: "#f4f3ef", y: 4.0, double: true }], ["porte", .5, .65, 2.2, "vitree", { couleur: "#f4f3ef", y: 4.0, double: true }], ["fen", 0.75, 0.9, 4.3, 5.7, "guil", "#f4f3ef", "noir+voile"],
    ["balcon", .05, .95, 7.0, 1.2, "#2b2d33", "#1e2023"], ["porte", .15, .3, 2.2, "vitree", { couleur: "#f4f3ef", y: 7.1, double: true }], ["porte", .5, .65, 2.2, "vitree", { couleur: "#f4f3ef", y: 7.1 }], ["fen", 0.75, 0.9, 7.4, 8.8, "guil", "#f4f3ef", "noir"],
  ] } },
  // Deux maisons d'un même cadastre : à gauche la brique peinte gris pâle avec le balcon pis l'escalier blancs; à droite la brique
  // jaune avec le fronton décoré en haut, les portes de bois vitrées, le balcon pis l'escalier de fer noirs.
  1226656389: { n: 2, mur: "#d9c08a", mat: "brique", t: "#f2f1ee", p: "corniche", R: { el: [
    ["bande", 0, .5, 0, 7.62, "#d8d6d0", .02, "brique"],
    ["porte", .2, .32, 2.2, "vitree", { couleur: "#f4f3ef", marches: 3 }], ["escalier", .4, -1, 3.95, "#f4f3ef"], ["balcon", .05, .48, 3.9, 1.1, "#f2f1ee", "#f4f3ef"], ["porte", .15, .27, 2.1, "vitree", { couleur: "#f4f3ef", y: 4.0 }], ["porte", .32, .44, 2.1, "vitree", { couleur: "#f4f3ef", y: 4.0 }],
    ["porte", .58, .7, 2.3, "vitree", { couleur: "#6b4a34", marches: 3 }], ["fen", 0.78, 0.92, 1.0, 2.4, "guil", "#6b4a34", "noir+rideau"], ["escalier", .95, -1, 3.95, "#1e2023"],
    ["balcon", .53, .97, 3.9, 1.1, "#2b2d33", "#1e2023"], ["porte", .58, .7, 2.2, "vitree", { couleur: "#6b4a34", y: 4.0 }], ["fen", 0.78, 0.92, 4.3, 5.8, "guil", "#6b4a34", "noir+rideau"],
    ["pignon", .62, .88, 7.0, .7, .08, "#a8483a"], ["bande", .52, .98, 6.85, 7.0, "#3f7f5a", .12],
  ] } },
  // Brique rouge, 2 étages : l'escalier pis le balcon de fer noirs.
  1226656388: { n: 2, mur: "#a6463b", mat: "brique", t: "#f2f1ee", p: "corniche", R: { el: [
    ["porte", .1, .22, 2.2, "vitree", { couleur: "#f4f3ef", marches: 2 }], ["fen", 0.4, 0.55, 1.0, 2.4, "guil", "#f4f3ef", "noir+voile"], ["fen", 0.7, 0.85, 1.0, 2.4, "guil", "#f4f3ef", "noir+voile"], ["escalier", .3, -1, 3.95, "#1e2023"],
    ["balcon", .05, .6, 3.9, 1.1, "#2b2d33", "#1e2023"], ["porte", .12, .24, 2.1, "vitree", { couleur: "#f4f3ef", y: 4.0 }], ["porte", .38, .5, 2.1, "vitree", { couleur: "#f4f3ef", y: 4.0 }], ["fen", 0.7, 0.85, 4.3, 5.7, "guil", "#f4f3ef", "noir+voile"],
  ] } },
  // Côté sud (vu de la rue, la gauche = l'est) : le bloc de brique beige à balcons blancs, 3 étages.
  1226656379: { n: 3, mur: "#c9a676", mat: "brique", t: "#f2f1ee", p: "plat", Rsegs: [
    { el: [["fen", 0.2, 0.8, 1.0, 2.4, "guil", "#f4f3ef", "noir+voile"], ["fen", 0.2, 0.8, 4.1, 5.5, "guil", "#f4f3ef", "noir+voile"], ["fen", 0.2, 0.8, 7.2, 8.6, "guil", "#f4f3ef", "noir"]] },
    { el: [["porte", .1, .24, 2.2, "vitree", { couleur: "#f4f3ef", marches: 2 }], ["balcon", .3, .95, .9, 1.2, "#f2f1ee", "#f4f3ef"], ["balcon", .3, .95, 4.0, 1.2, "#f2f1ee", "#f4f3ef"], ["balcon", .3, .95, 7.1, 1.2, "#f2f1ee", "#f4f3ef"],
      ...[1.0, 4.1, 7.2].map((y) => ["fen", .4, .85, y, y + 2.1, "coul", "#f4f3ef", "noir+voile", { appui: false }])] },
  ] },
  // Le duplex de brique rouge avec la tour d'entrée en pierre (bloc de verre en long, porte de bois brune).
  1226656378: { n: 2, mur: "#a8483a", mat: "brique", t: "#f2f1ee", p: "plat", R: { el: [
    ["fen", 0.08, 0.28, 1.0, 2.3, "guil", "#f4f3ef", "noir+rideaux"], ["fen", 0.34, 0.55, 1.0, 2.3, "guil", "#f4f3ef", "noir+voile"], ["fen", 0.08, 0.28, 4.2, 5.6, "guil", "#f4f3ef", "noir+voile"], ["fen", 0.34, 0.55, 4.2, 5.6, "guil", "#f4f3ef", "noir+rideaux"],
    ["fen", .08, .28, .25, .75, "fixe", "#f4f3ef", "noir", { appui: false }], ["fen", .34, .55, .25, .75, "fixe", "#f4f3ef", "noir", { appui: false }],
    ["bande", .62, 1, 0, 7.62, "#cbbfa8", .12, "pierre"], ["vit", .72, .8, 3.2, 6.6, "aff:blocsVerre", "#cbbfa8"], ["porte", .7, .84, 2.2, "pleine", { couleur: "#6b4a34", marches: 1 }],
  ] } },
  // Brique brun foncé, 2 étages : l'escalier blanc, le balcon blanc, la porte blanche sous son petit fronton.
  1226656377: { n: 2, mur: "#6e3a30", mat: "brique", t: "#f2f1ee", p: "plat", R: { el: [
    ["fen", 0.08, 0.24, 1.0, 2.4, "guil", "#f4f3ef", "noir+voile"], ["fen", 0.62, 0.78, 1.0, 2.4, "guil", "#f4f3ef", "noir+voile"], ["porte", .42, .55, 2.2, "vitree", { couleur: "#f4f3ef", marches: 3 }], ["escalier", .85, 1, 3.95, "#f4f3ef"],
    ["balcon", .3, .78, 3.9, 1.2, "#f2f1ee", "#f4f3ef"], ["porte", .44, .56, 2.1, "vitree", { couleur: "#f4f3ef", y: 4.0 }], ["fen", 0.08, 0.24, 4.3, 5.7, "guil", "#f4f3ef", "noir+voile"], ["fen", 0.62, 0.78, 4.3, 5.7, "guil", "#f4f3ef", "noir+voile"],
    ["pignon", .38, .62, 7.0, .8, .1, "#f2f1ee"],
  ] } },
  // Brique rouge, 2 étages : la galerie pis l'escalier de bois brun, le petit fronton blanc en haut.
  1226656376: { n: 2, mur: "#a6463b", mat: "brique", t: "#f2f1ee", p: "plat", R: { el: [
    ["fen", 0.08, 0.24, 1.0, 2.4, "guil", "#f4f3ef", "noir+voile"], ["porte", .35, .47, 2.2, "vitree", { couleur: "#6b4a34", marches: 3 }], ["fen", 0.55, 0.7, 1.0, 2.4, "guil", "#f4f3ef", "noir+voile"], ["escalier", .9, 1, 3.95, "#7a5236"],
    ["balcon", .3, 1, 3.9, 1.3, "#7a5236", "#8a5a3a"], ["porte", .38, .5, 2.1, "vitree", { couleur: "#6b4a34", y: 4.0 }], ["fen", 0.08, 0.24, 4.3, 5.7, "guil", "#f4f3ef", "noir+voile"], ["fen", 0.6, 0.75, 4.3, 5.7, "guil", "#f4f3ef", "noir+voile"],
    ["pignon", .35, .65, 7.0, .8, .1, "#f2f1ee"],
  ] } },
  // Le triplex de brique rouge : les balcons pis les deux escaliers de fer noirs en colimaçon.
  1226656375: { n: 3, mur: "#9e4234", mat: "brique", t: "#f2f1ee", p: "plat", R: { el: [
    ["porte", .3, .42, 2.2, "vitree", { couleur: "#f4f3ef", marches: 2 }], ["fen", 0.55, 0.7, 1.0, 2.4, "guil", "#f4f3ef", "noir+voile"], ["escalier", .15, 1, 3.95, "#1e2023"], ["escalier", .8, -1, 3.95, "#1e2023"],
    ["balcon", .12, .45, 3.9, 1.1, "#2b2d33", "#1e2023"], ["porte", .2, .32, 2.1, "vitree", { couleur: "#f4f3ef", y: 4.0 }], ["fen", 0.55, 0.7, 4.3, 5.7, "guil", "#f4f3ef", "noir+voile"], ["fen", 0.8, 0.92, 4.3, 5.7, "guil", "#f4f3ef", "noir+voile"],
    ["balcon", .5, .82, 7.0, 1.1, "#2b2d33", "#1e2023"], ["porte", .6, .72, 2.1, "vitree", { couleur: "#f4f3ef", y: 7.1 }], ["fen", 0.1, 0.25, 7.4, 8.8, "guil", "#f4f3ef", "noir+voile"], ["fen", 0.3, 0.45, 7.4, 8.8, "guil", "#f4f3ef", "noir"],
  ] } },
  // Brique rouge, 2 étages sous la bordure noire : le balcon noir, la porte blanche, l'escalier de fer noir à droite.
  1226656374: { n: 2, mur: "#a6463b", mat: "brique", t: "#f2f1ee", p: "plat", R: { el: [
    ["fen", 0.1, 0.28, 1.0, 2.4, "guil", "#f4f3ef", "noir+voile"], ["porte", .45, .56, 2.2, "vitree", { couleur: "#f4f3ef", marches: 2 }], ["escalier", .88, -1, 3.95, "#1e2023"],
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
};
