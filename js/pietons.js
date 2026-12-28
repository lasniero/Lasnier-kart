"use strict";
// Le monde qui marche sur les trottoirs, pis qui traverse à Jolicoeur. Si on leur rentre dedans, y revolent en sacrant (pis on ralentit).
// Pendant une course, celui qu'on frappe reste couché à terre (hors de la rue) jusqu'à ce que tout le monde l'ait dépassé pour la
// dernière fois (on repasse sur Monk au retour du parc) : après, y disparaît, pour pas faire travailler le jeu pour rien.

class Pietons {
  constructor(scene, nombre) {
    const R = (this.R = hasard(4242)), B = BLANC, N = [.16, .16, .24];
    const pieces = {
      torse: (f) => { f.bombe(0, 1.16, 0, .4, .6, .25, .12, B, { haut: B, n: 2 }); f.bombe(0, .88, 0, .38, .07, .24, .03, [.5, .5, .55], { n: 1 }); f.boite(-.012, .9, .118, .012, 1.42, .13, [.7, .7, .75]); f.tige([0, 1.44, 0], [0, 1.52, 0], .048, 6, [.94, .84, .8]); },
      tete: (f) => { f.boule(0, 1.625, 0, .108, .115, .106, B, undefined, 11, 8); f.boule(0, 1.612, .103, .021, .019, .02, [.94, .84, .8], undefined, 5, 4); for (const x of [-.04, .04]) f.boule(x, 1.643, .094, .012, .019, .011, N, undefined, 5, 4); for (const [x0, y0, x1, y1] of [[-.033, 1.588, -.015, 1.576], [-.015, 1.576, .015, 1.572], [.015, 1.576, .033, 1.588]]) f.quad([x0, y0 - .005, .103 - Math.abs(x0) * .25], [x1, y1 - .005, .103 - Math.abs(x1) * .25], [x1, y1 + .005, .103 - Math.abs(x1) * .25], [x0, y0 + .005, .103 - Math.abs(x0) * .25], [.45, .18, .2]); },
      tuque: (f) => { f.tour(0, 1.625, 0, [[.115, .026], [.122, .05], [.115, .075]], 10, B, { lisse: true }); f.tour(0, 1.625, 0, [[.115, .07], [.103, .11], [.062, .145], [0, .158]], 10, [.82, .82, .86], { lisse: true }); f.boule(0, 1.805, 0, .044, .044, .044, B, undefined, 7, 5); },
      casquette: (f) => { f.tour(0, 1.625, 0, [[.115, .026], [.114, .066], [.088, .106], [0, .128]], 10, B, { lisse: true }); f.boite(-.075, 1.651, .079, .075, 1.667, .18, [.8, .8, .85]); f.boule(0, 1.599, -.044, .112, .07, .079, [.25, .2, .22], undefined, 8, 5); },
      cheveux: (f) => { f.boule(0, 1.656, -.02, .125, .112, .117, B, undefined, 10, 7); f.bombe(0, 1.572, -.062, .22, .185, .097, .044, [.9, .9, .9], { n: 1 }); f.boule(0, 1.709, .053, .088, .04, .057, B, undefined, 7, 5); },
      jambes: (f) => { f.bombe(0, -.43, 0, .15, .86, .16, .06, B, { n: 1 }); f.bombe(0, -.86, .05, .12, .07, .26, .03, [.22, .2, .26], { n: 1 }); },
      bras: (f) => { f.bombe(0, -.3, 0, .1, .6, .11, .045, B, { n: 1 }); f.boule(0, -.63, .01, .048, .055, .048, [.62, .62, .66], undefined, 6, 4); },
      sac: (f) => { f.bombe(0, -.72, 0, .1, .3, .28, .03, B, { n: 1 }); f.tige([0, -.42, -.06], [0, -.58, -.09], .01, 3, [.5, .5, .5]); f.tige([0, -.42, .06], [0, -.58, .09], .01, 3, [.5, .5, .5]); },
    };
    const manteaux = ["#f0473e", "#3d8ff0", "#ffc52e", "#2fae7c", "#9a5cf0", "#ff7a3c", "#ff6fa8", "#2fb6c8", "#f3efe4", "#4a5170", "#c8372f", "#7cc142"], pantalons = ["#33406b", "#4a5170", "#6b4a3a", "#2b2d47", "#7a86a8", "#8a6a52"];
    const peaux = ["#f7cba4", "#f2bd92", "#d99a6c", "#b87548", "#8a5434", "#6a4028", "#ffd9b8"], poils = ["#2b2030", "#5a3420", "#a8622c", "#e8b84a", "#c9c9d4", "#8a2f20"], coiffes = ["tuque", "tuque", "casquette", "cheveux", "cheveux", "cheveux"];
    const L = (this.liste = []), choix = (t) => t[(R() * t.length) | 0];
    const ajoute = (s, lat, a, b, role) => { const genre = R() < .5 ? "f" : "h"; L.push({ s, lat, a, b, role, genre, sens: R() < .5 ? -1 : 1, v: .95 + R() * .7, ph: R() * 6, k: (genre === "f" ? .86 : .93) + R() * .16, dl: 0, y: 0, vy: 0, peur: 0, parle: 0, coiffe: genre === "f" ? (R() < .75 ? "cheveux" : "tuque") : choix(["tuque", "casquette", "casquette", "cheveux"]), manteau: choix(manteaux), pantalon: choix(pantalons), peau: choix(peaux), poil: choix(poils), sac: R() < (genre === "f" ? .5 : .15), cap: 0, regard: 0, bascule: 0, couche: 0, vol: false }); return L[L.length - 1]; };
    // Cherche un bout de trottoir libre pour chacun.
    const libre = (s, l) => { if (l < 0 && s > 214 && s < 238) return false; /* devant les portes de la caserne */ const p = Trajet.point(s, l); let ok = true; Obstacles.degage(p.x, p.z, .42, () => (ok = false)); return ok; };
    let essais = 0;
    while (L.length < nombre && essais++ < 2500) {
      const c = R() < .5 ? -1 : 1, s = -4 + R() * 556, l = c * (7.2 + R() * 2.5); if (!libre(s, l)) continue;
      let a = s, b = s; while (a > s - 45 && a > -8 && libre(a - .5, l)) a -= .5; while (b < s + 45 && b < 556 && libre(b + .5, l)) b += .5;
      if (b - a < 11 || L.some((o) => Math.abs(o.s - s) < 2.2 && Math.abs(o.lat - l) < 1)) continue;
      ajoute(s, l, a + .4, b - .4, "marche");
    }
    // Le fan-club au départ (c'est là aussi qu'on arrive)
    for (const [s0, n, c] of [[10.5, 3, 1], [11, 3, -1]]) for (let i = 0; i < n; i++) { const s = s0 + i * 1.15 + R() * .4, l = c * (8.15 + (i % 2) * .85 + R() * .3); if (libre(s, l)) ajoute(s, l, s, s, "fan"); }
    // Le monde qui traverse à Jolicoeur : Monk (quand Monk est au rouge) pis Jolicoeur (quand Monk est au vert)
    for (const [axe, pos, k] of [["monk", 324.2, 0], ["monk", 324.6, 1], ["monk", 323.7, 0], ["monk", 325.1, 1], ["monk", 339.4, 0], ["monk", 339.9, 1], ["monk", 338.9, 1], ["monk", 340.4, 0],
      ["joli", 11.8, 0], ["joli", 11.3, 1], ["joli", -11.8, 0], ["joli", -11.3, 1]]) {
      const p = ajoute(axe === "monk" ? pos : 324.9, axe === "monk" ? 8.6 : pos, 0, 1, "traverse"); p.axe = axe; p.pos = pos; p.t = k; p.sensT = k ? -1 : 1; p.attente = R() * 2; p.v = 1.15 + R() * .35;
    }
    for (const p of L) p.ini = { s: p.s, lat: p.lat, sens: p.sens, t: p.t, sensT: p.sensT, attente: p.attente }; // pour tout remettre au départ d'une course
    for (const p of L) p.teintes = { torse: teinte(p.manteau), bras: teinte(p.manteau), tete: teinte(p.peau), jambes: teinte(p.pantalon), coiffe: teinte(p.coiffe === "cheveux" ? p.poil : choix(manteaux)), sac: teinte(choix(["#ffffff", "#e0c090", "#7cc142", "#ff9ec4"])) };
    // Une pièce = un seul dessin pour tout le monde; on remplit juste ceux qui sont proches.
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), c0 = new THREE.Color();
    this.m = {};
    for (const k in pieces) {
      const f = new Forge(), n = L.length * (k === "jambes" || k === "bras" ? 2 : 1); pieces[k](f);
      const m = new THREE.InstancedMesh(f.geometrie(false), mat, n); for (let i = 0; i < n; i++) m.setColorAt(i, c0);
      m.frustumCulled = false; m.castShadow = k !== "sac"; scene.add(m); this.m[k] = m;
    }
    this.t = 0;
  }
  // Pose une pièce de plus : repère du piéton puis décalage local, penchée de « a » autour de X, échelle k.
  pose(nom, col, p, lx, ly, lz, a, k) {
    const m = this.m[nom], i = m.count++, e = m.instanceMatrix.array, o = i * 16, q = m.instanceColor.array; q[i * 3] = col[0]; q[i * 3 + 1] = col[1]; q[i * 3 + 2] = col[2];
    const b = p.bascule || 0; if (b) { const cb = Math.cos(b), sb = Math.sin(b), y2 = ly * cb - lz * sb; lz = ly * sb + lz * cb; ly = y2; a += b; }
    const c = p._c, s = p._s, ca = Math.cos(a) * k, sa = Math.sin(a) * k;
    e[o] = c * k; e[o + 1] = 0; e[o + 2] = -s * k; e[o + 3] = 0; e[o + 4] = s * sa; e[o + 5] = ca; e[o + 6] = c * sa; e[o + 7] = 0; e[o + 8] = s * ca; e[o + 9] = -sa; e[o + 10] = c * ca; e[o + 11] = 0;
    e[o + 12] = p.x + (c * lx + s * lz) * k; e[o + 13] = p.yy + ly * k; e[o + 14] = p.z + (c * lz - s * lx) * k; e[o + 15] = 1;
  }
  // Au départ d'une course : tout le monde debout, à sa place.
  remets() {
    for (const p of this.liste) { Object.assign(p, p.ini); p.vol = false; p.couche = 0; p.bascule = 0; p.parti = false; p.cible = null; p.dFin = null; p.dansRue = false; p.vx = p.vz = p.vy = p.y = p.dl = 0; p.parle = 0; p.joie = 0; }
  }
  // Ceux qui sont couchés à terre : les deux autres coureurs passent à côté (pas dessus).
  aTerre() { return this.liste.filter((p) => !p.parti && !p.vol && p.couche > 0 && !p.dansRue).map((p) => ({ x: p.x, z: p.z, s: p.s, lat: p.lat, demi: .5, long: .8, L: 1.6, rayon: .6, vx: 0, vz: 0, pieton: true })); }
  // Ceux qui sont dans la rue Monk en train de traverser : les coureurs les voient pis ralentissent (ou les frappent).
  dansLaRue() {
    const r = [];
    for (const p of this.liste) {
      if (p.role !== "traverse" || p.axe !== "monk" || p.vol || p.parti || p.couche > 0 || Math.abs(p.lat) > 7) continue;
      const q = Trajet.point(p.s, p.lat), q2 = Trajet.point(p.s, p.lat - p.sensT), d = Math.hypot(q2.x - q.x, q2.z - q.z) || 1, w = p.enMarche ? p.v : 0;
      r.push({ x: q.x, z: q.z, s: p.s, lat: p.lat, demi: .35, long: .3, L: .6, rayon: .35, vx: ((q2.x - q.x) / d) * w, vz: ((q2.z - q.z) / d) * w, pieton: true });
    }
    return r;
  }
  // course : { prog, coureurs } pendant une course (sinon null : celui qu'on frappe se relève au bout de 2,4 s, comme avant)
  maj(dt, kart, fete, parle, centre, feux, evenement, coureurs = [], course = null) {
    this.t += dt; const v = Math.hypot(kart.vx, kart.vz); for (const k in this.m) this.m[k].count = 0;
    const couches = this.liste.filter((p) => !p.parti && !p.vol && p.couche > 0);
    const fx = Math.sin(kart.cap), fz = Math.cos(kart.cap);
    this.liste.forEach((p, i) => {
      if (p.parti) return; // y a disparu : tout le monde l'a dépassé pour la dernière fois
      let marche = p.role === "marche" ? 1 : 0;
      // ---- on leur rentre dedans : y revolent (pis le kart ralentit)
      if (!p.vol && p.couche <= 0 && Math.abs(p.s - kart.s) < 6 && v > 1.6 && kart.y < .8) {
        for (const d of [.5, -.42]) {
          if (Math.hypot(p.x - (kart.x + fx * d), p.z - (kart.z + fz * d)) < .9) {
            const k = Math.min(1, v / 12), a = Math.atan2(kart.vx, kart.vz) + (Math.random() - .5) * .9;
            p.vol = true; p.vx = Math.sin(a) * v * (.55 + .2 * k); p.vz = Math.cos(a) * v * (.55 + .2 * k); p.vy = 3.2 + v * .32; p.y = .05; p.wb = (Math.random() < .5 ? -1 : 1) * (5 + v * .45);
            kart.vx *= .55; kart.vz *= .55; kart.vpompe -= 1.2; evenement && evenement("pieton", v); p.parle = 6; parle(p, "sacre", kart.sorte); break;
          }
        }
      }
      // ---- un des deux autres coureurs leur rentre dedans : même affaire, pis lui aussi ralentit
      if (!p.vol && p.couche <= 0 && p.role === "traverse") for (const c of coureurs) {
        if (c.fini || Math.abs(p.s - c.s) > 4 || c.v < 1.6) continue; const q = Trajet.point(p.s, p.lat); p.x = q.x; p.z = q.z;
        if (Math.hypot(p.x - c.x, p.z - c.z) < .95) { const a = c.cap + (Math.random() - .5) * .9; p.vol = true; p.vx = Math.sin(a) * c.v * .6; p.vz = Math.cos(a) * c.v * .6; p.vy = 3.2 + c.v * .3; p.y = .05; p.wb = (Math.random() < .5 ? -1 : 1) * (5 + c.v * .45); c.v *= .45; p.parle = 6; parle(p, "sacre", c.sorte); break; }
      }
      if (p.vol) { // dans les airs (y passe pas au travers des murs ni des poteaux)
        if (!(isFinite(p.x) && isFinite(p.z))) { const q = Trajet.point(p.s, p.lat + (p.dl || 0)); p.x = q.x; p.z = q.z; }
        p.vy -= 13 * dt; p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt; p.bascule += (Math.sign(p.wb) * Math.PI / 2 - p.bascule) * Math.min(1, dt * 5); // y bascule à plat, sans faire de flip
        Obstacles.degage(p.x, p.z, .3, (nx, nz, pr) => { p.x += nx * pr; p.z += nz * pr; const q = p.vx * nx + p.vz * nz; if (q < 0) { p.vx -= nx * q * 1.6; p.vz -= nz * q * 1.6; } });
        const q = Trajet.projette(p.x, p.z); p.s = q.s; p.lat = q.lat; p.dl = 0;
        if (p.y <= 0 && p.vy < 0) { // y tombe : couché le long de la rue; s'il est dans la rue, y roule jusqu'au trottoir
          p.vol = false; p.y = 0; p.vy = 0; p.couche = course ? 1e9 : 2.4; p.bascule = Math.sign(Math.sin(p.bascule) || 1) * Math.PI / 2;
          const r = Trajet.point(p.s, p.lat); p.cap = r.cap + (Math.cos(p.cap - r.cap) >= 0 ? 0 : Math.PI);
          p.cible = versTrottoir(p.s, p.lat, couches.map((o) => o.cible || o)); p.dansRue = !p.cible && Ville.sousRoues(p.s, p.lat).h <= .05;
          const c = p.cible || p; p.dFin = course ? Parcours.dernier(c.s, c.lat, 30) : null; // (30 m : jusqu'au passage du retour de l'autre bord de la rue, même couché loin sur le parvis)
        }
      } else if (p.couche > 0) { // à terre
        if (p.cible) { // y roule jusqu'au bord du trottoir
          const ds = p.cible.s - p.s, dl = p.cible.lat - p.lat, d = Math.hypot(ds, dl), k = Math.min(d, 2.6 * dt);
          if (d < .02) p.cible = null; else { p.s += (ds / d) * k; p.lat += (dl / d) * k; }
          const q = Trajet.point(p.s, p.lat); p.x = q.x; p.z = q.z; p.vx = p.vz = 0;
        } else { p.vx *= Math.exp(-dt * 6); p.vz *= Math.exp(-dt * 6); p.x += p.vx * dt; p.z += p.vz * dt; const q = Trajet.projette(p.x, p.z); p.s = q.s; p.lat = q.lat; }
        if (course && p.dFin != null) { if (Parcours.passe(p.dFin, course.prog, course.coureurs)) { p.parti = true; return; } } // tout le monde l'a dépassé pour la dernière fois
        else { if (p.couche > 10) p.couche = 2.4; p.couche -= dt; } // hors course : y se relève au bout de 2,4 s
        if (p.couche <= 0) { // y se relève pis retourne sur son bout de trottoir
          p.bascule = 0;
          if (p.role === "marche") { const c = Math.sign(p.lat) || 1; p.lat = c * borne(Math.abs(p.lat), 7.2, 9.7); p.s = borne(p.s, p.a, p.b); }
          else if (p.role === "fan") { p.lat = Math.sign(p.lat || 1) * 8.4; }
          else { p.t = p.t > .5 ? 1 : 0; p.attente = 1; }
        }
      }
      const auSol = !p.vol && p.couche <= 0;
      if (auSol) {
        const proche = Math.abs(p.s - kart.s) < 16;
        if (proche && marche && (kart.s - p.s) * p.sens > 0 && Math.hypot(p.x - kart.x, p.z - kart.z) < 2.2) { p.sens *= -1; if (p.parle <= 0) { p.parle = 6; parle(p, "tasse", kart.sorte); } } // le kart est dans l'chemin
        else if (proche && v > 9 && Math.abs(kart.lat) < 6.6 && p.parle <= 0 && Math.hypot(p.x - kart.x, p.z - kart.z) < 5.5 && Math.random() < dt * .55) { p.parle = 9; parle(p, "passe", kart.sorte); }
        if (p.role === "fan") { p.joie = Math.abs(p.s - kart.s) < 75 || fete ? 1 : 0; }
        if (marche) for (const o of couches) if (o !== p && Math.abs(o.lat - p.lat) < .8 && (o.s - p.s) * p.sens > 0 && (o.s - p.s) * p.sens < 1.5) { p.sens *= -1; break; } // y en a un couché à terre devant : y revire
        if (marche) { p.s += p.sens * p.v * dt; if (p.s > p.b) { p.s = p.b; p.sens = -1; } else if (p.s < p.a) { p.s = p.a; p.sens = 1; } p.ph += dt * p.v * 5.4; }
        if (p.role === "traverse") { // attend son feu, traverse, attend de l'autre bord, revient
          const ok = feux ? (p.axe === "monk" ? feux.pietonsMonk : feux.pietonsJoli) : false;
          const L2 = p.axe === "monk" ? 17.2 : 12.2;
          if ((p.t <= 0 && p.sensT > 0) || (p.t >= 1 && p.sensT < 0)) { p.attente -= dt; if (ok && p.attente <= 0 && (feux.t < 9 || (p.axe === "monk" && feux.vientQuelquun))) { p.attente = 0; marche = 1; p.t += p.sensT * .001; } }
          else { marche = 1; p.t = borne(p.t + (p.sensT * p.v * dt) / L2, 0, 1); if (p.t <= 0 || p.t >= 1) { p.sensT *= -1; p.attente = 1 + Math.random() * 3; } }
          if (p.axe === "monk") { p.s = p.pos; p.lat = melange(8.6, -8.6, p.t); } else { p.lat = p.pos; p.s = melange(325.1, 337.3, p.t) + (p.pos > 0 ? .3 : -.3); }
          p.enMarche = marche;
          if (marche) p.ph += dt * p.v * 5.4;
        }
      }
      if (p.s < centre - (this.sensVue < 0 ? 150 : 26) || p.s > centre + (this.sensVue < 0 ? 26 : 150)) return; // trop loin, ou en arrière de la caméra : on le dessine pas (sensVue : -1 quand on regarde vers le nord)
      let cap;
      if (auSol) {
        const q = Trajet.point(p.s, p.lat + p.dl); p.x = q.x; p.z = q.z;
        if (p.role === "traverse") cap = marche ? (p.axe === "monk" ? q.cap + (p.sensT > 0 ? Math.PI / 2 : -Math.PI / 2) : q.cap + (p.sensT > 0 ? 0 : Math.PI)) : p.cap;
        else cap = marche ? q.cap + (p.sens > 0 ? 0 : Math.PI) : q.cap + (p.lat > 0 ? Math.PI / 2 : -Math.PI / 2);
      } else cap = p.cap;
      let dc = cap - p.cap; dc = Math.atan2(Math.sin(dc), Math.cos(dc)); p.cap += dc * Math.min(1, dt * 9);
      const sol = Ville.sousRoues(p.s, p.lat + p.dl).h, pas = marche && auSol ? Math.sin(p.ph) : 0, vole = p.vol;
      p._c = Math.cos(p.cap); p._s = Math.sin(p.cap); p.yy = sol + p.y + Math.abs(pas) * .035 + (p.couche > 0 ? .16 : 0);
      const k = p.k, T = p.teintes, haut = vole || p.joie, agite = Math.sin(this.t * 13 + i) * .35;
      this.pose("torse", T.torse, p, 0, 0, 0, marche ? .05 : 0, k); this.pose("tete", T.tete, p, 0, 0, 0, 0, k); this.pose(p.coiffe, T.coiffe, p, 0, 0, 0, 0, k);
      for (const j of [0, 1]) {
        const c = j ? 1 : -1; this.pose("jambes", T.jambes, p, c * .1, .9, 0, vole ? c * .7 + Math.sin(this.t * 20) * .4 : pas * c * .62, k);
        const ba = haut ? -2.75 + agite * c : p.sac && j ? .05 : -pas * c * .6; this.pose("bras", T.bras, p, c * .25, 1.4, 0, ba, k); if (p.sac && j) this.pose("sac", T.sac, p, .25, 1.4, 0, ba, k);
      }
    });
    for (const k in this.m) { this.m[k].instanceMatrix.needsUpdate = true; this.m[k].instanceColor.needsUpdate = true; }
  }
}
