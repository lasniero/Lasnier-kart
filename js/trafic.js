"use strict";
// La circulation : les feux de Jolicoeur, les chars pis les vélos sur Monk, le trafic de travers sur Jolicoeur (avec la 37),
// le char qui sort de la ruelle au départ, le char de police 15-3, pis les BIXI des stations qu'on peut faire revoler.

const sJoli = (l) => 330.1 + l * .0263; // le centre de Jolicoeur (un brin en biais)
let matUniT = null;
const MAT_UNI = () => matUniT || (matUniT = new THREE.MeshLambertMaterial({ vertexColors: true }));
// un vrai char (autos.js) : berline, hatchback, VUS ou fourgonnette, avec sa vraie longueur pis sa vraie largeur
function nouveauChar(R, nom, col) { const n = nom || TYPES_CHARS[(R() * TYPES_CHARS.length) | 0], c = col || COULEURS_CHARS[(R() * COULEURS_CHARS.length) | 0], m = charRealiste(n, c), M = MODELES_AUTO[n]; return { m, nom: n, L: M.L, demi: M.W / 2 + .02 }; }
// cap d'un véhicule qui roule en (s, lat) dans la direction (ds, dl)
const capDe = (s, lat, ds, dl) => { const a = Trajet.point(s, lat), b = Trajet.point(s + ds, lat + dl); return Math.atan2(b.x - a.x, b.z - a.z); };

// ------------------------------------------------------------------ le garde-fou : jamais deux véhicules un dans l'autre
// Profondeur du chevauchement de deux boîtes orientées (centre x z, cap, demi-longueur F, demi-largeur D); 0 si elles se touchent pas.
function profBoites(ax, az, ac, aF, aD, bx, bz, bc, bF, bD) {
  const afx = Math.sin(ac), afz = Math.cos(ac), bfx = Math.sin(bc), bfz = Math.cos(bc), dx = bx - ax, dz = bz - az;
  const ff = Math.abs(afx * bfx + afz * bfz), fs = Math.abs(afx * bfz - afz * bfx);
  let m = aF + bF * ff + bD * fs - Math.abs(dx * afx + dz * afz); if (m <= 0) return 0;
  let o = aD + bF * fs + bD * ff - Math.abs(dx * afz - dz * afx); if (o <= 0) return 0; if (o < m) m = o;
  o = bF + aF * ff + aD * fs - Math.abs(dx * bfx + dz * bfz); if (o <= 0) return 0; if (o < m) m = o;
  o = bD + aF * fs + aD * ff - Math.abs(dx * bfz - dz * bfx); if (o <= 0) return 0; return o < m ? o : m;
}
// La boîte d'un véhicule [demi-longueur, demi-largeur, cap], ou null pour ceux qui ont leurs propres règles (le kart, les coureurs,
// les piétons) pis ceux qui sont pas là.
function gabarit(o) {
  if (!o || o.x == null || o.joueur || o.coureur || o.pieton || o.actif === false) return null;
  if (o.vieux) return [o.L / 2, o.demi, 0]; // les petits vieux du coin de l'église (la marchette, la chaise roulante) : un carré
  if ((o.m && o.m.visible === false) || (o.racine && o.racine.visible === false)) return null;
  if (o.camion) return [o.L / 2, o.demi, o.camion.cap];
  return o.L && o.cap != null ? [o.L / 2, o.cyclo ? .3 : o.demi || .9, o.cap] : null;
}
// En passant de la pose p0 à la pose p1 ({ x, z, cap }), « moi » (demi-longueur F, demi-largeur D) rentrerait-tu dans un autre
// véhicule de la liste ou dans un char stationné, plus qu'il y touche déjà? Retourne celui-là, sinon null. C'est le dernier
// recours, après la conduite normale (suivre, céder, arrêter) : on arrête net plutôt que de passer au travers.
// glisse : on avance tout droit dans sa voie (pas de côté); si on s'éloigne de l'autre, un coin qui frotte un brin parce que la rue
// tourne est correct (sinon on resterait collé là pour de bon).
function rentre(moi, F, D, p0, p1, liste, glisse = false) {
  const teste = (x, z, c, f, d) => {
    const dx = x - p1.x, dz = z - p1.z, r = F + D + f + d; if (dx * dx + dz * dz > r * r) return false;
    const d1 = profBoites(p1.x, p1.z, p1.cap, F, D, x, z, c, f, d); if (d1 <= .03) return false;
    const d0 = profBoites(p0.x, p0.z, p0.cap, F, D, x, z, c, f, d); if (d1 <= d0 + 1e-6) return false; // (pas de tolérance : sinon, à pas de tortue, on rentrait dedans petit à petit)
    const ex = x - p0.x, ez = z - p0.z; return !(glisse && d1 < d0 + .005 && d1 < .08 && dx * dx + dz * dz > ex * ex + ez * ez + 1e-4); // (jamais plus que 8 cm en tout)
  };
  for (const a of liste) { if (a === moi) continue; const g = gabarit(a); if (g && teste(a.x, a.z, g[2], g[0], g[1])) return (moi.garde = a); }
  for (const a of Ville.GAREES) if (teste(a.x, a.z, a.cap, a.L / 2, a.demi)) return (moi.garde = a);
  // les chevalets, la pancarte, la terrasse : jamais au travers. Plus sévère que pour un char : on peut en sortir, mais on y rentre pas pis
  // on avance pas dedans (un vélo tassé par un char à côté de lui attend derrière la terrasse, y passe pas au travers)
  const testeB = (x, z, c, f, d) => {
    const dx = x - p1.x, dz = z - p1.z, r = F + D + f + d; if (dx * dx + dz * dz > r * r) return false;
    const d1 = profBoites(p1.x, p1.z, p1.cap, F, D, x, z, c, f, d); if (d1 <= .03) return false;
    return d1 >= profBoites(p0.x, p0.z, p0.cap, F, D, x, z, c, f, d) - 1e-4;
  };
  for (const a of Ville.BARRES || []) if (testeB(a.x, a.z, a.cap, a.L / 2, a.demi)) return (moi.garde = a);
  return null;
}
// Dans un virage (le détour du parc, Jacques-Hertel) : le premier véhicule dans le chemin qu'on va vraiment suivre (pas juste en
// ligne droite devant le nez, sinon un char qui tourne pis celui qui l'attend s'attendent l'un l'autre pour toujours).
// poses : nos poses à 1,5 m, 3 m, 4,5 m... d'ici. Retourne { g : la place libre, va : sa vitesse dans notre sens } ou null.
function cheminLibre(moi, F, D, poses, liste) {
  let r = null; const p0 = { x: moi.x, z: moi.z, cap: moi.cap };
  for (const a of liste.concat(Ville.BARRES || [])) {
    if (a === moi) continue; const g = a.barre ? [a.L / 2, a.demi, a.cap] : gabarit(a); if (!g) continue;
    const dx = a.x - p0.x, dz = a.z - p0.z; if (dx * dx + dz * dz > 22 * 22) continue;
    if (profBoites(p0.x, p0.z, p0.cap, F + .35, D + .2, a.x, a.z, g[2], g[0], g[1]) > 0) continue; // déjà à côté de nous (aussi proche que le chemin qu'on regarde) : le garde-fou s'en occupe
    for (let i = 0; i < poses.length; i++) { const p = poses[i];
      if (profBoites(p.x, p.z, p.cap, F + .35, D + .2, a.x, a.z, g[2], g[0], g[1]) > 0) { const k = (i + 1) * 1.5, va = Math.max(0, (a.vx || 0) * Math.sin(p.cap) + (a.vz || 0) * Math.cos(p.cap)); if (!r || k < r.g) r = { g: k - 1.5, va }; break; } }
  }
  return r;
}
// L'emprise d'un véhicule vue de notre axe (cap) : [demi-largeur, demi-longueur]. Un char en travers (qui traverse Jolicoeur, qui
// tourne au parc) est large de sa longueur.
function emprise(a, cap) {
  const L = (a.L || 2) / 2, W = a.demi || .9, k = a.camion ? a.camion.cap : a.cap; if (k == null) return [W, L];
  const cs = Math.abs(Math.cos(k - cap)), sn = Math.abs(Math.sin(k - cap)); return [sn * L + cs * W, cs * L + sn * W];
}
// Jusqu'où (|lat|) un véhicule de demi-largeur D peut se tasser du côté « cote » (+1 ou -1) entre sA pis sB sans rentrer
// dans un char stationné ni monter sur le trottoir.
function placeCote(cote, sA, sB, D, mB = .15) { // (mB : l'espace qu'on laisse avec la bordure)
  let m = Math.min(Ville.bordure(cote, sA), Ville.bordure(cote, (sA + sB) / 2), Ville.bordure(cote, sB)) - mB;
  for (const g of Ville.GAREES) if ((g.lat > 0) === (cote > 0) && g.s + g.L / 2 > sA && g.s - g.L / 2 < sB) m = Math.min(m, Math.abs(g.lat) - g.demi - .15);
  for (const g of Ville.BARRES || []) if (Math.abs(g.lat) < 30 && (g.lat > 0) === (cote > 0) && g.s + g.L / 2 > sA && g.s - g.L / 2 < sB) m = Math.min(m, Math.abs(g.lat) - g.demi - .15);
  return m - D;
}

// ------------------------------------------------------------------ les feux
class Feux {
  constructor(scene, tetes) {
    const g = new THREE.CircleGeometry(.155, 12); this.lampes = [];
    for (const h of tetes) for (const [k, y] of [[0, 3.95], [1, 3.5], [2, 3.05]]) {
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x30303a })), s = Math.sin(h.ry), c = Math.cos(h.ry);
      m.position.set(h.x + s * .515, h.y + y, h.z + c * .515); m.rotation.y = h.ry; scene.add(m); this.lampes.push({ m, k, rue: h.rue });
    }
    this.remets();
  }
  remets() { this.etat = "vert"; this.t = 0; this.fait = [false, false]; this.jhVert = true; this.peint(); }
  // Les deux feux de Jacques-Hertel qu'on voit de la ligne de départ : rouges pendant le décompte, verts au départ.
  depart(vert) { this.jhVert = vert; this.peint(); }
  get monkRouge() { return this.etat !== "vert"; }       // jaune compris : le monde s'arrête
  get joliVert() { return this.etat === "rouge"; }
  get pietonsMonk() { return this.etat === "rouge"; }    // on traverse Monk quand Monk est au rouge
  get pietonsJoli() { return this.etat === "vert"; }
  // Chaque fois qu'un coureur s'en vient au coin (nous autres ou un des deux autres, à l'aller comme au retour), le feu
  // tourne : rouge pour Monk, vert pour Jolicoeur. Ça fait que ça passe sur Jolicoeur quand on arrive. Le rouge dure tant
  // qu'un coureur est dans le bout avant le coin (32 s au plus : arrêté à la ligne, on finit par avoir notre vert).
  maj(dt, tete, coureurs = []) {
    this.t += dt; const der = Parcours.RETOUR, all = Parcours.ALLER;
    this.vientQuelquun = coureurs.some((r) => r.v > -1 && ((r.i === all && r.s > 222 && r.s < 334) || (r.i === der && r.s < 456 && r.s > 327)));
    if (this.etat === "vert") { if (this.vientQuelquun && this.t > 6) this.passe("jaune"); } // au moins 6 s de vert pour Monk, que les files se vident
    else if (this.etat === "jaune" && this.t > 3) this.passe("rouges1");
    else if (this.etat === "rouges1" && this.t > 1) this.passe("rouge");
    else if (this.etat === "rouge" && ((this.t > 16 && !this.vientQuelquun) || this.t > 32)) this.passe("jauneJ");
    else if (this.etat === "jauneJ" && this.t > 2.6) this.passe("rouges2");
    else if (this.etat === "rouges2" && this.t > 1) this.passe("vert");
  }
  passe(e) { this.etat = e; this.t = 0; this.peint(); }
  peint() {
    const m = this.etat === "vert" ? 2 : this.etat === "jaune" ? 1 : 0, j = this.etat === "rouge" ? 2 : this.etat === "jauneJ" ? 1 : 0, ON = [0xff2f2f, 0xffc21a, 0x36ff86], OFF = [0x3a1416, 0x3a2c10, 0x0f3020];
    for (const l of this.lampes) l.m.material.color.setHex(l.k === (l.rue === "monk" ? m : l.rue === "jh" ? (this.jhVert ? 2 : 0) : j) ? ON[l.k] : OFF[l.k]);
  }
}

// ------------------------------------------------------------------ un cycliste (Monk pis Jolicoeur)
function meshCycliste(R) {
  const f = new Forge(), N = teinte("#24262f"), cadre = teinte(["#e8322c", "#2f6fd0", "#2fae7c", "#f4f4f2", "#ffb21a"][(R() * 5) | 0]), linge = teinte(["#3d8ff0", "#ff6fa8", "#ffc52e", "#2fb6c8", "#7cc142", "#f3efe4"][(R() * 6) | 0]), peau = teinte(["#f7cba4", "#d99a6c", "#8a5434", "#f2bd92"][(R() * 4) | 0]), casque = teinte(["#ffffff", "#ff7a2e", "#2b2d47", "#58cfe0"][(R() * 4) | 0]);
  for (const z of [.52, -.52]) f.roue(0, .34, z, .34, .04, N, teinte("#c9ced8"), 12);
  f.tige([0, .34, -.52], [0, .52, -.05], .025, 5, cadre); f.tige([0, .52, -.05], [0, .82, .38], .03, 5, cadre); f.tige([0, .82, .38], [0, .34, .52], .025, 5, cadre); f.tige([0, .52, -.05], [0, .86, -.22], .03, 5, cadre); f.tige([0, .86, -.22], [0, .82, .38], .025, 5, cadre);
  f.tige([-.26, .98, .36], [.26, .98, .36], .02, 5, N); f.bombe(0, .9, -.25, .14, .06, .24, .03, N);
  const jean = teinte(["#2f3f6a", "#3a3a46", "#6b4a3a"][(R() * 3) | 0]);
  f.bombe(0, 1.22, -.12, .38, .52, .24, .1, linge, { n: 2 }); for (const x of [-.1, .1]) { f.tige([x, .92, -.22], [x, .68, .05], .07, 5, jean); f.tige([x, .68, .05], [x, .42, -.02], .06, 5, jean); }
  for (const x of [-.22, .22]) f.tige([x, 1.42, -.08], [x * 1.1, 1.0, .33], .05, 5, linge);
  f.boule(0, 1.62, 0, .14, .16, .15, peau, undefined, 8, 6); f.bombe(0, 1.72, -.01, .3, .14, .34, .1, casque);
  const m = new THREE.Mesh(f.geometrie(false), MAT_UNI()); m.castShadow = true; const racine = new THREE.Group(); racine.add(m); racine.rotation.order = "YXZ";
  return { racine };
}

// ------------------------------------------------------------------ les chars pis les vélos sur Monk
class Trafic {
  constructor(scene) {
    const R = (this.R = hasard(515));
    this.chars = []; for (let i = 0; i < 20; i++) { const a = nouveauChar(R); scene.add(a.m); this.chars.push({ m: a.m, type: a.nom, L: a.L, demi: a.demi, actif: false, v: 0, klaxon: 0, tasse: 0 }); }
    this.velos = []; for (let i = 0; i < 9; i++) { const c = meshCycliste(R); scene.add(c.racine); this.velos.push({ m: c.racine, L: 1.7, demi: .35, actif: false, v: 0, tombe: 0, cyclo: true, klaxon: 0, tasse: 0 }); }
    this.remets();
  }
  // La vitesse selon le rôle : dans notre sens, des lambins qu'on doit dépasser; en face, du monde normal pis des matantes.
  vitesse(c, role) { const R = this.R; return c.cyclo ? 5 + R() * 1.5 : role === "lent" ? 7.2 + R() * 2.4 : role === "matante" ? 6.8 + R() * 1.4 : 11 + R() * 2.5; }
  remets() {
    const R = this.R, depart = [[232, 1, "lent"], [126, 1, "lent"], [150, 1, "lent"], [204, 1, "lent"], [262, 1, "lent"], [378, 1, "lent"], [418, 1, "lent"],
      [64, -1, "n"], [118, -1, "n"], [172, -1, "matante"], [194, -1, "n"], [250, -1, "n"], [350, -1, "n"], [395, -1, "matante"], [417, -1, "n"], [470, -1, "n"], [520, -1, "matante"], [544, -1, "n"]];
    // (pas de lambin vers le sud entre la ruelle pis l'église au départ : il attendait les petits vieux pis bloquait le char de la ruelle)
    this.depEnCours = null;
    this.chars.forEach((c, i) => { if (i >= depart.length) { c.actif = false; c.m.visible = false; c.attente = 2 + i - depart.length; return; } const [s, sens, role] = depart[i]; this.lance(c, s, sens, this.vitesse(c, role)); });
    [[76, 1], [200, 1], [300, 1], [404, 1], [60, -1], [150, -1], [236, -1], [380, -1], [500, -1]].forEach(([s, sens], i) => this.lance(this.velos[i], s, sens, 5 + R() * 1.5));
  }
  lance(c, s, sens, vmax) { Object.assign(c, { s, sens, vmax, v: vmax * .8, actif: true, tombe: 0, tasse: 0, mode: "monk", d: 0, u: 0, arret: 0, dep: 0, depA: null, depT: 0, esq: 0, choc: 0 }); c.lat0 = sens * (c.cyclo ? 3.95 : 2.85); c.lat = c.lat0; c.m.visible = true; this.place(c); }
  // Ce qui est devant (n'importe quel véhicule), dans le corridor du char, peu importe la direction.
  gene(c, liste) {
    const fx = Math.sin(c.cap), fz = Math.cos(c.cap); let r = null;
    for (const a of liste) {
      if (a === c) continue; const dx = a.x - c.x, dz = a.z - c.z, av = dx * fx + dz * fz, la = Math.abs(dx * fz - dz * fx);
      if (a.vieux && av < c.L / 2 + .3) continue; // les petits vieux du coin de l'église à côté du char (pas devant le pare-chocs) : on continue, y nous laissent passer
      const [eW, eL] = emprise(a, c.cap); // (un char en travers, sa longueur est dans notre largeur)
      if (av > 0 && av < 26 && la < eW + c.demi + .2) { const g = av - eL - c.L / 2 - 1.4; if (!r || g < r.g) r = { g, va: Math.max(0, (a.vx || 0) * fx + (a.vz || 0) * fz) }; }
    }
    return r;
  }
  pose(c, s, lat, s2, l2) { const p = Trajet.point(s, lat), q = Trajet.point(s2, l2); c.s = s; c.lat = lat; c.x = p.x; c.z = p.z; c.cap = Math.atan2(q.x - p.x, q.z - p.z); c.vx = Math.sin(c.cap) * c.v; c.vz = Math.cos(c.cap) * c.v; c.vs = 0; c.m.position.set(c.x, Ville.bosse(s, lat), c.z); c.m.rotation.y = c.cap; } // (le dos d'âne de Briand : le char monte dessus)
  // Rue barrée au parc Garneau : on suit le détour (le tour du parc, comme la course), pis on remonte Monk vers le nord.
  majDetour(c, dt, o) {
    let voulu = c.vmax; const vr = Route.virage(c.d); if (vr.angle > .2) { const vc = vr.angle > 1.2 ? 4.5 : 6.5; voulu = Math.min(voulu, Math.sqrt(vc * vc + 2 * 5 * Math.max(0, vr.dist - 2))); }
    { const poses = []; for (let k = 1.5; k <= 15; k += 1.5) { const a = Route.point(c.d + k, c.e), b = Route.point(c.d + k + 1.5, c.e); poses.push(this.poseVers(a.s, a.lat, b.s, b.lat)); }
      const g = cheminLibre(c, c.L / 2, c.cyclo ? .3 : c.demi, poses, o.vehicules); if (g) voulu = Math.min(voulu, Math.max(0, Math.sqrt(2 * 7 * Math.max(0, g.g)) + g.va * .85)); } // ce qui est dans notre chemin, dans le tour du parc
    if (c.d < Route.cum[1] - .5 && occupeParc(o.vehicules, c)) voulu = Math.min(voulu, Math.sqrt(2 * 5 * Math.max(0, Route.cum[1] - 1.5 - c.d))); // virage à gauche : on laisse passer ceux qui montent
    c.v += borne(voulu - c.v, -9 * dt, (c.cyclo ? 1.5 : 3) * dt); if (c.v < .02 && voulu < .1) c.v = 0; const d1 = c.d + c.v * dt, e0 = c.e;
    { const C = Route.cum, coin = (c.d > C[3] - 8 && c.d < C[4] + 6) || (c.d > C[5] - 8 && c.d < C[6] + 6); // les deux virages à droite autour du parc (Briand) : on se tient au large pour pas couper le coin du trottoir
      const eN = c.cyclo ? (coin ? .4 : 1.35) : coin ? -.7 : 0; c.e += borne(eN - c.e, -c.v * dt * .35, c.v * dt * .35); } c.tasse = 0; // (encore tassé ou en dépassement en rentrant dans le détour : on revient doucement sur son chemin; un vélo garde sa droite)
    if (d1 >= Route.cum[8] + 1) { c.d = d1; c.mode = "monk"; c.sens = -1; c.lat0 = -(c.cyclo ? 3.95 : 2.85); c.lat = c.lat0; c.s = Route.point(c.d).s; this.place(c); return; }
    const a = Route.point(d1, c.e), b = Route.point(d1 + 1.5, c.e);
    if (rentre(c, c.L / 2, c.cyclo ? .3 : c.demi, c, this.poseVers(a.s, a.lat, b.s, b.lat), o.vehicules)) { c.v = 0; c.vs = 0; c.e = e0; return; } // le garde-fou
    c.d = d1; this.pose(c, a.s, a.lat, b.s, b.lat);
  }
  poseVers(s, lat, s2, l2) { const p = Trajet.point(s, lat), q = Trajet.point(s2, l2); return { x: p.x, z: p.z, cap: Math.atan2(q.x - p.x, q.z - p.z) }; }
  poseDe(c, s, lat) { const p = Trajet.point(s, lat); return { x: p.x, z: p.z, cap: p.cap + (c.sens < 0 ? Math.PI : 0) }; }
  // Vers le nord, rendu à Jacques-Hertel : on tourne à droite sur Jacques-Hertel (le bout de Monk au nord est barré).
  majVirage(c, dt, o) {
    const P = [c.vP || [12, c.lat0], [5.6, c.lat0 - .5], [2.3 + (c.cyclo ? 1.35 : 0), -8.6], [2.3 + (c.cyclo ? 1.35 : 0), -19]]; // (pas sur l'avancée du coin sud-est : on tourne serré) // part d'où le char est rendu (pas de saut de côté); le vélo à 1,35 m du char : y se touchent pas
    const ou = (uu) => { let u = uu, i = 0; for (; i < P.length - 2; i++) { const L = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (u <= L) break; u -= L; } const [s0, l0] = P[i], [s1, l1] = P[i + 1], L = Math.hypot(s1 - s0, l1 - l0), t = Math.min(u, L + 6) / L; return [s0 + (s1 - s0) * t, l0 + (l1 - l0) * t, s0 + (s1 - s0) * (t + .05), l0 + (l1 - l0) * (t + .05)]; };
    let voulu = Math.min(c.vmax, c.cyclo ? 5 : 6.5);
    { const poses = []; for (let k = 1.5; k <= 15; k += 1.5) { const q = ou(c.u + k); poses.push(this.poseVers(q[0], q[1], q[2], q[3])); }
      const g = cheminLibre(c, c.L / 2, c.cyclo ? .3 : c.demi, poses, o.vehicules); if (g) voulu = Math.min(voulu, Math.max(0, Math.sqrt(2 * 7 * Math.max(0, g.g)) + g.va * .85)); } // ce qui est dans le chemin du virage
    c.v += borne(voulu - c.v, -9 * dt, 3 * dt); if (c.v < .02 && voulu < .1) c.v = 0; const u1 = c.u + c.v * dt;
    let u = u1, i = 0; for (; i < P.length - 2; i++) { const L = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (u <= L) break; u -= L; }
    const [s0, l0] = P[i], [s1, l1] = P[i + 1], L = Math.hypot(s1 - s0, l1 - l0), t = Math.min(u, L + 6) / L;
    if (i === P.length - 2 && u >= L) { c.actif = false; c.m.visible = false; c.attente = 1 + this.R(); return; }
    const a = [s0 + (s1 - s0) * t, l0 + (l1 - l0) * t], b = [s0 + (s1 - s0) * (t + .05), l0 + (l1 - l0) * (t + .05)];
    if (rentre(c, c.L / 2, c.cyclo ? .3 : c.demi, c, this.poseVers(a[0], a[1], b[0], b[1]), o.vehicules)) { c.v = 0; c.vs = 0; return; } // le garde-fou
    c.u = u1; this.pose(c, a[0], a[1], b[0], b[1]);
  }
  place(c) { const p = Trajet.point(c.s, c.lat); c.x = p.x; c.z = p.z; c.cap = p.cap + (c.sens < 0 ? Math.PI : 0); c.vx = Math.sin(c.cap) * c.v; c.vz = Math.cos(c.cap) * c.v; c.m.position.set(c.x, 0, c.z); c.m.rotation.y = c.cap; }
  tous() { return this.chars.concat(this.velos).filter((c) => c.actif); }
  // o : { kart, vehicules[], feux, police, sensKart, evenement }
  maj(dt, o) {
    const { kart, feux } = o, devant = o.sensKart, R = this.R, liste = this.tous();
    // trop loin du kart (ou rendu au bout) : on le replace en avant, dans la brume
    const essaie = (c) => {
      const sens = R() < .5 ? -devant : devant, s = kart.s + devant * (175 + R() * 70);
      if (s > 20 && s < (sens > 0 ? 438 : 560) && Ville.libreCote(sens, s, 6) - (c.cyclo ? .3 : c.demi) - .12 >= Math.abs(c.cyclo ? 3.95 : 2.85) - .01 && liste.every((a) => a === c || Math.abs(a.s - s) > 14 || Math.sign(a.lat) !== sens) && (o.vehicules || []).every((a) => a === c || a.s == null || Math.abs(a.s - s) > 16 || Math.abs(a.lat - sens * 2.85) > 3)) { const role = sens === devant ? "lent" : R() < .35 ? "matante" : "n"; this.lance(c, s, sens, this.vitesse(c, role)); liste.push(c); // (ceux qui partent dans la même image se voient entre eux)
        if (role === "matante" && !c.cyclo) { const b = this.chars.find((x) => !x.actif && x.attente > .3); const s2 = s - sens * (16 + R() * 6); if (b && liste.every((a) => a === b || Math.abs(a.s - s2) > 9 || Math.sign(a.lat) !== sens) && (o.vehicules || []).every((a) => a.s == null || liste.includes(a) || Math.abs(a.s - s2) > 16 || Math.abs(a.lat - sens * 2.85) > 3)) { this.lance(b, s2, sens, this.vitesse(b, "n")); liste.push(b); } } // le 2e char, pas dans l'autobus non plus
        return true; }
      c.actif = false; c.m.visible = false; c.attente = 1.2 + R(); return false;
    };
    for (const c of this.chars.concat(this.velos)) {
      if (!c.actif) { c.attente -= dt; if (c.attente <= 0) essaie(c); continue; }
      const rel = (c.s - kart.s) * devant;
      if (rel < -110 || rel > 270) { essaie(c); continue; }
      if (c.tombe <= 0 && c.mode === "detour") { this.majDetour(c, dt, o); continue; }
      if (c.tombe <= 0 && c.mode === "virage") { this.majVirage(c, dt, o); continue; }
      if (c.sens > 0 && c.s >= 446) { c.mode = "detour"; c.d = c.s - (S_DEPART - 1.1); c.e = c.lat - 2.85; continue; }
      if (c.sens < 0 && c.s <= 12) { c.mode = "virage"; c.u = 0; c.vP = [c.s, c.lat]; continue; }
      if (c.s < -40 || c.s > 600) { c.m.visible = false; continue; } else c.m.visible = true;
      if (c.tombe > 0) { c.tombe -= dt; c.v = 0; c.m.rotation.z = Math.min(1.35, (2.6 - c.tombe) * 3) * (c.sens > 0 ? 1 : -1); if (c.tombe <= 0) c.m.rotation.z = 0; this.place(c); continue; }
      if (c.choc > 0) { c.choc -= dt; c.v = Math.max(0, c.v - 12 * dt); c.s += c.v * c.sens * dt; c.vs = c.v * c.sens; this.place(c); continue; } // on vient de se faire rentrer dedans
      const s0 = c.s, l0 = c.lat, dep0 = c.dep || 0, tas0 = c.tasse || 0, esq0 = c.esq || 0, F = c.L / 2, D = c.cyclo ? .3 : c.demi; // pour le garde-fou
      if (!c.cyclo) this.majDepasse(c, dt, o, liste);
      let voulu = c.depA && !c.depVelo && c.dep > .3 ? c.vmax + 3 : c.vmax;
      const avant = c.s + c.sens * c.L / 2;
      if (feux.monkRouge) {
        if (c.sens > 0 && avant < 321.6 && avant > 296) voulu = Math.min(voulu, Math.sqrt(2 * 6 * Math.max(0, 320.8 - avant)));
        if (c.sens < 0 && avant > 342.2 && avant < 368) voulu = Math.min(voulu, Math.sqrt(2 * 6 * Math.max(0, avant - 343.2)));
      }
      // la police s'en vient avec les sirènes : on se tasse sur le bord pis on arrête
      const P = o.police; let tasse = false;
      if (P && P.sirene) { if (Math.abs(P.s - c.s) < 55 && ((c.sens < 0 && P.s > c.s) || (c.sens > 0 && P.s > c.s + 2))) tasse = true; } // (une fois qu'elle nous a passés, on repart : sinon on bloque sa place devant le Singh Horton)
      c.tasse += borne((tasse ? 1 : 0) - c.tasse, -dt * .8, dt * .8); if (tasse) voulu = Math.min(voulu, Math.max(0, c.v - 6 * dt * 3));
      // on se tasse sur le bord juste autant que la place le permet : les chars stationnés restent où y sont (on leur rentre pas dedans)
      if (c.tasse > 0) { const arr = c.v * c.v / 24 + 1, sA = c.s - F - (c.sens < 0 ? arr : .5), sB = c.s + F + (c.sens > 0 ? arr : .5), voulT = borne(placeCote(c.sens, sA, sB, D) - Math.abs(c.lat0), 0, c.cyclo ? .4 : 2.4);
        c.decT = (c.decT ?? voulT) + borne(voulT - (c.decT ?? voulT), -2.5 * dt, 2.5 * dt); } else c.decT = null;
      const latDep = c.depVelo ? c.sens * 1.5 : -c.sens * 2.2; c.lat = c.lat0 + c.sens * c.tasse * (c.decT ?? 0) + (c.dep || 0) * (latDep - c.lat0) + c.sens * (c.esq || 0);
      { const lim = Ville.libreCote(Math.sign(c.lat) || 1, c.s, F) - c.demi - .12; if (Math.abs(c.lat) > lim) c.lat = Math.sign(c.lat) * lim; } // les avancées de trottoir pis la terrasse du Monk Café : on rentre pas dedans
      // ce qu'il y a devant dans la voie. Jamais au travers de personne, même pris longtemps : en dépassement depuis 6 s sans
      // bouger, on lâche le dépassement (on revient dans sa voie dès qu'y a de la place); derrière le kart planté là, on le contourne.
      let esquive = false, gMin = 99, bl = null;
      if (c.arret > 6 && c.depA && c.depA !== kart) { c.depA = null; c.depT = 4; }
      for (const a of o.vehicules) {
        if (a === c || (a === c.depA && c.dep > (a === kart ? .7 : .25))) continue;
        const ds = (a.s - c.s) * c.sens; if (ds <= 0 || ds > 32) continue;
        if (a.vieux && ds < c.L / 2 + .3) continue; // les petits vieux à côté de nous (pas devant le pare-chocs) : on continue, y nous laissent passer
        // ce qui est en travers (qui traverse Jolicoeur, qui tourne au parc) : sa longueur est dans notre largeur
        const [aW, aL] = emprise(a, c.cap);
        const dl = Math.min(Math.abs(a.lat - c.lat), c.dep > .01 && ((a.L || 0) > 4.9 || a.camion) && !liste.includes(a) ? Math.abs(a.lat - c.lat0) : 99); // en dépassement : un gros véhicule dans notre voie compte aussi
        if (dl > aW + c.demi) continue;
        // le kart nous arrive dans la face : on le voit tard, on freine pas assez, on klaxonne pis on se tasse un brin
        if (a === kart && !c.cyclo && (a.vs ?? 0) * c.sens < -2) { if (ds < 30) { voulu = Math.min(voulu, Math.max(0, c.v - 5 * dt)); esquive = true; if (c.klaxon <= 0) { c.klaxon = 3; o.evenement("klaxon"); } } continue; }
        const gros = ((a.L || 0) > 4.9 || a.camion) && !liste.includes(a), g = ds - aL - c.L / 2 - (a.manoeuvre ? 6 : gros ? 3.2 : 1.6), va = Math.max(0, (a.vs ?? 0) * c.sens); // derrière l'autobus (y freine sec) : on laisse plus de place; le camion qui tourne (son derrière balaye) : encore plus
        voulu = Math.min(voulu, Math.sqrt(2 * 7 * Math.max(0, g)) + va * .85); if (g < gMin) { gMin = g; bl = a; }
        if (a === kart && g < 6 && c.klaxon <= 0 && !c.cyclo) { c.klaxon = 4; o.evenement("klaxon"); }
      }
      if (c.sens < 0 && c.s - F > 469 && c.s - F < 492 && quiTourne(o.vehicules)) voulu = Math.min(voulu, Math.sqrt(2 * 7 * Math.max(0, c.s - F - 469.5))); // quelqu'un tourne dans la rue du parc : on attend avant
      // les petits vieux traversent (dans les voies) : on arrête AVANT le passage pour piétons, pas dessus (sinon on est dans leur chemin)
      let surPassage = false;
      if (o.vehicules.some((a) => a.vieux && a.traverse && Math.abs(a.lat - c.lat0) < 3.2)) { const nez = c.s + c.sens * F; // (dans notre voie ou à côté : de l'autre bord, on passe)
        surPassage = c.s - F < 115.6 && c.s + F > 112.9; // (pogné dessus : on recule, plus bas)
        if (c.sens > 0 && nez < 113.3 && nez > 92) voulu = Math.min(voulu, Math.sqrt(2 * 7 * Math.max(0, 112.7 - nez)));
        if (c.sens < 0 && nez > 115.5 && nez < 137) voulu = Math.min(voulu, Math.sqrt(2 * 7 * Math.max(0, nez - 116.1))); }
      // on revient dans sa voie (dépassement lâché) pis quelqu'un qui roule est à côté, un brin en avant de nous : on ralentit pour
      // passer en arrière de lui pis revenir (au lieu de rester collé à côté jusqu'au coin)
      if (c.dep > .05 && !c.depA) for (const a of liste) { if (a === c || a.sens !== c.sens || (a.v || 0) < 2) continue; const rel = (c.s - a.s) * c.sens;
        if (rel < 0 && Math.abs(a.lat - c.lat0) < 1.3 && -rel < (c.L + (a.L || 2)) / 2 + 1) voulu = Math.min(voulu, Math.max(0, a.v - 2)); }
      // avant de tourner (à droite sur Jacques-Hertel, à gauche dans le détour du parc) : jamais côte à côte dans le virage (un char pis
      // un vélo, entre autres). Celui qui est en arrière attend avant le virage; s'ils sont pile à côté, c'est le vélo qui attend.
      { const ici = c.sens < 0 ? c.s < 20 : c.s > 434, ligne = c.sens < 0 ? 12.6 : 445.4;
        if (ici) for (const a of liste) { if (a === c || a.sens !== c.sens) continue; const ds = (a.s - c.s) * c.sens;
          if (Math.abs(a.lat - c.lat) < 4 && Math.abs(ds) < (c.L + (a.L || 2)) / 2 + .6 && (ds > .05 || (Math.abs(ds) <= .05 && c.cyclo && !a.cyclo))) voulu = Math.min(voulu, Math.sqrt(2 * 6 * Math.max(0, (ligne - c.s) * c.sens))); } } // (dans le virage, les chemins se rejoignent : même à 4 m de côté)
      c.klaxon -= dt; c.esq = borne((c.esq || 0) + (esquive ? dt * 1.1 : -dt * .7), 0, .55);
      c.v += borne(voulu - c.v, -9 * dt, (c.cyclo ? 1.5 : 3) * dt); if (c.v < .02 && voulu < .1) c.v = 0;
      c.arret = c.v < .1 && !tasse ? (c.arret || 0) + dt : Math.max(0, (c.arret || 0) - dt * 2); if (c.arret > 9) c.arret = 0;
      // le garde-fou : si on rentrerait dans quelqu'un (ou dans un char stationné), on avance sans se tasser de côté, ou on se tasse
      // sans avancer, ou on arrête net
      let s1 = c.s + c.v * c.sens * dt;
      // quelqu'un de pogné collé sur notre pare-chocs (un coureur qui tourne devant nous, un vélo qui nous a coupés pour tourner, le kart) :
      // on recule un brin pour lui faire de la place (dans une file normale, on reste à 1,6 m : ça arrive pas)
      if (((bl && (bl.coureur || bl.joueur || (bl.v || 0) < .3) && gMin < -.5) || surPassage) && c.v < .1 && c.arret > 1.5 && (c.recul || 0) < 3) { s1 = c.s - c.sens * .9 * dt; c.recul = (c.recul || 0) + .9 * dt; } else if (c.v > 1) c.recul = 0;
      if (rentre(c, F, D, c, this.poseDe(c, s1, c.lat), o.vehicules, c.lat === l0)) {
        const garde = () => { c.lat = l0; c.dep = dep0; c.tasse = tas0; c.esq = esq0; };
        if (c.lat !== l0 && !rentre(c, F, D, c, this.poseDe(c, s1, l0), o.vehicules, true)) garde();
        else { c.v = 0; s1 = s0; if (c.lat !== l0 && rentre(c, F, D, c, this.poseDe(c, s0, c.lat), o.vehicules)) garde(); }
      }
      c.s = s1; c.vs = c.v * c.sens; this.place(c);
    }
  }
  // Quelque chose dans la voie d'en face (ou à cheval sur la ligne), devant nous, à moins de « dist » (le kart : « distKart »)?
  // Un gros véhicule (l'autobus, le camion de pompier, la police) dans notre voie, entre d0 pis d1 mètres en avant?
  gros(c, o, liste, d0, d1) { return (o.vehicules || []).some((a) => !liste.includes(a) && a !== o.kart && a.s != null && a.lat != null && a.actif !== false && ((a.L || 0) > 4.9 || a.camion) && (a.s - c.s) * c.sens > d0 && (a.s - c.s) * c.sens < d1 && Math.abs(a.lat - c.lat0) < 3.6); }
  bloqueFace(c, o, dist, sauf, distKart) {
    for (const b of o.vehicules) {
      if (b === c || b === sauf || b.pieton || b.s == null || b.lat == null || Math.abs(b.lat) > 6.6) continue;
      const lim = b === o.kart ? distKart : b.coureur ? Math.min(dist, 60) : dist, ds = (b.s - c.s) * c.sens;
      if (ds < -8 || ds > lim || b.lat * c.sens > 1.2) continue;
      return true;
    }
    return false;
  }
  // Dépasser : un char pogné derrière un plus lent passe par la voie d'en face (un vélo : y se tasse juste dans sa voie).
  // Ceux qui s'en viennent vers le kart partent même si le kart arrive : y le voient pas venir assez vite. À nous de se tasser.
  majDepasse(c, dt, o, liste) {
    const kart = o.kart; if (c.depT > 0) c.depT -= dt;
    if (c.depA) {
      const a = c.depA, ds = (a.s - c.s) * c.sens, k = a === kart;
      if ((!k && (!a.actif || a.mode !== "monk")) || ds < -((a.L || 2) / 2 + c.L / 2 + 2.5) || ds > 24 || (c.s > 292 && c.s < 370) || (c.s > 100 && c.s < 130) || (c.sens < 0 ? c.s < 45 : c.s > 425) || (c.depVelo && c.v < 1.5)) { c.depA = null; c.depT = 6; } // passé, ou rendu au coin de Jolicoeur (ou au bout) : on revient dans sa voie
      else if (!c.depVelo && c.dep < .7 && this.bloqueFace(c, o, 30, a, 0)) { c.depA = null; c.depT = 4; } // ça vient en face (pas le kart) : on lâche
      else if (!c.depVelo && c.dep < .7 && this.gros(c, o, liste, -4, 45)) { c.depA = null; c.depT = 4; } // un gros véhicule dans notre voie, en avant : pas de place pour revenir, on lâche
    } else if (c.depT <= 0 && c.mode === "monk" && (c.sens < 0 ? c.s > 90 && c.s < 432 : c.s > 30 && c.s < 400) && !(c.s > 286 && c.s < 376) && !(c.s > 95 && c.s < 135) && c.tasse < .05) { // (assez loin des bouts pour finir de dépasser; pas au coin de Jolicoeur ni au passage des petits vieux)
      let lent = null, g = 99;
      if (!c.arret) for (const a of liste) {
        if (a === c || a.mode !== "monk" || a.sens !== c.sens || a.tombe > 0) continue;
        const ds = (a.s - c.s) * c.sens; if (ds <= 0 || ds > 17 || ds > g || Math.abs(a.lat - c.lat) > (a.demi || .9) + c.demi + .1) continue;
        if ((a.vmax > c.vmax - 2.2 || a.v < 2.5) && !(a.choc > 0)) continue; // (un char arrêté, c'est une file : on la dépasse pas)
        lent = a; g = ds;
      }
      // jamais de dépassement quand un gros véhicule (l'autobus, le camion, la police) est devant ou à côté : on passerait dedans
      // (pis jusqu'à 70 m en avant dans notre voie : faut de la place pour revenir après le char lent)
      if (lent && this.gros(c, o, liste, -12, 70)) lent = null;
      // le kart planté dans notre voie (le joueur s'est arrêté là) : après 2,5 s à attendre, on le contourne par la voie d'en face
      if (!lent && !c.cyclo && c.arret > 2.5 && Math.abs(kart.avance || 0) < .6 && Math.abs(kart.lat - c.lat0) < 1.7) {
        const dk = (kart.s - c.s) * c.sens; if (dk > 0 && dk < 12 && !this.bloqueFace(c, o, 70, kart, 0) && !this.gros(c, o, liste, -12, 40)) { c.depA = kart; c.depVelo = false; }
      }
      if (lent && this.R() < dt * 3) {
        const velo = !!lent.cyclo, dk = (kart.s - c.s) * c.sens, versKart = !velo && Math.abs(kart.lat) < 6.6 && dk > 50 && dk < 160 && !this.depEnCours;
        if (velo || (versKart && !this.bloqueFace(c, o, 110, lent, 50)) || (!versKart && (dk < -15 || dk > 230) && !this.bloqueFace(c, o, 130, lent, 130))) {
          c.depA = lent; c.depVelo = velo; if (versKart) this.depEnCours = c;
        }
      }
    }
    if (this.depEnCours === c && !c.depA) this.depEnCours = null;
    c.dep = borne((c.dep || 0) + (c.depA ? dt : -dt) / 1.1, 0, 1);
  }
  // Le kart frappe un cycliste : y tombe, pis le kart ralentit.
  frappeVelos(kart, evenement) {
    for (const c of this.velos) {
      if (!c.actif || c.tombe > 0 || !c.m.visible) continue;
      const v = Math.hypot(kart.vx, kart.vz);
      if (Math.hypot(kart.x - c.x, kart.z - c.z) < 1.25 && v > 2) { c.tombe = 2.6; kart.vx *= .62; kart.vz *= .62; kart.vpompe -= 1; evenement("mur", v * .5); evenement("sacre", { x: c.x, z: c.z, femme: Math.random() < .5 }); }
    }
  }
}

// ------------------------------------------------------------------ le trafic de travers sur Jolicoeur (feu vert pour Jolicoeur)
class Travers {
  constructor(scene) {
    const R = (this.R = hasard(37));
    this.chars = []; for (let i = 0; i < 8; i++) { const a = nouveauChar(R); scene.add(a.m); this.chars.push({ m: a.m, L: a.L, demi: a.demi, actif: false, travers: true }); }
    for (let i = 0; i < 3; i++) { const c = meshCycliste(R); scene.add(c.racine); this.chars.push({ m: c.racine, L: 1.7, demi: .35, actif: false, cyclo: true, travers: true }); }
    this.bus = new Autobus("37", "JOLICOEUR"); scene.add(this.bus.racine); this.bus.L = BUS.L; this.bus.demi = BUS.l / 2; this.bus.travers = true;
    Object.defineProperty(this.bus, "lat", { value: 0, writable: true }); // la 37 roule sur Jolicoeur : sa position de côté est à elle
    this.remets();
  }
  remets() { for (const c of this.chars) { c.actif = false; c.m.visible = false; c.fige = c.choc = 0; } this.bus.actif = false; this.bus.racine.visible = false; this.bus.v = 0; this.bus.coupe = 0; this.bus.fige = this.bus.choc = 0; this.minuterie = [0, 1.2]; this.coupe = [false, false]; }
  // dir = +1 : vers l'ouest (lat qui monte), -1 : vers l'est
  lance(c, dir, v, tourne = false) { c.dir = c.dir0 = dir; c.lat = dir > 0 ? -118 : 118; c.v = v; c.vmax = v; c.actif = true; (c.m || c.racine).visible = true; c.tombe = 0; c.tourne = tourne; c.mode = null; this.place(c); }
  // Le virage à droite de Jolicoeur vers Monk : une courbe (s, lat) de la voie de Jolicoeur à la voie de Monk.
  // De l'est (dir +1, vers l'ouest) : à droite = vers le nord. De l'ouest (dir -1, vers l'est) : à droite = vers le sud.
  debutVirage(c) {
    const d = c.dir, latM = d > 0 ? -2.85 : 2.85, sens = d > 0 ? -1 : 1, sL = (l) => sJoli(l) + (d > 0 ? -2.45 : 2.45);
    c.P = [[sL(c.lat), c.lat], [sL(latM), latM], [sL(latM) + sens * 9.5, latM]]; c.u = 0; c.mode = "tourne"; c.sensM = sens; c.latM = null; c.tasse = 0; c.decT = null;
    const [a, b, e] = c.P; c.Lv = (Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(e[0] - b[0], e[1] - b[1]) + Math.hypot(e[0] - a[0], e[1] - a[1])) / 2;
  }
  poseLibre(c, s, lat, s2, l2) {
    const p = Trajet.point(s, lat), q = Trajet.point(s2, l2); c.s = s; c.lat = lat; c.x = p.x; c.z = p.z;
    if (Math.hypot(q.x - p.x, q.z - p.z) > .01) c.cap = Math.atan2(q.x - p.x, q.z - p.z);
    c.vx = Math.sin(c.cap) * c.v; c.vz = Math.cos(c.cap) * c.v; c.vs = (c.sensM || 0) * c.v; c.m.position.set(c.x, 0, c.z); c.m.rotation.y = c.cap;
  }
  // dans le virage, pis ensuite sur Monk, en s'en allant vers les coureurs (gare à ceux qui dépassent dans la voie d'en face!)
  majTourne(c, dt, liste) {
    let voulu = c.mode === "tourne" ? 5.5 : c.vmax; const g = Trafic.prototype.gene(c, liste);
    if (g) voulu = Math.min(voulu, Math.max(0, Math.sqrt(2 * 7 * Math.max(0, g.g)) + g.va * .85));
    if (c.fige > 0 || c.choc > 0) { c.fige = (c.fige || 0) - dt; c.choc = (c.choc || 0) - dt; voulu = 0; } // vient de frapper quelqu'un : il pile
    c.v += borne(voulu - c.v, -9 * dt, 3 * dt); if (c.v < .02 && voulu < .1) c.v = 0; c.angle = (c.angle || 0) + (c.v * dt) / .5;
    const F = c.L / 2, D = c.cyclo ? .3 : c.demi, vers = (s, l, s2, l2) => { const p = Trajet.point(s, l), q = Trajet.point(s2, l2); return { x: p.x, z: p.z, cap: Math.hypot(q.x - p.x, q.z - p.z) > .01 ? Math.atan2(q.x - p.x, q.z - p.z) : c.cap }; };
    if (c.mode === "tourne") {
      const u1 = c.u + (c.v * dt) / c.Lv, B = (t) => { const [a, b, e] = c.P, k = 1 - t; return [k * k * a[0] + 2 * k * t * b[0] + t * t * e[0], k * k * a[1] + 2 * k * t * b[1] + t * t * e[1]]; };
      const [s1, l1] = u1 >= 1 ? c.P[2] : B(u1), [s2, l2] = u1 >= 1 ? [c.P[2][0] + c.sensM, c.P[2][1]] : B(Math.min(1, u1 + .08));
      if (rentre(c, F, D, c, vers(s1, l1, s2, l2), liste)) { c.v = 0; c.vs = 0; return; } // le garde-fou
      c.u = u1; if (c.u >= 1) { c.mode = "monk"; c.dir = 0; } this.poseLibre(c, s1, l1, s2, l2); return;
    }
    // rendu sur Monk : la police s'en vient avec la sirène (de face ou en arrière) : on se tasse sur le bord pis on arrête, comme les autres
    const P = this.policeT, proche = P && P.sirene && P.racine.visible && Math.abs(P.s - c.s) < 50, l0 = c.lat, t0 = c.tasse || 0;
    c.tasse = borne((c.tasse || 0) + (proche ? dt : -dt) * .8, 0, 1); if (proche) c.v = Math.max(0, c.v - 18 * dt);
    if (c.latM == null) c.latM = c.lat;
    // on se tasse juste autant que la place le permet (les chars stationnés)
    { const arr = c.v * c.v / 24 + 1, sA = c.s - F - (c.sensM < 0 ? arr : .5), sB = c.s + F + (c.sensM > 0 ? arr : .5), voulT = borne(placeCote(c.sensM, sA, sB, D) - Math.abs(c.latM), 0, 2.4);
      c.decT = (c.decT ?? voulT) + borne(voulT - (c.decT ?? voulT), -2.5 * dt, 2.5 * dt); }
    c.lat = c.latM + c.sensM * c.tasse * c.decT;
    { const lim = Ville.libreCote(Math.sign(c.lat) || 1, c.s, c.L / 2) - c.demi - .12; if (Math.abs(c.lat) > lim) c.lat = Math.sign(c.lat) * lim; } // (les avancées pis la terrasse du Monk Café)
    let s1 = c.s + c.sensM * c.v * dt;
    if (rentre(c, F, D, c, vers(s1, c.lat, s1 + c.sensM, c.lat), liste, c.lat === l0)) { // le garde-fou
      if (c.lat !== l0 && !rentre(c, F, D, c, vers(s1, l0, s1 + c.sensM, l0), liste, true)) { c.lat = l0; c.tasse = t0; }
      else { c.v = 0; s1 = c.s; if (c.lat !== l0 && rentre(c, F, D, c, vers(s1, c.lat, s1 + c.sensM, c.lat), liste)) { c.lat = l0; c.tasse = t0; } }
    }
    this.poseLibre(c, s1, c.lat, s1 + c.sensM, c.lat);
    if (s1 < 150 || s1 > 446) { c.actif = false; c.m.visible = false; c.mode = null; c.tourne = false; } // rendu loin en arrière des coureurs
  }
  poseJ(c, lat) { // la pose sur Jolicoeur à ce lat-là (sans bouger le char)
    const off = c.dir > 0 ? -2.45 : 2.45, s = sJoli(lat) + off;
    if (Math.abs(lat) <= 14) { const p = Trajet.point(s, lat); return { s, x: p.x, z: p.z, cap: capDe(s, lat, .0263 * c.dir, c.dir) }; }
    // loin de Monk, la voie continue en ligne droite (les coordonnées de Monk font un saut de 1,5 m vers lat -33 : les chars pis la 37 sautaient)
    const sg = Math.sign(lat), l0 = sg * 14, p0 = Trajet.point(sJoli(l0) + off, l0), k = Math.abs(lat) - 14;
    let ux = 0, uz = 0; for (const o of [-2.45, 2.45]) { const a = Trajet.point(sJoli(l0) + o, l0), b = Trajet.point(sJoli(l0 - sg) + o, l0 - sg); ux += (a.x - b.x) / 2; uz += (a.z - b.z) / 2; } // la même direction pour les deux voies : parallèles
    return { s, x: p0.x + ux * k, z: p0.z + uz * k, cap: Math.atan2(ux * sg * c.dir, uz * sg * c.dir) };
  }
  // Du monde de Monk dans le coin de Jolicoeur (sur la bande où on traverse), ou qui y rentre : on attend avant de traverser.
  occupe(surMonk) {
    for (const a of surMonk) {
      if (a.joueur || a.coureur || a.s == null || a.lat == null || Math.abs(a.lat) > 7.2 || !gabarit(a)) continue;
      const sJ = sJoli(a.lat), aL = (a.L || 2) / 2, vs = a.vs ?? 0;
      if (a.s + aL > sJ - 4.6 && a.s - aL < sJ + 4.6) return true; // dedans
      if (vs > 1 && a.s + aL > sJ - 10.5 && a.s + aL <= sJ - 4.6) return true; // y arrive (vers le sud), trop proche pour arrêter
      if (vs < -1 && a.s - aL < sJ + 10.5 && a.s - aL >= sJ + 4.6) return true; // (vers le nord)
    }
    return false;
  }
  place(c) {
    const p = this.poseJ(c, c.lat); c.s = p.s; c.x = p.x; c.z = p.z; c.cap = p.cap;
    c.vx = Math.sin(c.cap) * c.v; c.vz = Math.cos(c.cap) * c.v; c.vs = 0;
    if (c === this.bus) { c.racine.position.set(c.x, 0, c.z); c.racine.rotation.set(0, c.cap, 0); } else { c.m.position.set(c.x, 0, c.z); c.m.rotation.y = c.cap; }
  }
  maj(dt, o) {
    const { kart, feux } = o, R = this.R, tous = this.chars.filter((c) => c.actif).concat(this.bus.actif ? [this.bus] : []);
    // Du monde sur Jolicoeur dès qu'un coureur (nous autres ou les deux autres) s'en vient au coin : au rouge, une petite file
    // attend à la ligne; au vert, elle part pis d'autres suivent. Comme ça, ça traverse en plein quand les coureurs arrivent.
    const pres = [kart].concat(o.coureurs || []).some((r) => r.s > 140 && r.s < 525), P0 = o.prog, kartPres = kart.s > 140 && kart.s < 525;
    // ceux qui tournent sur Monk s'en vont vers les coureurs : à l'aller (ils arrivent du nord), on tourne vers le nord (de l'est);
    // au retour (ils arrivent du sud), vers le sud (de l'ouest)
    const ref = kartPres || !(o.coureurs || []).length ? null : (o.coureurs || []).reduce((a, b) => (Math.abs(b.s - 331) < Math.abs(a.s - 331) ? b : a));
    const aller = ref ? Parcours.point(ref.d).i <= Parcours.ALLER : !P0 || P0.i <= Parcours.ALLER, dirVers = aller ? 1 : -1;
    const attendent = (dir) => tous.filter((c) => c.dir === dir && c !== this.bus && (c.lat - (dir > 0 ? -2 : 2)) * dir < 0).length;
    if (pres && (!feux.joliVert || feux.t < 13 || feux.vientQuelquun)) for (const k of [0, 1]) {
      this.minuterie[k] -= dt; if (this.minuterie[k] > 0) continue; this.minuterie[k] = (feux.joliVert ? 2.2 : 1.4) + R() * 1.5;
      const dir = k ? 1 : -1, bout = dir > 0 ? -118 : 118; if (tous.some((c) => c.dir === dir && Math.abs(c.lat - bout) < 13)) continue;
      if (!feux.joliVert && attendent(dir) >= 3) continue;
      const c = this.chars.find((x) => !x.actif && (R() < .7 ? !x.cyclo : x.cyclo)) || this.chars.find((x) => !x.actif);
      if (c) this.lance(c, dir, c.cyclo ? 5.5 : 10 + R() * 2, !c.cyclo && dir === dirVers && R() < .6);
    }
    // La 37 : elle arrive sur Monk juste quand on arrive au coin, pis elle nous coupe le chemin (à l'aller, de l'ouest; au retour, de l'est).
    const P = o.prog, B = this.bus;
    if (P && !B.actif) for (const k of [0, 1]) {
      if (this.coupe[k]) continue; const ok = k === 0 ? P.i === Parcours.ALLER && kart.s > 110 && kart.s < 300 : P.i === Parcours.RETOUR && kart.s > 360 && kart.s < 540; if (!ok) continue;
      const v = Math.max(6, Math.abs(kart.avance)), T = Math.abs((k === 0 ? 332 : 331.5) - kart.s) / v, dist = 118 - 2.85;
      if (dist / T < 9.5) continue; // pas encore : on part quand il faut rouler à peu près à 9,5 m/s pour arriver en même temps
      this.coupe[k] = true; B.actif = true; B.racine.visible = true; B.vu = true; B.coupe = k + 1; this.lance(B, k === 0 ? -1 : 1, dist / T);
      for (const c of this.chars) if (c.actif && c.dir === B.dir && !c.mode && Math.abs(c.lat - B.lat) < 16) { c.actif = false; c.m.visible = false; } // pas de char dans l'autobus : il disparaît dans la brume
      break;
    }
    this.policeT = o.police; const surMonk = o.monk || [], Pp = o.police, policeVient = Pp && Pp.sirene && Pp.racine.visible && Pp.s > 318 && Pp.s < 390;
    for (const c of tous) {
      if (c.mode) { this.majTourne(c, dt, tous.concat(surMonk)); continue; }
      if (c.tombe > 0) { c.tombe -= dt; c.v = 0; c.m.rotation.z = Math.min(1.35, (2.6 - c.tombe) * 3); this.place(c); continue; }
      if (c.fige > 0 || c.choc > 0) { c.fige = (c.fige || 0) - dt; c.choc = (c.choc || 0) - dt; c.v = Math.max(0, c.v - 14 * dt); const l1 = c.lat + c.dir * c.v * dt; if (rentre(c, c.L / 2, c.cyclo ? .3 : c.demi, c, this.poseJ(c, l1), tous.concat(surMonk))) c.v = 0; else c.lat = l1; this.place(c); continue; } // vient de frapper un coureur (ou nous autres) : il pile pis reste là un bout
      let voulu = c.vmax; const nez = c.lat + c.dir * c.L / 2;
      if (c === B && B.coupe) { // la 37 : vitesse réglée pour être en plein dans notre voie quand on arrive au coin
        const aller = B.coupe === 1, cible = aller ? 2.85 : -2.85, reste = (cible - c.lat) * c.dir;
        const T = Math.max(0, aller ? 332 - kart.s : kart.s - 331.5) / Math.max(4, Math.abs(kart.avance));
        if (reste > 0 && T > 0) {
          const Tb = Math.max(.25, T - .45); voulu = borne(reste / Tb, 0, 14); // on vise d'être dans la voie un brin avant le kart
          const ligne = ((c.dir > 0 ? -14.4 : 14.4) - nez) * c.dir, besoin = c.v < 6 ? Math.sqrt(2 * reste / 4) : reste / c.v; // trop de bonne heure : elle attend à sa ligne d'arrêt
          if (ligne > 0 && besoin < Tb - .5) voulu = Math.min(voulu, Math.sqrt(2 * 5 * Math.max(0, ligne - .3)));
          else if (besoin >= Tb - .5) voulu = 14;
          if (ligne <= 0) voulu = Math.max(voulu, 7); // rendue dans l'intersection : elle traverse, elle reste pas plantée au milieu
          else if (Pp && Pp.sirene && Pp.racine.visible && Pp.s > 318 && Pp.s < 460) voulu = Math.min(voulu, Math.sqrt(2 * 5 * Math.max(0, ligne - .3))); // la police s'en vient avec la sirène : elle attend à sa ligne
        } else { voulu = 9; if (reste < -12 || T <= 0) B.coupe = reste < -12 ? 0 : B.coupe; }
      } else if (!feux.joliVert || policeVient) { const ligne = c.dir > 0 ? -14.4 : 14.4; if ((nez - ligne) * c.dir < .2) voulu = Math.min(voulu, Math.sqrt(2 * 7 * Math.max(0, (ligne - nez) * c.dir - .3))); } // au rouge, ou la police s'en vient : on attend à la ligne
      { const ligne = c.dir > 0 ? -14.4 : 14.4; if ((nez - ligne) * c.dir < .2 && this.occupe(surMonk)) voulu = Math.min(voulu, Math.sqrt(2 * 7 * Math.max(0, (ligne - nez) * c.dir - .3))); } // le coin est pas encore dégagé : on attend à la ligne
      for (const a of tous.concat(o.monk)) {
        if (a === c) continue;
        if (a.dir === c.dir) { const d = (a.lat - c.lat) * c.dir; if (d > 0 && d < 30) voulu = Math.min(voulu, Math.sqrt(2 * 7 * Math.max(0, d - a.L / 2 - c.L / 2 - 1.8)) + a.v * .8); }
        else if (a === kart && !(c === B && B.coupe) && (c.attendK || 0) < 2.5 && Math.abs(a.s - c.s) < 1.6 + c.demi) { const d = (a.lat - c.lat) * c.dir; if (d > 0 && d < 12) { voulu = Math.min(voulu, Math.sqrt(2 * 7 * Math.max(0, d - 1.2 - c.L / 2))); if (c.v < .3) c.attendK = (c.attendK || 0) + dt; } }
        // un coureur planté devant (y vient de se faire frapper, y tourne sur lui-même) : on le pousse pas le long de Jolicoeur, on attend
        // qu'y reparte (2,5 s au plus)
        else if (a.coureur && !(c === B && B.coupe) && (c.attendC || 0) < 2.5 && Math.abs(a.s - c.s) < 1.6 + c.demi) { const d = (a.lat - c.lat) * c.dir; if (d > 0 && d < 9) { voulu = Math.min(voulu, Math.sqrt(2 * 7 * Math.max(0, d - 1.1 - c.L / 2))); if (c.v < .3) c.attendC = (c.attendC || 0) + dt; } }
      }
      c.v += borne(voulu - c.v, -9 * dt, (c === B && B.coupe ? 4 : 3) * dt); if (c.v < .02) c.v = 0;
      const l1 = c.lat + c.dir * c.v * dt; if (rentre(c, c.L / 2, c.cyclo ? .3 : c.demi, c, this.poseJ(c, l1), tous.concat(surMonk))) c.v = 0; else c.lat = l1; // le garde-fou
      c.angle = (c.angle || 0) + (c.v * dt) / .5; this.place(c);
      if (c.tourne && feux.joliVert && (c.lat - c.dir * -10.4) * c.dir >= 0 && Math.abs(c.lat) < 14) this.debutVirage(c);
      if (Math.abs(c.lat) > 30) { c.attendK = 0; c.attendC = 0; }
      if (Math.abs(c.lat) > 122) { c.actif = false; (c.m || c.racine).visible = false; }
    }
    if (this.bus.actif) this.bus.dessine(o.temps);
  }
  liste() { return this.chars.filter((c) => c.actif).concat(this.bus.actif ? [this.bus] : []); }
  frappeVelos(kart, evenement) {
    for (const c of this.chars) {
      if (!c.actif || !c.cyclo || c.tombe > 0) continue;
      const v = Math.hypot(kart.vx, kart.vz);
      if (Math.hypot(kart.x - c.x, kart.z - c.z) < 1.25 && v > 2) { c.tombe = 2.6; kart.vx *= .62; kart.vz *= .62; evenement("mur", v * .5); evenement("sacre", { x: c.x, z: c.z, femme: Math.random() < .5 }); }
    }
  }
}

// ------------------------------------------------------------------ le char qui sort vite de la première ruelle à gauche
// Y sort vite, tourne à gauche serré pis descend Monk vers le sud. Le trafic le bloque jamais (déc. 2026 : « y avait du trafic qui
// bloquait le char qui sort de la ruelle ») : il contourne un vélo ou les petits vieux en se tassant, pis il dépasse ce qui est lent
// ou arrêté devant par la voie d'en face quand c'est libre. Rendu proche du parc (la rue est barrée), y se stationne sur le bord, pis
// y disparaît quand le kart est loin (dans la brume), comme le reste du trafic.
class CharRuelle {
  constructor(scene) { const a = nouveauChar(null, "berline", "#27292e"); this.m = a.m; scene.add(this.m); this.L = a.L; this.demi = a.demi; this.remets(); }
  remets() { this.etat = "attend"; this.d = 0; this.v = 0; this.dec = 0; this.decV = 0; this.arret = 0; this.coince = 0; this.recule = 0; this.m.visible = false; this.actif = false; this.place(); }
  chemin(d) { // dans la ruelle vers l'ouest, virage à gauche serré, pis vers le sud dans la voie
    const R = 5.6, l1 = 2.85 - R, q = (Math.PI / 2) * R;
    const l0 = -16;
    if (d <= l1 - l0) return { s: 37.9, lat: l0 + d, ds: 0, dl: 1 };
    const e = d - (l1 - l0);
    if (e <= q) { const f = e / R; return { s: 37.9 + R - R * Math.cos(f), lat: l1 + R * Math.sin(f), ds: Math.sin(f), dl: Math.cos(f) }; }
    return { s: 37.9 + R + (e - q), lat: 2.85, ds: 1, dl: 0 };
  }
  // la pose rendu à d, tassé de « dec » vers la gauche (vers la voie d'en face) une fois dans sa voie
  pose(d, dec, decV = 0) { const c = this.chemin(d), k = c.ds > .999, lat = k ? c.lat - dec : c.lat, p = Trajet.point(c.s, lat); return { c, s: c.s, lat, x: p.x, z: p.z, cap: capDe(c.s, lat, c.ds, k ? -decV / Math.max(3, this.v) : c.dl) }; }
  place() { const p = this.pose(this.d, this.dec, this.decV); this.s = p.s; this.lat = p.lat; this.x = p.x; this.z = p.z; this.cap = p.cap; this.vx = Math.sin(this.cap) * this.v; this.vz = Math.cos(this.cap) * this.v; this.vs = this.v * p.c.ds; this.m.position.set(this.x, 0, this.z); this.m.rotation.y = this.cap; }
  cache() { this.etat = "fini"; this.m.visible = false; this.actif = false; this.v = 0; }
  maj(dt, tete, vehicules, kart) {
    if (this.etat === "attend") { if (tete.i === Parcours.ALLER && tete.s > 16.5) { this.etat = "sort"; this.v = 7.5; this.m.visible = true; this.actif = true; } else return; }
    if (this.etat === "fini") return;
    // loin du kart (y l'a dépassé depuis longtemps, ou y est resté loin en arrière) : il continue sa route dans la brume
    if (kart && this.d > 22 && Math.hypot(this.x - kart.x, this.z - kart.z) > (this.s > kart.s ? 230 : 115)) { this.cache(); return; }
    const F = this.L / 2, D = this.demi, voie = this.d >= 22.04, lat0 = 2.85;
    let voulu = this.d < 13 ? 11 : this.d < 22 ? 8.5 : this.dec > 3 ? 14 : 12.5, latV = lat0; // y sort vite, pis y freine à peine pour tourner
    if (!voie) { if (this.d > 20) for (const a of vehicules) { if (a === this || a.s == null || a.lat == null) continue; const ds = a.s - this.s; if (ds > 0 && ds < 30 && Math.abs(a.lat - this.lat) < emprise(a, this.cap)[0] + this.demi + .25) voulu = Math.min(voulu, Math.sqrt(2 * 6 * Math.max(0, ds - (a.L || 2) / 2 - this.L / 2 - 2)) + Math.max(0, a.vs ?? 0) * .85); } }
    else {
      // ce qui est autour, en avant (le kart, les coureurs, les chars, les vélos, l'autobus, le camion, les petits vieux)
      const proches = [];
      for (const a of vehicules) {
        if (a === this || a.s == null || a.lat == null || a.actif === false || a.pieton || (a.m && a.m.visible === false) || (a.racine && a.racine.visible === false) || Math.abs(a.lat) > 7) continue;
        const ds = a.s - this.s; if (ds < -F - 9 || ds > 45) continue;
        const [aW, aL] = emprise(a, this.cap), petit = !!(a.vieux || a.cyclo);
        const gros = !!(a.manoeuvre || a.futur); // (le camion de pompier qui sort pis tourne, pis où y va passer : on reste loin)
        proches.push({ a, ds, aW, aL, g: ds - aL - F - (gros ? 4.5 : 0), va: a.vs ?? 0, w: aW + D + (petit ? .8 : gros ? 1.2 : .35), petit });
      }
      // La place libre devant (en m) dans le corridor centré sur « lat » : ce qui nous ralentit (arrêté, lent, un vélo, les petits
      // vieux, ce qui s'en vient en face), pis ce qui est encore à côté de nous (pas dépassé d'un bout) : là, la place est zéro.
      const ralentit = (o) => o.petit || o.va < 8.5;
      const place = (lat) => { let m = 99; for (const o of proches) if (ralentit(o) && o.ds > -(F + o.aL + 2.5) && Math.abs(o.a.lat - lat) < o.w) m = Math.min(m, Math.max(0, o.g)); return m; };
      // la voie d'en face : rien qui s'en vient (ou qui est là) d'ici à « loin »
      const enFace = (loin) => vehicules.some((a) => a !== this && a.s != null && a.lat != null && a.lat < 1.3 && Math.abs(a.lat) < 7 && a.s - this.s > -8 && a.s - this.s < loin && a.actif !== false && !(a.m && a.m.visible === false) && !(a.racine && a.racine.visible === false));
      const peutPasser = (this.s < 280 || this.s > 380) && this.s < 395;
      const ici = place(lat0); let note = ici;
      if (ici < 40) {
        // un vélo sur le bord, les petits vieux pas loin : on se tasse juste ce qu'y faut dans sa voie
        for (const l of [2.55, 2.25, 1.95, 1.65, 1.35, 1.1]) { const n = place(l) - 1.2 * Math.abs(l - lat0); if (n > note + 2) { note = n; latV = l; } }
        // ce qui est lent ou arrêté devant (un char, un coureur pogné, l'autobus) : on dépasse par la voie d'en face, si c'est libre
        // assez loin pour finir le dépassement pis s'il y a de la place pour revenir de l'autre bord
        if (peutPasser && !enFace(this.dec > 3 ? 45 : 130)) { const n = place(-2.85) - 6; if (n > note + 6) { note = n; latV = -2.85; } }
      }
      // pogné dans la voie d'en face (ça s'en vient, pas de place pour revenir) : on recule doucement pour revenir dans sa voie
      if (this.dec > 1.5 && this.arret > 2) { latV = lat0; voulu = -1.2; }
      // coincé contre le camion de pompier, l'autobus ou la police (y peuvent pas tourner à cause de nous) : on recule un brin
      if ((this.coince || 0) > 2) { this.recule = 2.2; this.coince = 0; }
      if (this.recule > 0) { this.recule -= dt; voulu = -1.5; latV = this.lat; }
      // rendu proche du parc (barré plus loin) : on se tasse sur le bord pis on se stationne
      if (this.s > 412) { latV = Math.min(4.6, placeCote(1, this.s - F - 2, this.s + F + 6, D, .2)); voulu = Math.min(voulu, Math.sqrt(2 * 4 * Math.max(0, 438 - this.s))); }
      // la vitesse : ce qui est devant dans notre corridor (où on est pis où on s'en va)
      if (voulu > 0) for (const o of proches) {
        if (o.ds <= 0) continue; const m = o.aW + D + (o.petit ? .4 : .15);
        if (Math.abs(o.a.lat - this.lat) < m || (Math.abs(o.a.lat - latV) < m && o.ds < 14)) voulu = Math.min(voulu, Math.sqrt(2 * 6.5 * Math.max(0, o.g - (o.petit ? 2.2 : 1.6))) + Math.max(0, o.va) * .85);
      }
    }
    this.v += borne(voulu - this.v, -9 * dt, 6 * dt); if (Math.abs(this.v) < .02 && Math.abs(voulu) < .1) this.v = 0;
    // de côté : doucement, jamais plus vite que 2,6 m/s (pis moins quand on roule pas)
    const decVoulu = voie ? lat0 - latV : 0, vl = Math.min(2.6, .35 + Math.abs(this.v) * .22); this.decV = borne((decVoulu - this.dec) * 1.8, -vl, vl);
    this.garde = null;
    { const d1 = this.d + this.v * dt, dec1 = this.dec + this.decV * dt; // le garde-fou : jamais dans personne
      if (!rentre(this, F, D, this, this.pose(d1, dec1, this.decV), vehicules)) { this.d = d1; this.dec = dec1; }
      else if (!rentre(this, F, D, this, this.pose(d1, this.dec), vehicules, true)) { this.d = d1; this.decV = 0; }
      else if (!rentre(this, F, D, this, this.pose(this.d, dec1, this.decV), vehicules)) { this.dec = dec1; this.v = 0; }
      else { this.v = 0; this.decV = 0; } }
    this.place();
    this.arret = Math.abs(this.v) < .3 ? this.arret + dt : this.v < 0 ? this.arret : 0;
    const G = this.garde; this.coince = G && (G.camion || G.racine === undefined && (G.L || 0) > 6 || G.sirene !== undefined || (G.L || 0) > 9) && Math.abs(this.v) < .3 ? (this.coince || 0) + dt : 0;
    if (this.s > 430 && this.v < .3 && (!kart || Math.hypot(this.x - kart.x, this.z - kart.z) > 70)) this.cache(); // stationné proche du parc : quand le kart est plus là, on le revoit plus
  }
}

// ------------------------------------------------------------------ le char de police 15-3
function texteDecal(txt, w, h, col, taille) { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.fillStyle = col; g.font = "700 " + taille + "px Arial, Helvetica, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2 + 2); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; }
class Police {
  constructor(scene, rendu) {
    this.racine = new THREE.Group(); scene.add(this.racine);
    // la Charger du SPVM en style réaliste (police.js), d'après les photos
    const ch = chargerRealiste(rendu); this.racine.add(ch.racine); this.feuR = ch.feuR; this.feuB = ch.feuB; this.roues = ch.roues; this.roule = 0;
    // Les deux policiers, grandeur normale (1,78 m) avec une bonne bedaine, debout sur le trottoir collé sur l'auto (un en avant,
    // un en arrière), face à la rue, qui mangent chacun un beigne rose : le bras plie, le beigne monte jusqu'à la bouche (la bouchée
    // est déjà prise), ils mâchent, pis ça redescend. La boîte de beignes est sur le capot.
    this.flics = new THREE.Group(); this.racine.add(this.flics); this.bras = [];
    const navy = teinte("#1a2550"), chemise = teinte("#25315f"), veste = teinte("#15161c"), Nn = teinte("#101116"), peau = [teinte("#f2c6a4"), teinte("#b87548")], yeux = teinte("#1b1b20");
    const pate = new THREE.MeshLambertMaterial({ color: 0xd9a066 }), glace = new THREE.MeshLambertMaterial({ color: 0xff5fae }), bonbons = [0xffffff, 0x4fb3ff, 0xffe04a, 0x7ad36a];
    const beigne = (croque) => { // un beigne à glaçage rose des deux bords, avec des bonbons; croque : la bouchée qui manque
      const d = new THREE.Group(), arc = croque ? TAU * .83 : TAU, gT = new THREE.TorusGeometry(.085, .04, 8, 16, arc), gG = new THREE.TorusGeometry(.085, .038, 8, 16, arc); // un peu plus gros que nature, pour qu'on le voie de la rue
      d.add(new THREE.Mesh(gT, pate)); for (const z of [.012, -.012]) { const g = new THREE.Mesh(gG, glace); g.position.z = z; g.scale.z = .9; d.add(g); }
      const f = new Forge(); for (let i = 0; i < 10; i++) { const t = (i / 10) * arc + .2, r = .085 + (i % 3 - 1) * .016; for (const z of [.046, -.046]) f.boite(Math.cos(t) * r - .006, Math.sin(t) * r - .003, z - .003, Math.cos(t) * r + .006, Math.sin(t) * r + .003, z + .003, teinte("#" + bonbons[i % 4].toString(16).padStart(6, "0"))); }
      d.add(new THREE.Mesh(f.geometrie(false), MAT_UNI())); if (croque) d.rotation.z = -1.04; return d; // la bouchée en haut, du bord de la bouche
    };
    for (const [x, z, k] of [[1.78, 3.25, 0], [1.72, -3.3, 1]]) { // sur le trottoir, de chaque bout de l'auto, pour qu'on les voie au complet
      const f = new Forge(), pk = peau[k];
      for (const sx of [-.1, .1]) { f.bombe(sx, .47, 0, .15, .8, .17, .05, navy); f.bombe(sx, .04, .035, .13, .08, .27, .03, Nn); } // les jambes pis les souliers
      f.bombe(0, 1.15, .03, .46, .58, .32, .12, chemise, { haut: mele(chemise, BLANC, .12), n: 2 });  // le torse
      f.bombe(0, 1.0, .13, .5, .42, .4, .19, chemise, { haut: mele(chemise, BLANC, .1), n: 2 });     // la bedaine qui déborde
      f.bombe(0, 1.24, .03, .48, .34, .34, .08, veste); f.boite(-.09, 1.3, .2, .09, 1.35, .21, teinte("#e8e8e8")); // la veste pis l'écusson
      f.bombe(0, .86, .07, .5, .08, .36, .03, Nn); f.boite(-.04, .83, .25, .04, .89, .265, teinte("#c9a43a")); // la ceinture sous la bedaine pis la boucle
      f.tige([0, 1.43, 0], [0, 1.5, 0], .055, 7, pk);                                                         // le cou
      f.boule(0, 1.6, 0, .105, .125, .11, pk, undefined, 10, 8);                                              // la tête
      for (const sx of [-.04, .04]) f.boule(sx, 1.625, .095, .014, .016, .01, yeux, undefined, 5, 4);         // les yeux
      if (k === 0) f.bombe(0, 1.56, .1, .07, .018, .03, .008, teinte("#3a2a20"));                              // la moustache
      f.bombe(0, 1.715, -.005, .235, .07, .25, .03, navy); f.bombe(0, 1.69, .125, .19, .02, .1, .01, Nn);       // la casquette pis la palette
      f.tige([.24, 1.38, 0], [.27, .96, .03], .045, 7, chemise); f.boule(.275, .9, .03, .045, .05, .045, pk);  // le bras qui pend
      const g = new THREE.Mesh(f.geometrie(false), MAT_UNI()); g.castShadow = true;
      const corps = new THREE.Group(); corps.position.set(x, .14, z); corps.rotation.y = -Math.PI / 2; corps.add(g); this.flics.add(corps);
      // le bras qui mange, en deux bouts : l'épaule pis le coude plient pour amener le beigne à la bouche
      const epaule = new THREE.Group(), coude = new THREE.Group(), b1 = new Forge(), b2 = new Forge();
      b1.tige([0, 0, 0], [0, -.28, 0], .046, 7, chemise); b2.tige([0, 0, 0], [0, -.25, 0], .04, 7, chemise); b2.boule(0, -.27, 0, .045, .05, .045, pk);
      epaule.position.set(-.26, 1.38, .03); epaule.add(new THREE.Mesh(b1.geometrie(false), MAT_UNI())); coude.position.y = -.28; coude.add(new THREE.Mesh(b2.geometrie(false), MAT_UNI()));
      const d = beigne(true); d.position.set(0, -.36, .04); d.rotation.x = Math.PI; coude.add(d); epaule.add(coude); corps.add(epaule);
      this.bras.push({ epaule, coude, ph: k * 2.3 });
    }
    this.flics.visible = false;
    const boite = new Forge(); boite.boite(-.34, 0, -.25, .34, .12, .25, teinte("#f4efe6"), { haut: teinte("#e02b2f") });
    const bt = new THREE.Group(); bt.add(new THREE.Mesh(boite.geometrie(false), MAT_UNI())); bt.position.set(0, CH_DESSUS(1.75) + .004, 1.75); bt.rotation.x = Math.atan((CH_DESSUS(1.65) - CH_DESSUS(1.85)) / .2); this.racine.add(bt); this.boiteBeignes = bt; // sur le capot
    for (const [bx, bz] of [[-.16, -.1], [.16, -.1], [-.16, .13], [.16, .13]]) { const d = beigne(false); d.scale.setScalar(.86); d.rotation.x = -Math.PI / 2; d.position.set(bx, .155, bz); bt.add(d); }
    this.remets();
  }
  remets() { this.etat = "attend"; this.racine.visible = false; this.flics.visible = false; this.boiteBeignes.visible = false; this.v = 0; this.s = 548; this.lat = -2.85; this.sirene = false; this.t = 0; this.cap = 0; this.coup = 0; this.L = 5.05; this.demi = .96; this.vs = 0; this.att = 0; this.pousseT = 0; this.pousse = false; this.dLat = 0; this.attCote = 0; this.vient = false; this.place(); }
  place() { const p = Trajet.point(this.s, this.lat), q = Trajet.point(this.s - 1, this.lat + (this.dLat || 0)); this.x = p.x; this.z = p.z; this.cap = Math.atan2(q.x - p.x, q.z - p.z); this.vx = Math.sin(this.cap) * this.v; this.vz = Math.cos(this.cap) * this.v; this.racine.position.set(this.x, 0, this.z); this.racine.rotation.y = this.cap; }
  // tete : le premier de la course { i, s, v }; auto : le char qui s'arrête pour la laisser passer
  maj(dt, tete, auto, temps) {
    this.t += dt; const m = 381.5; // vis-à-vis chez Ping
    if (this.etat === "attend") {
      if (tete.i === Parcours.ALLER && tete.s > 334) this.vient = true; if (!this.vient) return; // (une fois partie, elle arrive même si la place est prise un bout de temps)
      const vois = this.voisins || [], s0 = [552, 560, 568, 576, 584, 592].find((s) => vois.every((a) => !gabarit(a) || a.s == null || a.lat == null || Math.abs(a.s - s) > this.L / 2 + (a.L || 2) / 2 + 5 || Math.abs(a.lat + 2.85) > (a.demi || .9) + this.demi + .6));
      if (s0 == null) return; // la place est prise : elle arrive un brin plus tard
      this.etat = "arrive"; this.racine.visible = true; this.sirene = true; this.s = s0; this.lat = -2.85; this.v = 15; this.dLat = 0; auto.depart(m + 21, this.bus, vois);
    }
    if (this.etat === "arrive" || this.etat === "fonce") {
      let voulu = 18;
      if (this.etat === "arrive") { const tL = tete.i === Parcours.ALLER ? (m - tete.s) / Math.max(4, tete.v) : 0; voulu = tL > .2 ? borne((this.s - m) / tL, 6, 22) : 22; }
      // dans la voie d'en face pour dépasser le char arrêté, pis on y reste (à contresens) jusqu'au Singh Horton
      // dans la voie d'en face (à contresens) quand le premier est devant chez Ping; si l'autobus s'en vient dans cette voie-là, on passe au ras de la ligne du centre
      const B = this.bus, busDevant = B && B.racine.visible && !B.detour && B.sens > 0 && B.s < this.s + 3 && B.s > this.s - 75, vois = this.voisins || [];
      // les coureurs (nous autres pis les deux autres) qui s'en viennent en face dans la voie où on est à contresens : on passe au ras de la ligne du centre
      const enFace = vois.some((o) => (o.coureur || o.joueur) && o.s < this.s && this.s - o.s < 45 && o.lat > -.8);
      // dans notre voie, au ras de la ligne du centre : les chars tassés sur le bord ont la place
      const cible = this.couloir(this.s < m + 34 ? (busDevant || enFace ? .15 : .9) : -.9, vois), avant = this.lat, dL0 = this.dLat || 0; const vl = Math.max(this.v, 2.4) * .42; this.lat += borne(cible - this.lat, -dt * vl, dt * vl); { const vD = this.v > .5 ? borne((this.lat - avant) / Math.max(.05, this.v * dt), -.15, .15) * Math.min(1, this.v / 4) : 0; this.dLat = (this.dLat || 0) + borne(vD - (this.dLat || 0), -dt * .6, dt * .6); } // (arrêtée, elle se redresse doucement) // proche du centre : les chars tassés sur le bord (quand y a des chars stationnés, y peuvent pas se tasser loin) ont la place. Arrêtée, elle peut encore se tasser (sinon elle reste prise face à face); pas trop de travers : le nez pis le derrière balaieraient la voie d'à côté
      if (busDevant && Math.abs(B.lat - this.lat) < 2.3 && B.s < this.s) voulu = Math.min(voulu, Math.max(0, (this.s - B.s - 8) * 1.2)); // pas encore la place : on attend
      // au coin de Jolicoeur : quelque chose qui traverse (la 37, un char) est dans l'intersection ou y arrive : on arrête avant la ligne
      if (this.s - this.L / 2 > 343.5 && this.s < 410) for (const o of vois) {
        if (o.dir == null || o.dir === 0 || o.lat == null || o.mode || o.actif === false) continue; // juste ceux qui roulent sur Jolicoeur
        const dans = Math.abs(o.lat) < 7.8, arrive = Math.abs(o.lat) < 14.4 && o.lat * o.dir < 0 && (o.v || 0) > 1 && (Math.abs(o.lat) - 7.8) / o.v < 2.5; // (ceux en arrière de leur ligne arrêtent pour nous)
        if (dans || arrive) voulu = Math.min(voulu, Math.sqrt(2 * 9 * Math.max(0, this.s - this.L / 2 - 343.5)));
      }
      // On passe à travers de personne : ce qui est devant dans notre largeur (chars, vélos, autobus, coureurs, piétons), on freine.
      { const capR = Trajet.point(this.s).cap + Math.PI, fx = Math.sin(capR), fz = Math.cos(capR); let g = 99; // (dans l'axe de la rue, pas du nez penché)
        for (const o of vois) {
          if (o === this || o.x == null || (o.coureur && this.pousse)) continue; // (plantée depuis 2,5 s : les coureurs, elle les tasse avec sa boîte)
          // la vraie emprise de l'autre selon son angle : un autobus qui traverse en travers fait 10 m de large devant nous, pas 2,6
          const dc = o.L && o.cap != null ? o.cap - capR : 0, cs = Math.abs(Math.cos(dc)), sn = Math.abs(Math.sin(dc));
          const eL = o.L ? cs * o.L / 2 + sn * (o.demi || .9) : o.long || 1, eW = o.L ? sn * o.L / 2 + cs * (o.demi || .9) : o.demi || o.rayon || .9;
          const dx = o.x - this.x, dz = o.z - this.z, av = dx * fx + dz * fz, la = Math.abs(dx * fz - dz * fx), w = eW + this.demi + (o.coureur || o.joueur ? 1 : .3);
          if (av > 0 && av < 36 && la < w) g = Math.min(g, av - eL - this.L / 2 - 1.2);
        }
        if (g < 36) voulu = Math.min(voulu, Math.max(0, Math.sqrt(2 * 9 * Math.max(0, g)))); }
      this.att = this.v < .3 ? (this.att || 0) + dt : 0; if (this.att > 2.5) this.pousseT = 4; this.pousseT = Math.max(0, (this.pousseT || 0) - dt); this.pousse = this.pousseT > 0; if (this.pousse) voulu = Math.min(voulu, 2.5); // (4 s à pas de tortue, pis on recommence normal)
      if (this.s - this.L / 2 > 469 && this.s - this.L / 2 < 500 && quiTourne(vois)) voulu = Math.min(voulu, Math.sqrt(2 * 9 * Math.max(0, this.s - this.L / 2 - 469.5))); // quelqu'un tourne dans la rue du parc : on attend avant
      if (this.s < m - 2) this.etat = "fonce";
      // on se stationne le long du trottoir, en plein devant le Singh Horton, proche du coin de Jolicoeur (jamais dans l'autobus arrêté plus loin)
      if (this.s < 350) { // on se tasse sur le bord seulement quand y a personne à côté (les vélos de la bande cyclable, entre autres)
        const cote = vois.some((o) => o !== this && o.s != null && !o.pieton && Math.abs(o.s - this.s) < this.L / 2 + (o.L ? o.L / 2 : 1) + 1 && o.lat > this.lat + .3 && o.lat < 6.6);
        const limB = Math.min(...[-this.L / 2, 0, this.L / 2].map((d) => Ville.libreCote(1, this.s + d))) - this.demi - .12; // (jamais sur l'avancée de trottoir au coin de Jolicoeur, d'un bout à l'autre du char)
        if (!cote && limB > 5.3) this.lat += borne(Math.min(5.45, limB) - this.lat, -dt * 2.2, dt * 2.2); // (le long de l'avancée, on reste dans la rue, à côté de l'autobus arrêté s'il est là)
        // Jamais en double au milieu de la rue (déc. 2026 : « la police se stationne des fois dans le milieu de la rue ») : sa place
        // est prise à côté (la file au feu rouge, un vélo), elle avance doucement le long de la file devant le Singh Horton jusqu'au
        // premier trou sur le bord (pas plus loin que 305), pis elle se stationne là.
        this.attCote = cote && this.s < 320 ? (this.attCote || 0) + dt : 0;
        const fin = this.attCote > 1.2 ? 305.5 : 318.6;
        voulu = Math.min(voulu, Math.max(this.lat > 5 ? 0 : cote ? (this.s > fin + .3 ? 1.4 : 0) : 1.2, (this.s - fin) * .9 + .5));
      }
      if (busDevant && B.s < this.s && this.s - B.s < 11.5) voulu = 0;
      this.v += borne(voulu - this.v, -10 * dt, 5 * dt);
      { const s1 = this.s - this.v * dt, pose = (s, l, dl) => { const p = Trajet.point(s, l), q = Trajet.point(s - 1, l + dl); return { x: p.x, z: p.z, cap: Math.atan2(q.x - p.x, q.z - p.z) }; };
        const pareil = this.lat === avant && (this.dLat || 0) === dL0;
        if (rentre(this, this.L / 2, this.demi, this, pose(s1, this.lat, this.dLat || 0), vois, pareil)) { // le garde-fou (la place pis la penche)
          if (!pareil && !rentre(this, this.L / 2, this.demi, this, pose(s1, avant, dL0), vois, true)) { this.lat = avant; this.dLat = dL0; this.s = s1; }
          else { this.v = 0; if (!pareil && rentre(this, this.L / 2, this.demi, this, pose(this.s, this.lat, this.dLat || 0), vois)) { this.lat = avant; this.dLat = dL0; } }
        } else this.s = s1; }
      this.vs = -this.v;
      if (this.s <= 319.2 && this.lat > 5.28) { this.lat = 5.4; this.etat = "beignes"; this.v = 0; this.vs = 0; this.sirene = false; this.flics.visible = true; this.boiteBeignes.visible = true; this.dLat = 0; }
      this.place();
    }
    // gyrophares
    const on = this.etat !== "attend", p = this.sirene ? (temps * 4.4) % 1 : (temps * 1.1) % 1;
    this.feuR.material.emissive.setHex(on && p < .5 ? 0xff1c1c : 0x000000); this.feuB.material.emissive.setHex(on && p >= .5 ? 0x2a58ff : 0x000000);
    this.roule += this.v * dt; for (const r of this.roues) r.rotation.x = this.roule / CHARGER.rRoue; // les roues tournent
    if (this.etat === "beignes") for (const b of this.bras) { // monte (1 s), croque, mâche, redescend; pis ça recommence
      const t = (temps + b.ph) % 3.4, k = t < 1 ? t * t * (3 - 2 * t) : t < 1.9 ? 1 : t < 2.6 ? 1 - ((t - 1.9) / .7) ** 2 * (3 - 2 * (t - 1.9) / .7) : 0, mache = t > 1 && t < 1.9 ? Math.sin((t - 1) * 22) * .05 : 0;
      b.epaule.rotation.set(-.05 - k * 1.15 + mache, .5 + k * .4, k * .05); b.coude.rotation.x = -1.45 - k * .45; // angles calculés pour que le beigne arrive devant la bouche
    }
  }
  // Le couloir : la police roule le plus proche de sa ligne (« voulu »), mais là où y a de la place. Ce qui est arrêté ou lent devant
  // elle (un char qui peut pas se tasser à cause des chars stationnés, l'autobus qui lui laisse le passage, un char qui vient de
  // tourner) pis ce qui s'en vient en face bouchent chacun une bande; on prend le trou libre le plus proche, sur la chaussée.
  couloir(voulu, vois) {
    const capR = Trajet.point(this.s).cap + Math.PI, fx = Math.sin(capR), fz = Math.cos(capR), bloq = []; // (l'axe de la rue vers le nord, pas le nez penché)
    for (const o of vois) {
      if (o === this || o.x == null || o.lat == null || o.pieton || o.actif === false || (o.m && o.m.visible === false) || (o.racine && o.racine.visible === false) || (o.coureur && this.pousse)) continue;
      const dx = o.x - this.x, dz = o.z - this.z, av = dx * fx + dz * fz; if (av < -1 || av > 32 || (o.vs ?? 0) < -4) continue; // (ce qui roule devant nous dans notre sens, on le suit)
      const dc = o.L && o.cap != null ? o.cap - capR : 0, cs = Math.abs(Math.cos(dc)), sn = Math.abs(Math.sin(dc));
      const w = (o.L ? sn * o.L / 2 + cs * (o.demi || .9) : o.demi || o.rayon || .9) + this.demi + (o.coureur || o.joueur ? 1 : .32);
      bloq.push([o.lat - w, o.lat + w]);
    }
    const bouche = (k) => bloq.some(([a, b]) => k > a && k < b); if (!bouche(voulu)) return voulu;
    let best = null; for (let k = -3; k <= 3.0001; k += .15) if (!bouche(k) && (best == null || Math.abs(k - voulu) < Math.abs(best - voulu))) best = k;
    return best ?? voulu;
  }
  volume(x, z) { return this.sirene ? .13 * Math.max(0, 1 - Math.hypot(this.x - x, this.z - z) / 220) ** 1.4 : 0; }
  degage(x, z, r, frappe) { if (this.racine.visible) degageBoite(this, 2.55, .97, x, z, r, frappe); }
}
const N2 = () => teinte("#111216");
// Le char qui s'arrête sur le bord pour laisser passer la police.
class AutoArret {
  constructor(scene) { const a = nouveauChar(null, "vus", "#c3c9d1"); this.m = a.m; scene.add(this.m); this.L = a.L; this.demi = a.demi; this.remets(); }
  remets() { this.etat = "dodo"; this.m.visible = false; this.actif = false; this.v = 0; this.vs = 0; }
  depart(s, bus, vois = []) { // jamais par-dessus quelqu'un : on prend la première place libre dans la voie (sinon y en a pas, cette fois-là)
    const libre = (s0) => vois.concat(bus ? [bus] : []).every((a) => !gabarit(a) || a.s == null || a.lat == null || Math.abs(a.s - s0) > this.L / 2 + (a.L || 2) / 2 + 4 || Math.abs(a.lat + 2.85) > (a.demi || .9) + this.demi + .6);
    const s0 = [26, 34, 18, 42, 50].map((d) => s + d).find(libre); if (s0 == null) return;
    this.etat = "roule"; this.s = s0; this.lat = -2.85; this.v = 9; this.m.visible = true; this.actif = true; this.place(); }
  place() { const p = Trajet.point(this.s, this.lat); this.x = p.x; this.z = p.z; this.cap = p.cap + Math.PI; this.vx = Math.sin(this.cap) * this.v; this.vz = Math.cos(this.cap) * this.v; this.m.position.set(this.x, 0, this.z); this.m.rotation.y = this.cap; }
  maj(dt, police, cible, vehicules = []) {
    if (this.etat === "dodo" || this.etat === "fini") return;
    let voulu = 9, suivi = 99;
    for (const a of vehicules) { // ce qu'il y a devant dans la voie (l'autobus, entre autres) : on suit, jamais au travers
      if (a === this || a.s == null || a.lat == null || a.actif === false || (a.m && a.m.visible === false) || (a.racine && a.racine.visible === false)) continue;
      const ds = this.s - a.s; if (ds <= 0 || ds > 32 || Math.abs(a.lat - this.lat) > (a.demi || .9) + this.demi) continue;
      suivi = Math.min(suivi, Math.sqrt(2 * 7 * Math.max(0, ds - (a.L || 2) / 2 - this.L / 2 - 1.8)) + Math.max(0, -(a.vs ?? 0)) * .85);
    }
    const l0 = this.lat;
    if (police.etat === "arrive" && police.s > this.s) { // on se tasse sur le bord, juste autant que la place le permet (les chars stationnés)
      const arr = this.v * this.v / 16 + 1, lim = Math.max(2.85, Math.min(4.15, placeCote(-1, this.s - this.L / 2 - arr, this.s + this.L / 2 + .5, this.demi)));
      this.lat += borne(-lim - this.lat, -dt * 1.4, dt * 1.4); voulu = Math.max(0, Math.min(9, (this.s - cible) * .9)); }
    else if (police.s < this.s - 8) { voulu = 9; this.lat += borne(-2.85 - this.lat, -dt, dt); }
    voulu = Math.min(voulu, suivi); this.v += borne(voulu - this.v, -8 * dt, 2.5 * dt);
    { const pose = (s, l) => { const p = Trajet.point(s, l); return { x: p.x, z: p.z, cap: p.cap + Math.PI }; }; let s1 = this.s - this.v * dt; // le garde-fou
      if (rentre(this, this.L / 2, this.demi, this, pose(s1, this.lat), vehicules, this.lat === l0)) {
        if (this.lat !== l0 && !rentre(this, this.L / 2, this.demi, this, pose(s1, l0), vehicules, true)) this.lat = l0;
        else { this.v = 0; s1 = this.s; if (this.lat !== l0 && rentre(this, this.L / 2, this.demi, this, pose(s1, this.lat), vehicules)) this.lat = l0; }
      }
      this.s = s1; }
    this.vs = -this.v; this.place();
    if (this.s < 14) { this.etat = "fini"; this.m.visible = false; this.actif = false; }
  }
}

// Quelqu'un est en train de tourner à gauche dans la rue du parc (il coupe la voie vers le nord, entre s 455 pis 467) : ceux qui
// montent Monk attendent avant (le devant à s 469,5), sinon y s'arrêtent dans son chemin pis plus personne bouge.
function quiTourne(liste) {
  const a0 = Route.cum[1] - .5, a1 = Route.cum[2] + 1;
  return (liste || []).some((a) => a && a.actif !== false && ((a.mode === "detour" && a.d > a0 && a.d < a1) || (a.detour != null && a.detour > a0 && a.detour < a1) || (a.coureur && !a.fini && Route.point(a.d).i === 1)));
}
// Devant le parc Garneau, le virage à gauche du détour coupe la voie de ceux qui remontent vers le nord : y a-tu quelqu'un?
// Juste ceux qui montent vraiment : pas un coureur ou le kart qui descend pis tourne dans la rue du parc derrière nous (on l'attendrait
// pendant qu'y nous attend : plus personne bouge).
function occupeParc(liste, moi) {
  const monte = (a) => (a.coureur ? a.i >= 7 : a.joueur ? Math.cos((a.cap ?? 0) - Trajet.point(a.s).cap - Math.PI) > .2 : !(a.sens > 0));
  return (liste || []).some((a) => a !== moi && a.mode !== "detour" && a.detour == null && a.s > 448 && a.s < 506 && a.lat < .9 && a.lat > -6.6 && monte(a));
}

// ------------------------------------------------------------------ les BIXI des stations : on peut rentrer dedans pis les faire revoler
class VelosBixi {
  constructor(scene) {
    const f = new Forge(); Ville.veloBixi(f); const g = f.geometrie(false);
    // le panneau rouge du panier avant, avec « bikexi » en blanc comme sur les vrais (photos de bixi.com)
    const gp = new THREE.PlaneGeometry(.27, .2), mp = new THREE.MeshLambertMaterial({ map: texBikexi("panneau") });
    this.liste = Ville.VELOS.map((v) => {
      const m = new THREE.Group(), c = new THREE.Mesh(g, MAT_UNI()); c.castShadow = true; m.add(c); m.rotation.order = "YXZ";
      const p = new THREE.Mesh(gp, mp); p.position.set(0, .89, .787); m.add(p); scene.add(m); return { ...v, m };
    });
    this.remets();
  }
  remets() { for (const b of this.liste) { Object.assign(b, { px: b.x, pz: b.z, py: b.y, vx: 0, vy: 0, vz: 0, a: b.ry, rx: 0, rz: 0, wx: 0, wy: 0, wz: 0, etat: "rack" }); this.pose(b); } }
  pose(b) { b.m.position.set(b.px, b.py, b.pz); b.m.rotation.set(b.rx, b.a, b.rz); }
  maj(dt, kart, evenement) {
    const v = Math.hypot(kart.vx, kart.vz), fx = Math.sin(kart.cap), fz = Math.cos(kart.cap);
    for (const b of this.liste) {
      if (b.etat !== "vole" && v > 1.4) for (const d of [.5, -.42]) {
        const kx = kart.x + fx * d, kz = kart.z + fz * d;
        if (Math.hypot(kx - b.px, kz - b.pz) < 1.02 && kart.y < .6) {
          // À pleine vitesse, le premier revole à une dizaine de mètres; le kart ralentit, donc le suivant revole moins loin.
          const u = v * (b.etat === "rack" ? .62 : .4), a = Math.atan2(kart.vx, kart.vz) + (Math.random() - .5) * .7;
          b.vx = Math.sin(a) * u * .82; b.vz = Math.cos(a) * u * .82; b.vy = u * .57 + 1.2; b.wx = (Math.random() - .5) * 10; b.wy = (Math.random() - .5) * 8; b.wz = (Math.random() - .5) * 12; b.etat = "vole"; b.py = Math.max(b.py, .15);
          kart.vx *= .62; kart.vz *= .62; kart.vpompe -= 1.2; evenement("velo", v); break;
        }
      }
      if (b.etat === "vole") {
        b.vy -= 9.8 * dt; b.px += b.vx * dt; b.py += b.vy * dt; b.pz += b.vz * dt; b.rx += b.wx * dt; b.a += b.wy * dt; b.rz += b.wz * dt;
        if (b.py <= .05 && b.vy < 0) { if (b.vy < -3) { b.vy *= -.28; b.vx *= .55; b.vz *= .55; b.wx *= .5; b.wz *= .5; } else { b.etat = "terre"; b.py = .12; b.rx = 0; b.rz = (b.rz % TAU) > 0 ? Math.PI / 2 : -Math.PI / 2; } }
        this.pose(b);
      }
    }
  }
}
