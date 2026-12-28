"use strict";
// Le kart : le modèle (vu surtout de dos) et sa physique simple avec un brin d'inertie.

// ------------------------------------------------------------------ collisions : une grille pour trouver vite les murs proches
const Obstacles = (() => {
  const T = 8, g = new Map(), murs = [], ronds = [];
  const cle = (i, j) => i * 4096 + j;
  const mets = (i, j, quoi, v) => { const k = cle(i, j); let c = g.get(k); if (!c) g.set(k, (c = { m: [], r: [] })); c[quoi].push(v); };
  function charge(lm, lr) {
    for (const [a, b, c, d] of lm) {
      const L = Math.hypot(c - a, d - b);
      if (L < .02) continue;
      const i = murs.push([a, b, c, d, (c - a) / L, (d - b) / L, L]) - 1, n = Math.ceil(L / 3), vu = new Set();
      for (let k = 0; k <= n; k++) { const x = Math.floor((a + ((c - a) * k) / n) / T), z = Math.floor((b + ((d - b) * k) / n) / T); for (let e = -1; e <= 1; e++) for (let f = -1; f <= 1; f++) vu.add(cle(x + e, z + f)); }
      for (const k of vu) { let q = g.get(k); if (!q) g.set(k, (q = { m: [], r: [] })); q.m.push(i); }
    }
    for (const o of lr) { const i = ronds.push(o) - 1, x = Math.floor(o.x / T), z = Math.floor(o.z / T); for (let e = -1; e <= 1; e++) for (let f = -1; f <= 1; f++) mets(x + e, z + f, "r", i); }
  }
  // Repousse un cercle hors de tout ce qui est solide. Appelle frappe(nx, nz, profondeur).
  // (cx, cz) = centre du véhicule : si le cercle a passé de l'autre bord d'un mur, on le ramène du bon côté.
  function degage(x, z, r, frappe, cx, cz) {
    const c = g.get(cle(Math.floor(x / T), Math.floor(z / T)));
    if (!c) return;
    for (const i of c.m) {
      const m = murs[i], t = borne((x - m[0]) * m[4] + (z - m[1]) * m[5], 0, m[6]), px = m[0] + m[4] * t, pz = m[1] + m[5] * t, dx = x - px, dz = z - pz, d = Math.hypot(dx, dz);
      let k = 1 / (d || 1), prof = r - d;
      if (cx !== undefined && d < 1.2) { const a = (cx - m[0]) * m[5] - (cz - m[1]) * m[4], b = (x - m[0]) * m[5] - (z - m[1]) * m[4]; if (a * b < 0) { const q = a / (a - b), l = (cx + (x - cx) * q - m[0]) * m[4] + (cz + (z - cz) * q - m[1]) * m[5]; if (l >= 0 && l <= m[6]) { k = -k; prof = r + d; } } }
      if (prof > 0 && d > 1e-5) { frappe(dx * k, dz * k, prof); x += dx * k * prof; z += dz * k * prof; }
    }
    for (const i of c.r) {
      const o = ronds[i], dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz), R = r + o.r;
      if (d < R && d > 1e-5) { frappe(dx / d, dz / d, R - d); x += (dx / d) * (R - d); z += (dz / d) * (R - d); }
    }
  }
  // Distance libre entre deux points (pour que la caméra ne rentre pas dans les murs).
  function rayon(x0, z0, x1, z1) {
    const dx = x1 - x0, dz = z1 - z0; let best = 1;
    for (let k = 0; k <= 4; k++) {
      const c = g.get(cle(Math.floor((x0 + (dx * k) / 4) / T), Math.floor((z0 + (dz * k) / 4) / T)));
      if (!c) continue;
      for (const i of c.m) { const m = murs[i], ex = m[2] - m[0], ez = m[3] - m[1], q = dx * ez - dz * ex; if (Math.abs(q) < 1e-9) continue; const t = ((m[0] - x0) * ez - (m[1] - z0) * ex) / q, u = ((m[0] - x0) * dz - (m[1] - z0) * dx) / q; if (t > 0 && t < best && u >= 0 && u <= 1) best = t; }
    }
    return best;
  }
  return { charge, degage, rayon };
})();

// ------------------------------------------------------------------ le modèle
function fabriqueKart(matEns) {
  const uni = new THREE.MeshLambertMaterial({ vertexColors: true }), noir = new THREE.MeshBasicMaterial({ color: 0x1d1f38, side: THREE.BackSide });
  const maille = (f, ep) => { const g = new THREE.Group(), m = new THREE.Mesh(f.geometrie(false), uni); m.castShadow = true; g.add(m); if (ep) g.add(new THREE.Mesh(f.contour(ep), noir)); return g; };
  const bleu = teinte("#2468ee"), bleuP = teinte("#6fb4ff"), blanc = teinte("#ffffff"), jaune = teinte("#ffcc1f"), N = teinte("#2b2d47"), gris = teinte("#aab4cc"), grisP = teinte("#eef2fb"), rouge = teinte("#ee2f3a"), peau = teinte("#f7c59c"), jean = teinte("#33406b");
  const racine = new THREE.Group(); racine.rotation.order = "YXZ";
  const caisse = new THREE.Group(); racine.add(caisse);

  // Grandeur d'un vrai kart de location : 1,95 m de long, 1,40 m de large, le siège presque à terre.
  const f = new Forge();
  f.bombe(0, .055, 0, .84, .045, 1.62, .02, N);                                       // plancher
  f.bombe(0, .17, .79, .66, .2, .42, .09, bleu, { haut: bleuP });                     // nez
  f.bombe(0, .3, .53, .52, .26, .07, .035, blanc);                                     // plaque avant
  for (const x of [-1, 1]) {
    f.bombe(x * .46, .15, -.04, .22, .2, .74, .08, blanc, { haut: blanc });            // pontons
    f.bombe(x * .465, .225, -.04, .12, .07, .6, .03, rouge);
    f.tige([x * .28, .12, .44], [x * .5, .12, .5], .018, 5, gris);                      // biellettes
  }
  f.bombe(0, .11, 1.0, 1.08, .12, .12, .05, jaune);                                    // pare-chocs avant
  f.bombe(0, .17, -.87, 1.34, .18, .17, .07, jaune);                                   // pare-chocs arrière
  f.bombe(.36, .25, -.47, .24, .23, .3, .05, gris, { haut: grisP });                   // moteur, à gauche comme les vrais
  // le muffler sur le côté (déc. 2026) : le tuyau sort du moteur, recule en arrière de la roue, pis le muffler couché pointe vers la gauche,
  // par-dessus le pare-chocs, avec son bout noirci qui dépasse du kart (c'est par là que sort la boucane noire)
  const chrome = teinte("#d9dee8"), chromeF = teinte("#9aa3b5");
  f.tige([.36, .27, -.6], [.4, .3, -.72], .042, 10, chromeF); f.tige([.4, .3, -.72], [.46, .37, -.84], .042, 10, chromeF);
  f.tige([.44, .38, -.84], [.72, .38, -.84], .085, 14, chrome);                                                  // le muffler
  for (const x of [.5, .66]) f.tige([x, .38, -.84], [x + .022, .38, -.84], .093, 14, chromeF);                   // colliers
  f.tige([.72, .38, -.84], [.8, .385, -.84], .05, 12, chromeF); f.tige([.8, .385, -.84], [.835, .385, -.84], .057, 12, N); // le bout noirci
  for (const x of [.51, .67]) f.tige([x, .2, -.84], [x, .31, -.84], .014, 5, N);                                 // supports sur le pare-chocs
  f.empile(0, .3, -.36, 0, 1, 1, 1, -.32); f.bombe(0, 0, 0, .42, .5, .14, .05, N, { haut: teinte("#4a4f74") }); f.depile(); // dossier
  f.bombe(0, .12, -.24, .4, .12, .34, .05, N);                                          // siège
  f.tige([0, .16, .52], [0, .47, .21], .02, 6, N);                                       // colonne de direction
  caisse.add(maille(f, .014));

  // plaque d'immatriculation pis fleur de lys sur le dossier (c'est ça que la caméra voit)
  const pl = new Forge();
  pl.empile(0, .2, -.966, Math.PI); pl.panneau(-.16, -.075, 0, .32, .15, BLANC, uvPlaque()); pl.depile();
  pl.empile(0, .39, -.475, Math.PI, 1, 1, 1, .32); pl.panneau(-.12, -.11, 0, .24, .22, BLANC, uvLys()); pl.depile();
  caisse.add(new THREE.Mesh(pl.geometrie(), matEns));

  // volant
  const v = new Forge(), volant = new THREE.Group(); v.empile(0, 0, 0, 0, 1, 1, 1, Math.PI / 2);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, b = ((i + 1) / 14) * TAU; v.tige([Math.cos(a) * .14, 0, Math.sin(a) * .14], [Math.cos(b) * .14, 0, Math.sin(b) * .14], .022, 6, N); } v.tige([-.14, 0, 0], [.14, 0, 0], .016, 5, gris); v.depile();
  volant.add(maille(v)); volant.position.set(0, .5, .19); volant.rotation.order = "YXZ"; caisse.add(volant);

  // le pilote, assis : manteau rouge, jeans, bottes, tuque à pompon
  const p = new Forge();
  p.bombe(0, .42, -.26, .4, .46, .26, .1, rouge, { haut: teinte("#ff5a58") }); p.bombe(0, .21, -.25, .42, .06, .28, .03, blanc);
  for (const x of [-1, 1]) {
    p.tige([x * .1, .17, -.17], [x * .12, .27, .15], .075, 8, jean); p.tige([x * .12, .27, .15], [x * .11, .13, .44], .06, 8, jean); p.bombe(x * .11, .1, .5, .11, .09, .17, .04, N);
    p.tige([x * .19, .58, -.25], [x * .22, .44, -.04], .055, 8, rouge); p.tige([x * .22, .44, -.04], [x * .12, .5, .14], .05, 8, rouge); p.boule(x * .12, .5, .16, .045, .045, .045, N, undefined, 8, 6);
  }
  const corps = maille(p, .012); caisse.add(corps);
  const t = new Forge();
  t.boule(0, .26, .01, .31, .3, .29, peau, undefined, 14, 10); t.boule(0, .23, .3, .065, .06, .06, teinte("#f2a97e")); for (const x of [-.11, .11]) t.boule(x, .31, .27, .035, .055, .03, N); for (const x of [-.31, .31]) t.boule(x, .24, 0, .05, .07, .05, peau);
  t.tour(0, 0, 0, [[.325, .34], [.35, .37], [.35, .47], [.325, .5]], 16, blanc, { lisse: true }); t.tour(0, 0, 0, [[.325, .48], [.315, .6], [.23, .72], [.1, .79], [0, .8]], 16, rouge, { lisse: true }); t.tour(0, 0, 0, [[.318, .585], [.285, .655]], 16, blanc);
  t.tour(0, 0, 0, [[.2, -.08], [.25, -.03], [.25, .03], [.2, .07]], 14, jaune, { lisse: true });
  const tete = maille(t, .035); tete.scale.set(.42, .42, .42); tete.position.set(0, .64, -.25); caisse.add(tete); // une vraie tête : 26 cm de large
  const pp = new Forge(); pp.boule(0, .1, 0, .15, .145, .15, teinte("#dfe8f6"), blanc, 12, 9); const pompon = maille(pp, .035); pompon.position.set(0, .78, 0); tete.add(pompon);
  const fo = new Forge(); fo.bombe(0, -.02, -.2, .17, .05, .42, .025, jaune); fo.bombe(0, -.02, -.5, .19, .05, .26, .025, rouge); fo.bombe(0, -.02, -.72, .21, .05, .2, .025, jaune); const foulard = maille(fo, .03); foulard.position.set(.06, .02, -.2); tete.add(foulard);

  // roues : avant 28 cm, arrière 31 cm de diamètre, comme un kart de location
  const roues = [];
  for (const [x, z, r, l, av] of [[-.56, .5, .14, .13, 1], [.56, .5, .14, .13, 1], [-.6, -.55, .155, .2, 0], [.6, -.55, .155, .2, 0]]) {
    const w = new Forge(); w.roue(0, 0, 0, r, l, teinte("#34364f"), jaune, 14); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; for (const s of [-1, 1]) w.boule(s * l * .42, Math.cos(a) * r * .42, Math.sin(a) * r * .42, .012, .018, .018, N, undefined, 5, 3); }
    const g = new THREE.Group(), m = maille(w, .012); g.add(m); g.position.set(x, r, z); caisse.add(g); roues.push({ g, m, r, av });
  }
  // Éric Lasnier au volant quand c'est le joueur qui prend le kart (le gars en manteau rouge, quand c'est un adversaire)
  const eric = fabriqueEric(); caisse.add(eric.corps, eric.tete); eric.corps.visible = eric.tete.visible = false;
  return { racine, caisse, roues, volant, tete, pompon, foulard, corps, eric };
}
// Anime le kart (le nôtre ou celui d'un adversaire) : suspension, roues, volant, tête, pompon, foulard.
function animeKart(m, e) {
  const vib = Math.sin(e.t * 46) * .006 * (.4 + borne(Math.abs(e.v) / 10, 0, 1));
  m.caisse.position.y = borne(e.pompe, -.1, .16) * .55 + vib * .6; m.caisse.rotation.set(e.tangage, 0, e.roulis);
  for (const r of m.roues) { r.m.rotation.x = (r.av ? e.dist : e.distArr) / r.r; r.g.rotation.y = r.av ? -e.braquage * .45 : 0; }
  m.volant.rotation.set(-.75, 0, e.braquage * 1.1);
  m.tete.rotation.set(-e.tangage * 1.4, -e.braquage * .32, -e.roulis * .9 + e.braquage * .05);
  if (m.eric) { const r = m.tete.rotation; m.eric.tete.rotation.set(r.x, r.y, r.z); }
  if (!m.pompon) return;
  m.pompon.position.x = -e.braquage * .05 + Math.sin(e.t * 13) * .008; m.pompon.position.y = .78 - borne(e.pompe * 1.2, -.05, .05);
  const k = borne(Math.abs(e.v) / REGL.vmax, 0, 1); m.foulard.rotation.set(-.95 * (1 - k) + Math.sin(e.t * 17) * .13 * k + .08, Math.sin(e.t * 11) * .16 * k + e.braquage * .25, 0);
}
let _uvPlaque = null, _uvLys = null;
function uvPlaque() { return _uvPlaque || (_uvPlaque = Enseignes.dessine(220, 110, (g, w, h) => { g.fillStyle = ENCRE; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; rond(g, 5, 5, w - 10, h - 10, 8); g.fill(); texteAjuste(g, "MONK 36", w / 2, 50, 190, 54, { col: "#1f54b8" }); texteAjuste(g, "Je me souviens", w / 2, 90, 170, 22, { col: "#1f54b8" }); })); }
function uvLys() { return _uvLys || (_uvLys = Enseignes.dessine(120, 112, (g, w, h) => { g.fillStyle = "#fff"; g.translate(w / 2, 4); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 5, 62); g.quadraticCurveTo(s * 10, 24, s * 34, 26); g.quadraticCurveTo(s * 54, 32, s * 46, 56); g.quadraticCurveTo(s * 40, 64, s * 32, 56); g.quadraticCurveTo(s * 36, 44, s * 27, 44); g.quadraticCurveTo(s * 15, 46, s * 14, 66); g.closePath(); g.fill(); } g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(22, 30, 9, 64); g.lineTo(-9, 64); g.quadraticCurveTo(-22, 30, 0, 0); g.fill(); g.fillRect(-28, 66, 56, 9); g.beginPath(); g.moveTo(-8, 78); g.lineTo(8, 78); g.lineTo(0, 106); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 11, 78); g.quadraticCurveTo(s * 14, 96, s * 28, 98); g.quadraticCurveTo(s * 20, 88, s * 22, 78); g.fill(); } })); }

// ------------------------------------------------------------------ la physique
const REGL = { vmax: 16.8, accel: 10.5, frein: 24, recul: 6, roule: 1.9, adherence: 6.2, virage: 2.15 };

class Kart {
  // mod : la monture qu'on conduit (le kart, le bikexi ou le quadriporteur, voir course.js); la physique est la même pour les trois.
  constructor(mod) { this.m = mod; this.sorte = mod.sorte; this.remets(S_DEPART - 1.1, 2.95); }
  prend(mod) { this.m = mod; this.sorte = mod.sorte; }
  remets(s, lat, cap) { // cap : le cap voulu (au départ dans le parc); sinon celui de Monk
    const p = Trajet.point(s, lat);
    this.x = p.x; this.z = p.z; this.cap = cap ?? p.cap; this.vx = this.vz = 0; this.y = 0; this.vy = 0; this.braquage = 0; this.roulis = this.tangage = 0; this.angleRoues = 0; this.temps = 0; this.coup = 0; this.s = s; this.lat = lat; this.surface = "rue"; this.avance = 0; this.glisse = 0; this.pompe = 0; this.vpompe = 0; this.dist = 0; this.distArr = 0; this.patine = 0; this.crie = 0;
  }
  get kmh() { return Math.abs(this.avance) * 3.6; }
  // c = { gaz, frein, gauche, droite }
  avanceTemps(dt, c, evenement) {
    this.temps += dt;
    const fx = Math.sin(this.cap), fz = Math.cos(this.cap), rx = -fz, rz = fx;
    let av = this.vx * fx + this.vz * fz, lt = this.vx * rx + this.vz * rz;
    const voulu = (c.droite ? 1 : 0) - (c.gauche ? 1 : 0);
    this.braquage += (voulu - this.braquage) * Math.min(1, dt * (voulu ? 7 : 10));
    const mou = this.surface === "gazon" ? .55 : this.surface === "trottoir" ? .72 : 1, vmax = REGL.vmax * mou;
    // gaz pis frein en même temps : les roues d'en arrière spinnent, les pneus crient pis ça boucane (on reste sur place, ou on freine en crissant)
    const brule = c.gaz && c.frein;
    if (brule) { if (Math.abs(av) > 2) av -= Math.sign(av) * REGL.frein * .8 * dt; else av -= Math.sign(av) * Math.min(Math.abs(av), 9 * dt); }
    else {
      if (c.gaz) av += REGL.accel * (1 - Math.max(0, av) / vmax) * (av > vmax ? 1.4 : 1) * dt; else av -= Math.sign(av) * Math.min(Math.abs(av), (REGL.roule + Math.abs(av) * .22) * dt);
      if (c.frein) av = av > .3 ? Math.max(0, av - REGL.frein * dt) : Math.max(-REGL.recul, av - 7 * dt);
    }
    this.patine = brule ? Math.min(1, this.patine + dt * 5) : Math.max(0, this.patine - dt * 4); this.crie = this.patine * (brule ? 1 : .6);
    if (brule && voulu && Math.abs(av) < 2.5) this.cap -= voulu * 1.5 * this.patine * dt; // en braquant, ça tourne sur place
    const t = borne(Math.abs(av) / 5.5, 0, 1), rapide = borne(Math.abs(av) / REGL.vmax, 0, 1);
    const taux = REGL.virage * adouci(t) * (1 - .42 * rapide) * (av < 0 ? -1 : 1);
    this.cap -= this.braquage * taux * dt;
    // coup de pouce : quand on lâche les boutons, le kart se r'place tranquillement dans le sens de la rue
    if (!voulu && av > 4 && this.surface === "rue" && Math.abs(this.lat) < 8) { let d = Trajet.point(this.s + 6).cap - this.cap; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) > 2.2) d = Math.atan2(Math.sin(d + Math.PI), Math.cos(d + Math.PI)); if (Math.abs(d) < .55) this.cap += d * (1 - Math.exp(-dt * 1.3)); }
    // l'inertie : on garde un peu de la vieille direction, donc ça glisse quand on braque fort
    const adh = REGL.adherence * (1 - .45 * Math.abs(this.braquage) * rapide) * (mou < 1 ? .8 : 1);
    lt *= Math.exp(-adh * dt); av -= Math.abs(this.braquage) * rapide * 2.2 * dt;
    const f2x = Math.sin(this.cap), f2z = Math.cos(this.cap);
    this.vx = fx * av + rx * lt; this.vz = fz * av + rz * lt;
    { const r2x = -f2z, r2z = f2x, v = Math.hypot(this.vx, this.vz); if (v > .01) { const a = this.vx * f2x + this.vz * f2z, b = this.vx * r2x + this.vz * r2z; this.vx = f2x * a + r2x * b; this.vz = f2z * a + r2z * b; } }
    const x0 = this.x, z0 = this.z; this.x += this.vx * dt; this.z += this.vz * dt;
    // deux cercles : le nez pis le derrière
    for (const d of [.42, -.42]) {
      Obstacles.degage(this.x + f2x * d, this.z + f2z * d, .58, (nx, nz, prof) => {
        this.x += nx * prof; this.z += nz * prof;
        const vn = this.vx * nx + this.vz * nz;
        if (vn < 0) { this.vx -= nx * vn * 1.38; this.vz -= nz * vn * 1.38; const fr = 1 - Math.min(.25, -vn * .02); this.vx *= fr; this.vz *= fr; if (vn < -2.2 && this.temps - this.coup > .35) { this.coup = this.temps; this.vpompe -= Math.min(2.4, -vn * .2); evenement("mur", -vn); } this.cap += borne(nx * f2z - nz * f2x, -1, 1) * Math.sign(d) * Math.min(.06, -vn * .006); }
        // on longe le mur au lieu de rester collé dedans
        const face = -(f2x * nx + f2z * nz); if (c.gaz && face > .05 && face < .93) { const sens = f2x * nz - f2z * nx; this.cap -= Math.sign(sens) * face * dt * 2.6; }
      }, this.x, this.z);
    }
    this.garde(x0, z0);
    const q = Trajet.projette(this.x, this.z); this.s = q.s; this.lat = q.lat;
    // les nouvelles rues (Denonville, le parc Émery-Sauvé, le passage Albert-Millaire) : le sol se lit en (x, z); on en sort juste par le passage
    const nv = Ville.dansNouv(this.x, this.z), lim = q.lat < 0 && q.s > 450 && q.s < 668 ? 90 : 27;
    if (!nv && Math.abs(q.lat) > lim) { if (this._nv) { this.x = x0; this.z = z0; this.vx *= -.3; this.vz *= -.3; } else { const p = Trajet.point(q.s, Math.sign(q.lat) * lim); this.x = p.x; this.z = p.z; this.vx *= .5; this.vz *= .5; } }
    this._nv = Ville.dansNouv(this.x, this.z);
    const sol = this._nv ? Ville.solXZ(this.x, this.z) : Ville.sousRoues(q.s, q.lat); if (sol.type !== this.surface) { if (Math.abs(av) > 3 && sol.h !== this._h) { this.vpompe += .9; evenement("bordure", Math.abs(av)); } this.surface = sol.type; } this._h = sol.h;
    // hauteur et petits sauts
    const monte = sol.type === "rue" && this.y <= (this._hAvant ?? sol.h) + .01 ? Math.max(0, sol.h - (this._hAvant ?? sol.h)) : 0; this._hAvant = sol.h; // un dos d'âne : le sol monte doucement sous les roues
    this.vy -= 22 * dt; this.y += this.vy * dt; if (this.y < sol.h) { if (this.vy < -2.5) this.vpompe += this.vy * .3; this.y = sol.h; this.vy = monte > 0 && monte < .02 ? monte / dt : 0; if (monte > 0 && monte < .02) this.vpompe += (monte / dt) * 1.6; } else if (this.vy <= 0 && this.y - sol.h < .05) { this.y = sol.h; this.vy = 0; }
    if (this.y <= sol.h + .01 && !this._nid) for (const [s, l] of Ville.NIDS) if (Math.abs(s - q.s) < .9 && Math.abs(l - q.lat) < 1 && Math.abs(av) > 6) { this.vy = 2.1; this._nid = .6; evenement("nid", av); }
    if (this._nid) this._nid = Math.max(0, this._nid - dt);
    this.avance = this.vx * f2x + this.vz * f2z; this.glisse = this.vx * -f2z + this.vz * f2x;
    // animation
    this.vpompe += (-this.pompe * 260 - this.vpompe * 15) * dt; this.pompe += this.vpompe * dt;
    this.dist += this.avance * dt; this.distArr += (this.avance + this.patine * 26) * dt;
    const acc = (c.gaz ? -1 : 0) + (c.frein && this.avance > 1 ? 1.6 : 0);
    this.tangage += (acc * .035 - this.tangage) * Math.min(1, dt * 7); this.roulis += (this.braquage * rapide * .11 + this.glisse * .012 - this.roulis) * Math.min(1, dt * 8);
  }
  // Le centre du kart traverse jamais un mur, peu importe qui le pousse.
  garde(x0, z0) { if (Obstacles.rayon(x0, z0, this.x, this.z) < 1) { this.x = x0; this.z = z0; this.vx *= .3; this.vz *= .3; } }
  dessine(t) {
    const m = this.m; m.racine.position.set(this.x, this.y, this.z); m.racine.rotation.set(0, this.cap, 0);
    m.anime({ v: this.avance, braquage: this.braquage, tangage: this.tangage, roulis: this.roulis, pompe: this.pompe, dist: this.dist, distArr: this.distArr, patine: this.patine, t });
  }
}
