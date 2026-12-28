"use strict";
// L'autobus électrique de la 36 Monk : bleu, blanc, jaune, avec son panneau lime « 100 % électrique ».

const BUS = { L: 10, l: 2.56, bas: .34, flanc: 2.3, haut: 2.794 }; // longueur, largeur, dessous, hauteur du flanc plat, hauteur totale le long de la paroi
// Où l'autobus attend le camion de pompier : 10 m avant la porte de la caserne, tassé à droite (centre à 4,88 m de la ligne).
const BLOC_BUS = { ds: -10, decal: 2.85 - 5.1 }; // collé sur le trottoir (5,1 + 1,28 = 6,38) : les chars passent à côté sans le toucher

function dessineBus(num = "36", nom = "MONK") {
  const [c, g] = toile(1024, 1024), bleu = "#2aa2ea", bleuF = "#1769c4", blanc = "#ffffff", noir = "#23263a", lime = "#d8e81e", navy = "#14305e", ambre = "#ffb21a";
  g.fillStyle = blanc; g.fillRect(0, 0, 1024, 1024);
  const vitre = (x, y, w, h, r = 8) => {
    g.save(); rond(g, x, y, w, h, r); g.clip(); const d = g.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, "#41557f"); d.addColorStop(1, "#7fa6cc"); g.fillStyle = d; g.fillRect(x, y, w, h);
    g.fillStyle = "rgba(255,255,255,.28)"; g.beginPath(); g.moveTo(x + w * .1, y + h); g.lineTo(x + w * .32, y + h); g.lineTo(x + w * .82, y); g.lineTo(x + w * .6, y); g.fill(); g.restore();
  };
  const del = (t, x, y, w, h) => { // afficheur à petites lumières ambrées
    g.fillStyle = "#14141c"; rond(g, x, y, w, h, 6); g.fill(); texteAjuste(g, t, x + w / 2, y + h / 2, w - 14, h * .92, { col: ambre, police: '"Arial Black",Arial,sans-serif', gras: "900" });
    g.fillStyle = "rgba(20,20,28,.42)"; for (let i = x; i < x + w; i += 4) g.fillRect(i, y, 1, h); for (let j = y; j < y + h; j += 4) g.fillRect(x, j, w, 1);
  };
  // chevrons jaune et bleu, verts là où ils se croisent
  const chevrons = (X, Y, m0) => {
    const un = (m, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(X(m), Y(2.62)); g.lineTo(X(m + .72), Y(2.62)); g.quadraticCurveTo(X(m + 1.32), Y(2.1), X(m + 1.36), Y(1.48)); g.quadraticCurveTo(X(m + 1.32), Y(.86), X(m + .72), Y(.32)); g.lineTo(X(m), Y(.32)); g.quadraticCurveTo(X(m + .58), Y(.9), X(m + .6), Y(1.48)); g.quadraticCurveTo(X(m + .58), Y(2.06), X(m), Y(2.62)); g.fill(); };
    un(m0, "#f7e11b"); g.save(); g.globalCompositeOperation = "multiply"; un(m0 + .62, "#3f93e6"); g.restore();
  };
  const flanc = (oy, droit) => {
    const W = 1024, H = 286, pm = W / BUS.L, X = (m) => (droit ? m : BUS.L - m) * pm, Y = (h) => oy + H - (h / BUS.haut) * H;
    const boite = (m0, m1, h0, h1) => { const a = Math.min(X(m0), X(m1)), b = Math.max(X(m0), X(m1)); return [a, Y(h1), b - a, Y(h0) - Y(h1)]; };
    const R = (m0, m1, h0, h1, col) => { g.fillStyle = col; g.fillRect(...boite(m0, m1, h0, h1)); };
    g.save(); g.beginPath(); g.rect(0, oy, W, H); g.clip();
    R(0, 10, 0, BUS.haut, blanc);
    chevrons(X, Y, .12);
    g.fillStyle = bleu; g.beginPath(); g.moveTo(X(5.3), Y(2.8)); g.lineTo(X(6.35), Y(2.1)); g.lineTo(X(10), Y(2.1)); g.lineTo(X(10), Y(2.8)); g.fill(); // le biais bleu du haut
    R(droit ? 9.12 : 8.2, 10, 0, 2.2, bleu);
    R(0, 10, 0, .3, "#b4bbca"); R(0, 10, .28, .32, "#8c94a8");
    R(1.95, droit ? 9.12 : 8.25, 1.02, 2.12, noir); // bande noire des fenêtres
    const vitres = droit ? [[2.02, 2.72], [3.86, 4.7], [4.8, 5.64], [5.74, 6.58]] : [[2.05, 3], [3.1, 4.05], [4.15, 5.1], [5.2, 6.15], [6.25, 7.15], [7.25, 8.15]];
    for (const [a, b] of vitres) { vitre(...boite(a, b, 1.1, 2.04)); R(a, b, 1.7, 1.74, noir); }
    if (droit) {
      for (const [a, b] of [[2.86, 3.28], [3.28, 3.7], [7.72, 8.4], [8.4, 9.08]]) { R(a, b, 0, 2.14, noir); vitre(...boite(a + .06, b - .06, .62, 2.04), 5); vitre(...boite(a + .06, b - .06, .12, .56), 5); }
      for (const [a, b] of [[2.84, 3.72], [7.7, 9.1]]) R(a, b, 0, .075, "#ffd21f");
      vitre(...boite(9.24, 9.72, 1.0, 2.0), 10);
      del(num + " " + nom, ...boite(6.66, 7.64, 1.68, 2.06)); vitre(...boite(6.68, 7.62, 1.1, 1.64));
      const [a, b, w, h] = boite(7.46, 7.66, .56, .86); g.fillStyle = "#1769c4"; g.fillRect(a, b, w, h); g.strokeStyle = "#fff"; g.lineWidth = 2.5; g.beginPath(); g.arc(a + w * .5, b + h * .64, w * .25, -.6, 3.4); g.moveTo(a + w * .42, b + h * .2); g.lineTo(a + w * .46, b + h * .52); g.lineTo(a + w * .74, b + h * .55); g.lineTo(a + w * .84, b + h * .8); g.stroke();
    } else { g.fillStyle = noir; rond(g, ...boite(8.42, 9.6, .92, 2.08), 12); g.fill(); vitre(...boite(8.5, 9.52, .99, 2.01), 10); chauffeur(X(8.98), Y(1.02), 30); }
    { // le panneau lime
      const [a, b, w, h] = boite(droit ? 3.84 : 3.3, droit ? 6.2 : 6, .36, .97); g.fillStyle = "#e9edf3"; g.fillRect(a - 5, b - 5, w + 10, h + 10); g.fillStyle = lime; g.fillRect(a, b, w, h);
      g.strokeStyle = navy; g.lineWidth = 4; rond(g, a + 12, b + h * .24, 40, h * .52, 6); g.stroke(); g.fillStyle = navy; g.fillRect(a + 53, b + h * .4, 5, h * .2); for (let i = 0; i < 4; i++) g.fillRect(a + 18 + i * 8, b + h * .34, 5, h * .32);
      texteAjuste(g, "Ce bus est", a + w * .42, b + h * .26, w * .5, 14, { col: navy }); texteAjuste(g, "100 % électrique", a + w * .62, b + h * .64, w * .66, 30, { col: navy });
    }
    texteAjuste(g, "ÉLECTRIQUE", X(7.35), Y(2.4), 150, 34, { col: blanc }); texteAjuste(g, num, X(9.2), Y(2.4), 70, 48, { col: blanc, trait: bleuF, ep: 6 }); texteAjuste(g, num + " " + nom, X(4.15), Y(2.42), 140, 34, { col: bleuF });
    for (const m of [2.05, 6.98]) { g.fillStyle = noir; g.beginPath(); g.arc(X(m), Y(.12), .64 * pm, 0, TAU); g.fill(); }
    for (const m of [.2, 3.6, 6.6, 9.8]) R(m - .07, m + .07, 2.62, 2.7, "#ff9a2e");
    g.restore();
  };
  function chauffeur(x, y, r) { // avec sa casquette
    g.fillStyle = "#23406e"; rond(g, x - r * 1.1, y - r * .55, r * 2.2, r * 1.2, r * .4); g.fill(); g.fillStyle = "#f2bd92"; g.beginPath(); g.arc(x, y - r * 1.25, r * .72, 0, TAU); g.fill();
    g.fillStyle = "#1d4f96"; g.beginPath(); g.arc(x, y - r * 1.45, r * .74, Math.PI, 0); g.fill(); g.fillRect(x - r * .95, y - r * 1.5, r * 1.9, r * .17); g.fillStyle = noir; g.beginPath(); g.arc(x - r * .25, y - r * 1.16, r * .09, 0, TAU); g.arc(x + r * .25, y - r * 1.16, r * .09, 0, TAU); g.fill(); g.strokeStyle = noir; g.lineWidth = r * .1; g.beginPath(); g.arc(x, y - r * 1.02, r * .26, .3, 2.84); g.stroke();
  }
  flanc(0, true); flanc(290, false);
  // face avant : 300 x 290, de gauche à droite vu de face
  { const ox = 0, oy = 584, W = 300, H = 290, Y = (h) => oy + H - (h / BUS.haut) * H; g.save(); g.beginPath(); g.rect(ox, oy, W, H); g.clip();
    g.fillStyle = bleu; g.fillRect(ox, oy, W, H); g.fillStyle = blanc; g.beginPath(); g.moveTo(ox + 44, Y(1.1)); g.lineTo(ox + W - 44, Y(1.1)); g.lineTo(ox + W - 82, Y(.28)); g.lineTo(ox + 82, Y(.28)); g.fill();
    g.fillStyle = noir; rond(g, ox + 12, Y(2.62), W - 24, Y(.98) - Y(2.62), 30); g.fill(); vitre(ox + 20, Y(2.06), W - 40, Y(1.05) - Y(2.06), 22); chauffeur(ox + 212, Y(1.06), 31);
    g.fillStyle = "#2c3048"; g.beginPath(); g.ellipse(ox + 212, Y(1.1), 30, 12, 0, Math.PI, 0); g.fill(); g.strokeStyle = noir; g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); g.moveTo(ox + 60, Y(1.02)); g.lineTo(ox + 138, Y(1.2)); g.moveTo(ox + 240, Y(1.02)); g.lineTo(ox + 164, Y(1.2)); g.stroke();
    del(num + " " + nom, ox + 30, Y(2.56), W - 60, Y(2.12) - Y(2.56));
    texteAjuste(g, num, ox + W / 2, Y(.68), 130, 66, { col: "#1c6fc8" });
    for (const s of [-1, 1]) { const x = ox + W / 2 + s * 116; g.fillStyle = noir; g.beginPath(); g.arc(x, Y(.64), 22, 0, TAU); g.fill(); g.fillStyle = "#fffbe0"; g.beginPath(); g.arc(x, Y(.64), 15, 0, TAU); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x - 4, Y(.68), 6, 0, TAU); g.fill(); g.fillStyle = "#ff9a2e"; g.beginPath(); g.arc(x + s * 6, Y(.93), 9, 0, TAU); g.fill(); }
    g.restore(); }
  // face arrière
  { const ox = 310, oy = 584, W = 300, H = 290, Y = (h) => oy + H - (h / BUS.haut) * H, X = (m) => ox + (m / BUS.l) * W; g.save(); g.beginPath(); g.rect(ox, oy, W, H); g.clip();
    g.fillStyle = blanc; g.fillRect(ox, oy, W, H); chevrons(X, Y, .1);
    g.fillStyle = noir; rond(g, ox + 38, Y(2.5), W - 76, Y(1.52) - Y(2.5), 18); g.fill(); vitre(ox + 46, Y(2.04), W - 92, Y(1.6) - Y(2.04), 12); del(num, ox + 100, Y(2.46), 100, Y(2.1) - Y(2.46));
    g.fillStyle = "#3b4058"; rond(g, ox + 62, Y(.86), W - 124, Y(.36) - Y(.86), 8); g.fill(); g.strokeStyle = "#5a607c"; g.lineWidth = 4; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(ox + 72, Y(.86) + i * 10); g.lineTo(ox + W - 72, Y(.86) + i * 10); g.stroke(); }
    g.fillStyle = lime; rond(g, ox + 42, Y(1.44), W - 84, Y(.96) - Y(1.44), 8); g.fill(); texteAjuste(g, "100 % électrique", ox + W / 2, Y(1.28), W - 104, 30, { col: navy }); texteAjuste(g, "Colle-moé pas au derrière", ox + W / 2, Y(1.06), W - 104, 18, { col: navy });
    for (const s of [-1, 1]) { const x = ox + W / 2 + s * 122; for (const [h, q] of [[.98, "#ff9a2e"], [.74, "#f0282d"], [.5, "#f0282d"]]) { g.fillStyle = noir; g.beginPath(); g.arc(x, Y(h), 13, 0, TAU); g.fill(); g.fillStyle = q; g.beginPath(); g.arc(x, Y(h), 9.5, 0, TAU); g.fill(); } }
    g.fillStyle = "#b4bbca"; g.fillRect(ox, Y(.3), W, 60); g.restore(); }
  return textureDe(c, false, 8);
}

class Autobus {
  constructor(num, nom) {
    this.L = BUS.L; this.demi = BUS.l / 2; // pour ceux qui l'évitent (circulation, coureurs)
    const { L, l, bas, flanc, haut } = BUS, d = l / 2, T = new Forge(), u = new Forge(), bl = teinte("#2aa2ea"), N = teinte("#23263a"), gris = teinte("#aeb6c6");
    const V = (px) => 1 - px / 1024, dv = flanc / haut, av = (x, h) => L / 2 - .42 * Math.pow(Math.abs(x) / d, 2.3) - (h > 1 ? (h - 1) * .12 : 0) - (h > flanc ? (h - flanc) * .75 : 0);
    const xi = d - .26, yh = bas + haut - .07;
    // flancs : côté droit = -x (les portes), côté gauche = +x
    const v0 = V(286), v1 = V(0), vm = melange(v0, v1, dv), w0 = V(576), w1 = V(290), wm = melange(w0, w1, dv), zf = L / 2 - .42, uf = (zf + L / 2) / L;
    T.quad([-d, bas, -L / 2], [-d, bas, zf], [-d, bas + flanc, zf], [-d, bas + flanc, -L / 2], BLANC, [0, v0, uf, vm]);
    T.quad([-d, bas + flanc, -L / 2], [-d, bas + flanc, zf], [-xi, yh, zf - .3], [-xi, yh, -L / 2], BLANC, [0, vm, uf, v1]);
    T.quad([d, bas, zf], [d, bas, -L / 2], [d, bas + flanc, -L / 2], [d, bas + flanc, zf], BLANC, [1 - uf, w0, 1, wm]);
    T.quad([d, bas + flanc, zf], [d, bas + flanc, -L / 2], [xi, yh, -L / 2], [xi, yh, zf - .3], BLANC, [1 - uf, wm, 1, w1]);
    // devant bombé
    const hs = [0, .5, 1, flanc, haut], n = 8, Yh = (h) => (h <= flanc ? bas + h : bas + flanc + (h - flanc) * .86);
    for (let i = 0; i < n; i++) for (let j = 0; j < hs.length - 1; j++) {
      const a = -1 + (2 * i) / n, b = -1 + (2 * (i + 1)) / n, lg = (h) => (h > flanc ? xi : d), q = (t, h) => [t * lg(h), Yh(h), av(t * d, h)];
      T.quad(q(a, hs[j]), q(b, hs[j]), q(b, hs[j + 1]), q(a, hs[j + 1]), BLANC, [((a + 1) / 2) * 300 / 1024, V(874 - (hs[j] / haut) * 290), ((b + 1) / 2) * 300 / 1024, V(874 - (hs[j + 1] / haut) * 290)]);
    }
    // derrière
    T.quad([d, bas, -L / 2], [-d, bas, -L / 2], [-d, bas + flanc, -L / 2], [d, bas + flanc, -L / 2], BLANC, [310 / 1024, V(874), 610 / 1024, V(874 - dv * 290)]);
    u.quad([d, bas + flanc, -L / 2], [-d, bas + flanc, -L / 2], [-xi, yh, -L / 2], [xi, yh, -L / 2], teinte("#ffffff"));
    // toit, bosse bleue en avant, caissons blancs en arrière
    u.quad([-xi, yh, zf - .3], [xi, yh, zf - .3], [xi, yh, -.3], [-xi, yh, -.3], bl); u.quad([-xi, yh, -.3], [xi, yh, -.3], [xi, yh, -L / 2], [-xi, yh, -L / 2], teinte("#ffffff"));
    for (let i = 0; i < n; i++) { const a = -1 + (2 * i) / n, b = -1 + (2 * (i + 1)) / n; u.quad([a * xi, yh, av(a * d, haut)], [b * xi, yh, av(b * d, haut)], [b * xi, yh, zf - .3], [a * xi, yh, zf - .3], bl); }
    u.bombe(0, yh + .1, 2.1, 2.06, .5, 4.4, .25, bl, { haut: teinte("#7fd0ff") }); u.bombe(0, yh + .08, -2.5, 1.9, .42, 4.2, .12, teinte("#e9eef7"), { haut: teinte("#ffffff") });
    for (const x of [-.6, 0, .6]) u.bombe(x, yh + .02, L / 2 - .78, .22, .1, .12, .05, teinte("#ff9a2e"));
    u.boite(-d + .05, bas - .02, -L / 2 + .05, d - .05, bas + .04, zf, N);
    // pare-chocs en caoutchouc, miroirs, tuyaux
    for (let i = 0; i < 6; i++) { const a = -1 + i / 3, b = -1 + (i + 1) / 3, za = av(a * d, 0) + .16, zb = av(b * d, 0) + .16, x0 = a * (d + .04), x1 = b * (d + .04), y0 = .34, y1 = .72; u.quad([x0, y0, za], [x1, y0, zb], [x1, y1, zb], [x0, y1, za], N); u.quad([x0, y1, za], [x1, y1, zb], [x1, y1, zb - .22], [x0, y1, za - .22], teinte("#4a4f6c")); }
    u.bombe(0, .55, -L / 2 - .06, l + .06, .36, .22, .1, N);
    for (const s of [-1, 1]) { u.tige([s * (d - .08), 2.62, L / 2 - .55], [s * (d + .2), 2.66, L / 2 - .1], .03, 5, N); u.bombe(s * (d + .2), 2.3, L / 2 - .1, .22, .62, .14, .06, N); u.bombe(s * (d + .2), 2.26, L / 2 - .02, .17, .09, .02, .01, teinte("#ffd21f")); }
    const mt = new THREE.MeshLambertMaterial({ map: dessineBus(num, nom), vertexColors: true }), mu = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.racine = new THREE.Group(); this.racine.rotation.order = "YXZ"; this.caisse = new THREE.Group(); this.racine.add(this.caisse);
    for (const m of [new THREE.Mesh(T.geometrie(), mt), new THREE.Mesh(u.geometrie(), mu)]) { m.castShadow = true; this.caisse.add(m); }
    const o = new Forge(); o.bombe(0, bas + 1.4, -.03, l, 2.8, L - .12, .34, N); this.caisse.add(new THREE.Mesh(o.contour(.055), new THREE.MeshBasicMaterial({ color: 0x1d1f38, side: THREE.BackSide })));
    this.roues = []; for (const z of [-L / 2 + 2.05, -L / 2 + 6.98]) for (const s of [-1, 1]) { const w = new Forge(); w.roue(0, 0, 0, .5, .3, N, teinte("#cfd6e3"), 16); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; w.boule(s * .12, Math.cos(a) * .2, Math.sin(a) * .2, .03, .04, .04, gris, undefined, 5, 4); } const m = new THREE.Mesh(w.geometrie(), mu); m.castShadow = true; m.position.set(s * (d - .1), .5, z); this.racine.add(m); this.roues.push(m); }
    this.remets();
  }
  remets() { this.detour = null; this.vire = null; this.actif = true; this.racine.visible = true; this.cedeP = false; this.s = 92; this.sens = 1; this.v = 0; this.arret = 0; this.fait = false; this.klaxon = 0; this.angle = 0; this.roulis = 0; this.attente = 0; this.vu = false; this.decal = 0; this.decalVoulu = 0; this.pente = 0; this.vuP = false; this.attenteP = 0; this.place(); }
  get lat() { return this.detour != null || this.vire != null ? this.latD : this.sens * (2.85 - this.decal); }
  place() { const p = Trajet.point(this.s, this.lat), q = Trajet.point(this.s + this.sens * 2, this.lat - this.sens * this.pente * 2); this.x = p.x; this.z = p.z; this.cap = Math.atan2(q.x - p.x, q.z - p.z); }
  // evenement(nom) : "klaxon", "portes"
  // Rue barrée au parc Garneau : l'autobus suit le détour (le tour du parc, comme la course) pis remonte Monk vers le nord.
  // Quelque chose dans le chemin de l'autobus (devant lui, dans sa largeur)? Retourne l'espace libre, en mètres.
  libreDevant(portee = 16) {
    const fx = Math.sin(this.cap), fz = Math.cos(this.cap); let g = 99;
    for (const o of this.voisins || []) {
      if (o === this || o.x == null) continue; const dx = o.x - this.x, dz = o.z - this.z, av = dx * fx + dz * fz, la = Math.abs(dx * fz - dz * fx);
      if (av > 0 && av < portee + BUS.L / 2 && la < BUS.l / 2 + (o.demi || o.rayon || .9) + .5) g = Math.min(g, av - BUS.L / 2 - (o.L ? o.L / 2 : o.rayon || 1));
    }
    return g;
  }
  majDetour(dt, roule) {
    let voulu = roule ? 7.5 : 0; const vr = Route.virage(this.detour); if (vr.angle > .2) voulu = Math.min(voulu, Math.sqrt(16 + 2 * 3.5 * Math.max(0, vr.dist - 3)));
    const g = this.libreDevant(); if (g < 14) voulu = Math.min(voulu, Math.max(0, (g - 1.5) * .9));
    // le virage de la rue du parc vers Monk (vers le nord) : on cède le passage à ce qui monte Monk dans la voie, à la ligne d'arrêt
    const arret = Route.cum[7] - 2;
    let cede = false;
    if (this.detour > Route.cum[5] && this.detour < arret + .5 && (this.attCede || 0) < 6) for (const a of this.voisins || []) { // 6 s au plus : jamais bloqué pour de bon
      if (a === this || a.vieux || a.s == null || a.lat == null || a.actif === false || (a.m && a.m.visible === false) || (a.racine && a.racine.visible === false)) continue;
      const vs = a.vs ?? 0;
      if (a.lat < -.5 && a.lat > -5.2 && a.s > 527 && a.s < 585 && (vs < -1 ? (a.s - 533) / -vs < 4.5 : a.s < 547)) { voulu = Math.min(voulu, Math.sqrt(2 * 4 * Math.max(0, arret - this.detour))); cede = true; break; }
    }
    this.attCede = cede && this.v < .3 ? (this.attCede || 0) + dt : cede ? this.attCede || 0 : 0;
    if (this.detour < Route.cum[1] - .5 && typeof occupeParc === "function" && occupeParc(this.voisins, this)) voulu = Math.min(voulu, Math.sqrt(2 * 4 * Math.max(0, Route.cum[1] - 2 - this.detour)));
    this.v += borne(voulu - this.v, -6 * dt, 2 * dt);
    { const d1 = this.detour + this.v * dt; if (this.v > 0 && d1 < Route.cum[8] + 2) { const a = Route.point(d1), b = Route.point(d1 + 2), p = Trajet.point(a.s, a.lat), q = Trajet.point(b.s, b.lat); // le garde-fou
        if (rentre(this, BUS.L / 2, BUS.l / 2, this, { x: p.x, z: p.z, cap: Math.atan2(q.x - p.x, q.z - p.z) }, this.voisins || [])) this.v = 0; } }
    this.detour += this.v * dt; this.angle += (this.v * dt) / .5;
    if (this.detour >= Route.cum[8] + 2) { const a = Route.point(this.detour); this.detour = null; this.sens = -1; this.decal = this.decalVoulu = 0; this.s = a.s; this.place(); return; }
    const a = Route.point(this.detour), b = Route.point(this.detour + 2), p = Trajet.point(a.s, a.lat), q = Trajet.point(b.s, b.lat);
    this.s = a.s; this.latD = a.lat; this.x = p.x; this.z = p.z; this.cap = Math.atan2(q.x - p.x, q.z - p.z);
  }
  // Vers le nord, rendu à Jacques-Hertel (Monk est barré en arrière du départ) : virage à droite sur Jacques-Hertel, pis il disparaît.
  majVirage(dt, roule) {
    const P = [[14, -2.85], [4.6, -2.9], [2.0, -9.6], [2.0, -24]], g = this.libreDevant(12); // (l'avancée du coin sud-est : l'autobus tourne plus loin, dans le milieu du coin)
    this.v += borne((roule ? (g < 12 ? Math.max(0, (g - 1.5) * .9) : 5.5) : 0) - this.v, -6 * dt, 2 * dt);
    const ou = (vv) => { let u = vv, i = 0; for (; i < P.length - 2; i++) { const L = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (u <= L) break; u -= L; } const [s0, l0] = P[i], [s1, l1] = P[i + 1], L = Math.hypot(s1 - s0, l1 - l0), t = Math.min(1, u / L), a = Trajet.point(s0 + (s1 - s0) * t, l0 + (l1 - l0) * t), b = Trajet.point(s0 + (s1 - s0) * Math.min(1, t + .1), l0 + (l1 - l0) * Math.min(1, t + .1)); return { x: a.x, z: a.z, cap: Math.hypot(b.x - a.x, b.z - a.z) > .01 ? Math.atan2(b.x - a.x, b.z - a.z) : this.cap }; };
    if (this.v > 0 && rentre(this, BUS.L / 2, BUS.l / 2, this, ou(this.vire + this.v * dt), this.voisins || [])) this.v = 0; // le garde-fou
    this.vire += this.v * dt; this.angle += (this.v * dt) / .5;
    let u = this.vire, i = 0; for (; i < P.length - 2; i++) { const L = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (u <= L) break; u -= L; }
    const [s0, l0] = P[i], [s1, l1] = P[i + 1], L = Math.hypot(s1 - s0, l1 - l0);
    if (i === P.length - 2 && u >= L) { this.vire = null; this.actif = false; this.racine.visible = false; this.s = -400; this.v = 0; this.attente = 0; return; }
    const t = u / L, a = Trajet.point(s0 + (s1 - s0) * t, l0 + (l1 - l0) * t), b = Trajet.point(s0 + (s1 - s0) * Math.min(1, t + .1), l0 + (l1 - l0) * Math.min(1, t + .1));
    this.s = s0 + (s1 - s0) * t; this.latD = l0 + (l1 - l0) * t; this.x = a.x; this.z = a.z; if (Math.hypot(b.x - a.x, b.z - a.z) > .01) this.cap = Math.atan2(b.x - a.x, b.z - a.z);
  }
  // Remet l'autobus loin en avant (il s'en vient de face) ou en arrière du kart.
  recycle(kart) {
    const face = Math.cos(kart.cap - Trajet.point(kart.s).cap) < 0 ? -1 : 1, devant = (this.s - kart.s) * face, dans = (s, sens) => s > 16 && s < (sens > 0 ? 440 : 560);
    const loin = kart.s + face * 178, dos = kart.s - face * 95;
    // une place libre dans la voie (rien à moins de 14 m devant ou derrière) : on essaie un peu plus loin ou un peu plus proche
    const libre = (s, sens) => (this.voisins || []).concat(this.trafic ? this.trafic.tous() : []).every((a) => a === this || a.s == null || a.lat == null || a.actif === false || (a.m && a.m.visible === false) || (a.racine && a.racine.visible === false) || Math.abs(a.s - s) > BUS.L / 2 + (a.L || 2) / 2 + 6 || Math.abs(a.lat - sens * 2.85) > (a.demi || .9) + BUS.l / 2 + 1);
    const place = (s0, sens) => [0, 14, -14, 28].map((d) => s0 + d * sens * -1).find((s) => dans(s, sens) && libre(s, sens));
    let s;
    if (dans(loin, -face) && (s = place(loin, -face)) != null) { this.sens = -face; this.s = s; } else if (dans(dos, face) && Math.abs(devant) > 110 && (s = place(dos, face)) != null) { this.sens = face; this.s = s; } else return false;
    this.detour = null; this.vire = null; this.decal = this.decalVoulu = 0; this.pente = 0; this.fait = true; this.v = 8; this.actif = true; this.racine.visible = true; this.place(); return true;
  }
  maj(dt, kart, roule, evenement, pompier) {
    if (this.actif === false) { this.attente += dt; if (this.attente > 3) { this.attente = 0; this.recycle(kart); } return; }
    if (this.vire != null) { this.majVirage(dt, roule); return; }
    if (this.sens < 0 && this.s <= 14) { this.vire = 0; this.latD = this.lat; this.majVirage(dt, roule); return; }
    if (this.detour != null) { this.majDetour(dt, roule); return; }
    if (this.sens > 0 && this.s >= 446) { this.detour = this.s - (S_DEPART - 1.1); this.latD = this.lat; this.majDetour(dt, roule); return; }
    const ds = (kart.s - this.s) * this.sens, voie = Math.abs(kart.lat - this.lat);
    let voulu = roule ? 8.4 : 0;
    // la police s'en vient en sens inverse avec la sirène : on se tasse à droite pis on arrête, comme la loi le demande
    // (pis vers le nord, quand elle arrive en arrière de nous : on se tasse sur le bord pis on arrête, comme les chars)
    const P = this.police, cede = P && P.sirene && P.racine.visible && ((this.sens > 0 && P.s > this.s - 4 && P.s - this.s < 95) || (this.sens < 0 && P.etat === "arrive" && P.s > this.s - 3 && P.s - this.s < 70));
    if (cede) { this.decalVoulu = BLOC_BUS.decal; voulu = 0; this.cedeP = true; } else if (this.cedeP) { this.cedeP = false; this.decalVoulu = 0; }
    // Rendez-vous avec le camion de pompier : l'autobus arrive juste avant la caserne, se tasse à droite contre le trottoir
    // (comme la loi le demande quand un véhicule d'urgence sort), pis y attend. Le camion sort le nez jusqu'à toucher l'autobus.
    if (pompier && this.sens > 0 && !this.vuP) {
      const sAtt = pompier.porte.s + BLOC_BUS.ds, fin = POMPIER.sortie + (Math.PI / 2) * POMPIER.rayon;
      if (this.s < sAtt - .35) {
        const T = Math.max(.6, (sAtt - 40 - kart.s) / Math.max(6, Math.abs(kart.avance))); // arrivé quand le kart est à une quarantaine de mètres
        voulu = roule ? borne((sAtt - this.s) / T, 0, 14.5) : 0;
        if (sAtt - this.s < 14) voulu = Math.min(voulu, Math.max(.6, (sAtt - this.s) * .9));
        if (sAtt - this.s < 32) this.decalVoulu = BLOC_BUS.decal;
      } else {
        voulu = 0; this.decalVoulu = BLOC_BUS.decal; this.attenteP += dt;
        if (pompier.etat === "fini" || (pompier.etat === "roule" && pompier.d > fin + 15) || kart.s > this.s + 9 || this.attenteP > 14) { this.vuP = true; this.decalVoulu = 0; }
      }
    }
    // jamais dans un char stationné : on se colle sur le trottoir juste où y a de la place sur toute la longueur de l'autobus
    // (pis assez loin en avant pour avoir le temps de revenir dans la voie)
    if (this.decalVoulu < 0) { const av = this.v * 2 + 2, sA = this.s - BUS.L / 2 - (this.sens < 0 ? av : 1), sB = this.s + BUS.L / 2 + (this.sens > 0 ? av : 1);
      this.decalVoulu = Math.max(this.decalVoulu, 2.85 - Math.max(2.85, placeCote(this.sens, sA, sB, BUS.l / 2, .02))); }
    const dAvant = this.decal, pAvant = this.pente, rL = .25 + this.v * .13;
    // on revient dans la voie (après le camion de pompier ou la police) : seulement quand y a personne à côté de nous dans la voie
    let retient = false;
    if (this.decalVoulu > this.decal + .01) for (const a of this.voisins || []) {
      if (a === this || a.vieux || a.s == null || a.lat == null || a.actif === false || (a.m && a.m.visible === false) || (a.racine && a.racine.visible === false)) continue;
      const ds = (a.s - this.s) * this.sens, Lm = BUS.L / 2 + (a.L || 2) / 2; // à côté ou en avant (ce qui est en arrière de nous attend qu'on sorte)
      if (ds > -Lm + .5 && ds < Lm + 2.5 && Math.abs(a.lat - this.sens * 2.85) < (a.demi || .9) + BUS.l / 2 + .25) { retient = true; break; }
    }
    if (retient) voulu = 0;
    // une avancée de trottoir ou la terrasse du Monk Café dans la voie de stationnement : on se tasse vers le milieu juste ce qu'il faut
    const limC = Ville.libreCote(this.sens, this.s, BUS.L / 2 + this.v * .5) - BUS.l / 2 - .12, decalMin = Math.max(0, 2.85 - limC);
    const cibleD = retient ? this.decal : this.decalVoulu; // (se tasser sur le bord pour le camion de pompier pis la police : toujours permis là où y a de la place)
    this.decal += borne((decalMin > 0 ? Math.max(cibleD, decalMin) : cibleD) - this.decal, -dt * rL, dt * rL);
    const pm = .08 * Math.min(1, this.v / 3), pV = this.v > .4 ? borne((this.decal - dAvant) / (this.v * dt), -pm, pm) : this.pente * Math.max(0, 1 - dt * 3); this.pente += borne(pV - this.pente, -dt * .3, dt * .3); // pas trop de travers : le derrière (5 m en arrière des roues) balaierait la voie d'à côté, on le garde presque droit
    if (this.sens > 0 && !this.fait && this.s > 292) { voulu = Math.min(voulu, Math.max(0, (309 - this.s) * .8)); if (this.s > 308) { this.arret += dt; if (this.arret > 4.5) this.fait = true; } }
    if (pompier && pompier.etat === "roule") { // le camion de pompier a la priorité
      const fin = POMPIER.sortie + (Math.PI / 2) * POMPIER.rayon, a = (pompier.porte.s - this.s) * this.sens;
      if (pompier.d >= 8 && pompier.d < fin + 3 && a > -7 && a < 32) voulu = Math.min(voulu, Math.max(0, (a - 10) * .8));
      if (this.sens < 0 && pompier.d >= fin) { const e = this.s - pompier.s; if (e > 0 && e < 17) voulu = Math.min(voulu, Math.max(0, pompier.v - (17 - e) * .4)); }
    }
    if (ds > 0 && ds < 7.5 + this.v * 1.25 && voie < 2.25) { voulu = Math.min(voulu, Math.max(0, (ds - 7) * 1.1)); if (this.klaxon <= 0 && ds < 16) { this.klaxon = 3; evenement("klaxon"); } }
    this.klaxon -= dt;
    // Ce qu'il y a devant dans notre voie (chars, police, camion de pompier, coureurs, l'autre autobus) : on suit à distance pis on
    // arrête s'il le faut. On passe jamais au travers de personne. Le kart a sa règle à lui (plus haut, avec le klaxon).
    for (const a of this.voisins || []) {
      if (a === this || a === kart || a.vieux || a.s == null || a.lat == null || a.actif === false || (a.m && a.m.visible === false) || (a.racine && a.racine.visible === false)) continue;
      const ds = (a.s - this.s) * this.sens; if (ds <= 0 || ds > 40) continue;
      const [eW, eL] = emprise(a, this.cap); if (Math.abs(a.lat - this.lat) > eW + BUS.l / 2 + .1) continue; // (un char en travers est large de sa longueur)
      const g = ds - eL - BUS.L / 2 - 2, va = Math.max(0, (a.vs ?? 0) * this.sens);
      voulu = Math.min(voulu, Math.sqrt(2 * 5 * Math.max(0, g)) + va * .85);
    }
    if (this.sens < 0 && this.s - BUS.L / 2 > 469 && this.s - BUS.L / 2 < 495 && typeof quiTourne === "function" && quiTourne(this.voisins)) voulu = Math.min(voulu, Math.sqrt(2 * 5 * Math.max(0, this.s - BUS.L / 2 - 469.5))); // quelqu'un tourne dans la rue du parc : on attend avant
    // le feu de Jolicoeur : au rouge (ou au jaune), on arrête à la ligne comme tout le monde
    const F = this.feux, avant = this.s + this.sens * BUS.L / 2;
    if (F && F.monkRouge && !this.detour) {
      if (this.sens > 0 && avant < 321.6 && avant > 290) voulu = Math.min(voulu, Math.sqrt(2 * 5 * Math.max(0, 320.8 - avant)));
      if (this.sens < 0 && avant > 342.2 && avant < 372) voulu = Math.min(voulu, Math.sqrt(2 * 5 * Math.max(0, avant - 343.2)));
    }
    for (const o of this.voisins || []) if (o.vieux) { const fx = Math.sin(this.cap), fz = Math.cos(this.cap), dx = o.x - this.x, dz = o.z - this.z, av = dx * fx + dz * fz; // les petits vieux du coin de l'église devant nous : on arrête
      if (av > BUS.L / 2 + .3 && av < 40 && Math.abs(dx * fz - dz * fx) < BUS.l / 2 + o.demi + .3) voulu = Math.min(voulu, Math.max(0, (av - BUS.L / 2 - o.L / 2 - 1.5) * .9)); }
    this.v += borne(voulu - this.v, -7 * dt, 2.4 * dt); if (this.v < .02) this.v = 0;
    { const pose = (s, dc) => { const l = this.sens * (2.85 - dc), p = Trajet.point(s, l), q = Trajet.point(s + this.sens * 2, l - this.sens * this.pente * 2); return { x: p.x, z: p.z, cap: Math.atan2(q.x - p.x, q.z - p.z) }; };
      const vois = this.voisins || [], F = BUS.L / 2, D = BUS.l / 2; let s1 = this.s + this.v * this.sens * dt; // le garde-fou
      if (rentre(this, F, D, this, pose(s1, this.decal), vois, this.decal === dAvant)) {
        const pD = (s) => { const p0 = this.pente; this.pente = pAvant; const r = pose(s, dAvant); this.pente = p0; return r; };
        if (this.decal !== dAvant && !rentre(this, F, D, this, pD(s1), vois, true)) { this.decal = dAvant; this.pente = pAvant; }
        else { this.v = 0; s1 = this.s; if (this.decal !== dAvant && rentre(this, F, D, this, pose(s1, this.decal), vois)) { this.decal = dAvant; this.pente = pAvant; } }
      }
      this.s = s1; }
    this.angle += (this.v * dt) / .5; this.place();
    // une fois loin en arrière, il revient dans l'autre direction : comme ça on le voit de face aussi
    const face = Math.cos(kart.cap - Trajet.point(kart.s).cap) < 0 ? -1 : 1, devant = (this.s - kart.s) * face;
    if (devant < -45 || Math.abs(devant) > 240) { this.attente += dt; if (this.attente > 1.4) { this.attente = 0; this.recycle(kart); } } else this.attente = 0;
  }
  dessine(t) {
    this.racine.position.set(this.x, 0, this.z); this.racine.rotation.set(0, this.cap, 0); for (const r of this.roues) r.rotation.x = this.angle;
    const k = this.v > .3 ? 1 : .35; this.caisse.position.y = Math.sin(t * 9) * .012 * k; this.caisse.rotation.set(0, 0, Math.sin(t * 2.3) * .006 * k);
  }
  // Repousse un cercle hors de l'autobus.
  degage(x, z, r, frappe) {
    const dx = x - this.x, dz = z - this.z, s = Math.sin(this.cap), c = Math.cos(this.cap), f = dx * s + dz * c, d = dz * s - dx * c, D = BUS.l / 2 + .05, F = BUS.L / 2 + .1;
    if (Math.abs(f) > F + r || Math.abs(d) > D + r) return;
    let ed = d - borne(d, -D, D), ef = f - borne(f, -F, F), q = Math.hypot(ed, ef), prof;
    if (q > r) return;
    if (q < 1e-4) { const a = D - Math.abs(d), b = F - Math.abs(f); if (a < b) { ed = Math.sign(d) || 1; ef = 0; prof = a + r; } else { ed = 0; ef = Math.sign(f) || 1; prof = b + r; } } else { ed /= q; ef /= q; prof = r - q; }
    frappe(ef * s - ed * c, ef * c + ed * s, prof, s * this.v, c * this.v);
  }
}
