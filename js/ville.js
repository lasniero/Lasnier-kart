"use strict";
// La ville : le sol, les rues, tous les bâtiments OSM et les points d'intérêt du boulevard Monk.

const DEMI_RUE = 6.4;      // du centre à la bordure, en mètres (mesuré sur la carte)
const HT = 0.14;           // hauteur du trottoir
const S_DEPART = 7;        // ligne de départ, coin Jacques-Hertel
const S_ARRIVEE = 500;     // ligne d'arrivée, vis-à-vis le parc Garneau

const Ville = (() => {
  const murs = [];         // murs solides [x1, z1, x2, z2]
  const ronds = [];        // poteaux, troncs : { x, z, r }
  const cones = [];        // cônes qu'on peut revirer : { x, z }
  const ch = new Chantier();
  const P = (s, lat, y = 0) => { const p = Trajet.point(s, lat); return [p.x, y, p.z]; };
  const MATS = ["mur", "pierre", "uni", "deco", "ens", "grille"];
  const atelier = (s) => { const a = {}; for (const m of MATS) a[m] = ch.f(m, s); return a; };
  const dans = (A, x, y, z, ry, fn) => { for (const m of MATS) A[m].empile(x, y, z, ry); fn(); for (const m of MATS) A[m].depile(); };
  // Pose un objet sur le boulevard, face à la rue (z local = vers le centre).
  const auBord = (s, lat, y, fn, tourne = 0) => { const p = Trajet.point(s, lat); dans(atelier(s), p.x, y, p.z, p.cap + (lat > 0 ? Math.PI / 2 : -Math.PI / 2) + tourne, () => fn(atelier(s))); };
  const solide = (s0, l0, s1, l1) => { const a = P(s0, l0), b = P(s1, l1); murs.push([a[0], a[2], b[0], b[2]]); };
  const carre = (s0, s1, l0, l1) => { solide(s0, l0, s1, l0); solide(s1, l0, s1, l1); solide(s1, l1, s0, l1); solide(s0, l1, s0, l0); };
  const poteau = (s, lat, r) => { const p = P(s, lat); ronds.push({ x: p[0], z: p[2], r }); };

  // La porte du milieu de la caserne : le trottoir y est abaissé comme devant une entrée de cour.
  if (!CARTE.ouvertures.some((o) => o[3] === "garage")) { CARTE.ouvertures.push([227.35, -1, 8.6, "garage"]); CARTE.ouvertures.sort((a, b) => a[0] - b[0] || a[1] - b[1]); }
  const RUE = (o) => o[3].startsWith("Rue"), BATEAU = (o) => !RUE(o) && o[3] !== "parvis";
  const HB = .035, EXT = 12.3; // trottoir abaissé (« bateau ») devant les ruelles pis les entrées; largeur du trottoir
  // Hauteur du trottoir : normale, sauf devant une ruelle ou une entrée, avec une pente d'un mètre de chaque bord.
  function hTrot(c, s) {
    let h = HT;
    for (const o of CARTE.ouvertures) if (o[1] === c && BATEAU(o)) { const d = Math.abs(s - o[0]) - o[2]; if (d < 1) h = Math.min(h, d <= 0 ? HB : HB + (HT - HB) * d); }
    return h;
  }
  // Les places réservées : rien d'autre ne s'y installe (autos, parcomètres, lampadaires...).
  const RESERVES = [
    [99.2, 115.6, -6.7, -4.2],    // avancée de trottoir plantée, coin De Biencourt nord
    [124.6, 129.8, -6.7, -4.2],   // pis celle du coin sud
    [129.8, 137.9, -6.7, -3.8],   // station BIXI de De Biencourt
    [56.0, 64.0, -6.7, -3.8],     // station BIXI de Jacques-Hertel
    [214.5, 236.5, -12.4, -2.6],  // devant les portes de la caserne
    [155.3, 163, -13.2, -9.4],    // la petite place de la caisse
  ];
  const libreIci = (s, lat, m = 0) => RESERVES.every(([a, b, l0, l1]) => s < a - m || s > b + m || lat < l0 - m || lat > l1 + m);
  const PORTE = { s: 227.35, pos: null, ry: 0 }, PEINTURES = [];
  const monde = (M, x, y, z) => [M[0] * x + M[3] * y + M[6] * z + M[9], M[1] * x + M[4] * y + M[7] * z + M[10], M[2] * x + M[5] * y + M[8] * z + M[11]];

  // ================================================================= SOL
  // Dalle plate entre deux distances et deux écarts latéraux (l0 < l1).
  function dalle(f, s0, s1, l0, l1, y, col, ech = 3) {
    f.quad(P(s0, l0, y), P(s0, l1, y), P(s1, l1, y), P(s1, l0, y), col, [l0 / ech, s0 / ech, l1 / ech, s1 / ech]);
  }
  function zone(mat, s0, s1, l0, l1, y, col, ech) {
    const n = Math.max(1, Math.ceil((s1 - s0) / 8));
    for (let i = 0; i < n; i++) { const a = melange(s0, s1, i / n), b = melange(s0, s1, (i + 1) / n); dalle(ch.f(mat, a), a, b, l0, l1, y, col, ech); }
  }
  function ruban(mat, pts, demi, y, col, ech = 8) {
    const n = pts.length, g = [], d = [];
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L;
      g.push([pts[i][0] - nx * demi, y, pts[i][1] - nz * demi]); d.push([pts[i][0] + nx * demi, y, pts[i][1] + nz * demi]);
    }
    let v = 0;
    for (let i = 0; i < n - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]), s = Trajet.projette(pts[i][0], pts[i][1]).s;
      ch.f(mat, s).quad(g[i], d[i], d[i + 1], g[i + 1], col, [0, v / ech, (2 * demi) / ech, (v + l) / ech]);
      v += l;
    }
  }
  const paires = (t) => { const r = []; for (let i = 0; i < t.length; i += 2) r.push([t[i], t[i + 1]]); return r; };

  function sol(scene, mats) {
    const g = new Forge();
    g.quad([-800, -.05, 1000], [800, -.05, 1000], [800, -.05, -800], [-800, -.05, -800], teinte("#9bd85e"), [-160, -200, 160, 160]);
    const terre = new THREE.Mesh(g.geometrie(), mats.gazon);
    terre.receiveShadow = true; scene.add(terre);

    const cRue = teinte("#8d93b4"), cRuelle = teinte("#aaa6bd"), cPave = teinte("#ffffff");
    for (let s = Trajet.debut + 1; s < Trajet.fin - 8; s += 7) dalle(ch.f("route", s), s, s + 7, -DEMI_RUE - .05, DEMI_RUE + .05, 0, cRue, 8);
    for (const [nom, type, l] of CARTE.rues) {
      if (nom === "Rue De Biencourt") ruban("pave", paires(l), 3.6, -.012, teinte("#c2c3cf"), 2); // rue de pavés gris
      else ruban("route", paires(l), type === "v" ? 4 : 5, -.012, type === "v" ? teinte("#b9a9b8") : cRue);
    }
    for (const l of CARTE.ruelles) ruban("route", paires(l), 2.5, -.02, cRuelle);
    for (const o of CARTE.ouvertures) if (RUE(o)) { const [s, c, d] = o; zone("route", s - d - 2, s + d + 2, c > 0 ? 6.3 : -9.5, c > 0 ? 9.5 : -6.3, -.016, cRue, 8); }
    zone("route", 274.9, 280.9, -17.1, -12.25, -.006, cRuelle, 8); // l'entrée du stationnement

    // Trottoirs : coupés avec un coin arrondi aux rues seulement. Devant une ruelle ou une entrée,
    // le trottoir continue, abaissé (le « bateau »), comme pour vrai à Montréal.
    const cTrot = teinte("#f2e3c9"), cBord = teinte("#fff8e8"), cFace = teinte("#cdbda8");
    const bande = (c, s0, s1) => {
      const r = 1.9, pas = [s0];
      for (const k of [.12, .35, .65, 1]) pas.push(s0 + r * k);
      const n = Math.ceil((s1 - s0 - 2 * r) / 7);
      for (let i = 1; i < n; i++) pas.push(s0 + r + ((s1 - s0 - 2 * r) * i) / n);
      for (const k of [1, .65, .35, .12, 0]) pas.push(s1 - r * k);
      for (const o of CARTE.ouvertures) if (o[1] === c && BATEAU(o)) for (const e of [-o[2] - 1, -o[2], o[2], o[2] + 1]) { const t = o[0] + e; if (t > s0 + r && t < s1 - r) pas.push(t); }
      pas.sort((x, y) => x - y);
      const int = (s) => { const d = Math.min(s - s0, s1 - s); return d >= r ? DEMI_RUE : DEMI_RUE + r - Math.sqrt(Math.max(0, r * r - (r - d) ** 2)); };
      for (let i = 0; i < pas.length - 1; i++) {
        const a = pas[i], b = pas[i + 1]; if (b - a < .02) continue;
        const la = int(a), lb = int(b), ya = hTrot(c, a), yb = hTrot(c, b), q = (mat, a0, b0, a1, b1, col) => {
          const f = ch.f(mat, a), e = 3;
          if (c > 0) f.quad(P(a, a0, ya), P(a, a1, ya), P(b, b1, yb), P(b, b0, yb), col, [a0 / e, a / e, a1 / e, b / e]);
          else f.quad(P(a, -a1, ya), P(a, -a0, ya), P(b, -b0, yb), P(b, -b1, yb), col, [a1 / e, a / e, a0 / e, b / e]);
        };
        q("trottoir", la + .28, lb + .28, EXT, EXT, cTrot);
        q("uni", la, lb, la + .28, lb + .28, ya < HT - .01 || yb < HT - .01 ? teinte("#e9dcc6") : cBord);
        const u = ch.f("uni", a);
        if (c > 0) u.quad(P(b, lb, -.05), P(a, la, -.05), P(a, la, ya), P(b, lb, yb), cFace);
        else u.quad(P(a, -la, -.05), P(b, -lb, -.05), P(b, -lb, yb), P(a, -la, ya), cFace);
      }
      const u = ch.f("uni", s0), w = ch.f("uni", s1), A = DEMI_RUE + r;
      const [g0, d0] = c > 0 ? [A, EXT] : [-EXT, -A];
      u.quad(P(s0, g0, -.05), P(s0, d0, -.05), P(s0, d0, HT), P(s0, g0, HT), cFace);
      w.quad(P(s1, d0, -.05), P(s1, g0, -.05), P(s1, g0, HT), P(s1, d0, HT), cFace);
    };
    for (const c of [1, -1]) {
      let a = -110;
      for (const o of CARTE.ouvertures) { const [s, cc, d] = o; if (cc !== c || !RUE(o)) continue; if (s - d > a + 4) bande(c, a, s - d); a = Math.max(a, s + d); }
      bande(c, a, 760);
    }
    // trottoirs des rues transversales
    for (const [nom, type, l] of CARTE.rues) {
      const q = paires(l);
      for (const cote of [1, -1]) {
        const loin = q.filter((p) => Math.sign(Trajet.projette(p[0], p[1]).lat) === cote && Math.abs(Trajet.projette(p[0], p[1]).lat) > 14).sort((a, b) => Math.abs(Trajet.projette(b[0], b[1]).lat) - Math.abs(Trajet.projette(a[0], a[1]).lat))[0];
        if (!loin) continue;
        const s = Trajet.projette(loin[0], loin[1]).s, so = CARTE.ouvertures.find((o) => o[3] === nom && o[1] === cote && Math.abs(o[0] - s) < 25);
        if (!so) continue;
        const dep = P(so[0], cote * 12.2), dx = loin[0] - dep[0], dz = loin[1] - dep[2], L = Math.hypot(dx, dz), nx = -dz / L, nz = dx / L;
        const ec = nom === "Rue De Biencourt" ? 5.2 : 6.6;
        for (const e of [1, -1]) ruban("trottoir", [[dep[0] + nx * e * ec, dep[2] + nz * e * ec], [loin[0] + nx * e * ec, loin[1] + nz * e * ec]], 1.6, .05, cTrot, 3);
      }
    }
    // terrains le long du boulevard
    const gaz = teinte("#8fdc4e");
    zone("gazon", 44, 104, -20, -10.5, HT + .012, gaz, 5);                  // pelouse de l'Habitation Lévis
    // la place au coin De Biencourt : bandes de gazon, promenade en pavés
    zone("gazon", 104.3, 112.1, -46, -10.5, HT + .012, gaz, 5);
    zone("pave", 112.1, 116.3, -46, -10.5, HT + .008, teinte("#f6e9d3"), 2);
    zone("gazon", 155.6, 162.7, -22, -12.7, HT + .012, gaz, 5);              // la petite place de la caisse
    zone("trottoir", 86, 127.5, 12.2, 19, HT - .004, teinte("#e9dccb"), 3);   // parvis de l'église
    zone("gazon", 127.5, 146, 10.6, 48, HT + .012, gaz, 5);                  // jardin
    zone("gazon", 261, 274.5, -50, -10.5, HT + .012, gaz, 5);                // petit coin vert à côté de la biblio
    zone("gazon", 281, 292, -24, -10.5, HT + .012, gaz, 5);
    zone("route", 263, 292.3, -50, -17, HT + .02, teinte("#a5a3bd"), 8);      // stationnement
    zone("route", 438, 446, 7, 27, -.008, cRuelle, 8);                        // entrée à côté de l'Église du Christ

    // le parc Garneau
    const parc = paires(CARTE.parc);
    { const f = ch.f("gazon", 505); const i0 = f.P.length / 3; for (const p of parc) f.s(p[0], HT + .02, p[1], 0, 1, 0, teinte("#86dc46"), p[0] / 5, p[1] / 5); for (const [a, b, c] of triangule(parc)) f.I.push(i0 + a, i0 + c, i0 + b); }
    for (const l of CARTE.sentiers) ruban("trottoir", paires(l), 1.35, HT + .04, teinte("#ffe2ae"), 3);
  }

  // ================================================================= MARQUAGE AU SOL
  function marquage() {
    const bl = teinte("#ffffff"), ja = teinte("#ffc72b");
    const m = (s0, s1, l0, l1, c) => dalle(ch.f("marque", s0), s0, s1, Math.min(l0, l1), Math.max(l0, l1), .014, c);
    for (const [a, b] of [[-95, -10], [12, 110], [131, 321], [343, 456], [476, 534], [556, 650], [672, 745]]) for (let s = a; s < b; s += 8) m(s, Math.min(b, s + 8), -.11, .11, ja);
    const zebre = (s, c, l0 = -5.7) => { for (let l = -5.7; l < 5.8; l += 1.02) if (l >= l0) m(s - 1.5, s + 1.5, l, l + .52, c); };
    for (const s of [-9.5, 9.6, 324, 339.6]) zebre(s, bl);
    for (const s of [114.5, 126]) zebre(s, bl, -4.3); // le passage arrive sur les avancées de trottoir
    for (const s of [456.5, 471, 537.8, 552]) zebre(s, ja);
    for (const [s, c] of [[-12.3, 1], [12.4, -1], [111.8, 1], [128.8, -1], [321.2, 1], [342.6, -1]]) m(s - .2, s + .2, c * .2, c * 6.1, bl);
    // cases de stationnement
    const libre = (s, c) => CARTE.ouvertures.every((o) => o[1] !== c || Math.abs(o[0] - s) > o[2] + 3.5);
    for (const c of [1, -1]) for (let s = 20; s < 640; s += 6.4) if (libre(s, c) && libreIci(s, c * 4.7, .2) && Math.abs(s - 332) > 14 && Math.abs(s - 120) > 13 && !(c < 0 && s > 215 && s < 256)) { m(s - .07, s + .07, c * 4.3, c * 5.1, bl); m(s - .6, s + .6, c * 4.23, c * 4.37, bl); }
    // zone hachurée devant la caserne
    const f = ch.f("marque", 236), tr = (s0, l0, s1, l1) => { const a = P(s0, l0, .014), b = P(s1, l1, .014), dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz), x = (-dz / L) * .1, z = (dx / L) * .1; f.quad([a[0] - x, .014, a[2] - z], [a[0] + x, .014, a[2] + z], [b[0] + x, .014, b[2] + z], [b[0] - x, .014, b[2] - z], ja); };
    tr(216, -2.9, 254, -2.9); tr(216, -6.1, 254, -6.1); for (let s = 216; s < 252; s += 4) { tr(s, -2.9, s + 4, -6.1); tr(s, -6.1, s + 4, -2.9); }
    // bouches d'égout, rapiéçages et nids-de-poule (on est à Montréal)
    const R = hasard(77);
    for (let s = 26; s < 600; s += 31 + R() * 26) {
      const l = (R() - .5) * 7, p = P(s, l), q = ch.f("marque", s);
      if (R() < .5) { q.disque(p[0], .014, p[2], .46, 14, teinte("#5d6283")); q.disque(p[0], .018, p[2], .35, 14, teinte("#767c9f")); }
      else dalle(q, s, s + 1.6 + R() * 2.2, l, l + 1.2 + R() * 1.4, .013, teinte("#777da0"));
    }
    for (const [s, l] of NIDS) {
      const p = P(s, l), q = ch.f("marque", s), a = R() * 6;
      const tache = (r, y, c) => { const i0 = q.s(p[0], y, p[2], 0, 1, 0, c); for (let i = 0; i <= 12; i++) { const b = (i / 12) * TAU, k = r * (.78 + .28 * Math.sin(b * 3 + a)); q.s(p[0] + Math.cos(b) * k, y, p[2] + Math.sin(b) * k * .85, 0, 1, 0, c); } for (let i = 1; i <= 12; i++) q.I.push(i0, i0 + i + 1, i0 + i); };
      tache(.95, .013, teinte("#6a6f92")); tache(.7, .017, teinte("#474b6b")); tache(.4, .021, teinte("#34375a"));
    }
    damier(S_DEPART, 1.5); damier(S_ARRIVEE, 2.2);
  }
  const NIDS = [[58, 2.4], [143, 1.2], [214, 3], [282, 1.6], [386, 2.6], [430, -1.5]];
  function damier(s, larg) {
    const f = ch.f("marque", s), n = 16, k = 3;
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) dalle(f, s - larg / 2 + (j * larg) / k, s - larg / 2 + ((j + 1) * larg) / k, -DEMI_RUE + (i * 2 * DEMI_RUE) / n, -DEMI_RUE + ((i + 1) * 2 * DEMI_RUE) / n, .02, (i + j) % 2 ? teinte("#ffffff") : teinte(ENCRE));
  }

  // ================================================================= MORCEAUX DE FAÇADE (repère local)
  const N = teinte(ENCRE), CREME = teinte("#fffdf5");
  const bloc = (f, x0, y0, z0, x1, y1, z1, col, e) => { // boîte avec texture à l'échelle
    const b = fonce(col, .88), g = [b, b, col, col];
    f.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], g, [x0 / e, y0 / e, x1 / e, y1 / e]);
    f.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], g, [x0 / e, y0 / e, x1 / e, y1 / e]);
    f.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], g, [z0 / e, y0 / e, z1 / e, y1 / e]);
    f.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], g, [z0 / e, y0 / e, z1 / e, y1 / e]);
    f.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], col, [x0 / e, z0 / e, x1 / e, z1 / e]);
  };
  function fenetre(A, nom, x, y, w, h, t) {
    A.deco.panneau(x, y, .05, w, h, BLANC, uvDeco(nom));
    if (!t) return;
    A.uni.boite(x - .12, y - .17, 0, x + w + .12, y - .01, .2, t, { haut: mele(t, BLANC, .3) });
    A.uni.boite(x - .1, y + h + .01, 0, x + w + .1, y + h + .2, .13, t);
  }
  function balcon(A, x, y, w, prof, col, fer) {
    A.uni.boite(x, y - .2, 0, x + w, y, prof, col, { haut: mele(col, BLANC, .25) });
    const g = A.grille;
    g.quad([x, y, prof - .05], [x + w, y, prof - .05], [x + w, y + 1, prof - .05], [x, y + 1, prof - .05], fer, [0, 0, w, 1]);
    g.quad([x + w - .04, y, prof], [x + w - .04, y, 0], [x + w - .04, y + 1, 0], [x + w - .04, y + 1, prof], fer, [0, 0, prof, 1]);
    g.quad([x + .04, y, 0], [x + .04, y, prof], [x + .04, y + 1, prof], [x + .04, y + 1, 0], fer, [0, 0, prof, 1]);
  }
  function auvent(A, x, w, y0, y1, prof, c1, c2) {
    const n = Math.max(3, Math.round(w / .62)), p = w / n, f = A.uni;
    for (let i = 0; i < n; i++) {
      const c = i % 2 ? c2 : c1, a = x + i * p, b = a + p;
      f.quad([a, y0, prof], [b, y0, prof], [b, y1, .12], [a, y1, .12], [fonce(c, .92), fonce(c, .92), c, c]);
      f.quad([a, y0 - .3, prof], [b, y0 - .3, prof], [b, y0, prof], [a, y0, prof], fonce(c, .9));
      f.quad([b, y0 - .3, prof - .01], [a, y0 - .3, prof - .01], [a, y1, .1], [b, y1, .1], fonce(c, .55));
    }
    f.tri([x, y0, .12], [x, y0, prof], [x, y1, .12], fonce(c1, .8)); f.tri([x + w, y0, prof], [x + w, y0, .12], [x + w, y1, .12], fonce(c1, .8));
  }
  function enseigne(A, txt, fond, lettre, cx, y, wMax, h = .84) {
    const w = borne(txt.length * .52 + 1.1, 2.6, wMax), uv = Enseignes.commerce(txt, fond, lettre, w / h), x = cx - w / 2;
    A.uni.boite(x - .07, y - .07, .1, x + w + .07, y + h + .07, .34, N);
    A.ens.panneau(x, y, .35, w, h, BLANC, uv);
  }
  // Enseigne ronde qui dépasse : c'est elle qu'on voit en roulant.
  function drapeau(A, nom, x, y, col) {
    const uv = Enseignes.unique(nom + col, 128, 128, (g) => { g.fillStyle = ENCRE; g.beginPath(); g.arc(64, 64, 62, 0, TAU); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(64, 64, 57, 0, TAU); g.fill(); g.fillStyle = "#fffdf5"; g.beginPath(); g.arc(64, 64, 49, 0, TAU); g.fill(); g.save(); g.translate(64, 64); g.scale(.74, .74); g.translate(-64, -64); Pictos[nom](g); g.restore(); });
    const r = .78, z0 = .5, z1 = z0 + 2 * r;
    A.uni.boite(x - .04, y + r * 2 - .02, 0, x + .04, y + r * 2 + .07, z1, N);
    A.ens.quad([x + .05, y, z1], [x + .05, y, z0], [x + .05, y + 2 * r, z0], [x + .05, y + 2 * r, z1], BLANC, uv);
    A.ens.quad([x - .05, y, z0], [x - .05, y, z1], [x - .05, y + 2 * r, z1], [x - .05, y + 2 * r, z0], BLANC, uv);
  }
  function couronne(A, b, L, H, c) {
    const t = teinte(b.t), u = A.uni;
    if (b.p === "corniche") {
      u.boite(-.06, H - .42, 0, L + .06, H + .06, .5, t, { haut: mele(t, BLANC, .3) }); u.boite(0, H - .86, 0, L, H - .6, .16, fonce(t, .88));
      for (let x = .25, n = Math.round(L / .9), i = 0; i < n; i++) u.boite(x + (i * (L - .7)) / Math.max(1, n - 1), H - .78, 0, x + .22 + (i * (L - .7)) / Math.max(1, n - 1), H - .42, .38, fonce(t, .94));
    } else if (b.p === "gradins") {
      for (const [a, z, h] of [[.16, .84, .5], [.32, .68, .95]]) { u.boite(L * a, H - .1, -.3, L * z, H + h, .08, c); u.boite(L * a - .08, H + h, -.36, L * z + .08, H + h + .16, .18, t); }
      u.boite(-.05, H - .1, 0, L + .05, H + .1, .16, t);
    } else u.boite(-.05, H - .3, 0, L + .05, H + .08, .17, t, { haut: mele(t, BLANC, .3) });
  }
  function etages(A, b, L, y0, nb, R, detail, zone) { // zone = [x0, x1] si le reste du mur est déjà pris
    const nc = Math.max(1, Math.round((L - .5) / 2.75)), pas = L / nc, st = (b.id >> 2) % 4, t = detail ? teinte(b.t) : null, fer = teinte(b.t === "#f8f5f0" ? "#f8f5f0" : "#34364f");
    for (let e = 0; e < nb; e++) for (let i = 0; i < nc; i++) {
      const cx = pas * (i + .5), y = y0 + e * 3.15 + .72;
      if ((!detail && R() < .28) || (zone && (cx - 1.1 < zone[0] || cx + 1.1 > zone[1]))) continue;
      if (detail && b.b && pas > 2 && (nc < 3 ? i === 0 : i % 3 === 1)) {
        A.deco.panneau(cx - .85, y - .68, .05, 1.7, 2.35, BLANC, uvDeco("patio"));
        balcon(A, cx - 1.5, y - .68, 3, 1.15, fonce(teinte(b.t), .9), fer);
        continue;
      }
      let nom, w = 1.25, h = 1.78;
      if (st === 1 && pas > 2.5) { nom = R() < .5 ? "large" : "large2"; w = 2; h = 1.6; } else if (st === 2 && pas > 2.5) { nom = "volets"; w = 2.15; h = 1.72; } else if (st === 3 && i % 2 === 0) nom = "arc"; else nom = "f" + ((R() * 4) | 0);
      w = Math.min(w, pas - .5); fenetre(A, nom, cx - w / 2, y, w, h, t);
    }
  }
  function devanture(A, b, L, R) {
    const rez = 3.75, t = teinte(b.t), rc = b.rc && b.rc[0] === "#" ? teinte(b.rc) : mele(t, BLANC, .2), u = A.uni;
    u.boite(.04, 0, 0, L - .04, rez, .1, rc, { bas: fonce(rc, .82) });
    const nv = Math.max(1, Math.round(L / 5.4)), pas = L / nv;
    for (let i = 0; i < nv; i++) A.deco.panneau(i * pas + .26, .1, .12, pas - .52, 2.72, BLANC, uvDeco("v" + ((b.id + i) % 4)));
    for (let i = 0; i <= nv; i++) { const x = borne(i * pas, .16, L - .16); u.boite(x - .16, 0, .1, x + .16, rez - .9, .26, fonce(rc, .9)); }
    u.boite(0, rez - .94, 0, L, rez + .06, .2, t, { haut: mele(t, BLANC, .4) });
    if (b.a) auvent(A, .25, L - .5, 2.42, 2.95, 1.3, teinte(b.a[0]), teinte(b.a[1]));
    if (b.e) {
      enseigne(A, b.e[0], b.e[1], b.e[2], L / 2, rez - .88, L - .7);
      const k = PICTO_DE[b.e[0]]; if (k) drapeau(A, k, L * .86, rez + .35, b.e[1] === "#ffffff" ? b.e[2] : b.e[1]);
    }
  }
  function maison(A, b, L, R) {
    const t = teinte(b.t), u = A.uni, pierre = b.rc === "pierre";
    if (pierre) bloc(A.pierre, 0, 0, 0, L, 3.6, .12, teinte("#e3dde8"), 4); else u.boite(0, 0, 0, L, .6, .12, teinte("#cfc6bd"));
    const n = Math.max(1, Math.round(L / 3.1)), pas = L / n;
    for (let i = 0; i < n; i++) {
      const cx = pas * (i + .5);
      if (i % 3 === (n > 1 ? 1 : 0)) {
        A.deco.panneau(cx - .6, .6, .14, 1.2, 2.35, BLANC, uvDeco("p" + ((b.id + i) % 4))); u.boite(cx - .8, 3, .1, cx + .8, 3.18, .8, t);
        for (let k = 0; k < 3; k++) u.boite(cx - .85, 0, .12, cx + .85, .6 - k * .2, .45 + k * .3, teinte("#dcd3cb"));
      } else { const w = Math.min(1.3, pas - .5); A.deco.panneau(cx - w / 2, 1.15, .14, w, 1.75, BLANC, uvDeco("f" + ((R() * 4) | 0))); u.boite(cx - w / 2 - .1, 1, .1, cx + w / 2 + .1, 1.14, .28, t); }
    }
  }
  // L'escalier extérieur qui monte au deuxième, marque de commerce de Montréal.
  function escalier(A, x, sens, h, col) {
    const n = 13, u = A.uni, g = A.grille, fer = teinte("#34364f");
    for (let i = 0; i < n; i++) {
      const a = (i / (n - 1)) * 1.25, px = x + sens * Math.sin(a) * 2.6, pz = 1.05 + (Math.cos(a) - Math.cos(1.25)) * 1.9, y = h * (1 - i / n);
      u.empile(px, 0, pz, 0); u.boite(-.22, y - .1, -.5, .22, y, .5, col); u.depile();
      if (i < n - 1) { const b = ((i + 1) / (n - 1)) * 1.25, qx = x + sens * Math.sin(b) * 2.6, qz = 1.05 + (Math.cos(b) - Math.cos(1.25)) * 1.9, y2 = h * (1 - (i + 1) / n); for (const d of [.5, -.5]) g.quad([px, y, pz + d], [qx, y2, qz + d], [qx, y2 + .95, qz + d], [px, y + .95, pz + d], fer, [0, 0, .25, 1]); }
    }
  }

  // ================================================================= BÂTIMENTS
  const FACE = (A, a, b, fn) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); dans(A, b[0], 0, b[1], Math.atan2(dz / L, -dx / L), () => fn(L)); };
  function mur(A, L, H, c, mat = "mur", e = 2.4) {
    const b = fonce(c, .82), d = (L * 13.7) % 1;
    A[mat].quad([0, -.05, 0], [L, -.05, 0], [L, H, 0], [0, H, 0], [b, b, c, c], [d, 0, d + L / e, H / e]);
  }
  // Un mur de brique avec un trou (pour la porte de garage qui ouvre).
  function murTrou(A, L, H, c, x0, x1, y1, e = 2.4) {
    const b = fonce(c, .82), d = (L * 13.7) % 1, col = (y) => mele(b, c, (y + .05) / (H + .05));
    const q = (xa, xb, ya, yb) => A.mur.quad([xa, ya, 0], [xb, ya, 0], [xb, yb, 0], [xa, yb, 0], [col(ya), col(ya), col(yb), col(yb)], [d + xa / e, (ya + .05) / e, d + xb / e, (yb + .05) / e]);
    q(0, x0, -.05, H); q(x1, L, -.05, H); q(x0, x1, y1, H);
  }
  // L'intérieur du garage, qu'on voit quand la porte monte.
  function baie(A, x0, w, h) {
    const u = A.uni, xa = x0 - .02, xb = x0 + w + .02, zb = -13.2, m1 = teinte("#4d536b"), m2 = teinte("#2c2f42"), sol = teinte("#7b8093"), haut = teinte("#383c52");
    u.quad([xa, 0, zb], [xb, 0, zb], [xb, h, zb], [xa, h, zb], [m2, m2, m1, m1]);
    u.quad([xa, 0, 0], [xa, 0, zb], [xa, h, zb], [xa, h, 0], [m1, m2, m2, m1]);
    u.quad([xb, 0, zb], [xb, 0, 0], [xb, h, 0], [xb, h, zb], [m2, m1, m1, m2]);
    u.quad([xa, h, 0], [xa, h, zb], [xb, h, zb], [xb, h, 0], haut);
    u.quad([xa, .03, 0], [xb, .03, 0], [xb, .03, zb], [xa, .03, zb], sol);
    for (const z of [-2.5, -6.5, -10.5]) u.boite(x0 + w / 2 - .9, h - .12, z - .1, x0 + w / 2 + .9, h - .04, z + .1, teinte("#fffbe0"));
    for (const z of [-4, -9]) { u.boite(xa, 1.1, z - .6, xa + .3, 2.3, z + .6, teinte("#c9252b")); u.boite(xb - .3, .9, z - .4, xb, 2.6, z + .4, teinte("#ffd34d")); } // casiers pis bunker gear
  }
  function batiments() {
    for (const b of CARTE.batiments) {
      const pts = paires(b.pt), R = hasard(b.id), n = b.n, H = b.x === "eglise" ? 15 : n < 1 ? 2.7 : 3.9 + (n - 1) * 3.12 + .6, A = atelier(b.s), c = teinte(b.c), m = pts.length;
      const prochain = b.s > -80 && b.s < 680;
      if (b.x !== "terrasse") for (let k = 0; k < m; k++) if (Math.abs(b.l) < 75) { const p = pts[k], q = pts[(k + 1) % m]; murs.push([p[0], p[1], q[0], q[1]]); }
      if (b.x === "eglise") { eglise(b, pts); continue; }
      if (b.x === "terrasse") { terrasse(b, pts); continue; }
      for (let k = 0; k < m; k++) {
        const p = pts[k], q = pts[(k + 1) % m], code = b.f[k];
        FACE(A, p, q, (L) => {
          const gauche = Math.abs(Trajet.projette(q[0], q[1]).lat) < Math.abs(Trajet.projette(p[0], p[1]).lat); // la rue Monk est à gauche de cette façade
          const special = Speciaux[b.x] && Speciaux[b.x](A, b, L, H, code, R, q[0] - p[0], q[1] - p[1]);
          if (special) return;
          mur(A, L, H, c);
          if (code === "P" || L < 1.6 || !prochain) return;
          if (n < 1) return;
          if (code === "M") {
            const maisonnette = b.rc === "maison" || b.rc === "pierre" && !b.e, petit = L < 3.2;
            if (petit) { etages(A, b, L, 0, Math.round(n), R, false); couronne(A, b, L, H, c); return; }
            if (maisonnette) maison(A, b, L, R); else devanture(A, b, L, R);
            if (n >= 1.9) etages(A, b, L, 3.85, Math.floor(n + .05) - 1, R, true);
            couronne(A, b, L, H, c);
            if (b.x === "tourelle" && L > 6) tourelle(A, L, H);
            if (b.x === "escalier") {
              escalier(A, L * .62, -1, 3.95, teinte(b.t));
              const ux = (p[0] - q[0]) / L, uz = (p[1] - q[1]) / L; for (const [x, z] of [[0, 2.2], [-1.4, 1.9], [-2.4, 1.1]]) ronds.push({ x: q[0] + ux * (L * .62 + x) - uz * z, z: q[1] + uz * (L * .62 + x) + ux * z, r: .5 });
            }
          } else if (code === "R") {
            if (b.e && b.rc !== "maison") { const v = Math.min(L * .4, 6), x = gauche ? 0 : L - v; A.uni.boite(x, 0, 0, x + v, 3.75, .1, mele(teinte(b.t), BLANC, .2)); A.deco.panneau(x + .3, .1, .12, v - .6, 2.72, BLANC, uvDeco("v" + (b.id % 4))); }
            etages(A, b, L, 3.85, Math.max(0, Math.floor(n + .05) - 1), R, true);
            etages(A, b, L, .35, 1, R, false, b.e && b.rc !== "maison" ? (gauche ? [Math.min(L * .4, 6), L] : [0, L - Math.min(L * .4, 6)]) : null); couronne(A, b, L, H, c);
          } else { if (Math.abs(b.l) < 60 || b.s > 440) etages(A, b, L, .3, Math.floor(n + .05), R, false); couronne(A, { t: b.t, p: "plat" }, L, H, c); }
        });
      }
      A.uni.toit(pts, H - .02, mele(teinte("#d9d3cf"), c, .18));
      if (n > 1.5) for (let i = 0; i < 2; i++) { // cheminées, bouches d'air
        const a = pts[(R() * m) | 0], z = pts[(R() * m) | 0], o = pts.reduce((v, w) => [v[0] + w[0] / m, v[1] + w[1] / m], [0, 0]), x = o[0] * .6 + (a[0] + z[0]) * .2, y = o[1] * .6 + (a[1] + z[1]) * .2;
        A.uni.empile(x, H - .05, y, R() * 3); R() < .5 ? A.uni.boite(-.5, 0, -.35, .5, .9 + R(), .35, mele(c, N, .25)) : A.uni.cyl(0, 0, 0, .35, .35, .8, 8, teinte("#c7cedd")); A.uni.depile();
      }
    }
  }
  function tourelle(A, L, H) {
    const u = A.uni, x = L - 1.3; A.pierre.empile(x, 0, .5, 0); A.pierre.tour(0, 0, 0, [[1.9, 0], [1.9, H + .4]], 8, teinte("#cfc8dc")); A.pierre.depile();
    u.tour(x, H + .3, .5, [[2.15, 0], [2.15, .3], [1.5, 1.1], [0, 3.6]], 8, teinte("#ef6f7c")); u.boule(x, H + 4, .5, .16, .2, .16, teinte("#ffd34d"));
    for (let e = 0; e < 3; e++) A.deco.panneau(x - .6, 1.2 + e * 3.1, 2.38, 1.2, 1.75, BLANC, uvDeco(e ? "arc" : "f0"));
  }

  // ---------------------------------------------------- les façades spéciales
  const Speciaux = {
    // Le Singh Horton : rouge et brun, avec le café géant sur le coin
    singh(A, b, L, H, code) {
      if (code !== "M" && code !== "R") return false;
      mur(A, L, H, teinte(b.c));
      const u = A.uni, brun = teinte("#6b3320"), rouge = teinte("#e02b2f"), creme = teinte("#fff1d6"), coinDroit = code === "R", w = 12.6, x0 = coinDroit ? L - w : 0;
      etages(A, { id: 4, t: "#fff1d6" }, L, 3.9, 2, hasard(code === "M" ? 5 : 8), true);
      u.boite(0, 0, 0, L, .7, .12, teinte("#8d8fae")); u.boite(x0, .7, 0, x0 + w, 3.1, .12, brun);
      for (let i = 0; i < 3; i++) { A.deco.panneau(x0 + .35 + i * 4.1, .32, .14, 3.85, 2.45, BLANC, uvDeco("vSingh")); auvent(A, x0 + .25 + i * 4.1, 4.05, 2.5, 3.1, 1.35, rouge, creme); }
      u.boite(x0 + .3, 3.2, 0, x0 + w - .3, 5.02, .34, brun, { haut: teinte("#9a5a38") });
      const uv = uvSingh || (uvSingh = Enseignes.dessine(680, 103, (g) => { g.scale(680 / 900, 103 / 136);
        g.fillStyle = "#6b3320"; g.fillRect(0, 0, 900, 136); g.fillStyle = "#e02b2f"; rond(g, 10, 8, 880, 88, 20); g.fill(); g.strokeStyle = "#fff1d6"; g.lineWidth = 5; rond(g, 17, 15, 866, 74, 15); g.stroke();
        texteAjuste(g, "SINGH HORTON", 450, 53, 780, 70, { col: "#fff1d6", trait: "#7a1418", ep: 10 }); texteAjuste(g, "CAFÉ  •  BEIGNES  •  SOUPE DU JOUR", 450, 116, 700, 27, { col: "#ffcf9a" }); }));
      A.ens.panneau(x0 + .45, 3.28, .35, w - .9, 1.66, BLANC, uv);
      if (code === "M") { // l'autre bout : le marché avec ses auvents verts
        const vert = teinte("#8fdc3c"), m0 = w + .3, ml = L - m0 - .3; u.boite(m0, .7, 0, m0 + ml, 3.1, .12, teinte("#e7e3dc"));
        for (let i = 0; i < 2; i++) A.deco.panneau(m0 + .2 + (i * ml) / 2, .3, .14, ml / 2 - .4, 2.45, BLANC, uvDeco("v0")); auvent(A, m0, ml, 2.45, 3.3, 1.3, vert, teinte("#b9f06a")); enseigne(A, "MARCHÉ DU QUARTIER", "#57b82a", "#ffffff", m0 + ml / 2, 3.4, ml);
        { // grosse enseigne qui dépasse, pour la voir venir de loin
          const s = Enseignes.dessine(264, 200, (g, l, h) => { g.fillStyle = "#3d1a10"; rond(g, 0, 0, l, h, 26); g.fill(); g.fillStyle = "#e02b2f"; rond(g, 7, 7, l - 14, h - 14, 20); g.fill(); g.strokeStyle = "#fff1d6"; g.lineWidth = 6; rond(g, 17, 17, l - 34, h - 34, 13); g.stroke(); texteAjuste(g, "SINGH", l / 2, 70, 206, 70, { col: "#fff1d6", trait: "#7a1418", ep: 10 }); texteAjuste(g, "HORTON", l / 2, 130, 206, 56, { col: "#fff1d6", trait: "#7a1418", ep: 10 }); g.fillStyle = "#6b3320"; g.fillRect(44, 160, l - 88, 12); });
          const x = x0 + w + .1, y = 5.5, h = 2.15, z0 = .45, z1 = z0 + 2.84; u.boite(x - .08, y + h - .02, 0, x + .08, y + h + .12, z1, brun); u.boite(x - .08, y + .2, 0, x + .08, y + .32, z0 + .1, brun);
          A.ens.quad([x + .09, y, z1], [x + .09, y, z0], [x + .09, y + h, z0], [x + .09, y + h, z1], BLANC, s); A.ens.quad([x - .09, y, z0], [x - .09, y, z1], [x - .09, y + h, z1], [x - .09, y + h, z0], BLANC, s);
        }
        tasseGeante(A, 1.9, H, -1.9);
      } else enseigne(A, "JOLICOEUR", "#8d8fae", "#ffffff", 4, 3.2, 4.4, .6);
      u.boite(-.05, H - .3, 0, L + .05, H + .1, .2, brun);
      return true;
    },
    // Le Green Stop, 4 étages, balcons, et le graffiti du stop vert dans la ruelle
    greenstop(A, b, L, H, code, R, dx, dz) {
      const c = teinte(b.c), brun = teinte("#57443f"), u = A.uni, vert = teinte("#12a05c");
      if (code === "M") {
        mur(A, L, H, c); u.boite(0, 0, 0, L, 3.3, .16, teinte("#efeae1"), { bas: teinte("#cfc6ba") });
        A.deco.panneau(.35, .35, .18, 6.2, 2.5, BLANC, uvDeco("vVert")); A.deco.panneau(6.9, .35, .18, 5.2, 2.5, BLANC, uvDeco("vVert"));
        A.deco.panneau(12.6, .1, .18, 5.4, 2.75, BLANC, uvDeco("vResto")); A.deco.panneau(18.3, .1, .18, 5.5, 2.75, BLANC, uvDeco("vResto"));
        for (const x of [0, 6.6, 12.2, 18, L - .35]) u.boite(x, 0, .16, x + .35, 3, .36, teinte("#b9b4bd"));
        u.boite(0, 2.95, 0, L, 4.02, .42, vert, { haut: teinte("#3fd08a") });
        const uv = Enseignes.dessine(900, 70, (g) => { g.scale(900 / 1180, 70 / 92); g.fillStyle = "#0f9a57"; g.fillRect(0, 0, 1180, 92); g.strokeStyle = "#ffffff"; g.lineWidth = 5; rond(g, 8, 8, 1164, 76, 14); g.stroke(); texteAjuste(g, "RESTAURANT   GREEN STOP", 590, 47, 900, 66, { col: "#ffffff", trait: "#075a34", ep: 10 }); for (const x of [66, 1114]) { octogone(g, x, 46, 33); g.fillStyle = "#fff"; g.fill(); octogone(g, x, 46, 28); g.fillStyle = "#12a05c"; g.fill(); texteAjuste(g, "STOP", x, 47, 44, 22, { col: "#fff" }); } });
        A.ens.panneau(1.2, 3.02, .43, L - 2.4, .94, BLANC, uv);
        for (let e = 0; e < 3; e++) {
          const y = 4.12 + e * 3.1; for (const [nom, x, w, h, d] of [["large2", 1, 1.9, 1.6, .75], ["patio", 4.6, 2.1, 2.3, .05], ["f1", 8, .95, 1.3, 1], ["f0", 9.4, .95, 1.3, 1], ["patio", 11.6, 2.4, 2.3, .05], ["large2", 15.4, 1.9, 1.6, .75], ["f3", 18.7, 1, 1.3, 1], ["large", 21, 2, 1.6, .75]]) fenetre(A, nom, x, y + d, w, h, d > .1 ? teinte("#e8dccb") : null);
          balcon(A, 3.2, y, 4.2, 1.3, brun, N); balcon(A, 10.4, y, L - 10.4, 1.3, brun, N);
        }
        panneauStop(A, .2, 3.35, 1.02);
        u.boite(-1, H, -.2, L + 1, H + .34, 1.35, brun, { haut: teinte("#7a645c") });
        return true;
      }
      if (code === "A" && Math.abs(dx) > Math.abs(dz)) {
        mur(A, L, H, c);
        u.boite(-.9, H, -.2, L + .9, H + .34, 1.1, brun, { haut: teinte("#7a645c") });
        if (dx < 0) return true; // dx > 0 : ce mur-là regarde vers le nord, donc vers la ruelle
        for (let e = 0; e < 3; e++) for (const x of [5.2, 8.2]) fenetre(A, "f" + ((e + (x | 0)) % 4), x, 5.1 + e * 3.05, .95, 1.25, teinte("#e8dccb"));
        u.boite(3.2, 3.2, 0, 3.9, H + .9, .55, teinte("#a9b6c9")); u.boite(0, 3.1, 0, 3.9, 3.75, .5, teinte("#a9b6c9")); u.boite(9.1, 3.1, 0, 10.3, 4, .6, teinte("#e6ebf3")); u.disque(9.7, 3.5, .61, .01, 6, N);
        A.ens.panneau(L - 4.9, .25, .06, 4.6, 4.2, BLANC, Enseignes.dessine(384, 350, graffitiStop));
        A.ens.panneau(.5, .6, .06, 3.2, 1.9, BLANC, Enseignes.dessine(256, 150, (g) => gribouillis(g, "MTL", "#f2f2fa")));
        A.ens.panneau(5.2, 1, .06, 3, 1.7, BLANC, Enseignes.dessine(256, 150, (g) => gribouillis(g, "VILLE-ÉMARD", "#ffd34d")));
        return true;
      }
      if (code === "R") { // côté Jolicoeur
        mur(A, L, H, c); u.boite(0, 0, 0, L, 3.3, .16, teinte("#efeae1"), { bas: teinte("#cfc6ba") });
        for (let x = .5; x + 5.2 < L; x += 5.6) A.deco.panneau(x, .1, .18, 5.2, 2.75, BLANC, uvDeco(x < 2 ? "vResto" : "vVert"));
        u.boite(0, 2.95, 0, L, 4.02, .42, vert, { haut: teinte("#3fd08a") }); A.ens.panneau(.6, 3.02, .43, 8.4, .94, BLANC, Enseignes.dessine(560, 64, (g, w, h) => { g.fillStyle = "#0f9a57"; g.fillRect(0, 0, w, h); texteAjuste(g, "GREEN STOP", w / 2, 33, 420, 56, { col: "#ffffff", trait: "#075a34", ep: 9 }); }));
        etages(A, { id: 4, t: "#e8dccb", b: 0 }, L, 4.05, 3, R, true); u.boite(-.9, H, -.2, L + .9, H + .34, 1.1, brun); return true; }
      return false;
    },
    // Caserne 33 et bibliothèque Marie-Uguay
    caserne(A, b, L, H, code) {
      if (code !== "M") return false;
      const c = teinte(b.c), u = A.uni, gris = teinte("#5b617f"), creme = teinte("#ffe3bf"), xp = 1.2 + 5.6;
      murTrou(A, L, H, c, xp - .02, xp + 4.52, 4.5);
      const m = L * .47; // viewer : nord à gauche (la caserne), sud à droite (la biblio)
      for (let i = 0; i < 3; i++) {
        const x = 1.2 + i * 5.6;
        if (i === 1) { // celle qui ouvre : cadre, intérieur, pis la porte (une pièce à part qui roule vers le haut)
          u.boite(x - .25, 0, 0, x, 4.75, .18, creme); u.boite(x + 4.5, 0, 0, x + 4.75, 4.75, .18, creme); u.boite(x - .25, 4.5, 0, x + 4.75, 4.75, .18, creme);
          baie(A, x, 4.5, 4.5);
          PORTE.pos = monde(A.deco.M, x, 4.5, .2); PORTE.ry = Math.atan2(A.deco.M[6], A.deco.M[8]);
          const mi = monde(A.deco.M, x + 2.25, 0, 0); PORTE.s = Trajet.projette(mi[0], mi[2]).s;
        } else { u.boite(x - .25, 0, 0, x + 4.75, 4.75, .18, creme); A.deco.panneau(x, 0, .2, 4.5, 4.5, BLANC, uvDeco("garage")); }
        A.deco.panneau(x, 5.6, .06, 4.5, 3.6, BLANC, uvDeco("verreNoir"));
      }
      enseigne(A, "CASERNE 33", "#c9252b", "#ffd34d", 9, 4.72, 8, 1);
      for (const x of [.6, 6.5, 12.1, 17.4]) { u.boite(x - .05, 5.1, .1, x + .05, 8, .2, teinte("#e6ebf3")); A.uni.quad([x + .05, 6.6, .25], [x + 1.5, 6.4, .6], [x + 1.5, 7.5, .6], [x + .05, 7.7, .25], teinte("#2f6fd0")); A.uni.quad([x + 1.5, 6.4, .59], [x + .05, 6.6, .24], [x + .05, 7.7, .24], [x + 1.5, 7.5, .59], teinte("#2f6fd0")); }
      for (let i = 0; i < 4; i++) { const w = (L - m - 1.2) / 4, x = m + .6 + i * w; for (let e = 0; e < 3; e++) A.deco.panneau(x + .35, .5 + e * 3.2, .06, w - .7, 2.95, BLANC, uvDeco("verreNoir")); u.boite(x - .2, 0, 0, x + .2, H, .3, fonce(c, .86)); }
      enseigne(A, "BIBLIOTHÈQUE MARIE-UGUAY", "#33406b", "#ffffff", m + (L - m) / 2, 3.4, L - m - 2, 1);
      u.boite(-.05, H - .35, 0, L + .05, H + .25, .3, gris);
      return true;
    },
    // Monk Café : brique, métal ondulé en haut, terrasse en bois
    cafe(A, b, L, H, code, R) {
      const c = teinte(b.c), met = teinte("#b9c9dc"), u = A.uni;
      mur(A, L, 7.1, c); u.quad([0, 7.1, .05], [L, 7.1, .05], [L, H, .05], [0, H, .05], [fonce(met, .9), fonce(met, .9), met, met]);
      for (let x = .2; x < L; x += .42) u.boite(x, 7.1, 0, x + .2, H, .12, fonce(met, 1.04));
      u.boite(-.1, H - .1, -.1, L + .1, H + .25, .25, teinte("#e6eef8")); u.boite(-.05, 6.9, 0, L + .05, 7.15, .2, teinte("#2aa7ba"));
      if (code === "P" || L < 4) return true;
      if (code === "M") {
        u.boite(.8, .25, 0, L - .8, 5.4, .14, teinte("#26b5c8")); const n = Math.max(1, Math.round(L / 6)), p = (L - 2) / n; for (let i = 0; i < n; i++) { A.deco.panneau(1 + i * p + .1, .45, .16, p - .2, 2.7, BLANC, uvDeco("vCafe")); A.deco.panneau(1 + i * p + .1, 3.2, .16, p - .2, 2.1, BLANC, uvDeco("vCafe")); }
        enseigne(A, "MONK CAFÉ", "#23324f", "#ffffff", L / 2, 5.6, 7, 1.1); drapeau(A, "tasse", L * .2, 3.6, "#23324f");
        for (let i = 0; i < 4; i++) A.deco.panneau(1.2 + (i * (L - 2)) / 4, 7.9, .14, 2, 1.7, BLANC, uvDeco("large2"));
      } else etages(A, { id: 4, t: "#39b5c4" }, L, .4, 3, R, false);
      return true;
    },
    murale(A, b, L, H, code, R, dx, dz) {
      if (code !== "A" || dx < 0 || Math.abs(dx) < Math.abs(dz)) return false;
      mur(A, L, H, teinte(b.c));
      A.ens.panneau(.6, .2, .06, L - 1.2, H - 1.2, BLANC, Enseignes.dessine(560, 250, muraleCouleurs));
      return true;
    },
    ecole(A, b, L, H, code, R) {
      const c = teinte(b.c), u = A.uni, cr = teinte(b.t); mur(A, L, H, c);
      if (L < 1.5) return true;
      u.boite(0, 0, 0, L, 1.1, .12, teinte("#e6dccd")); u.boite(0, 8.6, 0, L, 9, .1, cr); u.boite(-.04, H - .35, 0, L + .04, H + .08, .16, cr);
      if (L > 2) { const n = Math.max(1, Math.round((L - .4) / 1.75)), p = L / n; for (let e = 0; e < 3; e++) for (let i = 0; i < n; i++) if (n < 3 || i % 5 !== 4) fenetre(A, "f" + (R() < .6 ? 0 : 1), p * (i + .5) - .6, 1.75 + e * 3.1, 1.2, 2, i % 2 ? null : cr); }
      if (code === "M" && L > 9 && !ecoleFait) { ecoleFait = true; u.boite(L / 2 - 2.2, 4, 0, L / 2 + 2.2, 4.3, 2, cr); for (const x of [-2, 1.8]) u.boite(L / 2 + x, 0, 1.7, L / 2 + x + .2, 4, 1.9, cr); A.deco.panneau(L / 2 - .8, .4, .14, 1.6, 2.8, BLANC, uvDeco("p2")); enseigne(A, "HABITATION LÉVIS", "#2f6fd0", "#ffffff", L / 2, 4.4, 5.5, .8); }
      return true;
    },
    // La caisse du boulevard : couronne de métal à facettes qui dépasse, bandeau de verre foncé,
    // bloc de béton cannelé avec la grande enseigne verte, pilier de pierre blanche pis mur-rideau vert.
    caisse(A, b, L, H, code, R, dx) {
      const nord = b.id === 1046866429, u = A.uni, yv = 7.4, yc = 9.2, sg = signesCaisse();
      const beton = teinte("#d9dee6"), metal = teinte("#454a59"), metalC = teinte("#6b7184"), noir = teinte("#23262f");
      const o = Trajet.projette(A.uni.M[9], A.uni.M[11]);
      if (code === "P" && Math.abs(o.s - 170.6) < 1.5) return true; // le mur entre les deux parties : caché
      const bande = (x0, x1) => A.deco.panneau(x0, yv, .02, x1 - x0, yc - yv, BLANC, uvDeco("verreNoir"));
      const couronne = (x0, x1, prof) => {
        const n = Math.max(1, Math.round((x1 - x0) / 1.3)), w = (x1 - x0) / n, y0 = yc, y1 = H + .06, k = prof < .5 ? 0 : .15, zz = (i) => (prof < .5 || i % 2 ? prof : prof - .35);
        for (let i = 0; i < n; i++) {
          const a = x0 + i * w, e = a + w, z0 = zz(i), z1 = zz(i + 1);
          u.quad([a, y0, z0], [e, y0, z1], [e, y1, z1 + k], [a, y1, z0 + k], [metal, metal, metalC, metalC]);
          u.quad([a, y0, 0], [e, y0, 0], [e, y0, z1], [a, y0, z0], fonce(metal, .62));
          u.quad([a, y1, 0], [a, y1, z0 + k], [e, y1, z1 + k], [e, y1, 0], metalC);
        }
        const za = zz(0), zb = zz(n);
        u.quad([x0, y0, 0], [x0, y0, za], [x0, y1, za + k], [x0, y1, 0], fonce(metal, .85));
        u.quad([x1, y0, zb], [x1, y0, 0], [x1, y1, 0], [x1, y1, zb + k], fonce(metal, .85));
      };
      if (code === "M" && nord) {
        const yb = 3.0, r = 1.7, beige = teinte("#eadfc8");
        // le bloc de béton cannelé, avec la grande enseigne carrée pis la boîte de ventilation
        u.quad([0, yb, 0], [L, yb, 0], [L, yv, 0], [0, yv, 0], [fonce(beige, .9), fonce(beige, .9), beige, beige]);
        for (let x = .12; x < L - .1; x += .3) u.boite(x, yb + .4, 0, x + .14, yv - .05, .07, mele(beige, BLANC, .3));
        u.boite(-.02, yb, 0, L + .02, yb + .4, .12, teinte("#2f3340")); A.ens.panneau(.45, yb + .03, .13, 4.4, .34, BLANC, sg.guichets);
        const t = 2.9, cx = L * .57; u.boite(cx - t / 2 - .09, 3.95, .05, cx + t / 2 + .09, 3.95 + t + .18, .16, teinte("#eef2f7")); A.ens.panneau(cx - t / 2, 4.04, .17, t, t, BLANC, sg.grand);
        u.boite(.3, 6.5, .07, 1.6, 7.3, .78, teinte("#9aa3b3"), { haut: teinte("#c3cad6") }); for (const x of [.55, 1.05]) u.cyl(x, 6.85, .79, .18, .18, .02, 10, teinte("#5a6172"));
        // le rez-de-chaussée en retrait : vitrage foncé, porte, rampe pis garde-corps noirs
        A.deco.panneau(0, HT, -r, L, yb - HT, BLANC, uvDeco("verreNoir"));
        u.quad([0, yb, -r], [L, yb, -r], [L, yb, 0], [0, yb, 0], teinte("#cfd4dc"));
        u.quad([0, 0, 0], [0, 0, -r], [0, yb, -r], [0, yb, 0], beton); u.quad([L, 0, -r], [L, 0, 0], [L, yb, 0], [L, yb, -r], beton);
        u.quad([0, HT, 0], [L, HT, 0], [L, HT, -r], [0, HT, -r], teinte("#d8d2c8"));
        for (const [x0, x1, y0, y1] of [[1, 1.06, .5, 2.6], [1.86, 1.92, .5, 2.6], [2.72, 2.78, .5, 2.6], [1, 2.78, 2.56, 2.62]]) u.boite(x0, y0, -r + .01, x1, y1, -r + .07, noir);
        for (const x of [1.35, 2.2]) u.boite(x, 1.45, -r + .05, x + .3, 1.5, -r + .1, teinte("#c9ced8"));
        const y1 = .5, xr = 3.1, yr = (x) => HT + (y1 - HT) * borne((L - .15 - x) / (L - .15 - xr), 0, 1);
        u.quad([L - .15, HT + .01, -1.3], [xr, y1, -1.3], [xr, y1, -.15], [L - .15, HT + .01, -.15], teinte("#c8ccd4"));
        u.quad([xr, 0, -.15], [L - .15, 0, -.15], [L - .15, HT + .01, -.15], [xr, y1, -.15], teinte("#aeb4c0"));
        u.boite(.15, 0, -1.3, xr, y1, -.15, teinte("#c8ccd4"));
        for (let x = L - .4; x > .3; x -= 1.15) u.tige([x, yr(x), -.15], [x, yr(x) + .95, -.15], .025, 5, noir);
        u.tige([L - .3, yr(L - .3) + .95, -.15], [xr, y1 + .95, -.15], .03, 5, noir); u.tige([xr, y1 + .95, -.15], [.3, y1 + .95, -.15], .03, 5, noir);
        bande(0, L); couronne(-1.6, L, 1.5);
        return true;
      }
      if (code === "M") {
        // le pilier de pierre blanche avec sa petite enseigne, pis le mur-rideau vert
        bloc(A.pierre, 0, 0, 0, 2.6, yc, .3, teinte("#f6f3ec"), 4);
        u.boite(.7, 7.85, .3, 1.9, 9.05, .36, teinte("#eef2f7")); A.ens.panneau(.76, 7.91, .37, 1.08, 1.08, BLANC, sg.petit);
        const g1 = teinte("#2f7568"), g2 = teinte("#8ad3c0"), x0 = 2.6, nb = 8, pb = (L - x0) / nb;
        u.quad([x0, 0, .02], [L, 0, .02], [L, yv, .02], [x0, yv, .02], [g1, g1, g2, g2]);
        for (let i = 0; i < nb; i += 3) { const a = x0 + i * pb + .3; u.quad([a, .6, .03], [a + .55, .6, .03], [a + 1.25, yv - .4, .03], [a + .7, yv - .4, .03], mele(g2, BLANC, .45)); }
        for (let i = 0; i <= nb; i++) { const x = x0 + i * pb; u.boite(x - .05, 0, 0, x + .05, yv, .16, noir); }
        for (const [a, e] of [[0, .32], [3.5, 3.9], [yv - .1, yv]]) u.boite(x0, a, 0, L, e, .17, noir);
        bande(x0, L); couronne(0, L, 1.5);
        return true;
      }
      // les autres murs : béton, bandeau de verre foncé, couronne
      mur(A, L, yv, beton, "uni");
      if (nord && dx > .5 * L) { // celui qui regarde la petite place
        A.deco.panneau(L - 8.6, 3.6, .02, 2.8, 3.4, BLANC, uvDeco("verreNoir"));
        bande(0, L); couronne(L - 9.5, L + 1.55, 1.5); couronne(0, L - 9.5, .25);
      } else { bande(0, L); couronne(0, L, .25); }
      return true;
    },
    moderne(A, b, L, H, code, R) {
      if (code !== "M") return false;
      const bl = teinte("#f6f4ee"), br = teinte("#c07a52"), u = A.uni; mur(A, L, H, br);
      devanture(A, b, L, R); u.boite(L * .68, 3.85, 0, L, H, .5, bl); u.boite(0, 3.85, 0, 1.4, H, .5, bl);
      for (let e = 0; e < 2; e++) { const y = 4.5 + e * 3.1; for (let i = 0; i < 4; i++) A.deco.panneau(2 + i * ((L * .68 - 2.4) / 4), y, .06, 1.9, 1.9, BLANC, uvDeco("large2")); for (const k of [.74, .88]) A.deco.panneau(L * k - .5, y - .2, .52, 1.1, 2.3, BLANC, uvDeco("verreNoir")); }
      u.boite(-.05, H - .1, 0, L + .05, H + .15, .55, teinte("#3a3a46"));
      return true;
    },
  };
  let uvSingh = null, ecoleFait = false, uvCaisse = null;
  // Les enseignes de la caisse : juste du vert pis des mots, pas de logo.
  function signesCaisse() {
    if (uvCaisse) return uvCaisse;
    const vert = "#14935a", vertF = "#0c6b40", pale = "#d8f5e4";
    const grand = Enseignes.dessine(256, 256, (g, w, h) => { g.fillStyle = vertF; g.fillRect(0, 0, w, h); g.fillStyle = vert; g.fillRect(8, 8, w - 16, h - 16); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 4; g.strokeRect(22, 22, w - 44, h - 44); texteAjuste(g, "CAISSE", w / 2, 102, 190, 66, { col: "#ffffff" }); texteAjuste(g, "SUD-OUEST", w / 2, 160, 180, 32, { col: pale }); texteAjuste(g, "DE MONTRÉAL", w / 2, 197, 180, 28, { col: pale }); });
    const petit = Enseignes.dessine(96, 96, (g, w, h) => { g.fillStyle = vert; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff"; g.lineWidth = 3; g.strokeRect(8, 8, w - 16, h - 16); texteAjuste(g, "CAISSE", w / 2, h / 2 + 2, 70, 22, { col: "#ffffff" }); });
    const guichets = Enseignes.dessine(520, 40, (g, w, h) => { g.fillStyle = vert; g.fillRect(0, 0, w, h); texteAjuste(g, "GUICHETS AUTOMATIQUES", w / 2, h / 2 + 1, w - 30, 28, { col: "#ffffff" }); });
    const banniere = Enseignes.dessine(72, 288, (g, w, h) => { g.fillStyle = vertF; g.fillRect(0, 0, w, h); g.fillStyle = vert; g.fillRect(5, 5, w - 10, h - 10); [..."CAISSE"].forEach((l, i) => texteAjuste(g, l, w / 2, 36 + i * 43, 48, 38, { col: "#ffffff" })); });
    return (uvCaisse = { grand, petit, guichets, banniere });
  }

  // Le graffiti du stop vert, comme celui qui est sur le mur de brique.
  function graffitiStop(g, w, h) {
    const cx = w / 2, cy = h * .47;
    g.save(); g.translate(cx, cy); g.rotate(-.035); g.translate(-cx, -cy);
    octogone(g, cx + 7, cy + 8, 158); g.fillStyle = "#0b4b33"; g.fill();
    octogone(g, cx, cy, 158); g.fillStyle = "#12a05c"; g.fill();
    octogone(g, cx, cy, 142); g.strokeStyle = "#ffffff"; g.lineWidth = 11; g.stroke();
    g.globalAlpha = .3; g.fillStyle = "#6ff0a8"; octogone(g, cx - 10, cy - 16, 120); g.fill(); g.globalAlpha = 1;
    g.transform(1, -.05, -.12, 1, cy * .12, cx * .05);
    texteAjuste(g, "STOP", cx, cy, 262, 118, { col: "#ffffff", trait: "#15233a", ep: 24 });
    g.restore();
    g.fillStyle = "#12a05c"; // coulures de peinture
    for (const [x, l] of [[118, 34], [170, 52], [214, 24], [262, 44]]) { g.fillRect(x, cy + 136, 8, l); g.beginPath(); g.arc(x + 4, cy + 136 + l, 6, 0, TAU); g.fill(); }
  }
  function gribouillis(g, t, col) {
    g.save(); g.translate(128, 75); g.rotate(-.09); g.transform(1, 0, -.25, 1, 0, 0); texteAjuste(g, t, 0, 0, 225, 92, { col, trait: "#2b2d47", ep: 11 }); g.restore();
    g.strokeStyle = col; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.moveTo(34, 128); g.quadraticCurveTo(120, 112, 222, 124); g.stroke();
  }
  function muraleCouleurs(g, w, h) {
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, "#7a5cf0"); d.addColorStop(.45, "#ff7fa0"); d.addColorStop(.75, "#ffc85a"); g.fillStyle = d; g.fillRect(0, 0, w, h);
    g.fillStyle = "#fff0a8"; g.beginPath(); g.arc(w * .62, h * .56, 54, 0, TAU); g.fill();
    for (const [c, y, a, k] of [["#3f9fd0", .66, 26, .016], ["#2f7fb8", .78, 20, .023], ["#1f5f98", .9, 14, .03]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * y + Math.sin(x * k) * a); g.lineTo(w, h); g.fill(); }
    for (const [x, y, s] of [[90, 70, 1], [170, 110, .7], [430, 60, .85]]) { g.strokeStyle = ENCRE; g.lineWidth = 8 * s; g.lineCap = "round"; g.beginPath(); g.moveTo(x - 30 * s, y - 8 * s); g.quadraticCurveTo(x - 12 * s, y - 22 * s, x, y); g.quadraticCurveTo(x + 12 * s, y - 22 * s, x + 30 * s, y - 8 * s); g.stroke(); }
    texteAjuste(g, "VILLE-ÉMARD", w * .42, h * .34, w * .7, 74, { col: "#ffffff", trait: ENCRE, ep: 14 });
  }
  function panneauStop(A, x, y, r) { // l'octogone vert qui dépasse du coin
    const u = A.uni, uv = uvStop || (uvStop = Enseignes.dessine(200, 200, (g) => { octogone(g, 100, 100, 98); g.fillStyle = ENCRE; g.fill(); octogone(g, 100, 100, 92); g.fillStyle = "#ffffff"; g.fill(); octogone(g, 100, 100, 80); g.fillStyle = "#12a05c"; g.fill(); texteAjuste(g, "STOP", 100, 101, 136, 66, { col: "#ffffff", trait: "#075a34", ep: 8 }); }));
    const z0 = .35, z1 = z0 + 2 * r;
    u.boite(x - .1, y - .02, 0, x + .1, y + .08, z1 - .2, N); u.boite(x - .1, y + 2 * r - .08, 0, x + .1, y + 2 * r + .02, z1 - .2, N);
    A.ens.quad([x + .12, y, z1], [x + .12, y, z0], [x + .12, y + 2 * r, z0], [x + .12, y + 2 * r, z1], BLANC, uv);
    A.ens.quad([x - .12, y, z0], [x - .12, y, z1], [x - .12, y + 2 * r, z1], [x - .12, y + 2 * r, z0], BLANC, uv);
  }
  let uvStop = null;
  function tasseGeante(A, x, y, z) {
    const u = A.uni, rouge = teinte("#e8322f"), brun = teinte("#6b3320");
    u.cyl(x, y - .1, z, 1.75, 1.6, .3, 20, teinte("#b9b4bd"));
    u.tour(x, y + .2, z, [[1.05, 0, fonce(rouge, .85)], [1.14, .9, rouge]], 22, rouge); u.tour(x, y + 1.1, z, [[1.2, 0], [1.34, 1.35]], 22, brun); u.tour(x, y + 2.45, z, [[1.32, 0, rouge], [1.42, .75, rouge]], 22, rouge);
    u.tour(x, y + 3.2, z, [[1.56, 0], [1.56, .24], [1.36, .34], [1.3, .62], [0, .62]], 22, CREME, {});
    const uv = Enseignes.dessine(256, 120, (g) => { texteAjuste(g, "SINGH", 128, 36, 236, 62, { col: "#fff1d6", trait: "#3d1a10", ep: 10 }); texteAjuste(g, "HORTON", 128, 88, 236, 52, { col: "#ffcf9a", trait: "#3d1a10", ep: 9 }); });
    for (const a of [0, TAU / 4, -TAU / 4, Math.PI]) { A.ens.empile(x, y, z, a); A.ens.panneau(-1.05, 1.16, 1.36, 2.1, 1.15, BLANC, uv); A.ens.depile(); }
    // le beigne géant à côté
    u.empile(x + 3.6, y + 1.65, z + .3, .5, 1, 1, 1, Math.PI / 2 - .12);
    const n = 22, m = 10, R0 = 1.12, r = .56; const i0 = u.P.length / 3;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const a = (i / n) * TAU, q = (j / m) * TAU, cx = Math.cos(a), cz = Math.sin(a), k = Math.cos(q), yy = Math.sin(q); const glace = yy > -.1 + .16 * Math.sin(a * 7); u.s(cx * (R0 + r * k) * (glace ? 1.015 : 1), yy * r * (glace ? 1.06 : 1), cz * (R0 + r * k) * (glace ? 1.015 : 1), cx * k, yy, cz * k, glace ? teinte("#7a3b25") : teinte("#f0b268")); }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i0 + i * (m + 1) + j; u.I.push(a, a + 1, a + m + 1, a + m + 1, a + 1, a + m + 2); }
    const R = hasard(4), q = ["#ff5fa0", "#ffd34d", "#6fd0ff", "#ffffff", "#8fe04f"]; for (let i = 0; i < 34; i++) { const a = R() * TAU, k = R0 + (R() - .5) * .7, h = Math.sqrt(Math.max(0, r * r - (k - R0) ** 2)) * 1.06; u.empile(Math.cos(a) * k, h, Math.sin(a) * k, R() * 6); u.boite(-.1, -.02, -.035, .1, .05, .035, teinte(q[i % 5])); u.depile(); }
    u.depile();
  }
  function terrasse(b, pts) { // la terrasse couverte rouge à côté de chez Ping
    const A = atelier(b.s), u = A.uni, c = teinte("#e0402f"); u.toit(pts, 3.2, fonce(c, .9));
    for (let k = 0; k < pts.length; k++) { const p = pts[k], q = pts[(k + 1) % pts.length]; u.boite(p[0] - .12, 0, p[1] - .12, p[0] + .12, 3.2, p[1] + .12, c); FACE(A, p, q, (L) => { u.boite(0, 2.8, -.05, L, 3.25, .08, c); A.grille.panneau(0, HT, .02, L, 1, c, [0, 0, L, 1]); }); murs.push([p[0], p[1], q[0], q[1]]); }
  }

  // ================================================================= L'ÉGLISE Notre-Dame-du-Perpétuel-Secours
  function eglise(b, pts) {
    const A = atelier(b.s), m = pts.length, pale = teinte("#e9e4f0"), gris = teinte("#c1bad0"), ardoise = teinte("#62749c"), cuivre = teinte("#9fb6cb"), or = teinte("#ffcf2e"), nuit = teinte("#2c3152"), u = A.uni, pi = A.pierre, dk = A.deco;
    const front = []; for (let k = 0; k < m; k++) if (b.f[k] === "M") front.push([pts[k], pts[(k + 1) % m]]);
    front.sort((p, q) => p[0][1] - q[0][1]); // du nord au sud
    const [nord, centre, sud] = front;
    // nef : murs sur l'empreinte exacte
    for (let k = 0; k < m; k++) { if (b.f[k] === "M") continue; FACE(A, pts[k], pts[(k + 1) % m], (L) => { mur(A, L, 15, gris, "pierre", 4); if (L > 4) { const n = Math.max(1, Math.round(L / 4.4)), p = L / n; for (let i = 0; i < n; i++) { dk.panneau(p * (i + .5) - 1.05, 5.2, .06, 2.1, 5.4, BLANC, uvDeco("arcVitrail")); u.boite(p * i - .35, 0, 0, p * i + .35, 12.5, .5, pale); } } u.boite(0, 14.4, 0, L, 15.1, .45, fonce(ardoise, .9)); }); }
    A.uni.toit(pts, 14.9, ardoise);
    FACE(A, centre[0], centre[1], (W) => {
      const dx = centre[1][0] - centre[0][0], dz = centre[1][1] - centre[0][1], L = Math.hypot(dx, dz), nx = dz / L, nz = -dx / L, X = [nz, -nx], o = centre[1];
      const loc = (p) => [(p[0] - o[0]) * X[0] + (p[1] - o[1]) * X[1], (p[0] - o[0]) * nx + (p[1] - o[1]) * nz];
      const bord = (f) => { const a = loc(f[0]), c = loc(f[1]); return [Math.min(a[0], c[0]), Math.max(a[0], c[0]), (a[1] + c[1]) / 2]; };
      const tS = bord(sud), tN = bord(nord), cx = W / 2;
      // toit à deux versants
      const r0 = cx - 11.6, r1 = cx + 11.6, f = 47, ar = -1, yb = 14.9, yt = 23.6, c2 = mele(ardoise, BLANC, .18);
      u.quad([r0 - .6, yb, -f], [r0 - .6, yb, ar], [cx, yt, ar], [cx, yt, -f], [ardoise, ardoise, c2, c2]); u.quad([r1 + .6, yb, ar], [r1 + .6, yb, -f], [cx, yt, -f], [cx, yt, ar], [ardoise, ardoise, c2, c2]); u.tri([r1, yb, -f], [r0, yb, -f], [cx, yt, -f], gris); u.boite(cx - .2, yt - .15, -f, cx + .2, yt + .2, ar, pale);
      // pignon central
      const hp = 20.6, pic = 26.6; bloc(pi, -.1, 0, -1.4, W + .1, hp, 0, gris, 4);
      { const i = pi.s(0, hp, 0, 0, 0, 1, gris, 0, 5); pi.s(W, hp, 0, 0, 0, 1, gris, W / 4, 5); pi.s(cx, pic, 0, 0, 0, 1, gris, cx / 4, 6.6); pi.I.push(i, i + 1, i + 2); const j = pi.s(W, hp, -1.4, 0, 0, -1, gris); pi.s(0, hp, -1.4, 0, 0, -1, gris); pi.s(cx, pic, -1.4, 0, 0, -1, gris); pi.I.push(j, j + 1, j + 2); }
      const pente = Math.atan2(pic - hp, cx), lg = Math.hypot(pic - hp, cx) + .9; for (const s of [1, -1]) { u.empile(cx, pic + .15, -.6, 0, 1, 1, 1, 0, s > 0 ? -pente : Math.PI + pente); s > 0 ? u.boite(0, -.32, -1.1, lg, .3, 1.1, fonce(ardoise, .86)) : u.boite(0, -.3, -1.1, lg, .32, 1.1, fonce(ardoise, .86)); u.depile(); }
      croix(u, cx, pic + .35, -.5, 2.9, or, pale);
      // grande fenêtre, demi-lune, petites fenêtres
      u.arche(cx, 22.4, 0, .95, 1.4, .22, 12, pale); demiDisque(u, cx, 22.4, .06, .95, teinte("#6fbdf0"));
      u.arche(cx, 16.6, 0, 3, 3.75, .4, 16, pale, { alterne: true }); for (const s of [-1, 1]) u.boite(cx + s * 3.38 - .4, 8.6, 0, cx + s * 3.38 + .4, 16.6, .4, pale);
      dk.panneau(cx - 1.75, 10.9, .1, 3.5, 7, BLANC, uvDeco("arcVitrail")); u.arche(cx, 16.15, .05, 1.5, 2, .25, 14, pale);
      for (const x of [1.15, W - 1.15]) { dk.panneau(x - .7, 13.4, .08, 1.4, 4, BLANC, uvDeco("arcFonce")); dk.panneau(x - .62, 9.1, .08, 1.24, 2.6, BLANC, uvDeco("verreNoir")); }
      // portail : trois anneaux et l'inscription
      const yp = 5.6; for (const [a, z, p, c] of [[2, 2.6, .25, pale], [2.6, 3.4, .42, fonce(pale, .9)], [3.4, 4.5, .62, pale]]) u.arche(cx, yp, 0, a, z, p, 18, c); for (const s of [-1, 1]) { u.boite(cx + s * 3.95 - .55, 2.3, 0, cx + s * 3.95 + .55, yp, .62, pale); u.cyl(cx + s * 2.95, 2.3, .3, .24, .24, yp - 2.3, 10, pale); }
      A.ens.panneau(cx - 4.5, yp, .645, 9, 4.5, BLANC, Enseignes.dessine(512, 256, (g) => { const t = "N·DAME·DU·PERPÉTUEL·SECOURS", r = 224, a0 = Math.PI - .12, a1 = .12; g.font = "400 34px " + POLICE; g.textAlign = "center"; g.textBaseline = "middle"; for (let i = 0; i < t.length; i++) { const a = melange(a0, a1, (i + .5) / t.length); g.save(); g.translate(256 + Math.cos(a) * r, 256 - Math.sin(a) * r); g.rotate(Math.PI / 2 - a); g.lineWidth = 7; g.strokeStyle = "#57508a"; g.strokeText(t[i], 0, 0); g.fillStyle = "#ffe27a"; g.fillText(t[i], 0, 0); g.restore(); } }));
      dk.panneau(cx - 1.9, 2.4, .08, 3.8, 3.4, BLANC, uvDeco("porteEglise")); demiDisque(u, cx, yp + .1, .09, 1.95, teinte("#3f9fe8")); u.boite(cx - 2, yp - .1, .05, cx + 2, yp + .12, .3, nuit);
      for (const x of [1.15, W - 1.15]) { dk.panneau(x - .7, 2.4, .08, 1.4, 3, BLANC, uvDeco("porteEglise")); demiDisque(u, x, 5.4, .09, .7, teinte("#3f9fe8")); u.arche(x, 5.4, 0, .72, 1.1, .3, 10, pale); }
      // les tours
      const tour = (t, clocher) => {
        const [x0, x1, z1] = t, z0 = z1 - 8.2, w = x1 - x0, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, ht = 22.8;
        bloc(pi, x0, 0, z0, x1, ht, z1, gris, 4); u.boite(x0 - .25, 0, z0, x1 + .25, 2.9, z1 + .25, pale);
        const face = (x, z, ry, lw) => { for (const q of [u, dk, pi]) q.empile(x, 0, z, ry); const k = lw / 2; for (const s of [0, lw - 1.25]) u.boite(s, 2.9, 0, s + 1.25, 17.2, .42, pale);
          u.arche(k, 17, 0, k - 1.5, k - .75, .42, 14, pale, { alterne: true }); demiDisque(u, k, 18, .08, 1.35, teinte("#4f86c9")); u.boite(k - 1.5, 17.8, .05, k + 1.5, 18, .25, pale);
          for (const [y, h, nom] of [[14.1, 3.5, "verreNoir"], [9.9, 2.7, "verreNoir"], [4.1, 3.6, "arcFonce"]]) for (const s of [-.98, .98]) { dk.panneau(k + s - .62, y, .08, 1.24, h, BLANC, uvDeco(nom)); u.boite(k + s - .75, y - .25, 0, k + s + .75, y, .25, pale); } for (const s of [-.98, .98]) u.boite(k + s - .55, 12.9, 0, k + s + .55, 13.6, .1, fonce(gris, .72));
          for (const q of [u, dk, pi]) q.depile(); };
        face(x0, z1, 0, w); clocher ? face(x0, z0, -Math.PI / 2, z1 - z0) : face(x1, z1, Math.PI / 2, z1 - z0); if (!clocher) dk.panneau(x0 + w / 2 - 1.1, .15, z1 + .27, 2.2, 2.3, BLANC, uvDeco("porteEglise")); else dk.panneau(x0 + w / 2 - 1.3, .15, z1 + .27, 2.6, 2.4, BLANC, uvDeco("porteEglise"));
        u.boite(x0 - .45, ht, z0 - .45, x1 + .45, ht + .7, z1 + .45, fonce(ardoise, .82), { haut: ardoise });
        const g = .75, a0 = x0 + g, a1 = x1 - g, b0 = z0 + g, b1 = z1 - g, y1 = ht + .7; u.boite(a0, y1, b0, a1, y1 + 2.9, b1, cuivre, { bas: fonce(cuivre, .8) });
        for (const [x, z, ry, l] of [[a0, b1, 0, a1 - a0], [a1, b1, Math.PI / 2, b1 - b0], [a0, b0, -Math.PI / 2, b1 - b0]]) { u.empile(x, y1, z, ry); const n = 6, p = l / n; for (let i = 0; i < n; i++) { u.boite(p * (i + .5) - p * .3, .35, 0, p * (i + .5) + p * .3, 1.8, .06, fonce(cuivre, .62)); demiDisque(u, p * (i + .5), 1.8, .06, p * .3, fonce(cuivre, .62)); } u.depile(); }
        u.boite(a0 - .35, y1 + 2.9, b0 - .35, a1 + .35, y1 + 3.4, b1 + .35, fonce(ardoise, .9), { haut: ardoise });
        const y2 = y1 + 3.4;
        if (!clocher) { const rr = (a1 - a0) * .74; u.empile(xm, 0, zm, Math.PI / 4); u.tour(0, y2, 0, [[rr, 0, ardoise], [rr * .62, 2.3, mele(ardoise, BLANC, .2)], [0, 2.35]], 4, ardoise); u.depile(); u.boite(xm - .9, y2 + 2.3, zm - .9, xm + .9, y2 + 2.6, zm + .9, fonce(ardoise, .8)); return; }
        const e = 1.15, h = 4.6; for (const x of [a0 + .2, a1 - .2 - e]) for (const z of [b0 + .2, b1 - .2 - e]) { u.boite(x, y2, z, x + e, y2 + h, z + e, cuivre, { bas: fonce(cuivre, .85) }); u.boite(x - .15, y2 + h - 1.1, z - .15, x + e + .15, y2 + h - .8, z + e + .15, pale); }
        const lx = a1 - a0 - .4 - 2 * e, lz = b1 - b0 - .4 - 2 * e; for (const z of [b1 - .55, b0 + .25]) u.arche(xm, y2 + h - lx / 2 - .1, z, lx / 2 - .15, lx / 2 + .8, .3, 12, cuivre); for (const x of [a1 - .55, a0 + .25]) { u.empile(x, 0, zm, Math.PI / 2); u.arche(0, y2 + h - lz / 2 - .1, 0, lz / 2 - .15, lz / 2 + .8, .3, 12, cuivre); u.depile(); }
        u.tour(xm, y2 + 1.3, zm, [[1.25, 0], [1.2, .25], [.85, .9], [.7, 1.7], [0, 2.05]], 16, or, { lisse: true }); u.boite(xm - .08, y2 + 3.2, zm - .08, xm + .08, y2 + h, zm + .08, nuit);
        u.boite(a0 - .25, y2 + h, b0 - .25, a1 + .25, y2 + h + .7, b1 + .25, fonce(ardoise, .86), { haut: ardoise });
        u.empile(xm, 0, zm, Math.PI / 8); u.tour(0, y2 + h + .7, 0, [[3.3, 0, fonce(ardoise, .95)], [2.35, 1.3, ardoise], [.12, 9.8, mele(ardoise, BLANC, .35)]], 8, ardoise); u.depile(); u.boule(xm, y2 + h + 10.6, zm, .34, .34, .34, or); croix(u, xm, y2 + h + 10.7, zm, 2.3, nuit, nuit);
      };
      tour(tS, true); tour(tN, false);
      // bannières bleues
      const uv = Enseignes.dessine(110, 350, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, "#1f86e0"); d.addColorStop(1, "#37b4f5"); g.fillStyle = d; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h * .57); g.rotate(-Math.PI / 2); texteAjuste(g, "PARADOXE", 0, 16, 255, 52, { col: "#fff" }); texteAjuste(g, "THÉÂTRE", -62, -22, 130, 26, { col: "#dff2ff" }); g.restore(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2, 14); g.lineTo(w / 2 + 13, 52); g.lineTo(w / 2 + 13, 74); g.lineTo(w / 2 - 13, 74); g.lineTo(w / 2 - 13, 52); g.fill(); });
      for (const [x, z] of [[tS[1] - .65, tS[2]], [tN[0] + .65, tN[2]]]) { u.boite(x - .95, 11.2, z, x + .95, 11.35, z + .75, N); A.ens.panneau(x - .85, 5.7, z + .6, 1.7, 5.45, BLANC, uv); }
      // le grand escalier
      const ez = 5.2, x0 = -.9, x1 = W + .9, n = 9, marche = teinte("#d6cfdd"); u.boite(.1, 0, 0, W - .1, 2.38, 1.6, marche);
      for (let i = 0; i < n; i++) { const z = 1.6 + (i * (ez - 1.6)) / n; u.boite(z < 2.4 ? .1 : x0, 0, z, z < 2.4 ? W - .1 : x1, 2.38 - ((i + 1) * 2.25) / (n + .4), z + (ez - 1.6) / n, i % 2 ? marche : mele(marche, BLANC, .35)); }
      for (const x of [x0 + .25, cx - 2.3, cx + 2.3, x1 - .25]) { A.grille.quad([x, 2.4, 1.5], [x, .2, ez], [x, 1.25, ez], [x, 3.45, 1.5], N, [0, 0, 4, 1]); u.boite(x - .05, 0, ez - .1, x + .05, 1.3, ez, N); }
      // l'escalier est solide
      const c0 = [o[0] + X[0] * x0 + nx * ez, o[1] + X[1] * x0 + nz * ez], c1 = [o[0] + X[0] * x1 + nx * ez, o[1] + X[1] * x1 + nz * ez], d0 = [o[0] + X[0] * x0, o[1] + X[1] * x0], d1 = [o[0] + X[0] * x1, o[1] + X[1] * x1];
      murs.push([...c0, ...c1], [...c0, ...d0], [...c1, ...d1]);
    });
  }
  function demiDisque(f, cx, cy, z, r, col, n = 12) { const i0 = f.s(cx, cy, z, 0, 0, 1, mele(col, BLANC, .35)); for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI; f.s(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z, 0, 0, 1, col); } for (let i = 1; i <= n; i++) f.I.push(i0, i0 + i, i0 + i + 1); }
  function croix(f, x, y, z, h, col, socle) { f.boite(x - .5, y - .3, z - .5, x + .5, y + .25, z + .5, socle); f.boite(x - .17, y + .2, z - .17, x + .17, y + h, z + .17, col); f.boite(x - h * .29, y + h * .56, z - .16, x + h * .29, y + h * .56 + .34, z + .16, col); }

  // ================================================================= MOBILIER
  function lampadaire(s, lat) { // les trois globes jaunes de la rue Monk
    auBord(s, lat, HT, (A) => { const u = A.uni, g = teinte("#ffe9a0"), h = teinte("#fffbe6"); u.cyl(0, 0, 0, .3, .2, .5, 8, N); u.cyl(0, .5, 0, .11, .08, 3.9, 8, N); for (const [x, y, z] of [[0, 5.05, 0], [.72, 4.6, .1], [-.72, 4.6, .1]]) { u.tige([0, 4.2, 0], [x, y - .34, z], .045, 5, N); u.cyl(x, y - .42, z, .12, .18, .12, 8, N); u.boule(x, y, z, .32, .32, .32, g, h, 10, 7); } });
    poteau(s, lat, .2);
  }
  function feux(s, lat, versNord) {
    auBord(s, lat, HT, (A) => { const u = A.uni; u.cyl(0, 0, 0, .22, .16, .4, 8, N); u.cyl(0, .4, 0, .09, .08, 3.9, 8, N); }, 0);
    const p = Trajet.point(s, lat), u = ch.f("uni", s); u.empile(p.x, HT, p.z, p.cap + (versNord ? Math.PI : 0)); u.boite(-.24, 2.75, .08, .24, 4.25, .5, teinte("#ffc72b")); for (const [y, c] of [[3.95, "#5a2430"], [3.5, "#5c4a22"], [3.05, "#2fe07a"]]) { u.disque(0, 0, 0, 0, 3, N); u.empile(0, y, .505, 0, 1, 1, 1, Math.PI / 2); u.disque(0, 0, 0, .165, 12, teinte(c)); u.depile(); } u.depile();
    poteau(s, lat, .2);
  }
  function banc(s, lat, t = 0) { auBord(s, lat, HT, (A) => { const u = A.uni, b = teinte("#d98a4a"); for (const x of [-.75, .67]) u.boite(x, 0, -.22, x + .08, .46, .25, N); u.boite(-.9, .44, -.25, .9, .54, .28, b); u.boite(-.9, .6, -.3, .9, 1, -.2, b); }, t); carre(s - .9, s + .9, lat - .3, lat + .3); }
  function poubelle(s, lat) { auBord(s, lat, HT, (A) => { A.uni.cyl(0, 0, 0, .3, .34, .95, 10, teinte("#2f9f78")); A.uni.cyl(0, .95, 0, .37, .3, .12, 10, N); }); poteau(s, lat, .35); }
  function borneFontaine(s, lat) { auBord(s, lat, HT, (A) => { const u = A.uni, r = teinte("#ff4a3d"); u.cyl(0, 0, 0, .2, .17, .62, 10, r); u.boule(0, .64, 0, .18, .16, .18, r); u.boite(-.3, .36, -.07, .3, .5, .07, teinte("#ffd34d")); }); poteau(s, lat, .22); }
  function jardiniere(s, lat, R) {
    auBord(s, lat, HT, (A) => { const u = A.uni; u.cyl(0, 0, 0, .42, .6, .72, 8, N); u.boule(0, .85, 0, .62, .42, .62, teinte("#5fb83a"), teinte("#b4f04a"), 8, 6); for (let i = 0; i < 9; i++) { const a = R() * TAU, r = .2 + R() * .42; u.boule(Math.cos(a) * r, 1.02 + R() * .3, Math.sin(a) * r, .13, .13, .13, teinte(["#b45cf0", "#ff5fa0", "#ffd34d", "#ff8a3c"][i % 4]), undefined, 6, 4); } });
    poteau(s, lat, .55);
  }
  function arret(s, lat, nom) { // arrêt de la 36
    auBord(s, lat, HT, (A) => { const u = A.uni; u.cyl(0, 0, 0, .06, .06, 3.1, 6, N); const uv = uvArret || (uvArret = Enseignes.dessine(120, 160, (g, w, h) => { g.fillStyle = ENCRE; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.fillRect(5, 5, w - 10, h - 10); g.fillStyle = "#1c9be6"; g.fillRect(5, 5, w - 10, 62); texteAjuste(g, "BUS", w / 2, 37, 90, 44, {}); texteAjuste(g, "36", w / 2, 112, 100, 76, { col: "#1c6fc0" }); }));
      for (const r of [Math.PI / 2, -Math.PI / 2]) { A.ens.empile(0, 2.15, 0, r); A.ens.panneau(-.36, 0, .04, .72, .96, BLANC, uv); A.ens.depile(); } });
    poteau(s, lat, .15);
  }
  let uvArret = null;
  function abribus(s, lat) {
    auBord(s, lat, HT, (A) => { const u = A.uni, v = teinte("#bfe6fb"); for (const x of [-1.7, 1.62]) u.boite(x, 0, -.6, x + .08, 2.5, -.5, N); for (const x of [-1.7, 1.62]) u.boite(x, 0, .45, x + .08, 2.5, .55, N); u.boite(-1.9, 2.5, -.8, 1.9, 2.66, .8, teinte("#1c9be6")); u.boite(-1.62, .3, -.57, 1.62, 2.3, -.53, v); u.boite(-1.2, .45, -.5, 1.2, .54, -.05, teinte("#d98a4a")); });
    carre(s - 1.8, s + 1.8, lat - .75 * Math.sign(lat), lat + .75 * Math.sign(lat));
  }
  // ---------------------------------------------------- BIXI
  // Le vélo classique : gros cadre d'alu en courbe, support noir en avant, garde-boue d'alu, réflecteurs rouges. Avant = +z.
  function veloBixi(u) {
    const alu = teinte("#c5cad4"), aluC = teinte("#e6e9ef"), aluF = teinte("#9299a6"), noir = teinte("#24262f"), rouge = teinte("#e8322c"), r = .33, zf = .52, zr = -.56;
    u.roue(0, r, zf, r, .055, noir, aluC, 12); u.roue(0, r, zr, r, .055, noir, aluC, 12);
    const cadre = [[0, 1.0, .34], [0, .74, .28], [0, .5, .16], [0, .34, -.02], [0, .38, -.18], [0, .62, -.25], [0, .92, -.29]];
    for (let i = 0; i < cadre.length - 1; i++) u.tige(cadre[i], cadre[i + 1], i ? .068 : .045, 8, alu);
    for (const x of [-.045, .045]) { u.tige([x, .76, .29], [x, r, zf], .022, 5, aluF); u.tige([x, .36, -.06], [x, r, zr], .022, 5, aluF); u.tige([x, .84, -.27], [x, r, zr], .018, 5, aluF); }
    u.bombe(.075, .33, -.3, .04, .15, .62, .03, alu);
    for (const x of [-.13, .13]) u.boite(x - .04, .29, -.05, x + .04, .32, .05, noir);
    for (const [z, a0, a1] of [[zf, 1.05, 2.75], [zr, .22, 1.95]]) {
      u.empile(0, r, z, Math.PI / 2); u.arche(0, 0, -.045, .355, .38, .09, 7, aluC, { a0, a1 }); u.depile();
      u.empile(0, r, z, -Math.PI / 2); u.arche(0, 0, -.045, .355, .38, .09, 7, aluC, { a0: Math.PI - a1, a1: Math.PI - a0 }); u.depile();
    }
    u.boite(-.045, .4, zr - .41, .045, .48, zr - .36, rouge);
    for (const x of [-.052, .052]) u.boite(x - .006, .5, zr - .3, x + .006, .62, zr - .12, rouge);
    for (const x of [-.17, .17]) u.boite(x - .02, .94, .34, x + .02, .97, .77, noir);
    u.boite(-.19, .94, .73, .19, 1.03, .77, noir); u.boite(-.19, .94, .34, .19, .97, .38, noir); u.boite(-.02, .94, .38, .02, .96, .73, noir);
    for (const x of [-.12, .12]) u.tige([x, .94, .7], [x * .4, .56, zf - .03], .014, 4, noir);
    u.boite(-.06, .97, .77, .06, 1.01, .785, teinte("#f4f4f8"));
    u.tige([0, 1.0, .34], [0, 1.13, .27], .028, 6, noir); u.tige([-.3, 1.13, .24], [.3, 1.13, .24], .02, 6, noir);
    for (const x of [-.3, .3]) u.tige([x * .75, 1.13, .24], [x, 1.13, .24], .032, 6, noir);
    u.tige([0, .92, -.29], [0, 1.0, -.31], .03, 6, aluF); u.bombe(0, 1.03, -.33, .17, .07, .27, .03, noir);
  }
  // Station dans la voie de stationnement : plateforme grise, borne à panneaux solaires, points d'ancrage.
  function stationBixi(s0, n, c, vides) {
    const pas = .95, sA = s0 + .95, sB = sA + (n - 1) * pas, deb = s0 - .5, fin = sB + .55, gris = teinte("#4b5062"), grisC = teinte("#7c8296"), N2 = teinte("#262833");
    auBord((deb + fin) / 2, c * 5.2, 0, (A) => { const u = A.uni, h = (fin - deb) / 2; u.boite(-h, 0, -1.15, h, .1, 1.15, teinte("#6f7488"), { haut: teinte("#8d92a5") }); for (let x = -h + .15; x < h - .3; x += .6) u.boite(x, .1, 1.06, x + .3, .106, 1.13, teinte("#ffd34d")); });
    auBord(s0, c * 5.3, .1, (A) => {
      const u = A.uni; u.boite(-.24, 0, -.3, .24, 1.9, .3, gris, { haut: grisC }); u.boite(-.19, 1.02, -.33, .19, 1.52, -.3, teinte("#3d8fd0")); u.boite(-.12, .7, -.32, .12, .86, -.3, N2);
      u.tige([0, 1.9, 0], [0, 2.5, 0], .05, 6, gris);
      for (const k of [-1, 1]) { u.empile(0, 2.5, k * .37, 0, 1, 1, 1, k * .3); u.boite(-.42, -.025, -.35, .42, .025, .35, teinte("#1b2235"), { haut: teinte("#2b3d6e") }); u.depile(); }
    });
    poteau(s0, c * 5.3, .35);
    for (let i = 0; i < n; i++) {
      const q = sA + i * pas;
      auBord(q, c * 6.05, .1, (A) => { const u = A.uni; u.boite(-.065, 0, -.07, .065, .72, .07, gris); u.tige([0, .7, 0], [0, .9, -.17], .055, 6, gris); u.bombe(0, .93, -.23, .14, .12, .16, .04, N2); u.boite(-.03, .55, -.075, .03, .62, -.07, teinte("#3fd06a")); }, Math.PI);
      if (!vides.includes(i)) auBord(q, c * 5.12, .1, (A) => veloBixi(A.uni), Math.PI);
    }
    carre(deb, fin, c > 0 ? 3.95 : -6.45, c > 0 ? 6.45 : -3.95);
  }
  // ---------------------------------------------------- le coin De Biencourt
  // Avancée de trottoir dans la voie de stationnement, plantée de grandes graminées dorées.
  function saillie(s0, s1, c, R) {
    const L = s1 - s0, bord = teinte("#e6dac4"), terre = teinte("#6e5037");
    auBord((s0 + s1) / 2, c * 5.42, 0, (A) => {
      const u = A.uni, h = L / 2; u.boite(-h, 0, -1.08, h, HT + .02, 1.08, bord, { haut: mele(bord, BLANC, .3) }); u.boite(-h + .14, HT, -.94, h - .14, HT + .05, .94, terre);
      for (let x = -h + .4; x < h - .3; x += .5) for (const z of [-.55, .05, .62]) { const t = 1.15 + R() * .5, xx = x + (R() - .5) * .25, zz = z + (R() - .5) * .2; u.tour(xx, HT + .04, zz, [[.05, 0, teinte("#58773a")], [.27, .22, teinte("#7b8d3c")], [.22, t * .55, teinte("#c2a659")], [.1, t * .9, teinte("#ead07e")], [0, t, teinte("#f6e09a")]], 6, teinte("#c2a659"), { lisse: true }); }
    });
    carre(s0, s1, c * 4.3, c * 6.5);
  }
  function tablePique(s, lat) { auBord(s, lat, HT, (A) => { const u = A.uni, b = teinte("#c98a4e"), d = teinte("#a9703c"); u.boite(-.4, .72, -.95, .4, .78, .95, b); for (const x of [-.66, .66]) u.boite(x - .14, .42, -.95, x + .14, .47, .95, b); for (const z of [-.7, .7]) for (const k of [-1, 1]) u.tige([k * .1, .74, z], [k * .7, 0, z], .04, 5, d); }); carre(s - .8, s + .8, lat - 1, lat + 1); }
  function chaiseLongue(s, lat, col) { auBord(s, lat, HT, (A) => { const u = A.uni, c = teinte(col); u.boite(-.34, 0, -.9, -.26, .32, .9, fonce(c, .8)); u.boite(.26, 0, -.9, .34, .32, .9, fonce(c, .8)); u.boite(-.34, .3, -.15, .34, .36, .9, c); u.empile(0, .33, -.15, 0, 1, 1, 1, -.85); u.boite(-.34, 0, -.95, .34, .06, 0, c); u.depile(); }); carre(s - .4, s + .4, lat - .95, lat + .95); }
  function potelet(s, lat) { auBord(s, lat, HT, (A) => { A.uni.cyl(0, 0, 0, .09, .08, .9, 8, N); A.uni.boule(0, .9, 0, .085, .06, .085, N); A.uni.boite(-.095, .62, -.095, .095, .68, .095, teinte("#ffd34d")); }); poteau(s, lat, .12); }
  function coinBiencourt(R) {
    saillie(99.2, 115.6, -1, R); saillie(124.6, 129.7, -1, R);
    tablePique(106.3, -14.6); tablePique(106.3, -20.6); chaiseLongue(110.9, -13.4, "#2fb6c8"); chaiseLongue(110.9, -19.1, "#ff7aa8");
    for (const s of [112.7, 114.1, 115.5]) potelet(s, -10.9);
    // plaques podotactiles au bout des passages
    for (const [a, b] of [[113.1, 114.3], [126.3, 127.5]]) for (const c of [1, -1]) dalle(ch.f("uni", a), a, b, c > 0 ? 6.72 : -7.32, c > 0 ? 7.32 : -6.72, HT + .006, teinte("#b5483a"));
    // le nom de la rue peint sur les pavés (sa propre texture, mélangée en transparence pour rester lisible de loin)
    const [cv, g] = toile(512, 256); texteAjuste(g, "RUE DE", 256, 68, 300, 104, { col: "#ffffff" }); texteAjuste(g, "BIENCOURT", 256, 188, 490, 104, { col: "#ffffff" });
    PEINTURES.push({ cv, pts: [P(117.6, -13.4, .004), P(123.0, -13.4, .004), P(123.0, -16.1, .004), P(117.6, -16.1, .004)] });
  }
  // ---------------------------------------------------- la petite place de la caisse
  function placeCaisse(R) {
    cloture(155.4, 162.8, -12.6);
    for (let i = 0; i < 6; i++) { const s = 156.1 + i * 1.2, p = P(s, -13.3), u = ch.f("uni", s); u.boule(p[0], HT + .3, p[2], .5 + R() * .15, .42, .45, teinte("#3f8f3a"), teinte("#8fd65a"), 8, 6); }
    const uv = signesCaisse().banniere;
    auBord(157.1, -14.4, HT, (A) => {
      const u = A.uni; u.cyl(0, 0, 0, .09, .07, 6.4, 8, N); u.boule(0, 6.45, 0, .1, .1, .1, N); for (const y of [3.2, 6.0]) u.boite(-.03, y, 0, .03, y + .06, .95, N);
      A.ens.empile(0, 0, 0, Math.PI / 2); A.ens.panneau(-.9, 3.25, .02, .72, 2.8, BLANC, uv); A.ens.depile();
      A.ens.empile(0, 0, 0, -Math.PI / 2); A.ens.panneau(.18, 3.25, .02, .72, 2.8, BLANC, uv); A.ens.depile();
    });
    poteau(157.1, -14.4, .12);
    lampadaire(161.4, -14.6);
    banc(164.6, -8.95); banc(168.3, -8.95);
  }
  // ---------------------------------------------------- les ruelles
  // Est-ce qu'un point est dans une bâtisse? (pour placer les affaires contre les murs)
  function dedans(x, z, s) {
    for (const b of CARTE.batiments) {
      if (Math.abs(b.s - s) > 45) continue;
      const t = b.pt; let c = false;
      for (let i = 0, j = t.length - 2; i < t.length; j = i, i += 2) { const xi = t[i], zi = t[i + 1], xj = t[j], zj = t[j + 1]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; }
      if (c) return true;
    }
    return false;
  }
  const bord = (s, lat, sens, max) => { for (let d = 0; d <= max; d += .1) { const p = P(s + sens * d, lat); if (dedans(p[0], p[2], s)) return s + sens * Math.max(0, d - .1); } return s + sens * max; };
  function bac(s, lat, col, cv) { auBord(s, lat, 0, (A) => { const u = A.uni; u.boite(-.29, .1, -.33, .29, .98, .33, col, { haut: cv }); u.boite(-.31, .97, -.38, .31, 1.04, .36, cv); u.boite(-.25, .98, -.43, .25, 1.0, -.37, cv); for (const x of [-.24, .24]) u.roue(x, .1, -.28, .1, .06, N, teinte("#5d6275"), 8); }); poteau(s, lat, .38); }
  function poteauBois(s, lat, h, transfo) { // poteau d'électricité en bois, avec sa traverse pis ses isolateurs
    const p = Trajet.point(s, lat), u = ch.f("uni", s), b = teinte("#7a5d45"), bc = teinte("#9c7b5c");
    u.empile(p.x, 0, p.z, p.cap); u.cyl(0, -.1, 0, .17, .12, h + .1, 8, b); u.boite(-.07, h - 1.05, -1.15, .07, h - .9, 1.15, bc);
    for (const z of [-1, -.35, .35, 1]) u.cyl(0, h - .9, z, .045, .035, .2, 6, teinte("#e6edf5"));
    if (transfo) { u.cyl(-.38, h - 3.3, 0, .28, .28, 1.05, 10, teinte("#8d93a6")); u.cyl(-.38, h - 2.25, 0, .3, .26, .08, 10, teinte("#6c7286")); }
    u.depile(); poteau(s, lat, .22);
  }
  function fil(a, b, creux, r = .018) { const s = Trajet.projette(a[0], a[2]).s, u = ch.f("uni", s), n = 5, c = teinte("#2b2d38"); let q = a; for (let i = 1; i <= n; i++) { const t = i / n, w = [melange(a[0], b[0], t), melange(a[1], b[1], t) - creux * 4 * t * (1 - t), melange(a[2], b[2], t)]; u.tige(q, w, r, 3, c); q = w; } }
  function porteRuelle(s0, s1, lat, R) { // clôture de bois avec une porte au milieu
    const L = s1 - s0, b = teinte(["#a7795a", "#8f9d86", "#b38a62", "#7f8fa6"][(R() * 4) | 0]), n = Math.max(4, Math.round(L / .16)), pl = L / n;
    auBord((s0 + s1) / 2, lat, 0, (A) => {
      const u = A.uni, h = 1.9, gw = Math.min(2.6, L * .5);
      for (const y of [.3, 1.5]) u.boite(-L / 2, y, -.12, L / 2, y + .1, -.05, fonce(b, .72));
      for (let i = 0; i < n; i++) { const x = -L / 2 + i * pl, p = Math.abs(x + pl / 2) < gw / 2; u.boite(x + .012, 0, -.05, x + pl - .012, h + (p ? .12 : 0) + (i % 2) * .04, .03, fonce(p ? mele(b, BLANC, .14) : b, .88 + R() * .18)); }
      for (const y of [.25, 1.55]) u.boite(-gw / 2, y, .03, gw / 2, y + .12, .08, fonce(b, .7));
      u.tige([-gw / 2 + .12, .37, .07], [gw / 2 - .12, 1.55, .07], .05, 4, fonce(b, .7)); u.boite(-.04, .9, .03, .04, 1.2, .1, N);
      for (const x of [-L / 2, L / 2]) u.boite(x - .08, 0, -.12, x + .08, h + .25, .06, fonce(b, .62));
      const x0 = gw / 2 + .2; if (x0 + 1.2 < L / 2) { u.boite(x0, 0, .05, x0 + 1.2, .45, .45, teinte("#a8724c")); for (let k = 0; k < 6; k++) u.boule(x0 + .15 + k * .18, .55, .25, .12, .12, .12, teinte(["#ff5fa0", "#ffd34d", "#b45cf0", "#ff8a3c"][k % 4]), undefined, 6, 4); u.boule(x0 + .6, .5, .25, .55, .14, .18, teinte("#5fb83a"), undefined, 7, 4); }
    });
  }
  function entreeRuelle(o, R) {
    const [s, c, d] = o, sp = Math.abs(s - 152.7) < 1, graf = c < 0 && Math.abs(s - 295.3) < 1, G = sp ? 17 : 17.5;
    const lo = Math.max(bord(s, c * 13.1, -1, d + 3), s - d - .2), hi = sp ? 155.3 : Math.min(bord(s, c * 13.1, 1, d + 3), s + d + .2);
    // le poteau au coin, avec les fils qui partent au fond de la ruelle
    const sp1 = lo + .45, lp = c * 12.95; poteauBois(sp1, lp, 10.4, R() < .5);
    let l2 = null; for (const k of [33, 28, 24]) { const q = P(sp1, c * k); if (!dedans(q[0], q[2], sp1)) { l2 = c * k; break; } }
    if (l2) { poteauBois(sp1, l2, 10.2, false); for (const z of [-1, -.35, .35, 1]) fil(P(sp1 + z, lp, 9.68), P(sp1 + z, l2, 9.48), .5); }
    for (const e of [-1, 1]) { const w = bord(s, c * 15.5, e, d + 3); if (Math.abs(w - s) < d + 2.8) fil(P(sp1, lp, 9.3), P(w - e * .02, c * 15.5, 6.4), .35); }
    // les bacs : vert (récupération), brun (compost), noir (vidanges)
    const sb = graf ? lo + .55 : hi - .5, lb0 = graf ? 13.9 : 13.25;
    [["#2e9a4e", "#237a3c"], ["#6e4a2c", "#5a3a22"], ["#2b2d3a", "#1d1f2a"]].forEach(([a, b], i) => { if (R() < .85) bac(sb, c * (lb0 + i * .78), teinte(a), teinte(b)); });
    // la clôture pis sa porte, au fond
    const g0 = bord(s, c * G, -1, d + 4), g1 = sp ? 155.4 : bord(s, c * G, 1, d + 4);
    porteRuelle(g0 - .05, g1 + .05, c * G, R);
    if (sp) solide(149.6, c * G, 155.4, c * G); else solide(s - d - 4, c * G, s + d + 4, c * G);
  }
  function barriere(s0, s1, lat) { // barrière levante du stationnement
    const L = s1 - s0, sx = lat < 0 ? 1 : -1;
    auBord(s0 + .35, lat, 0, (A) => {
      const u = A.uni; u.boite(-.22, 0, -.22, .22, 1.1, .22, teinte("#ffcf2e"), { haut: N }); u.boite(-.18, .7, .2, .18, .95, .23, N);
      const n = Math.max(2, Math.round((L - .6) / .5)), p = (L - .6) / n;
      for (let i = 0; i < n; i++) { const a = sx * (.2 + i * p), b = sx * (.2 + (i + 1) * p); u.boite(Math.min(a, b), .92, -.05, Math.max(a, b), 1.03, .05, teinte(i % 2 ? "#ffffff" : "#e8322c")); }
      const xe = sx * (L - .5); u.boite(Math.min(xe, xe + sx * .1), 0, -.05, Math.max(xe, xe + sx * .1), .93, .05, N);
    });
    poteau(s0 + .35, lat, .3);
  }
  function bornesChaine(s0, s1, lat) { // petits poteaux avec une chaîne
    const n = Math.max(2, Math.round((s1 - s0) / 1.6) + 1); let prev = null;
    for (let i = 0; i < n; i++) { const s = melange(s0, s1, i / (n - 1)); auBord(s, lat, 0, (A) => { A.uni.cyl(0, 0, 0, .1, .09, .9, 8, N); A.uni.boule(0, .9, 0, .1, .07, .1, N); A.uni.boite(-.11, .55, -.11, .11, .62, .11, teinte("#ffd34d")); }); poteau(s, lat, .15); const p = P(s, lat, .78); if (prev) fil(prev, p, .22, .022); prev = p; }
  }
  function parcometre(s, lat) { auBord(s, lat, HT, (A) => { A.uni.boite(-.17, 0, -.13, .17, 1.45, .13, N); A.uni.boite(-.13, 1.05, .13, .13, 1.35, .15, teinte("#4fb4f0")); }); poteau(s, lat, .2); }
  function cloture(s0, s1, lat, col = N) { const n = Math.ceil((s1 - s0) / 6); for (let i = 0; i < n; i++) { const a = melange(s0, s1, i / n), b = melange(s0, s1, (i + 1) / n), p = P(a, lat, HT), q = P(b, lat, HT), L = b - a; ch.f("grille", a).quad(p, q, [q[0], HT + 1, q[2]], [p[0], HT + 1, p[2]], col, [0, 0, L, 1]); } solide(s0, lat, s1, lat); }
  // Les fameux « RUE BARRÉE » : ils ferment les rues de côté.
  // Clôture de bois entre deux bâtisses, pour pas se ramasser dans les cours
  function palissade(s0, s1, lat) {
    const R = hasard((s0 * 10) | 0), n = Math.max(3, Math.round((s1 - s0) / .3)), p = (s1 - s0) / n, b = teinte(["#d39a62", "#c98a58", "#8fb7a6", "#d8c2a0"][(R() * 4) | 0]);
    auBord((s0 + s1) / 2, lat, HT, (A) => { const u = A.uni, L = s1 - s0; for (const y of [.35, 1.35]) u.boite(-L / 2, y, -.12, L / 2, y + .12, -.04, fonce(b, .7)); for (let i = 0; i < n; i++) { const x = -L / 2 + i * p, h = 1.75 + R() * .12; u.boite(x + .015, -.15, -.04, x + p - .015, h, .05, fonce(b, .9 + R() * .16)); } });
    solide(s0 - .6, lat, s1 + .6, lat);
  }
  function treteau(A, panneau) {
    const uv = uvBarree || (uvBarree = Enseignes.dessine(300, 130, (g, w, h) => { g.fillStyle = ENCRE; g.fillRect(0, 0, w, h); g.fillStyle = "#ff7a1e"; g.fillRect(6, 6, w - 12, h - 12); texteAjuste(g, "RUE BARRÉE", w / 2, 42, 262, 56, { col: ENCRE }); g.fillStyle = ENCRE; g.beginPath(); g.moveTo(40, 84); g.lineTo(210, 84); g.lineTo(210, 70); g.lineTo(262, 94); g.lineTo(210, 118); g.lineTo(210, 104); g.lineTo(40, 104); g.fill(); }));
    const u = A.uni, o = teinte("#ff7a1e"), b = teinte("#ffffff"); for (const x of [-1.2, 1.1]) { u.boite(x, 0, -.35, x + .1, .1, .35, o); u.boite(x, 0, -.05, x + .1, 1.5, .05, o); } for (const y of [.55, 1.02]) for (let k = 0; k < 8; k++) { const x = -1.4 + k * .35; u.quad([x, y, .08], [x + .35, y, .08], [x + .35, y + .32, .08], [x, y + .32, .08], k % 2 ? b : o); u.quad([x + .35, y, -.06], [x, y, -.06], [x, y + .32, -.06], [x + .35, y + .32, -.06], k % 2 ? b : o); } for (const x of [-1.2, 1.15]) u.boule(x, 1.6, 0, .12, .12, .12, teinte("#ffd34d"), undefined, 8, 5); if (panneau) { A.ens.panneau(-1.05, 1.62, .06, 2.1, .95, BLANC, uv); u.boite(-1.05, 1.62, -.04, 1.05, 2.57, .04, o); }
  }
  function barree(s, lat, demi) {
    const c = Math.sign(lat), n = Math.max(1, Math.round(demi / 1.6));
    for (let i = 0; i < n; i++) auBord(s + (i - (n - 1) / 2) * 3.1, lat, 0, (A) => treteau(A, i === n >> 1));
    for (const e of [-1, 1]) { const p = P(s + e * (demi + .4), lat - c * .9); cones.push({ x: p[0], z: p[2] }); }
    solide(s - demi - 4, lat, s + demi + 4, lat);
  }
  let uvBarree = null;

  // Autos stationnées (solides)
  function auto(s, lat, col, type, inverse) {
    const p = Trajet.point(s, lat), u = ch.f("uni", s), c = teinte(col), v = teinte("#bfe6fb"), vs = teinte("#3d4a75"), L = type === 1 ? 4.5 : 4.1, l = 1.86, hc = type === 1 ? .95 : .78;
    u.empile(p.x, 0, p.z, p.cap + (inverse ? Math.PI : 0));
    u.bombe(0, .62, 0, l, .72, L, .26, fonce(c, .86), { haut: mele(c, BLANC, .12), n: 2 });
    const z0 = type === 1 ? -L / 2 + .25 : -L / 2 + .55, z1 = type === 1 ? .75 : .7;
    u.bombe(0, .98 + hc / 2 - .12, (z0 + z1) / 2, l - .26, hc, z1 - z0, .3, vs, { haut: c, n: 2 }); u.boite(-l / 2 + .3, .98 + hc - .2, z0 + .3, l / 2 - .3, .98 + hc - .05, z1 - .3, mele(c, BLANC, .15));
    for (const x of [-1, 1]) { u.quad(x > 0 ? [l / 2 - .115, 1.02, z1 - .35] : [-l / 2 + .115, 1.02, z0 + .35], x > 0 ? [l / 2 - .115, 1.02, z0 + .35] : [-l / 2 + .115, 1.02, z1 - .35], x > 0 ? [l / 2 - .135, .86 + hc - .08, z0 + .42] : [-l / 2 + .135, .86 + hc - .08, z1 - .5], x > 0 ? [l / 2 - .135, .86 + hc - .08, z1 - .5] : [-l / 2 + .135, .86 + hc - .08, z0 + .42], v); u.boite(x * .88 - .08, 1.0, .5, x * .88 + .08, 1.14, .68, c); }
    u.quad([-.64, 1.02, z1 + .012], [.64, 1.02, z1 + .012], [.58, .84 + hc - .1, z1 + .008], [-.58, .84 + hc - .1, z1 + .008], v); u.quad([.64, 1.02, z0 - .012], [-.64, 1.02, z0 - .012], [-.58, .84 + hc - .1, z0 - .008], [.58, .84 + hc - .1, z0 - .008], v);
    for (const x of [-.62, .62]) { u.boite(x - .2, .62, L / 2 - .06, x + .2, .82, L / 2 + .02, teinte("#fff6c8")); u.boite(x - .2, .66, -L / 2 - .02, x + .2, .84, -L / 2 + .06, teinte("#ff3b3b")); }
    u.boite(-.82, .3, L / 2 - .12, .82, .5, L / 2 + .05, N); u.boite(-.82, .3, -L / 2 - .05, .82, .5, -L / 2 + .12, N); u.boite(-.26, .52, -L / 2 - .035, .26, .68, -L / 2, teinte("#eef4ff"));
    for (const x of [-1, 1]) for (const z of [-L * .3, L * .31]) { u.empile(x * .8, .34, z, 0, 1, 1, 1, 0, -x * Math.PI / 2); u.tour(0, 0, 0, [[.34, -.12], [.34, .1], [.22, .15]], 10, N); u.tour(0, 0, 0, [[.22, .15], [0, .1]], 10, teinte("#e6ebf6")); u.depile(); }
    u.depile(); carre(s - L / 2, s + L / 2, lat - l / 2, lat + l / 2);
  }

  function mobilier() {
    const R = hasard(2026), feuille = (t, f) => { for (let i = 0; i < t.length; i += 2) { const q = Trajet.projette(t[i], t[i + 1]); f(q.s, q.lat); } };
    const pousse = (lat, m) => (Math.abs(lat) < m ? Math.sign(lat) * m : lat);
    // lampadaires : ceux de la carte, pis aux 34 m ailleurs
    const L = []; feuille(CARTE.lampes, (s, l) => L.push([s, pousse(l, 7.25)]));
    const ouv = (s, c, j = 1.4) => CARTE.ouvertures.some((o) => o[1] === c && Math.abs(o[0] - s) < o[2] + j);
    for (const c of [1, -1]) for (let s = c > 0 ? 24 : 41; s < 640; s += 34) { if (!ouv(s, c) && !L.some((v) => Math.sign(v[1]) === c && Math.abs(v[0] - s) < 17)) L.push([s, c * 7.25]); }
    for (const [s, l] of L) if (libreIci(s, l, .3)) lampadaire(s, l);
    for (const [s, c, n] of [[-8.6, 1, 0], [8.2, -1, 1], [8.2, 1, 0], [-8.6, -1, 1], [112.8, 1, 0], [115.2, -1, 1], [128, -1, 1], [128, 1, 0], [322.6, 1, 0], [341, -1, 1], [341, 1, 0], [322.6, -1, 1]]) feux(s, c * 7.15, !n);
    feuille(CARTE.bancs, (s, l) => libreIci(s, l, .3) && banc(s, l, 0)); for (const [s, l] of [[303, -8.2], [236, 8.4], [388, 8.3], [269, -9.4]]) banc(s, l);
    feuille(CARTE.poubelles, (s, l) => libreIci(s, l, .3) && poubelle(s, pousse(l, 7.6))); feuille(CARTE.bornes, (s, l) => libreIci(s, l, .3) && borneFontaine(s, pousse(l, 7.1)));
    for (const [nom, x, z] of CARTE.arrets) { const q = Trajet.projette(x, z); arret(q.s, pousse(q.lat, 7.1), nom); } abribus(-18, -9.2); abribus(312, 9.2 - 1.2);
    stationBixi(130.4, 7, -1, [2, 5]); stationBixi(56.5, 7, -1, [1, 4, 5]);
    coinBiencourt(R); placeCaisse(R);
    for (const [s, l] of [[17, 7.6], [17, -7.6], [106, -7.7], [319, 7.8], [345, 7.8], [346, -7.8], [319, -7.8], [221, -7.6], [251, -7.6], [402, -7.7], [427, 7.7], [455, -7.8]]) if (libreIci(s, l, .6)) jardiniere(s, l, R);
    for (let s = 30; s < 600; s += 27) for (const c of [1, -1]) if (!ouv(s, c, 2) && R() < .6 && libreIci(s + 5, c * 7.05, .3)) parcometre(s + 5, c * 7.05);
    // clôtures
    cloture(44, 66, -10.6); cloture(71, 103, -10.6); cloture(129, 146, 10.7); cloture(281, 292, -10.8, teinte("#8a5a3c"));
    cloture(120, 128, 15.6); // à côté de l'église
    for (const [a, z, l] of [[71.4, 73.8, 15], [257.2, 261.6, -19.6], [145.8, 148.6, 11.2], [424.6, 427, 11], [216.6, 218.6, -11.4], [257.4, 261.4, -12], [450.6, 453.8, -11.4], [555, 558.6, -11.4], [571.4, 575.8, -11.4]]) palissade(a, z, l);
    // terrasse en bois du café
    auBord(440.5, -8.5, HT, (A) => { const u = A.uni, b = teinte("#e0a060"), d = teinte("#c07f42"); for (const x of [-5.2, 5.05]) u.boite(x, 0, -1.1, x + .15, 1.15, 1.2, b); u.boite(-5.2, 0, 1.1, 5.2, 1.05, 1.25, b, { haut: d }); for (let i = 0; i < 9; i++) u.boite(-5.2 + i * 1.28, 0, 1.2, -5.04 + i * 1.28, 1.6, 1.34, d); for (let i = 0; i < 3; i++) { const x = -3.4 + i * 3.4; u.cyl(x, 0, 0, .06, .06, .75, 6, N); u.cyl(x, .75, 0, .5, .5, .07, 12, teinte("#39b5c4")); u.cyl(x, .8, 0, .05, .05, 1.7, 6, N); u.tour(x, 2.2, 0, [[1.35, 0, teinte(i % 2 ? "#ffd34d" : "#ff6f61")], [0, .6, teinte("#fff")]], 8, N); } }); carre(435.2, 445.8, -9.7, -7.2);
    // pergola du jardin de l'église
    { const p = P(133, 21, HT), u = ch.f("uni", 133), b = teinte("#c9793a"); u.empile(p[0], HT, p[2], Trajet.point(133).cap); for (const x of [-2.4, 2.2]) for (const z of [-3, 2.8]) u.boite(x, 0, z, x + .2, 2.7, z + .2, b); for (let i = 0; i < 8; i++) u.boite(-2.9, 2.7, -3.2 + i * .88, 2.9, 2.85, -3 + i * .88, fonce(b, .9 + (i % 2) * .12)); u.boite(-2.2, 0, -2.8, 2.2, .18, 2.8, teinte("#e0a868")); u.depile(); }
    // rues barrées
    // Rues de côté : barrées. Ruelles : bacs, poteaux pis une clôture. Stationnement : barrière. Entrées : chaîne.
    for (const o of CARTE.ouvertures) {
      const [s, c, d, nom] = o; if (s > 600) continue;
      if (RUE(o)) { // les tréteaux, pis un mur invisible qui va jusqu'aux bâtisses de chaque bord
        barree(s, c * 21, 6.6);
        const g0 = bord(s, c * 21, -1, 14), g1 = bord(s, c * 21, 1, 14);
        solide(g0 > s - 13.9 ? Math.min(s - 10.6, g0 - .4) : s - 10.6, c * 21, g1 < s + 13.9 ? Math.max(s + 10.6, g1 + .4) : s + 10.6, c * 21);
      }
      else if (nom === "ruelle") entreeRuelle(o, R);
      else if (nom === "stationnement") { const g = Math.max(bord(s, c * 16, -1, d + 3), s - d - .3), h = Math.min(bord(s, c * 16, 1, d + 3), s + d + .3); barriere(g, h, c * 16); solide(s - d - 4, c * 16, s + d + 4, c * 16); }
      else if (nom === "entree") { const g = Math.max(bord(s, c * 20, -1, d + 3), s - d - .3), h = Math.min(bord(s, c * 20, 1, d + 3), s + d + .3); bornesChaine(g + .2, h - .2, c * 20); solide(s - d - 4, c * 20, s + d + 4, c * 20); }
    }
    for (const l of [-4.7, -1.6, 1.6, 4.7]) { const p = Trajet.point(-24, l), A = atelier(-24); dans(A, p.x, 0, p.z, p.cap, () => treteau(A, Math.abs(l) < 2)); } // en arrière du départ
    solide(-23, -13, -23, 13);
    for (const l of [-4.7, -1.6, 1.6, 4.7]) { const p = Trajet.point(588, l), A = atelier(588); dans(A, p.x, 0, p.z, p.cap + Math.PI, () => treteau(A, Math.abs(l) < 2)); } // pis après le parc
    solide(586.8, -27, 586.8, 27); for (const l of [-5.6, -3.1, 0, 3.1, 5.6]) { const p = P(584.8, l); cones.push({ x: p[0], z: p[2] }); }
    for (const [s, l] of NIDS) for (const [a, b] of [[-1.7, -.5], [-1.5, .7]]) if (s % 4 > 1) { const p = P(s + a, l + b); cones.push({ x: p[0], z: p[2] }); } // cônes autour des nids-de-poule
    solide(261, -30, 293, -30); solide(261, -10.8, 274, -10.8); solide(86, 13.6, 104, 13.6); solide(128, 10.7, 127.8, 30); solide(98, -24, 118, -24); solide(449, -21, 475, -21); solide(462, -21, 462, -48); solide(155.4, -12.55, 155.4, -22); solide(274, -10.8, 274, -16.2); solide(281, -10.8, 281, -16.2); solide(292.3, -10.8, 292.3, -17.7); solide(534, -21, 574, -21); solide(538, -21, 538, -68); solide(44, -10.6, 44, -20); // limites invisibles
    // autos
    const cols = ["#f0473e", "#3d8ff0", "#ffd034", "#f7f7fb", "#34c08a", "#ff8a3c", "#9a6cf0", "#4a5170", "#ff7fb0", "#58cfe0"];
    for (const [s, c, t] of [[26.5, 1, 0], [32.8, 1, 1], [52, 1, 0], [58.4, 1, 1], [64.8, 1, 0], [84, 1, 1], [52, -1, 0], [64.8, -1, 1], [90.4, -1, 0], [96.8, -1, 0], [148, 1, 1], [154.4, 1, 0], [167.2, 1, 0], [180, 1, 1], [160.8, -1, 0], [173.6, -1, 1], [186.4, -1, 0], [199.2, -1, 0], [199.2, 1, 0], [205.6, 1, 1], [224.8, 1, 0], [237.6, 1, 0], [244, 1, 1], [263.2, 1, 0], [269.6, 1, 0], [263.2, -1, 1], [352.8, -1, 0], [359.2, -1, 1], [378.4, 1, 0], [384.8, 1, 1], [397.6, 1, 0], [410.4, 1, 0], [384.8, -1, 0], [391.2, -1, 0], [404, -1, 1], [416.8, -1, 0], [423.2, 1, 1], [480.8, 1, 0], [487.2, 1, 1], [571, 1, 0], [577, -1, 1], [603, 1, 1], [609, -1, 0]]) if (libreIci(s, c * 5.28, 2.3)) auto(s, c * 5.28, cols[(R() * cols.length) | 0], t, c < 0);
    for (const [s, l, t] of [[268, -20, 1], [272, -20.2, 0], [276, -20, 0], [284, -20.1, 1], [288, -20, 0]]) auto(s, l, cols[(R() * 10) | 0], t, true); // le stationnement
  }

  // ================================================================= ARBRES
  function arbre(x, z, h, R, vif) {
    const q = Trajet.projette(x, z), u = ch.f("uni", q.s), br = teinte("#9a6a48"), pal = [["#3fa83c", "#9be84a"], ["#2f9a4a", "#7fdc5a"], ["#5cb52f", "#c2f04f"], ["#37a35c", "#93e67a"]][(R() * 4) | 0], bas = teinte(pal[0]), haut = teinte(pal[1]), r = h * (vif ? .3 : .25), y = Math.abs(q.lat) > DEMI_RUE ? HT : 0;
    u.empile(x, y, z, R() * TAU); const ht = h * (vif ? .42 : .46); u.tour(0, 0, 0, [[h * .045 + .04, 0, fonce(br, .8)], [h * .026 + .03, ht * .5, br], [h * .03 + .02, ht * 1.3, br]], 7, br, { lisse: true });
    if (!vif && Math.abs(q.lat) < 11) u.boite(-.75, -.02, -.75, .75, .03, .75, teinte("#a8724c"));
    const n = vif ? 5 : 4; u.boule(0, h * .74, 0, r * 1.02, r * .95, r * 1.02, bas, haut, 8, 6);
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + R(), k = r * .72, s = r * (.58 + R() * .18); u.boule(Math.cos(a) * k, h * (.6 + R() * .12), Math.sin(a) * k, s, s * .88, s, bas, mele(bas, haut, .8), 7, 5); }
    u.boule(r * .15, h * .9, 0, r * .6, r * .52, r * .6, mele(bas, haut, .4), haut, 7, 5); u.depile();
    ronds.push({ x, z, r: vif ? .42 : .26 });
  }
  function vegetation() {
    const R = hasard(808), t = CARTE.arbres, D = (s, c) => CARTE.ouvertures.some((o) => o[1] === c && Math.abs(o[0] - s) < o[2] + .6);
    for (let i = 0; i < t.length; i += 2) {
      const q = Trajet.projette(t[i], t[i + 1]), parc = q.lat < -11 && q.s > 462 && q.s < 548;
      if (q.s > 120 && q.s < 127.5 && q.lat > 0 && q.lat < 12) continue;
      if (q.lat < 0 && q.lat > -12 && q.s > 286 && q.s < 319) continue; // on veut voir le Green Stop pis son graffiti
      if (q.lat > 0 && q.lat < 12 && ((q.s > 84 && q.s < 122) || (q.s > 297 && q.s < 323))) continue; // l'église pis le Singh Horton aussi
      if (Math.abs(q.lat) < 11 && D(q.s, Math.sign(q.lat))) continue;
      if (!libreIci(q.s, q.lat, .4)) continue;
      if (parc && Math.abs(q.s - S_ARRIVEE) < 3 && q.lat > -13) continue;
      arbre(t[i], t[i + 1], parc ? 8 + R() * 3.5 : Math.abs(q.lat) > 11 ? 7 + R() * 2 : 5 + R() * 1.5, R, parc || Math.abs(q.lat) > 11);
    }
    for (const [s, l, h] of [[131, 15, 10.5], [141, 27, 9], [144, 17, 8], [272, -13.5, 8.5], [98, -15, 9], [60, -14.6, 9], [88, -15.4, 8]]) { const p = P(s, l); arbre(p[0], p[2], h, R, true); }
    // fond de verdure au loin dans les cours
    for (const [s, l] of [[268, -44], [276, -46], [285, -45], [292, -42], [135, 46], [142, 44], [30, 58], [20, -58], [335, 62], [327, 60], [335, -66], [327, -66], [4, 62], [-5, 60], [5, -60], [-6, -62], [440, 36], [445, 34], [464, -82], [470, -84], [545, -86], [540, -84]]) { const p = P(s, l); arbre(p[0], p[2], 8 + R() * 3, R, true); }
    // fleurs du parc et panneau
    for (let i = 0; i < 26; i++) { const s = 474 + i * 2.6, p = P(s, -9.9), u = ch.f("uni", s); if (Math.abs(s - S_ARRIVEE) < 2) continue; u.empile(p[0], HT, p[2], R() * 6); u.boule(0, .22, 0, .7, .36, .5, teinte("#5cb52f"), teinte("#b4f04a"), 7, 5); for (let k = 0; k < 5; k++) u.boule((R() - .5) * 1, .45 + R() * .2, (R() - .5) * .7, .12, .12, .12, teinte(["#ff5fa0", "#ffd34d", "#ffffff", "#b45cf0"][(i + k) % 4]), undefined, 6, 4); u.depile(); }
  }
  function panneauParc() {
    const uv = Enseignes.dessine(420, 170, (g, w, h) => { g.fillStyle = ENCRE; rond(g, 0, 0, w, h, 26); g.fill(); g.fillStyle = "#1f9a58"; rond(g, 7, 7, w - 14, h - 14, 20); g.fill(); g.strokeStyle = "#c9f58a"; g.lineWidth = 5; rond(g, 17, 17, w - 34, h - 34, 13); g.stroke(); texteAjuste(g, "PARC", w / 2, 50, 200, 44, { col: "#c9f58a" }); texteAjuste(g, "GARNEAU", w / 2, 108, 360, 80, { col: "#ffffff" }); });
    const p = Trajet.point(479, -11.6), A = atelier(479); dans(A, p.x, HT, p.z, p.cap + Math.PI - .5, () => { for (const x of [-1.9, 1.7]) A.uni.boite(x, 0, -.1, x + .2, 3, .1, teinte("#a8724c")); A.uni.boite(-2.2, 1.15, -.12, 2.2, 2.95, .12, N); A.ens.panneau(-2.14, 1.19, .13, 4.28, 1.72, BLANC, uv); }); poteau(479, -11.6, 1.2);
  }

  // ================================================================= ARCHES de départ et d'arrivée
  function arcDeRue(s, txt, c1, c2) {
    const p = Trajet.point(s), A = atelier(s), a = teinte(c1), b = teinte(c2);
    const uv = Enseignes.dessine(780, 112, (g, w, h) => { for (let i = 0; i < 28; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#fff" : ENCRE; g.fillRect(i * 28, j * 28, 28, 28); } g.fillStyle = c1; rond(g, 84, 8, w - 168, h - 16, 24); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 7; g.stroke(); texteAjuste(g, txt, w / 2, h / 2 + 2, w - 240, 88, { col: "#fff", trait: ENCRE, ep: 14 }); });
    dans(A, p.x, 0, p.z, p.cap + Math.PI, () => {
      for (const sx of [-1, 1]) { const x = sx * 7.1; for (let i = 0; i < 7; i++) A.uni.boule(x, .5 + i * .86, 0, .62, .6, .62, i % 2 ? b : a, undefined, 12, 8); }
      A.uni.boite(-7.4, 5.75, -.35, 7.4, 7.55, .35, a); A.ens.panneau(-7.3, 5.82, .36, 14.6, 1.66, BLANC, uv); A.ens.empile(0, 0, 0, Math.PI); A.ens.panneau(-7.3, 5.82, .36, 14.6, 1.66, BLANC, uv); A.ens.depile();
      for (let i = 0; i < 9; i++) { const x = -7 + i * 1.75; A.uni.boule(x, 7.85, 0, .3, .34, .3, teinte(["#ff5fa0", "#ffd34d", "#4fd0ff", "#8fe04f"][i % 4]), undefined, 8, 6); }
    });
    poteau(s, 7.1, .65); poteau(s, -7.1, .65);
  }
  function nomsDeRue() { // plaques aux coins
    const pl = (s, lat, txt) => { const uv = Enseignes.unique("rue" + txt, 300, 60, (g, w, h) => { g.fillStyle = ENCRE; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.fillRect(4, 4, w - 8, h - 8); g.fillStyle = "#e8322c"; g.fillRect(4, 4, w - 8, 8); texteAjuste(g, txt, w / 2, 35, w - 24, 36, { col: ENCRE }); }); const p = Trajet.point(s, lat), A = atelier(s); dans(A, p.x, HT, p.z, p.cap + Math.PI, () => { A.uni.cyl(0, 0, 0, .05, .05, 3.3, 6, N); A.ens.panneau(-.05, 2.95, .06, 1.9, .38, BLANC, uv); A.ens.empile(0, 0, 0, Math.PI); A.ens.panneau(-1.85, 2.95, .06, 1.9, .38, BLANC, uv); A.ens.depile(); }); poteau(s, lat, .14); };
    pl(-8, -8.3, "JACQUES-HERTEL"); pl(9.4, 8.4, "JACQUES-HERTEL"); pl(113, -8.6, "DE BIENCOURT"); pl(322, 8.5, "JOLICOEUR"); pl(342, -8.6, "JOLICOEUR"); pl(456, -8.4, "DU PARC-GARNEAU");
    const uv30 = Enseignes.dessine(96, 130, (g, w, h) => { g.fillStyle = ENCRE; rond(g, 0, 0, w, h, 12); g.fill(); g.fillStyle = "#fff"; rond(g, 5, 5, w - 10, h - 10, 9); g.fill(); texteAjuste(g, "MAXIMUM", w / 2, 24, 76, 18, { col: ENCRE }); texteAjuste(g, "30", w / 2, 78, 80, 78, { col: ENCRE }); });
    for (const s of [42, 208, 372]) { const p = Trajet.point(s, 7.1), A = atelier(s); dans(A, p.x, HT, p.z, p.cap + Math.PI, () => { A.uni.cyl(0, 0, -.06, .05, .05, 3.2, 6, N); A.ens.panneau(-.42, 2.1, 0, .84, 1.13, BLANC, uv30); }); poteau(s, 7.1, .14); }
  }

  // ================================================================= CIEL ET LOINTAIN
  function ciel(scene) {
    const f = new Forge(), hz = teinte("#d8f3ff"), mi = teinte("#7fd0ff"), zn = teinte("#2f9df0"), n = 24, m = 14;
    for (let j = 0; j <= m; j++) { const a = -0.25 + ((Math.PI / 2 + .25) * j) / m, y = Math.sin(a), k = Math.cos(a), c = y < 0 ? hz : y < .3 ? mele(hz, mi, adouci(y / .3)) : mele(mi, zn, adouci((y - .3) / .7)); for (let i = 0; i <= n; i++) { const b = (i / n) * TAU; f.s(k * Math.cos(b) * 900, y * 900, k * Math.sin(b) * 900, 0, 1, 0, c); } }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; f.I.push(a, a + 1, a + n + 1, a + n + 1, a + 1, a + n + 2); }
    const dome = new THREE.Mesh(f.geometrie(false), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, depthWrite: false, side: THREE.DoubleSide }));
    dome.renderOrder = -10; dome.frustumCulled = false; scene.add(dome);
    // collines, mont Royal et silhouettes
    const g = new Forge(), R = hasard(31), mil = Trajet.point(290), cx = mil.x, cz = mil.z;
    const crete = (ray, col, haut, h0, amp, k) => { const N2 = 90; for (let i = 0; i < N2; i++) { const a = (i / N2) * TAU, b = ((i + 1) / N2) * TAU, y = (t) => h0 + amp * (Math.sin(t * k) * .5 + Math.sin(t * k * 2.3 + 1) * .3 + Math.sin(t * k * 5.1 + 2) * .12), q = (t, yy) => [cx + Math.cos(t) * ray, yy, cz + Math.sin(t) * ray]; g.quad(q(b, -8), q(a, -8), q(a, y(a)), q(b, y(b)), [col, col, haut, haut]); g.quad(q(a, -8), q(b, -8), q(b, y(b)), q(a, y(a)), [col, col, haut, haut]); } };
    crete(640, teinte("#c4ecf2"), teinte("#a9dcec"), 34, 26, 3); crete(560, teinte("#bfeec8"), teinte("#98dfb4"), 20, 12, 5);
    for (let i = 0; i < 70; i++) { const a = R() * TAU, r = 480 + R() * 60, w = 12 + R() * 22, h = 10 + R() * 18, c = mele(teinte(["#f2b9a6", "#f7d9a8", "#c9d6ee", "#e8b4c0"][i % 4]), teinte("#d8f3ff"), .45); g.empile(cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r, -a); g.boite(-w / 2, -4, -8, w / 2, h, 8, fonce(c, .95), { haut: c }); g.depile(); }
    { const c = teinte("#8fd0b4"), h = teinte("#79c4a6"); g.empile(cx - 150, -6, cz - 600, 0); g.boule(0, 0, 0, 230, 96, 60, c, h, 22, 10); g.boule(170, 0, 20, 150, 66, 50, c, h, 18, 9); g.boite(-1.1, 84, -1, 1.1, 112, 1, teinte("#ffffff")); g.boite(-6, 101, -1, 6, 103.4, 1, teinte("#ffffff")); g.depile(); }
    const loin = new THREE.Mesh(g.geometrie(false), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); loin.renderOrder = -5; scene.add(loin);
    // nuages dodus
    const nu = new Forge(), bas = teinte("#cfe6fa");
    for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU + R() * .3, r = 300 + R() * 260, y = 105 + R() * 110, s = 9 + R() * 11; nu.empile(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r, -a + Math.PI / 2); const k = 4 + ((R() * 3) | 0); for (let j = 0; j < k; j++) { const t = j / (k - 1) - .5, z = s * (1.15 - Math.abs(t) * 1.1) * (.85 + R() * .3); nu.boule(t * s * 4.4, z * .35, (R() - .5) * s * .6, z, z * .78, z * .8, bas, BLANC, 10, 7); } nu.depile(); }
    const nuages = new THREE.Mesh(nu.geometrie(false), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); nuages.renderOrder = -4; scene.add(nuages);
    return { dome, nuages };
  }

  // ================================================================= ASSEMBLAGE
  function batir(scene, progres) {
    Enseignes.init();
    const mats = {
      mur: new THREE.MeshLambertMaterial({ map: Matieres.brique(), vertexColors: true }),
      pierre: new THREE.MeshLambertMaterial({ map: Matieres.pierre(), vertexColors: true }),
      uni: new THREE.MeshLambertMaterial({ vertexColors: true }),
      deco: new THREE.MeshLambertMaterial({ map: atlasDeco(), vertexColors: true }),
      grille: new THREE.MeshLambertMaterial({ map: Matieres.grille(), vertexColors: true, alphaTest: .45, side: THREE.DoubleSide }),
      route: new THREE.MeshLambertMaterial({ map: Matieres.asphalte(), vertexColors: true }),
      trottoir: new THREE.MeshLambertMaterial({ map: Matieres.trottoir(), vertexColors: true }),
      pave: new THREE.MeshLambertMaterial({ map: Matieres.pave(), vertexColors: true }),
      gazon: new THREE.MeshLambertMaterial({ map: Matieres.gazon(), vertexColors: true }),
      marque: new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    };
    const etapes = [() => sol(scene, mats), marquage, batiments, mobilier, vegetation, () => { panneauParc(); arcDeRue(S_DEPART, "DÉPART", "#1f7fe0", "#ffffff"); arcDeRue(S_ARRIVEE, "ARRIVÉE · PARC GARNEAU", "#1f9a58", "#ffffff"); nomsDeRue(); }];
    etapes.forEach((e, i) => { e(); progres && progres((i + 1) / etapes.length); });
    mats.ens = new THREE.MeshLambertMaterial({ map: Enseignes.texture(), vertexColors: true, alphaTest: .5 });
    ch.livre(scene, mats, ["mur", "pierre", "uni"]);
    for (const { cv, pts } of PEINTURES) { const f = new Forge(); f.quad(...pts, BLANC, [0, 0, 1, 1]); const m = new THREE.Mesh(f.geometrie(), new THREE.MeshLambertMaterial({ map: textureDe(cv, false, 8), transparent: true, opacity: .9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.receiveShadow = true; scene.add(m); }
    // la porte de garage qui roule vers le haut quand les pompiers sortent
    const porte = { s: PORTE.s, mesh: null };
    if (PORTE.pos) {
      const f = new Forge(); f.panneau(0, -4.5, 0, 4.5, 4.5, BLANC, uvDeco("garage"));
      const m = new THREE.Mesh(f.geometrie(), mats.deco); m.position.set(...PORTE.pos); m.rotation.y = PORTE.ry; m.castShadow = true; scene.add(m); porte.mesh = m;
    }
    return { ...ciel(scene), mats, porte };
  }

  // Ce qu'il y a sous les roues : hauteur et type de surface.
  function sousRoues(s, lat) {
    const a = Math.abs(lat);
    if (a < DEMI_RUE) return { h: 0, type: "rue" };
    const c = lat > 0 ? 1 : -1;
    for (const o of CARTE.ouvertures) if (o[1] === c && Math.abs(o[0] - s) < o[2] && (RUE(o) || (a > EXT && BATEAU(o)))) return { h: 0, type: "rue" };
    const h = hTrot(c, s) * borne((a - DEMI_RUE) / .25, 0, 1);
    if (c < 0 && s > 468 && s < 541 && a > 10.6) return { h, type: "gazon" };
    if ((c < 0 && ((s > 44 && s < 104) || (s > 104.3 && s < 112.1) || (s > 261 && s < 274.5)) && a > 10.5) || (c > 0 && s > 127.5 && s < 146 && a > 10.6)) return { h, type: "gazon" };
    return { h, type: "trottoir" };
  }
  return { batir, murs, ronds, cones, sousRoues, NIDS };
})();
