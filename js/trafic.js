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
  // Le feu tourne au rouge quand le premier de la course s'en vient : à l'aller pis au retour.
  maj(dt, tete) {
    this.t += dt;
    if (this.etat === "vert") {
      if (!this.fait[0] && tete.i === 0 && tete.s > 248) { this.fait[0] = true; this.passe("jaune"); }
      else if (!this.fait[1] && tete.i === Route.seg.length - 1 && tete.s < 430) { this.fait[1] = true; this.passe("jaune"); }
    } else if (this.etat === "jaune" && this.t > 3) this.passe("rouges1");
    else if (this.etat === "rouges1" && this.t > 1) this.passe("rouge");
    else if (this.etat === "rouge" && this.t > 16) this.passe("jauneJ");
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
    this.chars = []; for (let i = 0; i < 9; i++) { const type = R() < .4 ? 1 : 0, col = COULEURS_AUTOS[(R() * COULEURS_AUTOS.length) | 0], m = meshAuto(col, type); scene.add(m); this.chars.push({ m, type, L: type ? 4.5 : 4.1, demi: .93, actif: false, v: 0, klaxon: 0, tasse: 0 }); }
    this.velos = []; for (let i = 0; i < 4; i++) { const c = meshCycliste(R); scene.add(c.racine); this.velos.push({ m: c.racine, L: 1.7, demi: .35, actif: false, v: 0, tombe: 0, cyclo: true, klaxon: 0, tasse: 0 }); }
    this.remets();
  }
  remets() {
    const R = this.R, depart = [[64, 1], [150, 1], [262, 1], [395, 1], [468, 1], [105, -1], [212, -1], [355, -1], [520, -1]];
    this.chars.forEach((c, i) => { const [s, sens] = depart[i]; this.lance(c, s, sens, 10.5 + R() * 2.5); });
    [[120, 1], [300, -1], [430, 1], [200, -1]].forEach(([s, sens], i) => this.lance(this.velos[i], s, sens, 5 + R() * 1.5));
  }
  lance(c, s, sens, vmax) { Object.assign(c, { s, sens, vmax, v: vmax * .8, actif: true, tombe: 0, tasse: 0 }); c.lat0 = sens * (c.cyclo ? 3.95 : 2.85); c.lat = c.lat0; c.m.visible = true; this.place(c); }
  place(c) { const p = Trajet.point(c.s, c.lat); c.x = p.x; c.z = p.z; c.cap = p.cap + (c.sens < 0 ? Math.PI : 0); c.vx = Math.sin(c.cap) * c.v; c.vz = Math.cos(c.cap) * c.v; c.m.position.set(c.x, 0, c.z); c.m.rotation.y = c.cap; }
  tous() { return this.chars.concat(this.velos).filter((c) => c.actif); }
  // o : { kart, vehicules[], feux, police, sensKart, evenement }
  maj(dt, o) {
    const { kart, feux } = o, devant = o.sensKart, R = this.R, liste = this.tous();
    // trop loin du kart (ou rendu au bout) : on le replace en avant, dans la brume
    const essaie = (c) => {
      const sens = R() < .55 ? -devant : devant, s = kart.s + devant * (175 + R() * 70);
      if (s > -8 && s < 560 && liste.every((a) => a === c || Math.abs(a.s - s) > 14 || Math.sign(a.lat) !== sens)) { this.lance(c, s, sens, c.cyclo ? 5 + R() * 1.5 : 10.5 + R() * 2.5); return true; }
      c.actif = false; c.m.visible = false; c.attente = 1.2 + R(); return false;
    };
    for (const c of this.chars.concat(this.velos)) {
      if (!c.actif) { c.attente -= dt; if (c.attente <= 0) essaie(c); continue; }
      const rel = (c.s - kart.s) * devant;
      if (rel < -110 || rel > 270 || (c.sens > 0 && c.s > 572) || (c.sens < 0 && c.s < -35)) { essaie(c); continue; }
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
    this.chars = []; for (let i = 0; i < 6; i++) { const type = R() < .35 ? 1 : 0, m = meshAuto(COULEURS_AUTOS[(R() * COULEURS_AUTOS.length) | 0], type); scene.add(m); this.chars.push({ m, L: type ? 4.5 : 4.1, demi: .93, actif: false }); }
    for (let i = 0; i < 2; i++) { const c = meshCycliste(R); scene.add(c.racine); this.chars.push({ m: c.racine, L: 1.7, demi: .35, actif: false, cyclo: true }); }
    this.bus = new Autobus("37", "JOLICOEUR"); scene.add(this.bus.racine); this.bus.L = BUS.L; this.bus.demi = BUS.l / 2;
    Object.defineProperty(this.bus, "lat", { value: 0, writable: true }); // la 37 roule sur Jolicoeur : sa position de côté est à elle
    this.remets();
  }
  remets() { for (const c of this.chars) { c.actif = false; c.m.visible = false; } this.bus.actif = false; this.bus.racine.visible = false; this.bus.v = 0; this.minuterie = [0, 1.2]; this.busFait = false; }
  // dir = +1 : vers l'ouest (lat qui monte), -1 : vers l'est
  lance(c, dir, v) { c.dir = dir; c.lat = dir > 0 ? -118 : 118; c.v = v; c.vmax = v; c.actif = true; (c.m || c.racine).visible = true; c.tombe = 0; this.place(c); }
  place(c) {
    c.s = sJoli(c.lat) + (c.dir > 0 ? -2.45 : 2.45); const p = Trajet.point(c.s, c.lat); c.x = p.x; c.z = p.z; c.cap = capDe(c.s, c.lat, .0263 * c.dir, c.dir);
    c.vx = Math.sin(c.cap) * c.v; c.vz = Math.cos(c.cap) * c.v; c.vs = 0;
    if (c === this.bus) { c.racine.position.set(c.x, 0, c.z); c.racine.rotation.set(0, c.cap, 0); } else { c.m.position.set(c.x, 0, c.z); c.m.rotation.y = c.cap; }
  }
  maj(dt, o) {
    const { kart, feux } = o, R = this.R, pres = kart.s > 170 && kart.s < 500, tous = this.chars.filter((c) => c.actif).concat(this.bus.actif ? [this.bus] : []);
    if (feux.joliVert && pres && feux.t < 13) for (const k of [0, 1]) {
      this.minuterie[k] -= dt; if (this.minuterie[k] > 0) continue; this.minuterie[k] = 2.4 + R() * 1.6;
      const dir = k ? 1 : -1, bout = dir > 0 ? -118 : 118; if (tous.some((c) => c.dir === dir && Math.abs(c.lat - bout) < 13)) continue;
      if (!this.busFait && feux.t > 3) { this.busFait = true; this.bus.actif = true; this.bus.racine.visible = true; this.bus.vu = true; this.lance(this.bus, dir, 8); continue; }
      const c = this.chars.find((x) => !x.actif && (R() < .7 ? !x.cyclo : x.cyclo)) || this.chars.find((x) => !x.actif); if (c) this.lance(c, dir, c.cyclo ? 5.5 : 10 + R() * 2);
    }
    if (!feux.joliVert) this.busFait = feux.etat === "vert" ? false : this.busFait;
    for (const c of tous) {
      if (c.tombe > 0) { c.tombe -= dt; c.v = 0; c.m.rotation.z = Math.min(1.35, (2.6 - c.tombe) * 3); this.place(c); continue; }
      let voulu = c.vmax; const nez = c.lat + c.dir * c.L / 2;
      if (!feux.joliVert) { const ligne = c.dir > 0 ? -14.4 : 14.4; if ((nez - ligne) * c.dir < .2) voulu = Math.min(voulu, Math.sqrt(2 * 7 * Math.max(0, (ligne - nez) * c.dir - .3))); }
      for (const a of tous.concat(o.monk)) {
        if (a === c) continue;
        if (a.dir === c.dir) { const d = (a.lat - c.lat) * c.dir; if (d > 0 && d < 30) voulu = Math.min(voulu, Math.sqrt(2 * 7 * Math.max(0, d - a.L / 2 - c.L / 2 - 1.8)) + a.v * .8); }
        else if (a === kart && (c.attendK || 0) < 2.5 && Math.abs(a.s - c.s) < 1.6 + c.demi) { const d = (a.lat - c.lat) * c.dir; if (d > 0 && d < 12) { voulu = Math.min(voulu, Math.sqrt(2 * 7 * Math.max(0, d - 1.2 - c.L / 2))); if (c.v < .3) c.attendK = (c.attendK || 0) + dt; } }
      }
      c.v += borne(voulu - c.v, -9 * dt, 3 * dt); if (c.v < .02) c.v = 0;
      c.lat += c.dir * c.v * dt; c.angle = (c.angle || 0) + (c.v * dt) / .5; this.place(c);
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
  // Une grosse berline blanche avec les bandes bleues, le numéro 15-3, la barre de gyrophares. Pas d'écusson ni de logo.
  const f = new Forge(), bl = teinte("#f6f7f9"), blF = teinte("#d9dde4"), navy = teinte("#18295c"), ciel = teinte("#4aa6e6"), vitre = teinte("#2c3346"), N = teinte("#1b1c22"), L = 5.05, l = 1.92;
  f.bombe(0, .6, 0, l, .66, L, .24, blF, { haut: bl, n: 2 });
  f.bombe(0, 1.08, -.3, l - .22, .44, 2.6, .3, vitre, { haut: bl, n: 2 }); f.bombe(0, 1.31, -.35, l - .5, .06, 1.9, .2, bl);
  for (const x of [-1, 1]) {
    const xx = x * (l / 2 + .006), q = (a, b, c, d, col) => (x > 0 ? f.quad(a, b, c, d, col) : f.quad(b, a, d, c, col));
    q([xx, .36, 1.9], [xx, .36, -2.2], [xx, .58, -2.2], [xx, .58, 1.9], navy);           // la bande bleu marine
    q([xx, .58, 1.75], [xx, .58, -2.0], [xx, .64, -2.0], [xx, .64, 1.75], ciel);         // la ligne bleu ciel
    q([xx, .64, -.6], [xx, .64, -2.15], [xx, .86, -2.15], [xx, .86, -1.4], navy);        // la bande qui remonte vers l'arrière
  }
  f.boite(-.85, .3, L / 2 - .05, .85, .56, L / 2 + .16, N); f.boite(-.62, .38, L / 2 + .16, .62, .62, L / 2 + .3, N); // grille pis « push bar »
  for (const x of [-.66, .66]) { f.boite(x - .22, .66, L / 2 - .1, x + .22, .78, L / 2 + .02, teinte("#fffbe6")); f.boite(x - .3, .7, -L / 2 - .02, x + .3, .82, -L / 2 + .06, teinte("#ff3b3b")); }
  f.boite(-.9, .32, -L / 2 - .05, .9, .55, -L / 2 + .12, N);
  for (const x of [-1, 1]) for (const z of [-1.55, 1.6]) { f.empile(x * .84, .36, z, 0, 1, 1, 1, 0, -x * Math.PI / 2); f.tour(0, 0, 0, [[.36, -.13], [.36, .11], [.22, .15]], 12, N); f.tour(0, 0, 0, [[.22, .15], [0, .1]], 12, teinte("#c9ced8")); f.depile(); }
  f.boite(-.68, 1.36, -.3, .68, 1.44, -.02, N); // la base de la barre de gyrophares
  return f;
}
class Police {
  constructor(scene) {
    this.racine = new THREE.Group(); scene.add(this.racine);
    const m = new THREE.Mesh(fabriquePolice().geometrie(false), MAT_UNI()); m.castShadow = true; this.racine.add(m);
    this.feuR = new THREE.Mesh(new THREE.BoxGeometry(.62, .13, .26), new THREE.MeshBasicMaterial({ color: 0x5a1418 })); this.feuR.position.set(-.33, 1.505, -.16);
    this.feuB = new THREE.Mesh(new THREE.BoxGeometry(.62, .13, .26), new THREE.MeshBasicMaterial({ color: 0x14205a })); this.feuB.position.set(.33, 1.505, -.16); this.racine.add(this.feuR, this.feuB);
    const tP = texteDecal("POLICE", 256, 64, "#18295c", 50), tN = texteDecal("15-3", 256, 96, "#18295c", 88), tT = texteDecal("15-3", 256, 128, "#111827", 112);
    for (const x of [-1, 1]) {
      const a = new THREE.Mesh(new THREE.PlaneGeometry(1.15, .29), new THREE.MeshLambertMaterial({ map: tP, transparent: true })); a.position.set(x * .968, .84, .72); a.rotation.y = x * Math.PI / 2; this.racine.add(a);
      const b = new THREE.Mesh(new THREE.PlaneGeometry(.62, .23), new THREE.MeshLambertMaterial({ map: tN, transparent: true })); b.position.set(x * .968, .76, -1.05); b.rotation.y = x * Math.PI / 2; this.racine.add(b);
    }
    const toit = new THREE.Mesh(new THREE.PlaneGeometry(1.05, .55), new THREE.MeshLambertMaterial({ map: tT, transparent: true })); toit.rotation.x = -Math.PI / 2; toit.position.set(0, 1.345, -.85); this.racine.add(toit);
    const coffre = new THREE.Mesh(new THREE.PlaneGeometry(.7, .26), new THREE.MeshLambertMaterial({ map: tN, transparent: true })); coffre.rotation.y = Math.PI; coffre.position.set(0, .7, -2.6); this.racine.add(coffre);
    // les deux policiers pis leurs beignes roses (cachés tant qu'ils sont pas parkés)
    this.flics = new THREE.Group(); this.racine.add(this.flics); this.bras = [];
    const navy = teinte("#1a2550"), veste = teinte("#15161c"), peau = [teinte("#f2c6a4"), teinte("#b87548")];
    [[2.05, .9, 0], [1.8, -.7, 1]].forEach(([x, z, k]) => {
      const f = new Forge(); f.bombe(0, .45, 0, .34, .9, .26, .08, navy); f.bombe(0, 1.25, 0, .5, .66, .32, .14, navy, { n: 2 }); f.bombe(0, 1.22, 0, .54, .5, .36, .12, veste);
      f.boule(0, 1.75, 0, .15, .18, .16, peau[k], undefined, 8, 6); f.bombe(0, 1.9, 0, .32, .1, .34, .08, navy); f.bombe(0, 1.86, .14, .26, .03, .16, .02, N2());
      const g = new THREE.Mesh(f.geometrie(false), MAT_UNI()); g.position.set(x, .14, z); g.rotation.y = k ? -Math.PI / 2 : -Math.PI / 2.4; g.castShadow = true; this.flics.add(g);
      const b = new Forge(); b.tige([0, 0, 0], [0, -.55, .06], .055, 6, navy); b.boule(0, -.58, .08, .055, .055, .055, peau[k]);
      const bras = new THREE.Group(); bras.position.set(.25, 1.5, 0); const bm = new THREE.Mesh(b.geometrie(false), MAT_UNI()); bras.add(bm);
      const beigne = new THREE.Group(); beigne.position.set(0, -.62, .1); const pate = new THREE.Mesh(new THREE.TorusGeometry(.065, .032, 8, 14), new THREE.MeshLambertMaterial({ color: 0xd9a066 })); const glace = new THREE.Mesh(new THREE.TorusGeometry(.065, .028, 8, 14), new THREE.MeshLambertMaterial({ color: 0xff7ab8 })); glace.position.z = .012; beigne.add(pate, glace); bras.add(beigne);
      g.add(bras); this.bras.push({ bras, ph: k * 1.7 });
    });
    const boite = new Forge(); boite.boite(-.32, 0, -.22, .32, .14, .22, teinte("#6b3320"), { haut: teinte("#e02b2f") }); for (let i = 0; i < 3; i++) boite.boule(-.18 + i * .18, .17, 0, .07, .03, .07, teinte(i % 2 ? "#ff7ab8" : "#f6b7d0"));
    const bt = new THREE.Mesh(boite.geometrie(false), MAT_UNI()); bt.position.set(.1, 1.0, 1.55); this.flics.add(bt);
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
      const cible = this.s < m + 34 ? 2.35 : -2.85, avant = this.lat; this.lat += borne(cible - this.lat, -dt * this.v * .42, dt * this.v * .42); this.dLat = borne((this.lat - avant) / Math.max(.05, this.v * dt), -.5, .5);
      if (this.s < m - 2) this.etat = "fonce";
      if (this.s < 333) { voulu = Math.max(2.5, Math.min(voulu, (this.s - 309.5) * .85)); this.lat += borne(5.45 - this.lat, -dt * 1.6, dt * 1.6); }
      this.v += borne(voulu - this.v, -10 * dt, 5 * dt); this.s -= this.v * dt; this.vs = -this.v;
      if (this.s <= 310.5 && this.lat > 5.28) { this.lat = 5.4; this.etat = "beignes"; this.v = 0; this.vs = 0; this.sirene = false; this.flics.visible = true; this.dLat = 0; }
      this.place();
    }
    // gyrophares
    const on = this.etat !== "attend", p = this.sirene ? (temps * 4.4) % 1 : (temps * 1.1) % 1;
    this.feuR.material.color.setHex(on && p < .5 ? 0xff2020 : 0x5a1418); this.feuB.material.color.setHex(on && p >= .5 ? 0x2f5bff : 0x14205a);
    if (this.etat === "beignes") for (const b of this.bras) { const k = Math.max(0, Math.sin(temps * 1.6 + b.ph)); b.bras.rotation.x = -k * 1.9; }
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
    if (this.s < -30) { this.etat = "fini"; this.m.visible = false; this.actif = false; }
  }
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
