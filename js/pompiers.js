"use strict";
// Le camion échelle de la caserne 33 : la porte s'ouvre, y sort, pis y remonte vers Jacques-Hertel, sirène à fond.
// Inspiré d'un vrai camion échelle de Montréal : rouge, bande blanche qui remonte, portes de coffres en alu, grande échelle argent.

const POMPIER = { av: 6.0, ar: -5.8, demi: 1.25, essieu: 3.25, sortie: 12.7, rayon: 4.5 };

function dessinePompier() {
  const [c, g] = toile(1024, 1024), rouge = "#d4232b", rougeF = "#9e161d", blanc = "#ffffff", noir = "#1c1d2b", alu = "#d7dce4";
  g.fillStyle = rouge; g.fillRect(0, 0, 1024, 1024);
  const verre = (x, y, w, h, r = 8) => {
    g.save(); rond(g, x, y, w, h, r); g.clip(); const d = g.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, "#34466a"); d.addColorStop(1, "#86a9cc"); g.fillStyle = d; g.fillRect(x, y, w, h);
    g.fillStyle = "rgba(255,255,255,.28)"; g.beginPath(); g.moveTo(x + w * .12, y + h); g.lineTo(x + w * .34, y + h); g.lineTo(x + w * .78, y); g.lineTo(x + w * .56, y); g.fill(); g.restore();
    g.strokeStyle = noir; g.lineWidth = 6; rond(g, x, y, w, h, r); g.stroke();
  };
  const coffre = (x, y, w, h) => { // porte roulante en aluminium
    const d = g.createLinearGradient(x, 0, x + w, 0); d.addColorStop(0, "#a9b0bb"); d.addColorStop(.5, "#eef1f6"); d.addColorStop(1, "#b3bac5"); g.fillStyle = d; g.fillRect(x, y, w, h);
    g.fillStyle = "rgba(55,60,75,.32)"; for (let k = y + 7; k < y + h - 4; k += 10) g.fillRect(x, k, w, 2);
    g.fillStyle = "#5b616d"; g.fillRect(x + w * .32, y + h - 14, w * .36, 7); g.strokeStyle = rougeF; g.lineWidth = 5; g.strokeRect(x, y, w, h);
  };
  const chevrons = (x, y, w, h) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = "#ffd21f"; g.fillRect(x, y, w, h); g.fillStyle = "#e3262c"; const m = x + w / 2; for (let k = -12; k < 12; k++) { const a = m + k * 34; g.beginPath(); g.moveTo(a, y + h); g.lineTo(a + 17, y + h); g.lineTo(a + 17 + (k < 0 ? -h : h) * .8, y); g.lineTo(a + (k < 0 ? -h : h) * .8, y); g.fill(); } g.restore(); };
  // Les deux flancs : z de -5.8 à 5.7, hauteur de .55 à 3.05 m, dans une bande de 1024 x 256.
  const flanc = (y0, avantADroite) => {
    const X = (z) => ((avantADroite ? z + 5.8 : 5.7 - z) / 11.5) * 1024, Y = (h) => y0 + 256 - ((h - .55) / 2.5) * 256;
    const R = (z0, z1, h0, h1) => { const a = X(z0), b = X(z1); return [Math.min(a, b), Y(h1), Math.abs(b - a), Y(h0) - Y(h1)]; };
    g.save(); g.beginPath(); g.rect(0, y0, 1024, 256); g.clip();
    g.fillStyle = rouge; g.fillRect(0, y0, 1024, 256);
    for (const [z0, z1, h0] of [[1.45, 3.0, .72], [-.1, 1.35, .72], [-4.55, -1.95, 1.32], [-1.85, -.2, .72], [-5.7, -4.65, .72]]) coffre(...R(z0, z1, h0, 2.45));
    g.fillStyle = rougeF; g.fillRect(...R(3.05, 3.15, .6, 3.05));
    verre(...R(4.42, 5.48, 1.95, 2.86)); verre(...R(3.3, 4.2, 2.0, 2.86));
    g.strokeStyle = "#7d1117"; g.lineWidth = 5; g.strokeRect(...R(4.32, 5.6, .64, 2.94)); g.strokeRect(...R(3.2, 4.3, .64, 2.94));
    g.fillStyle = alu; g.fillRect(...R(4.42, 4.6, 1.64, 1.72)); g.fillRect(...R(3.3, 3.48, 1.64, 1.72));
    for (const [z0, z1] of [[3.32, 4.2], [4.44, 5.5]]) g.fillRect(...R(z0, z1, .55, .76));
    // la bande blanche qui remonte vers l'arrière
    g.fillStyle = blanc; g.beginPath(); g.moveTo(X(5.75), Y(1.18)); g.lineTo(X(.75), Y(1.18)); g.lineTo(X(-.45), Y(2.02)); g.lineTo(X(-5.85), Y(2.02)); g.lineTo(X(-5.85), Y(1.86)); g.lineTo(X(-.62), Y(1.86)); g.lineTo(X(.58), Y(1.02)); g.lineTo(X(5.75), Y(1.02)); g.fill();
    texteAjuste(g, "33", X(4.96), Y(1.4), 84, 46, { col: blanc, trait: "#7a1016", ep: 6 });
    texteAjuste(g, "POMPIERS", X(.65), Y(.86), 200, 30, { col: blanc, trait: "#7a1016", ep: 5 });
    g.fillStyle = noir; for (const z of [4.2, -2.6, -3.9]) { g.beginPath(); g.arc(X(z), Y(.55), (.7 / 2.5) * 256, Math.PI, 0); g.fill(); } g.fillRect(...R(-3.9, -2.6, .55, 1.25));
    g.fillStyle = alu; g.fillRect(0, Y(.63), 1024, Y(.55) - Y(.63));
    g.fillStyle = "#ffb020"; for (const z of [5.5, .3, -5.6]) g.fillRect(...R(z - .07, z + .07, .74, .86));
    g.restore();
  };
  flanc(0, true); flanc(260, false);
  // Le devant (x de -1.25 à 1.25, vu de face) : grand pare-brise, grille noire, phares.
  { const ox = 0, oy = 520, W = 300, X = (x) => ox + ((x + 1.25) / 2.5) * W, Y = (h) => oy + 300 - ((h - .55) / 2.5) * 300;
    g.fillStyle = rouge; g.fillRect(ox, oy, W, 300);
    g.fillStyle = noir; rond(g, X(-1.18), Y(2.95), X(1.18) - X(-1.18), Y(1.9) - Y(2.95), 14); g.fill();
    verre(X(-1.1), Y(2.88), X(-.03) - X(-1.1), Y(1.98) - Y(2.88), 10); verre(X(.03), Y(2.88), X(1.1) - X(.03), Y(1.98) - Y(2.88), 10);
    g.fillStyle = "#2a2c3a"; rond(g, X(-.55), Y(1.86), X(.55) - X(-.55), Y(.82) - Y(1.86), 8); g.fill();
    g.fillStyle = "#8d95a3"; for (let k = 0; k < 9; k++) g.fillRect(X(-.47 + k * .117), Y(1.78), 5, Y(.9) - Y(1.78));
    for (const s of [-1, 1]) {
      const a = s < 0 ? X(-1.12) : X(.72), b = s < 0 ? X(-.72) : X(1.12);
      g.fillStyle = noir; g.fillRect(a, Y(1.3), b - a, Y(.92) - Y(1.3)); g.fillStyle = "#fff8d8"; g.fillRect(a + 4, Y(1.26), (b - a) / 2 - 6, Y(.96) - Y(1.26)); g.fillStyle = "#ffd45a"; g.fillRect(a + (b - a) / 2 + 2, Y(1.26), (b - a) / 2 - 6, Y(.96) - Y(1.26));
    }
    g.fillStyle = blanc; g.fillRect(X(-1.25), Y(1.18), X(-.58) - X(-1.25), Y(1.02) - Y(1.18)); g.fillRect(X(.58), Y(1.18), X(1.25) - X(.58), Y(1.02) - Y(1.18));
    g.fillStyle = "#ffb020"; for (const x of [-.4, 0, .4]) { g.beginPath(); g.arc(X(x), Y(2.98), 5, 0, TAU); g.fill(); }
  }
  // L'arrière (x vu de dos) : coffre central, feux, chevrons.
  { const ox = 310, oy = 520, W = 300, X = (x) => ox + ((1.25 - x) / 2.5) * W, Y = (h) => oy + 300 - ((h - .55) / 2.5) * 300;
    g.fillStyle = rouge; g.fillRect(ox, oy, W, 300); coffre(X(.75), Y(2.4), X(-.75) - X(.75), Y(.95) - Y(2.4));
    for (const x of [1.05, -1.05]) { g.fillStyle = noir; g.fillRect(X(x) - 18, Y(1.5), 36, Y(.9) - Y(1.5)); g.fillStyle = "#ff3030"; g.fillRect(X(x) - 13, Y(1.45), 26, 26); g.fillStyle = "#ffb020"; g.fillRect(X(x) - 13, Y(1.45) + 30, 26, 18); }
    chevrons(ox, Y(.88), W, Y(.55) - Y(.88));
  }
  chevrons(620, 520, 400, 80);                       // pare-chocs avant
  { g.fillStyle = blanc; g.fillRect(620, 610, 400, 90); g.strokeStyle = "#c9ced8"; g.lineWidth = 6; g.strokeRect(623, 613, 394, 84); texteAjuste(g, "Montréal", 820, 657, 330, 64, { col: "#30323f" }); } // le panneau de l'échelle
  return textureDe(c, false, 8);
}

class Pompier {
  constructor(scene, porte) {
    this.porte = porte; // { s, mesh } : la porte de garage du milieu
    const { av, ar, demi } = POMPIER, f = new Forge(), u = new Forge(), V = (py) => 1 - py / 1024, ROUGE = teinte("#d4232b"), N = teinte("#1c1d2b"), ALU = teinte("#d3d8e0"), ALUF = teinte("#a7aeb9");
    const zc = 3.1, zcab = 5.7, hb = 2.55, hc = 3.05, bas = .55;
    // flancs texturés : côté droit (-x) puis côté gauche (+x)
    const uD = (z) => (z + 5.8) / 11.5, uG = (z) => (5.7 - z) / 11.5, vD = (h) => V(256 - ((h - .55) / 2.5) * 256), vG = (h) => V(516 - ((h - .55) / 2.5) * 256);
    f.quad([-demi, bas, ar], [-demi, bas, zc], [-demi, hb, zc], [-demi, hb, ar], BLANC, [uD(ar), vD(bas), uD(zc), vD(hb)]);
    f.quad([-demi, bas, zc], [-demi, bas, zcab], [-demi, hc, zcab], [-demi, hc, zc], BLANC, [uD(zc), vD(bas), uD(zcab), vD(hc)]);
    f.quad([demi, bas, zc], [demi, bas, ar], [demi, hb, ar], [demi, hb, zc], BLANC, [uG(zc), vG(bas), uG(ar), vG(hb)]);
    f.quad([demi, bas, zcab], [demi, bas, zc], [demi, hc, zc], [demi, hc, zcab], BLANC, [uG(zcab), vG(bas), uG(zc), vG(hc)]);
    f.quad([-demi, bas, zcab], [demi, bas, zcab], [demi, hc, zcab], [-demi, hc, zcab], BLANC, [0, V(820), 300 / 1024, V(520)]);   // devant
    f.quad([demi, bas, ar], [-demi, bas, ar], [-demi, hb, ar], [demi, hb, ar], BLANC, [310 / 1024, V(820), 610 / 1024, V(820 - ((hb - .55) / 2.5) * 300)]); // arrière
    f.quad([-demi, .42, av], [demi, .42, av], [demi, .86, av], [-demi, .86, av], BLANC, [620 / 1024, V(600), 1, V(520)]);        // pare-chocs
    // dessus, pare-chocs, châssis, marchepieds
    u.quad([-demi, hb, ar], [-demi, hb, zc], [demi, hb, zc], [demi, hb, ar], teinte("#c41f26"));
    u.bombe(0, hc - .06, (zc + zcab) / 2, 2.5, .14, zcab - zc, .06, ROUGE, { haut: teinte("#e64a4f") });
    u.boite(-demi, .42, zcab, demi, .86, av - .01, ALUF, { haut: ALU });
    u.boite(-1.05, .3, ar + .3, 1.05, bas + .02, zcab - .1, N);
    u.boite(-demi - .02, .32, ar - .12, demi + .02, .5, ar + .05, ALU);
    for (const s of [-1, 1]) { u.tige([s * demi, 2.45, zcab - .1], [s * (demi + .32), 2.5, zcab + .05], .025, 5, N); u.bombe(s * (demi + .34), 2.18, zcab + .05, .1, .46, .2, .04, N); }
    // la grande échelle : deux poutres en treillis, des barreaux, le bout orange
    const yb = 3.15, ht = .48, lx = .72, z0 = -5.5, z1 = 6.4;
    for (const s of [-1, 1]) {
      for (const y of [yb, yb + ht]) u.boite(s * lx - .06, y - .05, z0, s * lx + .06, y + .05, z1 - .9, ALU, { haut: teinte("#f3f6fa") });
      const n = 16; for (let k = 0; k <= n; k++) { const z = melange(z0, z1 - .9, k / n); u.boite(s * lx - .03, yb, z - .03, s * lx + .03, yb + ht, z + .03, ALUF); if (k < n) u.tige([s * lx, yb, z], [s * lx, yb + ht, melange(z0, z1 - .9, (k + 1) / n)], .022, 4, ALUF); }
      u.boite(s * lx - .06, yb - .05, z1 - .95, s * lx + .06, yb + ht + .25, z1, teinte("#ff5a1f"));
    }
    for (let k = 0; k < 22; k++) { const z = melange(z0 + .2, z1 - .3, k / 21); u.boite(-lx, yb - .02, z - .03, lx, yb + .03, z + .03, ALUF); }
    u.boite(-lx - .05, yb + ht + .1, z1 - .18, lx + .05, yb + ht + .25, z1, teinte("#ff5a1f"));
    u.boite(-.5, hb, -5.3, .5, yb - .05, -3.9, teinte("#3a3d4c")); u.cyl(0, hb, -4.6, .75, .75, .2, 18, teinte("#545866"));       // la tourelle
    u.boite(-.08, hc, 4.6, .08, yb - .05, 4.8, N);                                                                                  // le support sur la cabine
    // panneaux « Montréal » sur les côtés de l'échelle
    f.quad([-lx - .07, yb + .02, -1.4], [-lx - .07, yb + .02, 2.6], [-lx - .07, yb + .52, 2.6], [-lx - .07, yb + .52, -1.4], BLANC, [620 / 1024, V(700), 1, V(610)]);
    f.quad([lx + .07, yb + .02, 2.6], [lx + .07, yb + .02, -1.4], [lx + .07, yb + .52, -1.4], [lx + .07, yb + .52, 2.6], BLANC, [620 / 1024, V(700), 1, V(610)]);
    u.boite(-1.0, hc, 5.25, 1.0, hc + .07, 5.55, N); // la base de la barre de gyrophares
    const mt = new THREE.MeshLambertMaterial({ map: dessinePompier(), vertexColors: true }), mu = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.racine = new THREE.Group(); this.racine.rotation.order = "YXZ";
    for (const m of [new THREE.Mesh(f.geometrie(), mt), new THREE.Mesh(u.geometrie(false), mu)]) { m.castShadow = true; this.racine.add(m); }
    const o = new Forge(); o.bombe(0, 1.55, -1.375, 2.5, 2.0, 8.85, .25, N); o.bombe(0, 1.8, 4.4, 2.5, 2.5, 2.6, .25, N); this.racine.add(new THREE.Mesh(o.contour(.05), new THREE.MeshBasicMaterial({ color: 0x1d1f38, side: THREE.BackSide })));
    // gyrophares : rouge à gauche, rouge à droite, blanc au milieu
    const feu = (boites) => { const q = new Forge(); for (const b of boites) q.boite(...b, BLANC); const m = new THREE.Mesh(q.geometrie(false), new THREE.MeshBasicMaterial({ color: 0x5a1418 })); this.racine.add(m); return m.material; };
    this.feuG = feu([[.35, hc + .07, 5.28, 1.0, hc + .22, 5.52], [.82, 1.36, zcab, 1.06, 1.6, zcab + .05], [1.0, 2.3, ar - .05, 1.2, 2.5, ar]]);
    this.feuD = feu([[-1.0, hc + .07, 5.28, -.35, hc + .22, 5.52], [-1.06, 1.36, zcab, -.82, 1.6, zcab + .05], [-1.2, 2.3, ar - .05, -1.0, 2.5, ar]]);
    this.feuB = feu([[-.3, hc + .07, 5.3, .3, hc + .2, 5.5]]);
    // les six roues dans un seul morceau (un camion de même, on voit pas ses roues tourner)
    const w = new Forge();
    for (const [z, l, x] of [[4.2, .36, 1.1], [-2.6, .5, 1.0], [-3.9, .5, 1.0]]) for (const s of [-1, 1]) {
      w.empile(s * x, .55, z); w.roue(0, 0, 0, .55, l, N, teinte("#eef1f6"), 16); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; w.boule(s * l * .5, Math.cos(a) * .25, Math.sin(a) * .25, .02, .035, .035, ALUF, undefined, 5, 3); } w.depile();
    }
    const mr = new THREE.Mesh(w.geometrie(false), mu); mr.castShadow = true; this.racine.add(mr);
    scene.add(this.racine);
    this.remets();
  }
  get allume() { return this.etat === "porte" || this.etat === "roule"; }
  remets() { this.etat = "dodo"; this.t = 0; this.d = 0; this.v = 0; this.klaxon = 0; this.angle = 0; this.decal = 0; this.pente = 0; this.pause = 0; this.bloc = false; this.racine.visible = true; if (this.porte.mesh) this.porte.mesh.scale.y = 1; this.place(); }
  // Le trajet de l'essieu arrière : tout droit hors de la caserne, virage à droite, pis vers le nord dans sa voie.
  chemin(d) {
    const sd = this.porte.s, { sortie, rayon } = POMPIER, q = (Math.PI / 2) * rayon, l0 = -2.85 - rayon;
    if (d <= sortie) return { s: sd, l: l0 - sortie + d, ds: 0, dl: 1 };
    if (d <= sortie + q) { const f = (d - sortie) / rayon; return { s: sd - rayon + rayon * Math.cos(f), l: l0 + rayon * Math.sin(f) + this.decal * borne((d - sortie - q * .5) / (q * .5), 0, 1), ds: -Math.sin(f), dl: Math.cos(f) }; }
    return { s: sd - rayon - (d - sortie - q), l: -2.85 + this.decal, ds: -1, dl: 0 };
  }
  place() {
    const c = this.chemin(this.d), a = Trajet.point(c.s, c.l), b = Trajet.point(c.s + c.ds * .5, c.l + c.dl * .5 + this.pente * .5);
    this.cap = Math.atan2(b.x - a.x, b.z - a.z);
    this.x = a.x + Math.sin(this.cap) * POMPIER.essieu; this.z = a.z + Math.cos(this.cap) * POMPIER.essieu;
    const q = Trajet.projette(this.x, this.z); this.s = q.s; this.lat = q.lat;
  }
  // evenement(nom) : "pompiers" quand la porte s'ouvre, "corne" quand quelqu'un bloque le chemin
  // la boîte du camion (centre, cap) quand il est rendu à d sur son chemin, sans le bouger
  poseD(d) {
    const c = this.chemin(d), a = Trajet.point(c.s, c.l), b = Trajet.point(c.s + c.ds * .5, c.l + c.dl * .5 + this.pente * .5), cap = Math.atan2(b.x - a.x, b.z - a.z), k = POMPIER.essieu + .15; // (le centre des quatre morceaux)
    return { x: a.x + Math.sin(cap) * k, z: a.z + Math.cos(cap) * k, cap };
  }
  maj(dt, kart, bus, actif, evenement, vois = []) {
    this.t += dt; this.klaxon -= dt;
    if (this.etat === "fini") return;
    const sd = this.porte.s;
    if (this.etat === "dodo") { if (actif && kart.s > 100 && kart.s < sd - 6) { this.etat = "porte"; this.t = 0; evenement("pompiers"); } return; }
    if (this.etat === "porte") { const k = Math.min(1, this.t / 1.2); if (this.porte.mesh) this.porte.mesh.scale.y = Math.max(.03, 1 - k); if (k >= 1) this.etat = "roule"; return; }
    const { sortie, rayon } = POMPIER, fin = sortie + (Math.PI / 2) * rayon, manoeuvre = this.d < fin + 3;
    let voulu = manoeuvre ? 5 : 11.5, bloque = false;
    const fx = Math.sin(this.cap), fz = Math.cos(this.cap), dk = (kart.x - this.x) * fx + (kart.z - this.z) * fz, lk = Math.abs((kart.x - this.x) * fz - (kart.z - this.z) * fx);
    // Le bloc : l'autobus est tassé à droite juste avant la caserne; le camion sort le nez en travers de la rue jusqu'à toucher l'autobus.
    // Pas de place entre les deux : on ralentit, ou ben on passe par le trottoir. Si on essaye quand même, le camion nous rentre dedans.
    const bloc = bus && bus.sens > 0 && !bus.vuP && bus.s > sd - 90 && kart.s < sd + 1 && this.pause < 3.4;
    const enPlace = bloc && bus.s > sd + BLOC_BUS.ds - .7 && bus.v < .3 && bus.decal < BLOC_BUS.decal + .12, dA = sortie - .3, dP = sortie + .64 * rayon;
    this.bloc = bloc && this.d > dA - 1; this.blocT = this.bloc ? (this.blocT || 0) + dt : 0; if (this.blocT > 8) this.pause = Math.max(this.pause, 3.4); // (jamais plus que 8 s)
    if (this.d < 8 && !bloc) { // pas encore dans' rue : on attend que la voie soit libre
      if (kart.s > sd - 32 && kart.s < sd + 6 && kart.lat > -12 && kart.lat < 6.5) { voulu = 0; bloque = kart.s > sd - 14; }
      if (bus && Math.abs(bus.s - sd) < 6 && bus.v > .5) voulu = 0;
      // les chars, les vélos pis le reste de la circulation qui passent devant la caserne : on attend qu'y soient passés
      for (const a of vois) { if (a.camion === this || a.joueur || a.s == null || a.lat == null || a.pieton || !gabarit(a) || Math.abs(a.lat) > 6.6) continue;
        const vs = a.vs ?? 0; if ((a.lat > 0 && a.s > sd - 34 && a.s < sd + 8 && vs > -.5) || (a.lat <= 0 && a.s < sd + 34 && a.s > sd - 8 && vs < .5)) { voulu = 0; break; } }
    }
    // rendu sur Monk vers le nord : ce qu'il y a devant dans sa voie (chars, vélos, police, les petits vieux), on suit pis on arrête
    if (!manoeuvre) for (const a of vois) {
      if (a.camion === this || a.joueur || a.s == null || a.lat == null || a.actif === false || (a.m && a.m.visible === false) || (a.racine && a.racine.visible === false)) continue;
      const [eW, eL] = emprise(a, this.cap), ds = this.s - a.s; if (ds <= 0 || ds > 45 || Math.abs(a.lat - this.lat) > eW + POMPIER.demi + .2) continue;
      const vc = Math.sqrt(2 * 5 * Math.max(0, ds - eL - POMPIER.av - 2)) + Math.max(0, -(a.vs ?? 0)) * .85;
      voulu = Math.min(voulu, a.coureur ? Math.max(2.5, vc) : vc); // un coureur planté devant : on ralentit, on attend pas (on le tasse en passant)
    }
    const kDevant = dk > 0 && dk < 7 + this.v * 1.3 && lk < 2.3;
    if (kDevant) { if (!bloc || this.d > dP + .3) voulu = Math.min(voulu, Math.max(0, (dk - 7) * 1.2)); bloque = true; }
    this.attK = kDevant && !bloc && this.d > 8 && Math.abs(kart.avance || 0) < .8 ? (this.attK || 0) + dt : 0;
    if (this.attK > 2.5) voulu = Math.max(voulu, 1.2); // le kart reste planté là : on avance doucement pis on le tasse (sinon tout le monde reste pogné derrière)
    if (bus && !manoeuvre && bus.sens < 0) { const e = this.s - bus.s; if (e > 0 && e < 18) voulu = Math.min(voulu, bus.v); }
    // L'autobus est arrêté à côté : le camion se tasse sur la ligne pis attend un peu. On passe pas entre les deux.
    if (bloc) {
      if (!enPlace) voulu = Math.max(0, Math.min(5, (dA - this.d) * 1.6)); // le nez dans' rue, on attend que l'autobus soit tassé
      else voulu = Math.max(0, Math.min(2.2, (dP - this.d) * 2.2)); // pis on avance jusqu'à l'autobus, kart ou pas kart
      if (enPlace && this.d > dP - .08 && this.v < .3) this.pause += dt;
      if (Math.abs(kart.s - (sd - 12)) < 22) bloque = true;
    }
    if (bloque && this.klaxon <= 0) { this.klaxon = 2.4; evenement("corne"); }
    this.v += borne(voulu - this.v, -7 * dt, (manoeuvre ? 3 : 2.4) * dt); if (this.v < .02) this.v = 0;
    { const d1 = this.d + this.v * dt; // le garde-fou, avec la boîte des morceaux (l'autobus du bloc, lui, on le touche exprès : on s'arrête juste dessus)
      if (this.v > 0 && rentre(this, 5.95, 1.3, this.poseD(this.d), this.poseD(d1), vois.filter((a) => a.camion !== this && !(this.bloc && a === bus)))) this.v = 0; }
    this.d += this.v * dt; this.angle += (this.v * dt) / .55; this.place();
    if (this.porte.mesh && this.d > sortie + 4) this.porte.mesh.scale.y = Math.min(1, this.porte.mesh.scale.y + dt * .45); // y referment la porte
    if (this.s < -12 || this.s < kart.s - 120) { this.etat = "fini"; this.racine.visible = false; }
  }
  // Le kart vient de se faire frapper : le camion donne un p'tit coup en avant (pas plus loin que l'autobus).
  cogne() { if (this.bloc) this.d = Math.min(this.d + .12, POMPIER.sortie + .66 * POMPIER.rayon); this.klaxon = 0; }
  // Le camion vu par les autres (coureurs, chars) : quatre morceaux sur sa longueur, parce qu'en travers de la rue un seul cercle suffit pas.
  morceaux() {
    if (!this.racine.visible || this.etat === "dodo" || this.etat === "fini") return [];
    const s = Math.sin(this.cap), c = Math.cos(this.cap);
    const manoeuvre = this.d < POMPIER.sortie + (Math.PI / 2) * POMPIER.rayon + 3; // (en train de sortir pis de tourner : le derrière balaye large, on attend plus loin)
    return [4.5, 1.5, -1.5, -4.4].map((f) => { const x = this.x + s * (f + .1), z = this.z + c * (f + .1), q = Trajet.projette(x, z); return { x, z, s: q.s, lat: q.lat, L: 3, demi: 1.3, long: 1.6, vx: this.vx || 0, vz: this.vz || 0, vs: this.vs || 0, actif: true, camion: this, manoeuvre }; });
  }
  // Où le nez du camion va passer dans les prochaines secondes, pendant qu'y sort pis tourne (pour les coureurs seulement) : y
  // l'attendent avant, au lieu de se faire tasser par le nez qui tourne.
  futur() {
    if (this.etat !== "roule" || !this.racine.visible) return [];
    const fin = POMPIER.sortie + (Math.PI / 2) * POMPIER.rayon; if (this.d > fin + 1) return [];
    const r = [];
    for (const k of [2.5, 5, 7.5]) { const p = this.poseD(Math.min(this.d + k, fin + 1)), s = Math.sin(p.cap), c = Math.cos(p.cap);
      for (const f of [4.4, 1.4]) { const x = p.x + s * f, z = p.z + c * f, q = Trajet.projette(x, z); r.push({ x, z, s: q.s, lat: q.lat, L: 3, demi: 1.3, long: 1.6, vx: 0, vz: 0, vs: 0, actif: true, camion: this, futur: true }); } }
    return r;
  }
  // Volume de la sirène, selon la distance.
  volume(x, z) { return this.allume ? .17 * Math.max(0, 1 - Math.hypot(this.x - x, this.z - z) / 190) ** 1.5 : 0; }
  dessine(t) {
    this.racine.position.set(this.x, 0, this.z); this.racine.rotation.set(0, this.cap, 0);
    this.racine.visible = this.etat !== "dodo" && this.etat !== "fini"; // dans' caserne, porte fermée : on le dessine pas
    const on = this.allume, p = (t * 2.3) % 1, flash = ((t * 8) % 1) < .35;
    this.feuG.color.setHex(on && p < .5 ? 0xff2b2b : 0x5a1418); this.feuD.color.setHex(on && p >= .5 ? 0xff2b2b : 0x5a1418); this.feuB.color.setHex(on && flash && p < .5 ? 0xffffff : 0x9aa0b0);
  }
  // Repousse un cercle hors du camion (même affaire que l'autobus).
  degage(x, z, r, frappe) {
    if (!this.racine.visible) return;
    const dx = x - this.x, dz = z - this.z, s = Math.sin(this.cap), c = Math.cos(this.cap), f = dx * s + dz * c - .1, d = dz * s - dx * c, D = POMPIER.demi + .05, F = 5.95;
    if (Math.abs(f) > F + r || Math.abs(d) > D + r) return;
    let ed = d - borne(d, -D, D), ef = f - borne(f, -F, F), q = Math.hypot(ed, ef), prof;
    if (q > r) return;
    if (q < 1e-4) { const a = D - Math.abs(d), b = F - Math.abs(f); if (a < b) { ed = Math.sign(d) || 1; ef = 0; prof = a + r; } else { ed = 0; ef = Math.sign(f) || 1; prof = b + r; } } else { ed /= q; ef /= q; prof = r - q; }
    frappe(ef * s - ed * c, ef * c + ed * s, prof, s * this.v, c * this.v);
  }
}
