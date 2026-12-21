"use strict";
// La circulation : les feux de Jolicoeur, les chars pis les vélos sur Monk, le trafic de travers sur Jolicoeur (avec la 37),
// le char qui sort de la ruelle au départ, le char de police 15-3, pis les BIXI des stations qu'on peut faire revoler.

const sJoli = (l) => 330.1 + l * .0263; // le centre de Jolicoeur (un brin en biais)
let matUniT = null;
const MAT_UNI = () => matUniT || (matUniT = new THREE.MeshLambertMaterial({ vertexColors: true }));
const COULEURS_AUTOS = ["#f0473e", "#3d8ff0", "#ffd034", "#f7f7fb", "#34c08a", "#ff8a3c", "#9a6cf0", "#4a5170", "#58cfe0", "#2b2d3a", "#c9ced8", "#8a1c22"];
function meshAuto(col, type) { const f = new Forge(); Ville.dessineAuto(f, col, type); const m = new THREE.Mesh(f.geometrie(false), MAT_UNI()); m.castShadow = true; return m; }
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
    this.chars = []; for (let i = 0; i < 16; i++) { const type = R() < .4 ? 1 : 0, col = COULEURS_AUTOS[(R() * COULEURS_AUTOS.length) | 0], m = meshAuto(col, type); scene.add(m); this.chars.push({ m, type, L: type ? 4.5 : 4.1, demi: .93, actif: false, v: 0, klaxon: 0, tasse: 0 }); }
    this.velos = []; for (let i = 0; i < 9; i++) { const c = meshCycliste(R); scene.add(c.racine); this.velos.push({ m: c.racine, L: 1.7, demi: .35, actif: false, v: 0, tombe: 0, cyclo: true, klaxon: 0, tasse: 0 }); }
    this.remets();
  }
  remets() {
    const R = this.R, depart = [[30, 1], [64, 1], [120, 1], [180, 1], [262, 1], [330, 1], [395, 1], [436, 1], [40, -1], [105, -1], [160, -1], [212, -1], [290, -1], [355, -1], [470, -1], [520, -1]];
    this.chars.forEach((c, i) => { const [s, sens] = depart[i]; this.lance(c, s, sens, 10.5 + R() * 2.5); });
    [[90, 1], [200, 1], [300, 1], [420, 1], [60, -1], [150, -1], [250, -1], [380, -1], [500, -1]].forEach(([s, sens], i) => this.lance(this.velos[i], s, sens, 5 + R() * 1.5));
  }
  lance(c, s, sens, vmax) { Object.assign(c, { s, sens, vmax, v: vmax * .8, actif: true, tombe: 0, tasse: 0, mode: "monk", d: 0, u: 0, arret: 0 }); c.lat0 = sens * (c.cyclo ? 3.95 : 2.85); c.lat = c.lat0; c.m.visible = true; this.place(c); }
  // Ce qui est devant (n'importe quel véhicule), dans le corridor du char, peu importe la direction.
  gene(c, liste) {
    const fx = Math.sin(c.cap), fz = Math.cos(c.cap); let r = null;
    for (const a of liste) {
      if (a === c) continue; const dx = a.x - c.x, dz = a.z - c.z, av = dx * fx + dz * fz, la = Math.abs(dx * fz - dz * fx);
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
      const sens = R() < .55 ? -devant : devant, s = kart.s + devant * (175 + R() * 70);
      if (s > 20 && s < (sens > 0 ? 438 : 560) && liste.every((a) => a === c || Math.abs(a.s - s) > 14 || Math.sign(a.lat) !== sens) && (o.vehicules || []).every((a) => a === c || a.s == null || Math.abs(a.s - s) > 16 || Math.abs(a.lat - sens * 2.85) > 3)) { this.lance(c, s, sens, c.cyclo ? 5 + R() * 1.5 : 10.5 + R() * 2.5); return true; }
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
      let voulu = c.vmax;
      const avant = c.s + c.sens * c.L / 2;
      if (feux.monkRouge) {
        if (c.sens > 0 && avant < 321.6 && avant > 296) voulu = Math.min(voulu, Math.sqrt(2 * 6 * Math.max(0, 320.8 - avant)));
        if (c.sens < 0 && avant > 342.2 && avant < 368) voulu = Math.min(voulu, Math.sqrt(2 * 6 * Math.max(0, avant - 343.2)));
      }
      // la police s'en vient avec les sirènes : on se tasse sur le bord pis on arrête
      const P = o.police; let tasse = false;
      if (P && P.sirene) { const e = (P.s - c.s) * -c.sens; if (Math.abs(P.s - c.s) < 55 && ((c.sens < 0 && P.s > c.s) || (c.sens > 0 && P.s < c.s + 60))) tasse = true; }
      c.tasse += borne((tasse ? 1 : 0) - c.tasse, -dt * .8, dt * .8); c.lat = c.lat0 + c.sens * c.tasse * (c.cyclo ? .4 : 1.3); if (tasse) voulu = Math.min(voulu, Math.max(0, c.v - 6 * dt * 3));
      // ce qu'il y a devant dans la voie (après 6 s arrêté sans raison, on repart pareil : jamais d'embouteillage éternel)
      const patience = c.arret > 6 && !feux.monkRouge;
      for (const a of o.vehicules) {
        if (a === c || (patience && liste.includes(a))) continue;
        const ds = (a.s - c.s) * c.sens; if (ds <= 0 || ds > 32) continue;
        if (Math.abs(a.lat - c.lat) > (a.demi || .9) + c.demi) continue;
        const g = ds - (a.L || 2) / 2 - c.L / 2 - 1.6, va = Math.max(0, (a.vs ?? 0) * c.sens);
        voulu = Math.min(voulu, Math.sqrt(2 * 7 * Math.max(0, g)) + va * .85);
        if (a === kart && g < 6 && c.klaxon <= 0 && !c.cyclo) { c.klaxon = 4; o.evenement("klaxon"); }
      }
      c.klaxon -= dt;
      c.v += borne(voulu - c.v, -9 * dt, (c.cyclo ? 1.5 : 3) * dt); if (c.v < .02 && voulu < .1) c.v = 0;
      c.arret = c.v < .1 && !tasse ? (c.arret || 0) + dt : Math.max(0, (c.arret || 0) - dt * 2); if (c.arret > 9) c.arret = 0;
      c.s += c.v * c.sens * dt; c.vs = c.v * c.sens; this.place(c);
    }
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
    this.chars = []; for (let i = 0; i < 8; i++) { const type = R() < .35 ? 1 : 0, m = meshAuto(COULEURS_AUTOS[(R() * COULEURS_AUTOS.length) | 0], type); scene.add(m); this.chars.push({ m, L: type ? 4.5 : 4.1, demi: .93, actif: false }); }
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
    c.P = [[sL(c.lat), c.lat], [sL(latM), latM], [sL(latM) + sens * 9.5, latM]]; c.u = 0; c.mode = "tourne"; c.sensM = sens;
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
    const s1 = c.s + c.sensM * c.v * dt; this.poseLibre(c, s1, c.lat, s1 + c.sensM, c.lat);
    if (s1 < 150 || s1 > 446) { c.actif = false; c.m.visible = false; c.mode = null; c.tourne = false; } // rendu loin en arrière des coureurs
  }
  place(c) {
    c.s = sJoli(c.lat) + (c.dir > 0 ? -2.45 : 2.45); const p = Trajet.point(c.s, c.lat); c.x = p.x; c.z = p.z; c.cap = capDe(c.s, c.lat, .0263 * c.dir, c.dir);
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
      this.coupe[k] = true; B.actif = true; B.racine.visible = true; B.vu = true; B.coupe = k + 1; this.lance(B, k === 0 ? -1 : 1, dist / T); break;
    }
    const surMonk = o.monk || [], Pp = o.police, policeVient = Pp && Pp.sirene && Pp.racine.visible && Pp.s > 318 && Pp.s < 390;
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
  constructor(scene) { this.m = meshAuto("#2b2d3a", 0); scene.add(this.m); this.L = 4.1; this.demi = .93; this.remets(); }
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
    if (this.d > 20) for (const a of vehicules) { if (a === this) continue; const ds = a.s - this.s; if (ds > 0 && ds < 30 && Math.abs(a.lat - this.lat) < (a.demi || .9) + 1.4) voulu = Math.min(voulu, Math.sqrt(2 * 7 * Math.max(0, ds - (a.L || 2) / 2 - 3.6)) + Math.max(0, a.vs ?? 0)); }
    this.v += borne(voulu - this.v, -9 * dt, 6 * dt); this.d += this.v * dt; this.place();
    if (this.s > 575) { this.etat = "fini"; this.m.visible = false; this.actif = false; }
  }
}

// ------------------------------------------------------------------ le char de police 15-3
function texteDecal(txt, w, h, col, taille) { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.fillStyle = col; g.font = "700 " + taille + "px Arial, Helvetica, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2 + 2); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; }
function fabriquePolice() {
  // La Charger blanche de la police de Montréal, comme sur les photos : capot long, coffre court, roues d'acier noires,
  // pare-buffle, barre de gyrophares, feux d'en arrière d'un bord à l'autre. Les bandes bleues sont dans livreePolice().
  const f = new Forge(), bl = teinte("#f5f6f8"), blF = teinte("#dde1e8"), vitre = teinte("#232a3b"), N = teinte("#17181d"), Ng = teinte("#2c2e36"), L = 5.1, l = 1.92;
  f.bombe(0, .64, 0, l, .66, L, .22, blF, { haut: bl, n: 2 });                                  // la caisse
  f.bombe(0, 1.0, 1.55, 1.5, .08, 1.7, .25, bl);                                                 // le bombé du capot
  f.bombe(0, 1.2, -.38, 1.64, .46, 2.4, .28, vitre, { haut: bl, n: 2 });                        // les vitres (le toit est blanc)
  f.bombe(0, 1.43, -.45, 1.42, .06, 1.7, .2, bl);
  f.boite(-.78, .44, L / 2 - .06, .78, .74, L / 2 + .02, N); f.boite(-.8, .58, L / 2 + .02, .8, .61, L / 2 + .04, Ng); f.boite(-.02, .44, L / 2 + .02, .02, .74, L / 2 + .04, Ng); // la grille
  for (const x of [-.6, .6]) f.boite(x - .24, .76, L / 2 - .08, x + .24, .84, L / 2 + .01, teinte("#fff8dd"));   // les phares minces
  f.boite(-.88, .3, L / 2 - .1, .88, .44, L / 2 + .06, N);
  for (const x of [-.42, .42]) { f.boite(x - .04, .34, L / 2 + .06, x + .04, .86, L / 2 + .26, N); } f.boite(-.5, .48, L / 2 + .2, .5, .56, L / 2 + .28, N); f.boite(-.5, .74, L / 2 + .2, .5, .82, L / 2 + .28, N); // le pare-buffle
  f.boite(-.86, .82, -L / 2 - .03, .86, .92, -L / 2 + .04, teinte("#ff2f3a"));                    // le feu d'en arrière, d'un bord à l'autre
  f.boite(-.9, .3, -L / 2 - .06, .9, .52, -L / 2 + .14, N);
  for (const x of [-1, 1]) f.boite(x * .97 - .05, .98, .72, x * .97 + .05, 1.08, .9, N);          // les rétroviseurs
  for (const x of [-1, 1]) for (const z of [-1.5, 1.55]) { f.empile(x * .84, .37, z, 0, 1, 1, 1, 0, -x * Math.PI / 2); f.tour(0, 0, 0, [[.37, -.13], [.37, .11], [.23, .15]], 12, N); f.tour(0, 0, 0, [[.23, .15], [.08, .16]], 12, Ng); f.tour(0, 0, 0, [[.08, .16], [0, .17]], 8, teinte("#b8bec9")); f.depile(); }
  f.boite(-.68, 1.46, -.42, .68, 1.53, -.14, N); // la base de la barre de gyrophares
  return f;
}
// Les bandes de la police de Montréal (photos) : une bande bleue en bas des portes qui remonte en angle dans la porte d'en arrière
// pis couvre le bas de la vitre d'en arrière, une fine ligne bleu pâle en dessous, POLICE en bleu sur la porte d'en avant, le numéro
// en blanc sur le bleu d'en arrière pis en bleu sur l'aile d'en avant, 9-1-1 sur le pare-chocs. Pas d'écusson ni de logo de la Ville.
// avantGauche : vrai pour le côté qu'on voit avec le devant de l'auto à gauche (les lettres sont toujours à l'endroit).
function livreePolice(avantGauche) {
  const W = 1024, H = 160, k = 200, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  const X = (z) => (avantGauche ? (2.56 - z) : (z + 2.56)) * k, Y = (y) => (1.06 - y) * k;
  const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([z, y], i) => (i ? g.lineTo(X(z), Y(y)) : g.moveTo(X(z), Y(y)))); g.closePath(); g.fill(); };
  const BLEU = "#1f4fae", PALE = "#4f9be8";
  // la bande bleue : le bas des portes, la montée en angle, pis le haut de l'aile d'en arrière (par-dessus la roue)
  poly([[1.02, .56], [-.52, .56], [-1.0, .78], [-2.46, .78], [-2.46, .96], [-1.06, .96], [-.92, .9], [-.7, .9], [-.36, .71], [1.02, .71]], BLEU);
  poly([[1.02, .5], [-.62, .5], [-1.08, .72], [-1.12, .72], [-.66, .53], [1.02, .53]], PALE);              // la ligne bleu pâle
  poly([[-1.98, .72], [-2.46, .72], [-2.46, .75], [-1.98, .75]], PALE);
  for (const [z, w] of [[-2.08, .045], [-2.2, .045]]) poly([[z, .78], [z - w, .78], [z - w - .12, .96], [z - .12, .96]], "#ffffff"); // les deux fines lignes blanches en arrière
  const txt = (t, z, y, h, col, poids = 800) => { g.fillStyle = col; g.font = poids + " " + Math.round(h * k) + "px Arial, Helvetica, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, X(z), Y(y)); };
  txt("POLICE", .5, .84, .19, BLEU); txt("Montréal", .45, .635, .075, "#ffffff", 600);
  txt("15-3", -1.62, .87, .15, "#ffffff"); txt("15-3", 2.05, .86, .075, BLEU); txt("9-1-1", -2.33, .6, .055, BLEU);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
class Police {
  constructor(scene) {
    this.racine = new THREE.Group(); scene.add(this.racine);
    const m = new THREE.Mesh(fabriquePolice().geometrie(false), MAT_UNI()); m.castShadow = true; this.racine.add(m);
    this.feuR = new THREE.Mesh(new THREE.BoxGeometry(.62, .13, .26), new THREE.MeshBasicMaterial({ color: 0x5a1418 })); this.feuR.position.set(-.33, 1.595, -.28);
    this.feuB = new THREE.Mesh(new THREE.BoxGeometry(.62, .13, .26), new THREE.MeshBasicMaterial({ color: 0x14205a })); this.feuB.position.set(.33, 1.595, -.28); this.racine.add(this.feuR, this.feuB);
    // les bandes pis les lettres, un dessin par côté pour que les lettres soient toujours à l'endroit
    for (const x of [-1, 1]) { const a = new THREE.Mesh(new THREE.PlaneGeometry(5.12, .8), new THREE.MeshLambertMaterial({ map: livreePolice(x > 0), transparent: true, alphaTest: .05 })); a.position.set(x * .966, .66, 0); a.rotation.y = x * Math.PI / 2; this.racine.add(a); }
    const tN = texteDecal("15-3", 256, 96, "#1f4fae", 88);
    // (pas de numéro sur le toit : vu d'en avant ou d'en arrière, il serait toujours à l'envers d'un bord)
    const coffre = new THREE.Mesh(new THREE.PlaneGeometry(.7, .26), new THREE.MeshLambertMaterial({ map: tN, transparent: true })); coffre.rotation.y = Math.PI; coffre.position.set(0, .66, -2.62); this.racine.add(coffre);
    // Les deux policiers, bien gros, debout sur le trottoir collé sur la rue (un en avant de l'auto, un en arrière, pour qu'on les voie
    // au complet), face à la rue, qui mangent chacun un gros beigne rose. La boîte de beignes est sur le capot.
    this.flics = new THREE.Group(); this.racine.add(this.flics); this.bras = [];
    const navy = teinte("#1a2550"), chemise = teinte("#25315f"), veste = teinte("#15161c"), Nn = teinte("#101116"), peau = [teinte("#f2c6a4"), teinte("#b87548")];
    const pate = new THREE.MeshLambertMaterial({ color: 0xd9a066 }), glace = new THREE.MeshLambertMaterial({ color: 0xff5fae }), gT = new THREE.TorusGeometry(.13, .058, 10, 18), gG = new THREE.TorusGeometry(.13, .05, 10, 18);
    const beigne = (rose = true) => { const d = new THREE.Group(); const p0 = new THREE.Mesh(gT, pate); d.add(p0); if (rose) { const p1 = new THREE.Mesh(gG, glace); p1.position.z = .03; p1.scale.set(1.02, 1.02, .75); d.add(p1); const f = new Forge(); for (let i = 0; i < 9; i++) { const t = (i / 9) * TAU + .3; f.boite(Math.cos(t) * .13 - .012, Math.sin(t) * .13 - .006, .085, Math.cos(t) * .13 + .012, Math.sin(t) * .13 + .006, .1, teinte(["#ffffff", "#ffd34d", "#4fd0ff"][i % 3])); } d.add(new THREE.Mesh(f.geometrie(false), MAT_UNI())); } return d; };
    [[1.78, 3.25, 0], [1.72, -3.3, 1]].forEach(([x, z, k]) => {
      const f = new Forge();
      for (const sx of [-.17, .17]) { f.bombe(sx, .45, 0, .28, .9, .32, .1, navy); f.bombe(sx, .05, .06, .26, .1, .38, .04, Nn); }
      f.bombe(0, 1.12, .07, .92, .8, .76, .36, chemise, { haut: mele(chemise, BLANC, .12), n: 2 });           // la grosse bedaine
      f.bombe(0, .86, .07, .96, .15, .8, .06, Nn); f.boite(-.1, .82, .46, .1, .92, .5, teinte("#c9a43a"));        // la ceinture pis la boucle
      f.bombe(0, 1.46, .0, .86, .44, .62, .18, veste);                                                         // la veste
      f.bombe(.47, 1.3, 0, .2, .5, .22, .08, chemise); f.boule(.5, .98, .02, .08, .08, .08, peau[k]);           // le bras qui pend
      f.boule(0, 1.74, .07, .17, .08, .14, peau[k], undefined, 8, 5);                                          // le double menton
      f.boule(0, 1.9, .02, .2, .22, .2, peau[k], undefined, 10, 8); for (const sx of [-.15, .15]) f.boule(sx, 1.86, .12, .07, .06, .06, mele(peau[k], teinte("#f08a80"), .35), undefined, 5, 4);
      if (k === 0) f.bombe(0, 1.83, .19, .16, .035, .05, .015, teinte("#3a2a20"));                              // la moustache
      f.bombe(0, 2.1, 0, .42, .13, .44, .1, navy); f.bombe(0, 2.04, .21, .32, .03, .18, .02, Nn);              // la casquette pis la palette
      const g = new THREE.Mesh(f.geometrie(false), MAT_UNI()); g.castShadow = true;
      const corps = new THREE.Group(); corps.position.set(x, .14, z); corps.rotation.y = -Math.PI / 2; corps.add(g); this.flics.add(corps);
      // le bras qui mange : épaule à droite, la main monte le beigne jusqu'à la bouche
      const b = new Forge(); b.tige([0, 0, 0], [0, -.5, .1], .08, 7, chemise); b.boule(0, -.54, .12, .075, .07, .08, peau[k]);
      const bras = new THREE.Group(); bras.position.set(-.48, 1.56, .02); bras.add(new THREE.Mesh(b.geometrie(false), MAT_UNI()));
      const d = beigne(); d.position.set(0, -.6, .26); bras.add(d); corps.add(bras); this.bras.push({ bras, ph: k * 1.9 });
    });
    const boite = new Forge(); boite.boite(-.34, 0, -.25, .34, .12, .25, teinte("#f4efe6"), { haut: teinte("#e02b2f") });
    const bt = new THREE.Group(); bt.add(new THREE.Mesh(boite.geometrie(false), MAT_UNI())); bt.position.set(0, 1.02, 1.75); this.flics.add(bt);
    for (const [bx, bz] of [[-.16, -.1], [.16, -.1], [-.16, .13], [.16, .13]]) { const d = beigne(); d.scale.setScalar(.75); d.rotation.x = -Math.PI / 2; d.position.set(bx, .17, bz); bt.add(d); }
    this.remets();
  }
  remets() { this.etat = "attend"; this.racine.visible = false; this.flics.visible = false; this.v = 0; this.s = 548; this.lat = -2.85; this.sirene = false; this.t = 0; this.cap = 0; this.coup = 0; this.L = 5.05; this.demi = .96; this.vs = 0; this.place(); }
  place() { const p = Trajet.point(this.s, this.lat), q = Trajet.point(this.s - 1, this.lat + (this.dLat || 0)); this.x = p.x; this.z = p.z; this.cap = Math.atan2(q.x - p.x, q.z - p.z); this.vx = Math.sin(this.cap) * this.v; this.vz = Math.cos(this.cap) * this.v; this.racine.position.set(this.x, 0, this.z); this.racine.rotation.y = this.cap; }
  // tete : le premier de la course { i, s, v }; auto : le char qui s'arrête pour la laisser passer
  maj(dt, tete, auto, temps) {
    this.t += dt; const m = 381.5; // vis-à-vis chez Ping
    if (this.etat === "attend") { if (tete.i === 0 && tete.s > 334) { this.etat = "arrive"; this.racine.visible = true; this.sirene = true; this.s = 552; this.lat = -2.85; this.v = 15; auto.depart(m + 21); } else return; }
    if (this.etat === "arrive" || this.etat === "fonce") {
      let voulu = 18;
      if (this.etat === "arrive") { const tL = tete.i === 0 ? (m - tete.s) / Math.max(4, tete.v) : 0; voulu = tL > .2 ? borne((this.s - m) / tL, 6, 22) : 22; }
      // dans la voie d'en face pour dépasser le char arrêté, pis on y reste (à contresens) jusqu'au Singh Horton
      // dans la voie d'en face (à contresens) quand le premier est devant chez Ping; si l'autobus s'en vient dans cette voie-là, on passe au ras de la ligne du centre
      const B = this.bus, busDevant = B && B.racine.visible && !B.detour && B.sens > 0 && B.s < this.s + 3 && B.s > this.s - 75, vois = this.voisins || [];
      // les coureurs (nous autres pis les deux autres) qui s'en viennent en face dans la voie où on est à contresens : on passe au ras de la ligne du centre
      const enFace = vois.some((o) => (o.coureur || o.joueur) && o.s < this.s && this.s - o.s < 45 && o.lat > -.8);
      // dans notre voie, au ras de la ligne du centre : les chars tassés sur le bord ont la place
      const cible = this.s < m + 34 ? (busDevant || enFace ? .15 : 1.9) : -1.6, avant = this.lat; this.lat += borne(cible - this.lat, -dt * this.v * .42, dt * this.v * .42); this.dLat = borne((this.lat - avant) / Math.max(.05, this.v * dt), -.5, .5);
      if (busDevant && Math.abs(B.lat - this.lat) < 2.3 && B.s < this.s) voulu = Math.min(voulu, Math.max(0, (this.s - B.s - 8) * 1.2)); // pas encore la place : on attend
      // On passe à travers de personne : ce qui est devant dans notre largeur (chars, vélos, autobus, coureurs, piétons), on freine.
      { const fx = Math.sin(this.cap), fz = Math.cos(this.cap); let g = 99;
        for (const o of vois) {
          if (o === this || o.x == null) continue;
          const dx = o.x - this.x, dz = o.z - this.z, av = dx * fx + dz * fz, la = Math.abs(dx * fz - dz * fx), w = (o.demi || o.rayon || .9) + this.demi + (o.coureur || o.joueur ? 1 : .3);
          if (av > 0 && av < 36 && la < w) g = Math.min(g, av - (o.L ? o.L / 2 : o.long || 1) - this.L / 2 - 1.2);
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
      if (this.s <= 319.2 && this.lat > 5.28) { this.lat = 5.4; this.etat = "beignes"; this.v = 0; this.vs = 0; this.sirene = false; this.flics.visible = true; this.dLat = 0; }
      this.place();
    }
    // gyrophares
    const on = this.etat !== "attend", p = this.sirene ? (temps * 4.4) % 1 : (temps * 1.1) % 1;
    this.feuR.material.color.setHex(on && p < .5 ? 0xff2020 : 0x5a1418); this.feuB.material.color.setHex(on && p >= .5 ? 0x2f5bff : 0x14205a);
    if (this.etat === "beignes") for (const b of this.bras) { const k = Math.max(0, Math.sin(temps * 1.5 + b.ph)); b.bras.rotation.x = -k * 1.75; }
  }
  volume(x, z) { return this.sirene ? .13 * Math.max(0, 1 - Math.hypot(this.x - x, this.z - z) / 220) ** 1.4 : 0; }
  degage(x, z, r, frappe) { if (this.racine.visible) degageBoite(this, 2.55, .97, x, z, r, frappe); }
}
const N2 = () => teinte("#111216");
// Le char qui s'arrête sur le bord pour laisser passer la police.
class AutoArret {
  constructor(scene) { this.m = meshAuto("#c9ced8", 1); scene.add(this.m); this.L = 4.5; this.demi = .93; this.remets(); }
  remets() { this.etat = "dodo"; this.m.visible = false; this.actif = false; this.v = 0; this.vs = 0; }
  depart(s) { this.etat = "roule"; this.s = s + 26; this.lat = -2.85; this.v = 9; this.m.visible = true; this.actif = true; this.place(); }
  place() { const p = Trajet.point(this.s, this.lat); this.x = p.x; this.z = p.z; this.cap = p.cap + Math.PI; this.vx = Math.sin(this.cap) * this.v; this.vz = Math.cos(this.cap) * this.v; this.m.position.set(this.x, 0, this.z); this.m.rotation.y = this.cap; }
  maj(dt, police, cible) {
    if (this.etat === "dodo" || this.etat === "fini") return;
    let voulu = 9;
    if (police.etat === "arrive" && police.s > this.s) { this.lat += borne(-4.15 - this.lat, -dt * 1.4, dt * 1.4); voulu = Math.max(0, Math.min(9, (this.s - cible) * .9)); }
    else if (police.s < this.s - 8) { voulu = 9; this.lat += borne(-2.85 - this.lat, -dt, dt); }
    this.v += borne(voulu - this.v, -8 * dt, 2.5 * dt); this.s -= this.v * dt; this.vs = -this.v; this.place();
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
