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
    this.t += dt; const der = Route.seg.length - 1;
    this.vientQuelquun = coureurs.some((r) => r.v > -1 && ((r.i === 0 && r.s > 222 && r.s < 334) || (r.i === der && r.s < 456 && r.s > 327)));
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
    const R = this.R, depart = [[42, 1, "lent"], [126, 1, "lent"], [150, 1, "lent"], [204, 1, "lent"], [262, 1, "lent"], [378, 1, "lent"], [418, 1, "lent"],
      [64, -1, "n"], [118, -1, "n"], [172, -1, "matante"], [194, -1, "n"], [250, -1, "n"], [350, -1, "n"], [395, -1, "matante"], [417, -1, "n"], [470, -1, "n"], [520, -1, "matante"], [544, -1, "n"]];
    this.depEnCours = null;
    this.chars.forEach((c, i) => { if (i >= depart.length) { c.actif = false; c.m.visible = false; c.attente = 2 + i - depart.length; return; } const [s, sens, role] = depart[i]; this.lance(c, s, sens, this.vitesse(c, role)); });
    [[90, 1], [200, 1], [300, 1], [420, 1], [60, -1], [150, -1], [250, -1], [380, -1], [500, -1]].forEach(([s, sens], i) => this.lance(this.velos[i], s, sens, 5 + R() * 1.5));
  }
  lance(c, s, sens, vmax) { Object.assign(c, { s, sens, vmax, v: vmax * .8, actif: true, tombe: 0, tasse: 0, mode: "monk", d: 0, u: 0, arret: 0, dep: 0, depA: null, depT: 0, esq: 0, choc: 0 }); c.lat0 = sens * (c.cyclo ? 3.95 : 2.85); c.lat = c.lat0; c.m.visible = true; this.place(c); }
  // Ce qui est devant (n'importe quel véhicule), dans le corridor du char, peu importe la direction.
  gene(c, liste) {
    const fx = Math.sin(c.cap), fz = Math.cos(c.cap); let r = null;
    for (const a of liste) {
      if (a === c) continue; const dx = a.x - c.x, dz = a.z - c.z, av = dx * fx + dz * fz, la = Math.abs(dx * fz - dz * fx);
      if (a.vieux && av < c.L / 2 + .3) continue; // les petits vieux du coin de l'église à côté du char (pas devant le pare-chocs) : on continue, y nous laissent passer
      if (av > 0 && av < 26 && la < (a.demi || .9) + c.demi + .2) { const g = av - (a.L || 2) / 2 - c.L / 2 - 1.4; if (!r || g < r.g) r = { g, va: Math.max(0, (a.vx || 0) * fx + (a.vz || 0) * fz) }; }
    }
    return r;
  }
  pose(c, s, lat, s2, l2) { const p = Trajet.point(s, lat), q = Trajet.point(s2, l2); c.s = s; c.lat = lat; c.x = p.x; c.z = p.z; c.cap = Math.atan2(q.x - p.x, q.z - p.z); c.vx = Math.sin(c.cap) * c.v; c.vz = Math.cos(c.cap) * c.v; c.vs = 0; c.m.position.set(c.x, 0, c.z); c.m.rotation.y = c.cap; }
  // Rue barrée au parc Garneau : on suit le détour (le tour du parc, comme la course), pis on remonte Monk vers le nord.
  majDetour(c, dt, o) {
    let voulu = c.vmax; const vr = Route.virage(c.d); if (vr.angle > .2) { const vc = vr.angle > 1.2 ? 4.5 : 6.5; voulu = Math.min(voulu, Math.sqrt(vc * vc + 2 * 5 * Math.max(0, vr.dist - 2))); }
    const g = this.gene(c, o.vehicules); if (g) voulu = Math.min(voulu, Math.max(0, Math.sqrt(2 * 7 * Math.max(0, g.g)) + g.va * .85));
    if (c.d < Route.cum[1] - .5 && occupeParc(o.vehicules, c)) voulu = Math.min(voulu, Math.sqrt(2 * 5 * Math.max(0, Route.cum[1] - 1.5 - c.d))); // virage à gauche : on laisse passer ceux qui montent
    c.v += borne(voulu - c.v, -9 * dt, (c.cyclo ? 1.5 : 3) * dt); if (c.v < .02 && voulu < .1) c.v = 0; c.d += c.v * dt;
    if (c.d >= Route.cum[8] + 1) { c.mode = "monk"; c.sens = -1; c.lat0 = -(c.cyclo ? 3.95 : 2.85); c.lat = c.lat0; c.s = Route.point(c.d).s; this.place(c); return; }
    const a = Route.point(c.d, c.e), b = Route.point(c.d + 1.5, c.e); this.pose(c, a.s, a.lat, b.s, b.lat);
  }
  // Vers le nord, rendu à Jacques-Hertel : on tourne à droite sur Jacques-Hertel (le bout de Monk au nord est barré).
  majVirage(c, dt, o) {
    const P = [[12, c.lat0], [5.2, c.lat0 - 1.4], [2.3 + (c.cyclo ? .9 : 0), -8.6], [2.3 + (c.cyclo ? .9 : 0), -19]];
    let voulu = Math.min(c.vmax, c.cyclo ? 5 : 6.5); const g = this.gene(c, o.vehicules); if (g) voulu = Math.min(voulu, Math.max(0, Math.sqrt(2 * 7 * Math.max(0, g.g)) + g.va * .85));
    c.v += borne(voulu - c.v, -9 * dt, 3 * dt); if (c.v < .02 && voulu < .1) c.v = 0; c.u += c.v * dt;
    let u = c.u, i = 0; for (; i < P.length - 2; i++) { const L = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (u <= L) break; u -= L; }
    const [s0, l0] = P[i], [s1, l1] = P[i + 1], L = Math.hypot(s1 - s0, l1 - l0), t = Math.min(u, L + 6) / L;
    if (i === P.length - 2 && u >= L) { c.actif = false; c.m.visible = false; c.attente = 1 + this.R(); return; }
    this.pose(c, s0 + (s1 - s0) * t, l0 + (l1 - l0) * t, s0 + (s1 - s0) * (t + .05), l0 + (l1 - l0) * (t + .05));
  }
  place(c) { const p = Trajet.point(c.s, c.lat); c.x = p.x; c.z = p.z; c.cap = p.cap + (c.sens < 0 ? Math.PI : 0); c.vx = Math.sin(c.cap) * c.v; c.vz = Math.cos(c.cap) * c.v; c.m.position.set(c.x, 0, c.z); c.m.rotation.y = c.cap; }
  tous() { return this.chars.concat(this.velos).filter((c) => c.actif); }
  // o : { kart, vehicules[], feux, police, sensKart, evenement }
  maj(dt, o) {
    const { kart, feux } = o, devant = o.sensKart, R = this.R, liste = this.tous();
    // trop loin du kart (ou rendu au bout) : on le replace en avant, dans la brume
    const essaie = (c) => {
      const sens = R() < .5 ? -devant : devant, s = kart.s + devant * (175 + R() * 70);
      if (s > 20 && s < (sens > 0 ? 438 : 560) && liste.every((a) => a === c || Math.abs(a.s - s) > 14 || Math.sign(a.lat) !== sens) && (o.vehicules || []).every((a) => a === c || a.s == null || Math.abs(a.s - s) > 16 || Math.abs(a.lat - sens * 2.85) > 3)) { const role = sens === devant ? "lent" : R() < .35 ? "matante" : "n"; this.lance(c, s, sens, this.vitesse(c, role));
        if (role === "matante" && !c.cyclo) { const b = this.chars.find((x) => !x.actif && x.attente > .3); const s2 = s - sens * (16 + R() * 6); if (b && liste.every((a) => a === b || Math.abs(a.s - s2) > 9 || Math.sign(a.lat) !== sens) && (o.vehicules || []).every((a) => a.s == null || liste.includes(a) || Math.abs(a.s - s2) > 16 || Math.abs(a.lat - sens * 2.85) > 3)) this.lance(b, s2, sens, this.vitesse(b, "n")); } // le 2e char, pas dans l'autobus non plus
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
      if (c.sens < 0 && c.s <= 12) { c.mode = "virage"; c.u = 0; continue; }
      if (c.s < -40 || c.s > 600) { c.m.visible = false; continue; } else c.m.visible = true;
      if (c.tombe > 0) { c.tombe -= dt; c.v = 0; c.m.rotation.z = Math.min(1.35, (2.6 - c.tombe) * 3) * (c.sens > 0 ? 1 : -1); if (c.tombe <= 0) c.m.rotation.z = 0; this.place(c); continue; }
      if (c.choc > 0) { c.choc -= dt; c.v = Math.max(0, c.v - 12 * dt); c.s += c.v * c.sens * dt; c.vs = c.v * c.sens; this.place(c); continue; } // on vient de se faire rentrer dedans
      if (!c.cyclo) this.majDepasse(c, dt, o, liste);
      let voulu = c.depA && !c.depVelo && c.dep > .3 ? c.vmax + 3 : c.vmax;
      const avant = c.s + c.sens * c.L / 2;
      if (feux.monkRouge) {
        if (c.sens > 0 && avant < 321.6 && avant > 296) voulu = Math.min(voulu, Math.sqrt(2 * 6 * Math.max(0, 320.8 - avant)));
        if (c.sens < 0 && avant > 342.2 && avant < 368) voulu = Math.min(voulu, Math.sqrt(2 * 6 * Math.max(0, avant - 343.2)));
      }
      // la police s'en vient avec les sirènes : on se tasse sur le bord pis on arrête
      const P = o.police; let tasse = false;
      if (P && P.sirene) { const e = (P.s - c.s) * -c.sens; if (Math.abs(P.s - c.s) < 55 && ((c.sens < 0 && P.s > c.s) || (c.sens > 0 && P.s < c.s + 60))) tasse = true; }
      c.tasse += borne((tasse ? 1 : 0) - c.tasse, -dt * .8, dt * .8); if (tasse) voulu = Math.min(voulu, Math.max(0, c.v - 6 * dt * 3));
      const latDep = c.depVelo ? c.sens * 1.5 : -c.sens * 2.2; c.lat = c.lat0 + c.sens * c.tasse * (c.cyclo ? .4 : 2.4) + (c.dep || 0) * (latDep - c.lat0) + c.sens * (c.esq || 0);
      { const lim = Ville.bordure(Math.sign(c.lat) || 1, c.s) - c.demi - .12; if (Math.abs(c.lat) > lim) c.lat = Math.sign(c.lat) * lim; } // les avancées de trottoir : on rentre pas dedans
      // ce qu'il y a devant dans la voie (après 6 s arrêté sans raison, on repart pareil : jamais d'embouteillage éternel)
      const patience = c.arret > 6 && !feux.monkRouge; let esquive = false;
      for (const a of o.vehicules) {
        if (a === c || (patience && liste.includes(a)) || (a === c.depA && c.dep > .25)) continue;
        const ds = (a.s - c.s) * c.sens; if (ds <= 0 || ds > 32) continue;
        if (a.vieux && ds < c.L / 2 + .3) continue; // les petits vieux à côté de nous (pas devant le pare-chocs) : on continue, y nous laissent passer
        const dl = Math.min(Math.abs(a.lat - c.lat), c.dep > .01 && ((a.L || 0) > 4.9 || a.camion) && !liste.includes(a) ? Math.abs(a.lat - c.lat0) : 99); // en dépassement : un gros véhicule dans notre voie compte aussi
        if (dl > (a.demi || .9) + c.demi) continue;
        // le kart nous arrive dans la face : on le voit tard, on freine pas assez, on klaxonne pis on se tasse un brin
        if (a === kart && !c.cyclo && (a.vs ?? 0) * c.sens < -2) { if (ds < 30) { voulu = Math.min(voulu, Math.max(0, c.v - 5 * dt)); esquive = true; if (c.klaxon <= 0) { c.klaxon = 3; o.evenement("klaxon"); } } continue; }
        const gros = ((a.L || 0) > 4.9 || a.camion) && !liste.includes(a), g = ds - (a.L || 2) / 2 - c.L / 2 - (gros ? 3.2 : 1.6), va = Math.max(0, (a.vs ?? 0) * c.sens); // derrière l'autobus (y freine sec) : on laisse plus de place
        voulu = Math.min(voulu, Math.sqrt(2 * 7 * Math.max(0, g)) + va * .85);
        if (a === kart && g < 6 && c.klaxon <= 0 && !c.cyclo) { c.klaxon = 4; o.evenement("klaxon"); }
      }
      c.klaxon -= dt; c.esq = borne((c.esq || 0) + (esquive ? dt * 1.1 : -dt * .7), 0, .55);
      c.v += borne(voulu - c.v, -9 * dt, (c.cyclo ? 1.5 : 3) * dt); if (c.v < .02 && voulu < .1) c.v = 0;
      c.arret = c.v < .1 && !tasse ? (c.arret || 0) + dt : Math.max(0, (c.arret || 0) - dt * 2); if (c.arret > 9) c.arret = 0;
      c.s += c.v * c.sens * dt; c.vs = c.v * c.sens; this.place(c);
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
      const a = c.depA, ds = (a.s - c.s) * c.sens;
      if (!a.actif || a.mode !== "monk" || ds < -((a.L || 2) / 2 + c.L / 2 + 2.5) || ds > 24 || (c.s > 292 && c.s < 370) || (c.depVelo && c.v < 1.5)) { c.depA = null; c.depT = 6; } // passé, ou rendu au coin de Jolicoeur : on revient dans sa voie
      else if (!c.depVelo && c.dep < .7 && this.bloqueFace(c, o, 30, a, 0)) { c.depA = null; c.depT = 4; } // ça vient en face (pas le kart) : on lâche
      else if (!c.depVelo && c.dep < .7 && this.gros(c, o, liste, -4, 45)) { c.depA = null; c.depT = 4; } // un gros véhicule dans notre voie, en avant : pas de place pour revenir, on lâche
    } else if (c.depT <= 0 && c.mode === "monk" && c.s > 30 && c.s < 432 && !(c.s > 286 && c.s < 376) && c.tasse < .05 && !c.arret) {
      let lent = null, g = 99;
      for (const a of liste) {
        if (a === c || a.mode !== "monk" || a.sens !== c.sens || a.tombe > 0) continue;
        const ds = (a.s - c.s) * c.sens; if (ds <= 0 || ds > 17 || ds > g || Math.abs(a.lat - c.lat) > (a.demi || .9) + c.demi + .1) continue;
        if (a.vmax > c.vmax - 2.2 && !(a.choc > 0)) continue;
        lent = a; g = ds;
      }
      // jamais de dépassement quand un gros véhicule (l'autobus, le camion, la police) est devant ou à côté : on passerait dedans
      // (pis jusqu'à 70 m en avant dans notre voie : faut de la place pour revenir après le char lent)
      if (lent && this.gros(c, o, liste, -12, 70)) lent = null;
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
    this.chars = []; for (let i = 0; i < 8; i++) { const a = nouveauChar(R); scene.add(a.m); this.chars.push({ m: a.m, L: a.L, demi: a.demi, actif: false }); }
    for (let i = 0; i < 3; i++) { const c = meshCycliste(R); scene.add(c.racine); this.chars.push({ m: c.racine, L: 1.7, demi: .35, actif: false, cyclo: true }); }
    this.bus = new Autobus("37", "JOLICOEUR"); scene.add(this.bus.racine); this.bus.L = BUS.L; this.bus.demi = BUS.l / 2;
    Object.defineProperty(this.bus, "lat", { value: 0, writable: true }); // la 37 roule sur Jolicoeur : sa position de côté est à elle
    this.remets();
  }
  remets() { for (const c of this.chars) { c.actif = false; c.m.visible = false; } this.bus.actif = false; this.bus.racine.visible = false; this.bus.v = 0; this.bus.coupe = 0; this.minuterie = [0, 1.2]; this.coupe = [false, false]; }
  // dir = +1 : vers l'ouest (lat qui monte), -1 : vers l'est
  lance(c, dir, v, tourne = false) { c.dir = c.dir0 = dir; c.lat = dir > 0 ? -118 : 118; c.v = v; c.vmax = v; c.actif = true; (c.m || c.racine).visible = true; c.tombe = 0; c.tourne = tourne; c.mode = null; this.place(c); }
  // Le virage à droite de Jolicoeur vers Monk : une courbe (s, lat) de la voie de Jolicoeur à la voie de Monk.
  // De l'est (dir +1, vers l'ouest) : à droite = vers le nord. De l'ouest (dir -1, vers l'est) : à droite = vers le sud.
  debutVirage(c) {
    const d = c.dir, latM = d > 0 ? -2.85 : 2.85, sens = d > 0 ? -1 : 1, sL = (l) => sJoli(l) + (d > 0 ? -2.45 : 2.45);
    c.P = [[sL(c.lat), c.lat], [sL(latM), latM], [sL(latM) + sens * 9.5, latM]]; c.u = 0; c.mode = "tourne"; c.sensM = sens; c.latM = null; c.tasse = 0;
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
    c.v += borne(voulu - c.v, -9 * dt, 3 * dt); if (c.v < .02 && voulu < .1) c.v = 0; c.angle = (c.angle || 0) + (c.v * dt) / .5;
    if (c.mode === "tourne") {
      c.u += (c.v * dt) / c.Lv; const B = (t) => { const [a, b, e] = c.P, k = 1 - t; return [k * k * a[0] + 2 * k * t * b[0] + t * t * e[0], k * k * a[1] + 2 * k * t * b[1] + t * t * e[1]]; };
      if (c.u >= 1) { c.mode = "monk"; c.dir = 0; const e = c.P[2]; this.poseLibre(c, e[0], e[1], e[0] + c.sensM, e[1]); return; }
      const [s1, l1] = B(c.u), [s2, l2] = B(Math.min(1, c.u + .08)); this.poseLibre(c, s1, l1, s2, l2); return;
    }
    // rendu sur Monk : la police s'en vient avec la sirène (de face ou en arrière) : on se tasse sur le bord pis on arrête, comme les autres
    const P = this.policeT, proche = P && P.sirene && P.racine.visible && Math.abs(P.s - c.s) < 50;
    c.tasse = borne((c.tasse || 0) + (proche ? dt : -dt) * .8, 0, 1); if (proche) c.v = Math.max(0, c.v - 18 * dt);
    if (c.latM == null) c.latM = c.lat; c.lat = c.latM + c.sensM * c.tasse * 2.4;
    { const lim = Ville.bordure(Math.sign(c.lat) || 1, c.s) - c.demi - .12; if (Math.abs(c.lat) > lim) c.lat = Math.sign(c.lat) * lim; }
    const s1 = c.s + c.sensM * c.v * dt; this.poseLibre(c, s1, c.lat, s1 + c.sensM, c.lat);
    if (s1 < 150 || s1 > 446) { c.actif = false; c.m.visible = false; c.mode = null; c.tourne = false; } // rendu loin en arrière des coureurs
  }
  place(c) {
    const off = c.dir > 0 ? -2.45 : 2.45; c.s = sJoli(c.lat) + off;
    if (Math.abs(c.lat) <= 14) { const p = Trajet.point(c.s, c.lat); c.x = p.x; c.z = p.z; c.cap = capDe(c.s, c.lat, .0263 * c.dir, c.dir); }
    else { // loin de Monk, la voie continue en ligne droite (les coordonnées de Monk font un saut de 1,5 m vers lat -33 : les chars pis la 37 sautaient)
      const sg = Math.sign(c.lat), l0 = sg * 14, p0 = Trajet.point(sJoli(l0) + off, l0), k = Math.abs(c.lat) - 14;
      let ux = 0, uz = 0; for (const o of [-2.45, 2.45]) { const a = Trajet.point(sJoli(l0) + o, l0), b = Trajet.point(sJoli(l0 - sg) + o, l0 - sg); ux += (a.x - b.x) / 2; uz += (a.z - b.z) / 2; } // la même direction pour les deux voies : parallèles
      c.x = p0.x + ux * k; c.z = p0.z + uz * k; c.cap = Math.atan2(ux * sg * c.dir, uz * sg * c.dir);
    }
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
    const aller = ref ? Route.point(ref.d).i === 0 : !P0 || P0.i === 0, dirVers = aller ? 1 : -1;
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
      if (this.coupe[k]) continue; const ok = k === 0 ? P.i === 0 && kart.s > 110 && kart.s < 300 : P.i === Route.seg.length - 1 && kart.s > 360 && kart.s < 540; if (!ok) continue;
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
      for (const a of tous.concat(o.monk)) {
        if (a === c) continue;
        if (a.dir === c.dir) { const d = (a.lat - c.lat) * c.dir; if (d > 0 && d < 30) voulu = Math.min(voulu, Math.sqrt(2 * 7 * Math.max(0, d - a.L / 2 - c.L / 2 - 1.8)) + a.v * .8); }
        else if ((a === kart || a.coureur) && !(c === B && B.coupe && a === kart) && (c.attendK || 0) < 2.5 && Math.abs(a.s - c.s) < 1.6 + c.demi) { const d = (a.lat - c.lat) * c.dir; if (d > 0 && d < 12) { voulu = Math.min(voulu, Math.sqrt(2 * 7 * Math.max(0, d - 1.2 - c.L / 2))); if (c.v < .3) c.attendK = (c.attendK || 0) + dt; } }
      }
      c.v += borne(voulu - c.v, -9 * dt, (c === B && B.coupe ? 4 : 3) * dt); if (c.v < .02) c.v = 0;
      c.lat += c.dir * c.v * dt; c.angle = (c.angle || 0) + (c.v * dt) / .5; this.place(c);
      if (c.tourne && feux.joliVert && (c.lat - c.dir * -10.4) * c.dir >= 0 && Math.abs(c.lat) < 14) this.debutVirage(c);
      if (Math.abs(c.lat) > 30) c.attendK = 0;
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
class CharRuelle {
  constructor(scene) { const a = nouveauChar(null, "berline", "#27292e"); this.m = a.m; scene.add(this.m); this.L = a.L; this.demi = a.demi; this.remets(); }
  remets() { this.etat = "attend"; this.d = 0; this.v = 0; this.m.visible = false; this.actif = false; this.place(); }
  chemin(d) { // dans la ruelle vers l'ouest, virage à gauche serré, pis vers le sud dans la voie
    const R = 5.6, l1 = 2.85 - R, q = (Math.PI / 2) * R;
    const l0 = -16;
    if (d <= l1 - l0) return { s: 37.9, lat: l0 + d, ds: 0, dl: 1 };
    const e = d - (l1 - l0);
    if (e <= q) { const f = e / R; return { s: 37.9 + R - R * Math.cos(f), lat: l1 + R * Math.sin(f), ds: Math.sin(f), dl: Math.cos(f) }; }
    return { s: 37.9 + R + (e - q), lat: 2.85, ds: 1, dl: 0 };
  }
  place() { const c = this.chemin(this.d); this.s = c.s; this.lat = c.lat; const p = Trajet.point(c.s, c.lat); this.x = p.x; this.z = p.z; this.cap = capDe(c.s, c.lat, c.ds, c.dl); this.vx = Math.sin(this.cap) * this.v; this.vz = Math.cos(this.cap) * this.v; this.vs = this.v * c.ds; this.m.position.set(this.x, 0, this.z); this.m.rotation.y = this.cap; }
  maj(dt, tete, vehicules) {
    if (this.etat === "attend") { if (tete.i === 0 && tete.s > 16.5) { this.etat = "sort"; this.v = 7.5; this.m.visible = true; this.actif = true; } else return; }
    if (this.etat === "fini") return;
    let voulu = this.d < 13 ? 11 : this.d < 22 ? 8.5 : 12.5; // y sort vite, pis y freine à peine pour tourner
    if (this.d > 20) for (const a of vehicules) { if (a === this) continue; const ds = a.s - this.s; if (ds > 0 && ds < 30 && Math.abs(a.lat - this.lat) < (a.demi || .9) + 1.4) voulu = Math.min(voulu, Math.sqrt(2 * 6 * Math.max(0, ds - (a.L || 2) / 2 - this.L / 2 - 2)) + Math.max(0, a.vs ?? 0) * .85); }
    this.v += borne(voulu - this.v, -9 * dt, 6 * dt); this.d += this.v * dt; this.place();
    if (this.s > 575) { this.etat = "fini"; this.m.visible = false; this.actif = false; }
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
  remets() { this.etat = "attend"; this.racine.visible = false; this.flics.visible = false; this.boiteBeignes.visible = false; this.v = 0; this.s = 548; this.lat = -2.85; this.sirene = false; this.t = 0; this.cap = 0; this.coup = 0; this.L = 5.05; this.demi = .96; this.vs = 0; this.place(); }
  place() { const p = Trajet.point(this.s, this.lat), q = Trajet.point(this.s - 1, this.lat + (this.dLat || 0)); this.x = p.x; this.z = p.z; this.cap = Math.atan2(q.x - p.x, q.z - p.z); this.vx = Math.sin(this.cap) * this.v; this.vz = Math.cos(this.cap) * this.v; this.racine.position.set(this.x, 0, this.z); this.racine.rotation.y = this.cap; }
  // tete : le premier de la course { i, s, v }; auto : le char qui s'arrête pour la laisser passer
  maj(dt, tete, auto, temps) {
    this.t += dt; const m = 381.5; // vis-à-vis chez Ping
    if (this.etat === "attend") { if (tete.i === 0 && tete.s > 334) { this.etat = "arrive"; this.racine.visible = true; this.sirene = true; this.s = 552; this.lat = -2.85; this.v = 15; auto.depart(m + 21, this.bus); } else return; }
    if (this.etat === "arrive" || this.etat === "fonce") {
      let voulu = 18;
      if (this.etat === "arrive") { const tL = tete.i === 0 ? (m - tete.s) / Math.max(4, tete.v) : 0; voulu = tL > .2 ? borne((this.s - m) / tL, 6, 22) : 22; }
      // dans la voie d'en face pour dépasser le char arrêté, pis on y reste (à contresens) jusqu'au Singh Horton
      // dans la voie d'en face (à contresens) quand le premier est devant chez Ping; si l'autobus s'en vient dans cette voie-là, on passe au ras de la ligne du centre
      const B = this.bus, busDevant = B && B.racine.visible && !B.detour && B.sens > 0 && B.s < this.s + 3 && B.s > this.s - 75, vois = this.voisins || [];
      // les coureurs (nous autres pis les deux autres) qui s'en viennent en face dans la voie où on est à contresens : on passe au ras de la ligne du centre
      const enFace = vois.some((o) => (o.coureur || o.joueur) && o.s < this.s && this.s - o.s < 45 && o.lat > -.8);
      // dans notre voie, au ras de la ligne du centre : les chars tassés sur le bord ont la place
      const cible = this.s < m + 34 ? (busDevant || enFace ? .15 : 1.9) : -1.6, avant = this.lat; const vl = Math.max(this.v, 2.4) * .42; this.lat += borne(cible - this.lat, -dt * vl, dt * vl); // arrêtée, elle peut encore se tasser (sinon elle reste prise face à face) this.dLat = borne((this.lat - avant) / Math.max(.05, this.v * dt), -.25, .25); // pas trop de travers : le nez pis le derrière balaieraient la voie d'à côté
      if (busDevant && Math.abs(B.lat - this.lat) < 2.3 && B.s < this.s) voulu = Math.min(voulu, Math.max(0, (this.s - B.s - 8) * 1.2)); // pas encore la place : on attend
      // au coin de Jolicoeur : quelque chose qui traverse (la 37, un char) est dans l'intersection ou y arrive : on arrête avant la ligne
      if (this.s - this.L / 2 > 343.5 && this.s < 410) for (const o of vois) {
        if (o.dir == null || o.dir === 0 || o.lat == null || o.mode || o.actif === false) continue; // juste ceux qui roulent sur Jolicoeur
        const dans = Math.abs(o.lat) < 7.8, arrive = Math.abs(o.lat) < 14.4 && o.lat * o.dir < 0 && (o.v || 0) > 1 && (Math.abs(o.lat) - 7.8) / o.v < 2.5; // (ceux en arrière de leur ligne arrêtent pour nous)
        if (dans || arrive) voulu = Math.min(voulu, Math.sqrt(2 * 9 * Math.max(0, this.s - this.L / 2 - 343.5)));
      }
      // On passe à travers de personne : ce qui est devant dans notre largeur (chars, vélos, autobus, coureurs, piétons), on freine.
      { const fx = Math.sin(this.cap), fz = Math.cos(this.cap); let g = 99;
        for (const o of vois) {
          if (o === this || o.x == null) continue;
          // la vraie emprise de l'autre selon son angle : un autobus qui traverse en travers fait 10 m de large devant nous, pas 2,6
          const dc = o.L && o.cap != null ? o.cap - this.cap : 0, cs = Math.abs(Math.cos(dc)), sn = Math.abs(Math.sin(dc));
          const eL = o.L ? cs * o.L / 2 + sn * (o.demi || .9) : o.long || 1, eW = o.L ? sn * o.L / 2 + cs * (o.demi || .9) : o.demi || o.rayon || .9;
          const dx = o.x - this.x, dz = o.z - this.z, av = dx * fx + dz * fz, la = Math.abs(dx * fz - dz * fx), w = eW + this.demi + (o.coureur || o.joueur ? 1 : .3);
          if (av > 0 && av < 36 && la < w) g = Math.min(g, av - eL - this.L / 2 - 1.2);
        }
        if (g < 36) voulu = Math.min(voulu, Math.max(0, Math.sqrt(2 * 9 * Math.max(0, g)))); }
      if (this.s < m - 2) this.etat = "fonce";
      // on se stationne le long du trottoir, en plein devant le Singh Horton, proche du coin de Jolicoeur (jamais dans l'autobus arrêté plus loin)
      if (this.s < 350) { // on se tasse sur le bord seulement quand y a personne à côté (les vélos de la bande cyclable, entre autres)
        const cote = vois.some((o) => o !== this && o.s != null && !o.pieton && Math.abs(o.s - this.s) < this.L / 2 + (o.L ? o.L / 2 : 1) + 1 && o.lat > this.lat + .3 && o.lat < 6.6);
        if (!cote) this.lat += borne(5.45 - this.lat, -dt * 2.2, dt * 2.2);
        voulu = Math.min(voulu, Math.max(this.lat > 5 || cote ? 0 : 1.2, (this.s - 318.6) * .9 + .5));
      }
      if (busDevant && B.s < this.s && this.s - B.s < 11.5) voulu = 0;
      this.v += borne(voulu - this.v, -10 * dt, 5 * dt); this.s -= this.v * dt; this.vs = -this.v;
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
  volume(x, z) { return this.sirene ? .13 * Math.max(0, 1 - Math.hypot(this.x - x, this.z - z) / 220) ** 1.4 : 0; }
  degage(x, z, r, frappe) { if (this.racine.visible) degageBoite(this, 2.55, .97, x, z, r, frappe); }
}
const N2 = () => teinte("#111216");
// Le char qui s'arrête sur le bord pour laisser passer la police.
class AutoArret {
  constructor(scene) { const a = nouveauChar(null, "vus", "#c3c9d1"); this.m = a.m; scene.add(this.m); this.L = a.L; this.demi = a.demi; this.remets(); }
  remets() { this.etat = "dodo"; this.m.visible = false; this.actif = false; this.v = 0; this.vs = 0; }
  depart(s, bus) { // jamais par-dessus l'autobus : s'il est là (vers le nord, dans la même voie), le char part juste en arrière de lui
    let s0 = s + 26; if (bus && bus.racine.visible && bus.actif !== false && bus.detour == null && bus.vire == null && bus.sens < 0 && Math.abs(bus.s - s0) < BUS.L / 2 + this.L / 2 + 3) s0 = bus.s + BUS.L / 2 + this.L / 2 + 3;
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
    if (police.etat === "arrive" && police.s > this.s) { this.lat += borne(-4.15 - this.lat, -dt * 1.4, dt * 1.4); voulu = Math.max(0, Math.min(9, (this.s - cible) * .9)); }
    else if (police.s < this.s - 8) { voulu = 9; this.lat += borne(-2.85 - this.lat, -dt, dt); }
    voulu = Math.min(voulu, suivi); this.v += borne(voulu - this.v, -8 * dt, 2.5 * dt); this.s -= this.v * dt; this.vs = -this.v; this.place();
    if (this.s < 14) { this.etat = "fini"; this.m.visible = false; this.actif = false; }
  }
}

// Devant le parc Garneau, le virage à gauche du détour coupe la voie de ceux qui remontent vers le nord : y a-tu quelqu'un?
function occupeParc(liste, moi) {
  return (liste || []).some((a) => a !== moi && a.mode !== "detour" && a.detour == null && a.s > 448 && a.s < 506 && a.lat < .9 && a.lat > -6.6);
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
