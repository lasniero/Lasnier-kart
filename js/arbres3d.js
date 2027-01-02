// Les arbres réalistes (déc. 2026). Éric : « je veux des arbres reconnaissables pour vrai, de style réel », pas le style cartoon
// du reste du jeu. Chaque arbre de l'inventaire de la Ville (js/arbres.js : la vraie place, la vraie sorte, la vraie grosseur)
// devient un vrai squelette (tronc, charpentières, branches) selon l'architecture de sa sorte, avec l'écorce de sa sorte, pis du
// feuillage en touffes de vraies feuilles de la sorte, dessinées feuille par feuille : l'érable argenté découpé au dos argenté,
// l'érable de Norvège, le frêne pis ses folioles, le févier en dentelle, le chicot pis ses grandes feuilles bleutées, l'orme
// dentelé, le chêne lobé, l'éventail du ginkgo...
// Les touffes sont des cartes transparentes (alphaTest) éclairées comme un volume : la lumière vient du dehors de la couronne
// (le dedans pis le dessous sont plus sombres), pis elles font de l'ombre tachetée par terre (customDepthMaterial).
const Arbres3D = (() => {
  const T = THREE, TUILE = 256, COLS = 8; // l'atlas des feuilles : 8 x 8 tuiles de 256 px, 4 tuiles par sorte de feuille

  // ------------------------------------------------------------------ les couleurs
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const css = (c, a = 1) => `rgba(${Math.round(borne(c[0], 0, 255))},${Math.round(borne(c[1], 0, 255))},${Math.round(borne(c[2], 0, 255))},${a})`;
  const fois = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const vers = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

  // ------------------------------------------------------------------ les contours de feuilles
  // En unités de feuille : le bout du pétiole en (0, 0), la pointe vers +y. Retourne [[x, y], ...].
  // Palmée (les érables) : des lobes qui partent du point J; base = le creux entre les lobes (petit = découpé creux).
  function palmee(R, lobes, base, dents, nd, pointu = 1, J = .16) {
    const pts = [], N = 220;
    for (let i = 0; i <= N; i++) {
      const phi = -Math.PI + (i / N) * TAU; let r = base * (Math.abs(phi) > 2.6 ? .35 + .65 * (Math.PI - Math.abs(phi)) / (Math.PI - 2.6) : 1), lob = 0;
      for (const [a, L, w] of lobes) { const u = (phi - a) / w; if (Math.abs(u) < 1) { const k = Math.pow(Math.cos(u * Math.PI / 2), pointu); const v = base + (L - base) * k; if (v > r) { r = v; lob = k; } } }
      const scie = dents ? 1 + dents * lob * ((((phi * nd) / TAU) % 1 + 1) % 1) : 1; // une scie : chaque dent pointe vers le bout du lobe
      pts.push([Math.sin(phi) * r * scie, J + Math.cos(phi) * r * scie]);
    }
    return pts;
  }
  // Simple (orme, pommetier, lilas, tilleul, ostryer, folioles) : demi-largeur le long de la nervure, des dents sur le bord.
  function simple(W, ventre, bout, dents = 0, nd = 0, asym = 0) {
    const d = [], g = [], N = 64;
    for (let i = 0; i <= N; i++) {
      const y = i / N; let w = W * Math.pow(Math.sin(Math.PI * Math.pow(y, ventre)), bout);
      if (dents) w *= 1 + dents * ((y * nd) % 1) * Math.min(1, y * 5) * Math.min(1, (1 - y) * 8);
      d.push([w * (1 + asym * (1 - y) * (1 - y)), y]); g.push([-w * (1 - asym * (1 - y) * (1 - y)), y + asym * .05 * Math.max(0, .2 - y)]);
    }
    return d.concat(g.reverse());
  }
  // En cœur (le tilleul) : deux oreillettes rondes à la base, la pointe effilée, des petites dents.
  function coeur(W, dents, nd) { // la courbe du cœur, à l'envers : la pointe en haut, l'échancrure en bas où le pétiole s'attache
    const pts = [], N = 160;
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * TAU, x = Math.pow(Math.sin(t), 3), y0 = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16;
      const y = (y0 + .3125) / 1.37 * 1.02, sc = 1 + dents * (((i * nd) / N) % 1) * Math.min(1, Math.abs(y - .02) * 8);
      pts.push([x * W * 1.25 * sc, y * sc]);
    }
    return pts;
  }
  // Lobée (les chênes) : nl lobes de chaque bord; ronds (chêne à gros fruits) ou pointus à soie (chêne rouge).
  function lobee(W, nl, prof, pointu, gros) {
    const d = [], g = [], N = 140;
    for (let i = 0; i <= N; i++) {
      const y = i / N, env = W * Math.pow(Math.sin(Math.PI * Math.pow(y, gros ? .55 : .8)), .8) * (gros ? .75 + .45 * y : 1);
      const ph = y * nl * Math.PI, l = pointu ? Math.pow(Math.abs(Math.sin(ph)), .55) : Math.pow(Math.abs(Math.sin(ph)), 1.6);
      const w = env * (1 - prof * (1 - l) * Math.min(1, y * 6) * Math.min(1, (1 - y) * 4));
      d.push([w, y]); g.push([-w, y]);
    }
    return d.concat(g.reverse());
  }
  // L'éventail du ginkgo : un quart de rond, une encoche au milieu, le bord ondulé.
  function eventail() {
    const pts = [[0, 0]], N = 50;
    for (let i = 0; i <= N; i++) { const a = -.85 + 1.7 * (i / N), r = .62 * (1 - .32 * Math.exp(-((a / .07) ** 2))) * (1 + .03 * Math.sin(a * 23)); pts.push([Math.sin(a) * r, .38 + Math.cos(a) * r * .95]); }
    pts.push([0, .32]); return pts;
  }

  // ------------------------------------------------------------------ peindre une feuille
  // pts : le contour; (X, Y) : où est le bout du pétiole (px); ang : 0 = la pointe vers le haut; L : longueur (px);
  // c : la couleur du dessus; nerv : "palmee", "pennee" ou rien; envers : on voit le dessous (plus pâle, mat).
  function peint(g, pts, X, Y, ang, L, c, nerv, envers, J = .16, lobes = null, R = Math.random) {
    // vue de biais : une feuille est rarement à plat devant nous (raccourcie en travers, un peu cisaillée)
    const fx = .5 + .5 * Math.pow(R(), .6), cis = (R() - .5) * .5;
    g.save(); g.translate(X, Y); g.rotate(ang); g.transform(1, 0, cis * .3, 1, 0, 0); g.scale(L * fx, -L);
    const trace = () => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
    trace();
    g.shadowColor = "rgba(14,26,8,.55)"; g.shadowBlur = Math.max(2, L * .07); g.shadowOffsetX = L * .02; g.shadowOffsetY = L * .035;
    const gr = g.createLinearGradient(-.35, .05, .35, .95), cl = fois(c, envers ? 1.02 : 1.16), cf = fois(c, envers ? .9 : .78);
    gr.addColorStop(0, css(cf)); gr.addColorStop(.45, css(cl)); gr.addColorStop(1, css(vers(cf, cl, .5)));
    g.fillStyle = gr; g.fill();
    g.shadowColor = "rgba(0,0,0,0)"; g.shadowBlur = 0; g.shadowOffsetX = g.shadowOffsetY = 0;
    g.save(); trace(); g.clip(); // la moitié droite un peu plus sombre : la feuille est pliée le long de sa nervure
    g.fillStyle = envers ? "rgba(255,255,255,.07)" : "rgba(10,30,0,.16)"; g.fillRect(0, -1, 2, 3);
    for (let i = 0; i < 7; i++) { // des taches : la lumière pis l'ombre ne sont jamais égales sur une feuille
      const x = (R() - .5) * .6, y = .1 + R() * .8, r = .08 + R() * .2, cl = R() < .5, gr2 = g.createRadialGradient(x, y, 0, x, y, r);
      gr2.addColorStop(0, cl ? "rgba(235,255,180,.16)" : "rgba(5,20,0,.2)"); gr2.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr2; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    const lw = 1 / L;
    g.strokeStyle = css(fois(c, envers ? 1.2 : 1.3), envers ? .5 : .32);
    if (nerv === "palmee" && lobes) { g.lineWidth = 1.3 * lw; for (const [a, Lb] of lobes) { g.beginPath(); g.moveTo(0, J); g.lineTo(Math.sin(a) * Lb * .9, J + Math.cos(a) * Lb * .9); g.stroke(); } }
    else if (nerv === "pennee") {
      g.lineWidth = 1.3 * lw; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, .96); g.stroke(); g.lineWidth = .8 * lw;
      for (let y = .14; y < .9; y += .1) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, y); g.lineTo(s * .3, y + .16); g.stroke(); }
    } else if (nerv === "eventail") { g.lineWidth = .6 * lw; for (let a = -.8; a <= .8; a += .1) { g.beginPath(); g.moveTo(0, .1); g.lineTo(Math.sin(a) * .6, .38 + Math.cos(a) * .58); g.stroke(); } }
    g.restore();
    trace(); g.lineWidth = .8 / L; g.strokeStyle = css(fois(c, .55), .22); g.stroke(); // le bord, à peine
    g.restore();
  }
  const tige = (g, pts, l0, l1, c) => { // un rameau (px), de plus en plus fin
    g.lineCap = "round"; g.lineJoin = "round";
    for (let i = 0; i < pts.length - 1; i++) { g.strokeStyle = c; g.lineWidth = l0 + (l1 - l0) * (i / (pts.length - 1)); g.beginPath(); g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[i + 1][0], pts[i + 1][1]); g.stroke(); }
  };

  // ------------------------------------------------------------------ les sortes de feuilles
  // Chaque sorte : sa couleur (le dessus, le dessous), la grandeur de la feuille sur la tuile, pis comment on fait une feuille
  // (ou une feuille composée au complet). Couleurs d'été, d'après la Ville pis les guides d'arbres du Québec.
  const LOBES_ARG = [[0, 1, .48], [-.8, .88, .43], [.8, .88, .43], [-1.62, .5, .34], [1.62, .5, .34]]; // érable argenté : découpé creux
  const LOBES_NOR = [[0, 1, .78], [-.98, .92, .66], [.98, .92, .66], [-1.95, .56, .48], [1.95, .56, .48]]; // érable de Norvège : large, peu creux
  const LOBES_SUC = [[0, 1, .62], [-.9, .9, .55], [.9, .9, .55], [-1.85, .5, .42], [1.85, .5, .42]];
  const LOBES_FRE = [[0, 1, .6], [-.88, .84, .52], [.88, .84, .52], [-1.75, .4, .38], [1.75, .4, .38]];
  const F = [];
  const sorte = (o) => (F.push(o), F.length - 1);
  const FEUILLES = {
    fevier: sorte({ dessus: ["#7da43a", "#8db347", "#73983a", "#98ba4e"], dessous: "#a7c178", L: [100, 130], compose: "fevier", n: 7 }),
    frene: sorte({ dessus: ["#4d7432", "#567e38", "#466b2d", "#5f8740"], dessous: "#86a066", L: [120, 150], compose: "frene", n: 9 }),
    argente: sorte({ dessus: ["#5f8443", "#688d49", "#58803f", "#729552"], dessous: "#c5d1c0", pEnvers: .17, L: [56, 74], forme: (R) => palmee(R, LOBES_ARG, .15, .12, 40, .78), lobes: LOBES_ARG, nerv: "palmee", n: 19 }),
    norvege: sorte({ dessus: ["#335a25", "#3a6229", "#2e5222", "#42682e"], dessous: "#62804c", L: [60, 80], forme: (R) => palmee(R, LOBES_NOR, .44, .14, 10, .85), lobes: LOBES_NOR, nerv: "palmee", n: 17 }),
    sucre: sorte({ dessus: ["#46702f", "#4e7834", "#416a2b", "#55803a"], dessous: "#7e9a68", L: [56, 74], forme: (R) => palmee(R, LOBES_SUC, .34, .09, 9, 1.1), lobes: LOBES_SUC, nerv: "palmee", n: 17 }),
    freeman: sorte({ dessus: ["#55803c", "#5d8742", "#4f7837", "#668f48"], dessous: "#a9b9a0", pEnvers: .2, L: [54, 70], forme: (R) => palmee(R, LOBES_FRE, .24, .1, 30, .85), lobes: LOBES_FRE, nerv: "palmee", n: 18 }),
    chicot: sorte({ dessus: ["#4d7258", "#557a60", "#476b52", "#5e8268"], dessous: "#8ea596", L: [200, 230], compose: "chicot", n: 3 }),
    ginkgo: sorte({ dessus: ["#7ba43e", "#86ad47", "#72993a", "#90b550"], dessous: "#a3bd72", L: [28, 38], forme: () => eventail(), nerv: "eventail", n: 16, bouquets: true, air: .3 }),
    orme: sorte({ dessus: ["#3e6a2f", "#457233", "#38612a", "#4d7a39"], dessous: "#7b9667", L: [40, 50], forme: () => simple(.3, .78, .85, .12, 16, .12), nerv: "pennee", n: 34, alterne: true }),
    chene: sorte({ dessus: ["#3b5f29", "#43682e", "#365725", "#4b7034"], dessous: "#7c9468", L: [64, 82], forme: (R) => (R() < .5 ? lobee(.34, 4.5, .62, false, true) : lobee(.36, 3.5, .58, true, false)), nerv: "pennee", n: 18, alterne: true }),
    pommetier: sorte({ dessus: ["#4b7a35", "#53813a", "#45712f", "#5c8a42"], dessous: "#86a170", L: [38, 46], forme: () => simple(.3, .85, .9, .06, 22, .04), nerv: "pennee", n: 34, alterne: true }),
    pommetierPourpre: sorte({ dessus: ["#6b3a3e", "#743f40", "#5f3337", "#7f4a46"], dessous: "#8a6262", L: [38, 46], forme: () => simple(.3, .85, .9, .06, 22, .04), nerv: "pennee", n: 34, alterne: true }),
    lilas: sorte({ dessus: ["#355a28", "#3c622c", "#2f5224", "#446a33"], dessous: "#6a845a", L: [48, 58], forme: () => simple(.34, .7, .8, 0, 0, .03), nerv: "pennee", n: 22 }),
    tilleul: sorte({ dessus: ["#4a7531", "#527d36", "#446d2c", "#5b863d"], dessous: "#86a070", L: [44, 54], forme: () => coeur(.42, .05, 34), nerv: "palmee", lobes: [[0, .9], [-1.1, .5], [1.1, .5]], n: 24, alterne: true }),
    ostryer: sorte({ dessus: ["#4f7a37", "#58843d", "#4a7333", "#618c45"], dessous: "#8aa274", L: [38, 46], forme: () => simple(.27, .75, .85, .1, 20, .03), nerv: "pennee", n: 34, alterne: true }),
    // le jardin (déc. 2026, Éric : « je veux toutes ces plantes-là réalistes ») : les tuiles 0 pis 1, des fleurs annuelles en bouquet
    // (pétunias, impatientes) dans leur feuillage; les tuiles 2 pis 3, des touffes de graminées (les brins verts aux bouts paille)
    jardin: sorte({ dessus: ["#4a7a32"], dessous: "#7e9a68", L: [30, 40], n: 0, peintre: (g, R, x0, y0, v) => (v < 2 ? peintFleurs(g, R, x0, y0, v) : peintHerbes(g, R, x0, y0, v)) }),
  };
  // des fleurs en bouquet : des feuilles ovales foncées en dessous, pis des fleurs à cinq pétales de plusieurs couleurs par-dessus
  function peintFleurs(g, R, x0, y0, v) {
    const cx = x0 + TUILE / 2, cy = y0 + TUILE * .56, rr = TUILE * .42, brun = css(rgb("#4f5a32"));
    tige(g, [[cx, y0 + TUILE * .98], [cx + (R() - .5) * 20, cy]], 3, 1.4, brun);
    for (let i = 0; i < 26; i++) { const a = R() * TAU, d = Math.sqrt(R()) * rr * .85, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .8, L = 26 + R() * 16, c = fois(rgb(["#3f6e2c", "#4b7a33", "#5a8a3b"][i % 3]), .75 + R() * .4);
      peint(g, simple(.42, .8, .9, 0, 0, .05), x, y, R() * TAU, L, c, "pennee", false, .16, null, R); }
    const pal = v ? [["#d6287a", "#f05a9a"], ["#7b3fb8", "#a46ad8"], ["#f4f1f6", "#ffffff"]] : [["#e8336a", "#ff7096"], ["#f2f0f4", "#ffffff"], ["#c23bb0", "#e276d2"], ["#ff8a3c", "#ffb070"]];
    for (let i = 0; i < 17; i++) { const a = R() * TAU, d = Math.sqrt(R()) * rr * .78, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .78, r = 9 + R() * 7, [c1, c2] = pal[(R() * pal.length) | 0];
      g.save(); g.translate(x, y); g.rotate(R() * TAU);
      for (let k = 0; k < 5; k++) { g.rotate(TAU / 5); const d2 = g.createRadialGradient(0, -r * .55, 1, 0, -r * .55, r * .7); d2.addColorStop(0, c2); d2.addColorStop(1, c1); g.fillStyle = d2; g.beginPath(); g.ellipse(0, -r * .5, r * .42, r * .55, 0, 0, TAU); g.fill(); }
      g.fillStyle = "#f6e27a"; g.beginPath(); g.arc(0, 0, r * .18, 0, TAU); g.fill(); g.restore(); }
  }
  // une touffe de graminée : des brins fins qui partent du pied pis retombent en fontaine, verts en bas, couleur paille au bout
  function peintHerbes(g, R, x0, y0, v) {
    const bx = x0 + TUILE / 2, by = y0 + TUILE * .99;
    for (let i = 0; i < 46; i++) {
      const a = (R() - .5) * (v === 2 ? 1.5 : 1.1), L = TUILE * (.55 + R() * .4), courbe = (R() - .5) * .9 + Math.sign(a) * .35, w = 2.2 + R() * 1.6;
      const bas = rgb(["#55783a", "#4a6d33", "#62853f"][i % 3]), haut = v === 2 ? rgb(["#c9b77a", "#d8c98a", "#b9a862"][i % 3]) : rgb(["#8aa85a", "#9fb86a", "#7d9a4e"][i % 3]);
      let px = bx + (R() - .5) * 16, py = by; g.lineCap = "round";
      for (let k = 0; k < 8; k++) { const t = k / 8, t2 = (k + 1) / 8, an = a + courbe * t2 * t2, nx = px + Math.sin(an) * L / 8, ny = py - Math.cos(an) * L / 8;
        g.strokeStyle = css(vers(bas, haut, t2 * t2)); g.lineWidth = w * (1 - t * .75); g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); px = nx; py = ny; }
    }
  }

  // Les feuilles composées : le rachis, pis les folioles.
  function composee(g, R, S, X, Y, ang, L, c) {
    g.save(); g.translate(X, Y); g.rotate(ang);
    const col = (k = 1) => fois(c, k * (.92 + R() * .16)), brun = css([92, 84, 58]);
    const rachis = (l, courbe) => { const p = []; for (let i = 0; i <= 6; i++) { const t = i / 6; p.push([courbe * Math.sin(t * Math.PI) * l * .06, -t * l]); } return p; };
    if (S.compose === "frene") { // 7 à 9 folioles opposées, en lance, pis une au bout
      const r = rachis(L, R() - .5); tige(g, r, 2.1, .9, css([104, 112, 70]));
      const n = R() < .5 ? 3 : 4, fol = simple(.2, .8, .9, .03, 26, 0);
      for (let i = 0; i < n; i++) { const t = .3 + (i / n) * .58, y = -t * L, l = L * (.3 - i * .012); for (const s of [-1, 1]) peint(g, fol, 0, y, s * (1.05 - t * .35) + (R() - .5) * .2, l, col(), "pennee", R() < .08, .16, null, R); }
      peint(g, fol, 0, -L * .9, (R() - .5) * .3, L * .3, col(), "pennee", false, .16, null, R);
    } else if (S.compose === "fevier") { // bipennée : 4 à 6 paires de pennes, chacune avec ses petites folioles ovales
      const r = rachis(L, R() - .5); tige(g, r, 1.7, .7, css([118, 128, 74]));
      const fol = simple(.32, .6, .7, 0, 0, 0), np = 4 + ((R() * 2) | 0);
      for (let i = 0; i < np; i++) {
        const t = .14 + (i / np) * .8, y = -t * L, lp = L * (.34 - Math.abs(t - .45) * .2);
        for (const s of [-1, 1]) {
          const a = s * (1.15 - t * .3); g.save(); g.translate(0, y); g.rotate(a); g.strokeStyle = css([118, 128, 74]); g.lineWidth = .7; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -lp); g.stroke();
          const nf = 10; for (let k = 0; k < nf; k++) { const u = .1 + (k / nf) * .88; for (const q of [-1, 1]) peint(g, fol, 0, -u * lp, q * 1.3 + (R() - .5) * .3, L * .062, col(1.02), null, R() < .07, .16, null, R); }
          g.restore();
        }
      }
    } else if (S.compose === "chicot") { // bipennée géante, folioles ovales bleutées, clairsemées
      const r = rachis(L, R() - .5); tige(g, r, 2.6, 1.1, css([110, 118, 88]));
      const fol = simple(.42, .62, .8, 0, 0, 0), np = 3 + ((R() * 2) | 0);
      for (let i = 0; i < np; i++) {
        const t = .2 + (i / np) * .7, y = -t * L, lp = L * (.42 - Math.abs(t - .45) * .3);
        for (const s of [-1, 1]) {
          const a = s * (1.0 - t * .3) + (R() - .5) * .2; g.save(); g.translate(0, y); g.rotate(a); g.strokeStyle = css([110, 118, 88]); g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -lp); g.stroke();
          const nf = 5; for (let k = 0; k < nf; k++) { const u = .16 + (k / nf) * .8; for (const q of [-1, 1]) peint(g, fol, 0, -u * lp, q * 1.1 + (R() - .5) * .3, L * .1, col(), "pennee", R() < .1, .16, null, R); }
          peint(g, fol, 0, -lp * .98, (R() - .5) * .3, L * .1, col(), "pennee", false, .16, null, R);
          g.restore();
        }
      }
    }
    g.restore();
  }

  // Une touffe : un rameau qui part du bas au milieu de la tuile, des pousses de côté, pis les feuilles (les plus en arrière d'abord,
  // plus foncées). Rien dépasse le rond de la tuile (sinon on verrait des bords coupés droits).
  function touffe(g, R, S, x0, y0, variante) {
    const cx = x0 + TUILE / 2, bas = y0 + TUILE * .98, rayon = TUILE * .47, brun = css(rgb("#5e4a3a"));
    const dans = (x, y, m) => Math.hypot(x - cx, y - (y0 + TUILE / 2)) < rayon - m;
    // le rameau principal pis deux ou trois pousses
    const tiges = [], tr = (x, y, a, l, n, larg) => { const p = [[x, y]]; let px = x, py = y, aa = a; for (let i = 0; i < n; i++) { aa += (R() - .5) * .35; px += Math.sin(aa) * l / n; py -= Math.cos(aa) * l / n; p.push([px, py]); } tiges.push({ p, larg }); return p; };
    const main = tr(cx + (R() - .5) * 10, bas, (R() - .5) * .3, TUILE * .74, 6, 3.4);
    const nb = S.compose ? 1 + (variante % 2) : 2 + ((R() * 2) | 0);
    for (let i = 0; i < nb; i++) { const k = 2 + ((R() * 3) | 0), [x, y] = main[k], s = i % 2 ? 1 : -1; tr(x, y, s * (.55 + R() * .45), TUILE * (.28 + R() * .16), 4, 2); }
    for (const t of tiges) tige(g, t.p, t.larg, .8, brun);
    const fe = []; // les feuilles à placer
    if (S.compose) {
      const n = S.n + ((R() * 2) | 0);
      for (let i = 0; i < n; i++) { const t = tiges[i % tiges.length], k = 1 + ((R() * (t.p.length - 1)) | 0), [x, y] = t.p[Math.min(k, t.p.length - 1)]; fe.push({ x, y, a: (R() - .5) * 2.4, L: S.L[0] + R() * (S.L[1] - S.L[0]), z: R() }); }
    } else {
      for (const t of tiges) for (let k = 1; k < t.p.length; k++) {
        const [x, y] = t.p[k], [xa, ya] = t.p[k - 1], dir = Math.atan2(x - xa, -(y - ya));
        const paire = S.alterne ? [k % 2 ? 1 : -1] : [-1, 1], m = S.bouquets ? 3 : 1;
        if (R() < (S.air || .08) || fe.length > S.n * 1.3) continue; // pas tout à fait une feuille à chaque nœud
        for (const s of paire) for (let q = 0; q < m; q++) {
          const a = dir + s * (.7 + R() * .6) + (S.bouquets ? (q - 1.5) * .45 : 0), L = S.L[0] + R() * (S.L[1] - S.L[0]), p = L * (S.bouquets ? .55 : .22);
          fe.push({ x: x + Math.sin(a) * p * .3, y: y - Math.cos(a) * p * .3, a, L, z: R(), pet: p });
        }
      }
      // des feuilles de plus pour remplir, au bout des pousses
      for (let i = 0; fe.length < S.n && i < 60; i++) { const t = tiges[(R() * tiges.length) | 0], [x, y] = t.p[t.p.length - 1 - ((R() * 2) | 0)]; const a = (R() - .5) * 2.2, L = S.L[0] + R() * (S.L[1] - S.L[0]); fe.push({ x, y, a, L, z: R(), pet: L * .2 }); }
    }
    fe.sort((a, b) => a.z - b.z);
    for (const f of fe) {
      // la feuille reste dans le rond : on la raccourcit au besoin
      let L = f.L; const tipx = (l) => f.x + Math.sin(f.a) * l, tipy = (l) => f.y - Math.cos(f.a) * l;
      while (L > f.L * .5 && !(dans(tipx(L * 1.05), tipy(L * 1.05), 4) && dans(tipx(L * .5) + Math.cos(f.a) * L * .35, tipy(L * .5) + Math.sin(f.a) * L * .35, 4) && dans(tipx(L * .5) - Math.cos(f.a) * L * .35, tipy(L * .5) - Math.sin(f.a) * L * .35, 4))) L *= .9;
      const env = R() < (S.pEnvers || .1), base = rgb(S.dessus[(R() * S.dessus.length) | 0]);
      let c = env ? rgb(S.dessous) : fois(base, .7 + .4 * f.z); // en arrière : plus foncé (dans l'ombre des autres)
      if (!env && f.z > .7 && R() < .3) c = vers(c, [205, 220, 120], .22); // au soleil, la lumière passe au travers
      if (f.pet) tige(g, [[f.x - Math.sin(f.a) * f.pet * .3, f.y + Math.cos(f.a) * f.pet * .3], [f.x, f.y]], 1.2, 1, css(fois(base, .7)));
      if (S.compose) composee(g, R, S, f.x, f.y, f.a, L, c);
      else peint(g, S.forme(R), f.x, f.y, f.a, L, c, S.nerv, env, .16, S.lobes, R);
    }
  }

  // ------------------------------------------------------------------ l'atlas des feuilles, avec ses mipmaps
  // Les mipmaps sont faites à la main : à chaque niveau, l'opacité est remontée pour que la touffe couvre autant de place qu'en
  // grand (sinon, de loin, l'alphaTest grignote les feuilles pis les arbres deviennent maigres).
  let _atlas = null;
  function atlasFeuilles() {
    if (_atlas) return _atlas;
    const W = TUILE * COLS, [c, g] = toile(W, W), R = hasard(5150);
    for (let i = 0; i < F.length; i++) for (let v = 0; v < 4; v++) { const k = i * 4 + v, x = (k % COLS) * TUILE, y = ((k / COLS) | 0) * TUILE; g.save(); g.beginPath(); g.rect(x, y, TUILE, TUILE); g.clip(); if (F[i].peintre) F[i].peintre(g, R, x, y, v); else touffe(g, R, F[i], x, y, v); g.restore(); }
    const t = new T.CanvasTexture(c); t.anisotropy = 4;
    try { t.mipmaps = mipmaps(c); t.generateMipmaps = false; } catch (e) { /* pas d'accès aux pixels : on laisse faire la carte graphique */ }
    return (_atlas = t);
  }
  function couverture(d, seuil) { let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] >= seuil) n++; return n / (d.length / 4); }
  function mipmaps(c0) {
    const niveaux = [c0], ref = [];
    const d0 = c0.getContext("2d").getImageData(0, 0, c0.width, c0.height).data, n0 = c0.width / COLS;
    for (let k = 0; k < COLS * COLS; k++) ref.push(couvTuile(d0, c0.width, k, n0));
    let src = c0;
    while (src.width > 1) {
      const w = src.width >> 1, [c, g] = toile(w, w); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(src, 0, 0, w, w);
      const n = w / COLS;
      if (n >= 2) {
        const im = g.getImageData(0, 0, w, w), d = im.data;
        for (let k = 0; k < COLS * COLS; k++) { // la même couverture qu'en grand, tuile par tuile
          if (!ref[k]) continue; let lo = 1, hi = 6;
          for (let it = 0; it < 12; it++) { const m = (lo + hi) / 2; if (couvTuile(d, w, k, n, m) < ref[k]) lo = m; else hi = m; }
          const s = (lo + hi) / 2, x0 = (k % COLS) * n, y0 = ((k / COLS) | 0) * n;
          for (let y = y0; y < y0 + n; y++) for (let x = x0; x < x0 + n; x++) { const i = (y * w + x) * 4 + 3; d[i] = Math.min(255, d[i] * s); }
        }
        g.putImageData(im, 0, 0);
      }
      niveaux.push(c); src = c;
    }
    return niveaux;
  }
  function couvTuile(d, w, k, n, s = 1) {
    const x0 = (k % COLS) * n, y0 = ((k / COLS) | 0) * n; let m = 0;
    for (let y = y0; y < y0 + n; y++) for (let x = x0; x < x0 + n; x++) if (d[(y * w + x) * 4 + 3] * s >= 128) m++;
    return m / (n * n);
  }

  // ------------------------------------------------------------------ les écorces (une bande de 128 x 512 par sorte, qui se répète)
  const ECORCES = ["frene", "argente", "fevier", "orme", "chicot", "chene", "norvege", "lisse"], EW = 128, EH = 512;
  let _ecorce = null;
  function atlasEcorce() {
    if (_ecorce) return _ecorce;
    const [c, g] = toile(EW * (ECORCES.length+2), EH), R = hasard(2512);
    ECORCES.forEach((nom, i) => { g.save(); g.beginPath(); g.rect(i * EW, 0, EW, EH); g.clip(); g.translate(i * EW, 0); ecorce(g, R, nom); g.restore(); });
    // Deux bandes réservées aux érables de Norvège adultes de Denonville.
    // Le relief est peint une seule fois dans l’atlas, sans matériau supplémentaire.
    const x0=EW*ECORCES.length, w=2*EW, grain=hasard(64593);
    const pixels=g.createImageData(w,EH);
    for(let y=0;y<EH;y++) for(let x=0;x<w;x++){
      const a=TAU*x/w, b=TAU*y/EH;
      const fil=a+.031*Math.sin(3*b+5*a)+.012*Math.sin(9*b+11*a)+.004*Math.sin(29*b+7*a);
      const large=Math.sin(22*fil+.7*Math.cos(5*b+6*a)), fin=Math.sin(58*fil+Math.sin(7*b+9*a));
      const creux=Math.max(0,large*.79+fin*.28+.14*Math.sin(8*b+3*a));
      const noeud=Math.hypot(17*Math.sin((a-2.3)*.5),9*Math.sin((b-3.7)*.5));
      const plaque=Math.sin(83*fil+17*b+2*Math.sin(19*b+6*a))+
        2.8*Math.cos(14*noeud)*Math.exp(-noeud*1.6);
      const ecaille=Math.sin(93*fil+35*b+2.2*Math.cos(45*fil-7*b));
      const l=87+15*Math.cos(22*fil)+18*Math.cos(58*fil)-72*creux**3+78*(grain()-.5)+15*plaque+14*ecaille;
      const i=4*(y*w+x);
      pixels.data[i]=l*1.08; pixels.data[i+1]=l; pixels.data[i+2]=l*.93; pixels.data[i+3]=255;
    }
    g.putImageData(pixels,x0,0);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4;
    return (_ecorce = t);
  }
  // dessine en se répétant : ce qui dépasse d'un bord revient de l'autre (pas de couture autour du tronc ni le long)
  function partout(f) { for (const dx of [-EW, 0, EW]) for (const dy of [-EH, 0, EH]) f(dx, dy); }
  function ecorce(g, R, nom) {
    const P = { frene: ["#7f7a70", "#4a463f", "#9a958a"], argente: ["#8e8b85", "#58554f", "#b3b0aa"], fevier: ["#4e4740", "#2c2723", "#6d655c"], orme: ["#635c55", "#36312c", "#7f776e"],
      chicot: ["#6a6157", "#3b342e", "#8a8075"], chene: ["#5f5b55", "#34312d", "#7f7a73"], norvege: ["#6b645c", "#3d3832", "#857d73"], lisse: ["#6e5a4d", "#4a3a31", "#8a7464"] }[nom].map(rgb);
    g.fillStyle = css(P[0]); g.fillRect(0, 0, EW, EH);
    for (let i = 0; i < 900; i++) { const x = R() * EW, y = R() * EH, k = .85 + R() * .3, w = 1 + R() * 3, h = 2 + R() * 8; partout((dx, dy) => { g.fillStyle = css(fois(P[0], k), .35); g.fillRect(x + dx, y + dy, w, h); }); } // le grain
    if (nom === "frene" || nom === "orme" || nom === "norvege") { // fissures effilées irrégulières et crêtes éclairées
      for(let i=0;i<86;i++){
        const x=R()*EW,y=R()*EH,h=17+R()*76,w=(nom==="orme"?3:2)*(.45+R());
        const pts=Array.from({length:9},(_,j)=>[x+(R()-.5)*4+Math.sin(i+j*.6)*3,y+j*h/8]);
        partout((dx,dy)=>{
          for(const side of [-1,1]){
            g.beginPath();
            pts.forEach(([a,b],j)=>g.lineTo(a+dx+side*w*Math.sin(j*Math.PI/8),b+dy));
            for(let j=7;j>=0;j--) g.lineTo(pts[j][0]+dx,pts[j][1]+dy);
            g.fillStyle=css(side<0?P[2]:P[1],side<0?.53:.74);g.fill();
          }
        });
      }
    } else if (nom === "argente" || nom === "fevier" || nom === "chicot") { // de longues plaques (argenté, févier) ou des écailles (chicot)
      const hp = nom === "chicot" ? [18, 40] : nom === "fevier" ? [50, 120] : [70, 170], wp = nom === "chicot" ? [10, 18] : [8, 16];
      for (let i = 0; i < (nom === "chicot" ? 70 : 34); i++) {
        const x = R() * EW, y = R() * EH, h = hp[0] + R() * (hp[1] - hp[0]), w = wp[0] + R() * (wp[1] - wp[0]), k = .9 + R() * .2, rot = (R() - .5) * .15;
        partout((dx, dy) => { g.fillStyle = css(fois(P[2], k), .9); g.beginPath(); g.ellipse(x + dx, y + dy, w / 2, h / 2, rot, 0, TAU); g.fill();
          g.strokeStyle = css(P[1], .9); g.lineWidth = 2.2; g.beginPath(); g.ellipse(x + dx + 1.5, y + dy + 2, w / 2, h / 2, rot, -.3, Math.PI * .75); g.stroke(); });
      }
      for (let i = 0; i < 14; i++) { const x = R() * EW, lw = 1.5 + R() * 1.5, j = []; for (let y = 0; y <= EH; y += 16) j.push((R() - .5) * 4); j[j.length - 1] = j[0];
        partout((dx, dy) => { g.strokeStyle = css(P[1], .8); g.lineWidth = lw; g.beginPath(); j.forEach((e, i) => (i ? g.lineTo(x + dx + e, i * 16 + dy) : g.moveTo(x + dx + e, dy))); g.stroke(); }); }
    } else if (nom === "chene") { // des blocs, des sillons profonds
      for (let k = 0; k < 7; k++) { const x0 = (k + .5) * EW / 7, lw = 4 + R() * 2, j = []; for (let y = -16; y <= EH + 16; y += 8) j.push([y, (R() - .5) * 6]);
        partout((dx, dy) => { g.strokeStyle = css(P[1], .95); g.lineWidth = lw; g.beginPath(); j.forEach(([y, e], i) => (i ? g.lineTo(x0 + e + dx, y + dy) : g.moveTo(x0 + e + dx, y + dy))); g.stroke(); }); }
      for (let i = 0; i < 60; i++) { const x = R() * EW, y = R() * EH, e = (R() - .5) * 4; partout((dx, dy) => { g.strokeStyle = css(P[1], .85); g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + dx - 7, y + dy); g.lineTo(x + dx + 7, y + dy + e); g.stroke(); }); }
    } else { // lisse : une écorce de jeune arbre, avec des lenticelles couchées
      for (let i = 0; i < 160; i++) { const x = R() * EW, y = R() * EH, w = 4 + R() * 7; partout((dx, dy) => { g.fillStyle = css(P[2], .7); g.fillRect(x + dx, y + dy, w, 1.6); }); }
      for (let i = 0; i < 10; i++) { const x = R() * EW, e = (R() - .5) * 6; partout((dx, dy) => { g.strokeStyle = css(P[1], .35); g.lineWidth = 2; g.beginPath(); g.moveTo(x + dx, dy); g.lineTo(x + dx + e, dy + EH); g.stroke(); }); }
    }
  }

  // ------------------------------------------------------------------ l'architecture de chaque sorte
  // f : la feuille; ec : l'écorce; forme : l'enveloppe de la couronne; fleche : le tronc monte jusqu'en haut (sinon il se sépare en
  // charpentières); ch : [nombre de charpentières, angle avec la verticale (°)]; b2, b3 : les branches pis les rameaux [nombre, angle];
  // courbe : les branches remontent (> 0) ou retombent au bout (< 0); tord : le croche; dens : le feuillage; carte : une touffe (m).
  const E = {
    fevier: { f: FEUILLES.fevier, ec: 2, forme: "etale", fleche: false, ch: [5, 56], b2: [5, 48], b3: [4, 45], courbe: .05, tord: .25, dens: .75, carte: .62 },
    frene: { f: FEUILLES.frene, ec: 0, forme: "ovale", fleche: false, ch: [5, 36], b2: [4, 42], b3: [3, 40], courbe: .3, tord: .22, dens: 1.15, carte: .62 },
    argente: { f: FEUILLES.argente, ec: 1, forme: "vase", fleche: false, ch: [4, 28], b2: [5, 40], b3: [4, 45], courbe: -.25, tord: .22, dens: .78, carte: .58 },
    argentePyr: { f: FEUILLES.argente, ec: 1, forme: "colonne", fleche: true, ch: [9, 22], b2: [4, 30], b3: [3, 32], courbe: .45, tord: .18, dens: .85, carte: .52 },
    norvege: { f: FEUILLES.norvege, ec: 6, forme: "rond", fleche: false, ch: [5, 50], b2: [5, 46], b3: [4, 45], courbe: .1, tord: .2, dens: 1.25, carte: .64 },
    sucre: { f: FEUILLES.sucre, ec: 6, forme: "ovale", fleche: true, ch: [7, 45], b2: [4, 42], b3: [4, 42], courbe: .2, tord: .2, dens: 1.1, carte: .6 },
    colonne: { f: FEUILLES.norvege, ec: 6, forme: "colonne", fleche: true, ch: [9, 18], b2: [3, 26], b3: [3, 30], courbe: .55, tord: .15, dens: 1.2, carte: .55 },
    freeman: { f: FEUILLES.freeman, ec: 1, forme: "ovale", fleche: true, ch: [7, 34], b2: [4, 38], b3: [3, 40], courbe: .3, tord: .2, dens: .9, carte: .55 },
    chicot: { f: FEUILLES.chicot, ec: 4, forme: "ovale", fleche: false, ch: [3, 32], b2: [3, 40], b3: [2, 36], courbe: .3, tord: .32, dens: .8, carte: 1.05 },
    ginkgo: { f: FEUILLES.ginkgo, ec: 5, forme: "pyramide", fleche: true, ch: [8, 52], b2: [3, 45], b3: [2, 40], courbe: .2, tord: .35, dens: .8, carte: .42 },
    orme: { f: FEUILLES.orme, ec: 3, forme: "vase", fleche: false, ch: [5, 27], b2: [5, 36], b3: [4, 40], courbe: -.35, tord: .2, dens: 1.0, carte: .5 },
    chene: { f: FEUILLES.chene, ec: 5, forme: "etale", fleche: false, ch: [5, 62], b2: [4, 52], b3: [3, 50], courbe: -.05, tord: .55, dens: .95, carte: .66 },
    pommetier: { f: FEUILLES.pommetier, ec: 7, forme: "rond", fleche: false, ch: [5, 52], b2: [4, 50], b3: [3, 45], courbe: .15, tord: .45, dens: 1.0, carte: .42 },
    pommetierPourpre: { f: FEUILLES.pommetierPourpre, ec: 7, forme: "rond", fleche: false, ch: [5, 52], b2: [4, 50], b3: [3, 45], courbe: .15, tord: .45, dens: 1.0, carte: .42 },
    lilas: { f: FEUILLES.lilas, ec: 7, forme: "ovale", fleche: false, ch: [5, 40], b2: [4, 45], b3: [3, 42], courbe: .2, tord: .35, dens: 1.05, carte: .48 },
    tilleul: { f: FEUILLES.tilleul, ec: 6, forme: "pyramide", fleche: true, ch: [9, 55], b2: [4, 46], b3: [3, 42], courbe: .15, tord: .2, dens: 1.2, carte: .5 },
    ostryer: { f: FEUILLES.ostryer, ec: 7, forme: "ovale", fleche: true, ch: [7, 48], b2: [4, 44], b3: [3, 42], courbe: .1, tord: .3, dens: 1.0, carte: .42 },
  };
  // L'enveloppe de la couronne : le rayon permis (fraction de la demi-largeur) à la hauteur t (0 = le bas de la couronne, 1 = le haut).
  const ENV = {
    rond: (t) => Math.sqrt(Math.max(0, 1 - ((t - .46) / .56) ** 2)),
    ovale: (t) => Math.sqrt(Math.max(0, 1 - ((t - .44) / .58) ** 2)),
    vase: (t) => (t < .74 ? .16 + .84 * Math.pow(t / .74, .8) : Math.sqrt(Math.max(0, 1 - ((t - .74) / .28) ** 2))),
    etale: (t) => Math.sqrt(Math.max(0, 1 - ((t - .36) / .66) ** 2)) * (t > .75 ? Math.max(0, 1 - (t - .75) / .3) ** .5 : 1),
    pyramide: (t) => (t < .18 ? .55 + 2.5 * t : Math.max(0, (1 - t) / .82)) ** .9,
    colonne: (t) => .95 * Math.pow(Math.max(0, 1 - Math.abs((t - .5) / .52) ** 6), .5),
  };

  // ------------------------------------------------------------------ un arbre
  const v3 = (x, y, z) => [x, y, z], ad = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const crx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // tourne d de l'angle a autour d'un axe perpendiculaire choisi par roul (l'angle autour de d)
  function devie(d, a, roul) {
    const ref = Math.abs(d[1]) < .95 ? [0, 1, 0] : [1, 0, 0], u = nrm(crx(d, ref)), w = crx(d, u), ax = ad(fois(u, Math.cos(roul)), w, Math.sin(roul));
    return nrm(ad(fois(d, Math.cos(a)), ax, Math.sin(a)));
  }

  // L'arbre au complet, dans son repère (le pied en 0, 0, 0). h : la hauteur, cd : la largeur de la couronne, d : le DHP (cm),
  // cr : la part de la hauteur qui est en feuilles. Retourne { bois: [branches], cartes: [touffes] }.
  function squelette(nom, h, cd, d, cr, R, den = false) {
    // Les ramifications du témoin restent dans la couronne mesurée.
    const adulte=den && d>=23 && h>=7;
    const S = E[nom] || E.frene, H = h, Wd = cd / 2, hb = Math.max(H > 4.5 ? 2.3 : 1.8, H * (1 - cr)), hc = H - hb, r0 = Math.max(.012, d / 200); // (assez haut pour passer dessous sur le trottoir)
    const ph = [R() * TAU, R() * TAU, R() * TAU], bo = [.1 + R() * .08, .06 + R() * .06, .1 + R() * .1], env0 = ENV[S.forme];
    const bosse = (a, t) => 1 + bo[0] * Math.sin(3 * a + ph[0]) + bo[1] * Math.sin(5 * a + ph[1] + t * 4) + bo[2] * Math.sin(t * 7 + ph[2]) * .5; // les bosses de la couronne
    const env = (t, a = 0) => env0(t) * bosse(a, t);
    const dedans = (p) => { const t = (p[1] - hb) / hc; if (t > 1.02) return false; const a = Math.atan2(p[2], p[0]), rm = Wd * (t < 0 ? (adulte ? Math.max(.31,env(0,a)) : env(0, a) * Math.max(0, 1 + t * 3)) : env(t, a)); return Math.hypot(p[0], p[2]) <= rm + .05; };
    const jusquau = (p, dir, max) => { let l = 0; const pas = .2; while (l < max) { if (!dedans(ad(p, dir, l + pas))) break; l += pas; } return l; };
    const bois = [], tips = [];
    // une branche : une suite de points qui suit sa direction en se courbant, pis ses enfants
    function branche(p0, dir, L, rb, niv, opp) {
      const seg = borne(L / 6, .18, .7), n = Math.max(2, Math.round(L / seg)), pts = [p0], rad = [rb]; let p = p0, dd = dir;
      for (let i = 1; i <= n; i++) {
        const t = i / n, hor = nrm([p[0] + 1e-4, 0, p[2]]);
        dd = nrm(ad(ad(ad(dd, [0, 1, 0], S.courbe * .35 * seg * (S.courbe < 0 ? t * t * 2 : 1)), [(R() - .5), (R() - .5) * .6, (R() - .5)], S.tord * seg * 1.6), hor, .06 * seg));
        let q = ad(p, dd, L / n);
        if (!dedans(q) && niv > 0 && !(adulte && q[1]<hb)) { const rr = Math.hypot(q[0], q[2]), t2 = (q[1] - hb) / hc, rm = Wd * env(borne(t2, 0, 1), Math.atan2(q[2], q[0])); if (rr > rm && rr > 1e-3) { q = [q[0] * rm / rr, q[1], q[2] * rm / rr]; } if (q[1] > H) q[1] = H; dd = nrm([q[0] - p[0], q[1] - p[1], q[2] - p[2]]); }
        pts.push(q); rad.push(rb * (1 - t * (niv === 0 ? .55 : .8))); p = q;
      }
      bois.push({ pts, rad, niv });
      if (niv >= 2) tips.push({ pts, niv, L });
      if (niv >= 3) return;
      const [nk, ak] = niv === 0 ? [0, 0] : niv === 1 ? S.b2 : S.b3;
      const nEnf = Math.max(1, Math.round(nk * borne(L / (niv === 1 ? 4 : 1.6), .5, 1.6)));
      for (let k = 0; k < nEnf; k++) {
        const t = .28 + .66 * ((k + .5 + (R() - .5) * .4) / nEnf), i = Math.min(pts.length - 2, Math.floor(t * (pts.length - 1))), a = pts[i], b = pts[i + 1], dpar = nrm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
        const out = nrm([a[0] + 1e-4, 0, a[2]]), roul = opp ? (k % 2) * Math.PI + (k >> 1) * 1.57 : k * 2.4 + R() * .6;
        let dk = devie(dpar, (ak + (R() - .5) * 18) * Math.PI / 180, roul); dk = nrm(ad(dk, out, .35));
        const Lk = Math.min(L * (1 - t) * (niv === 1 ? .85 : .75) + .4, jusquau(a, dk, L)), rk = rb * (1 - t * .7) * .55;
        if (Lk > .25) branche(a, dk, Lk, Math.max(.006, rk), niv + 1, opp);
      }
    }
    const opp = S.f === FEUILLES.argente || S.f === FEUILLES.norvege || S.f === FEUILLES.sucre || S.f === FEUILLES.freeman || S.f === FEUILLES.frene || S.f === FEUILLES.lilas;
    // le tronc
    const fourche = S.fleche ? H * .94 : hb + hc * (.1 + R() * .08), base = [[0, 0, 0], [0, .35, 0]], penche = [(R() - .5) * .04, 1, (R() - .5) * .04];
    let tp = [0, .35, 0]; const tPts = [[0, 0, 0], tp], tRad = [r0 * 1.32, r0 * 1.08];
    const nT = Math.max(3, Math.round(fourche / .7));
    for (let i = 1; i <= nT; i++) { const t = i / nT; tp = ad(tp, nrm(ad(penche, [(R() - .5) * .1, 0, (R() - .5) * .1])), (fourche - .35) / nT); tPts.push(tp); tRad.push(r0 * (1 - t * (S.fleche ? .85 : .3))); }
    bois.push({ pts: tPts, rad: tRad, niv: 0 });
    // les charpentières
    const [nc, ac] = S.ch, nch = Math.max(2, Math.round(nc * borne(cd / 7, .6, 1.25)));
    for (let k = 0; k < nch; k++) {
      let y, origine, rb;
      if (S.fleche) { y = hb + (fourche - hb) * (k + .5) / nch * .92; const i = Math.min(tPts.length - 1, Math.round((y / fourche) * (tPts.length - 1))); origine = tPts[i]; rb = tRad[i] * .55; }
      else { const leader = k < Math.min(3, nch - 1); origine = adulte ?
        tPts[Math.max(2,tPts.length-1-Math.round((tPts.length-2)*.48*k/Math.max(1,nch-1)))] : leader ? tPts[tPts.length - 1] : tPts[Math.max(1, tPts.length - 2 - (k % 2))]; rb = tRad[tRad.length - 1] * (leader ? .8 : .58); }
      const az = k * 2.39996 + R() * .5, el = (ac + (R() - .5) * 14) * Math.PI / 180 * (S.fleche ? 1 - .45 * (k / nch) : 1);
      const dir = nrm([Math.sin(el) * Math.cos(az), Math.cos(el), Math.sin(el) * Math.sin(az)]);
      // Au-dessous de la couronne, partir de la fourche et remonter vers le feuillage.
      const departBas=adulte && origine[1]<hb;
      if(departBas) {
        const angle=.34+.12*(k%3);
        dir[0]=Math.cos(az)*Math.sin(angle);dir[1]=Math.cos(angle);dir[2]=Math.sin(az)*Math.sin(angle);
      }
      const L = Math.max(H<4?.28:.8, jusquau(origine, dir, 30) * (.88 + R() * .1));
      branche(origine, dir, L, rb, 1, opp);
    }
    if (S.fleche) { const top = tPts[tPts.length - 1]; branche(top, [0, 1, 0], Math.max(.5, H - top[1]), tRad[tRad.length - 1], 1, opp); } // la flèche
    // Prolonger le dernier anneau jusque dans la première charpentière.
    // La section se resserre dans le bois au lieu de finir à plat à la fourche.
    if(adulte && !S.fleche && bois[1]?.pts[0]===tPts[tPts.length-1]){
      const suite=bois[1];
      tPts.push(suite.pts[1]);
      tRad.push(suite.rad[1]*.72);
    }
    // les touffes, le long des rameaux pis des bouts de branches, proportionnelles à la longueur
    const cartes = [], s = S.carte * (H<4?.65:1.4) * borne(Math.sqrt(H / 10), .7, 1.15), aire = Math.PI * cd * hc * .82, N = Math.round(aire / (s * s) * S.dens * 5.2);
    let Ltot = 0; const segs = [];
    for (const b of tips) for (let i = 1; i < b.pts.length; i++) { const t = i / (b.pts.length - 1); if (t < .3) continue; const l = Math.hypot(...[0, 1, 2].map((j) => b.pts[i][j] - b.pts[i - 1][j])) * (b.niv === 3 ? 1.3 : 1); segs.push([b.pts[i - 1], b.pts[i], Ltot += l]); }
    const ctr = [0, hb + hc * .5, 0];
    for (let k = 0; k < N && segs.length; k++) {
      const u = R() * Ltot; let lo = 0, hi = segs.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (segs[m][2] < u) lo = m + 1; else hi = m; }
      const [a, b] = segs[lo], t = R(), p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], db = nrm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
      const out = nrm([p[0] - ctr[0], (p[1] - ctr[1]) * .6, p[2] - ctr[2]]);
      const off = ad(nrm([R() - .5, R() - .5, R() - .5]), out, .7);
      cartes.push({ p: ad(p, nrm(off), s * (den ? .045 : .18) * R()), db, out });
    }
    // pis des touffes partout dans le tiers du dehors de la couronne, pour que la silhouette soit pleine (comme un vrai arbre vu de la rue)
    const debutLibre=cartes.length, Ns = Math.round(N * .22);
    for (let k = 0; k < Ns; k++) {
      const t = Math.pow(R(), .85), y = hb + hc * t, a = R() * TAU, rm = Wd * env(t, a), rr = rm * (.5 + .36 * Math.sqrt(R()));
      if (rm < .2) continue; const p = [Math.cos(a) * rr, y, Math.sin(a) * rr], out = nrm([p[0], (p[1] - ctr[1]) * .6, p[2]]);
      cartes.push({ p, db: nrm(ad(out, [0, 1, 0], .5)), out });
    }
    const coeur = [], Nc = Math.round(aire / 6 * S.dens);
    for (let k = 0; k < Nc; k++) {
      const t = .12 + .76 * R(), y = hb + hc * t, a = R() * TAU, rm = Wd * env(t, a), rr = rm * (.2 + .5 * R());
      if (rm < .3) continue; const p = [Math.cos(a) * rr, y, Math.sin(a) * rr], out = nrm([p[0], (p[1] - ctr[1]) * .6, p[2]]);
      coeur.push({ p, db: nrm(ad(out, [0, 1, 0], .8)), out, gros: borne(rm * .55, 1.2, 2.8) });
    }
    // Les touffes de remplissage restent sur les rameaux. Conserver les tirages
    // et le nombre de cartes pour garder la même silhouette entre deux chargements.
    if (den && segs.length) {
      const fixe = (c,i) => {
        const [a,b]=segs[Math.floor(((i*.754877666+.13)%1)*segs.length)];
        const t=.18+.68*((i*.618034)%1);
        const ancre=a.map((x,j)=>x+t*(b[j]-x));
        c.p=ancre.map((x,j)=>x+(c.p[j]-x)*(H<4 ? .24 : .045));
        c.db=nrm(b.map((x,j)=>x-a[j]));
        c.out=nrm([c.p[0],(c.p[1]-ctr[1])*.6,c.p[2]]);
      };
      for(let i=debutLibre;i<cartes.length;i++) fixe(cartes[i],i);
      coeur.forEach(fixe);
    }
    return { bois, cartes: cartes.concat(coeur), s, hb, hc, Wd, env };
  }

  // ------------------------------------------------------------------ dans les forges
  // fb : la forge du bois (écorce), ff : la forge des feuilles; l'arbre au pied (x, y, z), tourné de rot.
  // loin : { fb, ff } pour la version de loin (même arbre, même silhouette, mais léger : le tronc pis les grosses branches, pis
  // une touffe sur trois, plus grandes); le jeu montre l'une ou l'autre selon la distance de la caméra (déc. 2026, Éric :
  // « allège ce qu'on voit pas de proche, mais fais ça beau »).
  // garde(x, z) : faux là où c'est la rue (la Ville taille les arbres pour que les autobus passent : rien en bas de 4,2 m au-dessus de la rue)
  function arbre(fb, ff, x, y, z, rot, nom, h, cd, d, cr, R, loin, garde, naturel = false, den = false) {
    const S = E[nom] || E.frene, A = squelette(nom, h, cd, d, cr, R, den), cs = Math.cos(rot), sn = Math.sin(rot);
    // Même flexion au raccord des branches et aux feuilles, sans déplacer le pied.
    const amplitude=naturel ? Math.min(.32,d*.007)*Math.sin(rot*3.1) : 0;
    A.den=den;
    const devers=den && d>=23 ? Math.min(.39,d*.009) : 0;
    const P = (p) => {
      const t=Math.min(1,Math.max(0,p[1]/Math.max(3,h*.47)));
      const ondulation=devers*Math.sin(4.5*p[1]/h+rot)*Math.sin(Math.PI*t);
      const dx=p[0]+ondulation+amplitude*t*(1.15+.55*Math.sin(4.8*t))+devers*Math.sin(5.6*t)*t;
      return [x+dx*cs+p[2]*sn,y+p[1],z-dx*sn+p[2]*cs];
    }, D = (v) => [v[0] * cs + v[2] * sn, v[1], -v[0] * sn + v[2] * cs];
    // chaque arbre a sa nuance (deux frênes côte à côte sont jamais tout à fait pareils)
    const k = .93 + R() * .14, nuance = [k * (1 + (R() - .5) * .08), k, k * (1 + (R() - .5) * .08)];
    A.naturel = naturel;
    A.phase = rot;
    bois(fb, A, S, P, D, false);
    if (loin) bois(loin.fb, A, S, P, D, true);
    // Contreforts courts avec la même écorce, contenus dans la fosse des arbres adultes.
    if(naturel && d>=23){
      const r=d/200;
      const pieds=den ? 7 : 5;
      for(let j=0;j<pieds;j++){
        const a=rot+j*TAU/pieds+.12*Math.sin(j+rot), ca=Math.cos(a),sa=Math.sin(a);
        const point=(u,v,w)=>[u*ca-w*sa,v,u*sa+w*ca];
        const racine={naturel:true,phase:rot,Wd:A.Wd,den,bois:[{niv:1,
          ...(den ? {pts:[point(.65*r,2.3*r,0),point(1.12*r,.66*r,r*.06),
            point(Math.min(.37,r*1.64),.061,-r*.1),point(Math.min(.47,r*2.7),.013,-r*.29)],
          rad:[r*.29,r*.38,.053,.008]} : {
          pts:[point(r*.64,r*1.86,0),point(r*1.11,r*.54,r*.08),point(Math.min(.44,r*1.88),-.025,r*.14)],
          rad:[r*.28,r*.37,.009]})}]};
        bois(fb,racine,S,P,D,false);
        if(loin)bois(loin.fb,racine,S,P,D,true);
      }
    }
    const cartes = A.cartes.map((c) => ({ c, r: [R(), R(), R(), R(), R(), R(), R(), R(), R(), R(), R(), R()] })); // les mêmes touffes de proche pis de loin
    const taillees = garde ? cartes.filter(({ c }) => { const w = P(c.p); return w[1] - y > 4.2 || garde(w[0], w[2]); }) : cartes;
    touffes(ff, A, S, P, D, taillees, nuance, false);
    if(den){
      // Rameaux croisés plus petits sur un point d’attache sur huit.
      // Aucun tirage global ni changement des positions de plantation.
      const croisees=[];
      for(let i=2;i<taillees.length;i+=8){
        const {c,r}=taillees[i];
        if(!c.gros) croisees.push({c,r:r.slice(5).concat(r.slice(0,5))});
      }
      touffes(ff,A,S,P,D,croisees,nuance,false,.72);
    }
    if (loin) touffes(loin.ff, A, S, P, D, taillees, nuance, true);
  }
  // le bois : des tubes qui s'amincissent, l'écorce enroulée (u autour, v le long). De loin, le même bois que de proche : le tronc pis
  // toutes les branches au complet (déc. 2026, Éric : « aucun tronc d'arbre doit être de même », pas complet). Seules les touffes allègent.
  function bois(fb, A, S, P, D, loin) {
    const rainures=A.den && S.ec===6 && A.bois[0].rad[0]>.15;
    const bandes=ECORCES.length+2, u0=(rainures ? ECORCES.length : S.ec)/bandes, du=(rainures ? 2 : 1)/bandes;
    for (const b of A.bois) {
      if (b.rad[0] < (b.niv >= 3 ? .02 : .012)) continue; // les rameaux fins : cachés dans les touffes (qui ont leurs rameaux dessinés)
      let axe;
      const nr = b.niv === 0 ? (A.den && b.rad[0]>.15 ? 20 : A.naturel ? 12 : 8) : b.niv === 1 ? 6 : b.niv === 2 ? 4 : 3, base = fb.P.length / 3; let v = 0;
      const garde = (i, n) => i % 2 === 0 || i === n - 1, pts = b.niv >= 2 ? b.pts.filter((p, i) => garde(i, b.pts.length)) : b.pts, rad = b.niv >= 2 ? b.rad.filter((p, i) => garde(i, b.rad.length)) : b.rad;
      // Raccord du collet au tronc. L'anneau supplémentaire reste dans le rayon solide.
      if(A.naturel && !loin && b.niv===0 && rad[0]>.11){
        pts.splice(1,0,[0,.125,0]);
        rad.splice(1,0,rad[0]*.94);
      }
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[Math.min(i + 1, pts.length - 1)], o = pts[Math.max(i - 1, 0)], dir = nrm([q[0] - o[0], q[1] - o[1], q[2] - o[2]]);
        const ref = Math.abs(dir[1]) < .9 ? [0, 1, 0] : [1, 0, 0], r = Math.max(.004, rad[i]);
        // Transporter la section au prochain anneau, sans retournement au seuil de pente.
        const ux = A.naturel && axe ? nrm(ad(axe,dir,-dot(axe,dir))) : nrm(crx(dir,ref));
        const uy = crx(dir,ux);
        axe = ux;
        if (i) v += Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]) / (TAU * Math.max(.02, r) * 4);
        const ao = b.niv === 0 ? .9 + .1 * Math.min(1, p[1] / 2) : borne(.7 + .3 * Math.hypot(p[0], p[2]) / Math.max(1, A.Wd), .7, 1);
        for (let k = 0; k <= nr; k++) {
          const a = (k / nr) * TAU, nx = ux[0] * Math.cos(a) + uy[0] * Math.sin(a), ny = ux[1] * Math.cos(a) + uy[1] * Math.sin(a), nz = ux[2] * Math.cos(a) + uy[2] * Math.sin(a);
          let rayon = r, lumiere = ao;
          if (A.naturel && b.niv === 0) {
            const cote = Math.sin(5*a+A.phase+p[1]*.35)*.65 + Math.sin(3*a-A.phase)*.35;
            const pied = Math.exp(-p[1]*4.2);
            rayon = Math.min(rad[0]/1.32+.1, r*(1+cote*.044+pied*(.055+.27*cote)));
            lumiere *= 1.18*(1-.29*pied)*(1+.18*cote+.065*Math.sin(11*a+A.phase+p[1]*.62));
          }
          if(A.den) {
            const soleil=.483*nx+.79*ny-.378*nz;
            const nervure=Math.sin(a*7+A.phase+Math.sin(2*p[1])*.38);
            const collet=Math.exp(-p[1]*2.7);
            if(!b.niv) rayon*=1+.039*nervure+.045*collet*Math.sin(8*a);
            lumiere*=(.98+.29*soleil+.115*nervure)*(1-.36*collet);
          }
          const w = P([p[0] + nx * rayon, p[1] + ny * rayon, p[2] + nz * rayon]), n = D([nx, ny, nz]);
          fb.s(w[0], w[1], w[2], n[0], n[1], n[2], A.den ? [lumiere*1.17,lumiere*1.04,lumiere*.88] : [lumiere, lumiere, lumiere],
            u0 + (k / nr) * du * .98 + du * .01, A.den ? v*2.45 : v);
        }
      }
      const W = nr + 1;
      for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < nr; k++) { const a = base + i * W + k; if (A.naturel) fb.I.push(a,a+1,a+W, a+1,a+W+1,a+W);
        else fb.I.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); }
    }
  }
  // les touffes : une carte par touffe, le rameau de la tuile collé sur la branche, la face vers le dehors pis vers le haut.
  // De loin : deux touffes sur trois (pis toutes celles du cœur), 1,22 fois plus grandes : la même silhouette, la même couleur, presque
  // aussi pleine que de proche (déc. 2026, Éric : « tous les arbres en très belle qualité »).
  function touffes(ff, A, S, P, D, cartes, nuance, loin, echelle=1) {
    const t0 = S.f * 4, sz = A.s;
    cartes.forEach(({ c, r }, i) => {
      if (loin && !c.gros && i % 3 === 2) return;
      const k = t0 + ((r[0] * 4) | 0), tu = (k % COLS) / COLS, tv = 1 - (((k / COLS) | 0) + 1) / COLS, e = 1 / COLS;
      const haut = nrm(ad(ad(fois(c.db, .55), c.out, .75), [r[1] - .5, r[2] * .5, r[3] - .5], .5)), larg = nrm(crx(haut, nrm([r[4] - .5, r[5] - .3, r[6] - .5]))), s = echelle * (A.den ? (c.gros ? Math.min(.73,c.gros*.42) : sz*(.585+.30*r[10])) : c.gros || sz) * (.82 + r[7] * .36) * (loin && !c.gros ? 1.22 : 1);
      const b0 = ad(c.p, haut, -s * .12), coins = [ad(b0, larg, -s / 2), ad(b0, larg, s / 2), ad(ad(b0, larg, s / 2), haut, s), ad(ad(b0, larg, -s / 2), haut, s)];
      // la lumière : comme un volume (le dehors de la couronne au soleil, le dedans pis le dessous dans l'ombre)
      const tH = borne((c.p[1] - A.hb) / A.hc, 0, 1), rm = Math.max(.3, A.Wd * A.env(tH, Math.atan2(c.p[2], c.p[0]))), prof = borne(Math.hypot(c.p[0], c.p[2]) / rm, 0, 1.1);
      const ao = (c.gros ? .5 + .2 * prof : (.7 + .28 * prof + .12 * tH) * 1.1) * (.92 + r[8] * .2), teinteV = [ao * (.97 + r[9] * .06) * nuance[0], ao * nuance[1], ao * (.96 + r[10] * .05) * nuance[2]];
      const ns = nrm(ad(c.out, nrm(crx(larg, haut)), .25));
      // La lumière traversant le limbe est précalculée aux sommets, sans passe de transparence.
      if(A.den) ns[1]=.28+.61*r[5]+ns[1]*.28;
      const n = D(A.den ? nrm(ns) : ns), base = ff.P.length / 3, uv = [[tu, tv], [tu + e, tv], [tu + e, tv + e], [tu, tv + e]];
      // Dégradé lumière/ombre calculé une fois. Même atlas, même nombre de feuilles.
      const exposition = borne(.65*prof + .35*tH,0,1);
      coins.forEach((q,j) => {
        const w = P(q);
        let col = teinteV;
        if (A.naturel) {
          const bord = j >= 2 ? 1 : 0, soleil = exposition*(.6+.4*bord);
          // Même direction que soleilSuit. Les extrémités au soleil tirent sur le vert jaune.
          const jour=borne(.48*n[0]+.79*n[1]-.38*n[2],0,1);
          const v=.85+.31*exposition+.22*bord+.16*tH+.17*(r[6]-.5)+.26*jour*soleil;
          col = [teinteV[0]*v*(.87+.36*soleil+.17*jour),teinteV[1]*v*1.06,teinteV[2]*v*(1.15-.31*soleil)];
        }
        if(A.den){
          const pointe=j>=2?1:0, ciel=borne(.48*n[0]+.79*n[1]-.38*n[2],0,1);
          const clair=borne(.32*tH+.31*prof+.21*ciel+.16*pointe,0,1);
          // Contre-jour aux extrémités, verts plus froids au cœur de la couronne.
          const transmission=pointe*(.28+.72*prof)*(.23+.77*ciel);
          const reflet=.05+clair*clair*(.6+.38*r[8])+.42*transmission;
          // Préserver les verts sur les jeunes pousses, même à contre-jour.
          const tache=.83+.17*Math.sin(c.p[0]*2.1+c.p[2]*3.7+c.p[1]*1.32);
          const filtre=(.58+.56*r[6]+.17*transmission)*(A.hb+A.hc<4 ? .50 : .94)*tache;
          col=col.map(v=>v*filtre);
          col=[col[0]*(1.01+reflet*.51)+.085*reflet,col[1]*(1.07+.21*reflet)+.055*reflet,col[2]*(1.24-.29*clair)];
        }
        ff.s(w[0],w[1],w[2],n[0],n[1],n[2],col,uv[j][0],uv[j][1]);
      });
      ff.I.push(base, base + 1, base + 2, base, base + 2, base + 3);
    });
  }

  // ------------------------------------------------------------------ les buissons, les plantes en pot, les graminées
  // ff : la forge des feuilles; le pied en (x, y, z). o : { f : la sorte de feuille (FEUILLES), tuiles : [de, à] parmi les 4,
  //   forme : "dome" (arbuste, plante en pot), "fontaine" (graminée), "retombe" (ce qui pend par-dessus le bord d'un pot),
  //   rx, ry, rz : la grosseur (m), n : le nombre de cartes, taille : la grandeur d'une carte (m), teinte : [r, g, b] (multiplie) }.
  // loin : la forge de la version de loin (une carte sur deux, plus grandes).
  function buisson(ff, x, y, z, R, o, loin) {
    const f = FEUILLES[o.f] ?? o.f, [t0, t1] = o.tuiles || [0, 3], rx = o.rx || .5, ry = o.ry || .4, rz = o.rz || rx, n = o.n || 14, sz = o.taille || .42, tt = o.teinte || [1, 1, 1], e = 1 / COLS;
    for (let i = 0; i < n; i++) {
      const r = [R(), R(), R(), R(), R(), R(), R(), R()], k = f * 4 + t0 + ((r[0] * (t1 - t0 + 1)) | 0), tu = (k % COLS) / COLS, tv = 1 - (((k / COLS) | 0) + 1) / COLS;
      let base, haut, out, s = sz * (.8 + r[1] * .45);
      if (o.forme === "fontaine") { // les brins partent du pied, vers le haut pis en éventail
        const a = r[2] * TAU; out = [Math.cos(a), 0, Math.sin(a)]; base = [x + out[0] * rx * .15 * r[3], y, z + out[2] * rz * .15 * r[3]]; haut = nrm([out[0] * (.25 + r[4] * .35), 1, out[2] * (.25 + r[4] * .35)]); s = ry * (.75 + r[1] * .4);
      } else if (o.forme === "retombe") { // par-dessus le bord : le pied sur le rebord, la carte qui pend vers le bas pis en dehors
        const a = r[2] * TAU; out = [Math.cos(a), 0, Math.sin(a)]; base = [x + out[0] * rx, y + .04, z + out[2] * rz]; haut = nrm([out[0] * .55, -1, out[2] * .55]);
      } else { // un dôme : sur l'enveloppe d'un demi-ellipsoïde, la face vers le dehors pis vers le haut
        const a = r[2] * TAU, h = Math.sqrt(r[3]); out = nrm([Math.cos(a) * Math.sqrt(1 - h * h) / rx, h / ry, Math.sin(a) * Math.sqrt(1 - h * h) / rz]);
        base = [x + Math.cos(a) * Math.sqrt(1 - h * h) * rx * .75, y + h * ry * .75, z + Math.sin(a) * Math.sqrt(1 - h * h) * rz * .75]; haut = nrm(ad(out, [r[4] - .5, .6, r[5] - .5], .6));
      }
      const larg = nrm(crx(haut, nrm([r[6] - .5, .2, r[7] - .5]))), b0 = ad(base, haut, -s * .1), coins = [ad(b0, larg, -s / 2), ad(b0, larg, s / 2), ad(ad(b0, larg, s / 2), haut, s), ad(ad(b0, larg, -s / 2), haut, s)];
      const ao = o.forme === "fontaine" ? .82 + r[5] * .25 : borne(.62 + (base[1] - y) / Math.max(.2, ry) * .38, .6, 1.08) * (.9 + r[5] * .18), col = [ao * tt[0], ao * tt[1], ao * tt[2]];
      const nn = nrm(ad(out, nrm(crx(larg, haut)), .25)), uv = [[tu, tv], [tu + e, tv], [tu + e, tv + e], [tu, tv + e]];
      for (const F2 of loin && i % 2 === 0 ? [ff, loin] : [ff]) { const big = F2 === loin ? 1.35 : 1, c2 = big > 1 ? coins.map((q) => ad(b0, ad(q, b0, -1), big)) : coins, b2 = F2.P.length / 3;
        c2.forEach((q, j) => F2.s(q[0], q[1], q[2], nn[0], nn[1], nn[2], col, uv[j][0], uv[j][1])); F2.I.push(b2, b2 + 1, b2 + 2, b2, b2 + 2, b2 + 3); }
    }
  }

  // ------------------------------------------------------------------ les matériaux
  let _mats = null;
  function materiaux() {
    if (_mats) return _mats;
    const feuilles = new T.MeshLambertMaterial({ map: atlasFeuilles(), vertexColors: true, alphaTest: .5, side: T.DoubleSide });
    // les deux faces d'une touffe prennent la lumière du dehors de la couronne (sinon le dos des cartes sortirait noir)
    feuilles.userData = { lumiereAvant: true };
    feuilles.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace(/\(\s*gl_FrontFacing\s*\)\s*\?\s*vIndirectFront\s*:\s*vIndirectBack/g, "vIndirectFront").replace(/\(\s*gl_FrontFacing\s*\)\s*\?\s*vLightFront\s*:\s*vLightBack/g, "vLightFront");
    };
    const ecorce = new T.MeshLambertMaterial({ map: atlasEcorce(), vertexColors: true });
    const ombre = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: feuilles.map, alphaTest: .5 });
    return (_mats = { feuilles, ecorce, ombre });
  }

  return { arbre, buisson, materiaux, atlasFeuilles, atlasEcorce, SORTES: Object.keys(E), FEUILLES };
})();
