"use strict";
// Le monde qui marche sur les trottoirs. Personne se fait jamais frapper : ils sautent par-dessus le kart.

class Pietons {
  constructor(scene, nombre) {
    const R = (this.R = hasard(4242)), B = BLANC, N = [.16, .16, .24];
    const pieces = {
      torse: (f) => { f.bombe(0, .98, 0, .5, .64, .33, .16, B, { haut: B, n: 2 }); f.bombe(0, .7, 0, .46, .1, .32, .05, [.5, .5, .55], { n: 1 }); f.boite(-.018, .74, .155, .018, 1.22, .172, [.7, .7, .75]); },
      tete: (f) => { f.boule(0, 1.56, 0, .25, .255, .24, B, undefined, 11, 8); f.boule(0, 1.53, .235, .05, .045, .045, [.94, .84, .8], undefined, 5, 4); for (const x of [-.09, .09]) f.boule(x, 1.6, .215, .028, .045, .025, N, undefined, 5, 4); for (const [x0, y0, x1, y1] of [[-.075, 1.475, -.035, 1.448], [-.035, 1.448, .035, 1.448], [.035, 1.448, .075, 1.475]]) f.quad([x0, y0 - .011, .235 - Math.abs(x0) * .25], [x1, y1 - .011, .235 - Math.abs(x1) * .25], [x1, y1 + .011, .235 - Math.abs(x1) * .25], [x0, y0 + .011, .235 - Math.abs(x0) * .25], [.45, .18, .2]); },
      tuque: (f) => { f.tour(0, 1.56, 0, [[.262, .06], [.277, .115], [.262, .17]], 10, B, { lisse: true }); f.tour(0, 1.56, 0, [[.262, .16], [.235, .25], [.14, .33], [0, .36]], 10, [.82, .82, .86], { lisse: true }); f.boule(0, 1.97, 0, .1, .1, .1, B, undefined, 7, 5); },
      casquette: (f) => { f.tour(0, 1.56, 0, [[.262, .06], [.26, .15], [.2, .24], [0, .29]], 10, B, { lisse: true }); f.boite(-.17, 1.62, .18, .17, 1.655, .41, [.8, .8, .85]); f.boule(0, 1.5, -.1, .255, .16, .18, [.25, .2, .22], undefined, 8, 5); },
      cheveux: (f) => { f.boule(0, 1.63, -.045, .285, .255, .265, B, undefined, 10, 7); f.bombe(0, 1.44, -.14, .5, .42, .22, .1, [.9, .9, .9], { n: 1 }); f.boule(0, 1.75, .12, .2, .09, .13, B, undefined, 7, 5); },
      jambes: (f) => { f.bombe(0, -.28, 0, .18, .6, .2, .07, B, { n: 1 }); f.bombe(0, -.58, .05, .19, .13, .32, .05, [.22, .2, .26], { n: 1 }); },
      bras: (f) => { f.bombe(0, -.22, 0, .145, .54, .16, .06, B, { n: 1 }); f.boule(0, -.5, .01, .085, .085, .085, [.62, .62, .66], undefined, 6, 4); },
      sac: (f) => { f.bombe(0, -.82, 0, .12, .34, .3, .03, B, { n: 1 }); f.tige([0, -.5, -.07], [0, -.66, -.1], .012, 3, [.5, .5, .5]); f.tige([0, -.5, .07], [0, -.66, .1], .012, 3, [.5, .5, .5]); },
    };
    const manteaux = ["#f0473e", "#3d8ff0", "#ffc52e", "#2fae7c", "#9a5cf0", "#ff7a3c", "#ff6fa8", "#2fb6c8", "#f3efe4", "#4a5170", "#c8372f", "#7cc142"], pantalons = ["#33406b", "#4a5170", "#6b4a3a", "#2b2d47", "#7a86a8", "#8a6a52"];
    const peaux = ["#f7cba4", "#f2bd92", "#d99a6c", "#b87548", "#8a5434", "#6a4028", "#ffd9b8"], poils = ["#2b2030", "#5a3420", "#a8622c", "#e8b84a", "#c9c9d4", "#8a2f20"], coiffes = ["tuque", "tuque", "casquette", "cheveux", "cheveux", "cheveux"];
    const L = (this.liste = []), choix = (t) => t[(R() * t.length) | 0];
    const ajoute = (s, lat, a, b, role) => L.push({ s, lat, a, b, role, sens: R() < .5 ? -1 : 1, v: .95 + R() * .7, ph: R() * 6, k: .88 + R() * .22, dl: 0, y: 0, vy: 0, peur: 0, parle: 0, coiffe: choix(coiffes), manteau: choix(manteaux), pantalon: choix(pantalons), peau: choix(peaux), poil: choix(poils), sac: R() < .3, cap: 0, regard: 0 });
    // Cherche un bout de trottoir libre pour chacun.
    const libre = (s, l) => { if (l < 0 && s > 214 && s < 238) return false; /* devant les portes de la caserne */ const p = Trajet.point(s, l); let ok = true; Obstacles.degage(p.x, p.z, .42, () => (ok = false)); return ok; };
    let essais = 0;
    while (L.length < nombre && essais++ < 2500) {
      const c = R() < .5 ? -1 : 1, s = -4 + R() * 556, l = c * (8 + R() * 1.7); if (!libre(s, l)) continue;
      let a = s, b = s; while (a > s - 45 && a > -8 && libre(a - .5, l)) a -= .5; while (b < s + 45 && b < 556 && libre(b + .5, l)) b += .5;
      if (b - a < 11 || L.some((o) => Math.abs(o.s - s) < 2.2 && Math.abs(o.lat - l) < 1)) continue;
      ajoute(s, l, a + .4, b - .4, "marche");
    }
    // Le fan-club au départ pis à l'arrivée
    for (const [s0, n, c] of [[10.5, 3, 1], [11, 3, -1], [493, 5, -1], [505, 5, -1], [495, 3, 1], [506, 3, 1]]) for (let i = 0; i < n; i++) { const s = s0 + i * 1.15 + R() * .4, l = c * (8.15 + (i % 2) * .85 + R() * .3); if (libre(s, l)) ajoute(s, l, s, s, "fan"); }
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
    const c = p._c, s = p._s, ca = Math.cos(a) * k, sa = Math.sin(a) * k;
    e[o] = c * k; e[o + 1] = 0; e[o + 2] = -s * k; e[o + 3] = 0; e[o + 4] = s * sa; e[o + 5] = ca; e[o + 6] = c * sa; e[o + 7] = 0; e[o + 8] = s * ca; e[o + 9] = -sa; e[o + 10] = c * ca; e[o + 11] = 0;
    e[o + 12] = p.x + (c * lx + s * lz) * k; e[o + 13] = p.yy + ly * k; e[o + 14] = p.z + (c * lz - s * lx) * k; e[o + 15] = 1;
  }
  maj(dt, kart, fete, parle, centre) {
    this.t += dt; const v = Math.abs(kart.avance); for (const k in this.m) this.m[k].count = 0;
    this.liste.forEach((p, i) => {
      const proche = Math.abs(p.s - kart.s) < 16;
      let marche = p.role === "marche" ? 1 : 0;
      if (proche && v > 2.5) {
        const l = p.lat + p.dl, dx = p.x - kart.x, dz = p.z - kart.z, d = Math.hypot(dx, dz), fx = Math.sin(kart.cap), fz = Math.cos(kart.cap), devant = dx * fx + dz * fz, cote = Math.abs(dx * fz - dz * fx);
        if (d < 1.5 + v * .34 && devant > -1 && cote < 1.75 && p.y === 0) { // y s'en vient sur moé !
          const c = Math.sign(p.lat), murs = [7.5, 9.75], loin = Math.abs(murs[0] - Math.abs(kart.lat)) > Math.abs(murs[1] - Math.abs(kart.lat)) ? murs[0] : murs[1];
          p.cible = c * loin - p.lat; p.peur = 1.5; p.vy = 5.6 + Math.random() * .8; p.y = .01;
          if (p.parle <= 0) { p.parle = 5; parle(p, "peur"); }
        } else if (d < 5.5 && v > 9 && Math.abs(kart.lat) < 6.6 && p.parle <= 0 && Math.random() < dt * .55) { p.parle = 9; parle(p, "passe"); }
      }
      else if (proche && marche && p.y === 0 && (kart.s - p.s) * p.sens > 0 && Math.hypot(p.x - kart.x, p.z - kart.z) < 2) { p.sens *= -1; if (p.parle <= 0) { p.parle = 6; parle(p, "tasse"); } } // le kart est dans l'chemin
      p.parle -= dt;
      if (p.peur > 0) { p.peur -= dt; marche *= .0; p.dl += (p.cible - p.dl) * Math.min(1, dt * 7); if (p.peur <= 0) p.cible = 0; } else if (p.dl) { p.dl += (0 - p.dl) * Math.min(1, dt * 1.2); if (Math.abs(p.dl) < .02) p.dl = 0; }
      if (p.y > 0 || p.vy > 0) { p.vy -= 13 * dt; p.y = Math.max(0, p.y + p.vy * dt); if (p.y === 0) p.vy = 0; }
      if (p.role === "fan") { const a = Math.abs(p.s - kart.s) < 75 || fete; if (a && p.y === 0 && Math.random() < dt * (fete ? 3 : 1.6)) { p.vy = 2.6 + Math.random(); p.y = .01; } p.joie = a ? 1 : 0; }
      if (marche) { p.s += p.sens * p.v * dt; if (p.s > p.b) { p.s = p.b; p.sens = -1; } else if (p.s < p.a) { p.s = p.a; p.sens = 1; } p.ph += dt * p.v * 5.4; }
      if (p.s < centre - 26 || p.s > centre + 150) return; // trop loin : on le dessine pas
      const q = Trajet.point(p.s, p.lat + p.dl), versRue = q.cap + (p.lat > 0 ? Math.PI / 2 : -Math.PI / 2);
      p.x = q.x; p.z = q.z;
      let cap = marche ? q.cap + (p.sens > 0 ? 0 : Math.PI) : p.peur > 0 ? Math.atan2(kart.x - p.x, kart.z - p.z) : versRue;
      let dc = cap - p.cap; dc = Math.atan2(Math.sin(dc), Math.cos(dc)); p.cap += dc * Math.min(1, dt * 9);
      const sol = Ville.sousRoues(p.s, p.lat + p.dl).h, pas = marche ? Math.sin(p.ph) : 0, saute = p.y > 0;
      p._c = Math.cos(p.cap); p._s = Math.sin(p.cap); p.yy = sol + p.y + Math.abs(pas) * .035;
      const k = p.k, T = p.teintes, haut = saute || p.joie, agite = Math.sin(this.t * 13 + i) * .35;
      this.pose("torse", T.torse, p, 0, 0, 0, marche ? .05 : 0, k); this.pose("tete", T.tete, p, 0, 0, 0, 0, k); this.pose(p.coiffe, T.coiffe, p, 0, 0, 0, 0, k);
      for (const j of [0, 1]) {
        const c = j ? 1 : -1; this.pose("jambes", T.jambes, p, c * .12, .66, 0, saute ? c * .5 : pas * c * .62, k);
        const ba = haut ? -2.75 + agite * c : p.sac && j ? .05 : -pas * c * .6; this.pose("bras", T.bras, p, c * .32, 1.22, 0, ba, k); if (p.sac && j) this.pose("sac", T.sac, p, .32, 1.22, 0, ba, k);
      }
    });
    for (const k in this.m) { this.m[k].instanceMatrix.needsUpdate = true; this.m[k].instanceColor.needsUpdate = true; }
  }
}
