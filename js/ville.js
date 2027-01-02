"use strict";
// La ville : le sol, les rues, tous les bâtiments OSM et les points d'intérêt du boulevard Monk.

const DEMI_RUE = 6.4;      // du centre à la bordure, en mètres (mesuré sur la carte)
const HT = 0.14;           // hauteur du trottoir
const S_DEPART = -12.3;    // départ pis arrivée : la ligne d'arrêt de Monk juste avant Jacques-Hertel (côté nord)
const S_ARRIVEE = -124;    // ligne d'arrivée : sur Monk en montant, au coin de Denonville (déc. 2026); le départ est dans le parc Émery-Sauvé

const Ville = (() => {
  const murs = [];         // murs solides [x1, z1, x2, z2]
  const ronds = [];        // poteaux, troncs : { x, z, r }
  const PG = { route: 4.3, nord: 463.9, sud: 544.5, briand: -75.6, briandN: 437.5, desm: 490.6, desmL: 4.75, desmP: .2, coin: 4 }; // Desmarchais : centre au coin de Briand, demi-largeur, pente vers le sud // le tour du parc Garneau (relevés)
  const cones = [];        // cônes qu'on peut revirer : { x, z }
  const ch = new Chantier();
  const P = (s, lat, y = 0) => { const p = Trajet.point(s, lat); return [p.x, y, p.z]; };
  const MATS = ["mur", "pierre", "uni", "deco", "ens", "panneauxMonk", "grille", "photo", "murO", "uni~", "deco~", "grille~"]; // murO : sans ombre; les « ~ » : les petits détails, cachés passé 150 m
  const finitions = {mur:"briqueFine", murO:"briqueFineO", pierre:"pierreFine", grille:"ferFin", "grille~":"ferFin~"};
  const atelier = (s, detail = false) => {
    const a = {detail};
    for (const m of MATS) a[m] = ch.f(detail && finitions[m] || m, s);
    return a;
  };
  const dans = (A, x, y, z, ry, fn) => { for (const m of MATS) A[m].empile(x, y, z, ry); fn(); for (const m of MATS) A[m].depile(); };
  // Pose un objet sur le boulevard, face à la rue (z local = vers le centre).
  const versMonde = (sc, lc, x, z) => { const sg = lc > 0 ? -1 : 1; return [sc + sg * x, lc + sg * z]; }; // (le repère d'auBord, sans tourne)
  const auBord = (s, lat, y, fn, tourne = 0) => { const p = Trajet.point(s, lat); dans(atelier(s), p.x, y, p.z, p.cap + (lat > 0 ? Math.PI / 2 : -Math.PI / 2) + tourne, () => fn(atelier(s))); };
  const solide = (s0, l0, s1, l1) => { const a = P(s0, l0), b = P(s1, l1); murs.push([a[0], a[2], b[0], b[2]]); };
  // Empreintes au sol enregistrées une fois dans la grille existante du kart.
  // Même repère que les sommets, même après rotation de la façade ou de la volée.
  function contour(u, points, ferme = true) {
    const m = u.M;
    let precedent;
    for (let i = 0; i < points.length + (ferme ? 1 : 0); i++) {
      const [x,z] = points[i % points.length];
      const X = m[9] + m[0]*x + m[6]*z, Z = m[11] + m[2]*x + m[8]*z;
      if (precedent && Math.hypot(X-precedent[0], Z-precedent[1]) >= .02)
        murs.push([precedent[0],precedent[1],X,Z]);
      precedent = [X,Z];
    }
  }
  const emprise = (u,x0,z0,x1,z1) => contour(u, [[x0,z0],[x1,z0],[x1,z1],[x0,z1]]);
  const carre = (s0, s1, l0, l1) => { solide(s0, l0, s1, l0); solide(s1, l0, s1, l1); solide(s1, l1, s0, l1); solide(s0, l1, s0, l0); };
  const poteau = (s, lat, r) => { const p = P(s, lat); ronds.push({ x: p[0], z: p[2], r }); };

  // Les deux portes de la caserne (s 220,8 à 228,7, Street View août 2024) : le trottoir y est abaissé comme devant une entrée de cour.
  if (!CARTE.ouvertures.some((o) => o[3] === "garage")) { CARTE.ouvertures.push([224.75, -1, 4.4, "garage"]); CARTE.ouvertures.sort((a, b) => a[0] - b[0] || a[1] - b[1]); }
  const RUE = (o) => o[3].startsWith("Rue"), BATEAU = (o) => !RUE(o) && o[3] !== "parvis";
  const HB = .035, EXT = 12.3; // trottoir abaissé (« bateau ») devant les ruelles pis les entrées; largeur du trottoir
  // Hauteur du trottoir : normale, sauf devant une ruelle ou une entrée, avec une pente d'un mètre de chaque bord.
  // Rayon du coin de trottoir : les coins de Jolicoeur sont ben plus ronds (mesuré sur la vue satellite).
  // Le rayon du coin de trottoir, selon le coin (côté c, bout s). Mesurés sur Street View : Jolicoeur 3,6; le Monk Café 8 (le grand rond
  // de son avancée); Jacques-Hertel : nord-est 3,2, sud-est 3,6, sud-ouest 5, nord-ouest 2,4. Les autres : 1,9.
  const rayonCoin = (s, c) => Math.abs(s - 331.7) < 9 ? 3.6 : Math.abs(s - 459.6) < .3 ? 8
    : Math.abs(s + 5) < .3 ? (c < 0 ? 3.2 : 2.4) : c < 0 && Math.abs(s - 5) < .3 ? 3.6 : c > 0 && Math.abs(s - 3) < .3 ? 5 : 1.9;
  const sJ = (l) => 330.1 + l * .0263; // le centre de Jolicoeur
  function hTrot(c, s) {
    let h = HT;
    for (const o of CARTE.ouvertures) if (o[1] === c && BATEAU(o)) { const d = Math.abs(s - o[0]) - o[2]; if (d < 1) h = Math.min(h, d <= 0 ? HB : HB + (HT - HB) * d); }
    return h;
  }
  // Les places réservées : rien d'autre ne s'y installe (autos, parcomètres, lampadaires...).
  const RESERVES = [
    [99.2, 115.6, -6.7, -4.2],    // avancée de trottoir plantée, coin De Biencourt nord
    [124.6, 131.7, -6.7, -3.8],   // pis celles du coin sud, des deux bords (Street View, août 2024 : bornes à 128,5 pis 130,85)
    [124.6, 133.5, 3.8, 6.7],
    [131.7, 139.3, -6.7, -3.8],   // station BIXI de De Biencourt
    [56.0, 64.0, -6.7, -3.8],     // station BIXI de Jacques-Hertel
    [214.5, 236.5, -12.4, -2.6],  // devant les portes de la caserne
    [155.3, 163, -13.2, -9.4],    // la petite place de la caisse
    [428.6, 442.7, -6.5, -3.7],   // la terrasse du Monk Café, dans la voie de stationnement
  ];
  // Les avancées de trottoir (la bordure avance dans la voie de stationnement), mesurées sur la vue satellite pis Street View :
  // [côté, début, fin, |lat| de la bordure]. Devant le Green Stop (du banc jusqu'au coin de Jolicoeur) pis devant le Subway
  // (du coin jusqu'au bout de la plate-bande du 6211). Toujours vérifier la vraie largeur des trottoirs.
  // Au Monk Café (Street View, août 2024, trois images) : l'avancée part du bout sud de la terrasse (443,6) pis va jusqu'au coin de
  // Parc-Garneau, qu'elle tourne avec un grand coin rond (8 m : la bordure mesurée suit ce rond à 1 m près).
  // Au coin de Jolicoeur en face du Subway (le Moods, sud-est) : la même avancée que de l'autre bord (4,3 m), jusqu'à 349,5, qui revient
  // doucement à la bordure normale sur 5 m (Street View, août 2024, trois images; Éric : « les trottoirs sont plus larges au coin »).
  // À Jacques-Hertel (le départ, Street View août 2024, six images) : trois coins sur quatre ont une avancée plantée avec des potelets :
  // nord-est (3,8 m, jusqu'à -22,5), sud-est (4,3 m, jusqu'à 18,5), sud-ouest (4,3 m jusqu'à 17,5, qui revient jusqu'à 20,5; elle
  // avance aussi de 2 m dans Jacques-Hertel). Le coin nord-ouest est normal. (Les potelets mesurés disent où est la bordure.)
  // [côté, début, fin, |lat| de la bordure, retour au début (m), retour à la fin (m)]
  const SAILLIES = [[-1, 305.2, 330, 4.3], [1, 333, 357.8, 4.3], [-1, 443.6, 459.6, 3.82], [-1, 336.7, 349.5, 4.3, 1.1, 5],
    [-1, -22.5, -5, 3.8, 1.6, 1.1], [-1, 5, 18.5, 4.3, 1.1, 2], [1, 3, 17.5, 4.3, 1.1, 3],
    [-1, 548.8, 562, 5.2, 1.1, 2]], BISEAU = 1.1; // la dernière : coin sud-est de Parc-Garneau sud, le long du 6379 (Street View d'août 2024, vue du sud)
  function bordure(c, s) {
    let l = DEMI_RUE;
    for (const [cc, a, b, w, ba = BISEAU, bb = BISEAU] of SAILLIES) { if (cc !== c) continue; const d = s < a ? a - s : s > b ? s - b : 0, bis = s < a ? ba : bb; if (d >= bis) continue; l = Math.min(l, melange(DEMI_RUE, w, d <= 0 ? 1 : .5 + .5 * Math.cos((d / bis) * Math.PI))); }
    return l;
  }
  // Les dos d'âne : [s0, s1, lat0, lat1, hauteur], le profil en sinus carré sur toute la largeur de la rue. Rue Briand : Street View
  // (oct. 2023) montre la pancarte du dos d'âne pis les trois triangles jaunes peints sur la montée (pointe vers le sud, le sens de la
  // rue). Éric : « tu as mis les lignes de peinture sans mettre le dos d'âne ». La peinture d'un dos d'âne va TOUJOURS avec la bosse.
  // Boulevard Monk, voie vers le nord au sud de De Biencourt (Street View, août 2024 : la pancarte du dos d'âne avec sa flèche, pis deux
  // triangles jaunes, pointe vers le nord) : la bosse dans cette voie-là seulement, entre la ligne du centre pis l'avancée de trottoir.
  // Ses bords de côté descendent sur 50 cm (pas de marche).
  const BOSSES = [[511.9, 515.6, -79.9, -71.3, .08], [129.1, 131.9, -3.9, -.05, .07]];
  function bosse(s, lat) { for (const [a, b, l0, l1, H] of BOSSES) if (s > a && s < b && lat > l0 && lat < l1) return H * Math.sin((Math.PI * (s - a)) / (b - a)) ** 2 * Math.min(1, (lat - l0) / .5, (l1 - lat) / .5); return 0; }
  // Les bouts de trottoir de Monk, d'un coin de rue à l'autre : [côté, début, fin]. Au coin sud-ouest de Jacques-Hertel, l'avancée
  // rentre aussi de 2 m dans Jacques-Hertel (Street View août 2024 : la bordure de Jacques-Hertel est à 3, pas à 5, proche de Monk).
  // Denonville-ouest (de l'autre bord de Monk, au coin du passage Albert-Millaire) : entre la 140 pis la 141 (overpass), trottoirs de 1,9 m
  const DEN_O = (() => { if (typeof NOUV === "undefined") return null; const s = (la, lo) => { const [x, z] = NOUV.G(la, lo); return Trajet.projette(x, z).s; }, a = s(45.4609140, -73.5970611), b = s(45.4610455, -73.5971142); return { s: (a + b) / 2, d: Math.abs(b - a) / 2 - 1.9 }; })();
  if (DEN_O && !CARTE.ouvertures.some((o) => o[3] === "Rue Denonville")) CARTE.ouvertures.push([DEN_O.s, 1, DEN_O.d, "Rue Denonville"]);
  const BANDES = [];
  for (const c of [1, -1]) {
    let a = -176; // (déc. 2026 : jusqu'au nord de Denonville; avant, -110)
    for (const o of CARTE.ouvertures) { const [s, cc, d] = o; if (cc !== c || !RUE(o)) continue; if (s - d > a + 4) BANDES.push([c, a, s - d]); a = Math.max(a, s + d - (c > 0 && o[3] === "Rue Jacques-Hertel" ? 2 : 0)); }
    BANDES.push([c, a, 760]);
  }
  // La bordure (|lat|) avec les coins ronds, comme le trottoir est bâti; null dans l'entrée d'une rue.
  function courbe(c, s) {
    const B = BANDES.find(([cc, a, b]) => cc === c && s >= a - 1e-6 && s <= b + 1e-6); if (!B) return null;
    const [, s0, s1] = B, ra = rayonCoin(s0, c), rb = rayonCoin(s1, c), base = bordure(c, s), da = s - s0, db = s1 - s;
    if (da < ra) return base + ra - Math.sqrt(Math.max(0, ra * ra - (ra - da) ** 2)); if (db < rb) return base + rb - Math.sqrt(Math.max(0, rb * rb - (rb - db) ** 2)); return base;
  }
  const libreIci = (s, lat, m = 0) => RESERVES.every(([a, b, l0, l1]) => s < a - m || s > b + m || lat < l0 - m || lat > l1 + m);
  const PORTE = { s: 227.0, pos: null, ry: 0, w: 4.5, h: 4.5 }, PEINTURES = [], FEUX = [], VELOS = [];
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

  // Le gazon de fond : posé après les bâtisses, avec un trou là où l'entrée de la caisse descend sous le niveau de la rue.
  function terrain(scene, mats) {
    const g = new Forge(), col = teinte("#4b7a2e"), e = 5; // (le même gazon d'été naturel que les terrains, déc. 2026)
    const d = (s0, s1, l0, l1) => g.quad(P(s0, l0, -.05), P(s0, l1, -.05), P(s1, l1, -.05), P(s1, l0, -.05), col, [l0 / e, s0 / e, l1 / e, s1 / e]);
    const S0 = -720, S1 = 1180, L0 = -900, L1 = 900, t = TROUS.map((pts) => { const q = pts.map((p) => Trajet.projette(p[0], p[2])); return [Math.min(...q.map((v) => v.s)) + .03, Math.max(...q.map((v) => v.s)) - .03, Math.min(...q.map((v) => v.lat)) + .03, Math.max(...q.map((v) => v.lat)) - .03]; })[0];
    if (!t) d(S0, S1, L0, L1); else { d(S0, t[0], L0, L1); d(t[1], S1, L0, L1); d(t[0], t[1], L0, t[2]); d(t[0], t[1], t[3], L1); }
    const terre = new THREE.Mesh(g.geometrie(), mats.gazon); terre.receiveShadow = true; scene.add(terre);
  }
  function sol(scene, mats) {

    // les vraies couleurs de la rue (déc. 2026, Éric : « fais tout ») : asphalte gris, béton gris, gazon vert naturel (avant : mauve, crème, fluo)
    const cRue = teinte("#6f7074"), cRuelle = teinte("#7f7d79"), cPave = teinte("#ffffff");
    for (let s = Math.max(Trajet.debut + 1, -180); s < Trajet.fin - 8; s += 7) dalle(ch.f("route", s), s, s + 7, -DEMI_RUE - .05, DEMI_RUE + .05, 0, cRue, 8);
    for (const [nom, type, l] of CARTE.rues) {
      if (nom === "Rue De Biencourt") ruban("route", paires(l), 2.3, -.012, cRue); // rue étroite en asphalte (photo de Lasnier, déc. 2026)
      else ruban("route", paires(l), nom === "Rue du Parc-Garneau" ? PG.route : type === "v" ? 4 : 5, -.012, type === "v" ? teinte("#8d8b88") : cRue);
    }
    for (const l of CARTE.ruelles) ruban("route", paires(l), 2.5, -.02, cRuelle);
    for (const o of CARTE.ouvertures) if (RUE(o)) { const [s, c, d] = o; zone("route", s - d - 2, s + d + 2, c > 0 ? 6.3 : -9.5, c > 0 ? 9.5 : -6.3, -.016, cRue, 8); }
    zone("route", 274.9, 280.9, -17.1, -12.25, -.006, cRuelle, 8); // l'entrée du stationnement

    // Trottoirs : coupés avec un coin arrondi aux rues seulement. Devant une ruelle ou une entrée,
    // le trottoir continue, abaissé (le « bateau »), comme pour vrai à Montréal.
    const cTrot = teinte("#b2b1ad"), cBord = teinte("#c9c7c1"), cFace = teinte("#a8a6a0");
    const bande = (c, s0, s1) => {
      const ra = rayonCoin(s0, c), rb = rayonCoin(s1, c), pas = [s0];
      const ks = (r) => (r > 3 ? [.03, .08, .15, .24, .34, .45, .57, .7, .84, 1] : [.12, .35, .65, 1]); // un grand coin rond : plus de morceaux
      for (const k of ks(ra)) pas.push(s0 + ra * k);
      const n = Math.ceil((s1 - s0 - ra - rb) / 7);
      for (let i = 1; i < n; i++) pas.push(s0 + ra + ((s1 - s0 - ra - rb) * i) / n);
      for (const k of ks(rb).slice().reverse().concat([0])) pas.push(s1 - rb * k);
      for (const o of CARTE.ouvertures) if (o[1] === c && BATEAU(o)) for (const e of [-o[2] - 1, -o[2], o[2], o[2] + 1]) { const t = o[0] + e; if (t > s0 + ra && t < s1 - rb) pas.push(t); }
      if (c < 0) for (const t of [162.8, 170.6]) if (t > s0 + ra && t < s1 - rb) pas.push(t); // le trottoir s'arrête au bord de la descente de la caisse
      for (const [cc, a0, b0, , ba = BISEAU, bb = BISEAU] of SAILLIES) if (cc === c) for (const t of [a0 - ba, a0 - ba * .7, a0 - ba * .4, a0 - ba * .15, a0, b0, b0 + bb * .15, b0 + bb * .4, b0 + bb * .7, b0 + bb].concat(bb > 2 ? [b0 + bb * .55, b0 + bb * .85] : [])) if (t > s0 && t < s1) pas.push(t);
      pas.sort((x, y) => x - y);
      const int = (s) => { const base = bordure(c, s), da = s - s0, db = s1 - s; if (da < ra) return base + ra - Math.sqrt(Math.max(0, ra * ra - (ra - da) ** 2)); if (db < rb) return base + rb - Math.sqrt(Math.max(0, rb * rb - (rb - db) ** 2)); return base; };
      for (let i = 0; i < pas.length - 1; i++) {
        const a = pas[i], b = pas[i + 1]; if (b - a < .02) continue;
        const la = int(a), lb = int(b), ya = hTrot(c, a), yb = hTrot(c, b), q = (mat, a0, b0, a1, b1, col) => {
          const f = ch.f(mat, a), e = 3;
          if (c > 0) f.quad(P(a, a0, ya), P(a, a1, ya), P(b, b1, yb), P(b, b0, yb), col, [a0 / e, a / e, a1 / e, b / e]);
          else f.quad(P(a, -a1, ya), P(a, -a0, ya), P(b, -b0, yb), P(b, -b1, yb), col, [a1 / e, a / e, a0 / e, b / e]);
        };
        const ex = c < 0 && (a + b) / 2 > 162.8 && (a + b) / 2 < 170.6 ? 9.45 : EXT; q(a>=-162 && a<0 ? "betonDen" : "trottoir", la + .28, lb + .28, ex, ex, cTrot);
        q("uni", la, lb, la + .28, lb + .28, ya < HT - .01 || yb < HT - .01 ? teinte("#e9dcc6") : cBord);
        const u = ch.f("uni", a);
        if (c > 0) u.quad(P(b, lb, -.05), P(a, la, -.05), P(a, la, ya), P(b, lb, yb), cFace);
        else u.quad(P(a, -la, -.05), P(b, -lb, -.05), P(b, -lb, yb), P(a, -la, ya), cFace);
      }
      const u = ch.f("uni", s0), w = ch.f("uni", s1), Aa = bordure(c, s0) + ra, Ab = bordure(c, s1) + rb;
      const [g0, d0] = c > 0 ? [Aa, EXT] : [-EXT, -Aa], [g1, d1] = c > 0 ? [Ab, EXT] : [-EXT, -Ab];
      u.quad(P(s0, g0, -.05), P(s0, d0, -.05), P(s0, d0, HT), P(s0, g0, HT), cFace);
      w.quad(P(s1, d1, -.05), P(s1, g1, -.05), P(s1, g1, HT), P(s1, d1, HT), cFace);
    };
    for (const [c, a, b] of BANDES) bande(c, a, b);
    // trottoirs des rues transversales
    for (const [nom, type, l] of CARTE.rues) {
      if (nom === "Rue du Parc-Garneau") continue; // fait à part, plus bas, d'après les relevés
      const q = paires(l);
      for (const cote of [1, -1]) {
        const loin = q.filter((p) => Math.sign(Trajet.projette(p[0], p[1]).lat) === cote && Math.abs(Trajet.projette(p[0], p[1]).lat) > 14).sort((a, b) => Math.abs(Trajet.projette(b[0], b[1]).lat) - Math.abs(Trajet.projette(a[0], a[1]).lat))[0];
        if (!loin) continue;
        const s = Trajet.projette(loin[0], loin[1]).s, so = CARTE.ouvertures.find((o) => o[3] === nom && o[1] === cote && Math.abs(o[0] - s) < 25);
        if (!so) continue;
        const dep = P(so[0], cote * 12.2), dx = loin[0] - dep[0], dz = loin[1] - dep[2], L = Math.hypot(dx, dz), nx = -dz / L, nz = dx / L;
        // trottoirs des rues de côté (relevé satellite, déc. 2026) : 2,2 m collés sur la bordure, à la hauteur du trottoir, avec la face de bordure
        const ec = nom === "Rue De Biencourt" ? 3.2 : 5 + 1.1, dm = nom === "Rue De Biencourt" ? .9 : 1.1;
        let fin = loin; if (nom === "Rue du Parc-Garneau") { const t = (69.4 - 12.2) / (Math.abs(Trajet.projette(loin[0], loin[1]).lat) - 12.2); fin = [dep[0] + dx * t, dep[2] + dz * t]; } // s'arrête au trottoir de la rue Briand
        for (const e of [1, -1]) {
          const y = nom === "Rue De Biencourt" ? .05 : HT, k = ec - dm, A0 = [dep[0] + nx * e * k, dep[2] + nz * e * k], A1 = [fin[0] + nx * e * k, fin[1] + nz * e * k], u = ch.f("uni", so[0]);
          ruban("trottoir", [[dep[0] + nx * e * ec, dep[2] + nz * e * ec], [fin[0] + nx * e * ec, fin[1] + nz * e * ec]], dm, y, cTrot, 3);
          u.quad([A0[0], -.05, A0[1]], [A1[0], -.05, A1[1]], [A1[0], y, A1[1]], [A0[0], y, A0[1]], teinte("#a8a6a0")); u.quad([A1[0], -.05, A1[1]], [A0[0], -.05, A0[1]], [A0[0], y, A0[1]], [A1[0], y, A1[1]], teinte("#a8a6a0"));
        }
      }
    }
    for (const c of [1, -1]) ruban("route", [P(sJ(c * 74), c * 74), P(sJ(c * 125), c * 125)].map((p) => [p[0], p[2]]), 5, -.012, cRue);
    // Le tour du parc Garneau, relevé sur Street View (2019-2020) pis la vue satellite : chaussées de 8,6 m. Côté parc, un trottoir
    // de 1,8 m collé sur la bordure; côté maisons, une bande de gazon pis un trottoir de 1,8 m. Les trottoirs arrêtent aux coins :
    // jamais de trottoir par-dessus une rue. Le boulevard Desmarchais part vers l'est au nord du coin, barré avec des cônes.
    {
      const r = PG.route, nS = PG.nord, sS = PG.sud, bL = PG.briand, d = PG.desm, tr = 1.8, cFaceT = teinte("#a8a6a0");
      // un trottoir en dalle, à la hauteur du trottoir, avec sa face de bordure du bord de la rue (cote : "s0", "s1", "l0" ou "l1")
      const dalleT = (s0, s1, l0, l1, faces, y = HT) => {
        zone("trottoir", s0, s1, Math.min(l0, l1), Math.max(l0, l1), y, cTrot, 3);
        for (const f of faces) {
          const u = ch.f("uni", (s0 + s1) / 2), [a, b] = f[0] === "s" ? (f === "s0" ? [[s0, l1], [s0, l0]] : [[s1, l0], [s1, l1]]) : f === "l0" ? [[s0, l0], [s1, l0]] : [[s1, l1], [s0, l1]];
          u.quad(P(a[0], a[1], -.05), P(b[0], b[1], -.05), P(b[0], b[1], y), P(a[0], a[1], y), cFaceT); u.quad(P(b[0], b[1], -.05), P(a[0], a[1], -.05), P(a[0], a[1], y), P(b[0], b[1], y), cFaceT);
        }
      };
      const gazonT = (s0, s1, l0, l1) => zone("gazon", s0, s1, Math.min(l0, l1), Math.max(l0, l1), HT + .012, teinte("#4b7a2e"), 5);
      // la rue Briand, prolongée au nord jusqu'au boulevard Desmarchais
      ruban("route", [P(PG.briandN, bL), P(556, bL)].map((p) => [p[0], p[2]]), r, -.012, cRue);
      for (const [a, b, l0, l1] of BOSSES) { const f = ch.f("route", a), n = 16, e = 3, L = [l0 + 1e-4, l0 + .5, l1 - .5, l1 - 1e-4]; // la bosse elle-même, en asphalte un brin plus foncé
        for (let i = 0; i < n; i++) { const s0 = a + ((b - a) * i) / n + 1e-4, s1 = a + ((b - a) * (i + 1)) / n - 1e-4;
          for (let j = 0; j < 3; j++) { const la = L[j], lb = L[j + 1], h = (ss, ll) => bosse(ss, ll) + .003;
            aPlat(f, P(s0, la, h(s0, la)), P(s0, lb, h(s0, lb)), P(s1, lb, h(s1, lb)), P(s1, la, h(s1, la)), fonce(cRue, .93), [la / e, s0 / e, lb / e, s1 / e]); } } }
      // Desmarchais (relevé satellite) : part de Briand vers l'est, chaussée de 9,5 m, centrée à s 490,6 au coin; après les cônes
      // elle penche de 0,2 m vers le sud par mètre vers l'est, comme pour vrai.
      const lA = bL - r, lB = -146, dW = PG.desmL, axe = [[d, lA], [d, lA - 4], [d + PG.desmP * (lA - 4 - lB), lB]];
      const xz = (q, ds = 0) => q.map(([ss, ll]) => { const p = P(ss + ds, ll); return [p[0], p[2]]; });
      ruban("route", xz(axe), dW, -.012, cRue);
      // un trottoir qui suit une ligne, avec sa face de bordure du bord de la rue (pis au bout du côté de Briand)
      const trottoirLigne = (pts, demi, centreRue) => {
        ruban("trottoir", pts, demi, HT, cTrot, 3);
        const n = pts.length, cotes = [], u = ch.f("uni", PG.desm);
        for (let i = 0; i < n; i++) {
          const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L;
          cotes.push([[pts[i][0] - nx * demi, pts[i][1] - nz * demi], [pts[i][0] + nx * demi, pts[i][1] + nz * demi]]);
        }
        const k = Math.hypot(cotes[0][0][0] - centreRue[0], cotes[0][0][1] - centreRue[1]) < Math.hypot(cotes[0][1][0] - centreRue[0], cotes[0][1][1] - centreRue[1]) ? 0 : 1;
        const face = (A, B) => { u.quad([A[0], -.05, A[1]], [B[0], -.05, B[1]], [B[0], HT, B[1]], [A[0], HT, A[1]], cFaceT); u.quad([B[0], -.05, B[1]], [A[0], -.05, A[1]], [A[0], HT, A[1]], [B[0], HT, B[1]], cFaceT); };
        for (let i = 0; i < n - 1; i++) face(cotes[i][k], cotes[i + 1][k]);
        face(cotes[0][0], cotes[0][1]);
      };
      // les deux coins du parc où la course tourne sont arrondis (rayon de bordure de 4 m), comme pour vrai
      const R = PG.coin, arc = (cs, cl, a0, a1) => { // la bande de trottoir qui suit l'arc de bordure
        const f = ch.f("trottoir", cs), u = ch.f("uni", cs), n = 10, y = HT + .03, pt = (rho, t) => P(cs + rho * Math.cos(t), cl + rho * Math.sin(t), y);
        for (let i = 0; i < n; i++) {
          const t0 = a0 + ((a1 - a0) * i) / n, t1 = a0 + ((a1 - a0) * (i + 1)) / n, A0 = pt(R, t0), A1 = pt(R, t1), B0 = pt(R - tr, t0), B1 = pt(R - tr, t1);
          f.quad(B0, A0, A1, B1, cTrot, [0, 0, 1, 1]); f.quad(A0, B0, B1, A1, cTrot, [0, 0, 1, 1]);
          const b0 = [A0[0], -.05, A0[2]], b1 = [A1[0], -.05, A1[2]]; u.quad(b0, b1, A1, A0, cFaceT); u.quad(b1, b0, A0, A1, cFaceT);
        }
      };
      arc(nS + r + R, bL + r + R, Math.PI, Math.PI * 1.5); arc(sS - r - R, bL + r + R, -Math.PI / 2, 0);
      // rue du Parc-Garneau, côté nord : trottoir du parc (au sud) pis gazon + trottoir des maisons (au nord)
      dalleT(nS + r, nS + r + tr, -EXT, bL + r + R, ["s0"], HT + .03);
      gazonT(nS - r - 1.2, nS - r, -EXT, bL + r + tr); dalleT(nS - r - 1.2 - tr, nS - r - 1.2, -EXT, bL + r + tr, ["s1"]);
      // rue du Parc-Garneau, côté sud : trottoir du parc (au nord) pis gazon + trottoir des maisons (au sud)
      dalleT(sS - r - tr, sS - r, -EXT, bL + r + R, ["s1"], HT + .03);
      gazonT(sS + r, sS + r + 1.5, -EXT, bL + r + tr); dalleT(sS + r + 1.5, sS + r + 1.5 + tr, -EXT, bL + r + tr, ["s0"]);
      dalleT(sS + r, 556, bL + r + tr, bL + r, ["l1", "s0"]); // Briand, côté ouest, au sud du parc
      // rue Briand : le trottoir du parc entre les deux coins, le gazon entre le parc pis le trottoir; le trottoir d'en face, du coin de Desmarchais au bout
      dalleT(nS + r + R, sS - r - R, bL + r + tr, bL + r, ["l1"], HT + .03); gazonT(470, sS - r - tr, -65.9, bL + r + tr);
      dalleT(PG.briandN, nS - r, bL + r + tr, bL + r, ["l1", "s1"]);
      // l'asphalte dans les deux coins arrondis du parc (en dehors de la courbe de bordure)
      zone("route", nS + r, nS + r + R, bL + r, bL + r + R, -.013, cRue, 8); zone("route", sS - r - R, sS - r, bL + r, bL + r + R, -.013, cRue, 8);
      dalleT(d + dW + tr, 556, bL - r, bL - r - tr, ["l0"]); dalleT(PG.briandN, d - dW - tr, bL - r, bL - r - tr, ["l0"]);
      // Desmarchais : un trottoir de chaque bord, qui part du coin de Briand
      const cR = P(d, lA - 1); trottoirLigne(xz(axe, -dW - tr / 2), tr / 2, [cR[0], cR[2]]); trottoirLigne(xz(axe, dW + tr / 2), tr / 2, [cR[0], cR[2]]);
      // barrée avec une rangée de cônes, pis un mur invisible en arrière : on passe pas
      for (let k = 0; k < 8; k++) { const p = P(d - 4.4 + k * 1.26, lA - 2.6); cones.push({ x: p[0], z: p[2] }); }
      solide(d - dW, lA - 4.2, d + dW, lA - 4.2);
    }
    // terrains le long du boulevard
    const gaz = teinte("#4b7a2e"); // un gazon d'été, pas fluo
    zone("gazon", 44, 104, -20, -10.5, HT + .012, gaz, 5);                  // pelouse de l'Habitation Lévis
    // la place au coin De Biencourt : bandes de gazon, promenade en pavés
    zone("gazon", 104.3, 112.1, -46, -10.5, HT + .012, gaz, 5);
    zone("pave", 112.1, 116.3, -52, -10.5, HT + .008, teinte("#f6e9d3"), 2);
    zone("route", 155.6, 162.8, -24, -13.05, HT + .03, teinte("#a5a3bd"), 8);    // au nord de la caisse : un stationnement, pas une place
    zone("trottoir", 86, 127.5, 12.2, 19, HT - .004, teinte("#e9dccb"), 3);   // parvis de l'église
    zone("gazon", 127.5, 146, 10.6, 48, HT + .012, gaz, 5);                  // jardin
    zone("gazon", 261, 274.5, -50, -10.5, HT + .012, gaz, 5);                // petit coin vert à côté de la biblio
    zone("gazon", 281, 292, -24, -10.5, HT + .012, gaz, 5);
    zone("route", 263, 292.3, -50, -17, HT + .02, teinte("#a5a3bd"), 8);      // stationnement
    zone("route", 438, 446, 7, 27, -.008, cRuelle, 8);                        // entrée à côté de l'Église du Christ

    // le parc Garneau
    const parc = paires(CARTE.parc).map(([x, z]) => { const q = Trajet.projette(x, z); if (q.lat <= -12.3) return [x, z]; const p = P(q.s, -12.3); return [p[0], p[2]]; }); // trottoir plus large devant le parc
    { const f = ch.f("gazon", 505); const i0 = f.P.length / 3; for (const p of parc) f.s(p[0], HT + .02, p[1], 0, 1, 0, teinte("#4b7a2e"), p[0] / 5, p[1] / 5); for (const [a, b, c] of triangule(parc)) f.I.push(i0 + a, i0 + c, i0 + b); }
    for (const l of CARTE.sentiers) ruban("trottoir", paires(l), 1.35, HT + .04, teinte("#ffe2ae"), 3);
    // la place du monument, où les sentiers se rejoignent : les dalles carrées posées en diagonale, du gazon dans les joints (photo d'Éric, déc. 2026)
    zone("dalles", 497.5, 512.1, -41.9, -34.4, HT + .055, teinte("#ffffff"), 2);
  }

  // ================================================================= MARQUAGE AU SOL
  // Les craques, les craques remplies (goudron), les nids-de-poule pis les rapiéçages vus sur les images, à leur place (s, lat).
  // On les ajoute au fur pis à mesure, chaque fois qu'une image en montre (le prompt : « Les craques pis les trous »).
  const FISSURES = [
    // rue Briand, entre le dos d'âne pis le 6358 : la chaussée craquée (Street View, nov. 2022, vers le nord)
    { t: "fente", sur: "rue", p: [[520.95, -72.2], [520.75, -72.8], [520.6, -73.5], [520.3, -74.4]] },
    { t: "fente", sur: "rue", p: [[523.6, -74.0], [524.1, -74.0], [524.4, -74.15], [524.8, -74.2]] },
    { t: "fente", sur: "rue", p: [[524.1, -74.0], [524.25, -74.3]] },
    { t: "fente", sur: "rue", p: [[523.3, -75.45], [523.9, -75.5], [524.3, -75.4]] },
    { t: "fente", sur: "rue", p: [[522.6, -76.2], [523.4, -76.2], [524.1, -76.25], [524.5, -76.2]] },
    // rue Briand, côté est : le trottoir craqué au pied du lampadaire, entre le 6340 pis le 6358 (image de la Ville, juillet 2025)
    { t: "fente", sur: "trottoir", p: [[514.8, -80.2], [515.3, -80.9], [515.9, -81.6]] },
    { t: "fente", sur: "trottoir", p: [[516.6, -80.1], [517.4, -80.6], [518.2, -81.0]] },
  ];
  function fissures() {
    const sorte = { fente: [.035, "#3a3835"], goudron: [.07, "#161616"] };
    for (const f of FISSURES) {
      const y = f.sur === "trottoir" ? HT + .013 : .013, fj = ch.f("marque", f.p[0][0]);
      if (f.t === "rapiece" || f.t === "trou") { // un morceau d'asphalte (rapiéçage) ou un trou : le contour, rempli
        const k = teinte(f.col || (f.t === "trou" ? "#2f2e30" : "#4b4a50")), q = f.p.map(([s, l]) => P(s, l, y)), c = q.reduce((v, w) => [v[0] + w[0] / q.length, v[1] + w[1] / q.length, v[2] + w[2] / q.length], [0, 0, 0]);
        for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; fj.quad(c, a, b, b, k); fj.quad(c, b, a, a, k); }
        continue;
      }
      const [w, col] = sorte[f.t], k = teinte(col);
      for (let i = 0; i < f.p.length - 1; i++) {
        const [s0, l0] = f.p[i], [s1, l1] = f.p[i + 1], n = Math.hypot(s1 - s0, l1 - l0) || 1, os = -(l1 - l0) / n * w / 2, ol = (s1 - s0) / n * w / 2;
        const a = P(s0 + os, l0 + ol, y), b = P(s1 + os, l1 + ol, y), c = P(s1 - os, l1 - ol, y), d = P(s0 - os, l0 - ol, y);
        fj.quad(a, b, c, d, k); fj.quad(d, c, b, a, k);
      }
    }
  }
  function marquage() {
    const bl = teinte("#ffffff"), ja = teinte("#ffc72b");
    const m = (s0, s1, l0, l1, c) => dalle(ch.f("marque", s0), s0, s1, Math.min(l0, l1), Math.max(l0, l1), .014, c);
    for (const [a, b] of [[-95, -10], [12, 110], [131, 321], [343, 456], [476, 534], [556, 650], [672, 745]]) for (let s = a; s < b; s += 8) m(s, Math.min(b, s + 8), -.11, .11, ja);
    const zebre = (s, c, l0 = -5.7) => { for (let l = -5.7; l < 5.8; l += 1.02) if (l >= l0) m(s - 1.5, s + 1.5, l, l + .52, c); };
    for (const s of [-9.5, 6.9, 324, 339.6]) zebre(s, bl); // (Jacques-Hertel sud : à 6,9, pas à 9,6 — trois images d'août 2024 s'entendent)
    // les passages de Jacques-Hertel, de chaque bord de Monk (les barres dans le sens de la rue, aux 1,02 m), pis celui de Parc-Garneau
    // nord au Monk Café (Street View, août 2024)
    for (let s = -5.3; s < 2.6; s += 1.02) m(s, s + .52, 6.9, 8.9, bl);
    for (let s = -4.6; s < 4.1; s += 1.02) m(s, s + .52, -9.4, -6.8, bl);
    for (let s = 458.6; s < 467.9; s += 1.02) m(s, s + .52, -9.0, -6.9, bl);
    for (const s of [114.5, 126]) zebre(s, bl, -4.3); // le passage arrive sur les avancées de trottoir
    for (const s of [456.5, 471, 537.8, 552]) zebre(s, ja);
    for (const [s, c] of [[-12.3, 1], [10.4, -1], [111.8, 1], [128.8, -1], [321.2, 1], [342.6, -1]]) m(s - .2, s + .2, c * .2, c * 6.1, bl);
    // les deux triangles jaunes du dos d'âne de Monk, voie vers le nord : SUR la bosse au sud de la ligne d'arrêt de De Biencourt, la
    // base au sud (131,6), la pointe vers le nord (130). (Avant, y étaient au nord du passage : pas de bosse là.)
    { const fj = ch.f("marque", 130.8); for (const l of [-1.1, -2.85]) for (let k = 0; k < 4; k++) {
      const sa = 131.6 - .4 * k, sb = sa - .4, wa = .55 * (1 - k / 4), wb = .55 * (1 - (k + 1) / 4), ha = bosse(sa, l) + .008, hb = bosse(sb, l) + .008;
      aPlat(fj, P(sa, l - wa, ha), P(sa, l + wa, ha), P(sb, l + Math.max(wb, .005), hb), P(sb, l - Math.max(wb, .005), hb), ja, [0, 0, 1, 1]); } }
    // rue Briand : le dos d'âne avec ses trois triangles jaunes peints SUR la montée de la bosse, la base au nord pis la pointe vers le sud
    // (Street View, oct. 2023, mesuré : la base à 512,3, la pointe à 513,9)
    { const fj = ch.f("marque", 512.8); for (const l of [-73.15, -75.0, -77.0]) for (let k = 0; k < 4; k++) {
      const sa = 512.3 + .4 * k, sb = sa + .4, wa = .62 * (1 - k / 4), wb = .62 * (1 - (k + 1) / 4), ha = bosse(sa, l) + .008, hb = bosse(sb, l) + .008;
      aPlat(fj, P(sa, l - wa, ha), P(sa, l + wa, ha), P(sb, l + Math.max(wb, .005), hb), P(sb, l - Math.max(wb, .005), hb), ja, [0, 0, 1, 1]); } }
    fissures();
    // cases de stationnement
    const libre = (s, c) => CARTE.ouvertures.every((o) => o[1] !== c || Math.abs(o[0] - s) > o[2] + 3.5);
    for (const c of [1, -1]) for (let s = 20; s < 640; s += 6.4) if (libre(s, c) && libreIci(s, c * 4.7, .2) && Math.abs(s - 332) > 14 && Math.abs(s - 120) > 13 && !(c < 0 && s > 215 && s < 256) && !(c > 0 && s > 196 && s < 247) && !(c > 0 && s > 286 && s < 362) && !(c < 0 && s > 456 && s < 552)) { m(s - .07, s + .07, c * 4.3, c * 5.1, bl); m(s - .6, s + .6, c * 4.23, c * 4.37, bl); }
    // zone hachurée devant la caserne
    const f = ch.f("marque", 236), tr = (s0, l0, s1, l1) => { const a = P(s0, l0, .014), b = P(s1, l1, .014), dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz), x = (-dz / L) * .1, z = (dx / L) * .1; f.quad([a[0] - x, .014, a[2] - z], [a[0] + x, .014, a[2] + z], [b[0] + x, .014, b[2] + z], [b[0] - x, .014, b[2] - z], ja); };
    // (déc. 2026 : de 233 à 251 d'après Street View d'août 2024 calé sur les arbres; pas de hachures devant les portes de garage)
    tr(233, -2.9, 251, -2.9); tr(233, -6.1, 251, -6.1); for (let s = 233; s < 250.9; s += 4.5) { tr(s, -2.9, s + 4.5, -6.1); tr(s, -6.1, s + 4.5, -2.9); }
    // l'autre zone hachurée jaune, côté ouest, devant le 6029 pis l'école de MMA (photos)
    tr(198, 4.25, 246, 4.25); tr(198, 6.15, 246, 6.15); tr(198, 4.25, 198, 6.15); tr(246, 4.25, 246, 6.15); for (let s = 198; s < 245; s += 4) { tr(s, 4.25, s + 4, 6.15); tr(s, 6.15, s + 4, 4.25); }
    // Jolicoeur : les deux traverses à bandes blanches de chaque bord de Monk, les lignes d'arrêt, la ligne jaune du centre
    for (const c of [1, -1]) {
      for (let s = 326.9; s < 336.4; s += 1.02) { const l0 = c * 10.3, l1 = c * 13.3, a = sJ((l0 + l1) / 2) - 331.6; m(s + a, s + a + .52, l0, l1, bl); }
      const la = c * 14.2, sa = sJ(la); m(c > 0 ? sa + .2 : sa - 4.8, c > 0 ? sa + 4.8 : sa - .2, la - .2, la + .2, bl);
      for (let l = 15; l < 78; l += 6) { const a = c * l, b = c * Math.min(78, l + 6); const fj = ch.f("marque", 331); fj.quad(P(sJ(a) - .06, a, .014), P(sJ(a) + .06, a, .014), P(sJ(b) + .06, b, .014), P(sJ(b) - .06, b, .014), ja); }
    }
    // (les bouches d'égout pis les rapiéçages au hasard sont partis : inventés. Les vrais couvercles d'égout, les grilles de puisard pis les
    // plaques de fonte des coins sont dans mobilier(), aux places relevées sur Street View)
    const R = hasard(77);
    for (const [s, l] of NIDS) {
      const p = P(s, l), q = ch.f("marque", s), a = R() * 6;
      const tache = (r, y, c) => { const i0 = q.s(p[0], y, p[2], 0, 1, 0, c); for (let i = 0; i <= 12; i++) { const b = (i / 12) * TAU, k = r * (.78 + .28 * Math.sin(b * 3 + a)); q.s(p[0] + Math.cos(b) * k, y, p[2] + Math.sin(b) * k * .85, 0, 1, 0, c); } for (let i = 1; i <= 12; i++) q.I.push(i0, i0 + i + 1, i0 + i); };
      tache(.95, .013, teinte("#6a6f92")); tache(.7, .017, teinte("#474b6b")); tache(.4, .021, teinte("#34375a"));
    }
    damier(S_ARRIVEE, 1.2); // le damier de l'arrivée, au coin de Denonville (déc. 2026; avant : à Jacques-Hertel)
  }
  const NIDS = []; // les nids-de-poule pis leurs cônes : pas sur les photos, on les enlève
  function damier(s, larg) {
    const f = ch.f("marque", s), n = 16, k = 3;
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) dalle(f, s - larg / 2 + (j * larg) / k, s - larg / 2 + ((j + 1) * larg) / k, -DEMI_RUE + (i * 2 * DEMI_RUE) / n, -DEMI_RUE + ((i + 1) * 2 * DEMI_RUE) / n, .02, (i + j) % 2 ? teinte("#ffffff") : teinte(ENCRE));
  }

  // ================================================================= MORCEAUX DE FAÇADE (repère local)
  const N = teinte(ENCRE), CREME = teinte("#fffdf5");
  const bloc = (f, x0, y0, z0, x1, y1, z1, col, e, gr) => { // boîte avec texture à l'échelle; gr : [bas, haut] (un morceau d'une bande plus haute)
    const b = gr ? gr[0] : fonce(col, .88), g = [b, b, gr ? gr[1] : col, gr ? gr[1] : col];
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
  function balcon(A, x, y, w, prof, col, fer, acces = {}) {
    if (y < 1.8) emprise(A.uni,x,0,x+w,prof);
    A.uni.boite(x, y - .2, 0, x + w, y, prof, col, { haut: mele(col, BLANC, .25) });
    const g = A.grille;
    const face = (a, b) => {
      if (b - a > .01) g.quad([a, y, prof - .05], [b, y, prof - .05], [b, y + 1, prof - .05], [a, y + 1, prof - .05], fer, [0, 0, b-a, 1]);
    };
    if (acces.face) { face(x, acces.face[0]); face(acces.face[1], x+w); }
    else face(x, x+w);
    if (acces.sens !== 1) g.quad([x + w - .04, y, prof], [x + w - .04, y, 0], [x + w - .04, y + 1, 0], [x + w - .04, y + 1, prof], fer, [0, 0, prof, 1]);
    if (acces.sens !== -1) g.quad([x + .04, y, 0], [x + .04, y, prof], [x + .04, y + 1, prof], [x + .04, y + 1, 0], fer, [0, 0, prof, 1]);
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
  // Façades refaites d'après les photos (Street View, août 2024) : les portes pis les fenêtres à leur vraie place.
  // rez : [sorte, début, fin] en fraction de la largeur (vu de la rue, de gauche à droite); haut : [centre, largeur, dessin, hauteur].
  const FEN = {
    547330002: { rez: [["vitrine", .03, .42], ["verre", .44, .56], ["vitrine", .58, .97]], haut: [[.13, 1.5], [.38, 1.7, "large2"], [.62, 1.7, "large2"], [.87, 1.5]] },            // Dollarium
    547330010: { rez: [["vitrine", .03, .3], ["verre", .32, .4], ["vitrine", .42, .62], ["porte", .64, .71], ["vitrine", .73, .97]], haut: [[.3, 3.6, "large2", 1.5], [.7, 3.6, "large2", 1.5]] }, // Physiothérapie
    547330005: { rez: [["noir", .05, .58], ["porte", .61, .68], ["noir", .71, .95]], haut: [[.12, .7, "f1", 2], [.25, .7, "f1", 2], [.38, .7, "f1", 2], [.51, .7, "f1", 2], [.64, .7, "f1", 2], [.77, .7, "f1", 2], [.9, .7, "f1", 2]] }, // le temple
    547330003: { rez: [["vitrine", .05, .6], ["porte", .66, .95]], haut: [[.5, 1.2]] },                                                                   // Dépanneur Gatal
    547329998: { rez: [["grille", .04, .34], ["verre", .37, .55], ["grille", .58, .86], ["porte", .89, .985]], haut: [[.2, .9, "f0", 1.5], [.5, 1.9, "large2", 1.5], [.8, .9, "f0", 1.5]] }, // le 6211
    1046862583: { rez: [["verre", .06, .13], ["vitrine", .14, .95]], haut: [[.0625, 1.5, "f2", 1.5], [.1875, 1.5, "f2", 1.5], [.3125, 1.5, "f2", 1.5], [.4375, 1.5, "f2", 1.5], [.5625, 1.5, "f2", 1.5], [.6875, 1.5, "f2", 1.5], [.8125, 1.5, "f2", 1.5], [.9375, 1.5, "f2", 1.5]] }, // H2O MMA
    1046866425: { rez: [["porte", .03, .12], ["vitrine", .14, .5], ["verre", .52, .6], ["vitrine", .62, .96]], haut: [[.3, 1.3], [.7, 1.3]] },           // Candylabs
    1046862582: { rez: [["vitrine", .05, .6], ["verre", .62, .75], ["porte", .85, .95]], haut: [[.3, 1.5], [.7, 1.5]] },                                  // Les Trouvailles
    1046862581: { rez: [["vitrine", .05, .64], ["verre", .68, .8], ["porte", .86, .96]], haut: [[.3, 1.4], [.7, 1.4]] },                                  // Prime Time
    1046862580: { rez: [["vitrine", .05, .45], ["verre", .47, .57], ["vitrine", .6, .85], ["porte", .88, .97]], haut: [[.25, 1.2], [.7, 1.2]], balcons: [[.05, .5, 1]] }, // Coiffure Inter Plus
    1046862586: { rez: [["porte", .06, .18], ["vitrine", .2, .68], ["porte", .72, .84]], haut: [[.3, 1.4], [.72, 1.4]] },                                 // Terry & Bill
    1046862592: { rez: [["vitrine", .05, .6], ["verre", .65, .82]], haut: [] },                                                                           // la galerie du 5975
    1046862589: { rez: [["vitrine", .05, .6], ["porte", .65, .78], ["vitrine", .8, .95]], haut: [[.3, 1.3], [.7, 1.3]] },                                 // Poulet Fou
    1046862588: { rez: [["vitrine", .05, .42], ["verre", .45, .6], ["vitrine", .62, .95]], haut: [[.25, 1.2], [.72, 1.2]], balcons: [[.5, .95, 0], [.5, .95, 1]] }, // Ongle Spa
    1046886049: { rez: [["vitrine", .05, .6], ["verre", .66, .82]], haut: [] },                                                                           // EuroFishing
  };
  function facadeVue(A, b, L, R, f) {
    const t = teinte(b.t), u = A.uni, rc = b.rc && b.rc[0] === "#" ? teinte(b.rc) : mele(t, BLANC, .2), rez = 3.75, nE = Math.max(0, Math.floor(b.n + .05) - 1);
    u.boite(.04, 0, 0, L - .04, rez, .1, rc, { bas: fonce(rc, .82) });
    for (const [sorte, a, z] of f.rez) {
      const x0 = a * L, x1 = z * L, w = x1 - x0;
      if (sorte === "porte") { A.deco.panneau(x0, .05, .12, w, 2.35, BLANC, uvDeco("p" + (b.id % 3))); u.boite(x0 - .07, 2.4, .1, x1 + .07, 2.52, .22, fonce(rc, .78)); }
      else if (sorte === "verre") { A.deco.panneau(x0, .05, .12, w, 2.6, BLANC, uvDeco("p3")); u.boite(x0 - .07, 2.65, .1, x1 + .07, 2.77, .22, fonce(rc, .78)); }
      else { A.deco.panneau(x0, .45, .12, w, 2.3, BLANC, uvDeco(sorte === "noir" ? "verreNoir" : "v" + ((b.id + ((a * 10) | 0)) % 4))); u.boite(x0 - .05, .3, .1, x1 + .05, .45, .3, fonce(rc, .85));
        if (sorte === "grille") for (let x = x0 + .08; x < x1; x += .16) u.boite(x, .45, .17, x + .05, 2.75, .2, teinte("#f4f4f2")); }
    }
    u.boite(0, rez - .94, 0, L, rez + .06, .2, t, { haut: mele(t, BLANC, .4) });
    if (b.a) auvent(A, .25, L - .5, 2.42, 2.95, 1.3, teinte(b.a[0]), teinte(b.a[1]));
    if (b.e) enseigne(A, b.e[0], b.e[1], b.e[2], (f.ens ?? .5) * L, rez - .88, L - .7);
    for (let e = 0; e < nE; e++) { const y = 3.85 + e * 3.15 + .72; for (const [cx, w, nom, h] of f.haut) fenetre(A, nom || "f" + ((b.id >> 2) % 4), cx * L - w / 2, y, w, h || 1.7, t); }
    for (const [a, z, e] of f.balcons || []) if (e < nE) balcon(A, a * L, 3.85 + e * 3.15 + .04, (z - a) * L, 1.15, fonce(t, .9), teinte("#34364f"));
  }
  // ================================================================= FAÇADES RELEVÉES UNE PAR UNE (js/facades.js)
  // Chaque porte, fenêtre, vitrine pis enseigne à sa vraie place, avec ce qu'il y a pour vrai dans les vitres.
  const POL = "Arial, Helvetica, sans-serif";
  function vitreUV(contenu, w, h, detail, den=false) {
    const perso = contenu.includes("aff:"), q = (v, m) => Math.max(16, Math.round(v / m) * m);
    const W = perso ? borne(Math.round(w * 60), 32, 720) : Math.min(224, q(w * 40, 16)), Hh = perso ? borne(Math.round(h * 60), 32, 448) : Math.min(192, q(h * 40, 16)); // une vitre simple (noire, voile, store) a pas besoin de plus : ça laisse la place aux dessins
    if(den && !perso) return Enseignes.unique("refletDen|"+contenu+"|"+W+"|"+Hh,W,Hh,g=>{
      Vitres.dessine(g,W,Hh,contenu,detail);
      const reflet=g.createLinearGradient(0,0,W*.12,Hh);
      reflet.addColorStop(0,"rgba(11,23,39,.58)");
      reflet.addColorStop(.15,"rgba(128,188,229,.48)");
      reflet.addColorStop(.63,"rgba(82,122,161,.24)");
      reflet.addColorStop(1,"rgba(18,31,47,.32)");
      g.fillStyle=reflet; g.fillRect(0,0,W,Hh);
      // Reflet diffus de la canopée peint dans la vitre existante. Garder les
      // stores et les voiles lisibles sans ajouter de cases à l’atlas.
      const R=hasard(83*W+17*Hh+contenu.length);
      g.save();
      g.globalAlpha=contenu==="noir" ? .09 : .045;
      g.fillStyle="#acd5f5";g.fillRect(0,0,W,Hh*.45);
      for(let i=0;i<120;i++){
        const x=R()*W,y=Hh*(.28+.16*Math.sin(x/W*3.5)+R()*.36);
        g.fillStyle=i%5===0?"#838f62":"#142e32";
        g.beginPath();g.arc(x,y,(.018+R()*.071)*W,0,TAU);g.fill();
      }
      g.restore();
      g.strokeStyle="rgba(9,22,34,.6)"; g.lineWidth=3; g.strokeRect(0,0,W,Hh);
    });
    return Enseignes.unique((detail ? "verre|" : "v|") + contenu + "|" + W + "|" + Hh, W, Hh, (g) => Vitres.dessine(g, W, Hh, contenu, detail));
  }
  // Le mur avec des trous (au ras du sol) là où les portes sont reculées.
  function murTrous(A, L, H, c, mat, e, trous, balcons=[]) {
    // Occultation ambiante précalculée au niveau des dalles relevées.
    const niveaux=[.69,H-.29], limites=[0,L];
    for(const [,g,d,y,prof] of balcons){
      niveaux.push(y-Math.min(1,prof*.7),y-.13,y+.07);
      limites.push(g*L-.24,g*L,d*L,d*L+.24);
    }
    niveaux.sort((a,b)=>a-b);
    const b = fonce(c, .82), d = (L * 13.7) % 1, col = (y,x) => {
      const base=mele(b,c,(y+.05)/(H+.05));
      if(!A.den) return base;
      const rebond=1.18-.54*Math.max(0,1-(y+.05)/.74)-.42*Math.max(0,1-(H-y)/.29);
      let ombre=1;
      for(const [,g,d,h,prof] of balcons){
        const dx=Math.max(g*L-x,x-d*L,0);
        const dy=y>h-.13 ? (y-h+.13)/.2 : (h-.13-y)/Math.max(.1,Math.min(1,prof*.7)-.13);
        ombre=Math.min(ombre,.54+.46*borne(Math.max(dx/.24,dy),0,1));
      }
      return fonce(base,rebond*ombre);
    }, M = A[mat];
    const bandeMur = (xa, xb, ya, yb) => { if (xb - xa < 1e-3 || yb - ya < 1e-3) return; M.quad([xa, ya, 0], [xb, ya, 0], [xb, yb, 0], [xa, yb, 0], [col(ya,xa), col(ya,xb), col(yb,xb), col(yb,xa)], [d + xa / e, (ya + .05) / e, d + xb / e, (yb + .05) / e]); };
    const q=(xa,xb,ya,yb)=>{
      if(A.den) for(const coupe of niveaux){
        if(ya<coupe && coupe<yb){ bandeMur(xa,xb,ya,coupe); ya=coupe; }
      }
      bandeMur(xa,xb,ya,yb);
    };
    // Décomposer aussi en hauteur pour deux niches superposées (Monk).
    const xs=[...new Set([...limites.filter(x=>x>=0&&x<=L),...trous.flatMap(([a,b])=>[a,b])])].sort((a,b)=>a-b);
    for(let i=1;i<xs.length;i++){
      const a=xs[i-1],b=xs[i];
      let y=-.05;
      for(const [,,haut,bas=-.05] of trous.filter(([x,z])=>x<=a && z>=b).sort((p,q)=>(p[3]??-.05)-(q[3]??-.05))){
        q(a,b,y,bas); y=Math.max(y,haut);
      }
      q(a,b,y,H);
    }
  }
  // Le renfoncement d'une porte reculée : les deux côtés, le plafond, le plancher.
  function niche(A, x0, x1, y1, r, cMur, sol, yf = HT) { // yf : la hauteur du plancher (une entrée montée de quelques marches)
    const bas=yf>=2 ? yf : -.05, u = A.uni, m1 = fonce(cMur, .78), m2 = fonce(cMur, .62);
    u.quad([x0, bas, 0], [x0, bas, -r], [x0, y1, -r], [x0, y1, 0], [m1, m2, m2, m1]);
    u.quad([x1, bas, -r], [x1, bas, 0], [x1, y1, 0], [x1, y1, -r], [m2, m1, m1, m2]);
    u.quad([x0, y1, 0], [x0, y1, -r], [x1, y1, -r], [x1, y1, 0], fonce(cMur, .55));
    u.quad([x0, bas, -r - .03], [x1, bas, -r - .03], [x1, y1, -r - .03], [x0, y1, -r - .03], fonce(cMur, .7)); // le fond : jamais de trou au travers de la bâtisse (déc. 2026, la biblio)
    u.quad([x0, yf + .01, 0], [x1, yf + .01, 0], [x1, yf + .01, -r], [x0, yf + .01, -r], teinte(sol || "#c9c3b8"));
    if (yf > HT + .02 && yf < 2) u.quad([x0, -.05, .002], [x1, -.05, .002], [x1, yf + .01, .002], [x0, yf + .01, .002], fonce(teinte(sol || "#c9c3b8"), .86)); // la contremarche du devant
  }
  const cadreBoites = (u, x0, y0, x1, y1, ep, z0, z1, col) => { u.boite(x0 - ep, y0 - ep, z0, x1 + ep, y0, z1, col); u.boite(x0 - ep, y1, z0, x1 + ep, y1 + ep, z1, col); u.boite(x0 - ep, y0, z0, x0, y1, z1, col); u.boite(x1, y0, z0, x1 + ep, y1, z1, col); };
  const ELEMENTS = {
    // une rampe d'accès le long de la façade : le plan incliné en béton, de 0 au palier (haut), large de « larg », avec son garde-corps noir
    // du bord de la rue; sens = 1 : ça monte vers z, -1 : ça monte vers a (relevé des entrées, déc. 2026)
    rampe(A, L, e) {
      const [, a, z, haut, larg, sens, palier, cf] = e, u = A.uni, beton = teinte("#c4c0b8"), fer = teinte(cf || "#1e2023"), x0 = a * L, x1 = z * L, P = (palier || 0) * L;
      const y = (x) => HT + haut * borne(sens > 0 ? (x - x0) / Math.max(.1, x1 - P - x0) : (x1 - x) / Math.max(.1, x1 - x0 - P), 0, 1), n = 8;
      for (let i = 0; i < n; i++) { const p = x0 + ((x1 - x0) * i) / n, q = x0 + ((x1 - x0) * (i + 1)) / n; u.boite(p, HT - .05, .02, q, Math.max(y(p), y(q)), larg, beton); }
      const rail = (xa, xb) => { const k = Math.max(2, Math.round((xb - xa) / 1.2)); for (let i = 0; i <= k; i++) { const x = xa + ((xb - xa) * i) / k; u.boite(x - .025, y(x), larg - .08, x + .025, y(x) + .95, larg - .03, fer); }
        for (let i = 0; i < k; i++) { const p = xa + ((xb - xa) * i) / k, q = xa + ((xb - xa) * (i + 1)) / k; u.quad([p, y(p) + .92, larg - .05], [q, y(q) + .92, larg - .05], [q, y(q) + .97, larg - .05], [p, y(p) + .97, larg - .05], fer); u.quad([q, y(q) + .92, larg - .05], [p, y(p) + .92, larg - .05], [p, y(p) + .97, larg - .05], [q, y(q) + .97, larg - .05], fer); } };
      rail(x0, x1);
    },
    // un garde-corps de fer (palier d'entrée) : le devant de a à z, à la hauteur y, à « prof » du mur; cotes : "g" (côté a), "d" (côté z)
    garde(A, L, [, a, z, y, prof, cotes = "", col]) {
      const g = A.grille, fer = teinte(col || "#1e2023"), x0 = a * L, x1 = z * L;
      if (y < 1.8) {
        const bord = [[x0,prof],[x1,prof]];
        if (cotes.includes("g")) bord.unshift([x0,0]);
        if (cotes.includes("d")) bord.push([x1,0]);
        contour(g,bord,false);
      }
      g.quad([x0, y, prof], [x1, y, prof], [x1, y + .95, prof], [x0, y + .95, prof], fer, [0, 0, x1 - x0, .95]);
      if (cotes.includes("g")) g.quad([x0 + .03, y, 0], [x0 + .03, y, prof], [x0 + .03, y + .95, prof], [x0 + .03, y + .95, 0], fer, [0, 0, prof, .95]);
      if (cotes.includes("d")) g.quad([x1 - .03, y, prof], [x1 - .03, y, 0], [x1 - .03, y + .95, 0], [x1 - .03, y + .95, prof], fer, [0, 0, prof, .95]);
    },
    // une vraie photo (avec permission) collée derrière la vitre : x0, x1, y0, y1, nom dans PHOTOS (facades.js)
    photo(A, L, [, a, z, y0, y1, nom]) { A.photo.panneau(a * L, y0, .08, (z - a) * L, y1 - y0, BLANC, Photos.uv(nom)); },
    bande(A, L, e, c, t, trous, ouv) { // les bandes sont trouées vis-à-vis des portes reculées; avec { troue: true }, aussi vis-à-vis des vitrines, fenêtres pis portes
      const [, a, z, y0, y1] = e, x0 = a * L, x1 = z * L, o = e[8] || {};
      const tr = (trous || []).map(([p, q, h, bas=-1]) => [p, q, bas, h]).concat(o.troue ? ouv || [] : []).filter(([p, q, ya, yb]) => q > x0 + .01 && p < x1 - .01 && yb > y0 + .01 && ya < y1 - .01);
      if (!tr.length) { ELEMENTS.bande1(A, x0, x1, y0, y1, e); return; }
      const xs = [...new Set([x0, x1, ...tr.flatMap(([p, q]) => [p, q]).filter((x) => x > x0 && x < x1)])].sort((u, w) => u - w);
      for (let i = 0; i < xs.length - 1; i++) { // par lisières verticales : la bande au complet, moins les trous qui la traversent
        const xa = xs[i], xb = xs[i + 1]; if (xb - xa < 1e-3) continue;
        const vides = tr.filter(([p, q]) => p <= xa + 1e-4 && q >= xb - 1e-4).map(([, , ya, yb]) => [Math.max(ya, y0), Math.min(yb, y1)]).sort((u, w) => u[0] - w[0]);
        let y = y0; for (const [ya, yb] of vides) { if (ya > y + .005) ELEMENTS.bande1(A, xa, xb, y, ya, e, y0, y1); y = Math.max(y, yb); }
        if (y1 > y + .005) ELEMENTS.bande1(A, xa, xb, y, y1, e, y0, y1);
      }
    },
    bande1(A, x0, x1, y0, y1, [, , , , , col, pr = .035, mat], Y0 = y0, Y1 = y1) { // Y0, Y1 : la bande au complet (le dégradé suit la bande, pas le morceau)
      const k = teinte(col), f0 = (y0 - Y0) / (Y1 - Y0 || 1), f1 = (y1 - Y0) / (Y1 - Y0 || 1);
      if (mat === "pierre") { const kb = fonce(k, .88); bloc(A.pierre, x0, y0, 0, x1, y1, pr, k, 3, [mele(kb, k, f0), mele(kb, k, f1)]); return; }
      if (mat === "brique") { A.uni.boite(x0, y0, 0, x1, y1, pr - .004, fonce(k, .86)); const b = fonce(k, .9), d = (x0 * 7.3) % 1, gb = mele(b, k, f0), gh = mele(b, k, f1); A.mur.quad([x0, y0, pr], [x1, y0, pr], [x1, y1, pr], [x0, y1, pr], [gb, gb, gh, gh], [d + x0 / 2.4, y0 / 2.4, d + x1 / 2.4, y1 / 2.4]); return; }
      A.uni.boite(x0, y0, 0, x1, y1, pr, k, { haut: mele(k, BLANC, .15) });
    },
    vit(A, L, e, c) {
      const o = e[7] || {};
      if (o.recul) { // le vitrage au fond d'un renfoncement (rez reculé sous l'étage, entrée vitrée en retrait)
        if (!o.sansNiche) niche(A, e[1] * L, e[2] * L, o.haut || e[4], o.recul, o.murNiche ? teinte(o.murNiche) : c || teinte("#8a8a8a"), o.sol);
        for (const m of ["ens", "uni"]) A[m].empile(0, 0, -o.recul, 0); ELEMENTS.vit1(A, L, e); for (const m of ["ens", "uni"]) A[m].depile(); return;
      }
      if (!o.saillie) return ELEMENTS.vit1(A, L, e);
      const [, a, z, y0, y1, contenu, cadre] = e, s = o.saillie, X0 = a * L, X1 = z * L, d = Math.min(s, (X1 - X0) * .22), cad = teinte(cadre || "#3b3f44"), verre = teinte("#46525e");
      A.uni.boite(X0, 0, 0, X1, y0, s, teinte(o.allege || "#3e5a8a")); A.uni.boite(X0 - .03, y1, 0, X1 + .03, y1 + .14, s + .06, cad);
      for (const m of ["ens", "uni"]) A[m].empile(0, 0, s - .075, 0);
      ELEMENTS.vit1(A, L, ["vit", (X0 + d) / L, (X1 - d) / L, y0, y1, contenu, cadre, Object.assign({}, o, { saillie: 0, allege: 0 })]);
      for (const m of ["ens", "uni"]) A[m].depile();
      for (const [p, q] of [[X0, X0 + d], [X1, X1 - d]]) { // les deux côtés en biseau, vitrés, avec leur montant
        A.uni.quad([p, y0, 0], [q, y0, s], [q, y1, s], [p, y1, 0], verre); A.uni.quad([p, y1, 0], [q, y1, s], [q, y0, s], [p, y0, 0], verre);
        A.uni.boite(q - .035, y0, s - .1, q + .035, y1, s, cad);
      }
    },
    vit1(A, L, [, a, z, y0, y1, contenu, cadre, o = {}]) {
      const u = A.uni, X0 = a * L, X1 = z * L, cad = teinte(cadre || "#3b3f44"), ep = o.ep || .07, m = [0, ...(o.meneaux || []), 1];
      for (let i = 0; i < m.length - 1; i++) { const p = X0 + (X1 - X0) * m[i], q = X0 + (X1 - X0) * m[i + 1]; A.ens.panneau(p, y0, .075, q - p, y1 - y0, BLANC, vitreUV((o.vitres && o.vitres[i]) || contenu, q - p, y1 - y0, A.detail)); }
      cadreBoites(u, X0, y0, X1, y1, ep, 0, .14, cad);
      for (const f of o.meneaux || []) { const x = X0 + (X1 - X0) * f; u.boite(x - ep / 2, y0, 0, x + ep / 2, y1, .14, cad); }
      for (const y of [].concat(o.traverse || [])) u.boite(X0, y - ep / 2, 0, X1, y + ep / 2, .14, cad);
      if (o.allege) u.boite(X0 - ep, 0, 0, X1 + ep, y0 - ep, .09, teinte(o.allege));
    },
    plaqueMonk(A,L,[,a,b,y,h,nom,fond,lettre]){
      const w=nom==="5845"?96:288;
      const uv=atlasMonk.unique("monk-"+nom,w,44,(g,W,H)=>{
        g.fillStyle=fond;g.fillRect(0,0,W,H);
        texteAjuste(g,nom,W/2,H/2,W-10,H-8,{col:lettre,gras:"bold",police:"sans-serif"});
      });
      A.uni.boite(a*L,y,0,b*L,h,.18,teinte(fond));
      A.panneauxMonk.panneau(a*L,y,.19,(b-a)*L,h-y,BLANC,uv);
    },
    dentisteMonk(A,L) {
      const uv=atlasMonk.unique("dentiste5733",640,96,g=>{
        g.fillStyle="#17191e";g.fillRect(0,0,640,96);
        g.fillStyle="#fafafa";g.beginPath();g.arc(49,48,42,0,TAU);g.fill();
        g.fillStyle="#1a2332";g.textAlign="center";g.font="bold 14px serif";g.fillText("MONK",49,75);
        g.strokeStyle="#337298";g.lineWidth=3;g.beginPath();g.moveTo(49,20);
        g.bezierCurveTo(16,4,40,64,42,53);g.quadraticCurveTo(49,25,56,53);
        g.bezierCurveTo(58,64,82,4,49,20);g.stroke();
        g.textAlign="left";g.font="bold 48px serif";g.fillStyle="#507da6";g.fillText("CENTRE DENTAIRE",108,58,510);
        g.fillStyle="white";g.fillText("CENTRE DENTAIRE",106,56,510);
        g.font="bold 21px sans-serif";g.fillText("514-SOS-DENT",454,84);
      });
      A.panneauxMonk.panneau(.02,3.29,.18,L-.04,1.05,BLANC,uv);
    },
    fen(A, L, e, c, t) { const o = e[8] || {}; if (!o.z) return ELEMENTS.fen1(A, L, e, c, t); for (const m of ["ens", "uni"]) A[m].empile(0, 0, o.z, 0); ELEMENTS.fen1(A, L, e, c, t); for (const m of ["ens", "uni"]) A[m].depile(); },
    fen1(A, L, [, a, z, y0, y1, sorte, cadre, contenu, o = {}], c, t) {
      const u = A.uni, X0 = a * L, X1 = z * L, w = X1 - X0, h = y1 - y0, cad = teinte(cadre || "#ffffff"), ep = o.ep || .06, cx = (X0 + X1) / 2;
      if (A.detail && o.appui !== false) {
        // Filet d’ombre de l’appui au mur et retour du cadre, à l’intérieur de la baie.
        const ombre = fonce(c,.61);
        u.quad([X0-ep,y0-ep-.155,.007],[X1+ep,y0-ep-.155,.007],
          [X1+ep,y0-ep-.1,.007],[X0-ep,y0-ep-.1,.007],[c,c,ombre,ombre]);
        const joint = fonce(cad,.55);
        u.quad([X0,y0,.022],[X1,y0,.022],[X1,y0+.025,.022],[X0,y0+.025,.022],joint);
      }
      if(A.baiesDen) {
        const r=.132, ombre=fonce(c,.46), bord=fonce(c,.85);
        u.quad([X0,y0,0],[X0,y0,-r],[X0,y1,-r],[X0,y1,0],[bord,ombre,ombre,bord]);
        u.quad([X1,y0,-r],[X1,y0,0],[X1,y1,0],[X1,y1,-r],[ombre,bord,bord,ombre]);
        u.quad([X0,y1,-r],[X1,y1,-r],[X1,y1,0],[X0,y1,0],ombre);
        u.quad([X0,y0,0],[X1,y0,0],[X1,y0,-r],[X0,y0,-r],cad);
        u.empile(0,0,-r,0); A.ens.empile(0,0,-r,0);
      }
      const verre=A.refletDen || A.ens;
      // Même repère que le cadre, y compris les niches et baies en retrait.
      if(A.refletDen) verre.M=A.ens.M;
      verre.panneau(X0, y0, A.detail ? .017 : .05, w, h, BLANC, vitreUV(contenu || "noir", w, h, A.detail, A.den));
      cadreBoites(u, X0, y0, X1, y1, ep, 0, A.baiesDen ? .16 : .11, cad);
      if (sorte === "guil" || sorte === "croisee") u.boite(X0, y0 + h * (o.milieu || .5) - .035, .02, X1, y0 + h * (o.milieu || .5) + .035, .1, cad);
      if (sorte === "coul" || sorte === "batt" || sorte === "croisee") u.boite(cx - .03, y0, .02, cx + .03, y1, .1, cad);
      if (sorte === "imposte") u.boite(X0, y0 + h * .72 - .03, .02, X1, y0 + h * .72 + .03, .1, cad);
      if(A.baiesDen){
        u.depile(); A.ens.depile();
      }
      if (o.appui !== false) u.boite(X0 - .09, y0 - ep - .1, 0, X1 + .09, y0 - ep, .17, teinte(o.appui || t || "#e2ddd4"), { haut: mele(teinte(o.appui || t || "#e2ddd4"), BLANC, .25) });
      if (o.arc) A.uni.boite(X0 - .07, y1 + ep, 0, X1 + .07, y1 + ep + .27, .03, teinte(o.arc)); // l'arc de brique sur champ
      if (o.linteau) { const k = teinte(o.linteau); u.boite(X0 - .12, y1 + ep, 0, X1 + .12, y1 + ep + .24, .05, k); if (o.cle) u.boite(cx - .13, y1 + ep - .02, 0, cx + .13, y1 + ep + .32, .09, mele(k, BLANC, .15)); }
      if (o.clim) { const g = teinte("#dcdfe1"); u.boite(cx - .32, y0 + .02, 0, cx + .32, y0 + .44, .5, g); for (let k = 0; k < 4; k++) u.boite(cx - .26, y0 + .1 + k * .08, .5, cx + .26, y0 + .13 + k * .08, .51, fonce(g, .7)); }
    },
    porte(A, L, [, a, z, h, sorte, o = {}], c) {
      const u = A.uni, X0 = a * L, X1 = z * L, w = X1 - X0, r = o.recul || 0, k = o.marches || 0, yb = o.y != null ? o.y : HT + k * .17, zz = r ? -r + .03 : .06, cad = teinte(o.cadre || "#2e3136"), col = teinte(o.couleur || "#6b4a34"), im = o.imposte || 0;
      if (r) niche(A, X0, X1, yb + h + im, r, o.murNiche ? teinte(o.murNiche) : c, o.sol, o.y != null ? o.y : HT);
      if (k > 0) emprise(u,X0-.14,0,X1+.14,k*.3-.02);
      for (let i = 0; i < k; i++) u.boite(X0 - .14, 0, -r, X1 + .14, HT + (i + 1) * .17, (k - i) * .3 - .02, teinte(o.marche || "#bdb8b0"), { haut: mele(teinte(o.marche || "#bdb8b0"), BLANC, .2) });
      const feuille = (x0, x1, i = 0) => { // i : le battant (une porte double peut avoir un contenu différent dans chaque vitre)
        const ww = x1 - x0, ct = [].concat(o.contenu || "noir")[i] || "noir";
        if (sorte === "verre") { A.ens.panneau(x0 + .07, yb + .1, zz + .01, ww - .14, h - .17, BLANC, vitreUV(ct, ww - .14, h - .17, A.detail)); cadreBoites(u, x0 + .07, yb + .1, x1 - .07, yb + h - .07, .07, zz - .02, zz + .05, cad); u.boite(x0 + ww * .5 - .02, yb + .95, zz + .05, x0 + ww * .5 + .02, yb + 1.15, zz + .09, teinte("#c8ccd0")); u.boite(x0 + .07, yb + .02, zz - .02, x1 - .07, yb + .1, zz + .05, cad); }
        else if (sorte === "vitree") { u.boite(x0, yb, zz - .02, x1, yb + h * .48, zz + .03, col); A.ens.panneau(x0 + .1, yb + h * .5, zz + .04, ww - .2, h * .44, BLANC, vitreUV(ct, ww - .2, h * .44, A.detail)); cadreBoites(u, x0 + .1, yb + h * .5, x1 - .1, yb + h * .94, .06, zz - .02, zz + .06, col); }
        else if (sorte === "garage") { u.boite(x0, yb, zz - .02, x1, yb + h, zz + .02, col); for (let y = yb + .3; y < yb + h; y += .3) u.boite(x0, y - .02, zz + .02, x1, y, zz + .035, fonce(col, .8)); }
        else { u.boite(x0, yb, zz - .02, x1, yb + h, zz + .03, col); for (const [p, q] of [[.12, .45], [.55, .9]]) u.boite(x0 + .1, yb + h * p, zz + .03, x1 - .1, yb + h * q, zz + .05, fonce(col, .88)); if (o.hublot === "arc" || o.hublot === "ovale") {
            const arc = o.hublot === "arc", cx = x0 + ww / 2, cy = yb + h * (arc ? .68 : .71);
            const rx = ww * (arc ? .34 : .21), ry = arc ? rx : h * .17, n = arc ? 10 : 18;
            const point = (j, bord) => {
              const angle = (arc ? Math.PI : 2*Math.PI) * j / n;
              return [cx + (rx+bord)*Math.cos(angle), cy + (ry+bord)*Math.sin(angle), zz+.065];
            };
            const verre = teinte("#354957");
            for (let j = 0; j < n; j++) {
              u.tri([cx,cy,zz+.065], point(j,0), point(j+1,0), verre);
              u.quad(point(j,0), point(j,.035), point(j+1,.035), point(j+1,0), col);
            }
            if (arc) u.panneau(cx-rx-.035, cy-.035, zz+.066, 2*rx+.07, .035, col);
          } else if (o.hublot) A.ens.panneau(x0 + ww * .25, yb + h * .62, zz + .06, ww * .5, h * .22, BLANC, vitreUV("noir", ww * .5, h * .22, A.detail)); }
        if (sorte !== "verre" && sorte !== "garage") { const p = teinte(o.poignee || "#d8c27a"), xp = x1 - .12; u.boite(xp - .025, yb + 1.0, zz + .04, xp + .025, yb + 1.12, zz + .1, p); }
      };
      if (o.dans) { // une entrée reculée plus large que la porte : la ou les portes à leur place dans le fond, le reste du fond en panneau (pis l'interphone)
        const portes = (Array.isArray(o.dans[0]) ? o.dans : [o.dans]).map(([a, b]) => [a * L, b * L]).sort((p, q) => p[0] - q[0]), fond = teinte(o.fond || "#4a3f38");
        let xf = X0; for (const [D0, D1] of portes) { if (D0 > xf + .01) u.boite(xf, yb, zz - .02, D0, yb + h + im, zz + .02, fond); xf = D1; } if (xf < X1 - .01) u.boite(xf, yb, zz - .02, X1, yb + h + im, zz + .02, fond);
        if (o.interphone != null) { const xi = o.interphone * L; u.boite(xi - .11, yb + 1.15, zz + .02, xi + .11, yb + 1.5, zz + .06, teinte("#c9ccd1")); }
        if (o.boiteLettres != null) { const xi = o.boiteLettres * L; u.boite(xi - .17, yb + 1.25, zz + .02, xi + .17, yb + 1.6, zz + .12, teinte("#eceae6")); }
        for (const [D0, D1] of portes) { feuille(D0, D1); cadreBoites(u, D0, yb, D1, yb + h, .06, zz - .02, zz + .06, cad); }
      } else if (o.double) { feuille(X0, (X0 + X1) / 2, 0); feuille((X0 + X1) / 2, X1, 1); } else feuille(X0, X1);
      if (o.numero) A.ens.panneau(X0 + w/2 - .21, yb + h + .05, r ? .08 : zz + .16, .42, .15, BLANC, uvNumero(o.numero));
      if (im) { A.ens.panneau(X0 + .06, yb + h + .05, zz + .01, w - .12, im - .1, BLANC, vitreUV(o.contImposte || "noir", w - .12, im - .1, A.detail)); cadreBoites(u, X0 + .06, yb + h + .05, X1 - .06, yb + h + im - .05, .05, zz - .02, zz + .05, cad); }
      if (!r) cadreBoites(u, X0, yb, X1, yb + h + im, .08, 0, .14, teinte(o.chambranle || o.cadre || "#2e3136"));
      if (o.main != null) { // la main courante noire : un poteau sur la marche du devant, la barre qui rentre jusqu'au cadre de la porte
        const xm = o.main * L, fer = teinte("#1c1d20"), zf = .12;
        u.boite(xm - .025, yb, zf - .025, xm + .025, yb + .95, zf + .025, fer); u.tige([xm, yb + .93, zf], [xm, yb + .93, zz + .05], .022, 5, fer); u.tige([xm, yb + .5, zf], [xm, yb + .5, zz + .05], .016, 5, fer);
      }
    },
    ens(A, L, [, a, z, y0, y1, texte, fond, lettres, o = {}]) {
      const X0 = a * L, X1 = z * L, w = X1 - X0, h = y1 - y0, k = o.res || 90, W = borne(Math.round(w * k), 64, 1400), Hh = borne(Math.round(h * k), 24, o.res ? 640 : 320); // res : pixels par mètre (90 d'habitude)
      const uv = Enseignes.unique(["e", texte, fond, lettres, W, Hh, JSON.stringify(o.lignes || 0), o.police || "", o.dessin || ""].join("|"), W, Hh, (g) => {
        if (fond) { g.fillStyle = fond; g.fillRect(0, 0, W, Hh); }
        if (o.dessin) { g.save(); Vitres.dessine(g, W, Hh, o.dessin); g.restore(); }
        if (o.lignes) { let y = 0; const tot = o.lignes.reduce((v, l) => v + l[1], 0); for (const [tx, k, col] of o.lignes) { const hh = (Hh * k) / tot; texteAjuste(g, tx, W / 2, y + hh / 2, W * .92, hh * .82, { col: col || lettres, police: o.police || POL, gras: o.gras || "700" }); y += hh; } }
        else texteAjuste(g, texte, W / 2, Hh / 2, W * .92, Hh * .8, { col: lettres, police: o.police || POL, gras: o.gras || "700" });
      });
      const pr = o.boite ? o.prof || .16 : o.z || .07; if (o.boite) A.uni.boite(X0 - .04, y0 - .04, 0, X1 + .04, y1 + .04, pr, teinte(o.bord || "#25272b"));
      A.ens.panneau(X0, y0, pr + .006, w, h, BLANC, uv);
    },
    losange(A, L, [, a, y, r, col]) {
      const x = a * L;
      A.uni.quad([x-r,y,.035], [x,y-r,.035], [x+r,y,.035], [x,y+r,.035], teinte(col));
    },
    quart(A, L, [, trajet, , h, col, , bois, main]) { quartTournant(A, trajet, h, col, bois, main); },
    balcon(A, L, [, a, z, y, pr, col, fer, acces]) { balcon(A, a * L, y, (z - a) * L, pr, teinte(col), teinte(fer || "#2b2d33"), acces); },
    auvent(A, L, [, a, z, y0, y1, pr, c1, c2]) { auvent(A, a * L, (z - a) * L, y0, y1, pr, teinte(c1), teinte(c2 || c1)); },
    auventT(A, L, [, a, z, y0, y1, pr, col, dessin]) { // un auvent de toile avec son lettrage peint sur la pente
      const w = (z - a) * L, W = borne(Math.round(w * 90), 64, 1400), Hh = borne(Math.round(Math.hypot(y1 - y0, pr) * 90), 24, 320);
      const uv = Enseignes.unique(["a", col, dessin, W, Hh].join("|"), W, Hh, (g) => { g.fillStyle = col; g.fillRect(0, 0, W, Hh); g.save(); Vitres.dessine(g, W, Hh, dessin); g.restore(); });
      auventTexte(A, a * L, w, y0, y1, pr, uv, teinte(col));
    },
    chaine(A, L, [, a, y0, y1, col]) { const k = teinte(col), x = a * L, s = a > .5 ? -1 : 1; for (let y = y0, i = 0; y < y1 - .1; y += .32, i++) { const w = i % 2 ? .28 : .46; A.uni.boite(s > 0 ? x : x - w, y, 0, s > 0 ? x + w : x, Math.min(y1, y + .28), .035, k); } },
    baie(A, L, [, a, z, h, pr, col]) { // une baie arrondie en saillie (brique), avec son dessus plat
      const x0 = a * L, x1 = z * L, cx = (x0 + x1) / 2, r = (x1 - x0) / 2, k = teinte(col), b = fonce(k, .85), n = 12, P = (i) => [cx + r * Math.cos((Math.PI * i) / n), pr * Math.sin((Math.PI * i) / n)];
      for (let i = 0; i < n; i++) { const [p0, q0] = P(i), [p1, q1] = P(i + 1); A.mur.quad([p1, -.05, q1], [p0, -.05, q0], [p0, h, q0], [p1, h, q1], [b, b, k, k], [i * .25, 0, (i + 1) * .25, h / 2.4]); A.uni.tri([cx, h, 0], [p0, h, q0], [p1, h, q1], fonce(k, .7)); A.uni.tri([cx, h + .12, 0], [p1, h + .12, q1], [p0, h + .12, q0], teinte("#7d7f84")); }
    },
    pignon(A, L, [, a, z, y0, h, pr, col]) { // un pignon de pierre en saillie : deux piliers, le linteau, le triangle, les rampants
      const u = A.uni, x0 = a * L, x1 = z * L, xm = (x0 + x1) / 2, k = teinte(col), r = teinte("#8c867d"), hp = Math.min(2.75, y0 - .3);
      for (const [p, q] of [[x0, x0 + .24], [x1 - .24, x1]]) bloc(A.pierre, p, 0, 0, q, y0, pr, k, 3);
      bloc(A.pierre, x0 + .24, hp, 0, x1 - .24, y0, pr, k, 3);
      u.tri([x0, y0, pr], [x1, y0, pr], [xm, y0 + h, pr], k); u.tri([x1, y0, pr], [x0, y0, pr], [xm, y0 + h, pr], k);
      u.quad([x0 - .06, y0 - .02, pr + .06], [xm, y0 + h + .05, pr + .06], [xm, y0 + h + .05, 0], [x0 - .06, y0 - .02, 0], r);
      u.quad([xm, y0 + h + .05, pr + .06], [x1 + .06, y0 - .02, pr + .06], [x1 + .06, y0 - .02, 0], [xm, y0 + h + .05, 0], r);
    },
    dents(A, L, [, y0, y1, col]) { const k = teinte(col); for (let x = .12; x < L - .2; x += .32) A.uni.boite(x, y0, 0, x + .16, y1, .09, k); },
    corniche(A, L, [, y0, y1, col, pr = .25]) { A.uni.boite(-.06, y0, 0, L + .06, y1, pr, teinte(col), { haut: mele(teinte(col), BLANC, .25) }); },
    boite(A, L, [, a, z, y0, y1, pr, col]) { A.uni.boite(a * L, y0, 0, z * L, y1, pr, teinte(col)); },
    // une enseigne en lame qui sort du mur (de côté, on la voit en roulant) : le nom écrit à la verticale, de bas en haut, des deux bords
    lame(A, L, [, a, y0, y1, pr, texte, fond, lettres, cadre]) {
      const x = a * L, u = A.uni, h = y1 - y0, z0 = .08, W = 64, Hh = Math.round((64 * h) / (pr - z0));
      const uv = Enseignes.unique(["lame", texte, fond, lettres, Hh].join("|"), W, Hh, (g) => {
        g.fillStyle = fond; g.fillRect(0, 0, W, Hh); g.save(); g.translate(W / 2, Hh / 2); g.rotate(-Math.PI / 2);
        texteAjuste(g, texte, 0, 0, Hh * .8, W * .5, { col: lettres, police: "Helvetica, Arial, sans-serif", gras: "400" }); g.restore();
      });
      u.boite(x - .04, y0 - .03, z0, x + .04, y1 + .03, pr + .03, teinte(cadre || "#1b1b1d")); u.boite(x - .025, y1 - .12, 0, x + .025, y1 - .04, z0, teinte(cadre || "#1b1b1d"));
      A.ens.quad([x + .045, y0, pr], [x + .045, y0, z0], [x + .045, y1, z0], [x + .045, y1, pr], BLANC, uv);
      A.ens.quad([x - .045, y0, z0], [x - .045, y0, pr], [x - .045, y1, pr], [x - .045, y1, z0], BLANC, uv);
    },
    escalier(A, L, [, a, sens, h, col, dz]) { // dz : l'escalier au complet plus proche (négatif) ou plus loin du mur
      if (dz) for (const m of ["uni", "grille"]) A[m].empile(0, 0, dz, 0);
      escalier(A, a * L, sens, h, teinte(col));
      if (dz) for (const m of ["uni", "grille"]) A[m].depile();
    },
    // un arc surbaissé par-dessus une fenêtre ou une porte : le dedans (souvent crème) pis l'anneau de briques sur champ, de a à z, la base à y, la flèche fl
    arc(A, L, [, a, z, y, fl, dedans, brique, ep = .2]) {
      const u = A.uni, x0 = a * L, x1 = z * L, w = x1 - x0, cx = (x0 + x1) / 2, n = 10; if (fl < 0) fl = -fl * w; // (fl < 0 : une part de la largeur, -.5 = un demi-cercle)
      const R = (w * w / 4 + fl * fl) / (2 * fl), yc = y + fl - R, demi = Math.asin(Math.min(1, w / 2 / R));
      const pt = (t, r, zz) => { const g = demi * (2 * t - 1); return [cx + r * Math.sin(g), yc + r * Math.cos(g), zz]; }, kd = teinte(dedans), kb = teinte(brique);
      for (let i = 0; i < n; i++) {
        const t0 = i / n, t1 = (i + 1) / n;
        u.tri([cx, y, .03], pt(t1, R, .03), pt(t0, R, .03), kd);
        u.quad(pt(t0, R, .05), pt(t1, R, .05), pt(t1, R + ep, .05), pt(t0, R + ep, .05), kb);
      }
      u.boite(x0 - .02, y - .03, 0, x0 + .1, y + .02, .06, kb); u.boite(x1 - .1, y - .03, 0, x1 + .02, y + .02, .06, kb); // les sommiers
    },
    // un poteau carré de galerie, debout devant le mur : centré à a, de y0 à y1, à « prof » du mur, de côté « cote »
    colonne(A, L, [, a, y0, y1, prof, cote, col]) {
      const x = a * L, s = (cote || .2) / 2, k = teinte(col || "#f4f3ef");
      A.uni.boite(x - s, y0, prof - s, x + s, y1, prof + s, k); A.uni.boite(x - s - .04, y1 - .12, prof - s - .04, x + s + .04, y1, prof + s + .04, k);
    },
    // le fronton d'une galerie (son petit toit en pointe) : de a à z, la base à y, haut de h, de « prof » de profondeur
    fronton(A, L, [, a, z, y, h, prof, col]) {
      const u = A.uni, x0 = a * L, x1 = z * L, xm = (x0 + x1) / 2, k = teinte(col || "#f4f3ef"), r = fonce(k, .78);
      u.boite(x0 - .05, y - .22, 0, x1 + .05, y, prof + .05, k, { haut: mele(k, BLANC, .2) }); // la poutre pis le plafond de la galerie
      u.tri([x0, y, prof], [x1, y, prof], [xm, y + h, prof], k); u.tri([x1, y, prof], [x0, y, prof], [xm, y + h, prof], k);
      u.quad([x0 - .08, y - .02, prof + .1], [xm, y + h + .06, prof + .1], [xm, y + h + .06, 0], [x0 - .08, y - .02, 0], r);
      u.quad([xm, y + h + .06, prof + .1], [x1 + .08, y - .02, prof + .1], [x1 + .08, y - .02, 0], [xm, y + h + .06, 0], r);
    },
    // une volée droite (escalier de Montréal tout droit) qui monte de la cour, à z1 du mur, jusqu'au palier à la hauteur y, à z0 du mur, de a à z,
    // les marches ouvertes, les garde-corps des deux bords
    volee(A, L, [, a, z, y, z0, z1, col, fer]) {
      const u = A.uni, x0 = a * L, x1 = z * L, n = Math.max(2, Math.round((y - HT) / .2)), dh = (y - HT) / n, dz = (z1 - z0) / n, k = teinte(col), f = teinte(fer || col);
      emprise(u,x0,z0,x1,z1);
      for (let i = 0; i < n; i++) u.boite(x0, y - i * dh - .06, z0 + i * dz, x1, y - i * dh, z0 + (i + 1) * dz, k, { haut: mele(k, BLANC, .2) });
      for (const x of [x0 + .03, x1 - .03]) { A.grille.quad([x, y, z0], [x, HT, z1], [x, HT + .95, z1], [x, y + .95, z0], f, [0, 0, z1 - z0, .95]); u.boite(x - .03, HT, z1 - .06, x + .03, HT + .97, z1, f); }
    },
    // un perron : les marches qui descendent du palier (à y) vers le trottoir, de a à z, à partir de « prof » du mur; fer : les rampes
    perron(A, L, [, a, z, y, prof, col, fer, profondeurMarche = .28, sortie]) {
      if (sortie) {
        // La profondeur de la galerie devient la largeur de la volée latérale.
        const x = (sortie > 0 ? a : z) * L;
        // Dans l’atelier de détail, uni et uni~ désignent la même forge.
        for (const f of [A.uni, A.grille]) f.empile(x, 0, sortie > 0 ? prof : 0, sortie * Math.PI / 2);
        ELEMENTS.perron(A, prof, ["perron", 0, 1, y, 0, col, fer, profondeurMarche]);
        for (const f of [A.uni, A.grille]) f.depile();
        return;
      }
      const u = A.uni, x0 = a * L, x1 = z * L, n = Math.max(1, Math.round((y - HT) / .19)), dh = (y - HT) / n, k = teinte(col || "#bdb8b0"), p = prof || 0;
      emprise(u,x0,p,x1,p+n*profondeurMarche);
      for (let i = 0; i < n; i++) u.boite(x0, 0, p, x1, y - i * dh, p + (i + 1) * profondeurMarche, k, { haut: mele(k, BLANC, .2) });
      if (fer) { const g = A.grille, f = teinte(fer), d = n * profondeurMarche; for (const x of [x0 + .04, x1 - .04]) g.quad([x, y, p], [x, HT + dh, p + d], [x, HT + dh + .95, p + d], [x, y + .95, p], f, [0, 0, d, .95]); }
    },
    // un toit en pente au-dessus de la façade (toit à versants, fausse mansarde) : du bord à y0 (qui dépasse de « deb ») jusqu'à y1, « recul » en arrière
    pente(A, L, [, y0, y1, recul, col, deb = .3]) {
      const k = teinte(col), b = fonce(k, .82);
      A.uni.quad([-.12, y0, deb], [L + .12, y0, deb], [L + .12, y1, -recul], [-.12, y1, -recul], [b, b, k, k]);
      A.uni.quad([-.12, y0 - .12, deb], [L + .12, y0 - .12, deb], [L + .12, y0, deb], [-.12, y0, deb], fonce(k, .6)); // la bordure du bord
    },
    lampe(A, L, [, a, y, col]) { const u = A.uni, x = a * L, k = teinte(col || "#2b2d33"); u.boite(x - .06, y, 0, x + .06, y + .2, .25, k); u.boule(x, y - .06, .22, .1, .12, .1, teinte("#f3f0e2"), undefined, 6, 4); },
    // un escalier droit de Montréal, le long de la façade : du bas (à b, sur le trottoir) jusqu'au palier (à a, à la hauteur h), de z à
    // z + w du mur; les marches ouvertes, les limons, les mains courantes pis les garde-corps de la couleur de l'escalier (déc. 2026,
    // règle « les escaliers pis les balcons à la montréalaise »)
    // L'escalier extérieur droit (déc. 2026, Éric : « les escaliers sont mal faits ») : la pente des vrais (~48°, pas 63°), des marches
    // ouvertes sur deux limons, des barreaux un par un pis la main courante. a : le haut (au palier), b : le bas, sur la façade. Quand
    // l'image montre un escalier court sur la façade, c'est qu'y descend vers le trottoir : il vient vers la rue (jamais plus loin que la
    // cour, A.recul), pour garder la vraie pente.
    droit(A, L, [, a, b, h, z = 1.4, w = .95, col, fer, avance]) {
      const u = A.uni, y0 = HT, haut = Math.max(.4, h - y0), k = teinte(col || "#1e2023"), f = teinte(fer || col || "#1e2023"), xa = a * L;
      const Rv = haut * .9; let le = (b - a) * L; if (avance == null) le = (Math.sign(le) || 1) * Math.min(Math.abs(le), haut * 1.3);
      const pe = avance ?? (Math.abs(le) < Rv * .75 ? Math.min(Math.sqrt(Rv * Rv - le * le), Math.max(0, (A.recul ?? 3) - z - w - .3)) : 0);
      const run = Math.hypot(le, pe), n = Math.max(3, Math.round(haut / .19)), ry = -Math.atan2(pe, le);
      u.empile(xa, 0, z + w / 2, ry); // le repère de l'escalier : x du haut (0) vers le bas (run), z en travers
      emprise(u,-.03,-w/2,run+.03,w/2);
      for (let j = 1; j <= n; j++) { const y = y0 + (haut * j) / n, x0 = run * (1 - j / n), x1 = run * (1 - (j - 1) / n); u.boite(x0 - .02, y - .045, -w / 2 + .03, x1 + .01, y, w / 2 - .03, k, { haut: mele(k, BLANC, .22) }); }
      for (const zz of [-w / 2 + .015, w / 2 - .015]) {
        u.tige([0, h - .03, zz], [run, y0 - .03, zz], .045, 4, k); // le limon
        u.tige([0, h + .95, zz], [run, y0 + .95, zz], .025, 5, f); // la main courante
        const nb = Math.max(4, Math.round(run / .13)); for (let i = 0; i <= nb; i++) { const x = (run * i) / nb, y = h - (haut * i) / nb; u.boite(x - .011, y, zz - .011, x + .011, y + .95, zz + .011, f); } // les barreaux
        u.boite(run - .03, 0, zz - .03, run + .03, y0 + 1, zz + .03, f); u.boite(-.03, h - .3, zz - .03, .03, h + 1, zz + .03, f); // les poteaux des deux bouts
      }
      u.depile();
    },
    // un escalier en colimaçon : autour d'un poteau à a, à z du mur, de rayon r, du trottoir jusqu'au palier à h; la dernière marche
    // arrive vers le mur (sens : 1 ou -1, de quel bord ça tourne)
    colimacon(A, L, [, a, z, r, h, col, sens = 1]) {
      const u = A.uni, cx = a * L, k = teinte(col || "#1e2023"), y0 = HT, n = Math.max(10, Math.round((h - y0) / .2)), da = (TAU * .95) / n, pt = (ang, rr, y) => [cx + Math.cos(ang) * rr, y, z - Math.sin(ang) * rr];
      contour(u,Array.from({length:16}, (_,i) => {
        const [x,,Z] = pt(i*TAU/16,Math.hypot(r,.16),0);
        return [x,Z];
      }));
      u.tige([cx, 0, z], [cx, h + 1, z], .055, 6, k);
      let avant = null;
      for (let i = 0; i < n; i++) {
        const ang = Math.PI / 2 - sens * (n - 1 - i) * da, y = y0 + ((h - y0) * (i + 1)) / n;
        u.empile(cx, 0, z, ang); u.boite(.05, y - .05, -.16, r, y, .16, k, { haut: mele(k, BLANC, .22) }); u.depile();
        const p = pt(ang, r - .03, y); u.tige([p[0], y, p[2]], [p[0], y + .95, p[2]], .012, 3, k); // un barreau par marche
        if (avant) u.tige([avant[0], avant[1] + .95, avant[2]], [p[0], y + .95, p[2]], .022, 4, k); // la main courante en spirale
        avant = p;
      }
    },
    // du clin (vinyle ou bois) sur un mur uni : les rainures horizontales (pas de 20 cm) ou verticales (vert : pas de 15 cm)
    clin(A, L, [, a, z, y0, y1, col, pas, vert]) {
      const u = A.uni, k = fonce(teinte(col), .78), x0 = a * L, x1 = z * L;
      if (vert) for (let x = x0 + (pas || .15); x < x1 - .03; x += pas || .15) u.boite(x - .012, y0, 0, x + .012, y1, .014, k);
      else for (let y = y0 + (pas || .2); y < y1 - .03; y += pas || .2) u.boite(x0, y - .012, 0, x1, y + .012, .016, k);
    },
    // une boîte posée en avant ou en arrière de la façade (de z0 à z1 du mur; négatif : en arrière), ex. le clocheton sur le toit
    boiteZ(A, L, [, a, z, y0, y1, z0, z1, col]) { A.uni.boite(a * L, y0, z0, z * L, y1, z1, teinte(col)); },
  };
  // Les petits morceaux de façade (les seaux « ~ ») : avant, cachés passé 150 m; déc. 2026, Éric a enlevé la règle : on les voit de partout.
  const DETAILS = new Set(["garde", "quart", "escalier", "perron", "volee", "rampe", "lampe", "dents", "chaine", "colonne", "droit", "colimacon", "clin"]);
  const finDe = (A) => A.fin || (A.fin = Object.assign({}, A, { uni: A["uni~"], deco: A["deco~"], grille: A["grille~"] }));
  // Trajet en mètres depuis le palier, dans le repère de la façade. La volée
  // longe le mur, tourne vers la rue, puis descend jusqu'au bord de la cour.
  function trajetQuart(x, sens, h, prof, L, recul, volee) {
    const largeur = .9, r = .66, z = prof - largeur / 2 - .04;
    const fin = volee?.fin ?? Math.max(0, recul - .12 - z - r), arc = Math.PI * r / 2;
    const place = (sens > 0 ? L - x : x) - r - largeur / 2 - .04;
    const debut = volee?.debut ?? Math.max(0, Math.min(place, (h - HT) * 1.14 - arc - fin));
    const longueur = debut + arc + fin;
    function point(s, d, y) {
      const angle = borne((s - debut) / r, 0, Math.PI / 2);
      return [x + sens * (Math.min(s, debut) + (r - d) * Math.sin(angle)), y,
        z + r - (r - d) * Math.cos(angle) + Math.max(0, s - debut - arc)];
    }
    return { point, longueur, largeur, debut, arc };
  }
  function quartTournant(A, trajet, h, couleur, bois, main) {
    const { point, longueur, largeur, debut, arc } = trajet;
    const u = A.uni, fer = teinte(couleur), marche = bois ? teinte(bois) : mele(fer, BLANC, .13);
    const n = Math.round((h - HT) / .185), hauteur = s => h - (h - HT) * s / longueur;
    const demi = largeur / 2, sens = point(longueur, 0, 0)[0] > point(0, 0, 0)[0] ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const a = longueur * i / n, b = longueur * (i + 1) / n, y = hauteur(a), d = sens * demi;
      const p = point(a, -d, y), q = point(a, d, y), v = point(b, d, y), w = point(b, -d, y);
      u.quad(p, q, v, w, marche);
      u.quad(w, v, point(b, d, y - .05), point(b, -d, y - .05), fer);
      u.quad(point(a, -d, y - .05), point(b, -d, y - .05), point(b, d, y - .05), point(a, d, y - .05), fer);
    }
    // Deux limons et mains courantes continus. La grille est celle du jeu.
    const coupes = [0, debut, ...[1,2,3,4,5,6].map(i => debut + arc * i / 6), longueur];
    const bord = d => coupes.map(s => {
      const [x,,z] = point(s,d,0);
      return [x,z];
    });
    contour(u,bord(-demi).concat(bord(demi).reverse()));
    for (const d of [-demi, demi]) for (let i = 1; i < coupes.length; i++) {
      const a = coupes[i-1], b = coupes[i];
      if (b - a < .001) continue;
      const p = point(a, d, hauteur(a)), q = point(b, d, hauteur(b));
      const v = point(b, d, hauteur(b) + .97), w = point(a, d, hauteur(a) + .97);
      u.tige(p, q, .052, 4, fer);
      u.tige(v, w, .025, 4, main ? teinte(main) : fer);
      A.grille.quad(p, q, v, w, fer, [0, 0, Math.hypot(p[0]-q[0], p[2]-q[2]), 1]);
    }
  }
  // Garder le relevé intact. Les ouvertures du garde-corps et l'escalier
  // partagent le même bord de dalle, même quand la largeur de la maison change.
  function accesGaleries(el, L, recul) {
    const pieces = el.map(e => e.slice()), trajets = [];
    for (const g of pieces.filter(e => e[0] === "balcon")) {
      const [, a, b, h, prof] = g, acces = {};
      const perron = pieces.find(e => e[0] === "perron" && Math.abs(e[3]-h) < .04 && e[1] < b && e[2] > a);
      const lateral = pieces.find(e => e[0] === "perron" && e[8] && Math.abs(e[3]-h) < .04 &&
        (e[8] > 0 ? e[1] === b : e[2] === a));
      if (lateral) {
        lateral[4] = prof;
        acces.sens = lateral[8];
      } else if (perron) {
        perron[4] = prof;
        acces.face = [Math.max(a, perron[1]) * L, Math.min(b, perron[2]) * L];
      }
      const s = pieces.find(e => (e[0] === "escalier" || e[0] === "droit") && Math.abs(e[3]-h) < .04);
      if (s) {
        const tour = s[0] === "escalier", sens = tour ? s[2] : Math.sign(s[2]-s[1]);
        const bord = sens > 0 ? b : a;
        if (tour) {
          const x = borne(bord * L, 1.16, L - 1.16);
          const frontal = Math.abs(x - bord * L) > .01;
          if (frontal) {
            const centre = borne(s[1] * L, a * L + .5, b * L - .5);
            acces.face = [centre - .5, centre + .5];
            pieces.push(["boiteZ", (centre-.5)/L, (centre+.5)/L, h-.16, h, prof, prof+1, g[5]]);
            trajets.push(trajetQuart(centre + sens*.5, sens, h, prof+1, L, recul, s[8]));
          } else {
            acces.sens = sens;
            trajets.push(trajetQuart(x, sens, h, prof, L, recul, s[8]));
          }
          s[0] = "quart";
          s[1] = trajets[trajets.length-1];
        } else {
          const w = s[5];
          if ((bord - s[1]) * sens * L > .65) {
            // Palier en saillie quand la volée passe devant la galerie.
            const x = borne(s[1]*L, a*L+w/2, b*L-w/2);
            acces.face = [x-w/2, x+w/2];
            pieces.push(["boiteZ", (x-w/2)/L, (x+w/2)/L, h-.16, h, prof, prof+w, g[5]]);
            s[1] = (x + sens*w/2)/L;
            s[4] = prof;
          } else {
            acces.sens = sens;
            s[1] = bord;
            s[4] = Math.max(.04, prof - w - .04);
          }
        }
      }
      if (acces.face || acces.sens) g[7] = acces;
    }
    // La profondeur disponible commence au bord de la dalle. Les deux rampes
    // utilisent le même pas que les marches. Une cour trop courte est signalée au contrôle.
    for (const e of pieces) if (e[0] === "perron") {
      const n = Math.max(1, Math.round((e[3] - HT) / .19));
      e[7] ??= borne((recul - .10 - e[4]) / n, .21, .28);
    }
    return { pieces, trajets };
  }
  function facadeReelle(A, b, L, H, F, c) {
    const mat = F.mat === "pierre" ? "pierre" : F.mat === "uni" ? "uni" : "mur";
    const trous = F.el.filter((e) => e[0] === "porte" && e[5] && e[5].recul).map((e) => [e[1] * L, e[2] * L, (e[5].y != null ? e[5].y : HT + (e[5].marches || 0) * .17) + e[3] + (e[5].imposte || 0),e[5].y>=2?e[5].y:-.05])
      .concat(F.el.filter((e) => e[0] === "vit" && e[7] && e[7].recul).map((e) => [e[1] * L, e[2] * L, e[7].haut || e[4]])); // un rez vitré reculé sous l'étage
    // La vitre et les meneaux entrent dans la maçonnerie du témoin.
    // Les pans couverts de déclin ou de pierre gardent leurs parements existants.
    A.baiesDen=A.den && !F.el.some(e=>e[0]==="clin" || e[0]==="bande" || e[0]==="arc");
    if(A.baiesDen) for(const [type,a,b,bas,haut] of F.el)
      if(type==="fen") trous.push([a*L,b*L,haut,bas]);
    murTrous(A, L, H, c, mat, mat === "pierre" ? 4 : 2.4, trous, A.den ? F.el.filter(e=>e[0]==="balcon" && e[4]>0) : []);
    const t = teinte(F.t || b.t || "#e2ddd4");
    const ouv = F.el.filter((e) => (e[0] === "vit" && !(e[7] && e[7].recul)) || e[0] === "fen" || (e[0] === "porte" && !(e[5] && e[5].recul))).map((e) => e[0] === "porte" // [x0, x1, bas, haut] de chaque ouverture (pour les bandes trouées)
      ? [e[1] * L, e[2] * L, -1, (e[5] && e[5].y != null ? e[5].y : HT + ((e[5] && e[5].marches) || 0) * .17) + e[3] + ((e[5] && e[5].imposte) || 0)] : [e[1] * L, e[2] * L, e[3], e[4]]);
    let pieces = F.el;
    if (b.id === 1046889132 || galeriesRelevees.has(b.id)) {
      const recul = A.recul ?? 3.8;
      pieces = accesGaleries(F.el, L, recul).pieces;
      finDe(A).recul = recul;
    }
    if ([1046889128,1046889131,1046889132,1046889138].includes(b.id))
      for(const [type,x,z,bas,haut,pr] of pieces)
        if(type==="boite" && bas===0 && haut<=.5 && pr>=.3) emprise(A.uni,x*L,0,z*L,pr);
    for (const e of pieces) { const f = ELEMENTS[e[0]]; if (f) f(DETAILS.has(e[0]) ? finDe(A) : A, L, e, c, t, trous, ouv); else console.warn("élément inconnu", e[0], b.id); }
    if (F.p !== "aucune") couronne(A, { t: F.t || b.t, p: F.p || b.p }, L, H, c);
  }
  // L'escalier extérieur qui monte au deuxième, marque de commerce de Montréal.
  function escalier(A, x, sens, h, col) {
    const gauche = [], droite = [];
    const n = 13, u = A.uni, g = A.grille, fer = fonce(col, .94); // les garde-corps de la même couleur que l'escalier (blancs sur les escaliers blancs, comme sur les photos)
    for (let i = 0; i < n; i++) {
      const a = (i / (n - 1)) * 1.25, px = x + sens * Math.sin(a) * 2.6, pz = 1.05 + (Math.cos(a) - Math.cos(1.25)) * 1.9, y = h * (1 - i / n);
      gauche.push([px - sens*.22,pz-.5]);
      droite.push([px + sens*.22,pz+.5]);
      u.empile(px, 0, pz, 0); u.boite(-.22, y - .1, -.5, .22, y, .5, col); u.depile();
      if (i < n - 1) { const b = ((i + 1) / (n - 1)) * 1.25, qx = x + sens * Math.sin(b) * 2.6, qz = 1.05 + (Math.cos(b) - Math.cos(1.25)) * 1.9, y2 = h * (1 - (i + 1) / n); for (const d of [.5, -.5]) g.quad([px, y, pz + d], [qx, y2, qz + d], [qx, y2 + .95, qz + d], [px, y + .95, pz + d], fer, [0, 0, .25, 1]); }
    }
    gauche.push([droite[n-1][0],gauche[n-1][1]]);
    droite.unshift([gauche[0][0],droite[0][1]]);
    contour(u,gauche.concat(droite.reverse()));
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
  function aplatie(F0, b) { // une façade que le cadastre a dessinée en escalier (un renfoncement au rez) redevient droite
    const pts = paires(b.pt); if (F0 && F0.retire) return pts.filter((p, i) => !F0.retire.includes(i)); // une galerie que le cadastre a dessinée comme un bout de bâtisse : la façade redevient droite derrière
    if (!F0 || !F0.aplatir) return pts;
    const i0 = b.f.indexOf("M"), i1 = b.f.lastIndexOf("M"); if (i1 > i0) pts.splice(i0 + 1, i1 - i0); return pts;
  }
  function batiments() {
    const denonville = new Set((NV?.BAT || []).filter(b => b.rue === "Denonville").map(b => b.id));
    const maisonsDetaillees = new Set(denonville);
    const TOUTES = CARTE.batiments.concat(nouvellesBatisses()); prepareVoisins(TOUTES);
    // Façades de Monk devant le passage et jusqu’à Jacques-Hertel, incluant le 5733.
    for (const b of TOUTES) if (b.s >= -155 && b.s < 0 && Math.abs(b.l)<31 && FACADES[b.id]) maisonsDetaillees.add(b.id);
    for (const b of TOUTES) {
      const F0 = FACADES[b.id], pts = aplatie(F0, b), fc = F0 && F0.retire ? [...b.f].filter((x, i) => !F0.retire.includes(i)).join("") : F0 && F0.aplatir ? b.f.slice(0, b.f.indexOf("M") + 1) + b.f.slice(b.f.lastIndexOf("M") + 1) : b.f, R = hasard(b.id), n = F0 && F0.n != null ? F0.n : b.n, H = F0 && F0.H ? F0.H : b.x === "eglise" ? 15 : n < 1 ? 2.7 : 3.9 + (n - 1) * 3.12 + .6, A = atelier(b.s, maisonsDetaillees.has(b.id)), c = teinte((F0 && F0.mur) || b.c), m = pts.length;
      A.den = denonville.has(b.id);
      if(A.den){ A.mur=ch.f("briqueDen",b.s); A.refletDen=ch.f("verreDen",b.s); }
      const prochain = b.nv || (b.s > -150 && b.s < 680); // (déc. 2026 : la course passe asteure au nord de Jacques-Hertel)
      const fc2 = F0 && F0.el && !F0.segs && fc.indexOf("M") < 0 ? devantDe(pts, distMonk, "M", fc) : fc; // une façade de Monk que la carte avait pas marquée M
      if (b.x !== "terrasse") for (let k = 0; k < m; k++) if (Math.abs(b.l) < 75 || b.nv) { const p = pts[k], q = pts[(k + 1) % m]; murs.push([p[0], p[1], q[0], q[1]]); }
      if (b.x === "eglise") { eglise(b, pts); continue; }
      if (b.x === "terrasse") { terrasse(b, pts); continue; }
      let kM = -1; if (F0 && F0.el) { let lm = 0; for (let k = 0; k < m; k++) if (fc2[k] === "M") { const p = pts[k], q = pts[(k + 1) % m], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > lm) { lm = l; kM = k; } } }
      // Projeter le hall sur les murs intérieurs, en retrait des deux ailes décalées.
      const entree=F0?.hall && [9,0].map((i,j)=>{
        const p=pts[i],q=pts[10+j],v=Trajet.projette(...p).lat;
        const t=(-19.42-v)/(Trajet.projette(...q).lat-v);
        return p.map((x,k)=>x+t*(q[k]-x));
      });
      if (entree) {
        // L'ouverture entre les ailes (points 9 et 0) est beaucoup plus profonde
        // que la porte elle-même. Garder le contour cadastral derrière le hall.
        FACE(A,entree[0],entree[1],L=>{
          facadeReelle(A,b,L,15.2,{mat:"brique",p:"plat",t:F0.t,el:F0.hall},c);
          const u=A.uni;
          emprise(u,0,0,L,1.61);
          u.boite(0,0,3.05,L,HT+.01,7.41,teinte("#bcafa0"));
          for(const [x,z] of [[-11.5,-.25],[L+1.5,L+11.5]]){
            u.tige([x,.53,5.33],[z,.53,5.33],.026,5,teinte("#a6a499"));
            for(let j=0;j<=6;j++){
              const dx=x+j*(z-x)/6;
              u.tige([dx,HT,5.33],[dx,.53,5.33],.026,5,teinte("#a6a499"));
            }
            contour(u,[[x,5.33],[z,5.33]],false);
          }
        });
        const r=hasard(b.id);
        for(const [s,l,n] of [[-64,-14.4,8],[-49,-14.7,10]]){
          for(let j=0;j<n;j++){
            const p=Trajet.point(s+j*.79,l+r()*.48);
            plante3D(p.x,HT,p.z,j%3===0?PLANTES.fleurs(.48):PLANTES.arbuste(.54,.38+r()*.5),r);
          }
        }
      }
      let iM = 0, iR = 0; // les façades sur Monk (FACADES[id].segs) pis sur l'autre rue (Rsegs) d'une même bâtisse, dans l'ordre
      for (let k = 0; k < m; k++) {
        const p = pts[k], q = pts[(k + 1) % m], code = fc2[k];
        FACE(A, p, q, (L) => {
          const gauche = Math.abs(Trajet.projette(q[0], q[1]).lat) < Math.abs(Trajet.projette(p[0], p[1]).lat); // la rue Monk est à gauche de cette façade
          if (code === "M" && F0) { const f = F0.el ? (k === kM ? F0 : null) : F0.segs ? F0.segs[iM++] : null; if (!f && F0.el) { mur(A, L, H, c); couronne(A, b, L, H, c); return; } /* une façade donnée en un morceau : sur le plus long côté de Monk */ if (f && f.el) { facadeReelle(A, b, L, H, f, c); if (b.x === "tourelle" && L > 6) tourelle(A, L, H); return; } }
          if (F0 && F0.seg && F0.seg[k]) { facadeReelle(A, b, L, H, Object.assign({ mat: F0.mat, t: F0.t, p: F0.p }, F0.seg[k]), F0.seg[k].couleur ? teinte(F0.seg[k].couleur) : c); return; } // une façade donnée par son numéro de côté (rue que la carte connaît pas, comme Briand)
          if (code === "R" && F0 && (F0.R || F0.Rsegs)) { const f = F0.R || F0.Rsegs[iR++]; if (f) { A.recul = b.nv ? reculCour(b.id) : undefined; facadeReelle(A, b, L, H, Object.assign({ mat: F0.mat, t: F0.t, p: F0.p }, f), c); A.recul = undefined; return; } }
          if (F0?.residence===5770 && k>=17 && k<=37) {
            facadeReelle(A,b,L,H,{mat:"brique",t:F0.t,p:"plat",el:habitations5770(k,L)},c);
            if(k===28) rampe5770(A,L);
            return;
          }
          if (F0?.hall) { mur(A,L,(k===4||k===10)?15.2:H,c); return; }
          const special = Speciaux[b.x] && Speciaux[b.x](A, b, L, H, code, R, q[0] - p[0], q[1] - p[1]);
          if (special) return;
          // les murs d'en arrière pis de côté : sans ombre, pis rien entre deux bâtisses collées (juste le bout plus haut que le voisin)
          const derriere = code !== "M" && code !== "R", cs = derriere ? caches(b.id, p, q, L) : null;
          if (derriere) murCache(A, L, H, c, cs); else mur(A, L, H, c);
          if (derriere && cs.some(([a, z, hn]) => z - a > L * .8 && hn >= H - .05)) return; // caché au complet par le voisin : pas de corniche non plus
          if (code === "P" || L < 1.6 || !prochain) return;
          if (n < 1) return;
          if (code === "M") {
            const maisonnette = b.rc === "maison" || b.rc === "pierre" && !b.e, petit = L < 3.2;
            if (petit) { etages(A, b, L, 0, Math.round(n), R, false); couronne(A, b, L, H, c); return; }
            if (FEN[b.id]) { facadeVue(A, b, L, R, FEN[b.id]); couronne(A, b, L, H, c); return; }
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
          } else couronne(A, { t: b.t, p: "plat" }, L, H, c); // les murs de côté (mitoyens) : pas de fenêtres inventées, le mur de brique comme pour vrai
        });
      }
      if(F0?.hall) {
        const toit=mele(teinte("#d9d3cf"),c,.18);
        for(const indices of [[0,1,2,3,4,11],[5,6,7,8,9,10]])
          A.uni.toit(indices.map(i=>pts[i]),H-.02,toit);
        A.uni.toit([entree[1],pts[11],pts[4],pts[5],pts[10],entree[0]],15.18,toit);
      } else A.uni.toit(pts, H - .02, mele(teinte("#d9d3cf"), c, .18));
      if (n > 1.5 && !F0?.hall) for (let i = 0; i < 2; i++) { // cheminées, bouches d'air
        const a = pts[(R() * m) | 0], z = pts[(R() * m) | 0], o = pts.reduce((v, w) => [v[0] + w[0] / m, v[1] + w[1] / m], [0, 0]), x = o[0] * .6 + (a[0] + z[0]) * .2, y = o[1] * .6 + (a[1] + z[1]) * .2;
        A.uni.empile(x, H - .05, y, R() * 3); R() < .5 ? A.uni.boite(-.5, 0, -.35, .5, .9 + R(), .35, mele(c, N, .25)) : A.uni.cyl(0, 0, 0, .35, .35, .8, 8, teinte("#c7cedd")); A.uni.depile();
      }
    }
  }
  function tourelle(A, L, H) {
    const u = A.uni, w = 1.38, x = L - w - .1, p = .55, hT = H + 2.2, pier = teinte("#cfc8dc");
    bloc(A.pierre, x - w, 0, -.05, x + w, hT, p, pier, 3);
    u.boite(x - w - .08, hT - .3, -.05, x + w + .08, hT, p + .08, teinte("#e6e1ec"));
    u.empile(x, hT, p / 2 - .02, Math.PI / 4); u.tour(0, 0, 0, [[2.06, 0], [2.06, .16], [0, 2.5]], 4, teinte("#5e5550")); u.depile();
    for (let e = 0; e < 4; e++) A.deco.panneau(x - .55, 1.35 + e * 3.05, p + .02, 1.1, 1.75, BLANC, uvDeco(e < 3 ? "f0" : "arc"));
  }

  // ---------------------------------------------------- les façades spéciales
  const Speciaux = {
    // Le Singh Horton : rouge et brun, avec le café géant sur le coin
    // Le Singh Horton, fait comme le vrai Tim Hortons du coin (photos Street View) : lettres rouges attachées
    // sur la brique, auvent rayé rouge pis gris charbon, vitrines aux cadres blancs, base grise.
    // À côté, l'épicerie avec ses trois auvents vert pâle pis leurs vraies écritures.
    singh(A, b, L, H, code) {
      if (code !== "M" && code !== "R") return false;
      if (code === "M") murTrous(A, L, H, teinte(b.c), "mur", 2.4, [[1.8, 3.25, 2.62]]); // le trou de l'entrée reculée
      else murTrous(A, L, H, teinte(b.c), "mur", 2.4, [[L - 17.85, L - 16.74, 3.22]]); // côté Jolicoeur : le trou de la porte vitrée, un peu reculée
      const u = A.uni, rouge = teinte("#e2474e"), charbon = teinte("#4b4547"), blanc = teinte("#f2f2ee"), gris = teinte("#9a9ca3"), alu = teinte("#c3c7ce"), noir = teinte("#2a2b30"), appui = teinte("#d6d3cc");
      u.boite(-.05, H - .3, 0, L + .05, H + .1, .2, teinte("#6b3320"));
      if (code === "R") { // côté Jolicoeur, mesuré de face sur les photos (Street View sept. 2023, pis nov. 2020 sans les feuilles) : d = la distance du coin de Monk.
        // Au coin, PAS de porte : juste les deux vitrines sous l'auvent. Les seules portes de ce côté-là : celle des logements pis la porte vitrée à l'ouest.
        const X = (d) => L - d, fer = teinte("#b9bdc3"), beton = teinte("#c4c0b8"), boite = teinte("#3a3c42"), brun = teinte("#8c5236");
        // les deux étages : cinq fenêtres aux cadres blancs, aux places des photos, pis le climatiseur dans celle du coin (c'est l'été)
        for (const yF of [4.95, 8.25]) for (const [d0, d1, nom] of [[22.78, 21.15, "large2"], [19.46, 18.65, "f2"], [17.43, 15.83, "large2"], [14.52, 11.89, "large"], [7.84, 6.21, "large2"]]) fenetre(A, nom, X(d0), yF, d0 - d1, 1.4, appui);
        u.boite(X(7.84) + .08, 5, -.04, X(7.84) + .64, 5.4, .4, teinte("#dcdedb"));
        // le coin : la base grise basse, une vitrine simple, un pilier de brique, une vitrine double, l'auvent rayé, la boîte noire avec la grille
        // d'aération en dessous, pis les lettres attachées juste par-dessus l'auvent
        socle(A, X(8.73), L, .5, .1, gris);
        vitrine(A, X(6.6), .5, 2.12, 2.19, 1, blanc); vitrine(A, X(3.88), .5, 3.46, 2.19, 2, blanc);
        auvent(A, X(7.15), 7.2, 2.66, 3.74, .95, rouge, charbon); u.boite(X(8.84), 3.22, 0, X(7.15), 3.74, .55, boite);
        u.boite(X(8.26), 2.66, 0, X(6.95), 3.14, .04, teinte("#7a382d")); for (let k = 0; k < 6; k++) { const y = 2.7 + k * .068; u.boite(X(8.26) + .04, y, .03, X(6.95) - .04, y + .036, .08, teinte("#a14f3e")); } // la grille
        const uv = uvSinghScript(); A.ens.panneau(X(6.04) + .05, 3.98, .07, 5.4, 1.03, [.56, .32, .32], uv); A.ens.panneau(X(6.04), 4.02, .13, 5.4, 1.03, BLANC, uv);
        // au milieu : la porte noire des logements avec son imposte givrée pis ses numéros de chaque bord, la petite fenêtre, la sonnette,
        // les tuyaux du gaz, pis le panneau brun au pied du mur
        socle(A, 0, X(8.73), .75, .1, gris, [[X(14.97), X(13.91)], [X(17.85), X(16.74)]]);
        const p0 = X(14.97), p1 = X(13.91);
        u.boite(p0, HT, 0, p1, 3.3, .05, noir); u.boite(p0 + .07, HT, .04, p1 - .07, 2.58, .09, teinte("#1d1e21"));
        u.boite(p0 + .07, 2.58, .04, p1 - .07, 2.66, .08, noir); u.boite(p0 + .07, 2.66, .02, p1 - .07, 3.23, .06, teinte("#c3cac4"));
        u.boite(p1 - .22, 1.12, .09, p1 - .16, 1.2, .14, teinte("#c9cdd2")); // la poignée
        for (const [x, nums] of [[X(15.35), ["2411", "2409", "2407"]], [X(13.83), ["2405", "2403", "2401"]]]) nums.forEach((t, i) => A.ens.panneau(x, 2.32 - i * .22, .05, .33, .18, BLANC, uvNumero(t)));
        fenetre(A, "f1", X(13.25), 2.24, .67, 1, appui);
        u.boite(X(13.44), 1.47, 0, X(13.3), 1.95, .05, gris);
        for (const d of [13.22, 12.9]) u.boite(X(d), HT, .1, X(d) + .06, .85, .16, gris); u.boite(X(13.22), .55, .1, X(12.9) + .06, .61, .16, gris);
        u.boite(X(16.33), HT, .1, X(15.44), .92, .16, brun);
        // l'ouest : la porte vitrée au fond de son trou (cadre d'alu), la vitrine à quatre carreaux sous son auvent rayé, sa boîte noire du côté
        // de la porte, le palier avec ses deux marches, la rampe le long du mur pis les garde-corps de métal gris
        const g0 = X(17.85), g1 = X(16.74), r = .3, yP = HT + .2;
        niche(A, g0, g1, 3.22, r, teinte("#45474b"), "#c4c0b8", yP);
        u.empile(0, 0, -r); A.ens.empile(0, 0, -r);
        u.boite(g0, yP, 0, g1, 3.22, .03, teinte("#3b3d41"));
        vitrine(A, g0 + .1, yP + .1, g1 - g0 - .2, 2.42, 1, alu, .06); u.boite(g0 + .1, yP, .02, g1 - .1, yP + .1, .1, alu);
        u.boite(g0 + .17, 1.25, .1, g0 + .21, 1.8, .16, teinte("#dfe2e6"));
        u.depile(); A.ens.depile();
        vitrine(A, X(21.8), .78, 3.23, 2.72, 4, blanc);
        auvent(A, X(22.03), 3.18, 3.09, 4.19, .95, rouge, charbon); u.boite(X(18.85), 3.69, 0, X(17.77), 4.21, .55, boite);
        const xR = X(22.7), xP = X(19.4), xE = X(16.6), pr = 1.3, yR = (x) => HT + .2 * borne((x - xR) / (xP - xR), 0, 1);
        emprise(u,xP,0,xE,pr+.32);
        u.boite(xP, HT - .05, 0, xE, yP, pr, beton, { haut: mele(beton, BLANC, .2) });                       // le palier
        u.boite(xP, HT - .05, pr, xE, HT + .1, pr + .32, beton, { haut: mele(beton, BLANC, .2) });           // la marche du bas
        for (let i = 0; i < 8; i++) { const p = xR + ((xP - xR) * i) / 8, q = xR + ((xP - xR) * (i + 1)) / 8; u.boite(p, HT - .05, .02, q, yR(q), pr, beton); } // la rampe
        for (let i = 0; i <= 3; i++) { const x = xR + ((xP - xR) * i) / 3; u.boite(x - .025, yR(x), pr - .08, x + .025, yR(x) + .95, pr - .03, fer); }
        u.quad([xR, yR(xR) + .92, pr - .05], [xP, yR(xP) + .92, pr - .05], [xP, yR(xP) + .97, pr - .05], [xR, yR(xR) + .97, pr - .05], fer);
        u.quad([xP, yR(xP) + .92, pr - .05], [xR, yR(xR) + .92, pr - .05], [xR, yR(xR) + .97, pr - .05], [xP, yR(xP) + .97, pr - .05], fer);
        for (const z of [.15, pr + .25]) u.boite(xE - .06, z < pr ? yP : HT + .1, z - .025, xE - .01, (z < pr ? yP : HT + .1) + .95, z + .025, fer); // le garde-corps des marches, côté est
        u.boite(xE - .06, yP + .92, .15, xE - .01, yP + .97, pr + .25, fer);
        return true;
      }
      // les deux étages : fenêtres aux cadres blancs, à leurs places sur les photos (doubles, simples pis étroites)
      for (const yF of [4.95, 8.25]) for (const [x, w, nom] of [[1, 1.3, "large2"], [3.6, .6, "f2"], [5.5, 1.4, "large2"], [9, 2.6, "large"], [13, 3, "large"], [17.2, 1.4, "large2"], [L - 3.4, .62, "f0"], [L - 1.4, .62, "f1"]])
        fenetre(A, nom, x, yF, w, 1.25, appui);
      // le Singh Horton (0 à 7,25 m, au coin de Jolicoeur)
      socle(A, 0, 7.25, .55, .1, gris, [[1.77, 3.28]]);
      vitrine(A, .45, .55, 1.3, 2.05, 1, blanc);
      vestibuleTH(A, 1.8, 3.25, .9); // l'entrée reculée (photo d'août 2024 au 6109)
      vitrine(A, 3.3, .55, 3.8, 2.05, 4, blanc);
      auvent(A, .05, 7.15, 2.65, 3.3, 1.05, rouge, charbon);
      const uv = uvSinghScript(); // les lettres attachées : une couche foncée en arrière pour l'épaisseur, la rouge en avant
      A.ens.panneau(.4, 3.33, .07, 6.2, 1.18, [.56, .32, .32], uv); A.ens.panneau(.35, 3.37, .13, 6.2, 1.18, BLANC, uv);
      u.boite(7.25, 2.75, 0, 8.15, 3.3, .55, teinte("#3a3c42")); // la boîte grise entre le café pis l'épicerie
      // l'épicerie
      const g0 = 8.15, g1 = L - .95, k = (g1 - g0) / 15, X = (m) => g0 + m * k;
      socle(A, g0, L, .5, .1, gris, [[X(10.2) - .1, X(10.2) + 1.6 * k + .1], [L - .9, L - .1]]);
      [uvMarche1(), uvMarche2(), uvMarche3()].forEach((uvA, n) => {
        const a = X(n * 5) + (n ? .04 : 0), w = 5 * k - .08; auventTexte(A, a, w, 2.6, 3.62, .6, uvA, teinte("#a3dc92"));
        for (const f of [1 / 6, .5, 5 / 6]) lampe(A, a + w * f, 3.72, alu);
      });
      vitrine(A, X(.15), .5, 4.75 * k, 2.15, 3, alu);
      vitrine(A, X(5.15), .5, 3.15 * k, 2.15, 2, alu); vitrine(A, X(9.05), .5, 1.85 * k, 2.15, 1, alu); // un pilier de brique entre les deux
      porte(A, X(10.2), 1.6 * k, 2.6, blanc, 2); A.ens.panneau(X(10.2) + .5 * k, 2.66, .07, .6 * k, .2, BLANC, uvNumero("6145"));
      u.boite(X(10.2) - .05, 0, 0, X(10.2) + 1.6 * k + .05, .16, .55, teinte("#8a5a36")); // la marche de bois devant la double porte (relevé des entrées)
      vitrine(A, X(11.95), .5, 2.9 * k, 2.15, 2, alu);
      u.boite(L - .85, 0, .02, L - .15, 2.4, .09, noir); u.boite(L - .9, 2.4, 0, L - .1, 2.5, .1, noir); // la porte noire au bout
      return true;
    },
    // Le Green Stop, comme sur les photos (Street View) : 4 étages de brique brune, balcons aux garde-corps noirs, le
    // rez-de-chaussée en blocs peints en blanc avec la bande blanche en haut, les panneaux verts pis turquoise au nord,
    // les vitres foncées, les blocs de verre, la porte vitrée, « RESTAURANT » juste au-dessus du coin de Jolicoeur.
    greenstop(A, b, L, H, code, R, dx, dz) {
      const c = teinte(b.c), brun = teinte("#57443f"), u = A.uni, vert = teinte("#25bd78"), turq = teinte("#36c1b0"), cadre = teinte("#f4f4f0"), grisP = teinte("#a9abb0"), alu = teinte("#b8bcc4");
      const bas = teinte("#e8e6df"), bande = teinte("#eeede8"), esp = Math.max(2.7, (H - 3.95) / 3);
      const rez = (Lr, portes = [], blocs = [], creux = null) => { // le bas en blocs peints en blanc (pas devant les portes), la bande blanche
        const trous = portes.concat(blocs); socle(A, 0, Lr, 1.02, .14, bas, trous, { bas: teinte("#cfcbc2") }); for (const [a, b] of blocs) u.boite(a, 0, 0, b, .25, .14, bas);
        for (let y = .26; y < 1; y += .25) { let x = 0; for (const [a, b] of trous.slice().sort((p, q) => p[0] - q[0])) { if (a > x) u.boite(x, y, .14, a, y + .02, .15, teinte("#d2cfc6")); x = b; } if (x < Lr) u.boite(x, y, .14, Lr, y + .02, .15, teinte("#d2cfc6")); }
        for (const [a, e] of creux ? [[0, creux[0]], [creux[1], Lr]] : [[0, Lr]]) u.boite(a, 1.02, 0, e, 2.87, .03, teinte("#d9dadd")); // pas devant le renfoncement de l'entrée
        u.boite(-.05, 2.87, 0, Lr + .05, 3.57, .2, bande, { bas: teinte("#d6d4ce") });
      };
      if (code === "M") {
        // c0-c1 : l'entrée, reculée d'environ 75 cm entre les deux piliers blancs (photo d'août 2024 au 6150)
        const K = L / 24.35, X = (m) => m * K, c0 = X(14.2), c1 = X(19.07);
        murTrous(A, L, H, c, "mur", 2.4, [[c0, c1, 2.87]]); rez(L, [[X(1.86), X(3)], [X(9.9), X(10.8)], [c0, c1]], [], [c0, c1]);
        // nord → sud
        stopMur(A, X(-.12), 1.78, .58);
        panneaux(A, X(1.22), X(1.86), 1.02, 2.87, [vert], cadre);
        u.boite(X(1.86), 0, 0, X(3), 2.5, .1, cadre); u.boite(X(1.86) + .07, .05, .1, X(3) - .07, 2.43, .13, vert); u.boite(X(3) - .3, 1.1, .13, X(3) - .22, 1.3, .17, alu); // la porte verte
        panneaux(A, X(3.14), X(4.92), 1.02, 2.87, [vert, vert], cadre);
        u.boite(X(4.92), 1.02, 0, X(5.5), 2.87, .12, grisP);
        panneaux(A, X(5.5), X(9.6), 1.02, 2.87, [turq, vert, turq, vert], cadre);
        u.boite(X(9.9), 0, 0, X(10.8), 2.45, .1, teinte("#8e9198")); u.boite(X(10.65), 1.1, .1, X(10.72), 1.3, .15, alu); // la porte grise
        vitrine(A, X(11.55), 1.38, X(13.6) - X(11.55), 1.42, 2, cadre); u.boite(X(11.55), 1.02, .02, X(13.6), 1.38, .1, vert); // vitres foncées, bande verte en bas
        u.boite(X(13.6), 1.02, 0, X(14.2), 2.87, .12, grisP);
        entreeGS(A, c0, c1, .75, X); // la grande vitrine sur blocs de verre, la porte vitrée blanche pis son imposte, la vitre de droite
        u.boite(X(19.07), 1.02, 0, X(20.1), 2.87, .12, teinte("#e6e6e2"));
        vitrine(A, X(20.1), 1.05, X(22.65) - X(20.1), 1.75, 2, cadre);
        u.boite(X(22.65), 1.02, 0, X(23.15), 2.87, .12, teinte("#e6e6e2"));
        vitrine(A, X(23.15), 1.05, L - .12 - X(23.15), 1.75, 1, cadre);
        A.ens.panneau(X(19.35), 2.92, .21, L - .75 - X(19.35), .6, BLANC, uvRestoGS()); // « RESTAURANT » sur la bande, au-dessus du coin
        u.boite(L - .7, 2.93, .2, L - .08, 3.5, .23, teinte("#ffffff")); u.boite(L - .7, 2.93, .23, L - .08, 2.96, .24, grisP); // le petit tableau du coin
        // les étages : fenêtres à leurs places, balcon pleine largeur au 2e, deux balcons aux 3e pis 4e, bandes de stuc
        for (let e = 0; e < 3; e++) {
          const y = 3.95 + e * esp;
          for (const [x, w, nom, h, d] of [[1.48, 1.78, "large2", 1.35, .85], [6.58, 2.8, "patio", 2.2, .05], [10.07, .84, "f1", 1.05, 1], [11.3, .76, "f0", 1.05, 1], [12.83, 2.67, "patio", 2.2, .05], [16.2, 1.85, "large", 1.35, .85], [19.6, .75, "f3", 1.05, 1]])
            fenetre(A, nom, X(x), y + d, w * K, h, d > .1 ? teinte("#d8d1c6") : null);
          if (e === 0) balcon(A, -.7, y, L + 1.3, 1.25, brun, N);
          else { balcon(A, X(4.54), y, X(9.77) - X(4.54), 1.25, brun, N); balcon(A, X(12.44), y, L + .6 - X(12.44), 1.25, brun, N); u.boite(0, y - .3, 0, X(12.44), y + .12, .1, teinte("#86705f")); }
        }
        u.boite(-1, H, -.2, L + 1, H + .34, 1.35, brun, { haut: teinte("#7a645c") });
        return true;
      }
      if (code === "A" && Math.abs(dx) > Math.abs(dz)) {
        mur(A, L, H, c);
        u.boite(-.9, H, -.2, L + .9, H + .34, 1.1, brun, { haut: teinte("#7a645c") });
        if (dx < 0) return true; // dx > 0 : ce mur-là regarde vers le nord, donc vers la ruelle
        for (let e = 0; e < 3; e++) for (const x of [5.2, 8.2]) fenetre(A, "f" + ((e + (x | 0)) % 4), x, 5.1 + e * 3.05, .95, 1.25, teinte("#e8dccb"));
        u.boite(3.2, 3.2, 0, 3.9, H + .9, .55, teinte("#a9b6c9")); u.boite(0, 3.1, 0, 3.9, 3.75, .5, teinte("#a9b6c9")); u.boite(9.1, 3.1, 0, 10.3, 4, .6, teinte("#e6ebf3")); u.disque(9.7, 3.5, .61, .01, 6, N);
        // les graffitis du mur de la ruelle (Street View, août 2024; Éric a dit oui) : le STOP peint au rez, près du coin, pis le tag blanc
        // au deuxième en haut à gauche; un vieux tag pâli plus loin
        A.ens.panneau(L - 2.45, .88, .06, 1.45, 1.4, BLANC, Enseignes.dessine(232, 224, graffitiStop));
        A.ens.panneau(L - 2.85, 4.6, .06, 1.2, .9, BLANC, Enseignes.dessine(150, 112, (g, w, h) => griffonne(g, 6, 8, w - 14, h - 16, "#f2f3ee", 51, 3, .09)));
        A.ens.panneau(L - 4.7, 3.5, .06, .75, .7, BLANC, Enseignes.dessine(96, 88, (g, w, h) => griffonne(g, 4, 6, w - 10, h - 12, "#d9c9c0", 52, 3, .07)));
        return true;
      }
      if (code === "R") { // côté Jolicoeur : le bas blanc pis la bande blanche qui font le tour du coin, les vitres foncées du restaurant
        mur(A, L, H, c); rez(L);
        vitrine(A, .35, 1.05, 4.2, 1.75, 2, cadre);
        etages(A, { id: 4, t: "#e8dccb", b: 0 }, L, 3.95, 3, R, true);
        for (let e = 0; e < 3; e++) balcon(A, -.6, 3.95 + e * esp, 2.4, 1.25, brun, N); // les balcons font le tour du coin
        u.boite(-.9, H, -.2, L + .9, H + .34, 1.1, brun); return true; }
      return false;
    },
    // Caserne 33 pis la Maison de la culture / bibliothèque Marie-Uguay : une seule bâtisse, refaite au complet d'après Street View d'août
    // 2024 (panos W80H_UCwsGcaVz4xfr_LUw pis DumFLOBgLfaVFpPns1Pp5Q, calés sur les arbres de l'inventaire de la Ville, déc. 2026). De la
    // brique rouge-brun, des piliers de brique sur toute la hauteur, pis entre eux du vitrage gris dans des cadres bronze foncé. Du nord au
    // sud (k = les mètres à partir du bout nord, sur 39,1 m) : les 2 portes de garage vitrées de la caserne, le 6040, la vitrine avec la
    // rampe, l'entrée de la biblio reculée, la tour de brique de 11,2 m (les deux panneaux des noms, la fenêtre étroite, la bannière rouge),
    // pis 2 travées vitrées sur deux étages. Pas de drapeaux (c'est des emblèmes), pas d'enseigne inventée (l'ancienne « CASERNE 33 »).
    caserne(A, b, L, H, code) {
      if (code !== "M") return false;
      const u = A.uni, fx = (k) => (k / 39.1) * L, c = teinte((FACADES[b.id] && FACADES[b.id].mur) || b.c), R = .2;
      const bf = fonce(c, .82), dd = (L * 13.7) % 1, e = 2.4, cy = (y) => mele(bf, c, Math.min(1, (y + .05) / (H + .05)));
      const brique = (xa, xb, ya, yb, z = 0) => { if (xb - xa < 1e-3 || yb - ya < 1e-3) return; A.mur.quad([xa, ya, z], [xb, ya, z], [xb, yb, z], [xa, yb, z], [cy(ya), cy(ya), cy(yb), cy(yb)], [dd + xa / e, (ya + .05) / e, dd + xb / e, (yb + .05) / e]); };
      const briqueCote = (x, za, zb, ya, yb) => A.mur.quad([x, ya, za], [x, ya, zb], [x, yb, zb], [x, yb, za], [fonce(cy(ya), .86), fonce(cy(ya), .86), fonce(cy(yb), .86), fonce(cy(yb), .86)], [0, (ya + .05) / e, Math.abs(zb - za) / e, (yb + .05) / e]);
      const bronze = teinte("#3a332e"), bande = teinte("#382f2f"), gris = teinte("#7d7f82"), alu = teinte("#a9adb2");
      const V = { haut: teinte("#7a7771"), grand: teinte("#a6a8a6"), petit: teinte("#93928e"), fonce: teinte("#3a3c40"), sudH: teinte("#5f5d58"), sudG: teinte("#b3afa6"), sudB: teinte("#3e3e34"), allege: teinte("#6b6b58") }; // (plus pâles que sur la photo : le verre reflète le ciel, même à l'ombre)
      // une rangée de n carreaux : du verre gris (plus pâle en haut, le reflet du ciel) pis les meneaux
      const rangee = (x0, x1, y0, y1, n, col, z = -R, men = bronze) => {
        u.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [fonce(col, .86), fonce(col, .86), mele(col, BLANC, .1), mele(col, BLANC, .1)]);
        for (let i = 1; i < n; i++) { const x = x0 + (i * (x1 - x0)) / n; u.boite(x - .035, y0, z, x + .035, y1, z + .05, men); }
        u.boite(x0, y0 - .035, z, x1, y0 + .035, z + .05, men); u.boite(x0, y1 - .035, z, x1, y1 + .035, z + .05, men);
      };
      // les côtés du trou (la brique du pilier qui rentre jusqu'au vitrage) pis le dessous du linteau
      const tableau = (x0, x1, y0, y1, r = R) => { const m1 = fonce(c, .74); u.quad([x0, y0, 0], [x0, y0, -r], [x0, y1, -r], [x0, y1, 0], m1); u.quad([x1, y0, -r], [x1, y0, 0], [x1, y1, 0], [x1, y1, -r], m1); u.quad([x0, y1, 0], [x0, y1, -r], [x1, y1, -r], [x1, y1, 0], fonce(c, .6)); };
      // le vitrage d'en haut d'une travée du nord (relevé sur les photos) : la bande foncée, les petits carreaux, les grands, ceux du haut
      const hautNord = (x0, x1, yb) => {
        u.quad([x0, yb, -R], [x1, yb, -R], [x1, 4.88, -R], [x0, 4.88, -R], bande); for (let i = 1; i < 4; i++) { const x = x0 + (i * (x1 - x0)) / 4; u.boite(x - .025, yb, -R, x + .025, 4.88, -R + .03, bronze); }
        rangee(x0, x1, 4.88, 5.42, 4, V.petit); rangee(x0, x1, 5.42, 6.94, 4, V.grand); rangee(x0, x1, 6.94, 8.42, 4, V.haut); u.quad([x0, 8.42, -R], [x1, 8.42, -R], [x1, 8.64, -R], [x0, 8.64, -R], bronze);
      };
      const NORD = [[2.5, 5.9, "g"], [7.0, 10.4, "G"], [11.8, 15.0, "p"], [15.8, 19.8, "v"], [20.5, 23.7, "e"]], SUD = [[29.6, 33.8], [34.6, 38.6]], FEN = [26.45, 28.0];
      murTrous(A, L, H, c, "mur", e, [...NORD.map(([a, z]) => [fx(a), fx(z), 8.64]), ...SUD.map(([a, z]) => [fx(a), fx(z), 8.7]), [fx(FEN[0]), fx(FEN[1]), 7.6]]);
      for (const [k0, k1, t] of NORD) {
        const x0 = fx(k0), x1 = fx(k1), w = x1 - x0;
        if (t === "g" || t === "G") { // les portes de garage : 3,4 m de large, 3,87 m de haut, des carreaux de verre dans un cadre bronze
          const h = 3.87;
          if (t === "G") { // celle qui ouvre : l'intérieur, pis la porte (une pièce à part qui roule vers le haut)
            baie(A, x0, w, h); tableau(x0, x1, h, 8.64);
            PORTE.pos = monde(A.deco.M, x0, h, -R + .01); PORTE.ry = Math.atan2(A.deco.M[6], A.deco.M[8]); PORTE.w = w; PORTE.h = h;
            const mi = monde(A.deco.M, x0 + w / 2, 0, 0); PORTE.s = Trajet.projette(mi[0], mi[2]).s;
          } else { tableau(x0, x1, 0, 8.64); A.deco.panneau(x0, 0, -R + .01, w, h, BLANC, uvDeco("garage")); }
          u.boite(x0, h, -R, x1, h + .1, -R + .06, bronze); hautNord(x0, x1, h + .1);
          for (const x of [x0 + .14, x1 - .14]) u.cyl(x, 0, .16, .085, .085, 1.1, 10, teinte("#e3b51e")); // les potelets jaunes de chaque bord
        } else if (t === "p") { // le 6040 : la porte grise avec sa vitre étroite, l'imposte, le numéro, la fenêtre, la brique dessous, le climatiseur
          tableau(x0, x1, 0, 8.64); u.quad([x0, -.05, -R], [x1, -.05, -R], [x1, 3.19, -R], [x0, 3.19, -R], teinte("#3a3d45"));
          const xd = x0 + .08, xd1 = x0 + 1.02;
          u.boite(xd - .06, 0, -R, xd1 + .06, 2.5, -R + .07, teinte("#6d6f73")); u.quad([xd, 0, -R + .075], [xd1, 0, -R + .075], [xd1, 2.44, -R + .075], [xd, 2.44, -R + .075], teinte("#585b60"));
          rangee(xd + .22, xd + .46, .95, 2.25, 1, V.fonce, -R + .08, teinte("#6d6f73")); u.boite(xd1 - .16, 1.0, -R + .08, xd1 - .1, 1.2, -R + .14, alu);
          rangee(xd - .06, xd1 + .06, 2.5, 3.12, 1, V.fonce, -R + .01); A.ens.panneau(xd + .1, 2.66, -R + .06, .5, .2, BLANC, uvNumero("6040"));
          brique(xd1 + .12, x1, -.05, 1.5, -.08); rangee(xd1 + .25, x1 - .1, 1.5, 3.05, 2, V.fonce, -R + .01);
          u.boite(x1 - .82, 1.12, -.08, x1 - .26, 1.47, .2, teinte("#cfcdc6")); // le climatiseur
          hautNord(x0, x1, 3.19);
        } else if (t === "v") { // la vitrine sur sa base de brique, avec la rampe devant (garde-corps d'acier inoxydable)
          tableau(x0, x1, 1.32, 8.64); brique(x0, x1, -.05, 1.32); u.boite(x0, 1.28, -R, x1, 1.34, .04, bronze);
          rangee(x0, x1, 1.34, 3.19, 4, V.fonce); hautNord(x0, x1, 3.19);
          ELEMENTS.rampe(A, L, ["rampe", fx(16.6) / L, fx(20.0) / L, .15, 1.3, 1, .02, "#9ea3a8"]);
        } else { // l'entrée de la biblio, reculée de 1,5 m entre deux piliers : les portes vitrées dans leur cadre d'alu
          tableau(x0, x1, 3.19, 8.64); niche(A, x0, x1, 3.19, 1.5, c, "#a9a49c");
          A.deco.empile(0, 0, -1.5, 0); A.uni.empile(0, 0, -1.5, 0);
          rangee(x0 + .12, x1 - .12, .02, 2.55, 3, V.fonce, .02, alu); rangee(x0 + .12, x1 - .12, 2.55, 3.1, 3, V.fonce, .02, alu);
          for (const x of [x0 + .12 + (w - .24) / 3 - .1, x0 + .12 + (2 * (w - .24)) / 3 + .1]) u.boite(x - .02, .95, .07, x + .02, 1.55, .12, alu); // les poignées
          A.deco.depile(); A.uni.depile();
          u.quad([x0, 3.19, -R], [x1, 3.19, -R], [x1, 3.19, 0], [x0, 3.19, 0], fonce(c, .6)); hautNord(x0, x1, 3.19);
        }
      }
      // les petites lampes noires sur les piliers de la caserne (à 4,3 m)
      for (const k of [1.25, 6.45, 11.1]) { const x = fx(k); u.boite(x - .1, 4.15, 0, x + .1, 4.45, .14, teinte("#1f2023")); u.boite(x - .07, 4.08, .1, x + .07, 4.15, .2, teinte("#e9e4d0")); }
      { // la tour de brique de la biblio : 11,2 m (le reste fait 9,36 m), 6 m de creux
        const t0 = fx(23.7), t1 = fx(29.5), P = 6, TH = 11.2;
        brique(t0, t1, H, TH); briqueCote(t0, -P, 0, H, TH); briqueCote(t1, 0, -P, H, TH);
        u.quad([t1, H, -P], [t0, H, -P], [t0, TH, -P], [t1, TH, -P], fonce(c, .72)); u.boite(t0 - .04, TH - .2, -P - .04, t1 + .04, TH + .04, .08, gris);
        const w0 = fx(FEN[0]), w1 = fx(FEN[1]); // la fenêtre étroite : la vitre d'en bas, l'allège grise, la grande vitre d'en haut
        tableau(w0, w1, .68, 7.6); brique(w0, w1, -.05, .68); u.boite(w0, .64, -R, w1, .7, .04, bronze);
        rangee(w0, w1, .7, 3.75, 1, V.fonce); u.quad([w0, 3.75, -R], [w1, 3.75, -R], [w1, 4.58, -R], [w0, 4.58, -R], teinte("#5d5f62")); rangee(w0, w1, 4.58, 7.6, 1, V.grand);
        // les deux panneaux des noms (gris foncé, lettres blanches), comme sur la photo
        const nom = (cle, lignes) => Enseignes.unique(cle, 192, 176, (g, w, h) => { g.fillStyle = "#45494e"; g.fillRect(0, 0, w, h); lignes.forEach((l, i) => texteAjuste(g, l, w / 2, 30 + i * 38, w - 26, 30, { col: "#ffffff" })); });
        const s0 = fx(25.0), s1 = fx(26.2);
        for (const [y0, y1, cle, lignes] of [[3.5, 4.67, "mu-maison", ["Maison", "de la culture", "Marie-Uguay"]], [2.24, 3.4, "mu-biblio", ["Bibliothèque", "Marie-Uguay"]]]) {
          u.boite(s0, y0, 0, s1, y1, .05, teinte("#3c4045")); A.ens.panneau(s0 + .03, y0 + .03, .055, s1 - s0 - .06, y1 - y0 - .06, BLANC, nom(cle, lignes));
        }
        // la bannière rouge, à 30 cm du mur sur ses deux bras (sans l'emblème)
        const b0 = fx(28.1), b1 = fx(28.8); u.boite(b0, 3.1, .26, b1, 6.1, .29, teinte("#c8323a")); for (const y of [3.15, 6.05]) u.boite((b0 + b1) / 2 - .03, y - .03, 0, (b0 + b1) / 2 + .03, y + .03, .3, teinte("#2a2b2e"));
      }
      for (const [k0, k1] of SUD) { // les 2 travées du sud : la base de brique, la vitre d'en bas, l'allège, la grande vitre, la bande du haut
        const x0 = fx(k0), x1 = fx(k1);
        tableau(x0, x1, 1.1, 8.7); brique(x0, x1, -.05, 1.1); u.boite(x0, 1.06, -R, x1, 1.12, .04, bronze);
        rangee(x0, x1, 1.12, 3.3, 3, V.sudB); u.quad([x0, 3.3, -R], [x1, 3.3, -R], [x1, 5.0, -R], [x0, 5.0, -R], V.allege); u.boite(x0, 4.12, -R, x1, 4.17, -R + .02, fonce(V.allege, .7)); // l'allège pleine, avec son joint
        rangee(x0, x1, 5.0, 7.1, 3, V.sudG); rangee(x0, x1, 7.1, 8.7, 3, V.sudH);
      }
      // le couronnement de métal gris (au nord sur le vitrage, au sud par-dessus la brique), le garde-fou reculé sur le toit, les deux
      // poteaux rouges de la caserne, pis la boîte de mécanique derrière la tour
      u.boite(-.05, 8.64, 0, fx(23.7), H, .12, gris); u.boite(fx(29.5), 9.0, 0, L + .05, H, .12, gris);
      for (const [k0, k1, verre] of [[.3, 23.4, false], [29.8, 38.8, true]]) { const x0 = fx(k0), x1 = fx(k1), n = Math.max(2, Math.round((x1 - x0) / 1.6)); // au sud, des panneaux de verre (photo)
        for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; u.boite(x - .025, H, -1.25, x + .025, H + .72, -1.2, teinte("#5e6064")); }
        u.boite(x0, H + .68, -1.26, x1, H + .74, -1.19, teinte("#5e6064")); if (verre) u.quad([x0, H + .06, -1.22], [x1, H + .06, -1.22], [x1, H + .68, -1.22], [x0, H + .68, -1.22], teinte("#c6ccd2")); else u.boite(x0, H + .34, -1.24, x1, H + .38, -1.21, teinte("#5e6064")); }
      for (const k of [11.2, 14.0]) { u.cyl(fx(k), H, -.35, .09, .09, .62, 10, teinte("#c8282c")); u.cyl(fx(k), H + .62, -.35, .07, .05, .14, 8, teinte("#e9e4d0")); }
      u.boite(fx(29.8), H, -5, fx(32.3), H + 1.6, -2.5, teinte("#3d3f44"));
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
        u.boite(.8, .25, 0, L - .8, 5.4, .14, teinte("#26b5c8")); const n = Math.max(1, Math.round(L / 6)), p = (L - 2) / n; for (let i = 0; i < n; i++) { const g0 = 1 + i * p + .1, g1 = g0 + p - .2; if (!(g1 > L * .31 && g0 < L * .43)) A.deco.panneau(g0, .45, .16, p - .2, 2.7, BLANC, uvDeco("vCafe")); else { if (L * .31 - g0 > .4) A.deco.panneau(g0, .45, .16, L * .31 - g0, 2.7, BLANC, uvDeco("vCafe")); if (g1 - L * .43 > .4) A.deco.panneau(L * .43, .45, .16, g1 - L * .43, 2.7, BLANC, uvDeco("vCafe")); } A.deco.panneau(g0, 3.2, .16, p - .2, 2.1, BLANC, uvDeco("vCafe")); }
        // l'entrée du café comme sur Street View (relevé des entrées, déc. 2026) : la double porte vitrée à ras du trottoir, le « 6270 » sur son
        // panneau rouge juste au nord, pis l'enseigne MONK CAFÉ juste au-dessus de la porte
        { const d0 = L * .345, d1 = L * .415, alu = teinte("#c9ced6"); u.boite(L * .31, .14, .14, L * .43, 2.9, .17, teinte("#26b5c8"));
          A.deco.panneau(d0, .16, .19, d1 - d0, 2.45, BLANC, uvDeco("verreNoir")); for (const x of [d0, (d0 + d1) / 2, d1]) u.boite(x - .04, .14, .17, x + .04, 2.65, .22, alu); u.boite(d0 - .04, 2.6, .17, d1 + .04, 2.68, .22, alu);
          u.boite(L * .315, .5, .17, L * .34, 2.3, .2, teinte("#d9342b")); A.ens.panneau(L * .316, 2.0, .21, L * .023, .22, BLANC, uvNumero("6270"));
          enseigne(A, "MONK CAFÉ", "#23324f", "#ffffff", (d0 + d1) / 2, 2.95, 3.2, .8); }
        drapeau(A, "tasse", L * .2, 3.6, "#23324f");
        for (let i = 0; i < 4; i++) A.deco.panneau(1.2 + (i * (L - 2)) / 4, 7.9, .14, 2, 1.7, BLANC, uvDeco("large2"));
      } else etages(A, { id: 4, t: "#39b5c4" }, L, .4, 3, R, false);
      return true;
    },
    murale(A, b, L, H, code, R, dx, dz) {
      return false; // pas de murale : elle est pas sur les photos
    },
    ecole(A, b, L, H, code, R) {
      // La grosse bâtisse de brique brune entre Jacques-Hertel pis De Biencourt. Sa SEULE entrée sur Monk (Street View d'août 2024, triangulée
      // de deux photos) : au milieu du grand bout de façade, à s ≈ 71,8 (xd = 12,45 m du bout nord de ce bout-là). Le bout sud, au coin du
      // petit parc de De Biencourt, a PAS de porte : juste des fenêtres (l'ancien vestibule à cette place-là était inventé).
      const c = teinte(b.c), u = A.uni, cr = teinte(b.t), avecEntree = code === "M" && L > 20, xd = 12.45, yL = HT + .85;
      if (avecEntree) murTrous(A, L, H, c, "mur", 2.4, [[xd - .77, xd + .77, yL + 2.7]]); else mur(A, L, H, c); // le trou de la porte, un peu reculée
      if (L < 1.5) return true;
      socle(A, 0, L, 1.1, .12, teinte("#e6dccd"), avecEntree ? [[xd - .77, xd + .77]] : []); u.boite(0, 8.6, 0, L, 9, .1, cr); u.boite(-.04, H - .35, 0, L + .04, H + .08, .16, cr);
      if (L > 2) { const n = Math.max(1, Math.round((L - .4) / 1.75)), p = L / n; for (let e = 0; e < 3; e++) for (let i = 0; i < n; i++) if ((n < 3 || i % 5 !== 4) && !(avecEntree && e === 0 && p * (i + .5) + .6 > xd - 1.45 && p * (i + .5) - .6 < xd + 1.45)) fenetre(A, "f" + (R() < .6 ? 0 : 1), p * (i + .5) - .6, 1.75 + e * 3.1, 1.2, 2, i % 2 ? null : cr); }
      if (!avecEntree) return true;
      // l'entrée : le cadre de pierre beige, la porte vitrée au cadre d'alu avec la vitre étroite à côté pis l'imposte, la petite plaque foncée
      // par-dessus (son écriture se lit pas sur la photo, fait qu'il y en a pas), la petite lanterne noire à gauche
      const pierre = teinte("#d8cfbe"), beton = teinte("#c9c3b8"), alu = teinte("#c3c7ce"), noir = teinte("#1e2023"), gris = teinte("#b9bdc3");
      niche(A, xd - .77, xd + .77, yL + 2.7, .3, pierre, "#c4c0b8", yL);
      u.empile(0, 0, -.3); A.ens.empile(0, 0, -.3);
      vitrine(A, xd - .71, yL + .05, .3, 1.98, 1, alu, .05); vitrine(A, xd - .33, yL + .05, 1.04, 1.98, 1, alu, .06); vitrine(A, xd - .71, yL + 2.11, 1.42, .54, 1, alu, .05);
      u.boite(xd - .27, yL + .9, .09, xd - .23, yL + 1.35, .15, teinte("#dfe2e6")); // la poignée
      u.depile(); A.ens.depile();
      u.boite(xd - 1.32, HT, 0, xd - .77, yL + 3, .12, pierre); u.boite(xd + .77, HT, 0, xd + 1.32, yL + 3, .12, pierre); u.boite(xd - .77, yL + 2.7, 0, xd + .77, yL + 3, .12, pierre);
      u.boite(xd - .66, yL + 3.08, .01, xd + .66, yL + 3.38, .05, teinte("#b8963f")); u.boite(xd - .62, yL + 3.11, .02, xd + .62, yL + 3.35, .06, teinte("#2c2826"));
      u.boite(xd - 2.05, yL + 2.75, 0, xd - 1.9, yL + 3.1, .18, noir);
      // le palier devant la porte, les marches du côté nord (4 marches plus le palier : on monte d'à peu près 85 cm), les mains courantes noires,
      // le garde-corps noir du devant du palier, pis l'allée de béton jusqu'au trou de la clôture
      contour(u,[[xd-2.3,0],[xd-2.3,2.8],[xd-.2,2.8],[xd-.2,1.6],[xd+1.45,1.6],[xd+1.45,0]]);
      u.boite(xd - 2.3, HT - .05, 0, xd + 1.45, yL, 1.6, beton, { haut: mele(beton, BLANC, .2) });
      for (let i = 0; i < 4; i++) u.boite(xd - 2.3, HT - .05, 1.6, xd - .2, HT + (i + 1) * .17, 1.6 + (4 - i) * .3, beton, { haut: mele(beton, BLANC, .2) });
      for (const x of [xd - 2.27, xd - .23]) {
        for (const [z, y] of [[1.65, yL], [2.75, HT + .17]]) u.boite(x - .025, y, z - .025, x + .025, y + .95, z + .025, noir);
        u.quad([x, yL + .92, 1.65], [x, HT + 1.09, 2.75], [x, HT + 1.14, 2.75], [x, yL + .97, 1.65], noir); u.quad([x, HT + 1.09, 2.75], [x, yL + .92, 1.65], [x, yL + .97, 1.65], [x, HT + 1.14, 2.75], noir);
      }
      ELEMENTS.garde(A, L, ["garde", (xd - .2) / L, (xd + 1.45) / L, yL, 1.55, "", "#1e2023"]);
      u.boite(xd - 1.85, HT - .05, 2.8, xd + .45, HT + .015, 4.8, beton);
      // la longue rampe vers le sud, le long du mur (elle monte vers la porte), avec son garde-corps de métal gris du côté de la rue
      const r0 = xd + 1.45, r1 = xd + 10.75, yR = (x) => HT + (yL - HT) * borne((r1 - x) / (r1 - r0), 0, 1), lr = 1.5;
      for (let i = 0; i < 10; i++) { const p = r0 + ((r1 - r0) * i) / 10, q = r0 + ((r1 - r0) * (i + 1)) / 10; u.boite(p, HT - .05, .02, q, yR(p), lr, beton); }
      for (let i = 0; i <= 8; i++) { const x = r0 + ((r1 - r0) * i) / 8; u.boite(x - .025, yR(x), lr - .08, x + .025, yR(x) + .95, lr - .03, gris); }
      for (const y of [.92, .45]) { u.quad([r0, yR(r0) + y, lr - .05], [r1, yR(r1) + y, lr - .05], [r1, yR(r1) + y + .05, lr - .05], [r0, yR(r0) + y + .05, lr - .05], gris); u.quad([r1, yR(r1) + y, lr - .05], [r0, yR(r0) + y, lr - .05], [r0, yR(r0) + y + .05, lr - .05], [r1, yR(r1) + y + .05, lr - .05], gris); }
      // les deux balcons de métal noir au-dessus de l'entrée (2e pis 3e), sur leurs quatre poteaux noirs qui descendent jusqu'en bas
      for (const y of [4.75, 7.85]) balcon(A, xd - 3.3, y, 5.8, 1.5, teinte("#2a2b2e"), noir);
      for (const x of [xd - 3, xd - 2.65, xd + 1.55, xd + 1.9]) u.boite(x - .06, HT, 1.38, x + .06, 8.85, 1.5, noir);
      return true;
    },
    // La caisse du boulevard : couronne de panneaux gris pâle à facettes qui dépasse (photo d'août 2024), bandeau de verre foncé,
    // bloc de béton cannelé avec la grande enseigne verte, pilier de pierre blanche pis mur-rideau vert.
    caisse(A, b, L, H, code, R, dx) {
      const nord = b.id === 1046866429, u = A.uni, yv = 7.4, yc = 9.2, sg = signesCaisse();
      const beton = teinte("#d9dee6"), metal = teinte("#b3b7bd"), metalC = teinte("#dcdfe3"), noir = teinte("#23262f");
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
        const yb = 3.0, r = 3.0, beige = teinte("#eadfc8"); // r : la profondeur du creux sous le bloc
        // le bloc de béton cannelé, avec la grande enseigne carrée pis la boîte de ventilation
        u.quad([0, yb, 0], [L, yb, 0], [L, yv, 0], [0, yv, 0], [fonce(beige, .9), fonce(beige, .9), beige, beige]);
        for (let x = .12; x < L - .1; x += .3) u.boite(x, yb + .4, 0, x + .14, yv - .05, .07, mele(beige, BLANC, .3));
        u.boite(-.02, yb, 0, L + .02, yb + .4, .12, teinte("#2f3340"));
        // la grande enseigne (photo d'août 2024) : toute verte, les mots en blanc, plus haute que large, vers le bout sud du bloc.
        // La boîte de béton qui était à cette place-là est pas sur la photo : enlevée.
        const tw = 2.1, th = 3.45, cx = L * .64, ye = yb + .5; u.boite(cx - tw / 2, ye, .07, cx + tw / 2, ye + th, .2, teinte("#1d9a4f")); A.ens.panneau(cx - tw / 2 + .02, ye + .02, .205, tw - .04, th - .04, BLANC, sg.grand);
        // Le rez-de-chaussée est en retrait pis PLUS BAS que le trottoir (photo de Lasnier pis Street View) : au bout nord du bloc de béton,
        // à côté du pilier gris, une descente avec ses rampes des deux bords part du trottoir pis descend vers les portes vitrées, en bas.
        // Le long du trottoir, le reste du creux est derrière le garde-corps noir à grillage. La porte est plus basse que le trottoir.
        // Ici x = 0 au bout nord (côté stationnement), x = L au bout sud. Le gazon du monde est troué là (TROUS).
        const yb0 = -1.05, xe0 = .3, xe1 = 1.65, nm = 7, pz = 2.1 / nm, gr = teinte("#aeb4be"), bc = teinte("#c9ced6"), alu = teinte("#c7ccd4");
        A.deco.panneau(0, yb0, -r, L, yb - yb0, BLANC, uvDeco("verreNoir"));                                           // le mur de verre foncé, du fond jusqu'au plafond
        u.quad([0, yb, -r], [L, yb, -r], [L, yb, 0], [0, yb, 0], teinte("#cfd4dc"));                                     // le dessous du bloc de béton
        u.quad([0, yb0, 0], [0, yb0, -r], [0, yb, -r], [0, yb, 0], beton); u.quad([L, yb0, -r], [L, yb0, 0], [L, yb, 0], [L, yb, -r], beton);
        u.boite(-.05, yb0, -.45, .3, yb, 0, teinte("#b9bec7"));                                                            // le pilier gris du coin
        u.quad([0, yb0 + .002, 0], [L, yb0 + .002, 0], [L, yb0 + .002, -r], [0, yb0 + .002, -r], gr);                    // le fond du creux pis le palier
        u.quad([L, yb0, -.02], [xe1, yb0, -.02], [xe1, HT, -.02], [L, HT, -.02], fonce(bc, .92));                         // le muret sous le trottoir, côté creux
        u.boite(xe1, HT - .02, -.12, L + .02, HT + .06, .02, bc);                                                          // la bordure où le garde-corps est planté
        for (let i = 0; i < nm; i++) {                                                                                   // l'escalier : du trottoir jusqu'au palier, vers l'intérieur
          const z0 = -i * pz, y = HT + (yb0 - HT) * ((i + 1) / nm);
          u.boite(xe0, yb0, z0 - pz, xe1, y, z0, i % 2 ? bc : fonce(bc, .9), { haut: mele(bc, BLANC, .25) });
          u.boite(xe0, y - .012, z0 - .045, xe1, y + .002, z0, teinte("#6c7280"));                                        // le nez de marche
        }
        // les deux rampes de l'escalier, des deux bords : poteaux, main courante pis lisse qui descendent avec les marches
        for (const x of [xe0 + .05, xe1 - .05]) {
          u.tige([x, HT + .95, .02], [x, yb0 + .95, -2.1], .024, 6, noir); u.tige([x, HT + .5, .02], [x, yb0 + .5, -2.1], .016, 5, noir);
          u.tige([x, yb0 + .95, -2.1], [x, yb0 + .95, -2.55], .024, 6, noir);
          for (const t of [0, .5, 1]) { const z = -2.1 * t, y = melange(HT, yb0, t); u.boite(x - .025, y, z - .025, x + .025, y + .95, z + .025, noir); }
        }
        // les portes vitrées en bas, au fond, face à l'escalier : cadre noir, poignées d'aluminium, imposte
        for (const [x0, x1, y0, y1] of [[.3, .37, yb0, yb0 + 2.3], [1.17, 1.21, yb0, yb0 + 2.3], [2.05, 2.12, yb0, yb0 + 2.3], [.3, 2.12, yb0 + 2.24, yb0 + 2.32], [.3, 2.12, yb0, yb0 + .1]]) u.boite(x0, y0, -r + .01, x1, y1, -r + .08, noir);
        for (const x of [.98, 1.36]) u.boite(x, yb0 + .9, -r + .08, x + .05, yb0 + 1.35, -r + .13, alu);
        u.boite(.5, yb0 + 1.48, -r + .07, .92, yb0 + 1.62, -r + .075, teinte("#f2ece9")); u.boite(.54, yb0 + 1.53, -r + .075, .88, yb0 + 1.57, -r + .078, teinte("#c8333a")); // l'affichette blanche pis rouge sur la porte
        u.boite(1.55, yb0 + 1.62, -r + .07, 1.74, yb0 + 1.81, -r + .075, teinte("#2a5db8"));                                                                          // le carré bleu
        for (let x = 3.4; x < L - .05; x += 1.3) u.boite(x - .03, yb0, -r + .01, x + .03, yb, -r + .06, noir);            // les meneaux du mur de verre
        u.boite(0, yb0 + 2.3, -r + .01, L, yb0 + 2.36, -r + .06, noir);
        // le garde-corps le long du trottoir, du haut de l'escalier jusqu'au bout sud : poteaux carrés, main courante, grillage
        const xg0 = xe1, xg = L - .1, nP = Math.max(2, Math.round((xg - xg0) / 1.3)), pp = (xg - xg0) / nP;
        for (let i = 0; i <= nP; i++) { const x = xg0 + i * pp; u.boite(x - .03, HT, -.1, x + .03, HT + 1.08, -.04, noir); }
        u.boite(xg0 - .03, HT + 1.03, -.11, xg + .03, HT + 1.09, -.03, noir); u.boite(xg0, HT + .07, -.1, xg, HT + .12, -.05, noir);
        for (let i = 0; i < nP; i++) {
          const a = xg0 + i * pp + .05, e = xg0 + (i + 1) * pp - .05;
          u.boite(a, HT + .9, -.085, e, HT + .93, -.065, noir);
          for (let x = a + .1; x < e - .02; x += .12) u.boite(x - .003, HT + .12, -.077, x + .003, HT + .9, -.073, noir);
          for (let y = HT + .24; y < HT + .9; y += .12) u.boite(a, y - .003, -.077, e, y + .003, -.073, noir);
        }
        TROUS.push([monde(u.M, 0, 0, 0), monde(u.M, L, 0, 0), monde(u.M, L, 0, -r), monde(u.M, 0, 0, -r)]);
        bande(0, L); couronne(-1.6, L, 1.5);
        return true;
      }
      if (code === "M") {
        // le pilier de pierre blanche avec sa petite enseigne, pis le mur-rideau vert
        bloc(A.pierre, 0, 0, 0, 2.6, yc, .3, teinte("#f6f3ec"), 4);
        u.boite(.7, 7.7, .3, 1.9, 9.2, .36, teinte("#eef2f7")); A.ens.panneau(.76, 7.76, .37, 1.08, 1.48, BLANC, sg.petit);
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
      if (nord && dx > .5 * L) { // le mur du côté du stationnement (photo de Lasnier) : x = L au coin de Monk
        const X = (d) => L - d, gris = teinte("#c3c6cb"), fonceG = teinte("#2b2e35"), noirL = teinte("#191b20"), sgn = panneauxCaisse();
        u.boite(X(10.4), 0, 0, X(.45), 2.62, .03, gris);                                                                   // le rez : béton gris clair
        A.deco.panneau(X(2.7), 0, .04, 2.2, 2.62, BLANC, uvDeco("verreNoir")); u.boite(X(2.72), 0, .03, X(2.62), 2.62, .1, noirL); // la porte vitrée foncée, près du coin
        u.boite(X(3.9), .9, .03, X(3.3), 1.7, .1, teinte("#a9adb4"));                                                       // la boîte électrique grise
        u.boite(X(6.0), 0, 0, X(5.6), 7.4, .2, teinte("#b4b8be"));                                                         // le pilier de béton
        for (let y = .08; y < 2.55; y += .16) u.boite(X(10.2), y, .03, X(6.05), y + .12, .07, fonceG);                      // la porte de garage à lattes
        // les auvents de toile beige au-dessus du rez (photo d'août 2024), avec les pancartes sur leur devant
        const toile = teinte("#cdb994"), toileH = teinte("#dccaa6"), toileS = teinte("#a8946d"), za = .8;
        for (const [a, e] of [[10.4, 8.3], [8.2, 6.05], [5.55, 3.2], [2.7, .45]]) { // le trou entre les deux derniers : le poteau de l'enseigne
          const x0 = X(a), x1 = X(e);
          u.quad([x0, 3.22, za], [x1, 3.22, za], [x1, 3.42, .05], [x0, 3.42, .05], [toileH, toileH, toile, toile]);          // le dessus en pente
          u.quad([x0, 2.62, za], [x1, 2.62, za], [x1, 3.22, za], [x0, 3.22, za], toile);                                    // le devant
          u.quad([x1, 2.62, za - .01], [x0, 2.62, za - .01], [x0, 3.22, za - .01], [x1, 3.22, za - .01], toileS);            // l'envers du devant
          u.quad([x1, 3.2, za - .02], [x0, 3.2, za - .02], [x0, 3.4, .05], [x1, 3.4, .05], toileS);                          // le dessous
          u.quad([x0, 2.9, .05], [x0, 2.62, za], [x0, 3.22, za], [x0, 3.42, .05], fonce(toile, .9));                         // les côtés
          u.quad([x1, 2.62, za], [x1, 2.9, .05], [x1, 3.42, .05], [x1, 3.22, za], fonce(toile, .9));
        }
        A.ens.panneau(X(10.3), 2.7, za + .012, 1.95, .42, BLANC, sgn.reserve); A.ens.panneau(X(7.4), 2.72, za + .012, .8, .4, BLANC, sgn.glace); A.ens.panneau(X(2.3), 2.72, za + .012, .8, .4, BLANC, sgn.glace);
        A.ens.panneau(X(5.95), 2.3, .21, .35, .72, BLANC, sgn.avis);                                                       // l'« AVIS » jaune sur le pilier
        for (const [a, e] of [[10.4, 6.0], [5.6, .45]]) { A.deco.panneau(X(a), 3.42, .03, a - e, 2.05, BLANC, uvDeco("verreNoir")); for (let d = e + 1.6; d < a - .2; d += 1.6) u.boite(X(d) - .03, 3.42, .03, X(d) + .03, 5.47, .08, noirL); }
        u.boite(X(10.4), 5.5, 0, X(.45), 7.32, .14, noirL); for (let y = 5.62; y < 7.25; y += .14) u.boite(X(10.4), y, .14, X(.45), y + .05, .2, teinte("#2a2d34")); // la bande noire à persiennes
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
  let uvCaisse = null;
  const TROUS = [];
  // L'enseigne du Green Stop telle qu'elle est : bandeau blanc, RESTAURANT en noir, le stop vert au bout.
  // « RESTAURANT » en grosses lettres noires sur la bande blanche, avec le petit octogone vert STOP à gauche (comme sur la photo).
  const uvRestoGS = () => Enseignes.unique("restoGS2", 700, 96, (g, w, h) => {
    g.fillStyle = "#eeede8"; g.fillRect(0, 0, w, h);
    octogone(g, 46, h / 2, 34); g.fillStyle = "#ffffff"; g.fill(); octogone(g, 46, h / 2, 30); g.fillStyle = "#12a05c"; g.fill(); texteAjuste(g, "STOP", 46, h / 2 + 1, 46, 22, { col: "#ffffff" });
    texteAjuste(g, "RESTAURANT", w / 2 + 44, h / 2 + 3, w - 120, 78, { col: "#1d1d22" });
  });
  // Vitre foncée (avec deux reflets), blocs de verre, numéro civique.
  const uvVitre = () => Enseignes.unique("vitreSombre", 128, 128, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, "#2b3745"); d.addColorStop(1, "#5a6e82"); g.fillStyle = d; g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(255,255,255,.2)"; g.beginPath(); g.moveTo(w * .14, h); g.lineTo(w * .32, h); g.lineTo(w * .8, 0); g.lineTo(w * .62, 0); g.fill();
    g.fillStyle = "rgba(255,255,255,.1)"; g.beginPath(); g.moveTo(w * .44, h); g.lineTo(w * .52, h); g.lineTo(w, 0); g.lineTo(w * .92, 0); g.fill();
  });
  const uvBlocs = (nx = 8, ny = 4) => Enseignes.unique("blocsVerre" + (nx === 8 && ny === 4 ? "" : "|" + nx + "x" + ny), nx * 16, ny * 16, (g, w, h) => {
    g.fillStyle = "#8fa3b1"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = i * 16, y = j * 16, d = g.createLinearGradient(x, y, x + 16, y + 16); d.addColorStop(0, "#eef4f7"); d.addColorStop(1, "#b3c5d1"); g.fillStyle = d; g.fillRect(x + 1.5, y + 1.5, 13, 13); }
  });
  const uvNumero = (t) => Enseignes.unique("num|" + t, 96, 32, (g, w, h) => { g.fillStyle = "#2b3745"; g.fillRect(0, 0, w, h); texteAjuste(g, t, w / 2, h / 2, w - 12, 24, { col: "#f4f4f0" }); });
  // Vitrine : un carreau de vitre foncée par section, cadre pis montants de la couleur col.
  function vitrine(A, x, y, w, h, n, col, ep = .07) {
    const u = A.uni, uv = uvVitre(), p = w / n;
    for (let i = 0; i < n; i++) A.ens.panneau(x + i * p, y, .05, p, h, BLANC, uv);
    u.boite(x - ep, y - ep, 0, x + w + ep, y, .11, col, { haut: mele(col, BLANC, .3) }); u.boite(x - ep, y + h, 0, x + w + ep, y + h + ep, .1, col);
    u.boite(x - ep, y, 0, x, y + h, .1, col); u.boite(x + w, y, 0, x + w + ep, y + h, .1, col);
    for (let i = 1; i < n; i++) { const m = x + i * p; u.boite(m - ep / 2, y, .02, m + ep / 2, y + h, .1, col); }
  }
  // Porte vitrée (simple ou double), de la couleur col, avec ses poignées.
  function porte(A, x, w, h, col, n = 1) {
    vitrine(A, x, .04, w, h - .04, n, col, .08);
    for (let i = 0; i < n; i++) { const xp = n === 2 ? x + w / 2 + (i ? .12 : -.18) : x + w - .22; A.uni.boite(xp, h * .38, .1, xp + .05, h * .62, .17, teinte("#d8dbe0")); }
  }
  // Les vitres de l'entrée du Green Stop, avec ce qu'on voit au travers (photo d'août 2024) : vitre foncée, deux reflets,
  // pis le contenu : les lanternes rouges accrochées en haut, la bannière rouge au bas de la grande vitrine (le texte se lit
  // pas sur la photo, fait qu'il y en a pas), le collant jaune pis le petit collant blanc à côté de la porte, les avis de papier.
  const uvGS = (sorte) => {
    const [w, h] = { gauche: [192, 160], etroit: [40, 160], porte: [64, 156], droite: [56, 156], imposte: [120, 48] }[sorte]; // des hauteurs de tablettes qui existent déjà
    return Enseignes.unique("gsEntree|" + sorte, w, h, (g) => {
      const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, "#26313d"); d.addColorStop(1, "#4f6276"); g.fillStyle = d; g.fillRect(0, 0, w, h);
      const lanterne = (x, y, r) => { g.fillStyle = "#3a2a24"; g.fillRect(x - .5, 0, 1, y - r); g.fillStyle = "#d4262c"; g.beginPath(); g.ellipse(x, y, r, r * .85, 0, 0, TAU); g.fill(); g.fillStyle = "#e0b04a"; g.fillRect(x - r * .4, y - r * .95, r * .8, r * .25); g.fillRect(x - r * .4, y + r * .72, r * .8, r * .22); };
      const papier = (x0, y0, x1, y1, ligne) => { g.fillStyle = "#e9ebe6"; g.fillRect(x0 * w, y0 * h, (x1 - x0) * w, (y1 - y0) * h); g.fillStyle = ligne; for (let y = y0 + .02; y < y1 - .015; y += .025) g.fillRect((x0 + .08 * (x1 - x0)) * w, y * h, (x1 - x0) * .84 * w, 1); };
      if (sorte === "gauche") {
        for (const [x, y] of [[.4, .07], [.5, .09], [.6, .07], [.67, .1]]) lanterne(x * w, y * h, 6);
        g.fillStyle = "#c8262b"; g.fillRect(.01 * w, .8 * h, .93 * w, .16 * h); // la bannière rouge
        for (const [x, c] of [[.07, "#e8c07a"], [.25, "#f4f2ec"], [.4, "#f4f2ec"], [.62, "#e8c07a"], [.82, "#f4f2ec"]]) { g.fillStyle = c; g.beginPath(); g.ellipse(x * w, .88 * h, .06 * w, .045 * h, 0, 0, TAU); g.fill(); }
      }
      if (sorte === "etroit") { g.fillStyle = "#f1d23a"; g.fillRect(.12 * w, .535 * h, .76 * w, .09 * h); g.fillStyle = "#eef1ec"; g.fillRect(.25 * w, .64 * h, .5 * w, .085 * h); g.fillStyle = "#3c9a55"; g.fillRect(.25 * w, .7 * h, .5 * w, .02 * h); }
      if (sorte === "porte") papier(.06, .22, .4, .39, "#9aa0a6");
      if (sorte === "droite") { papier(.14, .5, .86, .625, "#9aa0a6"); papier(.2, .755, .8, .91, "#8a9096"); }
      if (sorte === "imposte") for (const x of [.14, .38, .62, .86]) lanterne(x * w, .55 * h, 7);
      g.fillStyle = "rgba(255,255,255,.14)"; g.beginPath(); g.moveTo(w * .1, h); g.lineTo(w * .24, h); g.lineTo(w * .7, 0); g.lineTo(w * .56, 0); g.fill(); // les reflets
      g.fillStyle = "rgba(255,255,255,.07)"; g.beginPath(); g.moveTo(w * .42, h); g.lineTo(w * .48, h); g.lineTo(w * .96, 0); g.lineTo(w * .9, 0); g.fill();
    });
  };
  // L'entrée du Green Stop (photo d'août 2024) : tout le bas entre les deux piliers blancs est reculé (r). Au fond : la grande vitrine
  // sur blocs de verre avec son rebord de béton blanc, une petite vitre à côté de la porte, la porte vitrée au cadre blanc (barre de
  // poussée, poignée à gauche, serrure en bas) avec son imposte, pis la vitre étroite de droite. Le retour du côté sud est vitré
  // lui aussi, sur des blocs de verre. Le plancher est au niveau du trottoir.
  function entreeGS(A, c0, c1, r, X) {
    const u = A.uni, bl = teinte("#ededea"), blF = teinte("#d7d8d4"), rebord = teinte("#e3e1db"), y0 = HT, yb = .62, ys = .75, yh = 2.75, yt = 2.87, dh = 2.3, ep = .06;
    const m = X(16.95), d0 = X(17.3), d1 = X(18.3);
    u.quad([c0, HT + .012, 0], [c1, HT + .012, 0], [c1, HT + .012, -r], [c0, HT + .012, -r], teinte("#c4c1ba"));       // le plancher
    u.quad([c0, yt, 0], [c0, yt, -r], [c1, yt, -r], [c1, yt, 0], teinte("#cfd0cc"));                                  // le plafond
    u.quad([c0, -.05, 0], [c0, -.05, -r], [c0, yt, -r], [c0, yt, 0], blF);                                            // le flanc du pilier nord
    u.quad([c1, -.05, -r], [c1, -.05, 0], [c1, yt, 0], [c1, yt, -r], blF);                                            // le retour sud...
    A.ens.quad([c1 - .006, y0, -r], [c1 - .006, y0, 0], [c1 - .006, yb, 0], [c1 - .006, yb, -r], BLANC, uvBlocs(4, 4));   // ...ses blocs de verre
    u.boite(c1 - .14, yb, -r, c1, ys, 0, rebord, { haut: mele(rebord, BLANC, .3) });
    A.ens.quad([c1 - .006, ys, -r + ep], [c1 - .006, ys, -ep], [c1 - .006, yh, -ep], [c1 - .006, yh, -r + ep], BLANC, uvVitre()); // ...sa vitre
    for (const z of [-r, -ep]) u.boite(c1 - .1, ys, z, c1, yh, z + ep, bl);
    u.boite(c1 - .1, yh, -r, c1, yh + ep, 0, bl);
    u.empile(0, 0, -r); A.ens.empile(0, 0, -r);
    const vitre = (x, y, w, h, uv) => { A.ens.panneau(x, y, .05, w, h, BLANC, uv); u.boite(x - ep, y - ep, 0, x + w + ep, y, .11, bl); u.boite(x - ep, y + h, 0, x + w + ep, y + h + ep, .1, bl); u.boite(x - ep, y, 0, x, y + h, .1, bl); u.boite(x + w, y, 0, x + w + ep, y + h, .1, bl); };
    for (const [a, e] of [[c0, d0], [d1, c1]]) { A.ens.panneau(a, y0, .04, e - a, yb - y0, BLANC, uvBlocs(Math.max(2, Math.round((e - a) / .2)), 4)); u.boite(a, yb, 0, e, ys, .14, rebord, { haut: mele(rebord, BLANC, .3) }); }
    vitre(c0 + ep, ys + ep, m - c0 - 1.5 * ep, yh - ys - 2 * ep, uvGS("gauche"));                                      // la grande vitrine
    vitre(m + ep / 2, ys + ep, d0 - m - 1.5 * ep, yh - ys - 2 * ep, uvGS("etroit"));                                   // la petite vitre à côté de la porte
    vitre(d1 + ep, ys + ep, c1 - d1 - 2 * ep, yh - ys - 2 * ep, uvGS("droite"));                                      // la vitre de droite
    // la porte : montants larges, le bas plus haut, la vitre avec l'avis collé, la barre de poussée, la poignée à gauche, la serrure
    const f = .085, xm = (d0 + d1) / 2;
    A.ens.panneau(d0 + f, y0 + .16, .045, d1 - d0 - 2 * f, dh - y0 - .16 - f, BLANC, uvGS("porte"));
    u.boite(d0, y0, 0, d0 + f, dh, .1, bl); u.boite(d1 - f, y0, 0, d1, dh, .1, bl); u.boite(d0, y0, 0, d1, y0 + .16, .1, bl); u.boite(d0, dh - f, 0, d1, dh, .1, bl);
    u.boite(d0 + .12, 1.18, .1, d1 - .12, 1.24, .15, teinte("#c9cdd2")); for (const x of [d0 + .12, d1 - .16]) u.boite(x, 1.16, .08, x + .04, 1.26, .12, teinte("#b9bdc3"));
    u.boite(d0 + .025, .92, .1, d0 + .06, 1.36, .16, teinte("#e6e7e9"));
    u.boite(xm - .05, y0 + .05, .1, xm + .05, y0 + .1, .11, teinte("#8f959d"));
    vitre(d0 + ep, dh + ep, d1 - d0 - 2 * ep, yh - dh - 2 * ep, uvGS("imposte"));                                       // l'imposte, avec les lanternes
    u.boite(c0, yh, 0, c1, yt, .1, bl);                                                                                  // la traverse du haut
    u.depile(); A.ens.depile();
  }
  // L'entrée du Singh Horton (photo d'août 2024 au 6109) : reculée d'environ 90 cm, le plancher au niveau du trottoir. Au fond, la porte
  // vitrée au cadre d'aluminium (la poignée à gauche, du côté de Jolicoeur) pis un panneau vitré fixe à côté, l'imposte vitrée par-dessus.
  // Le côté nord est vitré; le côté sud, c'est le flanc du pilier blanc.
  function vestibuleTH(A, x0, x1, r) {
    const u = A.uni, alu = teinte("#c3c7ce"), bl = teinte("#eeeeea"), y0 = HT, yh = 2.62, dh = 2.22, ep = .05, xp = x0 + .97;
    u.quad([x0, HT + .012, 0], [x1, HT + .012, 0], [x1, HT + .012, -r], [x0, HT + .012, -r], teinte("#b9b6b0"));        // le plancher
    u.quad([x0, yh, 0], [x0, yh, -r], [x1, yh, -r], [x1, yh, 0], teinte("#d9dad6"));                                     // le plafond
    u.quad([x0, -.05, 0], [x0, -.05, -r], [x0, yh, -r], [x0, yh, 0], bl);                                                // le flanc du pilier sud
    u.quad([x1, -.05, -r], [x1, -.05, 0], [x1, yh, 0], [x1, yh, -r], fonce(alu, .8));                                   // le côté nord...
    A.ens.quad([x1 - .006, y0 + .1, -r + ep], [x1 - .006, y0 + .1, -ep], [x1 - .006, yh - ep, -ep], [x1 - .006, yh - ep, -r + ep], BLANC, uvVitre()); // ...vitré
    for (const z of [-r, -ep]) u.boite(x1 - .07, y0, z, x1, yh, z + ep, alu);
    u.boite(x1 - .07, y0, -r, x1, y0 + .1, 0, alu); u.boite(x1 - .07, dh, -r, x1, dh + ep, 0, alu);
    u.empile(0, 0, -r); A.ens.empile(0, 0, -r);
    const vitre = (a, b, c, d) => { A.ens.panneau(a + ep, c + ep, .04, b - a - 2 * ep, d - c - 2 * ep, BLANC, uvVitre()); cadreBoites(u, a + ep, c + ep, b - ep, d - ep, ep, 0, .09, alu); };
    vitre(x0, xp, y0 + .08, dh); u.boite(x0 + ep, y0, 0, xp - ep, y0 + .13, .09, alu);                                   // la porte, son bas
    u.boite(x0 + .11, .95, .09, x0 + .15, 1.55, .16, teinte("#dfe2e6")); for (const y of [.97, 1.5]) u.boite(x0 + .09, y, .05, x0 + .15, y + .03, .12, teinte("#dfe2e6")); // la poignée
    vitre(xp, x1, y0 + .08, dh);                                                                                          // le panneau fixe
    vitre(x0, x1, dh, yh);                                                                                                // l'imposte
    u.depile(); A.ens.depile();
  }
  // Auvent en panneau incliné avec l'écriture dessus (les auvents de l'épicerie).
  function auventTexte(A, x, w, y0, y1, prof, uv, c) {
    const f = A.uni;
    A.ens.quad([x, y0, prof], [x + w, y0, prof], [x + w, y1, .12], [x, y1, .12], BLANC, uv);
    f.quad([x + w, y0 - .05, prof - .02], [x, y0 - .05, prof - .02], [x, y1 - .05, .1], [x + w, y1 - .05, .1], fonce(c, .62));
    f.quad([x, y0 - .05, prof], [x + w, y0 - .05, prof], [x + w, y0, prof], [x, y0, prof], fonce(c, .8));
    f.tri([x, y0, .12], [x, y0, prof], [x, y1, .12], fonce(c, .78)); f.tri([x + w, y0, prof], [x + w, y0, .12], [x + w, y1, .12], fonce(c, .78));
  }
  function lampe(A, x, y, col) { const u = A.uni; u.boite(x - .025, y - .05, 0, x + .025, y + .22, .05, col); u.boite(x - .025, y + .17, 0, x + .025, y + .22, .2, col); u.boule(x, y + .1, .24, .075, .1, .075, teinte("#f4f4f2"), undefined, 8, 5); }
  // Socle (base de mur) de x0 à x1, sauf dans les trous [a, b] (les portes descendent jusqu'au trottoir).
  function socle(A, x0, x1, h, prof, col, trous = [], o = {}) {
    let x = x0; for (const [a, b] of trous.slice().sort((p, q) => p[0] - q[0])) { if (a > x) A.uni.boite(x, 0, 0, a, h, prof, col, o); x = Math.max(x, b); }
    if (x < x1) A.uni.boite(x, 0, 0, x1, h, prof, col, o);
  }
  // Panneaux opaques de couleur (les vitres peintes du Green Stop) avec leur cadre blanc.
  function panneaux(A, x0, x1, y0, y1, cols, cadre) {
    const u = A.uni, p = (x1 - x0) / cols.length, e = .07;
    u.boite(x0, y0, 0, x1, y0 + e, .1, cadre); u.boite(x0, y1 - e, 0, x1, y1, .1, cadre);
    cols.forEach((c, i) => { const a = x0 + i * p; u.boite(a, y0 + e, 0, a + e, y1 - e, .1, cadre); u.boite(a + p - e, y0 + e, 0, a + p, y1 - e, .1, cadre); u.boite(a + e, y0 + e, .02, a + p - e, y1 - e, .07, c); });
  }
  // L'octogone vert STOP à plat sur le coin nord du Green Stop, sur sa petite potence.
  function stopMur(A, x, y, r) {
    const uv = uvStop || (uvStop = Enseignes.dessine(200, 200, (g) => { octogone(g, 100, 100, 98); g.fillStyle = ENCRE; g.fill(); octogone(g, 100, 100, 92); g.fillStyle = "#ffffff"; g.fill(); octogone(g, 100, 100, 80); g.fillStyle = "#12a05c"; g.fill(); texteAjuste(g, "STOP", 100, 101, 136, 66, { col: "#ffffff", trait: "#075a34", ep: 8 }); }));
    A.uni.boite(x + r - .05, y + r - .05, 0, x + r + .05, y + r + .05, .22, N); A.ens.panneau(x, y, .23, 2 * r, 2 * r, BLANC, uv);
  }
  // « Singh Horton » en lettres attachées rouges, dessinées sur du transparent pour qu'on voie la brique entre les lettres.
  const POLICE_SCRIPT = "Yellowtail, 'Brush Script MT', 'Snell Roundhand', cursive";
  const uvSinghScript = () => Enseignes.unique("singhScript", 1000, 190, (g, w, h) => {
    const t = "Singh Horton"; let p = 168; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineJoin = "round";
    do { g.font = "400 " + p + "px " + POLICE_SCRIPT; p -= 4; } while (g.measureText(t).width > w - 50 && p > 40);
    g.lineWidth = Math.max(3, p * .055); g.strokeStyle = "#d9252c"; g.fillStyle = "#e3262d"; g.strokeText(t, w / 2, h * .74); g.fillText(t, w / 2, h * .74);
  });
  // Petit dessin de fruits comme sur les auvents de l'épicerie (melon, fraise, banane, melon d'eau, mûres).
  function fruits(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 2.5; g.strokeStyle = "rgba(60,40,40,.45)";
    const forme = (f, col) => { g.beginPath(); f(); g.fillStyle = col; g.fill(); g.stroke(); };
    forme(() => g.ellipse(46, 30, 30, 22, -.2, 0, TAU), "#f6e7b0"); forme(() => g.ellipse(46, 30, 24, 16, -.2, 0, TAU), "#f4a85e");
    forme(() => { g.moveTo(8, 34); g.quadraticCurveTo(22, 70, 40, 46); g.quadraticCurveTo(26, 52, 8, 34); }, "#e8505b");
    g.fillStyle = "#ffe27a"; for (const [a, b] of [[16, 44], [22, 50], [28, 46], [20, 38]]) g.fillRect(a, b, 2.5, 2.5);
    forme(() => { g.moveTo(40, 52); g.quadraticCurveTo(70, 68, 98, 46); g.quadraticCurveTo(72, 58, 40, 52); }, "#f8d84a");
    forme(() => { g.moveTo(96, 54); g.arc(122, 54, 26, Math.PI, TAU); g.closePath(); }, "#3f9b4a"); forme(() => { g.moveTo(100, 54); g.arc(122, 54, 22, Math.PI, TAU); g.closePath(); }, "#f2555d");
    g.fillStyle = "#222"; for (const a of [110, 118, 126, 134]) g.fillRect(a, 44 + (a % 3), 2.5, 4);
    for (const [a, b] of [[80, 18], [88, 14], [86, 24], [94, 20], [78, 28]]) forme(() => g.arc(a, b, 5, 0, TAU), "#5b3f86");
    g.restore();
  }
  const VERT_A = "#a5df93", ENC_A = "#37443f", ROUGE_A = "#e8584f";
  const logoMarche = (g, x, w) => { // fruits, MARCHÉ en rouge, SUD tout petit à la verticale, OUEST en blanc
    fruits(g, x + w / 2 - 75, 4, 1.05);
    texteAjuste(g, "MARCHÉ", x + w / 2 + 6, 96, w - 30, 40, { col: ROUGE_A });
    g.save(); g.translate(x + 30, 136); g.rotate(-Math.PI / 2); texteAjuste(g, "SUD", 0, 0, 34, 15, { col: ROUGE_A }); g.restore();
    texteAjuste(g, "OUEST", x + w / 2 + 14, 136, w - 66, 40, { col: "#ffffff", trait: "#6fae66", ep: 3 });
  };
  const fondAuvent = (g, w, h) => { g.fillStyle = VERT_A; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(0, 0, w, 10); g.fillStyle = "rgba(0,60,0,.1)"; g.fillRect(0, h - 8, w, 8); };
  const uvMarche1 = () => Enseignes.unique("marche1", 640, 160, (g, w, h) => {
    fondAuvent(g, w, h); logoMarche(g, 8, 200);
    ["FRUITS & LÉGUMES", "CHARCUTERIES", "FROMAGES", "BOULANGERIE"].forEach((t, i) => texteAjuste(g, t, 425, 25 + i * 36, 390, 34, { col: ENC_A }));
  });
  const uvMarche2 = () => Enseignes.unique("marche2", 640, 160, (g, w, h) => {
    fondAuvent(g, w, h);
    for (const xm of [50, 336]) { g.save(); g.translate(xm, 60); g.rotate(-Math.PI / 2); texteAjuste(g, "MON", 0, 0, 52, 22, { col: ROUGE_A }); g.restore(); }
    texteAjuste(g, "MARCHÉ", 196, 60, 262, 64, { col: ENC_A }); texteAjuste(g, "QUARTIER", 476, 60, 262, 64, { col: ENC_A });
    texteAjuste(g, "LIVRAISON  514-767-6500", 318, 124, 520, 46, { col: ROUGE_A });
  });
  const uvMarche3 = () => Enseignes.unique("marche3", 640, 160, (g, w, h) => {
    fondAuvent(g, w, h); logoMarche(g, 432, 200);
    ["PÂTISSERIES", "PLATS CUISINÉS", "BIERES&VINS", "BAR LAITIER"].forEach((t, i) => texteAjuste(g, t, 215, 25 + i * 36, 360, 34, { col: ENC_A, gras: "italic 400" }));
  });
  // Moods Shawarma : même écriteau que le vrai (fond noir, écriture dorée, le cône de shawarma doré), mais le nom inversé.
  const uvMoods = () => Enseignes.unique("moods", 520, 150, (g, w, h) => {
    const or = "#d9a441", orP = "#f3cf7a"; g.fillStyle = "#111114"; g.fillRect(0, 0, w, h); g.strokeStyle = or; g.lineWidth = 3; g.strokeRect(8, 8, w - 16, h - 16);
    g.save(); g.translate(70, h / 2); g.fillStyle = or; g.fillRect(-2, -58, 4, 116); // la broche
    for (let i = 0; i < 6; i++) { const y = -40 + i * 13, r = 30 - i * 4; g.fillStyle = i % 2 ? or : orP; g.beginPath(); g.ellipse(0, y, r, 7, 0, 0, TAU); g.fill(); }
    g.fillStyle = or; g.beginPath(); g.moveTo(-16, 46); g.lineTo(16, 46); g.lineTo(0, 56); g.fill(); g.restore();
    texteAjuste(g, "Moods", 300, 58, 330, 74, { col: orP, gras: "italic 700", police: "Georgia, 'Times New Roman', serif" });
    texteAjuste(g, "SHAWARMA", 300, 118, 300, 36, { col: or, gras: "700" });
  });
  // La vitrine du Silvana (août 2024) : vitre foncée, le menu jaune à deux colonnes en bas à gauche, le grand menu jaune avec ses photos de
  // bouffe au milieu à droite, le néon vert en rectangle dans le carreau de droite, le néon rouge debout entre les deux premiers carreaux.
  // Les menus se lisent pas sur la photo : des blocs de couleur pour les photos, pas de mots inventés.
  const uvSilvanaVitre = () => Enseignes.unique("silvanaVitre", 384, 256, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, "#2a3442"); d.addColorStop(1, "#46566a"); g.fillStyle = d; g.fillRect(0, 0, w, h);
    const menu = (x, y, mw, mh, n) => { g.fillStyle = "#f2c94a"; g.fillRect(x, y, mw, mh); for (let i = 0; i < n; i++) { const yy = y + 6 + (i * (mh - 12)) / n; g.fillStyle = ["#c8582d", "#9a6b3a", "#e8a23a", "#7a3b22"][i % 4]; g.fillRect(x + mw * .1, yy, mw * .8, (mh - 12) / n - 6); } };
    menu(w * .02, h * .58, w * .26, h * .4, 4); menu(w * .55, h * .33, w * .18, h * .63, 5);
    g.strokeStyle = "#3ff06a"; g.lineWidth = 3; g.strokeRect(w * .7, h * .02, w * .27, h * .4); g.strokeStyle = "#ff3b3b"; g.beginPath(); g.moveTo(w * .335, h * .04); g.lineTo(w * .335, h * .42); g.stroke();
    g.fillStyle = "rgba(255,255,255,.12)"; g.beginPath(); g.moveTo(w * .1, h); g.lineTo(w * .2, h); g.lineTo(w * .55, 0); g.lineTo(w * .45, 0); g.fill();
  });
  const uvSilvana = () => Enseignes.unique("silvana", 1024, 112, (g, w, h) => {
    g.fillStyle = "#d8262b"; g.fillRect(0, 0, w, h); g.fillStyle = "#b51d22"; g.fillRect(0, h - 10, w, 10);
    // tel que sur la photo d'août 2024 : « RESTAURANT » jaune pis « SILVANA » blanc en haut; « PIZZA 2 POUR 1 » pis « 7·68·68·68 » en jaune
    // en bas, « LIVRAISON GRATUITE » en petit blanc sous le numéro. Rien d'autre (pas de « 2+1 », c'était inventé).
    texteAjuste(g, "RESTAURANT", 250, 32, 440, 46, { col: "#ffd23c", gras: "700" }); texteAjuste(g, "SILVANA", 770, 32, 440, 52, { col: "#ffffff", gras: "700" });
    texteAjuste(g, "PIZZA 2", 150, 78, 270, 46, { col: "#ffd23c", gras: "700" }); texteAjuste(g, "POUR", 318, 80, 62, 22, { col: "#ffd23c", gras: "700" }); texteAjuste(g, "1", 368, 78, 34, 46, { col: "#ffd23c", gras: "700" });
    texteAjuste(g, "• 7 • 68 • 68 • 68", 715, 72, 560, 42, { col: "#ffd23c", gras: "700" }); texteAjuste(g, "LIVRAISON GRATUITE", 760, 100, 360, 16, { col: "#ffffff", gras: "700" });
  });
  Object.assign(Speciaux, {
    // Le coin Monk / Jolicoeur, côté est : rez en brique peinte noire, grandes vitrines, l'écriteau doré.
    moods(A, b, L, H, code, R) {
      if (code !== "M" && code !== "R") return false;
      const c = teinte(b.c), u = A.uni, noir = teinte("#17171c"), wN = code === "M" ? Math.min(10.8, L) : Math.min(7, L), x0 = code === "M" ? 0 : L - wN;
      mur(A, L, H, c);
      u.boite(x0, 0, 0, x0 + wN, 3.75, .12, noir, { bas: teinte("#0c0c10") });
      const nv = Math.max(1, Math.round(wN / 3.4)), pv = (wN - .5) / nv;
      for (let i = 0; i < nv; i++) { A.deco.panneau(x0 + .35 + i * pv, .45, .13, pv - .3, 2.25, BLANC, uvDeco("v" + (i % 4))); u.boite(x0 + .3 + i * pv, .3, .13, x0 + .3 + (i + 1) * pv, .45, .28, noir); }
      u.boite(x0 + .2, 2.85, 0, x0 + wN - .2, 3.95, .32, noir); A.ens.panneau(x0 + wN / 2 - 1.95, 2.9, .33, 3.9, 1.0, BLANC, uvMoods());
      if (code === "M" && L > wN + 2) { const x1 = wN; u.boite(x1, 0, 0, L - .04, 3.75, .1, teinte("#e9e2d6")); const n2 = Math.max(1, Math.round((L - x1) / 5)), p2 = (L - x1) / n2; for (let i = 0; i < n2; i++) A.deco.panneau(x1 + i * p2 + .3, .1, .12, p2 - .6, 2.72, BLANC, uvDeco(i % 2 ? "p1" : "v2")); u.boite(x1, 2.9, 0, L, 3.75, .18, teinte(b.t)); }
      if (code === "M") { // les deux portes sur Monk (relevé des entrées, déc. 2026) : celle du local, un peu reculée à côté de son panneau gris,
        // pis la porte noire des logements au bout sud, avec une marche
        const xa = Math.min(L - 3, L * .27); u.boite(xa - .6, .14, .12, xa, 2.6, .3, teinte("#8e9196")); u.boite(xa + 1.05, .14, .12, xa + 1.2, 2.6, .3, teinte("#1d1e21"));
        A.deco.panneau(xa + .05, .16, .14, .95, 2.35, BLANC, uvDeco("p3")); // le panneau gris pis le pilier qui dépassent : la porte a l'air reculée
        const xs = L - 1.7; A.deco.panneau(xs, .32, .14, 1.0, 2.3, BLANC, uvDeco("p3")); u.boite(xs - .1, .14, 0, xs + 1.1, .31, .4, teinte("#b9b5ad"));
      }
      etages(A, b, L, 3.85, 1, R, true); couronne(A, b, L, H, c);
      return true;
    },
    // Le Subway : rez en pierre grise rustique, porte double vitrée au coin, vitrine avec auvent vert, porte noire des logements.
    subway(A, b, L, H, code, R) {
      if (code !== "M" && code !== "R") return false;
      const c = teinte(b.c), u = A.uni, N2 = teinte("#24262e"), vert = teinte("#1f7a45");
      mur(A, L, H, c); bloc(A.pierre, 0, 0, 0, L, 3.75, .14, teinte("#b8b3ad"), 3);
      if (code === "M") {
        A.deco.panneau(L - 2.3, .12, .15, 1.9, 2.55, BLANC, uvDeco("p3")); u.boite(L - 2.4, 2.67, .14, L - .3, 2.8, .3, N2);
        A.deco.panneau(1.9, .7, .15, L - 4.7, 2.0, BLANC, uvDeco("vResto")); auvent(A, 1.8, L - 4.5, 2.75, 3.15, .9, vert, vert);
        A.deco.panneau(.45, .12, .15, .95, 2.4, BLANC, uvDeco("p0"));
        enseigne(A, b.e[0], b.e[1], b.e[2], L / 2 + .6, 3.05, L - 1.6, .62);
      } else { const w = Math.min(L - .8, 7); A.deco.panneau(.4, .7, .15, w, 2.0, BLANC, uvDeco("vResto")); enseigne(A, b.e[0], b.e[1], b.e[2], .4 + w / 2, 3.05, w, .62); }
      etages(A, b, L, 3.85, Math.max(0, Math.floor(b.n + .05) - 1), R, true); couronne(A, b, L, H, c);
      return true;
    },
    // Le Silvana : étage en stuc, enseigne-auvent rouge pleine largeur, l'entrée du resto en retrait entre deux piliers (à gauche),
    // la grande vitrine aux menus avec sa jardinière, pis la porte des logements à droite.
    silvana(A, b, L, H, code, R) {
      if (code !== "M") return false;
      // L'entrée du bout sud est reculée d'à peu près 1,15 m (Street View, août 2024) : un VRAI trou dans le mur pis dans la base (avant, le mur
      // plat pis la base cachaient le renfoncement). Les côtés foncés, le plafond, le plancher avec son tapis, pis au fond la porte vitrée au
      // cadre foncé. L'autre porte (le 6213, au bout nord) : vitrée elle aussi, cadre gris foncé, l'imposte avec le numéro.
      const u = A.uni, st = teinte(b.c), pil = teinte("#e3ddd0"), pr = 1.15, v0 = .42, v1 = 2.2, cadre = teinte("#38393d"), cote = teinte("#5a4943");
      murTrous(A, L, H, st, "uni", 2.4, [[v0, v1, 2.6]]);
      u.boite(0, 0, 0, v0, .42, .12, pil); u.boite(v1, 0, 0, L, .42, .12, pil);
      u.boite(0, 0, 0, v0, 2.95, .32, pil); u.boite(v1, 0, 0, v1 + .36, 2.95, .32, pil); u.boite(L - .42, 0, 0, L, 2.95, .32, pil);
      u.quad([v0, 0, 0], [v0, 0, -pr], [v0, 2.6, -pr], [v0, 2.6, 0], cote); u.quad([v1, 0, -pr], [v1, 0, 0], [v1, 2.6, 0], [v1, 2.6, -pr], fonce(cote, .85));
      u.quad([v0, 2.6, 0], [v1, 2.6, 0], [v1, 2.6, -pr], [v0, 2.6, -pr], fonce(cote, .62)); u.quad([v0, HT + .01, 0], [v1, HT + .01, 0], [v1, HT + .01, -pr], [v0, HT + .01, -pr], teinte("#4a3c38"));
      u.boite(v0 + .15, HT, -pr + .1, v1 - .25, HT + .025, -.15, teinte("#26272b")); // le tapis
      u.empile(0, 0, -pr); A.ens.empile(0, 0, -pr);
      u.boite(v0, 0, 0, v1, 2.6, .02, cote); vitrine(A, v0 + .32, HT + .04, 1.0, 2.15, 1, cadre, .07); u.boite(v0 + .32 + .82, 1.05, .08, v0 + .32 + .87, 1.45, .14, teinte("#c9cdd2"));
      vitrine(A, v0 + .32, HT + 2.27, 1.0, .3, 1, cadre, .05);
      u.depile(); A.ens.depile();
      // la vitrine (pas de porte dedans : la seule porte de ce bout-là, c'est le 6213) : trois carreaux au cadre foncé, les deux menus jaunes
      // collés dans la vitre, le néon vert pis le néon rouge, pis la petite enseigne rouge « POULET FRIT MARINE » sous l'auvent
      const w0 = v1 + .46, w1 = L - 1.68; A.ens.panneau(w0, .62, .11, w1 - w0, 2.2, BLANC, uvSilvanaVitre());
      cadreBoites(u, w0, .62, w1, 2.82, .07, 0, .12, cadre); for (const f of [1 / 3, 2 / 3]) u.boite(w0 + (w1 - w0) * f - .03, .62, .02, w0 + (w1 - w0) * f + .03, 2.82, .12, cadre);
      A.ens.panneau(w0 + (w1 - w0) * .28, 2.6, .14, (w1 - w0) * .42, .27, BLANC, Enseignes.unique("silvanaPoulet", 300, 48, (g, w, h) => { g.fillStyle = "#c8232a"; g.fillRect(0, 0, w, h); texteAjuste(g, "POULET FRIT MARINE", w / 2, h / 2 + 1, w * .9, h * .62, { col: "#ffffff", gras: "700" }); }));
      u.boite(v1 + .45, .02, .1, L - 2.0, .6, .55, teinte("#7a4a30"), { haut: teinte("#4a3020") });
      for (let x = v1 + .7; x < L - 2.2; x += .42) u.boule(x, .72, .33, .2, .16, .16, teinte(((x * 10) | 0) % 3 ? "#4fa83a" : "#e8423a"), undefined, 6, 4);
      vitrine(A, L - 1.55, HT + .04, 1.0, 2.15, 1, cadre, .07); u.boite(L - 1.55 + .08, 1.05, .1, L - 1.55 + .13, 1.45, .17, teinte("#c9cdd2"));
      u.boite(L - 1.62, HT + 2.19, 0, L - .48, 2.86, .1, cadre); A.ens.panneau(L - 1.3, 2.42, .11, .5, .17, BLANC, uvNumero("6213"));
      u.quad([0, 2.92, .75], [L, 2.92, .75], [L, 3.86, .75], [0, 3.86, .75], teinte("#d8262b")); u.quad([0, 3.86, .75], [L, 3.86, .75], [L, 4.02, 0], [0, 4.02, 0], teinte("#b51d22"));
      u.quad([0, 2.92, 0], [0, 2.92, .75], [0, 4.02, 0], [0, 4.02, 0], teinte("#b51d22")); u.quad([L, 2.92, .75], [L, 2.92, 0], [L, 4.02, 0], [L, 4.02, 0], teinte("#b51d22"));
      u.quad([L, 2.92, 0], [0, 2.92, 0], [0, 2.92, .75], [L, 2.92, .75], teinte("#7a1418"));
      A.ens.panneau(.06, 2.94, .76, L - .12, .9, BLANC, uvSilvana());
      etages(A, b, L, 4.0, 1, R, true); couronne(A, b, L, H, st);
      return true;
    },
  });
  // Les enseignes de la caisse : juste du vert pis des mots, pas de logo.
  let uvPancartes = null;
  function panneauxCaisse() { // les pancartes sur le mur du stationnement, avec leur texte (photo de Lasnier)
    if (uvPancartes) return uvPancartes;
    const reserve = Enseignes.dessine(260, 56, (g, w, h) => { g.fillStyle = "#f7f7f5"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2b2e35"; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
      g.fillStyle = "#1f4fae"; g.beginPath(); g.arc(22, h / 2, 15, 0, TAU); g.fill(); texteAjuste(g, "P", 22, h / 2 + 1, 20, 22, { col: "#ffffff" });
      texteAjuste(g, "RÉSERVÉ", 92, 20, 96, 26, { col: "#1b1c20" }); texteAjuste(g, "AUX CLIENTS", 196, 14, 104, 12, { col: "#1b1c20" }); texteAjuste(g, "DE LA CAISSE", 196, 28, 104, 12, { col: "#1b1c20" });
      texteAjuste(g, "REMORQUAGE À VOS FRAIS", 150, 45, 210, 14, { col: "#b0181f" }); });
    const glace = Enseignes.dessine(100, 50, (g, w, h) => { g.fillStyle = "#f7f7f5"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2b2e35"; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
      g.fillStyle = "#1b1c20"; g.beginPath(); g.moveTo(8, 38); g.lineTo(20, 12); g.lineTo(32, 38); g.closePath(); g.fill();
      texteAjuste(g, "ATTENTION", 66, 14, 58, 11, { col: "#b0181f" }); texteAjuste(g, "RISQUE DE", 66, 27, 58, 10, { col: "#1b1c20" }); texteAjuste(g, "CHUTE DE GLACE", 66, 39, 60, 9, { col: "#1b1c20" }); });
    const avis = Enseignes.dessine(36, 72, (g, w, h) => { g.fillStyle = "#f2c230"; g.fillRect(0, 0, w, h); texteAjuste(g, "AVIS", w / 2, 9, w - 6, 9, { col: "#1b1c20" });
      g.fillStyle = "#1b1c20"; g.fillRect(6, 20, w - 12, 18); texteAjuste(g, "24", w / 2, 29, w - 16, 12, { col: "#f2c230" }); for (let i = 0; i < 3; i++) g.fillRect(6, 46 + i * 7, w - 12, 2); });
    return (uvPancartes = { reserve, glace, avis });
  }
  function signesCaisse() {
    if (uvCaisse) return uvCaisse;
    const vert = "#14935a", vertF = "#0c6b40", pale = "#d8f5e4";
    // la grande enseigne du bloc (photo d'août 2024) : toute verte, « Desjardins » pis le nom de la caisse en blanc, alignés à gauche.
    // Le haut reste vert : leur logo, on le met pas.
    const gauche = (g, t, x, y, wMax, p0, poids) => { g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = "#ffffff"; let p = p0; do { g.font = poids + " " + p + "px " + POLICE; p -= 1; } while (g.measureText(t).width > wMax && p > 7); g.fillText(t, x, y); };
    const grand = Enseignes.dessine(180, 300, (g, w, h) => { // même hauteur que la bannière : une seule tablette pour les deux
      g.fillStyle = "#1d9a4f"; g.fillRect(0, 0, w, h);
      gauche(g, "Desjardins", w * .11, h * .6, w * .78, Math.round(w * .17), "600");
      [["Caisse", .69], ["du Sud-Ouest", .745], ["de Montréal", .8]].forEach(([t, y]) => gauche(g, t, w * .11, h * y, w * .7, Math.round(w * .085), "400"));
    });
    const petit = Enseignes.dessine(96, 132, (g, w, h) => { g.fillStyle = vert; g.fillRect(0, 0, w, h * .7); g.fillStyle = "#f4f6f4"; g.fillRect(0, h * .7, w, h * .3); texteAjuste(g, "Desjardins", w / 2, h * .85, w - 10, 20, { col: vertF }); });
    const guichets = null;
    // l'enseigne sur poteau du stationnement (photo d'août 2024) : haute pis toute verte, « Desjardins » en blanc, le bas noir avec
    // les petites cartes (des carrés de couleur, pas leurs logos)
    const banniere = Enseignes.dessine(96, 300, (g, w, h) => {
      g.fillStyle = "#1d9a4f"; g.fillRect(0, 0, w, 246);
      gauche(g, "Desjardins", 11, 148, w - 22, 19, "600");
      g.fillStyle = "#16171b"; g.fillRect(0, 246, w, 54);
      for (const [x, y, c] of [[11, 258, "#f4f6f4"], [33, 258, "#f1c232"], [55, 258, "#7fb3e6"], [11, 277, "#d8403a"], [33, 277, "#f4f6f4"]]) { g.fillStyle = c; g.fillRect(x, y, 17, 12); }
    });
    const numero = Enseignes.dessine(84, 36, (g, w, h) => { g.fillStyle = "#16171b"; g.fillRect(0, 0, w, h); texteAjuste(g, "6000", w / 2, h / 2 + 1, w - 12, 26, { col: "#ffffff" }); });
    return (uvCaisse = { grand, petit, guichets, banniere, numero });
  }

  // Le STOP peint sur le mur de brique de la ruelle (Street View, août 2024) : l'octogone en contour vert, les lettres blanches bordées
  // de vert, à la bombe. Le dedans reste vide : la brique paraît à travers.
  function graffitiStop(g, w, h) {
    const cx = w / 2, cy = h / 2, r = Math.min(w, h) * .46;
    g.lineJoin = "round"; g.lineCap = "round";
    octogone(g, cx, cy, r); g.strokeStyle = "#3f9a62"; g.lineWidth = r * .08; g.stroke();
    octogone(g, cx, cy, r * .86); g.strokeStyle = "#4aa86d"; g.lineWidth = r * .03; g.stroke();
    texteAjuste(g, "STOP", cx, cy + r * .04, r * 1.5, r * .62, { col: "#f2f4ef", trait: "#3f9a62", ep: r * .07 });
  }
  function muraleCouleurs(g, w, h) {
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, "#7a5cf0"); d.addColorStop(.45, "#ff7fa0"); d.addColorStop(.75, "#ffc85a"); g.fillStyle = d; g.fillRect(0, 0, w, h);
    g.fillStyle = "#fff0a8"; g.beginPath(); g.arc(w * .62, h * .56, 54, 0, TAU); g.fill();
    for (const [c, y, a, k] of [["#3f9fd0", .66, 26, .016], ["#2f7fb8", .78, 20, .023], ["#1f5f98", .9, 14, .03]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * y + Math.sin(x * k) * a); g.lineTo(w, h); g.fill(); }
    for (const [x, y, s] of [[90, 70, 1], [170, 110, .7], [430, 60, .85]]) { g.strokeStyle = ENCRE; g.lineWidth = 8 * s; g.lineCap = "round"; g.beginPath(); g.moveTo(x - 30 * s, y - 8 * s); g.quadraticCurveTo(x - 12 * s, y - 22 * s, x, y); g.quadraticCurveTo(x + 12 * s, y - 22 * s, x + 30 * s, y - 8 * s); g.stroke(); }
    texteAjuste(g, "VILLE-ÉMARD", w * .42, h * .34, w * .7, 74, { col: "#ffffff", trait: ENCRE, ep: 14 });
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
    const ban = BANNIERES.some(([a, c]) => Math.abs(a - s) < 6 && c === Math.sign(lat));
    auBord(s, lat, HT, (A) => { const u = A.uni, g = teinte("#ffe9a0"), h = teinte("#fffbe6");
      if (ban) { const b = teinte("#5aa9e6"), f = teinte("#e9f4ff"); for (const y of [2.35, 3.95]) u.tige([0, y, 0], [0, y, .56], .018, 4, N); u.boite(-.02, 2.33, .1, .02, 3.97, .56, b); u.boite(-.026, 2.42, .14, .026, 3.88, .52, f); u.boite(-.03, 2.5, .18, .03, 3.8, .48, b); } // la bannière bleue (le dessin : photo à prendre)
      u.cyl(0, 0, 0, .3, .2, .5, 8, N); u.cyl(0, .5, 0, .11, .08, 3.9, 8, N); for (const [x, y, z] of [[0, 5.05, 0], [.72, 4.6, .1], [-.72, 4.6, .1]]) { u.tige([0, 4.2, 0], [x, y - .34, z], .045, 5, N); u.cyl(x, y - .42, z, .12, .18, .12, 8, N); u.boule(x, y, z, .32, .32, .32, g, h, 10, 7); } });
    poteau(s, lat, .2);
  }
  // Les lampadaires avec une bannière bleue, vus sur les images (Street View, août 2024) : [s, côté]
  const BANNIERES = [[341, -1], [410, -1]];
  // Le lampadaire du coin de Briand pis Parc-Garneau (Street View, oct. 2023) : poteau noir, un globe au bout du col de cygne, les deux plaques de rue
  // Le monument aux morts du parc Garneau (« Lest we forget / Souvenons nous », 1914-18, 1939-45, la campagne de Corée), au milieu de la
  // place où les sentiers se rejoignent, la face gravée vers le boulevard (photo d'Éric, déc. 2026). Granit gris : le socle taillé brut
  // avec son dessus lisse, le dé, la stèle avec ses deux ailes en arrière. La face d'en avant, c'est la photo d'Éric redressée; les
  // autres côtés restent unis en attendant ses photos. En arrière de la place : deux bancs foncés pis la haie, comme sur la photo.
  function monumentGarneau(s, lat) {
    auBord(s, lat, HT + .055, (A) => {
      const u = A.uni, gr = teinte("#b8b9b5"), grF = teinte("#a7a8a4");
      u.boite(-1.25, -.04, -1.2, 1.25, .03, 1.2, teinte("#d3cec4")); // le rebord de béton autour
      bloc(A.pierre, -1.0, 0, -.95, 1.0, .48, .95, teinte("#c4c4bf"), 3); // le socle de granit taillé brut
      u.boite(-1.0, .46, -.95, 1.0, .55, .95, teinte("#c9c9c4"), { haut: teinte("#d6d6d1") }); // le dessus lisse du socle
      u.boite(-.68, .55, -.55, .68, .92, .55, gr, { haut: mele(gr, BLANC, .15) }); // le dé
      u.boite(-.47, .92, -.44, .47, 3.07, .02, grF, { haut: mele(grF, BLANC, .12) }); // les deux ailes, en arrière de la stèle
      u.boite(-.42, .92, -.05, .42, 3.38, .3, gr, { haut: mele(gr, BLANC, .15) }); // la stèle
      A.photo.panneau(-.42, .92, .305, .84, 2.46, BLANC, Photos.uv("monumentGarneau"));
    });
    carre(s - 1.0, s + 1.0, lat - .95, lat + .95);
    for (const ds of [-4.2, 4.2]) { // les bancs de bois foncé sur pattes noires, qui regardent le monument; la haie en arrière
      auBord(s + ds, lat - 4.5, HT + .055, (A) => { const u = A.uni, b = teinte("#4a3c31"), m = teinte("#1d1f23");
        for (const x of [-.85, .78]) u.boite(x, 0, -.26, x + .07, .44, .26, m); for (let i = 0; i < 4; i++) u.boite(-1.0, .42, -.26 + i * .14, 1.0, .47, -.15 + i * .14, b);
        for (let i = 0; i < 3; i++) u.boite(-1.0, .58 + i * .13, -.32, 1.0, .68 + i * .13, -.26, b); });
      carre(s + ds - 1.0, s + ds + 1.0, lat - 4.8, lat - 4.2);
      auBord(s + ds, lat - 5.7, HT + .02, (A) => { const u = A.uni, v = teinte("#3f6e2c"), c = teinte("#558a38");
        u.boite(-2.3, 0, -.45, 2.3, .85, .45, v, { haut: c }); for (let i = 0; i < 7; i++) u.boule(-2 + i * .66, .82, 0, .42, .2, .48, c, v, 6, 4); });
    }
  }
  function globeCol(s, lat) {
    auBord(s, lat, HT, (A) => { const u = A.uni, g = teinte("#f6f2e2"), h = teinte("#ffffff");
      u.cyl(0, 0, 0, .2, .14, .55, 8, N); u.cyl(0, .55, 0, .075, .06, 3.75, 8, N); u.boule(0, 4.32, 0, .09, .09, .09, N);
      u.tige([0, 4.2, 0], [0, 4.62, .32], .035, 5, N); u.tige([0, 4.62, .32], [0, 4.5, .72], .032, 5, N); u.cyl(0, 4.36, .72, .1, .13, .14, 8, N); u.boule(0, 4.68, .72, .27, .29, .27, g, h, 10, 7); });
    poteau(s, lat, .16);
  }
  function cobra(s, lat) { // le grand lampadaire à bras (tête de cobra) de Monk : poteau gris foncé, bras courbé qui s'avance au-dessus de la rue
    auBord(s, lat, HT, (A) => { const u = A.uni, g = teinte("#50545c"), lum = teinte("#f4f1dc");
      u.cyl(0, 0, 0, .19, .15, .45, 8, g); u.cyl(0, .45, 0, .1, .065, 8.4, 8, g);
      u.tige([0, 8.15, 0], [0, 8.75, .85], .05, 6, g); u.tige([0, 8.75, .85], [0, 8.88, 2.35], .045, 6, g);
      u.empile(0, 8.82, 2.6, 0, 1, 1, 1, .1); u.boule(0, 0, 0, .21, .1, .5, g, g, 8, 5); u.boule(0, -.07, .06, .15, .04, .34, lum, lum, 8, 3); u.depile(); });
    poteau(s, lat, .16);
  }
  function lampe2(s, lat) { // les petits lampadaires du parvis de l'église : poteau noir, deux globes blancs
    auBord(s, lat, HT, (A) => { const u = A.uni, g = teinte("#fbf8ee"), h = teinte("#ffffff"); u.cyl(0, 0, 0, .22, .15, .4, 8, N); u.cyl(0, .4, 0, .07, .055, 2.6, 8, N); u.boite(-.42, 2.86, -.03, .42, 2.92, .03, N);
      for (const x of [-.4, .4]) { u.cyl(x, 2.92, 0, .07, .1, .1, 8, N); u.boule(x, 3.2, 0, .2, .21, .2, g, h, 10, 7); } });
    poteau(s, lat, .16);
  }
  // Les pancartes de signalisation, comme sur Street View (en français). Chacune : [uv, largeur, hauteur, hauteur du centre, rotation].
  // face : « nord » = se lit en descendant Monk, « sud » = en remontant. poteauNeuf : faux quand elles sont sur un lampadaire ou des feux.
  const PANC = {};
  function textesPancartes() {
    const ink = "#1d1e21";
    PANC.max30 = Enseignes.unique("max30", 96, 128, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineWidth = 5; g.strokeRect(4, 4, w - 8, h - 8); texteAjuste(g, "MAXIMUM", w / 2, 25, w - 22, 15, { col: ink, gras: "700" }); texteAjuste(g, "30", w / 2, h * .63, w - 20, 68, { col: ink, gras: "700" }); });
    PANC.dosDane = Enseignes.unique("dosDane", 120, 120, (g, w, h) => { g.fillStyle = ink; g.fillRect(0, 0, w, h); g.fillStyle = "#ffd21a"; g.fillRect(7, 7, w - 14, h - 14); g.save(); g.translate(w / 2, h / 2); g.rotate(Math.PI / 4); g.fillStyle = ink; g.fillRect(-36, 8, 72, 8); g.beginPath(); g.ellipse(0, 9, 21, 17, 0, Math.PI, 0); g.fill(); g.restore(); });
    PANC.fleche = Enseignes.unique("flecheBas", 120, 64, (g, w, h) => { g.fillStyle = ink; g.fillRect(0, 0, w, h); g.fillStyle = "#ffd21a"; g.fillRect(4, 4, w - 8, h - 8); g.save(); g.translate(w / 2, h / 2); g.rotate(Math.PI * .75); g.fillStyle = ink; g.fillRect(-20, -4, 30, 8); g.beginPath(); g.moveTo(22, 0); g.lineTo(8, -13); g.lineTo(8, 13); g.closePath(); g.fill(); g.restore(); }); // la flèche en bas à gauche, sous la pancarte du dos d'âne (« c'est ici »)
    PANC.retrecit = Enseignes.unique("chausseeRetrecie", 120, 120, (g, w, h) => { g.fillStyle = ink; g.fillRect(0, 0, w, h); g.fillStyle = "#ffd21a"; g.fillRect(7, 7, w - 14, h - 14); g.save(); g.translate(w / 2, h / 2); g.rotate(Math.PI / 4); g.strokeStyle = ink; g.lineWidth = 7; g.lineCap = "round";
      for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 17, -33); g.lineTo(k * 17, -12); g.lineTo(k * 8, 0); g.lineTo(k * 8, 33); g.stroke(); } g.restore(); }); // la chaussée qui rétrécit des deux bords
    PANC.tab30 = Enseignes.unique("tab30kmh", 120, 48, (g, w, h) => { g.fillStyle = ink; g.fillRect(0, 0, w, h); g.fillStyle = "#ffd21a"; g.fillRect(4, 4, w - 8, h - 8); texteAjuste(g, "30 km/h", w / 2, h / 2 + 1, w - 16, 30, { col: ink, gras: "700" }); });
    // l'ARRÊT (octogone rouge, bordure blanche; les coins transparents) pis la balise flexible PRIORITÉ PIÉTONS de Monk (août 2024)
    const octo = (g, cx, cy, r) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + (i * Math.PI) / 4; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); };
    PANC.arret = Enseignes.unique("arret", 120, 120, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#ffffff"; octo(g, w / 2, h / 2, 59); g.fill(); g.fillStyle = "#c8102e"; octo(g, w / 2, h / 2, 54); g.fill(); texteAjuste(g, "ARRÊT", w / 2, h / 2 + 2, 94, 36, { col: "#ffffff" }); });
    PANC.priorite = Enseignes.unique("prioritePietons", 64, 168, (g, w, h) => { g.fillStyle = "#e3ef2b"; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4);
      g.fillStyle = "#d4202b"; g.beginPath(); g.moveTo(8, 10); g.lineTo(w - 8, 10); g.lineTo(w / 2, 52); g.closePath(); g.fill(); g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(17, 15); g.lineTo(w - 17, 15); g.lineTo(w / 2, 41); g.closePath(); g.fill();
      g.fillStyle = ink; g.beginPath(); g.arc(w / 2, 64, 6, 0, TAU); g.fill(); g.lineWidth = 6; g.lineCap = "round"; g.strokeStyle = ink; g.beginPath(); g.moveTo(w / 2, 74); g.lineTo(w / 2 - 2, 92); g.lineTo(w / 2 - 9, 106); g.moveTo(w / 2 - 2, 92); g.lineTo(w / 2 + 8, 105); g.moveTo(w / 2 - 10, 82); g.lineTo(w / 2, 77); g.lineTo(w / 2 + 10, 86); g.stroke();
      texteAjuste(g, "PRIORITÉ", w / 2, 128, w - 8, 15, { col: ink }); texteAjuste(g, "PIÉTONS", w / 2, 148, w - 8, 15, { col: ink }); });
    // le sens unique au-dessus de l'ARRÊT du coin nord-ouest de Denonville pis Briand (Street View oct. 2020, k00NO) : la flèche noire sur le
    // blanc, vers le sud (Briand descend); pis le stationnement interdit devant le 2303 : le P noir dans le cercle rouge barré (le texte en
    // dessous, illisible sur l'image : pas écrit)
    PANC.sensUnique = Enseignes.unique("sensUnique", 144, 48, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4);
      g.fillStyle = ink; g.fillRect(40, h / 2 - 6, w - 58, 12); g.beginPath(); g.moveTo(13, h / 2); g.lineTo(45, h / 2 - 16); g.lineTo(45, h / 2 + 16); g.closePath(); g.fill(); });
    PANC.pInterdit = Enseignes.unique("pInterdit", 64, 128, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); texteAjuste(g, "P", w / 2, 34, 30, 34, { col: ink, gras: "700" });
      g.strokeStyle = "#d4202b"; g.lineWidth = 5; g.beginPath(); g.arc(w / 2, 33, 24, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(w / 2 - 17, 16); g.lineTo(w / 2 + 17, 50); g.stroke(); });
    PANC.pietons = Enseignes.unique("passagePietons", 120, 120, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineWidth = 6; g.strokeRect(4, 4, w - 8, h - 8);
      g.fillStyle = ink; for (let i = 0; i < 5; i++) g.fillRect(17 + i * 18, 94, 10, 12);
      g.beginPath(); g.arc(63, 25, 9, 0, TAU); g.fill(); g.lineWidth = 9; g.lineCap = "round"; g.strokeStyle = ink; g.beginPath(); g.moveTo(61, 40); g.lineTo(57, 64); g.lineTo(45, 86); g.moveTo(57, 64); g.lineTo(71, 86); g.moveTo(46, 50); g.lineTo(73, 56); g.stroke(); });
  }
  function pancartes(s, lat, face, liste, poteauNeuf = true) {
    if (!PANC.max30) textesPancartes();
    const ry = (lat > 0) === (face === "nord") ? Math.PI / 2 : -Math.PI / 2, dos = teinte("#9aa0a6");
    auBord(s, lat, HT, (A) => {
      if (poteauNeuf) A.uni.cyl(0, 0, 0, .045, .04, 3.3, 6, dos);
      for (const [uv, w, h, y, rz = 0] of liste) {
        A.ens.empile(0, y, 0, ry, 1, 1, 1, 0, rz); A.ens.panneau(-w / 2, -h / 2, .035, w, h, BLANC, uv); A.ens.depile();
        A.uni.empile(0, y, 0, ry, 1, 1, 1, 0, rz); A.uni.boite(-w / 2, -h / 2, .008, w / 2, h / 2, .032, dos); A.uni.depile();
      }
    });
    if (poteauNeuf) poteau(s, lat, .06);
  }
  function poubelle3(s, lat) { // la poubelle à trois bacs (déchets, recyclage gris, pis le vert), rectangulaire, au bord du trottoir
    auBord(s, lat, HT, (A) => { const u = A.uni; for (const [x, c] of [[-.5, "#8a8f96"], [0, "#8a8f96"], [.5, "#3e9a55"]]) { u.boite(x - .23, 0, -.27, x + .23, 1.05, .27, teinte(c), { haut: teinte("#5b6067") }); u.boite(x - .15, .78, .27, x + .15, .84, .29, teinte("#2a2c33")); } });
    poteau(s, lat, .7);
  }
  function poubelleGrise(s, lat) { auBord(s, lat, HT, (A) => { const u = A.uni, n = teinte("#8c9198"), c = teinte("#2a2c33"); u.cyl(0, 0, 0, .27, .29, .9, 12, n); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; u.boite(Math.cos(a) * .28 - .02, .08, Math.sin(a) * .28 - .02, Math.cos(a) * .28 + .02, .86, Math.sin(a) * .28 + .02, teinte("#a1a6ad")); } u.cyl(0, .9, 0, .31, .29, .09, 12, c); }); poteau(s, lat, .32); }
  function feux(s, lat, versNord, dyn = 0) {
    auBord(s, lat, HT, (A) => { const u = A.uni; u.cyl(0, 0, 0, .22, .16, .4, 8, N); u.cyl(0, .4, 0, .09, .08, 3.9, 8, N); }, 0);
    const p = Trajet.point(s, lat), u = ch.f("uni", s);
    if (dyn === "jh") { // Jacques-Hertel, les deux feux qu'on voit de la ligne de départ : rouges pendant le décompte, verts au départ
      const ry = p.cap + Math.PI; u.empile(p.x, HT, p.z, ry); u.boite(-.24, 2.75, .08, .24, 4.25, .5, teinte("#ffc72b")); for (const y of [3.95, 3.5, 3.05]) { u.empile(0, y, .505, 0, 1, 1, 1, Math.PI / 2); u.disque(0, 0, 0, .165, 12, teinte("#30303a")); u.depile(); } u.depile();
      FEUX.push({ x: p.x, z: p.z, y: HT, ry, rue: "jh" }); poteau(s, lat, .2); return;
    }
    if (dyn) { // à Jolicoeur : une tête pour Monk, une pour Jolicoeur; les lumières sont allumées par le trafic
      for (const [ry, rue] of [[p.cap + (versNord ? Math.PI : 0), "monk"], [p.cap + (dyn > 0 ? -Math.PI / 2 : Math.PI / 2), "joli"]]) {
        u.empile(p.x, HT, p.z, ry); u.boite(-.24, 2.75, .08, .24, 4.25, .5, teinte("#ffc72b")); for (const y of [3.95, 3.5, 3.05]) { u.empile(0, y, .505, 0, 1, 1, 1, Math.PI / 2); u.disque(0, 0, 0, .165, 12, teinte("#30303a")); u.depile(); } u.depile();
        FEUX.push({ x: p.x, z: p.z, y: HT, ry, rue });
      }
      poteau(s, lat, .2); return;
    }
    u.empile(p.x, HT, p.z, p.cap + (versNord ? Math.PI : 0)); u.boite(-.24, 2.75, .08, .24, 4.25, .5, teinte("#ffc72b")); for (const [y, c] of [[3.95, "#5a2430"], [3.5, "#5c4a22"], [3.05, "#2fe07a"]]) { u.disque(0, 0, 0, 0, 3, N); u.empile(0, y, .505, 0, 1, 1, 1, Math.PI / 2); u.disque(0, 0, 0, .165, 12, teinte(c)); u.depile(); } u.depile();
    poteau(s, lat, .2);
  }
  function banc(s, lat, t = 0) { auBord(s, lat, HT, (A) => { const u = A.uni, b = teinte("#d98a4a"); for (const x of [-.75, .67]) u.boite(x, 0, -.22, x + .08, .46, .25, N); u.boite(-.9, .44, -.25, .9, .54, .28, b); u.boite(-.9, .6, -.3, .9, 1, -.2, b); }, t); carre(s - .9, s + .9, lat - .3, lat + .3); }
  function poubelle(s, lat) { auBord(s, lat, HT, (A) => { A.uni.cyl(0, 0, 0, .3, .34, .95, 10, teinte("#2f9f78")); A.uni.cyl(0, .95, 0, .37, .3, .12, 10, N); }); poteau(s, lat, .35); }
  const BORNES_IMAGES = [[321.9, 7.8], [106.0, -7.6], [241.7, -6.95], [443.9, -6.4]]; // (celle de la biblio : à 241,7, pas 245 : Street View août 2024 calé sur les arbres, déc. 2026)
  function borneFontaine(s, lat) { auBord(s, lat, HT, (A) => { const u = A.uni, r = teinte("#ff4a3d"); u.cyl(0, 0, 0, .2, .17, .62, 10, r); u.boule(0, .64, 0, .18, .16, .18, r); u.boite(-.3, .36, -.07, .3, .5, .07, teinte("#ffd34d")); u.tige([0, .76, 0], [.05, 2.1, .03], .024, 6, teinte("#ffd21f")); u.boite(.022, 1.9, .002, .078, 2.02, .058, teinte("#fff7d6")); }); poteau(s, lat, .22); } // la tige de plastique jaune, pour la trouver dans la neige
  function jardiniere(s, lat, R) { // le gros pot noir des coins (Street View) : pétunias, feuillage pourpre, la patate douce vert lime qui retombe
    auBord(s, lat, HT, (A) => { const u = A.uni; u.cyl(0, 0, 0, .42, .6, .72, 10, N); u.cyl(0, .72, 0, .6, .6, .04, 10, teinte("#2a2a2e")); u.cyl(0, .68, 0, .55, .55, .05, 10, teinte("#4a3828")); });
    const q = P(s, lat, HT + .74); plante3D(q[0], q[1], q[2], PLANTES.fleurs(.46), R); plante3D(q[0], q[1] + .05, q[2], PLANTES.pourpre(.24), R); plante3D(q[0], q[1] - .06, q[2], PLANTES.patate(.56), R);
    poteau(s, lat, .55);
  }
  function arret(s, lat, nom) { // arrêt de la 36
    auBord(s, lat, HT, (A) => { const u = A.uni; u.cyl(0, 0, 0, .06, .06, 3.1, 6, N); const uv = uvArret || (uvArret = Enseignes.dessine(120, 160, (g, w, h) => { g.fillStyle = ENCRE; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.fillRect(5, 5, w - 10, h - 10); g.fillStyle = "#1c9be6"; g.fillRect(5, 5, w - 10, 62); texteAjuste(g, "BUS", w / 2, 37, 90, 44, {}); texteAjuste(g, "36", w / 2, 112, 100, 76, { col: "#1c6fc0" }); }));
      for (const r of [Math.PI / 2, -Math.PI / 2]) { A.ens.empile(0, 2.15, 0, r); A.ens.panneau(-.36, 0, .04, .72, .96, BLANC, uv); A.ens.depile(); } });
    poteau(s, lat, .15);
  }
  let uvArret = null;
  // Le caisson et le banc sont opaques. Les panneaux partagent une seule matière vitrée.
  function abriVitre(s, lat, joli) {
    const p=Trajet.point(s,lat), u=ch.f("uni",s), v=ch.f("verreAbri",s);
    const a=joli?1.97:1.64, angle=joli?p.cap:p.cap-Math.PI/2;
    const alu=teinte("#adb6bf"), inox=teinte("#e3e8e9"), acier=teinte("#495059"), jaune=teinte("#ffd32b");
    const pente=joli?0:.083, haut=x=>2.47-x*pente;
    for (const f of [u,v]) f.empile(p.x,HT,p.z,angle);
    u.boite(-a-.26,0,-.67,-a+.03,haut(-a)+.24,.6,acier);
    u.boite(-a-.27,.2,-.56,-a-.26,haut(-a),.49,teinte("#284560"));
    u.boite(-a-.28,haut(-a)-.18,.58,-a+.03,haut(-a)+.22,.62,teinte("#196ac0"));
    for(const x of [-a,0,a]) u.boite(x-.035,0,-.65,x+.035,haut(x),-.57,alu);
    u.boite(a-.04,0,.51,a+.04,haut(a),.59,alu);
    u.boite(-a,.12,-.64,a,.19,-.56,alu);
    u.boite(a-.04,.12,-.58,a+.04,.19,.59,alu);
    v.quad([-a,.18,-.60],[a,.18,-.60],[a,haut(a),-.60],[-a,haut(-a),-.60],BLANC);
    v.quad([a,.18,-.60],[a,.18,.55],[a,haut(a),.55],[a,haut(a),-.60],BLANC);
    u.boite(-a,1.15,-.62,a,1.195,-.58,jaune);
    u.boite(a-.02,1.15,-.6,a+.02,1.195,.56,jaune);
    u.empile(0,2.47,0,0,1,1,1,0,-Math.atan(pente));
    u.boite(-a-.13,0,-.75,a+.12,.12,.73,alu);
    u.boite(-a-.13,.12,-.76,a+.12,.15,.74,inox); u.depile();
    for (const x of [-.56,.57]) u.boite(x-.04,0,-.44,x+.04,.45,-.18,acier);
    for (let i=0;i<5;i++) u.boite(-.77,.45,-.51+.083*i,.77,.5,-.44+.083*i,inox);
    u.boite(-.77,.55,-.54,.77,.69,-.49,alu);
    u.depile(); v.depile();
    if (joli) carre(s-.75,s+.73,lat-a-.12,lat+a+.26);
    else carre(s-a-.26,s+a+.12,lat-.75,lat+.73);
  }
  function abribus(s,lat) { abriVitre(s,lat,false); }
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
      if (!vides.includes(i)) { const p = Trajet.point(q, c * 5.12); VELOS.push({ x: p.x, z: p.z, y: .1, ry: p.cap + (c > 0 ? Math.PI / 2 : -Math.PI / 2) + Math.PI }); }
    }
    carre(deb, fin, c > 0 ? 5.78 : -6.45, c > 0 ? 6.45 : -5.78); // juste les points d'ancrage : les vélos, eux, revolent
  }
  // ---------------------------------------------------- le coin De Biencourt
  // Avancée de trottoir dans la voie de stationnement, plantée de grandes graminées dorées.
  // li : le bord du côté de la rue. palier : le bout pavé où le passage arrive (pas de plantes, la plaque de fonte au bord).
  function saillie(s0, s1, c, R, li = 4.34, palier = 0) {
    const L = s1 - s0, bord = teinte("#e6dac4"), terre = teinte("#6e5037"), lc = (li + 6.5) / 2, d = (6.5 - li) / 2;
    auBord((s0 + s1) / 2, c * lc, 0, (A) => { // (repère local : x = +s du bord est, -s du bord ouest; le bout pavé est toujours au nord, à s0)
      const u = A.uni, h = L / 2, x0 = c < 0 ? -h + palier : -h, x1 = c < 0 ? h : h - palier; u.boite(-h, 0, -d, h, HT + .02, d, bord, { haut: mele(bord, BLANC, .3) }); u.boite(x0 + .14, HT, -d + .14, x1 - .14, HT + .05, d - .14, terre);
      for (let x = x0 + .4; x < x1 - .3; x += .5) for (let z = -d + .5; z < d - .3; z += .58) { const t = 1.15 + R() * .5, xx = x + (R() - .5) * .25, zz = z + (R() - .5) * .2, [ps, pl] = versMonde((s0 + s1) / 2, c * lc, xx, zz), q = P(ps, pl, HT + .05); plante3D(q[0], q[1], q[2], PLANTES.graminee(t), R); }
    });
    carre(s0, s1, c * li, c * 6.5); barre((s0 + s1) / 2, c * lc, L, d, 0, true); // (solide pour les véhicules : y passent à côté)
  }
  function tablePique(s, lat) { auBord(s, lat, HT, (A) => { const u = A.uni, b = teinte("#c98a4e"), d = teinte("#a9703c"); u.boite(-.4, .72, -.95, .4, .78, .95, b); for (const x of [-.66, .66]) u.boite(x - .14, .42, -.95, x + .14, .47, .95, b); for (const z of [-.7, .7]) for (const k of [-1, 1]) u.tige([k * .1, .74, z], [k * .7, 0, z], .04, 5, d); }); carre(s - .8, s + .8, lat - 1, lat + 1); }
  function chaiseLongue(s, lat, col) { auBord(s, lat, HT, (A) => { const u = A.uni, c = teinte(col); u.boite(-.34, 0, -.9, -.26, .32, .9, fonce(c, .8)); u.boite(.26, 0, -.9, .34, .32, .9, fonce(c, .8)); u.boite(-.34, .3, -.15, .34, .36, .9, c); u.empile(0, .33, -.15, 0, 1, 1, 1, -.85); u.boite(-.34, 0, -.95, .34, .06, 0, c); u.depile(); }); carre(s - .4, s + .4, lat - .95, lat + .95); }
  // Un quadrilatère à plat, toujours la face vers le haut (sinon il disparaît vu d'en haut).
  function aPlat(f, a, b, c, d, col, uv) { const ux = b[0] - a[0], uz = b[2] - a[2], vx = d[0] - a[0], vz = d[2] - a[2]; if (uz * vx - ux * vz > 0) f.quad(a, b, c, d, col, uv); else f.quad(b, a, d, c, col, [uv[2], uv[1], uv[0], uv[3]]); }
  // La plaque podotactile de fonte (brun-rouille, à dômes) collée en arrière de la bordure de Monk, de s0 à s1 sur le côté c : elle suit
  // la bordure, coins ronds compris (Éric : « les affaires de métal à terre au coin des rues »). 60 cm de profond.
  function plaqueFonte(c, s0, s1) {
    const pts = []; for (let k = 0; k <= 40; k++) { const t = s0 + ((s1 - s0) * k) / 40, l = courbe(c, t); if (l != null) pts.push([t, l]); }
    const f = ch.f("fonte", (s0 + s1) / 2), y = HT + .006, col = teinte("#ffffff"), E = .36; let u = 0;
    const nrm = (i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], ds = b[0] - a[0], dl = b[1] - a[1], n = Math.hypot(ds, dl) || 1; return [-dl / n, ds / n]; }; // vers le trottoir (|lat| plus grand)
    for (let i = 0; i < pts.length - 1; i++) {
      const A = pts[i], B = pts[i + 1], nA = nrm(i), nB = nrm(i + 1), L = Math.hypot(B[0] - A[0], B[1] - A[1]);
      const q = (p, n, d) => P(p[0] + n[0] * d, c * (p[1] + n[1] * d), y);
      aPlat(f, q(A, nA, .3), q(B, nB, .3), q(B, nB, .9), q(A, nA, .9), col, [u / E, 0, (u + L) / E, .6 / E]); u += L;
    }
  }
  // La même, le long de la bordure d'une rue de côté (s constant) : de |lat| l0 à l1, vers le trottoir (sens -1 : vers le nord).
  function plaqueRue(c, sb, l0, l1, sens) {
    const f = ch.f("fonte", sb), y = HT + .006, E = .36, a = sb + sens * .3, b = sb + sens * .9;
    aPlat(f, P(a, c * l0, y), P(a, c * l1, y), P(b, c * l1, y), P(b, c * l0, y), teinte("#ffffff"), [0, 0, (l1 - l0) / E, .6 / E]);
  }
  // Le couvercle d'égout rond (75 cm), en fonte : foncé dans la rue, brun-rouille sur le trottoir; dalle : le carré de béton autour.
  function regard(s, lat, dalleB) {
    const h = sousRoues(s, lat).h, trot = h > .05, y = (trot ? h : 0) + .02, f = ch.f("regards", s), q = P(s, lat, y), col = teinte(trot ? "#b8735a" : "#77736f"), r = .38;
    if (dalleB && !trot) dalle(ch.f("marque", s), s - .7, s + .7, lat - .7, lat + .7, .0135, teinte("#8f8e97"));
    const i0 = f.s(q[0], y, q[2], 0, 1, 0, col, .25, .5);
    for (let k = 0; k <= 20; k++) { const a = (k / 20) * TAU; f.s(q[0] + Math.cos(a) * r, y, q[2] - Math.sin(a) * r, 0, 1, 0, col, .25 + Math.cos(a) * .244, .5 + Math.sin(a) * .488); }
    for (let k = 0; k < 20; k++) f.I.push(i0, i0 + 1 + k, i0 + 2 + k);
  }
  // La grille de puisard dans le caniveau, contre la bordure : 90 cm de long (dans le sens de la rue) sur 45.
  function puisard(s, lat) {
    const f = ch.f("regards", s), y = .02, col = teinte("#6e6a66"), a = P(s - .45, lat - .225, y), b = P(s + .45, lat - .225, y), c2 = P(s + .45, lat + .225, y), d = P(s - .45, lat + .225, y);
    aPlat(f, a, b, c2, d, col, [.52, .03, .985, .97]);
  }
  // Une plate-bande d'avancée dont le devant suit la bordure (elle peut revenir en biseau) : paillis, graminées hautes ou arbustes.
  function litBordure(s0, s1, c, l1, R, sorte) {
    const n = Math.max(2, Math.ceil((s1 - s0) / .5)), f = ch.f("uni", (s0 + s1) / 2), paillis = teinte("#6b4c34"), y = HT + .025;
    for (let i = 0; i < n; i++) { const a = s0 + ((s1 - s0) * i) / n, b = s0 + ((s1 - s0) * (i + 1)) / n, la = courbe(c, a) + .3, lb = courbe(c, b) + .3;
      aPlat(f, P(a, c * la, y), P(b, c * lb, y), P(b, c * l1, y), P(a, c * l1, y), paillis, [0, 0, 1, 1]); }
    for (let t = s0 + .35; t < s1 - .25; t += .55) { const l0 = courbe(c, t) + .55; for (let l = l0; l < l1 - .25; l += .6) {
      if (R() < .18) continue; const tt = t + (R() - .5) * .3, ll = l + (R() - .5) * .25, p = P(tt, c * ll, HT);
      plante3D(p[0], HT + .03, p[2], sorte === "arbustes" || R() < .25 ? PLANTES.arbuste(.36 + R() * .12, .4 + R() * .15) : PLANTES.graminee(.7 + R() * .55), R); } }
    carre(s0, s1, c > 0 ? courbe(c, (s0 + s1) / 2) + .3 : -l1, c > 0 ? l1 : -(courbe(c, (s0 + s1) / 2) + .3));
  }
  function potelet(s, lat, bande = "#ffd34d") { auBord(s, lat, HT, (A) => { A.uni.cyl(0, 0, 0, .09, .08, .9, 8, N); A.uni.boule(0, .9, 0, .085, .06, .085, N); A.uni.boite(-.095, .62, -.095, .095, .68, .095, teinte(bande)); }); poteau(s, lat, .12); }
  function coinBiencourt(R) {
    // au sud (Street View, août 2024, deux vues) : une avancée de chaque bord, le bord à 3,9 m du centre, le bout pavé où le passage
    // arrive pis la plaque de fonte, ensuite les graminées pis les bornes noires à bande blanche (128,5 pis 130,85)
    saillie(99.2, 115.6, -1, R); saillie(124.6, 131.6, -1, R, 3.9, 3); saillie(124.6, 133.4, 1, R, 3.9, 3);
    for (const c of [1, -1]) for (const s of [128.5, 130.85]) potelet(s, c * 4.1, "#ffffff");
    for (const s of [112.7, 114.1, 115.5]) potelet(s, -10.9);
    // d'après les photos de Lasnier (déc. 2026, vues du coin de la rue Briand, sans la neige) : le kiosque au toit en pente avec ses lumières,
    // le banc foncé, les deux petites cabanes, les jeunes arbres sur leurs tuteurs jaunes, les lampadaires à globes, pis les plaques au coin de Briand
    kiosque(112.7, -43.5, R); bancFonce(115.7, -39.4); cabane(115.0, -33.6); cabane(115.0, -30.9);
    for (const [s, l] of [[113.0, -16.4], [113.0, -22.0], [113.1, -10.8], [109.1, -21.3], [122.5, -17.2], [122.4, -23.6], [122.6, -10.8]]) tuteurs(s, l);
    lampadaire(114.4, -50.4); lampadaire(117.6, -27.5); lampadaire(123.1, -40.5);
    coinBriand(117.4, -66.4);
    // plaques podotactiles au bout des passages
    for (const c of [1, -1]) { const f = ch.f("fonte", 126), y = HT + .026, a = 125.4, b = 126.9, l0 = c * 4.2, l1 = c * 4.8; aPlat(f, P(a, l0, y), P(b, l0, y), P(b, l1, y), P(a, l1, y), teinte("#ffffff"), [0, 0, (b - a) / .36, .6 / .36]); } // (sur les avancées du sud)
    for (const [a, b] of [[113.1, 114.3]]) for (const c of [1, -1]) { const f = ch.f("fonte", a), y = HT + .006, l0 = c > 0 ? 6.72 : -7.32, l1 = c > 0 ? 7.32 : -6.72;
      aPlat(f, P(a, l0, y), P(b, l0, y), P(b, l1, y), P(a, l1, y), teinte("#ffffff"), [0, 0, (b - a) / .36, .6 / .36]); } // (en fonte, comme pour vrai)
  }
  // Le kiosque de la place : six poteaux, le toit à deux pentes (le faîte dans le sens de la rue), pis les lumières qui pendent en dessous
  function kiosque(s, lat, R) { // le toit à deux pentes raides (le faîte dans le sens de la rue), les planches épaisses du pignon, les lumières en dessous
    auBord(s, lat, HT, (A) => {
      const u = A.uni, fer = teinte("#8e9399"), cadre = teinte("#4a4d53"), toit = teinte("#3d4045"), toitD = teinte("#5a5e65"), lum = teinte("#ffd98a"), fil = teinte("#2a2b2e"), W = 1.5, Lz = 2.55, he = 2.3, hf = 3.75, ov = .3;
      for (const x of [-W, W]) { for (const z of [-Lz, 0, Lz]) u.boite(x - .07, 0, z - .07, x + .07, he, z + .07, fer); u.boite(x - .08, he - .14, -Lz - .1, x + .08, he, Lz + .1, cadre); }
      u.boite(-.06, hf - .12, -Lz - ov, .06, hf, Lz + ov, cadre); // le faîte
      for (const z of [-Lz, 0, Lz]) for (const k of [-1, 1]) u.tige([k * W, he - .02, z], [0, hf - .06, z], .05, 5, cadre); // les chevrons
      const bord = (k) => [k * (W + .32), he - .2]; // le bas du toit, un peu en dehors des poteaux
      for (const k of [-1, 1]) { const [bx, by] = bord(k), a = [bx, by, -Lz - ov], b = [bx, by, Lz + ov], c = [0, hf + .05, Lz + ov], d = [0, hf + .05, -Lz - ov];
        u.quad(k > 0 ? b : a, k > 0 ? a : b, k > 0 ? d : c, k > 0 ? c : d, toit); u.quad(k > 0 ? a : b, k > 0 ? b : a, k > 0 ? c : d, k > 0 ? d : c, toitD);
        for (const z of [-Lz - ov, Lz + ov]) u.tige([bx, by - .02, z], [0, hf + .02, z], .1, 6, cadre); } // les grosses planches du pignon
      // les guirlandes : le long des pentes du pignon, pis des fils d'un bout à l'autre sous le toit, qui pendent un peu
      for (const z of [-Lz - ov + .12, Lz + ov - .12]) for (const k of [-1, 1]) for (let i = 1; i < 9; i++) { const t = i / 9, [bx, by] = bord(k); u.boule(bx * (1 - t), by + (hf - by) * t - .14, z, .05, .065, .05, lum, undefined, 5, 4); }
      for (const x of [-1.1, -.55, 0, .55, 1.1]) { const y0 = he + (W + .32 - Math.abs(x)) / (W + .32) * (hf - he) - .25; for (let i = 0; i <= 16; i++) { const z = -Lz + (2 * Lz * i) / 16, y = y0 - Math.sin((Math.PI * i) / 16) * .25;
        if (i < 16) u.tige([x, y, z], [x, y0 - Math.sin((Math.PI * (i + 1)) / 16) * .25, z + (2 * Lz) / 16], .006, 3, fil); u.boule(x, y - .04, z, .045, .06, .045, lum, undefined, 5, 4); } }
    });
    carre(s - 1.7, s + 1.7, lat - 2.8, lat + 2.8);
  }
  function bancFonce(s, lat) { // le banc noir au bord du trottoir, qui regarde la rue
    auBord(s, lat, HT, (A) => { const u = A.uni, b = teinte("#2c2e33"), m = teinte("#1d1f23"); for (const x of [-.8, .72]) u.boite(x, 0, -.24, x + .08, .44, .26, m); if(s<0) emprise(u,-.95,-.34,.95,.28); u.boite(-.95, .42, -.26, .95, .5, .28, b); u.boite(-.95, .55, -.34, .95, .95, -.26, b); u.boite(-.95, .5, -.32, .95, .55, -.26, m); }, s<0 ? 0 : Math.PI / 2);
  }
  // Le banc de la Ville devant le 6029-6031 (Street View, août 2024) : SANS dossier, parallèle à la bordure, des lattes gris foncé sur
  // deux pattes de fonte noire recourbées. (Avant : un banc à dossier, tourné de travers vers la rue — Éric : « dans le mauvais sens ».)
  function bancSansDossier(s, lat) {
    auBord(s, lat, HT, (A) => { const u = A.uni, b = teinte("#3a3d42"), f = teinte("#16171a");
      for (let z = -.2; z < .21; z += .1) u.boite(-.92, .43, z - .04, .92, .47, z + .04, b); // les lattes (dans le sens du banc)
      for (const x of [-.72, .72]) { u.boite(x - .04, .38, -.24, x + .04, .43, .24, f); // la traverse sous les lattes
        for (const k of [-1, 1]) { u.tige([x, .4, k * .2], [x + Math.sign(x) * .05, .2, k * .26], .03, 5, f); u.tige([x + Math.sign(x) * .05, .2, k * .26], [x + Math.sign(x) * .16, .02, k * .3], .03, 5, f); u.boite(x + Math.sign(x) * .1, 0, k * .3 - .04, x + Math.sign(x) * .22, .03, k * .3 + .04, f); } } // les pattes recourbées
    }); carre(s - .95, s + .95, lat - .3, lat + .3);
  }
  function cabane(s, lat) { // les petites cabanes de bois sur pattes, au toit en pente
    auBord(s, lat, HT, (A) => { const u = A.uni, bois = teinte("#8a6a4c"), boisF = teinte("#6c5038"), toit = teinte("#4a4d52");
      for (const x of [-.55, .5]) for (const z of [-.38, .33]) u.boite(x, 0, z, x + .06, .7, z + .06, boisF);
      u.boite(-.6, .7, -.42, .6, 1.45, .42, bois); u.boite(-.5, .82, .42, .5, 1.36, .44, teinte("#3a3227"));
      for (const k of [-1, 1]) u.quad([k > 0 ? -.72 : .72, 1.42, k * .55], [k > 0 ? .72 : -.72, 1.42, k * .55], [k > 0 ? .72 : -.72, 1.82, 0], [k > 0 ? -.72 : .72, 1.82, 0], toit);
      u.boite(-.6, 1.45, -.02, .6, 1.8, .02, bois); }, Math.PI / 2);
  }
  function tuteurs(s, lat) { // les trois piquets jaunes autour d'un jeune arbre
    auBord(s, lat, HT, (A) => { const u = A.uni, j = teinte("#f2c02e"); for (let i = 0; i < 3; i++) { const a = (i * TAU) / 3 + .4, x = Math.cos(a) * .38, z = Math.sin(a) * .38; u.cyl(x, 0, z, .03, .028, 1.85, 5, j); u.tige([x, 1.2, z], [x * .2, 1.2, z * .2], .012, 3, teinte("#3a3d42")); } });
  }
  function coinBriand(s, lat) { // au coin de la rue Briand : le poteau avec les deux plaques, le « cédez aux piétons » pis le 20 km/h
    const plaque = (txt) => Enseignes.unique("rue" + txt, 300, 60, (g, w, h) => { g.fillStyle = ENCRE; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.fillRect(4, 4, w - 8, h - 8); g.fillStyle = "#e8322c"; g.fillRect(4, 4, w - 8, 8); texteAjuste(g, txt, w / 2, 35, w - 24, 36, { col: ENCRE }); });
    const cede = Enseignes.unique("cedePietons", 96, 150, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.strokeStyle = "#1d1e21"; g.lineWidth = 4; g.strokeRect(3, 3, w - 6, h - 6);
      g.strokeStyle = "#e8322c"; g.lineWidth = 7; g.beginPath(); g.moveTo(14, 16); g.lineTo(w - 14, 16); g.lineTo(w / 2, 72); g.closePath(); g.stroke();
      g.fillStyle = "#1d1e21"; g.beginPath(); g.arc(w / 2 + 6, 86, 7, 0, TAU); g.fill(); g.lineWidth = 6; g.strokeStyle = "#1d1e21"; g.beginPath(); g.moveTo(w / 2 + 4, 94); g.lineTo(w / 2 - 2, 118); g.lineTo(w / 2 - 12, 138); g.moveTo(w / 2 - 2, 118); g.lineTo(w / 2 + 10, 138); g.moveTo(w / 2 - 14, 104); g.lineTo(w / 2 + 16, 108); g.stroke(); });
    const vingt = Enseignes.unique("max20", 90, 110, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.strokeStyle = "#1d1e21"; g.lineWidth = 4; g.strokeRect(3, 3, w - 6, h - 6); texteAjuste(g, "20", w / 2, h * .58, w - 22, h * .55, { col: "#1d1e21" }); g.lineWidth = 3; g.strokeRect(10, 24, w - 20, h - 34); });
    const p = Trajet.point(s, lat), A = atelier(s);
    dans(A, p.x, HT, p.z, p.cap + Math.PI, () => {
      A.uni.cyl(0, 0, 0, .05, .05, 3.5, 6, N);
      const uvB = plaque("BRIAND"), uvD = plaque("DE BIENCOURT");
      A.ens.panneau(-.05, 3.15, .06, 1.6, .32, BLANC, uvB); A.ens.empile(0, 0, 0, Math.PI); A.ens.panneau(-1.55, 3.15, .06, 1.6, .32, BLANC, uvB); A.ens.depile();
      A.ens.empile(0, 0, 0, Math.PI / 2); A.ens.panneau(-.05, 2.78, .06, 1.9, .32, BLANC, uvD); A.ens.empile(0, 0, 0, Math.PI); A.ens.panneau(-1.85, 2.78, .06, 1.9, .32, BLANC, uvD); A.ens.depile(); A.ens.depile();
      A.ens.empile(0, 0, 0, -Math.PI / 2); A.ens.panneau(-.3, 1.75, .07, .6, .9, BLANC, cede); A.ens.panneau(-.28, 1.02, .07, .56, .68, BLANC, vingt); A.ens.depile();
    });
    poteau(s, lat, .14);
  }
  // ---------------------------------------------------- la petite place de la caisse
  function placeCaisse(R) {
    // Au nord de la caisse : un muret de blocs de béton avec un garde-corps noir, des arbustes devant, le stationnement en arrière.
    const n0 = 155.6, n1 = 162.8, l = -12.95, bl = teinte("#c9c6c0");
    auBord((n0 + n1) / 2, l, HT, (A) => {
      const u = A.uni, h = (n1 - n0) / 2; u.boite(-h, 0, -.2, h, .55, .2, bl, { haut: teinte("#dedbd5") });
      for (let x = -h; x < h - .05; x += .4) u.boite(x + .01, .02, .2, x + .38, .27, .21, fonce(bl, .92));
      for (let i = 0, n = Math.round(2 * h / 1.2); i <= n; i++) { const x = -h + .05 + (i * (2 * h - .1)) / n; u.boite(x - .025, .55, -.03, x + .025, 1.5, .03, N); }
      u.boite(-h, 1.46, -.04, h, 1.52, .04, N); u.boite(-h, .93, -.02, h, .96, .02, N);
      // devant le muret, au bord du trottoir : la bande de cailloux blancs dans sa bordure de béton (photo d'août 2024)
      const bord = teinte("#cbc8c1"); u.boite(-h, 0, .2, h, .1, .3, bord); u.boite(-h, 0, .78, h, .1, .88, bord); u.boite(-h, 0, .3, -h + .1, .1, .78, bord); u.boite(h - .1, 0, .3, h, .1, .78, bord);
      u.boite(-h + .1, 0, .3, h - .1, .07, .78, teinte("#e2ded6"));
      const Rc = hasard(17); for (let i = 0; i < 70; i++) { const x = -h + .15 + Rc() * (2 * h - .3), z = .34 + Rc() * .4, k = .02 + Rc() * .025; u.boite(x - k, .06, z - k, x + k, .07 + k, z + k, teinte(Rc() < .5 ? "#f2efe8" : "#d6d1c7")); }
    });
    // les arbustes, en arrière du muret (photo d'août 2024)
    for (let i = 0; i < 5; i++) { const s = n0 + .9 + i * 1.45, p = P(s, l - .85); plante3D(p[0], HT + .03, p[2], PLANTES.arbuste(.62 + R() * .14, .58), R); } // de vrais arbustes (pas des boules)
    solide(n0, l, n1, l);
    const sc = signesCaisse(), uv = sc.banniere;
    auBord(n1 - .35, -12.45, HT, (A) => { // le poteau noir, la boîte d'enseigne (des deux bords) pis le « 6000 » en dessous
      // plus haute que les fenêtres du deuxième (photo d'août 2024) : poteau de 4 m, le « 6000 » juste en dessous de la boîte
      const u = A.uni; u.boite(-.1, 0, -.1, .1, 4.0, .1, N);
      u.boite(-.08, 4.0, -.62, .08, 7.7, .62, teinte("#1d9a4f"));
      A.ens.empile(0, 0, 0, Math.PI / 2); A.ens.panneau(-.58, 4.04, .09, 1.16, 3.62, BLANC, uv); A.ens.panneau(-.24, 3.62, .13, .48, .22, BLANC, sc.numero); A.ens.depile();
      A.ens.empile(0, 0, 0, -Math.PI / 2); A.ens.panneau(-.58, 4.04, .09, 1.16, 3.62, BLANC, uv); A.ens.panneau(-.24, 3.62, .13, .48, .22, BLANC, sc.numero); A.ens.depile();
      u.boite(-.12, 3.55, -.26, .12, 3.92, .26, N);
    });
    poteau(n1 - .35, -12.45, .12);
    banc(172.7, -8.95); banc(176.5, -8.95); // devant le mur-rideau vert, pas devant la descente (photo)
    auto(158.4, -18.6, "#f4f5f7", "vus", false);
  }
  // Le cône orange de Québec : grand baril, deux bandes blanches, base de caoutchouc noire.
  function coneQc(u) {
    const o = teinte("#ff6a1a"), b = teinte("#f4f4ef");
    u.boite(-.27, 0, -.27, .27, .07, .27, teinte("#1d1e24")); u.boite(-.22, .07, -.22, .22, .1, .22, teinte("#2a2b33"));
    u.cyl(0, .1, 0, .2, .18, .27, 10, o); u.cyl(0, .37, 0, .18, .165, .13, 10, b); u.cyl(0, .5, 0, .165, .15, .2, 10, o); u.cyl(0, .7, 0, .15, .135, .12, 10, b); u.cyl(0, .82, 0, .135, .11, .22, 10, o); u.cyl(0, 1.04, 0, .1, .07, .05, 10, o);
  }
  function rangCones(s0, s1, lat, y, mur = true) {
    const n = Math.max(2, Math.round((s1 - s0) / 1.35) + 1);
    for (let i = 0; i < n; i++) { const s = melange(s0, s1, i / (n - 1)); auBord(s, lat, y, (A) => coneQc(A.uni)); }
    if (mur) solide(s0 - .3, lat, s1 + .3, lat);
  }
  function poubelleNoire(s, lat) { auBord(s, lat, HT, (A) => { const u = A.uni, n = teinte("#2a2c33"); u.cyl(0, 0, 0, .28, .3, .92, 12, n); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; u.boite(Math.cos(a) * .29 - .02, .08, Math.sin(a) * .29 - .02, Math.cos(a) * .29 + .02, .88, Math.sin(a) * .29 + .02, teinte("#3b3e47")); } u.cyl(0, .92, 0, .32, .3, .08, 12, n); }); poteau(s, lat, .33); }
  function poubelleBois(s, lat) { auBord(s, lat, HT, (A) => { const u = A.uni, b = teinte("#8a5a38"), bc = teinte("#a8724c"); u.cyl(0, 0, 0, .3, .3, .95, 14, teinte("#4a3020")); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; u.boite(Math.cos(a) * .31 - .035, .02, Math.sin(a) * .31 - .035, Math.cos(a) * .31 + .035, .93, Math.sin(a) * .31 + .035, i % 2 ? b : bc); } u.cyl(0, .93, 0, .34, .33, .06, 14, teinte("#2b2d35")); }); poteau(s, lat, .35); }
  function borneRecharge(s, lat) { auBord(s, lat, HT, (A) => { const u = A.uni; u.boite(-.17, 0, -.12, .17, 1.5, .12, teinte("#1f6fd0"), { haut: teinte("#d9ecff") }); u.boite(-.12, .9, .12, .12, 1.25, .14, teinte("#e9f4ff")); u.tige([.17, 1.1, 0], [.45, .5, .25], .03, 5, N); u.tige([.45, .5, .25], [.2, .15, .3], .03, 5, N); }); poteau(s, lat, .22); }
  function lanterne(s, lat) { auBord(s, lat, HT, (A) => { const u = A.uni; u.cyl(0, 0, 0, .14, .09, .5, 8, N); u.cyl(0, .5, 0, .06, .05, 3.6, 8, N); u.cyl(0, 4.05, 0, .16, .24, .55, 6, N); u.cyl(0, 4.12, 0, .13, .2, .42, 6, teinte("#fff3c2")); u.cyl(0, 4.6, 0, .26, .03, .3, 6, N); }); poteau(s, lat, .15); }
  // L'abribus STM de Jolicoeur, devant le Green Stop : poteau d'inox au bout ouest, verre, toit plat, banc de métal.
  function abribusJoli(s,lat) {
    abriVitre(s,lat,true);
  }
  function arretJoli(s, lat, num) { // le poteau de l'arrêt de la 37, sur Jolicoeur
    auBord(s, lat, HT, (A) => { const u = A.uni; u.cyl(0, 0, 0, .06, .06, 3.1, 6, N); const uv = Enseignes.unique("arret" + num, 120, 160, (g, w, h) => { g.fillStyle = ENCRE; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.fillRect(5, 5, w - 10, h - 10); g.fillStyle = "#1c9be6"; g.fillRect(5, 5, w - 10, 62); texteAjuste(g, "STM", w / 2, 36, w - 30, 40, { col: "#fff", gras: "700" }); texteAjuste(g, num, w / 2, 112, w - 26, 70, { col: ENCRE, gras: "700" }); });
      for (const r of [0, Math.PI]) { A.ens.empile(0, 2.15, 0, r); A.ens.panneau(-.36, 0, .04, .72, .96, BLANC, uv); A.ens.depile(); } }, Math.PI / 2);
    poteau(s, lat, .15);
  }
  function corridorScolaire(s, lat) {
    const uv = Enseignes.unique("corridor", 300, 90, (g, w, h) => { g.fillStyle = ENCRE; rond(g, 0, 0, w, h, 40); g.fill(); g.fillStyle = "#e8e43a"; rond(g, 5, 5, w - 10, h - 10, 36); g.fill(); texteAjuste(g, "Corridor scolaire", w / 2, h / 2 + 2, w - 40, 40, { col: ENCRE, gras: "700" }); });
    auBord(s, lat, HT, (A) => { A.ens.empile(0, 0, .1, Math.PI / 2); A.ens.panneau(-.62, 2.7, .02, 1.24, .37, BLANC, uv); A.ens.depile(); A.ens.empile(0, 0, -.1, -Math.PI / 2); A.ens.panneau(-.62, 2.7, .02, 1.24, .37, BLANC, uv); A.ens.depile(); });
  }
  function bacBrun(s, lat) { bac(s, lat, teinte("#6e4a2c"), teinte("#5a3a22")); }
  // L'avancée de trottoir plantée devant le 6211 : arbustes, hortensias, potelets noirs pis une corde jaune.
  function avancee6211(s0, s1, R) {
    const L = s1 - s0, bord = teinte("#e6dac4");
    auBord((s0 + s1) / 2, 5.4, 0, (A) => {
      const u = A.uni, h = L / 2; u.boite(-h, 0, -1.1, h, HT + .02, 1.1, bord, { haut: mele(bord, BLANC, .3) }); u.boite(-h + .14, HT, -.96, h - .14, HT + .06, .96, teinte("#6e5037"));
      // (les arbustes fleuris : de vraies plantes, plantées en dessous, en dehors du repère)
    });
    { const h = L / 2, sc = (s0 + s1) / 2; for (let x = -h + .5; x < h - .3; x += .85) for (const z of [-.5, .35]) { const t = .55 + R() * .45, xx = x + (R() - .5) * .3, [ps, pl] = versMonde(sc, 5.4, xx, z), q = P(ps, pl, HT + .06); plante3D(q[0], q[1], q[2], R() < .6 ? PLANTES.fleurs(.5 + t * .1) : PLANTES.arbuste(.5, .35 + t * .35), R); } } // déc. 2026, Éric : « ce genre de buisson doit être de qualité, comme les feuilles d'arbres »
    carre(s0, s1, 4.3, 6.5);
    let prev = null; for (let s = s0 + .2; s <= s1 - .1; s += (s1 - s0 - .3) / 5) { auBord(s, 6.62, HT, (A) => { A.uni.cyl(0, 0, 0, .07, .06, .85, 8, N); A.uni.boule(0, .86, 0, .07, .05, .07, N); }); const p = P(s, 6.62, HT + .72); if (prev) fil(prev, p, .12, .02); prev = p; }
  }
  // Plate-bande dans une avancée de trottoir : bordure de béton, paillis, vivaces avec des fleurs roses (photos du Green Stop).
  function platebande(s0, s1, c, l0, l1, R) {
    const L = s1 - s0, w = l1 - l0, bord = teinte("#d6d0c4"), paillis = teinte("#7a5a3e");
    auBord((s0 + s1) / 2, c * (l0 + l1) / 2, 0, (A) => {
      const u = A.uni, h = L / 2, d = w / 2; u.boite(-h, 0, -d, h, HT + .06, d, bord, { haut: mele(bord, BLANC, .25) }); u.boite(-h + .12, HT, -d + .12, h - .12, HT + .08, d - .12, paillis);
      for (let x = -h + .5; x < h - .35; x += .62) for (let z = -d + .45; z < d - .3; z += .7) {
        if (R() < .22) continue; const t = .35 + R() * .4, xx = x + (R() - .5) * .3, zz = z + (R() - .5) * .3, [ps, pl] = versMonde((s0 + s1) / 2, c * (l0 + l1) / 2, xx, zz), q = P(ps, pl, HT + .08);
        plante3D(q[0], q[1], q[2], R() < .4 ? PLANTES.fleurs(.28 + t * .2) : PLANTES.arbuste(.3 + R() * .12, .25 + t * .45), R); // (des vivaces fleuries pis des arbustes, en vraies feuilles)
      }
    });
    carre(s0, s1, c > 0 ? l0 : -l1, c > 0 ? l1 : -l0);
  }
  // Plate-bande à ras le trottoir dans une avancée (Monk Café, août 2024) : paillis brun, touffes de graminées hautes pis vivaces basses,
  // pas de bordure haute (le trottoir fait le tour). L'arbre de la Ville qui pousse dedans a pas de carré d'arbre (LITS).
  const LITS = [];
  function litAvancee(s0, s1, c, l0, l1, R) {
    LITS.push([s0, s1, c > 0 ? l0 : -l1, c > 0 ? l1 : -l0]);
    const L = s1 - s0, w = l1 - l0, paillis = teinte("#6b4c34");
    auBord((s0 + s1) / 2, c * (l0 + l1) / 2, 0, (A) => {
      const u = A.uni, h = L / 2, d = w / 2; u.boite(-h, HT - .02, -d, h, HT + .025, d, paillis, { haut: teinte("#7a5a3e") });
      for (let x = -h + .35; x < h - .3; x += .55) for (let z = -d + .35; z < d - .3; z += .6) {
        if (R() < .18) continue; const xx = x + (R() - .5) * .3, zz = z + (R() - .5) * .3;
        const [ps, pl] = versMonde((s0 + s1) / 2, c * (l0 + l1) / 2, xx, zz), q = P(ps, pl, HT + .03);
        plante3D(q[0], q[1], q[2], R() < .62 ? PLANTES.graminee(.7 + R() * .55) : PLANTES.arbuste(.3 + R() * .1, .3), R);
      }
    });
  }
  // Banc de métal gris à lattes foncées, sans dossier (au bout nord de l'avancée du Green Stop).
  function bancMetal(s, lat) { auBord(s, lat, HT, (A) => { const u = A.uni, g = teinte("#8e9398"), f = teinte("#3a3d42"); for (const x of [-.8, .72]) u.boite(x, 0, -.24, x + .08, .44, .24, g); u.boite(-.86, .42, -.27, .86, .46, .27, g); for (let z = -.24; z < .25; z += .12) u.boite(-.86, .46, z, .86, .5, z + .08, f); }); carre(s - .9, s + .9, lat - .3, lat + .3); }
  function coinsJolicoeur(R) {
    // devant le Green Stop : l'avancée de trottoir avec sa plate-bande pis ses deux jeunes arbres, le banc de métal au bout nord
    platebande(306.4, 320.8, -1, 4.45, 7.3, R); bancMetal(305.9, -5.3); potelet(313.6, -4.6);
    // nord-est (Green Stop) : gros pot, potelet, lanterne; sur Jolicoeur l'arrêt de la 37, la poubelle noire pis l'abribus
    jardiniere(321.6, -5.6, R); potelet(321.4, -7.2); lanterne(322.2, -9.6); // (le gros pot : sur l'avancée, au bout du passage, août 2024)
    arretJoli(324.1, -14.2, "37"); poubelleNoire(324.0, -15.6); abribusJoli(322.95, -19.2);
    // sud-est (Moods) : gros pot au coin
    jardiniere(342.3, -5.5, R); // (sur la nouvelle avancée du Moods, août 2024)
    // nord-ouest (Singh Horton) : borne-fontaine, poubelle noire, potelets le long de Jolicoeur
    // les bornes-fontaines des images : coin de Jolicoeur, coin de De Biencourt, devant la caserne, pis celle du Monk Café : sur l'AVANCÉE de
    // trottoir, au bout sud de la terrasse (Street View, août 2024, deux images) — avant, elle était dans l'entrée de la rue du parc
    for (const [s, l] of BORNES_IMAGES) borneFontaine(s, l); poubelleNoire(320.5, 8.5);
    auBord(242.05, -7.0, HT, (A) => A.uni.cyl(0, 0, 0, .045, .04, 1.45, 8, teinte("#e8c21e"))); // le piquet jaune à côté de la borne de la biblio (Street View août 2024)
    for (const l of [13.3, 14.8, 16.3]) potelet(324.95, l); // les potelets noirs au bord du carré de plantes, côté Jolicoeur (ils étaient tombés dans le commentaire)
    // sud-ouest (Subway) : gros pot, bac brun, les trois globes sur le poteau des feux, le panneau « Corridor scolaire »
    jardiniere(339.4, 8.9, R); bacBrun(340.7, 9.9); lampadaire(341, 7.15); corridorScolaire(341, 7.15);
    avancee6211(349.4, 357.8, R);
  }
  // Devant le parc : pas de stationnement; une bande de grandes graminées le long de la bordure, le trottoir plus large.
  function bordParc(R) {
    for (const [s0, s1] of [[471.5, 499], [501.5, 536.5]]) {
      const L = s1 - s0;
      auBord((s0 + s1) / 2, -7.6, HT, (A) => {
        const u = A.uni, h = L / 2; u.boite(-h, 0, -.9, h, .06, .9, teinte("#6e5037"));
        for (let x = -h + .3; x < h - .2; x += .45) for (const z of [-.5, 0, .5]) { const t = 1.1 + R() * .6, xx = x + (R() - .5) * .25, zz = z + (R() - .5) * .2, [ps, pl] = versMonde((s0 + s1) / 2, -7.6, xx, zz), q = P(ps, pl, HT + .06);
          if (ps < 482) { if ((Math.round(x / .45) + Math.round(z * 2)) % 2 === 0) plante3D(q[0], q[1], q[2], PLANTES.hosta(.42 + R() * .12), R); } // les hostas du coin du parc
          else plante3D(q[0], q[1], q[2], PLANTES.graminee(t), R); }
      });
      carre(s0, s1, -8.5, -6.7);
    }
  }
  // ---------------------------------------------------- les ruelles  // ---------------------------------------------------- les ruelles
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
      const x0 = gw / 2 + .2; if (x0 + 1.2 < L / 2) { u.boite(x0, 0, .05, x0 + 1.2, .45, .45, teinte("#a8724c")); for (let k = 0; k < 3; k++) { const [ps, pl] = versMonde((s0 + s1) / 2, lat, x0 + .25 + k * .35, .25), q = P(ps, pl, .47); plante3D(q[0], q[1], q[2], k === 1 ? PLANTES.arbuste(.22, .2) : PLANTES.fleurs(.2), R); } } // les fleurs du bac : de vraies plantes (déc. 2026, Éric : « de qualité, comme les feuilles d'arbres »)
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
    rangCones(g0 + .35, g1 - .35, c * G, 0, false);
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
  // Agence de mobilité durable et Ville de Montréal. Coordonnées projetées sur Monk.
  // Une entrée par support. Les places doubles conservent leurs deux identifiants.
  const placesMonk = [[-90.3,-9.26,"SQ117","SQ118"],[-77.8,-9.28,"SQ119","SQ120"],[-65.3,-9.31,"SQ121"],[-59.05,-9.32,"SQ122","SQ123"],[-46.54,-9.19,"SQ124"],[-30.22,-6.97,"SQ128"],[-116.46,6.6,"SQ135","SQ136"],[-103.05,6.6,"SQ137","SQ138"],[-89.63,6.59,"SQ139","SQ140"],[-76.24,10.28,"SQ141","SQ142"],[-62.52,9.49,"SQ143","SQ144"],[-49.16,9.73,"SQ145","SQ146"],[49.3,-7.12,"SQ163"],[63,-7.17,"SQ164","SQ165"],[89.82,-9.37,"SQ169","SQ170"],[133.57,-6.51,"SQ177"],[141.64,-6.53,"SQ178"],[168.18,-9.52,"SQ181","SQ182"],[181.29,-9.5,"SQ183","SQ184"],[192.87,-9.48,"SQ185"],[196.83,-9.47,"SQ186"],[204.45,-9.46,"SQ187"],[210.24,-9.45,"SQ188"],[256.22,-6.92,"SQ196"],[289.87,-9.54,"SQ201"],[303.26,-6.9,"SQ204"],[25.67,6.63,"SQ211"],[32.32,6.61,"SQ212"],[49.93,6.63,"SQ215","SQ216"],[63.32,6.62,"SQ217","SQ218"],[76.72,6.62,"SQ219","SQ220"],[140.9,9,"SQ230","SQ231"],[153.65,9.4,"SQ232","SQ233"],[163.71,9.36,"SQ234"],[171.03,9.38,"SQ235"],[180.48,9.58,"SQ236","SQ237"],[193.89,9.67,"SQ238","SQ239"],[247.55,9.7,"SQ247","SQ248"],[261.27,9.59,"SQ249","SQ250"],[271.02,9.52,"SQ251"],[278.83,9.44,"SQ252"],[284.72,9.4,"SQ253"],[287.97,9.19,"SQ254"],[374.64,-9.8,"SQ268"],[382.79,-9.7,"SQ269"],[391.32,-9.69,"SQ270","SQ271"],[404.43,-9.37,"SQ272","SQ273"],[417.99,-9.69,"SQ274","SQ275"],[438.09,-6.77,"SQ278","SQ279"],[565.41,-6.79,"SQ297"],[571.31,-6.79,"SQ298"],[599.86,-9.01,"SQ303"],[607.78,-9,"SQ304"],[615.1,-8.99,"SQ305","SQ306"],[631.24,-6.84,"SQ309"],[360.66,7.01,"SQ317"],[379.89,8.76,"SQ320","SQ321"],[387.43,9.08,"SQ322"],[399.5,9.05,"SQ323","SQ324"],[409.73,9,"SQ325"],[417.03,8.98,"SQ326","SQ327"],[429.02,6.71,"SQ328","SQ329"],[466,6.69,"SQ335","SQ336"],[482.38,8.87,"SQ339"],[492.99,8.84,"SQ340","SQ341"],[506.86,8.81,"SQ342","SQ343"],[515.8,8.78,"SQ344"],[524.11,8.77,"SQ345"],[529.29,8.74,"SQ346"],[533.68,8.73,"SQ347"],[545.44,7.05,"SQ348"],[557.61,8.72,"SQ351"],[566.36,8.71,"SQ352"],[577.46,8.69,"SQ353","SQ354"],[585.51,8.69,"SQ355"],[592.77,8.68,"SQ356"],[603.26,8.8,"SQ357","SQ358"],[612.23,8.68,"SQ359"],[621.18,8.73,"SQ360"]];
  const bornesMonk = [[-25.54,-6.76,"11838"],[-109.8,6.83,"11839"],[26.04,6.85,"11841"],[259,-6.71,"11842"],[196.27,7.02,"11843"],[396.38,-6.97,"11844"],[423.73,7.07,"11845"],[572.44,-6.6,"11846"],[564.19,6.99,"11847"],[126.59,-6.26,"11908"]];
  const supportsMonk = [[-40.2,-6.58,"82820",["SB-VX-A",0]],[125.69,7.17,"82842",["AD-TT",3]],[502.69,7.39,"82871",["SB-MU-A",0]],[80.89,-6.89,"150139",["SD-TT",2],["SB-VX",3],["PV-JC",3]],[22.41,6.83,"250140",["R-TD",2],["PX-PH",0]],[28.53,6.75,"250141",["SB-MU-A",0],["R-TD",3]],[570.89,-6.98,"250144",["R-TD",3]],[228.35,6.84,"150618",["AD-TU",0]],[471.77,-7.01,"82868",["AD-TT",0]],[596.52,-8.67,"82874",["SS-JS",2],["PX-PL",0]],[273.89,-7.04,"262625",["RD-TB",2],["PX-PH",0]],[546.6,6.96,"267573",["AD-TT",2]],[-129.04,-6.78,"82817",["AD-TT",2]],[65.33,-6.72,"82834",["SD-TT",3],["SB-VX-A",2]],[67.19,6.64,"82835",["SB-MU-A",0]],[113.37,7.22,"82841",["AD-TT",2],["SD-TT",3]],[372.29,7.53,"82863",["SB-MU-A",0]],[441.18,-6.96,"82867",["SB-VX-A",0]],[615.5,-6.55,"82880",["SB-VX-A",0]],[-25.56,-7.35,"82823",["R-TD",2],["PX-PH",0]],[537.19,-7.05,"148383",["AD-TT",0]],[253.57,7.15,"254147",["PD-DT",3],["PX-JD",0]],[185.98,-9.43,"298853",["PV-QG",3],["PX-PH",0]],[255.64,7.13,"82857",["SB-MU-A",0]],[563.86,6.93,"82878",["SB-MU-A",0]],[556.93,7.03,"267574",["AD-TT",3]],[201.17,-9.44,"298852",["PV-QG",2],["PX-PH",0]],[94.55,-7.64,"82837",["AD-TT",3],["PV-JC",2]],[241.75,6.6,"165319",["AD-TU",3],["PD-DT",2],["PX-JD",0]],[200.73,7.35,"165320",["AD-TU",2],["SB-MU-A",0]],[254.18,-6.85,"250142",["R-TD",3],["R-VA",2]],[300.27,-7.05,"254148",["PD-JJ",3]],[-97.07,-6.79,"82818",["BUS",2],["SB-VX-A",0]],[86.64,7.01,"82836",["SD-TT",2]],[261.9,-6.9,"250143",["R-TD",2],["PX-PH",0],["RD-TB",3]],[577.94,-7.13,"250145",["R-TD",2],["PX-PH",0]],[-31.84,-7.05,"250139",["R-TD",3]],[560.18,-6.92,"82875",["SB-VX-A",0]],[-93.41,7.13,"82816",["SB-MU-A",0]],[256.02,-6.85,"82852",["SB-VX-A",0]],[-45.83,-6.62,"166869",["SD-TT",3]],[306.45,-6.85,"254190",["PD-JJ",2],["PX-PH",0]],[458.87,7.01,"267571",["AD-TT",3]],[211.09,-6.56,"82846",["AD-TU",3]],[504.48,-6.78,"82869",["AD-TT",0]],[447.51,6.92,"82872",["AD-TT",2]],[-153.85,-6.86,"60097",["AD-TT",3],["SB-VX-A",0]],[245,-6.94,"316333",["AD-TU",2],["R-VA",3]],[-11.47,6.91,"82826",["BUS",0]],[300.09,7.53,"82855",["BUS",2]],[653.59,8.11,"82883",["BUS",0]],[339,10.39,"125252",["BUS",0]],[372.32,-6.94,"82864",["BUS",2]],[-39.94,7.16,"311396",["BUS",2]],[629.9,7.64,"82884",["BUS",2]]];
  const libellesMonk = {"SB-VX-A":"\\P 7h-8h MARDI VENDREDI 1 AVRIL AU 1 DEC","AD-TT":"\\A EN TOUT TEMPS","SB-MU-A":"\\P 7h-8h LUNDI JEUDI 1 AVRIL AU 1 DEC","SD-TT":"\\P EN TOUT TEMPS","PV-JC":"P 15 min 09h-18h LUN. AU VEN.","R-TD":"\\P EXCEPTE HANDICAPES (PICTO)","AD-TU":"\\A POMPIER URGENCE","SS-JS":"\\P 9h30-18h LUN A SAM","RD-TB":"\\P EXCEPTE PICTOGRAMME VOITURE ELECTRIQUE - EN RECHARGE","PD-DT":"P 15 min","PV-QG":"P 15 MIN   7h-9h30 ET 15h-18h  LUN A VEN  GARDERIE SEULEMENT","R-VA":"\\P EXCEPTE VEHICULES DE LA VILLE","PD-JJ":"P 15 min.  7h - 18h","SB-VX":"\\P 07h-08h MAR. VEN. 1 MARS AU 1 DEC.","BUS":"Arrêt d'autobus","PX-PH":"PANONCEAU EXCEPTE PERIODE INTERDITE","PX-PL":"PANONCEAU LIVRAISON SEULEMENT","PX-JD":"PANONCEAU 9h-19h"};
  // Une feuille indépendante pour garder les numéros hors des vitrines et des commerces.
  const atlasMonk = Object.assign(Object.create(Enseignes), { W:1024, H:1024, cache:new Map() });
  function stationnementMonk() {

    const gris=teinte("#868d93"), bleu=teinte("#174a94");
    function installer(s,lat,r,dessiner) {
      const cote=Math.sign(lat);
      const l=cote*Math.max(Math.abs(lat),bordure(cote,s)+r+.04);
      auBord(s,l,HT,dessiner);
      poteau(s,l,r);
    }
    function plaque(A,x,y,w,h,uv) {
      A.uni.boite(x-w/2,y,.045,x+w/2,y+h,.07,gris);
      A.panneauxMonk.panneau(x-w/2,y,.075,w,h,BLANC,uv);
    }
    for(const [s,l,...ids] of placesMonk) installer(s,l,.065,A=>{
      A.uni.cyl(0,0,0,.052,.046,1.46,6,N);
      ids.forEach((id,i)=>{
        const uv=atlasMonk.unique("place-"+id,50,40,(g)=>{
          g.scale(.625,.625);const w=80,h=64;
          g.fillStyle="#164384";g.fillRect(0,0,w,h);
          texteAjuste(g,"P",40,19,64,34,{gras:"700",col:"#fff"});
          texteAjuste(g,id,40,49,73,23,{gras:"700",col:"#fff"});
        });
        plaque(A,(i-(ids.length-1)/2)*.31,1.24,.31,.25,uv);
      });
    });
    for(const [s,l,id] of bornesMonk) installer(s,l,.26,A=>{
      A.uni.boite(-.215,0,-.17,.215,1.66,.17,N);
      A.uni.boite(-.235,1.66,-.18,.235,1.81,.18,bleu);
      const uv=atlasMonk.unique("borne-"+id,64,144,(g)=>{
        g.scale(2/3,2/3);const w=96,h=216;
        g.fillStyle="#313942";g.fillRect(0,0,w,h);
        g.fillStyle="#144998";g.fillRect(0,0,w,53);
        texteAjuste(g,"P",48,26,76,47,{gras:"700",col:"#fff"});
        g.fillStyle="#a6d1db";g.fillRect(10,63,76,44);
        g.fillStyle="#dadfe5";for(let i=0;i<12;i++)g.fillRect(17+i%3*22,118+Math.floor(i/3)*13,16,9);
        g.fillStyle="#0e1720";g.fillRect(12,176,72,7);
        texteAjuste(g,id,48,199,78,17,{col:"#fff"});
      });
      A.panneauxMonk.panneau(-.2,.89,.185,.4,.9,BLANC,uv);
    });
    for(const [s,l,id,...liste] of supportsMonk) installer(s,l,.055,A=>{
      A.uni.cyl(0,0,0,.041,.037,1.95+.5*liste.length,6,gris);
      liste.forEach(([code,fleche],i)=>{
        const uv=atlasMonk.unique("rpa-"+code+"-"+fleche,72,96,(g)=>{
          g.scale(.75,.75);const w=96,h=128;
          const t=libellesMonk[code],bus=code==="BUS",interdit=t.startsWith("\\"),supp=code.startsWith("PX-");
          const col=bus?"#145195":interdit?"#c71c2b":"#117047";
          g.fillStyle="#fff";g.fillRect(0,0,w,h);g.lineWidth=3;g.strokeStyle=col;g.strokeRect(3,3,w-6,h-6);
          if(!supp)texteAjuste(g,bus?"BUS":t.startsWith("\\A")?"A":"P",48,28,79,41,{col,gras:"700"});
          if(interdit){g.beginPath();g.arc(48,28,22,0,TAU);g.moveTo(32,12);g.lineTo(64,44);g.stroke()}
          const lignes=[];
          for(const mot of t.replace(/^\\?[PA] /,"").replace("PANONCEAU ","").split(/ +/)){
            if(!lignes.length||lignes.at(-1).length+mot.length>15)lignes.push(mot);
            else lignes[lignes.length-1]+=" "+mot;
          }
          const pas=Math.min(18,52/lignes.length);
          lignes.forEach((v,j)=>texteAjuste(g,v,48,54+(j+.5)*pas,84,pas,{col:"#161a1f",gras:"700"}));
          if(fleche===2||fleche===3)texteAjuste(g,fleche===2?"←":"→",48,114,74,22,{col:"#171c20"});
        });
        plaque(A,0,1.95+.5*(liste.length-1-i),.36,.48,uv);
      });
    });
  }

  function cloture(s0, s1, lat, col = N) { const n = Math.ceil((s1 - s0) / 6); for (let i = 0; i < n; i++) { const a = melange(s0, s1, i / n), b = melange(s0, s1, (i + 1) / n), p = P(a, lat, HT), q = P(b, lat, HT), L = b - a; ch.f("grille", a).quad(p, q, [q[0], HT + 1, q[2]], [p[0], HT + 1, p[2]], col, [0, 0, L, 1]); } solide(s0, lat, s1, lat); }
  // Les fameux « RUE BARRÉE » : ils ferment les rues de côté.
  // Clôture de bois entre deux bâtisses, pour pas se ramasser dans les cours
  function palissade(s0, s1, lat) {
    const R = hasard((s0 * 10) | 0), n = Math.max(3, Math.round((s1 - s0) / .3)), p = (s1 - s0) / n, b = teinte(["#d39a62", "#c98a58", "#8fb7a6", "#d8c2a0"][(R() * 4) | 0]);
    auBord((s0 + s1) / 2, lat, HT, (A) => { const u = A.uni, L = s1 - s0; for (const y of [.35, 1.35]) u.boite(-L / 2, y, -.12, L / 2, y + .12, -.04, fonce(b, .7)); for (let i = 0; i < n; i++) { const x = -L / 2 + i * p, h = 1.75 + R() * .12; u.boite(x + .015, -.15, -.04, x + p - .015, h, .05, fonce(b, .9 + R() * .16)); } });
    solide(s0 - .6, lat, s1 + .6, lat);
  }
  // Deux faces lisibles : le devant (face à +z) pis le derrière, avec le dessin remis à l'endroit pour celui qui le regarde de dos.
  function deuxFaces(q, x, y, z, w, h, uv, dos = true) {
    q.panneau(x, y, z, w, h, BLANC, uv);
    if (dos) q.quad([x + w, y, -z], [x, y, -z], [x, y + h, -z], [x + w, y + h, -z], BLANC, uv);
  }
  // Chevalet comme sur les photos : pattes en A orange, planche à rayures obliques orange pis blanches,
  // pis la pancarte carrée orange « RUE BARRÉE » vissée par-dessus. Les lettres se lisent du bon sens des deux bords.
  function treteau(A, panneau) {
    const uvR = uvRayures || (uvRayures = Enseignes.dessine(256, 40, (g, w, h) => {
      g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.fillStyle = "#ff6a10";
      for (let x = -h; x < w + h; x += 44) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 22, h); g.lineTo(x + 22 + h, 0); g.lineTo(x + h, 0); g.fill(); }
      g.strokeStyle = ENCRE; g.lineWidth = 3; g.strokeRect(1.5, 1.5, w - 3, h - 3);
    }));
    const uv = uvBarree || (uvBarree = Enseignes.dessine(200, 200, (g, w, h) => {
      g.fillStyle = ENCRE; rond(g, 0, 0, w, h, 16); g.fill(); g.fillStyle = "#ff7a1e"; rond(g, 7, 7, w - 14, h - 14, 11); g.fill();
      g.strokeStyle = ENCRE; g.lineWidth = 4; rond(g, 15, 15, w - 30, h - 30, 7); g.stroke();
      texteAjuste(g, "RUE", w / 2, 70, 150, 64, { col: ENCRE }); texteAjuste(g, "BARRÉE", w / 2, 132, 160, 52, { col: ENCRE });
    }));
    const u = A.uni, o = teinte("#ff7417"), of = fonce(o, .82);
    for (const x of [-1.12, 1.02]) { // les pattes en A, pis le dessus qui tient la planche
      u.tige([x + .05, 0, -.46], [x + .05, 1.06, -.02], .045, 5, of); u.tige([x + .05, 0, .46], [x + .05, 1.06, .02], .045, 5, of);
      u.boite(x - .02, .2, -.36, x + .12, .28, .36, of); u.boite(x - .03, 1.0, -.07, x + .13, 1.1, .07, of);
    }
    u.boite(-1.3, .82, -.035, 1.3, 1.14, .035, o); deuxFaces(A.ens, -1.3, .82, .04, 2.6, .32, uvR); // la planche rayée
    if (panneau) { // la pancarte carrée, sur son petit poteau
      u.boite(-.05, 1.12, -.035, .05, 1.3, .035, of); u.boite(-.4, 1.28, -.03, .4, 2.08, .03, teinte("#d8dbe3"));
      deuxFaces(A.ens, -.39, 1.29, .035, .78, .78, uv);
    }
  }
  // La pancarte orange « DÉTOUR » avec la flèche à gauche, sur son poteau dans une base de caoutchouc noir.
  // Le derrière est en métal gris, sans rien d'écrit (une flèche à l'envers dirait le contraire).
  function panneauDetour(A) {
    const uv = uvDetour || (uvDetour = Enseignes.dessine(200, 200, (g, w, h) => {
      g.fillStyle = ENCRE; rond(g, 0, 0, w, h, 16); g.fill(); g.fillStyle = "#ff7a1e"; rond(g, 7, 7, w - 14, h - 14, 11); g.fill();
      g.strokeStyle = ENCRE; g.lineWidth = 4; rond(g, 15, 15, w - 30, h - 30, 7); g.stroke();
      texteAjuste(g, "DÉTOUR", w / 2, 66, 160, 50, { col: ENCRE });
      g.fillStyle = ENCRE; g.beginPath(); g.moveTo(36, 132); g.lineTo(82, 98); g.lineTo(82, 118); g.lineTo(164, 118); g.lineTo(164, 146); g.lineTo(82, 146); g.lineTo(82, 166); g.closePath(); g.fill();
    }));
    const u = A.uni, n = teinte("#2a2a30"), m = teinte("#c9ccd4");
    u.boite(-.36, 0, -.36, .36, .12, .36, n, { haut: teinte("#3a3a42") }); u.boite(-.16, .12, -.16, .16, .2, .16, n);
    u.boite(-.03, .2, -.03, .03, 1.5, .03, m);
    u.boite(-.45, 1.45, -.02, .45, 2.35, .02, m); A.ens.panneau(-.44, 1.46, .025, .88, .88, BLANC, uv);
  }
  function barree(s, lat, demi) {
    const c = Math.sign(lat), n = Math.max(1, Math.round(demi / 1.6));
    for (let i = 0; i < n; i++) auBord(s + (i - (n - 1) / 2) * 3.1, lat, 0, (A) => treteau(A, i === n >> 1));
    for (const e of [-1, 1]) { const p = P(s + e * (demi + .4), lat - c * .9); cones.push({ x: p[0], z: p[2] }); }
    solide(s - demi - 4, lat, s + demi + 4, lat);
  }
  let uvBarree = null, uvRayures = null, uvDetour = null;

  // Ce qui barre la rue pour de bon (les chevalets, la pancarte DÉTOUR, la terrasse du café dans la rue) : solide pour TOUS les véhicules
  // (le trafic, l'autobus, la police s'arrêtent avant ou passent à côté), pas juste pour le kart. Pas dans GAREES : ça, c'est dessiné comme
  // des chars. Une boîte : le centre, cap = son axe, L = sa longueur sur cet axe, demi = sa demi-largeur.
  const BARRES = [];
  function barre(s, lat, L, demi, tourne = 0, coteRue = false) { const p = Trajet.point(s, lat); BARRES.push({ x: p.x, z: p.z, cap: p.cap + tourne, s, lat, L, demi, barre: true, coteRue }); }
  // Jusqu'où (|lat|) on peut rouler de ce côté-là (c) à la hauteur s, pour un véhicule de demi-longueur F : la bordure (avec les avancées),
  // pis ce qui est installé dans la voie de stationnement (la terrasse du Monk Café), avec 3 m pour s'en écarter doucement avant.
  function libreCote(c, s, F = 0) {
    let l = bordure(c, s);
    for (const b of BARRES) { if (!b.coteRue || Math.sign(b.lat) !== c) continue; const face = Math.abs(b.lat) - b.demi, d = Math.abs(s - b.s) - b.L / 2 - F; if (d < 3) l = Math.min(l, d <= 0 ? face : face + (l - face) * (d / 3)); }
    return l;
  }
  // Autos stationnées (solides)
  const GAREES = [];
  function auto(s, lat, col, type, inverse) { // un char stationné : un vrai modèle (berline, hatchback, VUS, fourgonnette)
    const nom = typeof type === "string" ? type : TYPES_CHARS[((s * 7.3 + Math.abs(lat) * 3.1) | 0) % TYPES_CHARS.length], M = MODELES_AUTO[nom], p = Trajet.point(s, lat);
    GAREES.push({ nom, col, x: p.x, z: p.z, cap: p.cap + (inverse ? Math.PI : 0), s, lat, L: M.L, demi: M.W / 2 }); carre(s - M.L / 2, s + M.L / 2, lat - M.W / 2, lat + M.W / 2);
  }
  function livreGarees(scene) { // tous les chars stationnés dans deux maillages (carrosseries pis vitres) : deux dessins pour toute la rue
    const fusion = (cle, GAREES) => {
      let nv = 0, ni = 0; for (const a of GAREES) { const g = geomAuto(a.nom, a.col)[cle]; nv += g.attributes.position.count; ni += g.index.count; }
      const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = new Uint32Array(ni); let ov = 0, oi = 0;
      for (const a of GAREES) {
        const g = geomAuto(a.nom, a.col)[cle], pp = g.attributes.position.array, nn = g.attributes.normal.array, cc = g.attributes.color.array, ii = g.index.array, c = Math.cos(a.cap), sn = Math.sin(a.cap);
        for (let k = 0; k < pp.length; k += 3) { const x = pp[k], z = pp[k + 2]; P[ov * 3 + k] = a.x + x * c + z * sn; P[ov * 3 + k + 1] = pp[k + 1] + (a.y || 0); P[ov * 3 + k + 2] = a.z - x * sn + z * c; N[ov * 3 + k] = nn[k] * c + nn[k + 2] * sn; N[ov * 3 + k + 1] = nn[k + 1]; N[ov * 3 + k + 2] = -nn[k] * sn + nn[k + 2] * c; C[ov * 3 + k] = cc[k]; C[ov * 3 + k + 1] = cc[k + 1]; C[ov * 3 + k + 2] = cc[k + 2]; }
        for (let k = 0; k < ii.length; k++) I[oi + k] = ii[k] + ov; ov += pp.length / 3; oi += ii.length;
      }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.setAttribute("color", new THREE.BufferAttribute(C, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); return g;
    };
    if (!GAREES.length) return;
    // Par bouts de 50 m de rue (le jeu laisse tomber ceux qu'on voit pas, pis l'ombre prend juste ceux proches), chacun en deux versions :
    // le vrai char, pis passé 150 m une boîte de la même grandeur, de la même couleur, avec ses vitres (environ 10 pixels de large).
    const m = materiauxAutos(), bouts = new Map(), boites = new Map();
    for (const a of GAREES) { const k = Math.floor(a.s / 50); if (!bouts.has(k)) bouts.set(k, []); bouts.get(k).push(a); }
    const gabaritAuto = (a) => { // la boîte du char pis celle de ses vitres (sans les phares, qui sont en bas), dans son repère
      const cle = a.nom + "|" + a.col; if (boites.has(cle)) return boites.get(cle); const G = geomAuto(a.nom, a.col), bb = (g, yMin) => { const p = g.attributes.position.array, b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = 0; i < p.length; i += 3) { if (p[i + 1] < yMin) continue; for (let k = 0; k < 3; k++) { b[k] = Math.min(b[k], p[i + k]); b[k + 3] = Math.max(b[k + 3], p[i + k]); } } return b; };
      const c = bb(G.corps, -1e9), v = bb(G.vitres, c[1] + (c[4] - c[1]) * .7), r = { c, v }; boites.set(cle, r); return r; };
    const leger = (liste) => { const fc = new Forge(), fv = new Forge();
      for (const a of liste) { const { c, v } = gabaritAuto(a), P0 = teinte(a.col), dessous = fonce(P0, .45), vitre = teinte("#1b2430");
        fc.empile(a.x, a.y || 0, a.z, a.cap); fv.empile(a.x, a.y || 0, a.z, a.cap);
        const w = MODELES_AUTO[a.nom].W / 2; fc.boite(-w, .1, c[2], w, .36, c[5], dessous); fc.boite(-w, .36, c[2], w, v[1], c[5], P0); // (la carrosserie sans les miroirs)
        fv.boite(v[0], v[1], v[2], v[3], v[4], v[5], vitre); if (c[4] > v[4] + .02) fc.boite(v[0] + .04, v[4], v[2] + .12, v[3] - .04, c[4], v[5] - .12, P0);
        fc.depile(); fv.depile(); }
      return [fc, fv]; };
    for (const liste of bouts.values()) {
      const proche = [], loin = [];
      { const g = fusion("corps", liste), me = new THREE.Mesh(g, m.corps); me.castShadow = me.receiveShadow = true; proche.push(me); }
      proche.push(new THREE.Mesh(fusion("vitres", liste), m.vitres));
      const [fc, fv] = leger(liste); for (const [f, mt] of [[fc, m.corps], [fv, m.vitres]]) { const me = new THREE.Mesh(f.geometrie(false), mt); me.receiveShadow = true; me.visible = false; loin.push(me); }
      for (const me of proche.concat(loin)) { me.matrixAutoUpdate = false; scene.add(me); Chantier.lache(me.geometry); }
      const cx = liste.reduce((t, a) => t + a.x, 0) / liste.length, cz = liste.reduce((t, a) => t + a.z, 0) / liste.length;
      GAREES_LOD.push({ x: cx, z: cz, r: Math.max(...liste.map((a) => Math.hypot(a.x - cx, a.z - cz))) + 3, proche, loin, pres: true }); }
  }
  const GAREES_LOD = [];
  // Ce que la caméra voit pas, on le dessine pas (déc. 2026, Éric : « tout ce qu'on voit pas »). Passé le brouillard (500 m de
  // profondeur), c'est juste la couleur de la brume : les carrés d'arbres, les bouts de la ville pis les chars stationnés qui sont au
  // complet plus loin que ça se dessinent pas. Les chars stationnés : au complet de partout (déc. 2026, Éric : plus de version légère de loin).
  const BRUME = 500;
  function vus(cam) {
    const e = cam.matrixWorld.elements, x = e[12], y = e[13], z = e[14], fx = -e[8], fy = -e[9], fz = -e[10];
    ARBRES_VUS && ARBRES_VUS({ x, z }, { x, z, fx, fz });
    for (const g of GAREES_LOD) { const dx = g.x - x, dz = g.z - z, brume = dx * fx + dz * fz - g.r > BRUME, pres = brume ? null : true; // (plus de version légère de loin : déc. 2026, Éric)
      if (pres !== g.pres) { g.pres = pres; for (const me of g.proche) me.visible = pres === true; for (const me of g.loin) me.visible = pres === false; } }
    for (const c of ch.mailles || []) { const dx = c.c.x - x, dy = c.c.y - y, dz = c.c.z - z; c.m.visible = dx * fx + dy * fy + dz * fz - c.r <= BRUME; } // (déc. 2026, Éric : plus de détails de façade cachés de loin)
  }
  let ARBRES_VUS = null;
  function mobilier() {
    for(const [s,l] of [[-85.8,9.9],[-16.4,10]]) bancFonce(s,l);
    const R = hasard(2026), feuille = (t, f) => { for (let i = 0; i < t.length; i += 2) { const q = Trajet.projette(t[i], t[i + 1]); f(q.s, q.lat); } };
    const pousse = (lat, m) => (Math.abs(lat) < m ? Math.sign(lat) * m : lat);
    // Les lampadaires : ceux de la carte, pis ceux vus dans Street View (août 2024). Plus rien d'espacé aux 34 m pour faire beau.
    // Deux sortes sur Monk : les trois globes, pis les grands à bras (tête de cobra). Au parvis de l'église, les petits à deux globes.
    const COBRAS = [[8.2, -7.15], [126, -7.25], [203, -7.25], [257, -7.25], [326, -7.25], [378, -7.25]]; // Jacques-Hertel SE (sur le poteau des feux), De Biencourt, s≈203, la bibliothèque, le coin NE de Jolicoeur, la bannière verte
    const GLOBES = [[8.2, 7.15], [45, -7.25], [70, 7.25], [170, -7.25], [256, 7.25], [297, -7.25], [341, -7.15], [469.1, -7.1]]; // JH SO (sur les feux), l'école, Eurofishing, la caisse, la ruelle, Jolicoeur SE (sur les feux), le coin du parc
    const deja = (s, l) => COBRAS.concat(GLOBES).some(([a, b]) => Math.abs(a - s) < 6 && Math.sign(b) === Math.sign(l) && Math.abs(l) < 9);
    const L = []; feuille(CARTE.lampes, (s, l) => { if (!deja(s, l)) L.push([s, Math.abs(l) > 9.5 ? l : pousse(l, 7.25)]); });
    for (const [s, l] of L) if (libreIci(s, l, .3)) (l > 9.5 && s > 95 && s < 118 ? lampe2(s, l) : lampadaire(s, l));
    for (const [s, l] of GLOBES) lampadaire(s, l);
    for (const [s, l] of COBRAS) cobra(s, l);
    globeCol(471.7, -81.1); // le coin de Briand pis Parc-Garneau (Street View, oct. 2023)
    lanterne(514.6, -80.4); lanterne(562.8, -80.4); // rue Briand, côté est : les lampadaires noirs à lanterne (Street View, oct. 2023 pis juillet 2025)
    monumentGarneau(504.79, -38.16); // le monument aux morts, au milieu du parc (photo d'Éric, déc. 2026)
    // Les pancartes vues dans Street View (celles qu'on peut lire). Sur le lampadaire d'Eurofishing : MAXIMUM 30, dos d'âne, 30 km/h.
    pancartes(70, 7.25, "nord", [[PANC.max30 || (textesPancartes(), PANC.max30), .52, .69, 2.95], [PANC.dosDane, .5, .5, 2.08, Math.PI / 4], [PANC.tab30, .5, .2, 1.56]], false);
    pancartes(377, 7.25, "nord", [[PANC.max30, .52, .69, 2.75]], false);
    // coin sud-est de Parc-Garneau sud (Street View, août 2024) : le lampadaire à globe du coin avec la pancarte de la chaussée qui
    // rétrécit (l'avancée), la plate-bande d'arbustes pis de fleurs sur l'avancée, trois bornes noires à bande blanche
    globeCol(554.2, -8.85); pancartes(554.2, -8.85, "sud", [[PANC.retrecit, .55, .55, 2.6, Math.PI / 4]], false);
    litBordure(549.3, 561.5, -1, 7.0, hasard(5490), "arbustes"); for (const t of [551.0, 557.2, 560.2]) potelet(t, -5.45, "#ffffff");
    pancartes(128, -7.15, "sud", [[PANC.dosDane, .55, .55, 2.85, Math.PI / 4], [PANC.fleche, .55, .3, 2.32]], false); // sur le poteau des feux de De Biencourt, pour ceux qui montent : le dos d'âne, avec sa flèche (Street View, août 2024) // le 30, sur le lampadaire à globes au sud de chez Silvana
    pancartes(452.5, -7.4, "nord", [[PANC.pietons, .6, .6, 2.55]]); // le passage pour piétons du Monk Café
    corridorScolaire(8.2, 7.15); // sur les feux du coin sud-ouest de Jacques-Hertel, comme au Subway
    for (const [s, c, n] of [[-8.6, 1, 0], [8.2, -1, 1], [8.2, 1, 0], [-8.6, -1, 1], [112.8, 1, 0], [115.2, -1, 1], [128, -1, 1], [128, 1, 0], [322.6, 1, 0], [341, -1, 1], [341, 1, 0], [322.6, -1, 1]]) feux(s, c * 7.15, !n, Math.abs(s - 331.7) < 12 ? c : Math.abs(s) < 12 && c > 0 && !n ? "jh" : 0);
    feuille(CARTE.bancs, (s, l) => libreIci(s, l, .3) && (Math.abs(s - 347) < 3 && l < 0 ? bancFonce(s, l) : banc(s, l, 0))); // celui contre la façade au sud de Jolicoeur est foncé
    bancSansDossier(221.5, 7.85); // le vrai banc de la Ville (sans dossier, parallèle à la bordure; Street View août 2024); plus de banc inventé devant le stationnement ni à 196
    feuille(CARTE.poubelles, (s, l) => libreIci(s, l, .3) && (l > 0 && Math.abs(s - 356.5) < 1.5 ? poubelleBois(s, pousse(l, 7.3)) : l < 0 && Math.abs(s - 362) < 3 ? poubelle3(360, -7.65) : poubelle(s, pousse(l, 7.6)))); feuille(CARTE.bornes, (s, l) => libreIci(s, l, .3) && !BORNES_IMAGES.some(([a, b]) => Math.sign(b) === Math.sign(l) && Math.abs(a - s) < 6) && borneFontaine(s, pousse(l, 7.1))); // (une borne des images remplace celle de la carte)
    for (const [nom, x, z] of CARTE.arrets) { const q = Trajet.projette(x, z); arret(q.s, pousse(q.lat, 7.1), nom); } coinsJolicoeur(R); bordParc(R);
    stationBixi(131.9, 7, -1, [2, 5]); stationBixi(56.5, 7, -1, [1, 4, 5]);
    coinBiencourt(R); placeCaisse(R);
    // les gros pots de fleurs vus sur les photos (les coins de Jolicoeur sont dans coinsJolicoeur)
    for (const [s, l] of [[245.6, -7.75], [248.6, -7.75], [524.5, 7.8]]) if (libreIci(s, l, .6)) jardiniere(s, l, R);
    jardiniere(234.5, -7.45, R); // le gros pot au bout nord du carré d'arbre, devant la vitrine de la biblio (Street View août 2024)
    auBord(232.2, -9.72, HT, (A) => { const u = A.uni, bois = teinte("#8c6c4c"); u.boite(-.95, 0, -.27, .95, .42, .27, bois); for (let x = -.92; x < .9; x += .3) u.boite(x, .42, -.27, x + .26, .46, .27, fonce(bois, .9)); }); // le banc de bois collé sur le 6040 (sans les tags)
    // les bornes de paiement vues sur les photos, pis la borne de recharge de la bibliothèque
    stationnementMonk();
    poubelleGrise(276, -7.6); // devant le stationnement
    bac(283, 7.75, teinte("#25272c"), teinte("#1c1d22")); bac(284.1, 7.75, teinte("#8f949b"), teinte("#7a7f86")); bacBrun(245.6, 9.4); bacBrun(246.4, 9.4); // les bacs sortis (devant 6077, devant Les Trouvailles)
    for (const [s, l] of [[11, 8.7], [11, -8.7], [219.8, 7.95], [425, 8.2]]) if (libreIci(s, l, .5)) jardiniere(s, l, R); // les coins de Jacques-Hertel, à côté du banc, devant la physio
    for (const [s, l] of [[446.3, -4.15], [451.1, -4.2], [451.0, -6.7], [163, 7.45]]) if (libreIci(s, l, .2)) potelet(s, l); // l'avancée du Monk Café (août 2024), devant le 5975
    litAvancee(444.9, 450.9, -1, 4.1, 7.6, hasard(4449)); // la plate-bande de l'avancée du Monk Café : paillis, graminées, l'arbre de la Ville dedans
    // Les coins de rue relevés sur Street View (août 2024) : les plaques de fonte au bout des passages, les couvercles d'égout, les grilles
    // de puisard, pis à Jacques-Hertel les avancées plantées avec leurs potelets. Juste ce qu'on voit sur les images.
    for (const [c, a, b] of [[-1, -10.4, -8.6], [1, -9.8, -6.6], [-1, 5.6, 8.0], [1, 5.6, 8.0], // Jacques-Hertel : les deux passages de Monk
      [1, -6.2, -5.05], [1, 3.05, 4.2], // Jacques-Hertel ouest : le passage de la rue, aux deux coins ronds
      [1, 322.8, 325.6], [-1, 338.3, 340.7], [1, 338.2, 340.6], // Jolicoeur (pas au bout nord-est du passage de Monk : y en a pas)
      [-1, 455.3, 458.3], [-1, 468.25, 469.0]]) plaqueFonte(c, a, b); // le grand coin du Monk Café, pis le coin du parc (passage de Parc-Garneau)
    plaqueRue(-1, -5, 7.2, 9.3, -1); plaqueRue(-1, 5, 8.0, 9.3, 1); // Jacques-Hertel est : le passage de la rue
    plaqueRue(-1, 326.7, 10.4, 12.2, -1); plaqueRue(-1, 336.7, 10.4, 12.2, 1); // Jolicoeur est : le passage de la rue
    for (const [s, l, d] of [[2.1, -3.1, 1], [-1.8, -.2], [-1.35, 9.73, 1], [-7.95, -8.37], [-8.08, 9.7], [4.75, -11.53], // Jacques-Hertel
      [330.4, .1], [335.9, 10.7], [320.9, -4.8], [322.53, -9.67], [324.59, 10.02], // Jolicoeur
      [462.27, -9.72], [457.41, -9.05], [451.62, -5.07], [456.75, -10.07], // Parc-Garneau nord pis le Monk Café
      [127.2, 7.35]]) regard(s, l, d); // De Biencourt, sur le trottoir ouest (deux vues de Street View, août 2024)
    for (const [s, l] of [[7.65, -4.02], [9.3, 3.98], [20.7, 6.05]]) puisard(s, l); // Jacques-Hertel : aux avancées
    // Jacques-Hertel : les avancées plantées (des arbustes au nord-est, des graminées au sud) pis leurs potelets noirs
    litBordure(-22.3, -18.6, -1, 6.3, hasard(9101), "arbustes"); litBordure(14.6, 18.5, -1, 6.6, hasard(9102), "graminees"); litBordure(11.0, 18.8, 1, 6.6, hasard(9103), "graminees");
    for (const [s, l] of [[-18.3, -4.6], [-17.6, -8.5], [15.36, -4.55], [18.47, -5.14], [14.94, -8.03], [11.63, 4.86], [15.77, 4.95], [18.64, 5.46], [18.38, 7.36]]) potelet(s, l);
    borneRecharge(262.3, -7.2);
    // clôtures
    cloture(44, 70.4, -10.6); cloture(72.6, 103, -10.6); cloture(129, 146, 10.7); // pas de clôture à côté du Green Stop; le trou de la clôture de la grosse bâtisse est vis-à-vis de son entrée (s ≈ 71,8)
    cloture(120, 128, 15.6); // à côté de l'église
    for (const [a, z, l] of [[71.4, 73.8, 15], [257.2, 261.6, -19.6], [145.8, 148.6, 11.2], [424.6, 427, 11], [216.6, 218.6, -11.4], [257.4, 261.4, -12], [450.6, 453.8, -11.4], [555, 558.6, -11.4], [571.4, 575.8, -11.4]]) palissade(a, z, l);
    // La terrasse en bois du Monk Café : DANS LA RUE, dans la voie de stationnement contre la bordure, de 428,9 à 442,4 (Street View,
    // août 2024 : une image de face, deux de biais), large de 2,6 m. Le plancher à 17 cm; du côté de la rue, des poteaux aux 1,1 m
    // (un sur deux plus haut, avec la guirlande de lumières), des piquets debout en bas (17 à 83 cm), un jour, pis des planches
    // couchées en haut (1,09 à 1,75 m); une boîte de plantes à chaque bout (la petite au nord, la grande avec les fleurs au sud);
    // dedans, les tables à pique-nique de métal noir au dessus bleu. Le côté du trottoir est ouvert (c'est là qu'on rentre).
    auBord(435.65, -5.1, 0, (A) => {
      const u = A.uni, h = 6.75, z0 = -1.28, z1 = 1.28, y = .17, pl = teinte("#b9895a"), plF = teinte("#9b6e44"), pq = teinte("#bf9063"), po = teinte("#a5794d"), noir = teinte("#2a2b2e"), bleu = teinte("#3f79b3");
      u.boite(-h, 0, z0, h, y, z1, plF, { haut: pl }); for (let x = -h + .14; x < h; x += .14) u.boite(x, y, z0 + .02, x + .012, y + .003, z1 - .02, plF); // le plancher pis ses planches
      const xa = -h + .5, xb = h - 1.1, n = Math.round((xb - xa) / 1.1), pas = (xb - xa) / n, zf = z1 - .06;
      for (let i = 0; i <= n; i++) { const x = xa + i * pas, grand = i % 2 === 1; u.boite(x - .045, 0, zf - .045, x + .045, grand ? 2.5 : 1.97, zf + .045, po); }
      for (let x = xa + .08; x < xb - .05; x += .15) u.boite(x, y, zf - .03, x + .09, .83, zf, pq); // les piquets
      for (let k = 0; k < 4; k++) u.boite(xa, 1.09 + k * .168, zf - .035, xb, 1.09 + k * .168 + .15, zf + .005, k % 2 ? pq : pl); // les planches couchées
      u.boite(xa, .8, zf - .04, xb, .86, zf + .01, po); // la lisse du bas
      // les deux boîtes de plantes, sur toute la largeur
      u.boite(-h, 0, z0, xa, .83, z1, po, { haut: teinte("#6b4f36") }); u.boite(xb, 0, z0, h, .96, z1, po, { haut: teinte("#6b4f36") });
      const Rp = hasard(4405); for (let k = 0; k < 4; k++) { const [ps, pl] = versMonde(435.65, -5.1, -h + .25, z0 + .35 + k * .6), q = P(ps, pl, .84); plante3D(q[0], q[1], q[2], PLANTES.arbuste(.26, .22), Rp); }
      for (let k = 0; k < 8; k++) { const [ps, pl] = versMonde(435.65, -5.1, xb + .3 + (k % 2) * .5, z0 + .35 + Math.floor(k / 2) * .62), q = P(ps, pl, .97); plante3D(q[0], q[1], q[2], k % 2 ? PLANTES.fleurs(.3) : PLANTES.arbuste(.3, .28), Rp); }
      // les tables à pique-nique : le dessus bleu, les bancs pis les pattes de métal noir
      for (const x of [-4.55, -2.3, 0, 2.3, 4.55]) {
        u.boite(x - .75, y + .72, -.42, x + .75, y + .76, .32, bleu); for (const zb of [-.75, .65]) u.boite(x - .75, y + .43, zb - .14, x + .75, y + .47, zb + .14, bleu);
        for (const dx of [-.6, .6]) { u.boite(x + dx - .02, y, -.8, x + dx + .02, y + .04, .7, noir); u.tige([x + dx, y, -.72], [x + dx, y + .72, -.1], .018, 4, noir); u.tige([x + dx, y, .62], [x + dx, y + .72, 0], .018, 4, noir); u.boite(x + dx - .02, y + .41, -.84, x + dx + .02, y + .45, .74, noir); }
      }
      // la guirlande de lumières entre les grands poteaux (elle pend un peu)
      for (let i = 1; i + 2 <= n; i += 2) { const xA = xa + i * pas, xB = xa + (i + 2) * pas; for (let t = .1; t < .95; t += .12) { const xx = xA + (xB - xA) * t, yy = 2.42 - Math.sin(t * Math.PI) * .26; u.boule(xx, yy - .05, zf, .035, .045, .035, teinte("#fff2c4"), undefined, 5, 3); }
        u.tige([xA, 2.44, zf], [(xA + xB) / 2, 2.17, zf], .006, 3, noir); u.tige([(xA + xB) / 2, 2.17, zf], [xB, 2.44, zf], .006, 3, noir); }
    }); carre(428.9, 442.4, -6.38, -3.82); barre(435.65, -5.1, 13.5, 1.28, 0, true);
    // pergola du jardin de l'église
    { const p = P(133, 21, HT), u = ch.f("uni", 133), b = teinte("#c9793a"); u.empile(p[0], HT, p[2], Trajet.point(133).cap); for (const x of [-2.4, 2.2]) for (const z of [-3, 2.8]) u.boite(x, 0, z, x + .2, 2.7, z + .2, b); for (let i = 0; i < 8; i++) u.boite(-2.9, 2.7, -3.2 + i * .88, 2.9, 2.85, -3 + i * .88, fonce(b, .9 + (i % 2) * .12)); u.boite(-2.2, 0, -2.8, 2.2, .18, 2.8, teinte("#e0a868")); u.depile(); }
    // rues barrées
    // Rues de côté : barrées. Ruelles : bacs, poteaux pis une clôture. Stationnement : barrière. Entrées : chaîne.
    for (const o of CARTE.ouvertures) {
      const [s, c, d, nom] = o; if (s > 600) continue;
      if (RUE(o) && c < 0 && (Math.abs(s - 463.9) < 1 || Math.abs(s - 544.5) < 1)) continue; // on passe par là pour faire le tour du parc
      if (RUE(o) && nom === "Rue Jolicoeur") { solide(sJ(c * 44) - 9, c * 44, sJ(c * 44) + 9, c * 44); continue; } // Jolicoeur : le trafic passe, le kart, lui, reste dans le coin
      if (RUE(o)) { // les tréteaux, pis un mur invisible qui va jusqu'aux bâtisses de chaque bord
        barree(s, c * 21, nom === "Rue De Biencourt" ? 3.4 : 6.6);
        const g0 = bord(s, c * 21, -1, 14), g1 = bord(s, c * 21, 1, 14);
        solide(g0 > s - 13.9 ? Math.min(s - 10.6, g0 - .4) : s - 10.6, c * 21, g1 < s + 13.9 ? Math.max(s + 10.6, g1 + .4) : s + 10.6, c * 21);
      }
      else if (nom === "ruelle") entreeRuelle(o, R);
      else if (nom === "stationnement") { /* fermé avec des cônes tout le long (plus bas) */ }
      else if (nom === "entree") { const g = Math.max(bord(s, c * 20, -1, d + 3), s - d - .3), h = Math.min(bord(s, c * 20, 1, d + 3), s + d + .3); bornesChaine(g + .2, h - .2, c * 20); solide(s - d - 4, c * 20, s + d + 4, c * 20); }
    }
    // (déc. 2026 : plus de barrière en arrière de Jacques-Hertel ni au sud du parc : la course part du parc Émery-Sauvé pis revient par Springland)
    // Au parc Garneau : la rue est barrée vers le sud, comme sur les photos (chevalets RUE BARRÉE pis la pancarte DÉTOUR).
    // On tourne à gauche pour faire le tour du parc; au retour, on passe entre la pancarte pis les chevalets.
    for (const l of [2.05, 4.75]) { const p = Trajet.point(472.4, l), A = atelier(472.4); dans(A, p.x, 0, p.z, p.cap + Math.PI, () => treteau(A, true)); barre(472.4, l, 1.0, 1.32); }
    { const p = Trajet.point(472.4, -5.3), A = atelier(472.4); dans(A, p.x, 0, p.z, p.cap + Math.PI, () => panneauDetour(A)); barre(472.4, -5.3, .78, .47); }
    solide(472.4, .65, 472.4, 6.4); poteau(472.4, -5.3, .42);
    for (const [s, l] of NIDS) for (const [a, b] of [[-1.7, -.5], [-1.5, .7]]) if (s % 4 > 1) { const p = P(s + a, l + b); cones.push({ x: p[0], z: p[2] }); } // cônes autour des nids-de-poule
    solide(261, -30, 293, -30); solide(86, 13.6, 104, 13.6); solide(128, 10.7, 127.8, 30); solide(98, -24, 118, -24); solide(155.4, -12.55, 155.4, -22); solide(44, -10.6, 44, -20); // limites invisibles
    // Le stationnement à côté du Green Stop : fermé avec des cônes de Québec. Le gazon, lui, on peut rouler dessus.
    rangCones(263.6, 291.9, -17.35, HT + .02); solide(260.8, -10.6, 260.8, -17.35);
    // Le tour du parc : rue Briand fermée au nord pis au sud, murs derrière les trottoirs.
    for (const [sB, sens] of [[456.2, 0]]) for (const l of [-72.3, -75.6, -78.9]) { const p = Trajet.point(sB, l), A = atelier(sB); dans(A, p.x, 0, p.z, p.cap + sens, () => treteau(A, l === -75.6)); barre(sB, l, 1.0, 1.32); }
    solide(455.6, -12.4, 455.6, -84.6); solide(455.6, -84.6, 668, -84.6); // (Briand est ouverte asteure jusqu'à Springland)
    // autos
    const cols = COULEURS_CHARS;
    for (const [s, c, t] of [[26.5, 1, 0], [32.8, 1, 1], [52, 1, 0], [58.4, 1, 1], [64.8, 1, 0], [84, 1, 1], [52, -1, 0], [64.8, -1, 1], [90.4, -1, 0], [96.8, -1, 0], [148, 1, 1], [154.4, 1, 0], [167.2, 1, 0], [180, 1, 1], [160.8, -1, 0], [173.6, -1, 1], [186.4, -1, 0], [199.2, -1, 0], [263.2, 1, 0], [269.6, 1, 0], [263.2, -1, 1], [352.8, -1, 0], [359.2, -1, 1], [378.4, 1, 0], [384.8, 1, 1], [397.6, 1, 0], [410.4, 1, 0], [384.8, -1, 0], [391.2, -1, 0], [404, -1, 1], [416.8, -1, 0], [423.2, 1, 1], [480.8, 1, 0], [487.2, 1, 1], [571, 1, 0], [577, -1, 1], [603, 1, 1], [609, -1, 0]]) if (libreIci(s, c * 5.28, 2.3) && [-2.6, -1.3, 0, 1.3, 2.6].every((d) => bordure(c, s + d) > 6.3)) auto(s, c * 5.28, cols[(R() * cols.length) | 0], t, c < 0); // (la bordure sur toute la longueur du char : jamais sur le bout d'une avancée)
    for (const [s, l, t] of [[268, -20, 1], [272, -20.2, 0], [276, -20, 0], [284, -20.1, 1], [288, -20, 0]]) auto(s, l, cols[(R() * cols.length) | 0], t, true); // le stationnement
  }

  // ================================================================= ARBRES
  // Jeune arbre planté dans une plate-bande (Green Stop, Subway) : tronc mince, petite couronne claire, pas de carré d'arbre.
  // Une couronne en grappes : un cœur foncé, un étage du bas plus large, un étage du milieu, le dessus, chaque grappe de sa
  // nuance (plus pâle en haut, au soleil), pis quelques branches qui partent du tronc vers les grappes du bas.
  function feuillage(u, R, y0, rC, bas, haut, n, br, ht, taille) {
    u.boule(0, y0 + rC * .55, 0, rC * .78, rC * .62, rC * .78, fonce(bas, .78), fonce(bas, .9), 6, 4);
    const anneaux = [[.12, .78, Math.ceil(n * .42)], [.62, .62, Math.ceil(n * .38)], [1.02, .3, Math.max(2, n - Math.ceil(n * .42) - Math.ceil(n * .38))]];
    for (const [ey, er, m] of anneaux) for (let i = 0; i < m; i++) {
      const a = (i / m) * TAU + R() * .7 + ey * 2, d = rC * er * (.85 + R() * .3), cx = Math.cos(a) * d, cz = Math.sin(a) * d, cy = y0 + rC * ey + (R() - .5) * rC * .18;
      const t = borne(ey * .55 + R() * .3, 0, 1), c = mele(bas, haut, t), sz = rC * (taille ? taille[0] + R() * (taille[1] - taille[0]) : .4 + R() * .14);
      u.boule(cx, cy, cz, sz, sz * (.78 + R() * .12), sz, fonce(c, .82), mele(c, haut, .35), 6, 4);
      if (ey < .2 && br) u.tige([0, ht, 0], [cx * .7, cy - sz * .2, cz * .7], .035 + rC * .012, 5, br);
    }
  }
  // La fosse d'arbre comme sur Monk : la terre noire un peu plus basse que la bordure de granit, du paillis par plaques,
  // quelques touffes de vivaces le long des bords. w : en travers de la rue, l : le long de la rue.
  function carreArbre(u, R, w, l, monde, vivaces = true) {
    const terre = teinte("#3f3228"), paillis = [teinte("#6b4e36"), teinte("#7d5c40")], granit = teinte("#b9b5ad"), joint = teinte("#8f8b84");
    u.boite(-w / 2, -.02, -l / 2, w / 2, .012, l / 2, terre);
    for (let i = 0; i < 5; i++) { const a = (R() - .5) * (w - .3), b = (R() - .5) * (l - .3), r = .12 + R() * .16; u.boite(a - r, .012, b - r * .8, a + r, .02, b + r * .8, paillis[i % 2]); }
    const e = .08; // la bordure de granit, un peu plus haute que le trottoir, avec les joints
    u.boite(-w / 2 - e, .0, -l / 2 - e, w / 2 + e, .045, -l / 2, granit); u.boite(-w / 2 - e, .0, l / 2, w / 2 + e, .045, l / 2 + e, granit);
    u.boite(-w / 2 - e, .0, -l / 2, -w / 2, .045, l / 2, granit); u.boite(w / 2, .0, -l / 2, w / 2 + e, .045, l / 2, granit);
    for (const z of [-l / 6, l / 6]) for (const x of [-w / 2 - e / 2, w / 2 + e / 2]) u.boite(x - e / 2 - .002, .045, z - .006, x + e / 2 + .002, .047, z + .006, joint);
    if (!vivaces) return;
    const vert = [teinte("#4f7d34"), teinte("#5f8f3d"), teinte("#6e9a45")];
    for (let i = 0; i < 9; i++) { // des touffes de vivaces (hostas, graminées) le long des bords, pas collées sur le tronc
      const cote = i % 4, t = R() - .5, x = cote < 2 ? (cote ? 1 : -1) * (w / 2 - .14) : t * (w - .3), z = cote < 2 ? t * (l - .3) : (cote === 2 ? 1 : -1) * (l / 2 - .14), r = .09 + R() * .07;
      if (monde && i % 2 === 0) { const [wx, wy, wz] = monde(x, z); plante3D(wx, wy + .02, wz, i % 4 === 0 ? PLANTES.graminee(.4 + r * 2) : PLANTES.hosta(r + .08), R); } // de vraies vivaces (une sur deux : moins serré)
      else if (!monde) u.boule(x, .02 + r * .45, z, r, r * .8, r, fonce(vert[i % 3], .85), vert[(i + 1) % 3], 5, 3);
    }
  }
  // Les arbres réalistes (js/arbres3d.js, déc. 2026 : Éric a dit oui aux images). Rangés par carré de 28 m : une version de proche
  // (au complet) pis une de loin (légère) par carré; à chaque image, on montre celle qui va selon la distance de la caméra
  // (arbresVus). window.__arbresCartoon : les anciens arbres en boules, pour comparer dans les essais.
  const ARBRES_REALISTES = !(typeof window !== "undefined" && window.__arbresCartoon === true), CELL = 28, cellules = new Map();
  // (on note l'arbre ici, pis on le bâtit à la fin, carré par carré : la mémoire du téléphone en a juste un carré à la fois en chantier)
  // Au milieu du parc Garneau (à plus de 7 m de toutes ses rues), les arbres ont leurs carrés à eux : on les voit juste de loin pendant la
  // course, ça fait qu'y prennent la version légère plus tôt (déc. 2026, Éric : « ceux qui sont pas sur le bord de la rue, allège-les,
  // tant que ça paraît pas »).
  const milieuParc = (x, z) => { const q = Trajet.projette(x, z), a = -q.lat; return q.s > 477 && q.s < 532.5 && a > 19.3 && a < 59.5; };
  function arbre3D(x, y, z, nom, h, cd, d, cr, R, naturel = false, den = false) {
    const parc = milieuParc(x, z), k = Math.floor(x / CELL) + "," + Math.floor(z / CELL) + (parc ? "|parc" : ""); let c = cellules.get(k);
    if (!c) cellules.set(k, (c = { arbres: [], plantes: [], sx: 0, sz: 0, parc }));
    c.sx += x; c.sz += z; c.arbres.push({ x, y, z, den, naturel: naturel || Math.abs(Trajet.projette(x,z).lat)<31, nom, h, cd, d, cr, graine: (R() * 2147483647) | 0 });
  }
  // Une plante réaliste (arbuste, plante en pot, graminée) : faite des mêmes vraies feuilles que les arbres (Arbres3D.buisson), rangée
  // dans les mêmes carrés (de proche pis de loin). Déc. 2026, Éric : « je veux toutes ces plantes-là réalistes », pas en boules.
  function plante3D(x, y, z, o, R) {
    if (!ARBRES_REALISTES) return;
    const parc = milieuParc(x, z), k = Math.floor(x / CELL) + "," + Math.floor(z / CELL) + (parc ? "|parc" : ""); let c = cellules.get(k);
    if (!c) cellules.set(k, (c = { arbres: [], plantes: [], sx: 0, sz: 0, parc }));
    c.sx += x; c.sz += z; c.plantes.push({ x, y, z, o, graine: (R() * 2147483647) | 0 });
  }
  // Les recettes : un arbuste (vert foncé), une vivace à grandes feuilles (hosta), une graminée, des fleurs annuelles, du feuillage
  // pourpre, pis la patate douce vert lime qui retombe des pots (comme dans les gros pots noirs de Monk sur Street View).
  const PLANTES = {
    arbuste: (w = .5, h = .45) => ({ f: "lilas", forme: "dome", rx: w, ry: h, n: 44 + ((w * 50) | 0), taille: .3 }), // touffu comme un vrai (déc. 2026, Éric : « tous les buissons de qualité »)
    hosta: (w = .4) => ({ f: "tilleul", forme: "dome", rx: w, ry: w * .55, n: 26, taille: .3, teinte: [.85, 1.05, .9] }),
    graminee: (h = 1) => ({ f: "jardin", tuiles: [2, 3], forme: "fontaine", rx: .3, ry: h, n: 7, taille: h }),
    fleurs: (w = .35) => ({ f: "jardin", tuiles: [0, 1], forme: "dome", rx: w, ry: w * .55, n: 30, taille: .26 }),
    pourpre: (w = .3) => ({ f: "pommetierPourpre", forme: "dome", rx: w, ry: w * .6, n: 20, taille: .27 }),
    patate: (w = .4) => ({ f: "tilleul", forme: "retombe", rx: w, rz: w, n: 20, taille: .3, teinte: [1.35, 1.5, .62] }),
  };
  function jeuneArbre(x, z, R) {
    if (ARBRES_REALISTES) { arbre3D(x, HT + .06, z, "freeman", 4.6 + R() * .5, 2.4, 7, .55, R); ronds.push({ x, z, r: .12 }); return; }
    const q = Trajet.projette(x, z), u = ch.f("uni", q.s), br = teinte("#7a6450"), bas = teinte("#3f7d34"), haut = teinte("#8fc45a"), h = 4.6 + R() * .5;
    u.empile(x, HT + .06, z, R() * TAU); u.tour(0, 0, 0, [[.07, 0, br], [.05, h * .5, br], [.035, h * .82, br]], 6, br, { lisse: true });
    feuillage(u, R, h * .52, .72, bas, haut, 9, br, h * .5); u.depile();
    ronds.push({ x, z, r: .12 });
  }
  // L'allure de chaque sorte d'arbre de l'inventaire de la Ville (js/arbres.js) : les couleurs (bas, haut) du feuillage, la part de l'arbre
  // qui est en feuilles (cr), le nombre de touffes (n), leur grosseur (t), la forme de la couronne pis l'écorce.
  const SORTES = {
    fevier: { c: [["#6c9634", "#c3de78"], ["#76a03a", "#cde583"], ["#66902f", "#bcd96f"]], cr: .6, n: 24, t: [.2, .3], forme: "parasol", ec: "#4e463f" }, // le févier : fin, ajouré, vert-jaune, étalé
    frene: { c: [["#3d6829", "#84ae4c"], ["#436e2c", "#8db553"]], cr: .62, n: 16, t: [.32, .44], ec: "#7b7266" }, // le frêne : ovale, vert moyen, écorce grise
    argente: { c: [["#5a8a45", "#b9d4a0"], ["#5f8f4a", "#c3dba8"]], cr: .7, n: 19, t: [.3, .42], ec: "#8d8880" }, // l'érable argenté : grand, ouvert, vert pâle argenté
    argentePyr: { c: [["#5a8a45", "#b9d4a0"], ["#5f8f4a", "#c3dba8"]], cr: .78, n: 15, t: [.32, .44], forme: "colonne", ec: "#8d8880" },
    norvege: { c: [["#23451c", "#4e7c32"], ["#274a1f", "#567f36"]], cr: .68, n: 14, t: [.44, .58], ec: "#58504a" }, // l'érable de Norvège : rond, vert foncé, serré
    sucre: { c: [["#2f5a26", "#6c9a44"]], cr: .7, n: 15, t: [.4, .52], ec: "#6a5f55" },
    colonne: { c: [["#2a4d22", "#5a8a3c"], ["#2e5225", "#61903f"]], cr: .82, n: 11, t: [.4, .52], forme: "colonne", ec: "#5c5249" },
    freeman: { c: [["#3b6d2b", "#82b452"]], cr: .68, n: 12, t: [.36, .48], ec: "#7d756c" },
    chicot: { c: [["#3a5d44", "#7fa289"], ["#3f6249", "#86a890"]], cr: .6, n: 9, t: [.3, .42], ec: "#4a4038" }, // le chicot févier : clairsemé, vert bleuté
    ginkgo: { c: [["#5c8e2d", "#b8da69"]], cr: .7, n: 9, t: [.3, .4], forme: "colonne", ec: "#6f6559" },
    orme: { c: [["#2c5424", "#63923f"], ["#30582a", "#6a9844"]], cr: .62, n: 16, t: [.36, .48], forme: "vase", ec: "#665c52" },
    chene: { c: [["#2c5025", "#5e8b3b"]], cr: .65, n: 13, t: [.4, .52], ec: "#5d544c" },
    pommetier: { c: [["#3c692e", "#7fad54"]], cr: .7, n: 11, t: [.42, .54], ec: "#5b4a3f" },
    pommetierPourpre: { c: [["#4a3036", "#8a5a58"], ["#503438", "#93625c"]], cr: .7, n: 11, t: [.42, .54], ec: "#5b4a3f" }, // Prairifire, Schubert : pourpre-bronze
    lilas: { c: [["#2e5929", "#6a9949"]], cr: .7, n: 11, t: [.42, .54], ec: "#6f5a4c" },
    tilleul: { c: [["#325c26", "#75a246"]], cr: .72, n: 15, t: [.4, .52], ec: "#5f564d" },
    ostryer: { c: [["#3c692d", "#81ac54"]], cr: .7, n: 12, t: [.36, .48], ec: "#6a6058" },
  };
  // Les trois rangs de touffes de la couronne [hauteur, rayon], selon la forme.
  const RANGS = { rond: [[.12, .78], [.62, .62], [1.02, .3]], vase: [[.14, .55], [.66, .86], [1.06, .5]], parasol: [[.1, .86], [.5, .8], [.86, .42]], colonne: [[.12, .72], [.62, .7], [1.06, .4]] };
  // Le feuillage : un cœur foncé pis trois rangs de touffes; sy étire la couronne en hauteur.
  function feuillu(u, R, y0, rC, sy, bas, haut, S, br, ht) {
    const rg = RANGS[S.forme || "rond"], n = Math.max(6, Math.round(S.n * borne(rC / 2.5, .45, 1))), m0 = Math.ceil(n * .42), m1 = Math.ceil(n * .38), m2 = Math.max(2, n - m0 - m1);
    u.boule(0, y0 + rC * .55 * sy, 0, rC * .78, rC * .62 * sy, rC * .78, fonce(bas, .78), fonce(bas, .9), 6, 4);
    [[rg[0][0], rg[0][1], m0], [rg[1][0], rg[1][1], m1], [rg[2][0], rg[2][1], m2]].forEach(([ey, er, m]) => {
      for (let i = 0; i < m; i++) {
        const a = (i / m) * TAU + R() * .7 + ey * 2, d = rC * er * (.85 + R() * .3), cx = Math.cos(a) * d, cz = Math.sin(a) * d, cy = y0 + (rC * ey + (R() - .5) * rC * .18) * sy;
        const t = borne(ey * .55 + R() * .3, 0, 1), c = mele(bas, haut, t), sz = rC * (S.t[0] + R() * (S.t[1] - S.t[0]));
        u.boule(cx, cy, cz, sz, sz * (.78 + R() * .12) * Math.sqrt(sy), sz, fonce(c, .82), mele(c, haut, .35), 6, 4);
        if (ey < .2 && br) u.tige([0, ht, 0], [cx * .7, cy - sz * .2, cz * .7], .035 + rC * .012, 5, br);
      }
    });
  }
  // Un vrai arbre : h = hauteur, cd = largeur du feuillage, d = DHP (cm), toutes d'après l'inventaire (js/arbres.js).
  // La couronne prend la part cr de la hauteur; le tronc a la vraie grosseur. pit : le carré d'arbre du trottoir de Monk.
  function arbreReel(x, z, h, cd, d, R, sorte, pit, naturel = false, den = false) {
    const S = SORTES[sorte] || SORTES.frene, q = Trajet.projette(x, z), u = ch.f("uni", q.s), y = naturel || Math.abs(q.lat) > DEMI_RUE ? HT : 0;
    const pal = S.c[(R() * S.c.length) | 0], bas = teinte(pal[0]), haut = teinte(pal[1]), ecorce = mele(teinte(S.ec), teinte("#6b5646"), R() * .3);
    const k = (1 + (R() - .5) * .08), H = h * k, rC = cd * k / 2.75, e = RANGS[S.forme || "rond"][2][0];
    const f = (sy) => rC * (.33 + e * sy + .38 * Math.sqrt(sy)); // la hauteur de la couronne pour un étirement sy
    let lo = .5, hi = 3.5; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (f(m) < S.cr * H) lo = m; else hi = m; }
    const sy = (lo + hi) / 2, ht = Math.max(.9, H - rC * (.2 + e * sy + .38 * Math.sqrt(sy))), r0 = Math.max(.025, d / 200);
    if (pit) { const c = Trajet.point(q.s, q.lat); u.empile(x, y, z, c.cap); carreArbre(u, R, 1.2, 1.6, (lx, lz) => [x + lx * Math.cos(c.cap) + lz * Math.sin(c.cap), y, z - lx * Math.sin(c.cap) + lz * Math.cos(c.cap)]); u.depile(); } // la fosse, d'équerre avec la rue
    if (ARBRES_REALISTES) { arbre3D(x, y, z, SORTES[sorte] ? sorte : "frene", h, cd, d, S.cr, R, naturel, den); ronds.push({ x, z, r: d / 200 + .1 }); return; }
    u.empile(x, y, z, R() * TAU);
    u.tour(0, 0, 0, [[r0 * 1.25, 0, fonce(ecorce, .8)], [r0, Math.min(1.4, ht * .4), ecorce], [r0 * .75, ht, ecorce], [r0 * .45, ht + rC * .9 * sy, ecorce]], 7, ecorce, { lisse: true });
    feuillu(u, R, ht + rC * .2, rC, sy, bas, haut, S, ecorce, ht);
    if (d > 15) for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + R() * .6, l = r0 * (2.4 + R() * 1.4); u.tige([0, .16, 0], [Math.cos(a) * l, .015, Math.sin(a) * l], r0 * (.42 + R() * .12), 5, fonce(ecorce, .88)); } // l'empattement des racines
    u.depile();
    ronds.push({ x, z, r: r0 + .1 });
  }
  // Les arbres de la carte (OpenStreetMap) que l'inventaire de la Ville a pas (des arbres privés, ou vus sur les photos d'août 2024) :
  // à peu près comme sur les photos. [s, côté (1 = ouest, -1 = est), sorte, hauteur] pour ceux du trottoir de Monk.
  const PHOTOS_SEULES = [[206, -1, "fevier", 8], [444, 1, "norvege", 10]];
  function vegetation() {
    const R = hasard(808), D = (s, c) => CARTE.ouvertures.find((o) => o[1] === c && Math.abs(o[0] - s) < o[2] + .6), log = (globalThis.__arbres = { places: 0, deplaces: [], sautes: [], carte: 0 });
    const ici = []; // les arbres placés, pour pas en mettre deux à la même place
    for (const [x0, z0, h, cd, d, sorte, jeune] of ARBRES) {
      let x = x0, z = z0, q = Trajet.projette(x, z); const c = Math.sign(q.lat || 1), monk = Math.abs(q.lat) < 11 && jeune !== 2;
      // rue du Parc-Garneau (nord pis sud) : côté maisons, les arbres sont dans la bande de gazon entre la bordure pis le trottoir,
      // jamais sur le trottoir (déc. 2026, Éric : « l'arbre est sur le trottoir, arrange ça »)
      if (!monk && q.lat < -10 && q.lat > -70) {
        if (q.s > PG.nord - PG.route - 3.6 && q.s < PG.nord - PG.route - 1.1) { const p = P(PG.nord - PG.route - .6, q.lat); x = p[0]; z = p[2]; q = Trajet.projette(x, z); }
        else if (q.s > PG.sud + PG.route + 1.4 && q.s < PG.sud + PG.route + 3.9) { const p = P(PG.sud + PG.route + .75, q.lat); x = p[0]; z = p[2]; q = Trajet.projette(x, z); }
      }
      if (monk) {
        const o = D(q.s, c); if (o) { const s2 = q.s < o[0] ? o[0] - o[2] - .8 : o[0] + o[2] + .8; log.deplaces.push([+q.s.toFixed(1), +s2.toFixed(1), "entrée"]); q = { s: s2, lat: q.lat }; } // jamais devant une porte ou une entrée de garage
        const bl = bordure(c, q.s); if (Math.abs(q.lat) < bl + .95) q = { s: q.s, lat: c * (bl + .95) }; // le carré d'arbre dépasse jamais dans la rue : 20 cm de trottoir entre les deux
        let ok = libreIci(q.s, q.lat, .4); for (const ds of [1, -1, 2, -2, 3, -3]) { if (ok) break; if (libreIci(q.s + ds, q.lat, .4)) { log.deplaces.push([+q.s.toFixed(1), +(q.s + ds).toFixed(1), "réservé"]); q = { s: q.s + ds, lat: q.lat }; ok = true; } }
        if (!ok) { log.sautes.push([+q.s.toFixed(1), +q.lat.toFixed(1), sorte]); continue; }
        const p = P(q.s, q.lat); x = p[0]; z = p[2];
      }
      const qL = Trajet.projette(x, z), dansLit = LITS.some(([a, b, l0, l1]) => qL.s > a && qL.s < b && qL.lat > l0 && qL.lat < l1); // (dans une plate-bande : pas de carré)
      arbreReel(x, z, h, cd, d, R, sorte, monk && jeune !== 2 && !dansLit, monk);
      if (jeune === 1) tuteurs(q.s, q.lat); // les trois piquets jaunes, comme ceux de l'arrondissement sur les photos de Lasnier
      ici.push([x, z]); log.places++;
    }
    const t = CARTE.arbres;
    for (let i = 0; i < t.length; i += 2) {
      const x = t[i], z = t[i + 1], q = Trajet.projette(x, z);
      if (ici.some(([a, b]) => Math.hypot(a - x, b - z) < 3.5)) continue; // déjà là, d'après l'inventaire
      if (q.lat < -9.5 && q.s > 462 && q.s < 548) continue; // le parc Garneau : l'inventaire de la Ville les a tous
      if (q.s > 100 && q.s < 125 && q.lat < -9 && q.lat > -26) { jeuneArbre(x, z, R); log.carte++; continue; } // le parvis De Biencourt (photos de Lasnier) : un jeune arbre de sorte inconnue
      if (Math.abs(q.lat) < 11) { const v = PHOTOS_SEULES.find((a) => a[1] === Math.sign(q.lat) && Math.abs(a[0] - q.s) < 4); if (!v || !libreIci(q.s, q.lat, .4)) continue; arbreReel(x, z, v[3], v[3] * .8, 22, R, v[2], true, q.s>=-155 && q.s<0); log.carte++; continue; }
      arbreReel(x, z, 8 + R() * 3, 7 + R() * 2, 30, R, "frene", false); log.carte++; // un arbre privé en retrait de la rue
    }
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
    // tourne : une rue parallèle à Monk (Briand) a sa plaque dans son sens à elle
    const pl = (s, lat, txt, tourne = 0) => { const uv = Enseignes.unique("rue" + txt, 300, 60, (g, w, h) => { g.fillStyle = ENCRE; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.fillRect(4, 4, w - 8, h - 8); g.fillStyle = "#e8322c"; g.fillRect(4, 4, w - 8, 8); texteAjuste(g, txt, w / 2, 35, w - 24, 36, { col: ENCRE }); }); const p = Trajet.point(s, lat), A = atelier(s); dans(A, p.x, HT, p.z, p.cap + Math.PI + tourne, () => { A.uni.cyl(0, 0, 0, .05, .05, 3.3, 6, N); A.ens.panneau(-.05, 2.95, .06, 1.9, .38, BLANC, uv); A.ens.empile(0, 0, 0, Math.PI); A.ens.panneau(-1.85, 2.95, .06, 1.9, .38, BLANC, uv); A.ens.depile(); }); poteau(s, lat, .14); };
    pl(-8, -8.3, "JACQUES-HERTEL"); pl(9.4, 8.4, "JACQUES-HERTEL"); pl(113, -8.6, "DE BIENCOURT"); pl(322, 8.5, "JOLICOEUR"); pl(342, -8.6, "JOLICOEUR"); pl(456, -8.4, "DU PARC-GARNEAU"); pl(471.7, -81.1, "BRIAND", Math.PI / 2); // Briand est parallèle à Monk (déc. 2026, Éric)
    // les nouvelles rues (déc. 2026) : Denonville au coin de Briand (nord-est) pis de Monk (Denonville-ouest), Briand au coin de la chapelle,
    // Springland aux coins de Briand pis de Monk
    if (NV) { const sl = (x, z) => { const q = Trajet.projette(x, z); return [q.s, q.lat]; }; pl(...sl(-45.2, -394.1), "DENONVILLE"); pl(...sl(-47.2, -376.6), "BRIAND", Math.PI / 2); }
    if (DEN_O) pl(DEN_O.s + DEN_O.d + 1.4, 8.4, "DENONVILLE");
    pl(653.4, -70.6, "SPRINGLAND"); pl(653.4, -8.3, "SPRINGLAND");

  }

  // ================================================================= CIEL ET LOINTAIN
  // Fondu à l’intérieur des extrémités et des cours du tronçon témoin.
  function poidsDen(x,z) {
    if(!NV || x<=-46.5 || x>=216) return 0;
    const marge=Math.min(x+46.5,216-x,z-courN(x)+8,courS(x)+8-z);
    return adouci(borne(marge/9,0,1));
  }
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
    // Voile d’altitude. Bruit périodique étiré, calculé une fois au premier rendu.
    const force={value:0};
    dome.material.onBeforeCompile=sh=>{
      const [c,g]=toile(512,256), im=g.createImageData(512,256), R=hasard(931);
      const bruit=Float32Array.from({length:65536},()=>R());
      const nv=(x,y,n)=>{
        const i=Math.floor(x),j=Math.floor(y),a=adouci(x-i),b=adouci(y-j);
        const h=(p,q)=>bruit[(p&(n-1))+256*(q&255)];
        return (1-b)*((1-a)*h(i,j)+a*h(i+1,j))+b*((1-a)*h(i,j+1)+a*h(i+1,j+1));
      };
      for(let y=0;y<256;y++)for(let x=0;x<512;x++){
        const k=4*(x+y*512),u=x/512,v=y/256+.061*Math.sin(TAU*u*2);
        let f=0;
        for(let n=4,w=.48;n<=128;n*=2,w*=.55)f+=w*nv(u*n,v*n*2,n);
        im.data[k]=im.data[k+1]=im.data[k+2]=255*borne((f-.43)*2.2,0,1);im.data[k+3]=255;
      }
      g.putImageData(im,0,0);
      sh.uniforms.voile={value:textureDe(c,true)};sh.uniforms.forceDen=force;
      sh.vertexShader='varying vec3 axeDen;\n'+sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n axeDen=position;');
      sh.fragmentShader='uniform sampler2D voile; uniform float forceDen; varying vec3 axeDen;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        if(forceDen>0.0){
          vec3 d=normalize(axeDen);
          vec2 uvC=vec2(d.x*.34+d.z*.18,d.y*.74+d.z*.073);
          float brume=texture2D(voile,uvC).r;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.963,1.),forceDen*(.52*brume+.24*exp(-max(0.,d.y)*7.)));
        }`);
    };
    // nuages dodus
    const nu = new Forge(), bas = teinte("#cfe6fa");
    for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU + R() * .3, r = 300 + R() * 260, y = 105 + R() * 110, s = 9 + R() * 11; nu.empile(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r, -a + Math.PI / 2); const k = 4 + ((R() * 3) | 0); for (let j = 0; j < k; j++) { const t = j / (k - 1) - .5, z = s * (1.15 - Math.abs(t) * 1.1) * (.85 + R() * .3); nu.boule(t * s * 4.4, z * .35, (R() - .5) * s * .6, z, z * .78, z * .8, bas, BLANC, 10, 7); } nu.depile(); }
    const nuages = new THREE.Mesh(nu.geometrie(false), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); nuages.renderOrder = -4; scene.add(nuages);
    let precedent=0;
    function eclairageDen(position, soleil, ambiance) {
      const t=poidsDen(position.x,position.z);
      if(t===precedent) return;
      precedent=t;
      force.value=t;
      nuages.material.transparent=t>0;
      nuages.material.depthWrite=t===0;
      nuages.material.opacity=1-t;
      nuages.visible=t<1;
      dome.material.color.setRGB(1-.45*t,1-.22*t,1);
      soleil.color.setHex(0xfff2d6); soleil.color.g-=.04*t; soleil.color.b-=.06*t;
      // Filtre PCF de largeur variable. Même carte d'ombres, même résolution.
      soleil.shadow.radius=1+.42*t;
      soleil.intensity=.6+.245*t;
      ambiance.intensity=.74+.025*t;
      ambiance.groundColor.setHex(0xb9a6d0); ambiance.groundColor.r+=.115*t; ambiance.groundColor.g+=.112*t; ambiance.groundColor.b-=.022*t;
    }
    return { dome, nuages, eclairageDen };
  }

  // Panorama simplifié à partir des positions de rue. Le reflet se déplace avec
  // la caméra sans rendre une seconde fois la ville dans chaque fenêtre.
  function verreDen(atlas){
    const [c,g]=toile(2048,256), R=hasard(2205);
    const ciel=g.createLinearGradient(0,0,0,256);
    ciel.addColorStop(0,"#4776ae");ciel.addColorStop(.69,"#b9d8eb");ciel.addColorStop(1,"#697481");
    g.fillStyle=ciel;g.fillRect(0,0,2048,256);
    for(const b of NV?.BAT || []) if(b.rue==="Denonville"){
      const xs=b.pts.map(p=>p[0]), x=Math.min(...xs), h=(FACADES[b.id]?.H || (FACADES[b.id]?.n || 2)*3.2)*8;
      g.fillStyle="#453f3e";g.fillRect((x+60)*7,226-h,(Math.max(...xs)-x)*7,h);
    }
    for(const [x,,id,,,d] of NV?.arbresRue || []){
      if(!id)continue;
      const h=Math.min(150,16+d*2.35),cx=(x+60)*7;
      g.fillStyle="#423c32";g.fillRect(cx-d*.035,226-h,d*.07,h);
      for(let i=0;i<120;i++){
        const a=R()*TAU,r=Math.sqrt(R())*.35*h;
        g.fillStyle=i%4?"#294735":"#557442";g.beginPath();
        g.arc(cx+r*Math.cos(a),226-h*.72+r*Math.sin(a),h*(.02+.067*R()),0,TAU);g.fill();
      }
    }
    const panorama=textureDe(c,false),m=new THREE.MeshBasicMaterial({map:atlas});
    m.onBeforeCompile=sh=>{
      sh.uniforms.panoramaDen={value:panorama};
      sh.vertexShader="varying vec3 xyzDen, nDen;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n xyzDen=position; nDen=normal;");
      sh.fragmentShader="uniform sampler2D panoramaDen; varying vec3 xyzDen, nDen;\n"+sh.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        vec3 vue=normalize(xyzDen-cameraPosition);
        vec3 rayon=reflect(vue,normalize(nDen));
        float ras=1.0-abs(dot(vue,normalize(nDen)));
        vec3 p=xyzDen+rayon*(14.0/max(.42,abs(rayon.z)));
        vec2 q=clamp(vec2((p.x+60.)*7./2048.,.117+p.y/32.),.001,.999);
        vec3 reflet=texture2D(panoramaDen,q).rgb;
        diffuseColor.rgb=mix(diffuseColor.rgb*.72,reflet,.20+.43*ras*ras);
      `);
    };
    return m;
  }
  // ================================================================= ASSEMBLAGE
  function batir(scene, progres) {
    Enseignes.init();
    atlasMonk.init();
    const mats = {
      mur: new THREE.MeshLambertMaterial({ map: Matieres.brique(), vertexColors: true }),
      pierre: new THREE.MeshLambertMaterial({ map: Matieres.pierre(), vertexColors: true }),
      uni: new THREE.MeshLambertMaterial({ vertexColors: true }),
      deco: new THREE.MeshLambertMaterial({ map: atlasDeco(), vertexColors: true }),
      grille: new THREE.MeshLambertMaterial({ map: Matieres.grille(), vertexColors: true, alphaTest: .45, side: THREE.DoubleSide }),
      chausseeDen: Matieres.chausseeDen(),
      route: new THREE.MeshLambertMaterial({ map: Matieres.asphalte(), vertexColors: true }),
      verreAbri: new THREE.MeshBasicMaterial({color:0x9ac6d0,transparent:true,opacity:.24,depthWrite:false,side:THREE.DoubleSide}),
      betonDen: new THREE.MeshLambertMaterial({ map: Matieres.trottoir(true), vertexColors: true }),
      trottoir: new THREE.MeshLambertMaterial({ map: Matieres.trottoir(), vertexColors: true }),
      pave: new THREE.MeshLambertMaterial({ map: Matieres.pave(), vertexColors: true }),
      dalles: new THREE.MeshLambertMaterial({ map: Matieres.dalles(), vertexColors: true }),
      pelouseDen: new THREE.MeshLambertMaterial({map: Matieres.pelouseDen(), vertexColors:true}),
      gazon: new THREE.MeshLambertMaterial({ map: Matieres.gazon(), vertexColors: true }),
      marque: new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
      fonte: new THREE.MeshLambertMaterial({ map: Matieres.fonte(), vertexColors: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), // les plaques podotactiles
      regards: new THREE.MeshLambertMaterial({ map: Matieres.regards(), vertexColors: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), // couvercles d'égout pis grilles
    };
    mats.briqueFine = mats.briqueFineO = Matieres.parement();
    mats.briqueDen = Matieres.parement(false,true);
    mats.pierreFine = Matieres.parement(true);
    mats.ferFin = mats["ferFin~"] = Matieres.ferronnerie();
    const etapes = [() => sol(scene, mats), marquage, batiments, () => terrain(scene, mats), mobilier, vegetation, () => { nouvellesRues(); monkNord(); briandSud(); arcDeRue(S_ARRIVEE, "ARRIVÉE", "#1f7fe0", "#ffffff"); nomsDeRue(); }];
    etapes.forEach((e, i) => { e(); progres && progres((i + 1) / etapes.length); });
    mats.panneauxMonk = new THREE.MeshLambertMaterial({ map: atlasMonk.texture(), vertexColors:true });
    mats.ens = new THREE.MeshLambertMaterial({ map: Enseignes.texture(), vertexColors: true, alphaTest: .5 });
    mats.verreDen=verreDen(mats.ens.map);
    mats.photo = new THREE.MeshLambertMaterial({ map: Photos.texture(), vertexColors: true }); // les vraies photos (facades.js)
    Object.assign(mats, { murO: mats.mur, "uni~": mats.uni, "deco~": mats.deco, "grille~": mats.grille }); // (les mêmes matières, d'autres seaux)
    ch.livre(scene, mats, ["mur", "pierre", "uni", "uni~", "briqueFine", "briqueDen", "pierreFine"]);
    const arbresLod = [];
    if (ARBRES_REALISTES) { // les carrés d'arbres : de proche pis de loin, chacun ses mailles (cachées au départ : arbresVus choisit)
      const a = Arbres3D.materiaux(), garde = (wx, wz) => { const q = Trajet.projette(wx, wz); return sousRoues(q.s, q.lat).type !== "rue"; };
      const libere = function () { this.array = null; }; // une fois rendu dans la carte graphique, la copie du téléphone sert plus
      const maille = (f, m) => {
        if (!f.I.length) return null; const g = f.geometrie(), me = new THREE.Mesh(g, m); me.castShadow = me.receiveShadow = true; me.matrixAutoUpdate = false; if (m === a.feuilles) me.customDepthMaterial = a.ombre; me.visible = false; scene.add(me);
        for (const at of Object.values(g.attributes || {}).concat(g.index ? [g.index] : [])) if (at && at.onUpload) at.onUpload(libere);
        return me;
      };
      for (const c of cellules.values()) {
        const P = { fb: new Forge(), ff: new Forge() }, L = { fb: new Forge(), ff: new Forge() };
        // (la version légère, juste pour le milieu du parc Garneau : partout ailleurs, l'arbre pis le buisson restent au complet)
        for (const t of c.arbres) { const r = hasard(t.graine); Arbres3D.arbre(P.fb, P.ff, t.x, t.y, t.z, r() * TAU, t.nom, t.h, t.cd, t.d, t.cr, r, c.parc ? L : null, garde, t.naturel, t.den); }
        for (const p of c.plantes || []) Arbres3D.buisson(P.ff, p.x, p.y, p.z, hasard(p.graine), p.o, c.parc ? L.ff : null);
        const nb = c.arbres.length + (c.plantes || []).length;
        arbresLod.push({ x: c.sx / nb, z: c.sz / nb, parc: !!c.parc, proche: [maille(P.fb, a.ecorce), maille(P.ff, a.feuilles)].filter(Boolean), loin: [maille(L.fb, a.ecorce), maille(L.ff, a.feuilles)].filter(Boolean), pres: null });
      }
      cellules.clear();
    }
    // Top qualité partout : l'arbre pis le buisson au complet, de proche comme de loin, sauf au milieu du parc Garneau, loin des rues
    // (au complet à moins de 36 m, 40 m pour revenir; la version légère plus loin). Déc. 2026, Éric : « je veux tous les arbres pis
    // buissons top qualité, à part le milieu du parc » (avant, la version légère prenait la place passé 85 m).
    // vue : { x, y, z, fx, fy, fz } (la caméra pis où elle regarde) : ce qui est au complet passé le brouillard (500 m de profondeur) se
    // dessine pas, ni de proche ni de loin (on le voit pas : c'est juste la couleur de la brume).
    const arbresVus = (p, vue) => { for (const c of arbresLod) {
      const d = Math.hypot(p.x - c.x, p.z - c.z), cut = c.parc ? (c.pres ? 40 : 36) : Infinity, pres = d < cut;
      const brume = vue ? (c.x - vue.x) * vue.fx + (c.z - vue.z) * vue.fz - 45 > BRUME : false, etat = brume ? null : pres;
      if (etat !== c.pres || c.brume !== brume) { c.pres = etat; c.brume = brume; for (const m of c.proche) m.visible = etat === true; for (const m of c.loin) m.visible = etat === false; } } };
    ARBRES_VUS = arbresVus; livreGarees(scene);
    for (const { cv, pts } of PEINTURES) { const f = new Forge(); f.quad(...pts, BLANC, [0, 0, 1, 1]); const m = new THREE.Mesh(f.geometrie(), new THREE.MeshLambertMaterial({ map: textureDe(cv, false, 8), transparent: true, opacity: .9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.receiveShadow = true; scene.add(m); }
    // la porte de garage qui roule vers le haut quand les pompiers sortent
    const porte = { s: PORTE.s, mesh: null };
    if (PORTE.pos) {
      const f = new Forge(); f.panneau(0, -PORTE.h, 0, PORTE.w, PORTE.h, BLANC, uvDeco("garage"));
      const m = new THREE.Mesh(f.geometrie(), mats.deco); m.position.set(...PORTE.pos); m.rotation.y = PORTE.ry; m.castShadow = true; scene.add(m); porte.mesh = m;
    }
    return { ...ciel(scene), mats, porte, arbresVus, arbresLod, vus, garees: GAREES_LOD };
  }

  // Ce qu'il y a sous les roues : hauteur et type de surface.
  function sousRoues(s, lat) {
    const a = Math.abs(lat), c = lat > 0 ? 1 : -1, cb = courbe(c, s), bl = cb != null ? cb : bordure(c, s); // (la bordure avec ses coins ronds, comme le trottoir est dessiné)
    if (a < bl) return { h: bosse(s, lat), type: "rue" };
    for (const o of CARTE.ouvertures) if (o[1] === c && Math.abs(o[0] - s) < o[2] && (RUE(o) || (a > EXT && BATEAU(o)))) return { h: 0, type: "rue" };
    const h = hTrot(c, s) * borne((a - bl) / .25, 0, 1);
    if (c < 0 && s > PG.briandN && s < 664 && a > -PG.briand - PG.route && a < -PG.briand + PG.route) return { h: bosse(s, lat), type: "rue" }; // rue Briand (pis son dos d'âne)
    if (c < 0 && a >= -PG.briand + PG.route && Math.abs(s - PG.desm - PG.desmP * Math.max(0, a + PG.briand - PG.route - 4)) < PG.desmL) return { h: 0, type: "rue" }; // boulevard Desmarchais
    if (c < 0 && a > -PG.briand - PG.route - PG.coin && a <= -PG.briand - PG.route) for (const [cs, ds] of [[PG.nord + PG.route, 1], [PG.sud - PG.route, -1]]) { // les coins arrondis du parc
      const k = (s - cs) * ds; if (k >= 0 && k < PG.coin && Math.hypot(PG.coin - k, a - (-PG.briand - PG.route - PG.coin)) > PG.coin) return { h: 0, type: "rue" }; }
    if (c < 0 && s > 470 && s < 539.5 && a > 12.3 && a < 66.5) return { h: HT + .02, type: "gazon" }; // le parc
    if ((c < 0 && ((s > 44 && s < 104) || (s > 104.3 && s < 112.1) || (s > 261 && s < 274.5) || (s > 281 && s < 292.3)) && a > 10.5 && a < 17.3) || (c > 0 && s > 127.5 && s < 146 && a > 10.6)) return { h, type: "gazon" };
    return { h, type: "trottoir" };
  }
  // ================================================================= LES NOUVELLES RUES (déc. 2026)
  // La course part du parc Émery-Sauvé : Denonville (sens unique vers l'ouest) de la sortie du parc jusqu'à Briand, un bout de Briand,
  // le passage Albert-Millaire jusqu'à Monk, pis Cardinal en arrière du parc. Tout ça en (x, z) du monde (les données : nouvelles.js).
  // Coupe de Denonville (Street View oct. 2020) : trottoirs collés sur la bordure, petites cours de gazon, les arbres dans les cours.
  const NV = typeof NOUV !== "undefined" ? NOUV : null, TR = .9;
  // la profondeur de la cour d'une maison de Denonville ou de Cardinal : de sa façade à la ligne du trottoir (pour les escaliers)
  const galeriesRelevees = new Set((NV?.BAT || []).filter(b => b.rue === "Denonville").map(b => b.id));
  for (const id of [1228337756,1228337757,1228337761,1228337763,1228337764,1228337765,1228337766,1228337768,1228337769,
    1228337770,1228337771,1228337772,1226656368,1226656369,1226656370,1226656371,1226656372]) galeriesRelevees.add(id);
  const RECULS = new Map(); function reculCour(id) {
    if (RECULS.has(id)) return RECULS.get(id); let r = 3; const B = NV && NV.BAT.find((x) => x.id === id);
    if (B && B.rue === "Denonville") {
      // Le recul au milieu surestime la place du côté le plus serré.
      // Le minimum entre les deux polylignes est à une extrémité ou à un changement de pente.
      const [a, b] = B.pts, trot = B.cote > 0 ? NV.trotN : NV.trotS;
      const pente = (b[1] - a[1]) / (b[0] - a[0]);
      const ecart = x => B.cote * (zDe(trot, x) - a[1] - (x-a[0])*pente) - TR;
      r = Math.min(ecart(a[0]), ecart(b[0]));
      for (const [x] of trot) if ((x-a[0])*(x-b[0]) < 0) r = Math.min(r, ecart(x));
      r /= Math.hypot(1, pente);
      RECULS.set(id, r);
      return r;
    }
    if (B) { const mx = (B.pts[0][0] + B.pts[1][0]) / 2, mz = (B.pts[0][1] + B.pts[1][1]) / 2;
      r = mz - (zDe(NV.trotCS, mx) + TR); }
    r = borne(r, .8, 12); RECULS.set(id, r); return r; }
  const zDe = (pl, x) => { if (x <= pl[0][0]) return pl[0][1]; for (let i = 0; i < pl.length - 1; i++) if (x <= pl[i + 1][0]) { const a = pl[i], b = pl[i + 1]; return a[1] + ((x - a[0]) * (b[1] - a[1])) / (b[0] - a[0]); } return pl[pl.length - 1][1]; };
  const dPl = (pl, x, z) => { let m = 1e9; for (let i = 0; i < pl.length - 1; i++) { const a = pl[i], b = pl[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = borne(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); m = Math.min(m, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return m; };
  const dansPoly = (pg, x, z) => { let c = false; for (let i = 0, j = pg.length - 1; i < pg.length; j = i++) { const a = pg[i], b = pg[j]; if ((a[1] > z) !== (b[1] > z) && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  // décale une ligne de d mètres vers sa droite (pour une ligne qui va vers l'est : vers le sud)
  const decale = (pl, d) => pl.map((p, i) => { const a = pl[Math.max(0, i - 1)], b = pl[Math.min(pl.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - ((b[1] - a[1]) / L) * d, p[1] + ((b[0] - a[0]) / L) * d]; });
  const sDe = (x, z) => Trajet.projette(x, z).s, ateXZ = (x, z) => atelier(sDe(x, z));
  const dansXZ = (x, y, z, ry, fn) => { const A = ateXZ(x, z); dans(A, x, y, z, ry, () => fn(A)); };
  const capDe = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]); // le cap (comme Trajet) d'une ligne qui va de a vers b
  const RONDF = NV ? NV.rond.concat([NV.rond[0]]) : [];
  const PARC_N = [[124.5, -364.75], [126.1, -364.7], [133.6, -364.2], [178.6, -361.0], [183.3, -360.6]]; // le bord nord du parc, le long de Denonville
  // le dos d'âne de Denonville (dosDane : l'est, l'ouest) : 8 cm, en dos rond, d'une bordure à l'autre
  function bosseDen(x, z) {
    if (!NV) return 0; const [E, W] = NV.dosDane, t = (E[0] - x) / (E[0] - W[0]);
    return t > 0 && t < 1 ? .08 * (1 - (2 * t - 1) ** 2) : 0;
  }
  // Là où le kart roule avec le sol des nouvelles rues : Denonville (jusqu'au fond des cours), Briand, le passage, le parc
  const ZONES_NV = NV ? (() => {
    const zN = (x) => zDe(NV.trotN, x), zS = (x) => zDe(NV.trotS, x), xs = [-56, 40, 120, 192.6, 224];
    const den = xs.map((x) => [x, zN(x) - TR - 11]).concat(xs.slice().reverse().map((x) => [x, zS(x) + TR + 11]));
    return [den, decale(NV.briandN, 11).concat(decale(NV.briandN, -11).reverse()), NV.passage.slice(), NV.parc.slice()];
  })() : [];
  function dansNouv(x, z) { if (!NV || x < -112 || x > 230 || z < -436 || z > -300) return false; for (const pg of ZONES_NV) if (dansPoly(pg, x, z)) return true; return false; }
  // Ville de Montréal, T12 (05-12-2026), CC BY 4.0. Coupe à x=0, bordure incluse.
  // On conserve la limite des cours et une largeur uniforme hors raccords.
  const courN = x => zDe(NV.trotN,x)-TR, courS = x => zDe(NV.trotS,x)+TR;
  const bordN = x => courN(x)+2.99*Math.hypot(1,.06756);
  const bordS = x => courS(x)-2.86*Math.hypot(1,.06172);
  // Raccords des polygones municipaux aux bandes droites du jeu.
  const coinsDen = NV ? [
    [[-46.5,courN(-46.5)], ...[[-52.251, -393.913], [-53.61, -391.434], [-53.437, -391.315], [-53.255, -391.21], [-53.065, -391.12], [-52.868, -391.047], [-52.666, -390.99], [-52.459, -390.951], [-52.25, -390.928]], [-46.5,bordN(-46.5)]],
    [[-46.5,courS(-46.5)], ...[[-48.147, -379.067], [-49.902, -380.853], [-49.707, -381.036], [-49.497, -381.202], [-49.273, -381.349], [-49.038, -381.476], [-48.792, -381.582], [-48.538, -381.666], [-48.277, -381.729], [-48.013, -381.768], [-47.745, -381.784], [-47.478, -381.778]], [-46.5,bordS(-46.5)]],
    [[216,courN(216)], ...[[219.939, -375.826], [221.267, -375.739], [221.72, -375.799], [222.153, -376.011], [223.142, -374.295], [222.548, -373.807], [221.862, -373.431], [221.117, -373.19], [220.355, -373.094], [219.703, -373.096]], [216,bordN(216)]],
    [[216,courS(216)], ...[[219.985, -361.172], [220.84, -361.004], [222.172, -362.553], [221.897, -362.841], [221.597, -363.103], [221.277, -363.337], [220.937, -363.544], [220.58, -363.72], [220.209, -363.864], [219.827, -363.976], [219.437, -364.053], [219.042, -364.096]], [216,bordS(216)]]
  ] : [];
  // Albert-Millaire. Arrondir les changements de direction une seule fois, puis
  // utiliser les mêmes contours pour le sol, le dessin et les plantations.
  function sentier(points){
    let p=points;
    for(let k=0;k<2;k++){
      const r=[p[0]];
      for(let i=1;i<p.length;i++) for(const t of [.25,.75])
        r.push(p[i].map((v,j)=>p[i-1][j]*(1-t)+v*t));
      p=r.concat([p.at(-1)]);
    }
    return p;
  }
  const secondaire=sentier([[-103.3,-383.5],[-101.1,-384.3],[-99.6,-387.15],[-95,-389.68],[-92,-391.1],[-86,-393.4],[-76,-395.4],[-67.5,-397.65]]);
  const liaisonTable=sentier([[-106,-391.4],[-101.8,-391.7],[-97.1,-392.8],[-95.1,-392.35],[-94.2,-390.1]]);
  const dalleTable=[[-99,-393.95],[-95.37,-394.82],[-94.56,-391.58],[-98.2,-390.71]];
  const ilot=[[-99.6,-385.48],[-99.25,-385.39],[-93.8,-386.76],[-93.6,-387.17],[-94.53,-388.22],[-96,-387.86],[-99.3,-385.97]];
  const tourDalle=dalleTable.concat([dalleTable[0]]);
  const surRepos=(x,z)=>dPl(liaisonTable,x,z)<.81 || (x>=-99 && x<=-94.56 && (dansPoly(dalleTable,x,z)||dPl(tourDalle,x,z)<.001));
  function solXZ(x, z) {
    if (!NV) return { h: HT, type: "trottoir" };
    if (x >= -54 && x <= 224 && (x < -46.5 || x > 216)) {
      if (coinsDen.some(pg => dansPoly(pg,x,z))) return { h: HT, type: "trottoir" };
      if (z >= courN(x) && z <= courS(x)) return { h: 0, type: "rue" };
    }
    if (dPl(NV.briandN, x, z) < 5.2) return { h: 0, type: "rue" };
    if (x > -56 && x < 224) {
      if (z > bordN(x) && z < bordS(x)) return { h: bosseDen(x, z), type: "rue" };
      if (x >= -46.5 && x <= 216 && z >= courN(x) && z <= courS(x)) return { h: HT, type: "trottoir" };
    }
    if (dPl(NV.trotBriandO, x, z) <= TR || dPl(NV.trotBriandE, x, z) <= TR || dPl(NV.trotBriandE2, x, z) <= TR) return { h: HT, type: "trottoir" };
    if(x>=-99.6 && x<=-93.6 && dansPoly(ilot,x,z)) return {h:HT+.19,type:"gazon"};
    if ((x>=-107 && x<=-62 && (surRepos(x,z) || dPl(secondaire,x,z)<.94 || dPl(NV.alleePassage, x, z) < 1.1)) || dPl(RONDF, x, z) < 1.2 || NV.allees.some((a) => dPl(a, x, z) < 1.2)) return { h: HT + .028, type: "trottoir" };
    if (dansPoly(NV.jeux, x, z)) return { h: HT + .04, type: "gazon" };
    if (dansPoly(NV.rond,x,z)) return {h:HT+.027,type:"trottoir"};
    return { h: HT + .014, type: "gazon" };
  }
  // un quadrilatère à plat en (x, z), dans le seau de son s
  const q4 = (mat, a, b, c, d, y, col, ech = 3) => aPlat(ch.f(mat, sDe(a[0], a[1])), [a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], col, [a[0] / ech, a[1] / ech, c[0] / ech, c[1] / ech]);
  // la face d'une bordure (des deux bords), de a à b
  const faceB = (a, b, y0 = -.05, y1 = HT, col = teinte("#a8a6a0")) => { const u = ch.f("uni", sDe(a[0], a[1])); u.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], col); u.quad([b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]], col); };
  // un trottoir qui suit une ligne (demi-largeur TR), avec sa bordure du bord de la rue (cote : +1 à droite de la ligne, -1 à gauche)
  const trottoirL = (pl, cote, y = HT + .002) => { ruban("trottoir", pl, TR, y, teinte("#b2b1ad"), 3); const b = decale(pl, cote * TR); for (let i = 0; i < b.length - 1; i++) faceB(b[i], b[i + 1], -.05, y); };
  // les « RUE BARRÉE » au bout d'une rue qu'on bâtit pas plus loin : en travers de la ligne a→b, au point a, avec le mur invisible
  function barreeXZ(a, b, demi) {
    const cap = capDe(a, b), nx = Math.cos(cap), nz = -Math.sin(cap), n = Math.max(2, Math.round((demi * 2) / 3.1));
    for (let i = 0; i < n; i++) { const k = -demi + ((i + .5) * demi * 2) / n; dansXZ(a[0] + nx * k, 0, a[1] + nz * k, cap, (A) => treteau(A, i === n >> 1)); }
    murs.push([a[0] - nx * (demi + 1), a[1] - nz * (demi + 1), a[0] + nx * (demi + 1), a[1] + nz * (demi + 1)]);
  }
  function nouvellesRues() {
    if (!NV) return;
    const cRue = teinte("#6f7074"), cTrot = teinte("#b2b1ad"), cGaz = teinte("#4b7a2e"), R = hasard(4242);
    // ---- Denonville : la chaussée (de la bordure de Briand au bout), les trottoirs, les bordures, les cours
    const zN = (x) => zDe(NV.trotN, x), zS = (x) => zDe(NV.trotS, x), X1 = 222.4;
    const bordB = decale(NV.briandN, -5.2), xBordB = (z) => { for (let i = 0; i < bordB.length - 1; i++) { const a = bordB[i], b = bordB[i + 1]; if ((z - a[1]) * (z - b[1]) <= 0) return a[0] + ((z - a[1]) * (b[0] - a[0])) / (b[1] - a[1]); } return bordB[0][0]; };
    const xs = [-46.5]; for (let x = -40; x < X1; x += 8) xs.push(x); xs.push(...[...NV.trotN,...NV.trotS].map(p=>p[0]).filter(x=>x>-46.5 && x<216), 45.4, 50.1, 124.5, 126.1, 133.6, 178.6, 183.3, 192.6, X1); xs.sort((a, b) => a - b);
    const x0 = xs[0];
    // L’asphalte passe sous les raccords pour éviter une bande de gazon entre deux bordures.
    q4("chausseeDen", [xBordB(courN(x0)), courN(x0)], [x0, courN(x0)], [x0, courS(x0)], [xBordB(courS(x0)), courS(x0)], -.01, cRue, 8);
    q4("chausseeDen", [216,courN(216)], [X1,courN(X1)], [X1,courS(X1)], [216,courS(216)], -.014,cRue,8);
    const [E, W] = NV.dosDane;
    for (let i = 0; i < xs.length - 1; i++) {
      const xa = xs[i], xb = xs[i + 1];
      if (xa >= W[0] - .01 && xb <= E[0] + .01) { // le dos d'âne : des bandes qui montent pis redescendent, l'asphalte un brin plus foncé
        const n = 8; for (let k = 0; k < n; k++) { const a = xa + ((xb - xa) * k) / n, b = xa + ((xb - xa) * (k + 1)) / n, za = (x) => bordN(x), zb = (x) => bordS(x);
          const f = ch.f("chausseeDen", sDe(a, za(a))), p = (x, z) => [x, bosseDen(x, z) - .01, z];
          aPlat(f, p(a, za(a)), p(b, za(b)), p(b, zb(b)), p(a, zb(a)), fonce(cRue, .93), [a / 8, za(a) / 8, b / 8, zb(b) / 8]); }
      } else q4("chausseeDen", [xa, bordN(xa)], [xb, bordN(xb)], [xb, bordS(xb)], [xa, bordS(xa)], -.01, cRue, 8);
      // les trottoirs pis leurs bordures
      if (xb <= 216) for (const [lo,hi,bord] of [[courN,bordN,bordN],[bordS,courS,bordS]]) {
        const pt = (x,f) => [x,HT+.002,f(x)];
        ch.f("betonDen",sDe(xa,lo(xa))).quad(pt(xb,lo),pt(xa,lo),pt(xa,hi),pt(xb,hi),cTrot,[xb/3,0,xa/3,1]);
        // Bordure de granit biseautée et filet sombre au contact de l'asphalte.
        const sens=bord===bordN ? 1 : -1, f=ch.f("uni",sDe(xa,bord(xa)));
        const rub=(y0,d0,y1,d1,col)=>{
          const sommet=(x,y,d)=>[x,y,bord(x)-sens*d];
          const a=sens>0?xa:xb,b=sens>0?xb:xa;
          f.quad(sommet(a,y0,d0),sommet(b,y0,d0),sommet(b,y1,d1),sommet(a,y1,d1),col);
        };
        const usure=x=>fonce(teinte("#b9aa93"),.84+.14*Math.sin(x*1.27));
        rub(HT-.055,0,HT+.006,.035,[usure(xa),usure(xb),teinte("#c5bba5"),teinte("#c5bba5")]);
        rub(HT+.006,.035,HT+.006,.173,teinte("#dfd3be"));
        rub(HT+.006,.173,HT+.006,.19,teinte("#726956"));
        rub(-.005,-.19,-.005,0,[cRue,cRue,fonce(cRue,.44),fonce(cRue,.44)]);
        faceB([xa,bord(xa)],[xb,bord(xb)],-.05,HT-.055);
      }
      // les cours : 9 m de gazon en arrière des trottoirs (les bâtisses sont posées dessus); le long du parc, jusqu'au bord du parc
      q4("pelouseDen", [xa, zN(xa) - TR - 9], [xb, zN(xb) - TR - 9], [xb, zN(xb) - TR], [xa, zN(xa) - TR], HT + .012, teinte("#728a47"), 3.2);
      const parc = xa >= 124.5 - .01 && xb <= 183.3 + .01, fond = (x) => parc ? zDe(PARC_N, x) : zS(x) + TR + 9;
      q4("pelouseDen", [xa, zS(xa) + TR], [xb, zS(xb) + TR], [xb, fond(xb)], [xa, fond(xa)], HT + .012, teinte("#728a47"), 3.2);
    }
    // Découpage vertical des coins, y compris les arcs concaves. Même contour pour les roues.
    for (const pg of coinsDen) {
      const abscisses = [...new Set(pg.map(p=>p[0]))].sort((a,b)=>a-b);
      const lignes = pg.slice(1).map((p,i)=>[pg[i],p]);
      for (const [a,b] of lignes) faceB(a,b,-.05,HT+.002);
      for (let i=1;i<abscisses.length;i++) {
        const a=abscisses[i-1], b=abscisses[i], m=(a+b)/2;
        const coupes=lignes.filter(([p,q])=>(p[0]-m)*(q[0]-m)<0)
          .map(([p,q])=>x=>p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0])).sort((u,v)=>u(m)-v(m));
        for(let j=0;j<coupes.length;j+=2) {
          const lo=coupes[j], hi=coupes[j+1];
          q4("trottoir",[a,lo(a)],[b,lo(b)],[b,hi(b)],[a,hi(a)],HT+.002,cTrot);
        }
      }
    }
    // la ligne d'arrêt blanche au STOP de Briand, pis les trois triangles jaunes du dos d'âne (base à l'est, pointe à l'ouest)
    { const xl = -44.6, f = ch.f("marque", sDe(xl, zS(xl))); aPlat(f, [xl - .3, .006, (zN(xl) + zS(xl)) / 2], [xl + .3, .006, (zN(xl) + zS(xl)) / 2], [xl + .3, .006, bordS(xl) - .2], [xl - .3, .006, bordS(xl) - .2], teinte("#f4f4ee"), [0, 0, 1, 1]); }
    { const jaune = teinte("#ffd21a"), zc = (zN(W[0]) + zS(W[0])) / 2, f = ch.f("marque", sDe(W[0], zc));
      for (const dz of [-(bordS(W[0])-bordN(W[0]))/3, 0, (bordS(W[0])-bordN(W[0]))/3]) { const z = zc + dz, b0 = [E[0] - .35, bosseDen(E[0] - .35, z) + .003, z - .85], b1 = [E[0] - .35, bosseDen(E[0] - .35, z) + .003, z + .85], t = [W[0] + .4, bosseDen(W[0] + .4, z) + .003, z];
        const i0 = f.P.length / 3; f.s(...b0, 0, 1, 0, jaune); f.s(...b1, 0, 1, 0, jaune); f.s(...t, 0, 1, 0, jaune); f.I.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 1); } }
    // ---- Briand (le bout entre le passage pis Cardinal) : la chaussée, les trottoirs, barrée aux deux bouts
    ruban("route", NV.briandN, 5.2, -.012, cRue);
    trottoirL(NV.trotBriandO, -1); trottoirL(NV.trotBriandE, 1); trottoirL(NV.trotBriandE2, 1); // (les lignes descendent vers le sud : +1, c'est l'ouest)
    { const b = NV.briandN; barreeXZ([b[0][0] + (b[1][0] - b[0][0]) * .15, b[0][1] + (b[1][1] - b[0][1]) * .15], b[1], 5); const n = b.length - 1; barreeXZ([b[n][0] - (b[n][0] - b[n - 1][0]) * .3, b[n][1] - (b[n][1] - b[n - 1][1]) * .3], b[n - 1], 5); }
    barreeXZ([X1 - 3, (zN(X1 - 3) + zS(X1 - 3)) / 2], [X1 - 10, (zN(X1 - 10) + zS(X1 - 10)) / 2], (bordS(X1) - bordN(X1)) / 2); // Denonville, au bout à l'est
    // Albert-Millaire. Axe OSM conservé. Raccord latéral estimé depuis les deux entrées.
    ch.f("gazon", -130).toit(NV.passage, HT + .012, cGaz);
    ruban("betonDen", NV.alleePassage, 1.1, HT + .028, cTrot, 3);
    ruban("betonDen", secondaire, .94, HT + .026, cTrot, 3);
    ruban("betonDen", liaisonTable, .81, HT+.031, cTrot, 3);
    ch.f("betonDen",-130).toit(dalleTable,HT+.035,cTrot);
    const bordureIlot=ch.f("uni",-130);
    bordureIlot.toit(ilot,HT+.18,teinte("#584630"));
    for(let j=0;j<ilot.length;j++){
      const [x,z]=ilot[j], [xx,zz]=ilot[(j+1)%ilot.length];
      const l=Math.hypot(xx-x,zz-z);
      dansXZ(x,HT,z,-Math.atan2(zz-z,xx-x),({uni:u})=>{
        u.boite(-.025,0,-.075,l+.025,.19,.075,teinte("#989083"));
        u.boite(-.025,.19,-.075,l+.025,.21,.075,teinte("#c6bcaa"));
      });
      murs.push([x,z,xx,zz]);
    }
    const assise = (x,z,cap,table=false) => {
      const bois=teinte("#a47d56"), fer=teinte("#333a39");
      dansXZ(x,HT+(table ? .035 : .016),z,cap,({uni:u})=>{
        const latte=(y,a,b,i)=>u.boite(-.92,y,a,.92,y+.047,b,fonce(bois,1-.055*(i%3)));
        if (table) {
          // Table municipale, deux cadres tubulaires cintrés sur la dalle.
          const acier=teinte("#343a38"), boisClair=teinte("#cd9b64");
          function planche(y,z,i){
            u.boite(-.96,y,z-.064,.96,y+.048,z+.064,fonce(boisClair,1-i%3*.069));
            for(const x of [-.66,.66]) u.disque(x,y+.049,z,.012,6,acier);
          }
          for(let i=0;i<6;i++) planche(.742,(i-2.5)*.136,i);
          for(const k of [-1,1]) for(let i=-1;i<=1;i++)planche(.415,k*.73+i*.136,i+1);
          for(const x of [-.66,.66]){
            u.boite(x-.034,.68,-.39,x+.034,.742,.39,acier);
            for(const k of [-1,1]){
              const profil=[[.24,.69],[.12,.22],[.13,.13],[.18,.06],[.25,.032],[.73,.032],[.81,.058],[.858,.12],[.858,.30],[.81,.38],[.54,.38]];
              for(let j=1;j<profil.length;j++){
                const point=([z,y])=>[x,y,k*z];
                u.tige(point(profil[j-1]),point(profil[j]),.032,7,acier);
              }
              u.boite(x-.032,.38,k*.73-.195,x+.032,.415,k*.73+.195,acier);
            }
          }
          for(const x of [-.66,.66]) u.tige([x,.19,-.135],[x,.19,.135],.03,7,acier);
          u.tige([-.66,.19,0],[.66,.19,0],.03,7,acier);
          emprise(u,-.96,-.93,.96,.93);
        } else {
          for(let i=0;i<5;i++) latte(.43,-.24+.1*i,-.15+.1*i,i);
          for(let i=0;i<5;i++) latte(.54+i*.084,-.24-i*.019,-.18-i*.019,i);
          for(const dx of [-.7,.7]) {
            u.tige([dx,.95,-.31],[dx,.42,-.2],.035,6,fer);
            u.tige([dx,.41,-.25],[dx,.41,.24],.042,6,fer);
            for(const k of [-1,1]) u.tige([dx,.44,k*.12],[dx,0,k*.26],.04,6,fer);
          }
        }
      });
      if(table) return;
      const r=.27, d=.92-r;
      for(const k of [-1,0,1]) ronds.push({x:x+k*d*Math.cos(cap),z:z-k*d*Math.sin(cap),r});
    };
    const corbeille = (x,z) => {
      dansXZ(x,HT,z,0,({uni:u})=>{
        u.cyl(0,0,0,.27,.31,.84,12,teinte("#41443e"));
        for(let i=0;i<14;i++) u.cyl(.30*Math.cos(i*TAU/14),.06,.30*Math.sin(i*TAU/14),.021,.021,.74,4,teinte("#756453"));
        u.cyl(0,.82,0,.35,.32,.07,14,teinte("#616662")); u.disque(0,.898,0,.235,14,N);
      }); ronds.push({x,z,r:.35});
    };
    // Détente sous les arbres et mobilier donnant sur Monk.
    assise(-99.8,-388.75,.5);
    assise(-96.8,-392.8,.235,true);
    assise(-81.5,-396.2,Math.PI-.23);
    const coteMonk = Trajet.point(-136.1,-9.35), poub=Trajet.point(-134.6,-9.35);
    assise(coteMonk.x,coteMonk.z,coteMonk.cap-Math.PI/2);
    corbeille(poub.x,poub.z);
    const jardin=hasard(991382470);
    for(let x=-99.2;x< -93.9;x+=.37)for(let z=-388;z< -385.4;z+=.36){
      if(!dansPoly(ilot,x,z)||dPl(ilot.concat([ilot[0]]),x,z)<.2)continue;
      plante3D(x,HT+.18,z,jardin()<.16?PLANTES.graminee(.63):PLANTES.arbuste(.25,.28+jardin()*.21),jardin);
    }
    // Petit support incliné visible dans la plate-bande depuis Monk.
    dansXZ(-98.32,HT+.18,-386.06,.24,({uni:u})=>{
      u.cyl(0,0,0,.033,.033,.82,7,N);
      u.quad([-.14,.76,-.21],[-.14,.86,.21],[.14,.86,.21],[.14,.76,-.21],teinte("#ddd9cd"));
    });
    { const u=ch.f("uni",-130);
      u.disque(-101.2,HT+.036,-383.73,.34,16,teinte("#55504a"));
      const x=-127.82, lat=-7.55, p=Trajet.point(x,lat);
      dansXZ(p.x,HT,p.z,p.cap,({uni:f})=>{
        f.cyl(0,0,0,.105,.064,4.3,8,N);
        for(const k of [-1,1]) f.tige([0,4.1,0],[k*.32,4.88,0],.035,6,N);
        f.cyl(0,4.86,0,.34,.39,.12,12,CREME); f.cyl(0,4.98,0,.4,.27,.12,12,N);
      }); poteau(x,lat,.15);
    }
    // Émery-Sauvé, réouverture 2024. Les volumes intérieurs sont estimés sur la photo municipale.
    ch.f("gazon",-50).toit(NV.parc,HT+.014,cGaz);
    ruban("betonDen",RONDF,1.2,HT+.028,cTrot,3);
    for(const a of NV.allees) ruban("betonDen",a,1.2,HT+.029,cTrot,3);
    ch.f("betonDen",-50).toit(NV.rond,HT+.027,cTrot);
    ch.f("uni",-50).toit(NV.jeux,HT+.04,teinte("#31afd0"));
    ruban("uni",NV.jeux.concat([NV.jeux[0]]),.11,HT+.046,teinte("#864786"),3);
    const centreX=151.65, centreZ=-343.2;
    dansXZ(centreX,HT+.04,centreZ,0,({uni:u})=>{
      const prune=teinte("#5d276e"), lime=teinte("#b4dc32"), metal=teinte("#c4cbd0"), ivoire=teinte("#e7ddc8"), sol=teinte("#4e5362");
      const tube=(a,b,col=ivoire,r=.024)=>u.tige(a,b,r,6,col);
      const obstacle=(x,z,r)=>ronds.push({x:centreX+x,z:centreZ+z,r});
      // Passerelles et garde-corps à barreaux
      function passerelle(x0,x1,y0,y1,z) {
        const l=Math.hypot(x1-x0,y1-y0);
        u.empile(x0,y0,z,0,1,1,1,0,Math.atan2(y1-y0,x1-x0));
        u.boite(0,-.12,-.59,l,0,.59,sol);
        for(const k of [-.56,.56]) {
          tube([0,.86,k],[l,.86,k],ivoire,.036);
          for(let i=0;i<=l;i+=.17) tube([i,0,k],[i,.86,k],ivoire,.016);
        }
        u.depile();
        for(let x=x0+.32;x<x1;x+=.64) obstacle(x,z,.56);
      }
      passerelle(-4.55,-2.6,.05,.78,-.45);
      passerelle(-1.2,1.5,.78,1.51,-.45);
      for(const [x,h,col] of [[-1.9,.78,"#ffb525"],[2.2,1.51,"#ff6a32"]]) {
        u.boite(x-.72,h-.14,-1.19,x+.72,h,.29,sol);
        for(const xx of [x-.69,x+.69]) for(const z of [-1.14,.24]) {
          u.cyl(xx,0,z,.075,.075,h+1.85,8,prune);
          u.boule(xx,h+1.85,z,.08,.09,.08,prune,prune,6,4);
          for(const y of [h,h+.9]) u.cyl(xx,y,z,.094,.094,.055,8,ivoire);
        }
        tube([x-.68,h+.91,-1.14],[x+.68,h+.91,-1.14]);
        for(let i=-.6;i<=.61;i+=.15) tube([x+i,h,-1.14],[x+i,h+.91,-1.14]);
        const a=[x-.67,h+1.13,.24],b=[x+.67,h+1.13,.24],c=[x+.67,h+1.83,.24];
        u.tri(a,b,c,teinte(col)); u.tri(c,b,a,teinte(col)); tube(a,c,prune,.04);
        obstacle(x,-.45,.84);
        // Glissades à sortie horizontale, petite en inox et grande mauve.
        const couleur=x<0?metal:teinte("#993b98");
        for(let i=0;i<8;i++) {
          const y=t=>.14+(h-.14)*(1+Math.cos(Math.PI*t/8))/2;
          const dz=.32, dy=y(i+1)-y(i), l=Math.hypot(dz,dy);
          u.empile(x,y(i),.26+i*dz,0,1,1,1,-Math.atan2(dy,dz));
          u.boite(-.37,-.06,0,.37,0,l+.012,couleur);
          for(const k of [-.37,.37]) u.boite(k-.034,-.05,0,k+.034,.16,l+.012,couleur);
          u.depile();
          if(i%2===0) obstacle(x,.45+i*dz,.4);
        }
      }
      for(const z of [-.86,-.04]) tube([3.73,.06,z],[2.7,1.79,z],lime,.041);
      for(let i=0;i<6;i++) {
        const x=3.66-i*.143; tube([x,.14+i*.255,-.86],[x,.14+i*.255,-.04],lime,.047);
      }
      obstacle(3.38,-.45,.52);
      // Panneau de jeu ajouré et roues tactiles
      u.boite(-.64,.28,.88,.64,1.21,.96,prune);
      u.boite(-.56,.36,.97,.56,1.13,1,ivoire);
      for(let i=0;i<4;i++) for(let j=0;j<2;j++)
        u.boule(-.39+i*.26,.58+j*.31,1.02,.096,.096,.075,(i+j)%2?lime:prune);
      for(const x of [-.63,.63]) u.cyl(x,0,.92,.054,.054,1.3,6,prune);
      obstacle(-.37,.92,.35); obstacle(.37,.92,.35);
    });
    // Mobilier et végétation du sous-bois, hors des quatre allées.
    assise(151,-333.4,Math.PI);
    assise(163,-337,Math.PI*1.5,true);
    for(const [x,z] of [[138,-332],[170,-342],[148,-359],[158,-321]]) {
      for(let i=0;i<15;i++) {
        const a=jardin()*TAU, d=jardin()*3.5;
        const px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;
        if(NV.allees.every(l=>dPl(l,px,pz)>2.7) && dPl(RONDF,px,pz)>2.6)
          plante3D(px,HT+.02,pz,PLANTES.graminee(.35+jardin()*.55),jardin);
      }
    }
    // ---- Cardinal, en arrière du parc : la chaussée, les trottoirs, barrée aux bouts
    ruban("route", NV.cardinal, 4.6, -.012, cRue); trottoirL(NV.trotCN, 1); trottoirL(NV.trotCS, -1);
    ruban("gazon", decale(NV.trotCS, TR + 4), 4, HT + .012, cGaz, 5);
    { const c = NV.cardinal, n = c.length - 1; barreeXZ([c[1][0] + 4, (c[1][1] + c[2][1] * .02) / 1.02], c[2], 4.6); barreeXZ([c[n][0] - 6, c[n][1] - (c[n][1] - c[n - 1][1]) * 6 / Math.hypot(c[n][0] - c[n - 1][0], c[n][1] - c[n - 1][1])], c[n - 1], 4.6); }
    // ---- les poteaux de bois du côté sud, avec leur lampadaire cobra au-dessus de la rue, pis les fils
    const tetes = [];
    for (const [x, z0p] of NV.poteaux) {
      const z = zS(x) + TR + .35; // au bord du trottoir, du côté des cours (Street View oct. 2020; les points relevés tombaient dans la rue)
      dansXZ(x, HT, z, 0, (A) => { const u = A.uni, b = teinte("#7a5d45"), bc = teinte("#9c7b5c"), g = teinte("#50545c"), h = 10.4;
        u.cyl(0, -.1, 0, .17, .12, h + .1, 8, b); u.boite(-1.15, h - 1.05, -.07, 1.15, h - .9, .07, bc);
        for (const k of [-1, -.35, .35, 1]) u.cyl(k, h - .9, 0, .045, .035, .2, 6, teinte("#e6edf5"));
        u.cyl(0, 7.6, 0, .1, .1, .2, 6, g); u.tige([0, 7.7, 0], [0, 8.1, -.9], .045, 6, g); u.tige([0, 8.1, -.9], [0, 8.2, -2.2], .04, 6, g); // le bras du cobra
        u.boite(-.2, 7.98, -2.75, .2, 8.2, -2.05, g); u.boite(-.15, 7.93, -2.65, .15, 7.98, -2.15, teinte("#f4f1dc")); });
      tetes.push([x, z]); ronds.push({ x, z, r: .2 });
    }
    { const u = ch.f("uni", sDe(tetes[0][0], tetes[0][1])), fil = teinte("#2a2b2f");
      for (let i = 0; i < tetes.length - 1; i++) for (const k of [-1, -.35, .35, 1]) { const a = tetes[i], b = tetes[i + 1], y = HT + 10.4 - .72, n = 6;
        for (let j = 0; j < n; j++) { const t0 = j / n, t1 = (j + 1) / n, sag = (t) => .45 * 4 * t * (1 - t); u.tige([a[0] + (b[0] - a[0]) * t0 + k, y - sag(t0), a[1] + (b[1] - a[1]) * t0], [a[0] + (b[0] - a[0]) * t1 + k, y - sag(t1), a[1] + (b[1] - a[1]) * t1], .012, 3, fil); } } }
    // ---- les pancartes : l'ARRÊT au coin de Briand (côté sud), les losanges du dos d'âne avec la flèche, le 30
    if (!PANC.max30) textesPancartes();
    // (la pancarte en avant du poteau : le poteau a 4,5 cm de rayon, la face est à 5,6 cm; avant, le poteau passait par-dessus le dessin)
    const pan = (x, z, ry, liste) => { const dos = teinte("#9aa0a6"); dansXZ(x, HT, z, ry, (A) => { A.uni.cyl(0, 0, 0, .045, .04, 3.3, 6, dos);
      for (const [uv, w, h, y, rz = 0, plaque = true] of liste) { A.ens.empile(0, y, 0, 0, 1, 1, 1, 0, rz); A.ens.panneau(-w / 2, -h / 2, .056, w, h, BLANC, uv); A.ens.depile(); if (plaque) { A.uni.empile(0, y, 0, 0, 1, 1, 1, 0, rz); A.uni.boite(-w / 2, -h / 2, .046, w / 2, h / 2, .054, dos); A.uni.depile(); } } }); ronds.push({ x, z, r: .06 }); };
    pan(NV.stop[0], NV.stop[1], Math.PI / 2, [[PANC.arret, .75, .75, 2.4, 0, false]]);
    { const xb = E[0] + 14; pan(xb, zS(xb) + TR + .3, Math.PI / 2, [[PANC.dosDane, .55, .55, 2.85, Math.PI / 4], [PANC.fleche, .55, .3, 2.32]]); pan(xb, zN(xb) - TR - .3, Math.PI / 2, [[PANC.dosDane, .55, .55, 2.85, Math.PI / 4], [PANC.fleche, .55, .3, 2.32]]); }
    { const x = NV.poteaux[3][0] + 1.2; pan(x, zS(x) + TR + .3, Math.PI / 2, [[PANC.max30, .52, .69, 2.75], [PANC.tab30, .5, .2, 2.2]]); }
    // ---- le coin nord-ouest de Briand (Street View oct. 2020, k00NO) : l'ARRÊT avec le sens unique au-dessus au bout du trottoir, la
    // borne-fontaine (avec sa tige jaune) juste à l'est, la pancarte de stationnement interdit devant le 2303 (pas de chars entre elle pis le
    // coin); pis la borne-fontaine devant le k8 (k08N), sur sa plaque de fonte carrée.
    { const borneXZ = (x, z) => { dansXZ(x, HT, z, 0, (A) => { const u = A.uni, r = teinte("#ff4a3d"); u.boite(-.3, 0, -.3, .3, .009, .3, teinte("#45474b"));
        u.cyl(0, 0, 0, .2, .17, .62, 10, r); u.boule(0, .64, 0, .18, .16, .18, r); u.boite(-.3, .36, -.07, .3, .5, .07, r);
        u.tige([0, .76, -.04], [.05, 2.1, -.07], .024, 6, teinte("#ffd21f")); u.boite(.022, 1.9, -.098, .078, 2.02, -.042, teinte("#fff7d6")); }); ronds.push({ x, z, r: .22 }); };
      borneXZ(-44, bordN(-44) - .45); borneXZ(109, bordN(109) - .6);
      pan(-46.1, bordN(-46.1) - .3, Math.PI / 2, [[PANC.arret, .75, .75, 2.25, 0, false], [PANC.sensUnique, .6, .2, 2.85]]);
      pan(-39, bordN(-39) - .3, Math.PI / 2, [[PANC.pInterdit, .3, .6, 2.2]]); }
    // ---- les chars stationnés des deux bords (Street View oct. 2020 : la rue est pleine des deux bords). Ceux qu'on voit dans les images
    // (k00 à k13, nord pis sud, pis les vues en biais) sont à leur place, de leur sorte pis de leur couleur; les bouts que les images montrent
    // pas sont comblés au même pas (sortes pis couleurs de la rue). Jamais au coin de Briand (jusqu'à la pancarte), devant l'entrée du
    // 233-748, à 5 m des bornes-fontaines, devant la cour du 702-283, sur les lignes jaunes (les triangles du dos d'âne, au sud : le char
    // de k05S est ôté), ni là où les images montrent la place vide; au sud, rien devant le
    // parc (pas d'image de ce bord-là, pis les bolides sortent du parc par là). Tous vers l'ouest (sens unique), sauf le pick-up rouge (k02S).
    { const Rg = hasard(9090), COLS = ["#f4f5f7", "#f4f5f7", "#a7adb6", "#a7adb6", "#27292e", "#27292e", "#70767f", "#d8262b", "#1d2f5e", "#2b62c8"], SORTES = ["berline", "berline", "hatch", "vus", "vus"];
      const NORD = [[-36.42, "vus", "#f4f5f7"], [-30.62, "hatch", "#a7adb6"], [-23.53, "berline", "#f4f5f7"], [-17.63], [-11.76], [-5.87, "berline", "#27292e"], [.13, "vus", "#27292e"],
        [9.94, "vus", "#27292e"], [15.78, "vus", "#2b62c8"], [21.45], [27.12], [32.79], [38.8, "fourgonnette", "#a7adb6"], [52.4, "vus", "#27292e"], [58.48, "berline", "#1d2f5e"],
        [64, "hatch"], [69.43, "hatch", "#f4f5f7"], [79.5], [99.6], [117.7], [124, "hatch", "#a7adb6"], [136.76], [142.45], [147.92, "hatch", "#2b62c8"], [153.78], [159.65],
        [165.94, "berline", "#27292e"], [173.5], [181.1, "berline", "#27292e"], [189.19, "vus", "#f4f5f7"], [205.4, "berline", "#f4f5f7"], [210.9, "berline", "#27292e"]];
      const SUD = [[-39.22, "berline", "#2b62c8"], [-32.08, "vus", "#f4f5f7"], [-25.8, "berline", "#a7adb6"], [-19.39], [-12.99], [-6.3, "vus", "#d8262b", true], [-.24, "vus", "#d8262b"],
        [7.6], [15.49, "vus", "#d8262b"], [21.23, "vus", "#1d2f5e"], [27.17, "berline", "#27292e"], [32.9], [38.22, "berline", "#a7adb6"], [43.5, "berline", "#27292e"],
        [56.18, "vus", "#f4f5f7"], [62.19, "hatch"], [68.2, "hatch", "#2b62c8"], [78.62], [84.02], [89.44, "vus", "#a7adb6"], [96, "berline", "#f4f5f7"],
        [179.6], [189.44, "berline", "#a7adb6"], [194.95, "hatch"], [200.47, "berline", "#a7adb6"], [205.82, "berline", "#d8262b"], [211]];
      for (const [liste, c] of [[NORD, 1], [SUD, -1]]) for (const [x, sorte, couleur, versEst] of liste) {
        const nom = sorte || SORTES[(Rg() * SORTES.length) | 0], col = couleur || COLS[(Rg() * COLS.length) | 0], M = MODELES_AUTO[nom];
        const zb = (X) => (c > 0 ? bordN(X) : bordS(X)), dx = 2, dz = zb(x + 1) - zb(x - 1), n = Math.hypot(dx, dz), ex = dx / n, ez = dz / n; // (ex, ez) : vers l'est le long de la bordure
        const nx = -ez * c, nz = ex * c, off = .25 + M.W / 2, cx = x + nx * off, cz = zb(x) + nz * off; // (nx, nz) : de la bordure vers le milieu de la rue
        const cap = Math.atan2(-ex, -ez) + (versEst ? Math.PI : 0), y = (bosseDen(cx - ex * 1.35, cz) + bosseDen(cx + ex * 1.35, cz)) / 2;
        GAREES.push({ nom, col, x: cx, z: cz, y, cap, s: 1e4 + x, lat: 0, L: M.L, demi: M.W / 2, nv: true });
        const P = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => [cx + ex * a * M.L / 2 + nx * b * M.W / 2, cz + ez * a * M.L / 2 + nz * b * M.W / 2]);
        for (let k = 0; k < 4; k++) murs.push([P[k][0], P[k][1], P[(k + 1) % 4][0], P[(k + 1) % 4][1]]); } }
    // Coordonnée longitudinale du registre, fosses recalées sur la bordure du jeu.
    for (const [x, z0b, id, no, nom, dhp, mesure, plantation] of NV.arbresRue) {
      if (!id) {
        const r=hasard(Math.round(x*100)), k=r();
        arbreReel(x,z0b,10+k*5,8+k*4,34+k*22,r,"norvege",false);
        continue;
      }
      const fosse=id!==249883, cote=Math.abs(z0b-zN(x))<Math.abs(z0b-zS(x))?1:-1;
      const bord=cote>0?bordN:bordS, z=fosse?bord(x)-cote*.72:z0b;
      if (fosse) {
        const u=ch.f("uni",sDe(x,z)), cap=Math.atan2(2,bord(x+1)-bord(x-1));
        u.empile(x,HT,z,cap);
        carreArbre(u,hasard(id),1.1,1.6,null,false);
        // Texture de sol dans la fosse, sans déplacement des arbres du registre.
        const terre=ch.f("pelouseDen",sDe(x,z));
        terre.empile(x,HT,z,cap);
        const pied=Math.min(.42,dhp/200+.05), brin=hasard(id+723);
        // Ombre de contact et transition terre-herbe. 35 sommets partagés par fosse.
        const origine=terre.P.length/3;
        for(let j=0;j<=6;j++) for(let i=0;i<=4;i++){
          const a=(i-2)*.27, b=(3-j)*.79/3;
          const t=adouci(borne((Math.hypot(a,b)-pied*.81)/.30,0,1));
          const herbe=mele(teinte("#486220"),teinte("#92a445"),brin());
          const c=mele(teinte("#473324"),herbe,t);
          terre.s(a,.023,b,0,1,0,c,i*.23,j*.25);
          const k=origine+i+5*j;
          if(i<4 && j<6) terre.I.push(k,k+1,k+5,k+1,k+6,k+5);
        }
        terre.depile();
        // Brins courts dans les limites du carré, teintes calculées au chargement.
        for(let j=0;j<56;j++){
          const a=brin()-.5,b=(brin()-.5)*1.5;
          if(Math.hypot(a,b)<pied) continue;
          const h=.06+.08*brin(), v=.007+.009*brin();
          const c=mele(teinte("#5e7e29"),teinte("#bcc957"),brin());
          for(const sens of [-1,1]){
            const k=u.s(a-v,.022,b+sens*v,0,1,0,fonce(c,.51));
            u.s(a+.03*sens,h,b,0,1,0,c);
            u.s(a+v,.022,b-sens*v,0,1,0,fonce(c,.51));
            if(sens<0) u.I.push(k,k+1,k+2);
            else u.I.push(k,k+2,k+1);
          }
        }
        u.depile();
      }
      const d=dhp+(2026-mesure)*(dhp<15 ? .65 : .35);
      const petit=nom==="lilas"||nom==="pommetier", jeune=plantation===2026;
      const h=jeune?2.2+.2*d:Math.min(petit?6:18,2.3+.31*d);
      const cd=jeune ? .55+.17*d:Math.min(h*.84,.55+d*(nom==="ginkgo" ? .18 : .26));
      arbreReel(x,z,h,cd,d,hasard(id),nom,false,true,true);
    }
    const loinAllees = (x, z, m) => !surRepos(x,z) && dPl(liaisonTable,x,z)>1.15 && dPl(secondaire,x,z)>1.25 && dPl(NV.alleePassage, x, z) > m && dPl(RONDF, x, z) > m && NV.allees.every((a) => dPl(a, x, z) > m) && !dansPoly(NV.jeux, x, z) && Math.hypot(x - 140.3, z + 355.9) > 7;
    // Positions cartographiées, silhouettes estimées sur les vues des deux entrées.
    // Indexées par coordonnées pour ne pas changer de taille à chaque ajout de décor.
    const profilsPassage={
      "-81.7,-386.0":["norvege",12,8,39],"-80.8,-391.4":["frene",13,8,40],
      "-78.9,-396.4":["tilleul",11,7,29],"-70.4,-388.8":["norvege",12,8,36],
      "-76.5,-387.4":["tilleul",10,6,31],"-88.3,-384.4":["frene",14,9,46],
      "-68.9,-394.6":["frene",7,4,16],"-74.8,-393.1":["norvege",13,9,45],
      "-73.0,-400.3":["norvege",12,8,40],"-72.8,-406.1":["tilleul",11,7,29],
      "-77.6,-402.9":["frene",14,9,42],"-82.7,-399.8":["tilleul",12,8,38],
      "-87.7,-396.3":["norvege",14,10,48],"-98.0,-395.3":["frene",13,9,43],
      "-92.9,-401.4":["tilleul",12,8,32],"-95.9,-400.9":["norvege",14,9,45],
      "-99.2,-399.9":["frene",12,7,32],"-102.8,-398.9":["colonne",10,3.4,25],
      "-100.6,-389.8":["norvege",12,8,38]
    };
    for(const [x,z] of NV.arbresPassage){
      const profil=profilsPassage[x.toFixed(1)+","+z.toFixed(1)];
      if(!profil || !loinAllees(x,z,1.55)) continue;
      const [nom,h,cd,d]=profil;
      arbreReel(x,z,h,cd,d,hasard(Math.round(x*1e5+z*100)),nom,false,true);
    }
    for (const [x, z] of NV.arbresParc) { if (!loinAllees(x, z, 2.2)) continue; const k = R(); arbreReel(x, z, 12 + k * 6, 10 + k * 5, 45 + k * 30, R, ["argente", "frene", "tilleul", "chene", "norvege"][(R() * 5) | 0],false,true); }
    // ---- le départ dans le parc : le damier en travers de l'allée, pis l'arche DÉPART
    { const a = Parcours.point(0), b = Parcours.point(1), pa = Trajet.point(a.s, a.lat), pb = Trajet.point(b.s, b.lat), cap = Math.atan2(pb.x - pa.x, pb.z - pa.z), f = ch.f("marque", a.s);
      const ux = Math.sin(cap), uz = Math.cos(cap), nx = Math.cos(cap), nz = -Math.sin(cap), n = 10, k = 3, L = 1.2, D = 3.4;
      for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const e0 = -D + (i * 2 * D) / n, e1 = -D + ((i + 1) * 2 * D) / n, d0 = -L / 2 + (j * L) / k, d1 = -L / 2 + ((j + 1) * L) / k, y = HT + .035, p = (e, d) => [pa.x + nx * e + ux * d, y, pa.z + nz * e + uz * d];
        aPlat(f, p(e0, d0), p(e1, d0), p(e1, d1), p(e0, d1), (i + j) % 2 ? teinte("#ffffff") : teinte(ENCRE), [0, 0, 1, 1]); }
      arche(pa.x, pa.z, cap, 4.3, "DÉPART", "#1f7fe0", "#ffffff", HT); }
    // ---- les cours de Denonville pis de Cardinal : les clôtures, les haies, les arbustes pis les bacs que les images montrent (Street View
    // oct. 2020 pis sept. 2023, relevé releve/denonville-2026.md; déc. 2026, Éric : « les maisons sont pas bien faites »). Sur la ligne du
    // trottoir, avec une barrière ouverte devant la porte (ou le bas de l'escalier).
    { const COURS = { 1332108217: "fer+cedres", 1332108218: "haie", 1332108219: "blanche", 1332108220: "blanche", 1332108221: "arbustes", 1332108222: "fer",
        1332108224: "blanche", 1332108225: "blanche", 1332108226: "blanche", 1332108228: "haie", 1332108229: "haie", 1332108230: "fer+arbuste", 1332108231: "blanche+arbustes",
        1248459717: "blanche", 1248459718: "haie", 1248459727: "blanche", 1248459730: "blanche", 1248459701: "fer", 1248459702: "fer",
        1248459840: "frost", 1248459841: "fer", 1248459868: "blanche", 1248459862: "haie", 1248459861: "blanche", 1248459859: "bacs", 1248600602: "frost",
        1331764307: "fer", 1331764306: "fer", 1331764305: "fer", 1331764304: "fer", 1248459902: "bacs" };
      const ligne = (B, x) => B.rue === "Cardinal" ? zDe(NV.trotCS, x) + TR : B.cote > 0 ? zDe(NV.trotN, x) - TR : zDe(NV.trotS, x) + TR;
      const segment = (u, x0, z0, x1, z1, f) => { const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz); if (l < .2) return; murs.push([x0,z0,x1,z1]); u.empile(x0, HT, z0, -Math.atan2(dz, dx)); f(l); u.depile(); };
      const fer = (u, l, col, h = .95, pas = .12) => { const c = teinte(col); for (let x = 0; x <= l + .01; x += Math.max(.6, l / Math.ceil(l / 1.8))) u.boite(x - .025, 0, -.025, x + .025, h + .04, .025, c);
        u.boite(0, h - .04, -.015, l, h, .015, c); u.boite(0, .1, -.015, l, .14, .015, c); for (let x = pas; x < l - .02; x += pas) u.boite(x - .008, .1, -.008, x + .008, h, .008, c); };
      for (const [id, sorte] of Object.entries(COURS)) {
        const B = NV.BAT.find((x) => x.id === +id); if (!B) continue; const F = FACADES[+id], P = B.pts[0], Q = B.pts[1], ouest = P[0] < Q[0] ? P : Q, est = P[0] < Q[0] ? Q : P;
        const xf = (f) => B.cote > 0 ? ouest[0] + (est[0] - ouest[0]) * f : est[0] + (ouest[0] - est[0]) * f; // les fractions des façades : de l'ouest au nord, de l'est au sud
        let fp = .5; const els = F && F.R ? F.R.el : []; const dr = els.find((e) => e[0] === "droit"), po = els.find((e) => e[0] === "porte" && (e[5]?.y ?? 1) < 1.6), pe = els.find((e) => e[0] === "perron");
        if (dr && B.rue !== "Denonville") fp = dr[2]; else if (pe) fp = (pe[1] + pe[2]) / 2; else if (dr) fp = dr[2]; else if (po) fp = (po[1] + po[2]) / 2;
        if (+id === 1332108217) fp = .14; // portillon à gauche de la galerie, côté Briand
        const coin = +id === 1332108217;
        // Limite privée du raccord municipal, au lieu de prolonger le trottoir droit.
        const limite = x => coin && x < -46.5 ? zDe([coinsDen[0][1],coinsDen[0][0]],x) : ligne(B,x);
        const xa = coin ? -51.97 : ouest[0] + .1, xb = est[0] - .1, xg = borne(xf(fp), xa + .7, xb - .7), dz = B.cote > 0 ? -.15 : .15, z = (x) => limite(x) + dz, u = ch.f("uni", sDe(xa, z(xa))), R = hasard(+id % 100000);
        let morceaux = [[xa, xg - .6], [xg + .6, xb]];
        const largeur = Math.hypot(Q[0]-P[0], Q[1]-P[1]);
        const acces = accesGaleries(els, largeur, reculCour(+id));
        const pieds = acces.trajets.map(t => t.point(t.longueur, 0, HT)[0] / largeur);
        if (dr && pe && B.rue === "Denonville") pieds.push(dr[2]);
        for (const fraction of pieds) {
          const pied = xf(fraction);
          morceaux = morceaux.flatMap(([a,b]) => [[a, Math.min(b,pied-.57)], [Math.max(a,pied+.57), b]]).filter(([a,b]) => b-a > .2);
        }
        for (const s of sorte.split("+")) {
          if (s === "fer" || s === "blanche") for (const [a, b] of morceaux) segment(u, a, z(a), b, z(b), (l) => fer(u, l, s === "fer" ? "#1e2023" : "#efefeb", s === "fer" ? .9 : .85, s === "fer" ? .12 : .1));
          else if (s === "frost") for (const [a, b] of morceaux) segment(u, a, z(a), b, z(b), (l) => { const g = teinte("#9da2a6"); for (let x = 0; x <= l + .01; x += Math.max(.6, l / Math.ceil(l / 2.4))) u.cyl(x, 0, 0, .03, .03, 1.2, 6, g); u.tige([0, 1.18, 0], [l, 1.18, 0], .022, 5, g); ch.f("grille", sDe(a, z(a))).quad([a, HT, z(a)], [b, HT, z(b)], [b, HT + 1.15, z(b)], [a, HT + 1.15, z(a)], teinte("#b9bdc1"), [0, 0, l * 2, 2.3]); });
          else if (s === "cedres") {
            // 2307–2309. wxzw3ksL18WMHdJ6wkbtNg de face, NbwtaoDLZAAFSvU9VOYUGg sur Briand.
            // Feuillage étagé, dans les mêmes mailles que les autres plantations.
            const cedre=(x,zc,h,lat) => {
              const o={...PLANTES.arbuste(.34,h),haie2309:true,taille:.32,teinte:[.78,.88,.65]};
              plante3D(x,HT-.08,zc,{...o,n:62,ry:1.12},R);
              if(lat) plante3D(x,HT+.51,zc,{...o,n:60,ry:h-1.03},R);
              plante3D(x,HT+h-.92,zc,{...o,n:65,ry:.9,rx:.34},R);
            };
            for(const [a,b] of morceaux){
              const n=Math.max(1,Math.ceil((b-a-.86)/.42));
              if(b-a<.87) continue;
              for(let i=0;i<=n;i++){
                const x=a+.43+(b-a-.86)*i/n+(a===xa ? .10 : 0);
                cedre(x,limite(x)-.85,1.36+.09*R(),false);
              }
            }
            // Suivre le trottoir oblique de Briand jusqu'au fond du mur latéral.
            const [nord,sud]=NV.trotBriandE, pente=(nord[0]-sud[0])/(nord[1]-sud[1]);
            const cote=zc=>sud[0]+(zc-sud[1])*pente+(TR+.86)*Math.hypot(1,pente);
            const fin=Math.min(...B.pts.map(p=>p[1]));
            const angle=sud[1],xx=cote(angle);
            segment(u,xa,z(xa),xx,angle,l=>fer(u,l,"#242624",.89));
            segment(u,xx,angle,cote(fin),fin,l=>fer(u,l,"#394838",1.22,.16));
            for(let i=0;i<3;i++) cedre(-51.36-i*.12,-394.84-i*.22,1.53+i*.38,true);
            const nb=Math.ceil((angle-fin)/.41);
            for(let i=0;i<=nb;i++){
              const zz=angle+(fin-angle)*i/nb;
              cedre(cote(zz),zz,1.98+.13*R()+.40*Math.max(0,1-i/4),true);
            }
          }
          else if (s === "haie") for (const [a, b] of morceaux) for (let x = a + .3; x < b - .2; x += .55) plante3D(x, HT + .03, z(x) - dz * 3, PLANTES.arbuste(.4 + R() * .08, .8 + R() * .25), R); // (les haies des images font ~1 m)
          else if (s === "arbustes" || s === "arbuste") for (const f of s === "arbuste" ? [.25] : [.2, .8]) { const x = xf(f), zc = B.cote > 0 ? ligne(B, x) - 1.6 : ligne(B, x) + 1.6; plante3D(x, HT + .03, zc, PLANTES.arbuste(.42, .55), R); }
          else if (s === "bacs") for (const f of [.22, .78]) { const x = xf(f), zc = B.cote > 0 ? ligne(B, x) - .9 : ligne(B, x) + .9, v = ch.f("uni", sDe(x, zc)); v.boite(x - .45, HT, zc - .22, x + .45, HT + .42, zc + .22, teinte("#8c6c4c")); plante3D(x, HT + .44, zc, PLANTES.arbuste(.4, .4), R); }
        }
      }
    }
    // ---- Denonville nord : l'entrée entre 1332108233 pis 1248459748 (Street View oct. 2020, k07N) : 7,9 m de large, avec les murs de
    // côté des deux voisins qu'on voit de la piste. Au fond, la clôture de planches brunes; le garage de cour, on le bâtit pas (règle
    // « cabanons pis garages de cour ») (déc. 2026)
    { const B1 = NV.BAT.find((b) => b.id === 1332108233), B2 = NV.BAT.find((b) => b.id === 1248459748);
      if (B1 && B2) { const xa = B1.pts[0][0], xb = B2.pts[1][0], z0 = (x) => zN(x) - TR - .02, P = 14.5;
        q4("route", [xa, z0(xa)], [xb, z0(xb)], [xb, z0(xb) - P], [xa, z0(xa) - P], HT + .016, teinte("#6f6d6a"), 4);
        const fz = z0((xa + xb) / 2) - P, u = ch.f("uni", sDe(xa, fz)), joint = teinte("#5c4130");
        murs.push([xa,fz,xb,fz]);
        u.boite(xa, HT, fz - .05, xb, 1.8, fz, teinte("#6b4c35")); for (let x = xa + .15; x < xb - .05; x += .15) u.boite(x - .012, HT, fz, x + .012, 1.8, fz + .02, joint); } }
  }
  // Une arche gonflable de départ/arrivée, en travers d'une rue qui va au cap donné (demi : de chaque bord du centre)
  function arche(x, z, cap, demi, txt, c1, c2, y0 = 0) {
    const A = ateXZ(x, z), a = teinte(c1), b = teinte(c2), w = demi * 2 + .6;
    const uv = Enseignes.unique("arche" + txt, 780, 112, (g, W, H) => { for (let i = 0; i < 28; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#fff" : ENCRE; g.fillRect(i * 28, j * 28, 28, 28); } g.fillStyle = c1; rond(g, 84, 8, W - 168, H - 16, 24); g.fill(); texteAjuste(g, txt, W / 2, H / 2 + 2, W - 210, 74, { col: c2 }); });
    dans(A, x, y0, z, cap + Math.PI, () => {
      for (const sx of [-1, 1]) { const xx = sx * demi; for (let i = 0; i < 7; i++) A.uni.boule(xx, .5 + i * .86, 0, .62, .6, .62, i % 2 ? b : a, undefined, 12, 8); }
      A.uni.boite(-demi - .3, 5.75, -.35, demi + .3, 7.55, .35, a); A.ens.panneau(-demi - .2, 5.82, .36, w - .4, 1.66, BLANC, uv); A.ens.empile(0, 0, 0, Math.PI); A.ens.panneau(-demi - .2, 5.82, .36, w - .4, 1.66, BLANC, uv); A.ens.depile();
      for (let i = 0; i < 9; i++) { const xx = -demi + i * (demi * 2 / 8); A.uni.boule(xx, 7.85, 0, .3, .34, .3, teinte(["#ff5fa0", "#ffd34d", "#4fd0ff", "#8fe04f"][i % 4]), undefined, 8, 6); }
    });
    const nx = Math.cos(cap), nz = -Math.sin(cap); for (const sx of [-1, 1]) ronds.push({ x: x + nx * sx * demi, z: z + nz * sx * demi, r: .65 });
  }
  // ---- Monk au nord de Jacques-Hertel jusqu'à Denonville (Street View août 2024) : le passage piéton jaune vis-à-vis le passage Albert-
  // Millaire, les triangles « cédez » jaunes avant, la balise PRIORITÉ PIÉTONS sur la ligne du centre, l'abribus devant le 5757,
  // Denonville-ouest, pis Monk barrée plus au nord (on bâtit pas encore jusqu'au pont)
  function monkNord() {
    const jaune = teinte("#ffd21a"), sP = -132.2, cRue = teinte("#6f7074"), cTrot = teinte("#b2b1ad");
    for (let l = -DEMI_RUE + .25; l < DEMI_RUE - .3; l += 1.15) zone("marque", sP - 1.6, sP + 1.6, l, l + .6, .008, jaune); // les bandes du passage piéton
    for (const [s0, sens, l0, l1] of [[sP + 2.4, 1, -DEMI_RUE + .3, -.3], [sP - 2.4, -1, .3, DEMI_RUE - .3]]) { const f = ch.f("marque", s0); // les triangles, la pointe vers ceux qui arrivent
      for (let l = l0; l + .7 <= l1 + .01; l += .95) { const a = P(s0, l, .009), b = P(s0, l + .7, .009), c = P(s0 + sens * .95, l + .35, .009), i0 = f.P.length / 3; f.s(...a, 0, 1, 0, jaune); f.s(...b, 0, 1, 0, jaune); f.s(...c, 0, 1, 0, jaune); f.I.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 1); } }
    { const p = Trajet.point(sP + 4.6, 0), A = atelier(sP + 4.6); if (!PANC.max30) textesPancartes(); // la balise flexible PRIORITÉ PIÉTONS, sur la ligne du centre
      dans(A, p.x, 0, p.z, p.cap + Math.PI, () => { A.uni.cyl(0, 0, 0, .13, .13, .06, 10, N); A.uni.cyl(0, .06, 0, .035, .035, .95, 6, teinte("#f2f2ee")); for (const r of [0, Math.PI]) { A.ens.empile(0, .62, 0, r); A.ens.panneau(-.16, -.42, .04, .32, .84, BLANC, PANC.priorite); A.ens.depile(); } A.uni.boite(-.16, .2, -.035, .16, 1.04, .035, jaune); });
      poteau(sP + 4.6, 0, .15); }
    pancartes(sP + 2.2, 7.3, "sud", [[PANC.pietons, .6, .6, 2.6]]); pancartes(sP - 2.2, -7.3, "nord", [[PANC.pietons, .6, .6, 2.6]]); // les pancartes du passage piéton
    abribus(-121.4, -9.4);
    // Denonville-ouest : la chaussée pis ses trottoirs sur 40 m, barrée au bout
    if (DEN_O) { const { s, d } = DEN_O;
      zone("route", s - d, s + d, DEMI_RUE - .3, 46, -.012, cRue, 8);
      for (const [a, b, k] of [[s - d - 1.9, s - d, s - d], [s + d, s + d + 1.9, s + d]]) { zone("trottoir", a, b, EXT, 46, HT + .002, cTrot, 3); const u = ch.f("uni", k); for (let l = EXT; l < 46; l += 6) { const l2 = Math.min(46, l + 6), A0 = P(k, l, -.05), B0 = P(k, l2, -.05), A1 = P(k, l, HT), B1 = P(k, l2, HT), cF = teinte("#a8a6a0"); u.quad(A0, B0, B1, A1, cF); u.quad(B0, A0, A1, B1, cF); } }
      for (const l of [-3.3, 0, 3.3]) { const p = Trajet.point(s + l, 42), A = atelier(s); dans(A, p.x, 0, p.z, p.cap + Math.PI / 2, () => treteau(A, l === 0)); } solide(s - d - 2, 42.5, s + d + 2, 42.5); }
    // Monk, barrée au nord du coin
    for (const l of [-4.7, -1.6, 1.6, 4.7]) { const p = Trajet.point(-170, l), A = atelier(-170); dans(A, p.x, 0, p.z, p.cap, () => treteau(A, Math.abs(l) < 2)); barre(-170, l, 1.0, 1.32); }
    solide(-170.6, -13, -170.6, 13);
  }
  // ---- Briand au sud du parc Garneau jusqu'à Springland (août 2024, sept. 2025) : côté ouest une bande de gazon entre la bordure pis le
  // trottoir, côté est le trottoir collé sur la bordure, des petites cours des deux bords. Springland jusqu'à Monk, avec ses trottoirs.
  function briandSud() {
    const cTrot = teinte("#b2b1ad"), cGaz = teinte("#4b7a2e"), cF = teinte("#a8a6a0"), bL = PG.briand, r = PG.route, s0 = 556, s1 = 654.2;
    ruban("route", [P(s0 - .5, bL), P(668, bL)].map((p) => [p[0], p[2]]), r, -.012, teinte("#6f7074"));
    const face = (sa, la, sb, lb) => { const u = ch.f("uni", sa), A0 = P(sa, la, -.05), B0 = P(sb, lb, -.05), A1 = P(sa, la, HT), B1 = P(sb, lb, HT); u.quad(A0, B0, B1, A1, cF); u.quad(B0, A0, A1, B1, cF); };
    // ouest : gazon (1,4 m), trottoir (1,8 m), cour jusqu'aux façades
    zone("gazon", s0, s1, bL + r, bL + r + 1.4, HT + .012, cGaz, 5); zone("trottoir", s0, s1, bL + r + 1.4, bL + r + 3.2, HT + .002, cTrot, 3); zone("gazon", s0, s1, bL + r + 3.2, -62.6, HT + .012, cGaz, 5);
    for (let s = s0; s < s1; s += 7) face(s, bL + r, Math.min(s1, s + 7), bL + r);
    // est : trottoir sur la bordure, cour
    zone("trottoir", s0, 667.8, bL - r - 1.8, bL - r, HT + .002, cTrot, 3); zone("gazon", s0, 667.8, -88.4, bL - r - 1.8, HT + .012, cGaz, 5);
    for (let s = s0; s < 667.8; s += 7) face(s, bL - r, Math.min(667.8, s + 7), bL - r);
    face(s1, bL + r, s1, bL + r + 3.2); face(667.8, bL - r - 1.8, 667.8, bL - r);
    // Springland : les trottoirs de chaque bord, de Briand jusqu'au trottoir de Monk
    for (const [a, b, k] of [[654.2, 656, 656], [666, 667.8, 666]]) { zone("trottoir", a, b, bL + r + .2, -EXT, HT + .002, cTrot, 3); for (let l = bL + r; l < -EXT; l += 6) face(k, l, k, Math.min(-EXT, l + 6)); }
    // barrée : Briand au sud de Springland, Monk au sud de Springland
    for (const l of [-72.3, -75.6, -78.9]) { const p = Trajet.point(669.5, l), A = atelier(669.5); dans(A, p.x, 0, p.z, p.cap + Math.PI, () => treteau(A, l === -75.6)); barre(669.5, l, 1.0, 1.32); }
    solide(670, -66, 670, -85);
    for (const l of [-4.7, -1.6, 1.6, 4.7]) { const p = Trajet.point(673, l), A = atelier(673); dans(A, p.x, 0, p.z, p.cap + Math.PI, () => treteau(A, Math.abs(l) < 2)); barre(673, l, 1.0, 1.32); }
    solide(673.6, -13, 673.6, 13);
  }
  // ---- Les bâtisses des nouvelles rues, dans le même moule que celles de la carte : Denonville pis Cardinal (12 m de profond, la façade
  // d'abord), Briand sud pis Springland, pis celles de Monk au nord qui manquaient à la carte. La façade : le côté le plus proche de sa rue.
  const aire = (pts) => { let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; } return a; };
  const devantDe = (pts, dist, code, autres = "A") => { let k = 0, m = 1e9; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 2.5) return; const d = dist((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); if (d < m) { m = d; k = i; } }); return typeof autres === "string" && autres.length === pts.length ? autres.slice(0, k) + code + autres.slice(k + 1) : pts.map((p, i) => (i === k ? code : autres)).join(""); };
  const distMonk = (x, z) => Math.abs(Trajet.projette(x, z).lat);
  function nouvellesBatisses() {
    if (!NV) return [];
    const out = [], deja = new Set(CARTE.batiments.map((b) => b.id));
    const entre = (id, pts, f) => { if (deja.has(id)) return; deja.add(id); // (les points arrivent dans le sens de la carte : l'aire positive, les façades vers dehors)
      let sx = 0, sz = 0; for (const p of pts) { sx += p[0]; sz += p[1]; } const q = Trajet.projette(sx / pts.length, sz / pts.length), F0 = FACADES[id];
      out.push({ id, s: q.s, l: q.lat, f, pt: pts.flat(), n: F0 && F0.n != null ? F0.n : 2, c: (F0 && F0.mur) || "#a6463b", t: (F0 && F0.t) || "#e2ddd4", p: "plat", nv: true }); };
    for (const b of NV.BAT) entre(b.id, b.pts, "RPAP");
    for (const [id, a] of Object.entries(NV.BS)) { let pts = NV.L(a); if (aire(pts) < 0) pts = pts.reverse(); const c = pts.reduce((o, p) => [o[0] + p[0] / pts.length, o[1] + p[1] / pts.length], [0, 0]), sp = Trajet.projette(c[0], c[1]).s > 665;
      entre(+id, pts, devantDe(pts, (x, z) => { const q = Trajet.projette(x, z); return sp ? Math.abs(q.s - 661) : Math.abs(q.lat - PG.briand); }, "R")); }
    for (const [id, a] of Object.entries(NV.MN)) { let pts = NV.L(a); if (aire(pts) < 0) pts = pts.reverse(); entre(+id, pts, devantDe(pts, distMonk, "M")); }
    return out;
  }
  // La hauteur d'une bâtisse (comme dans batiments)
  const hauteurDe = (b) => { const F0 = FACADES[b.id], n = F0 && F0.n != null ? F0.n : b.n; return F0 && F0.H ? F0.H : b.x === "eglise" ? 15 : n < 1 ? 2.7 : 3.9 + (n - 1) * 3.12 + .6; };
  // Les murs collés (règle « murs collés pis murs d'en arrière ») : entre deux bâtisses qui se touchent, pas de mur, juste le bout plus haut
  // que le voisin. Pour un côté p→q, les côtés des autres bâtisses sur la même ligne (à 15 cm près) : [x0, x1, hauteur du voisin], en x du
  // repère de FACE (0 au point q, L au point p).
  let VOISINS = [];
  function prepareVoisins(liste) {
    VOISINS = liste.filter((b) => b.x !== "terrasse" && b.x !== "eglise").map((b) => { /* la terrasse pis l'église : bâties à part, on se fie pas à leurs murs */ const pts = paires(b.pt); let sx = 0, sz = 0; for (const p of pts) { sx += p[0]; sz += p[1]; } const cx = sx / pts.length, cz = sz / pts.length; return { id: b.id, pts, H: hauteurDe(b), cx, cz, r: Math.max(...pts.map((p) => Math.hypot(p[0] - cx, p[1] - cz))) }; });
  }
  function caches(id, p, q, L) {
    const ux = (p[0] - q[0]) / L, uz = (p[1] - q[1]) / L, out = [], mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2;
    for (const v of VOISINS) { if (v.id === id || Math.hypot(v.cx - mx, v.cz - mz) > v.r + L / 2 + 1) continue;
      for (let i = 0; i < v.pts.length; i++) { const a = v.pts[i], b = v.pts[(i + 1) % v.pts.length];
        if (Math.abs((a[0] - q[0]) * uz - (a[1] - q[1]) * ux) > .15 || Math.abs((b[0] - q[0]) * uz - (b[1] - q[1]) * ux) > .15) continue;
        const ta = (a[0] - q[0]) * ux + (a[1] - q[1]) * uz, tb = (b[0] - q[0]) * ux + (b[1] - q[1]) * uz, x0 = Math.max(0, Math.min(ta, tb)), x1 = Math.min(L, Math.max(ta, tb));
        if (x1 - x0 > .3) out.push([x0, x1, v.H]); } }
    return out;
  }
  // Un mur d'en arrière ou de côté : sans ombre (murO), pis troué là où un voisin collé le cache, jusqu'à sa hauteur à lui
  function murCache(A, L, H, c, cs) {
    const b = fonce(c, .82), d = (L * 13.7) % 1, e = 2.4, xs = [...new Set([0, L].concat(...cs.map(([x0, x1]) => [x0, x1])))].sort((x, y) => x - y);
    for (let i = 0; i < xs.length - 1; i++) { const x0 = xs[i], x1 = xs[i + 1]; if (x1 - x0 < .01) continue; const m = (x0 + x1) / 2;
      let h0 = -.05; for (const [a, z, hn] of cs) if (m > a && m < z) h0 = Math.max(h0, hn); if (h0 >= H - .02) continue;
      const k = h0 <= 0 ? b : mele(b, c, Math.min(1, h0 / H)); A.murO.quad([x0, h0, 0], [x1, h0, 0], [x1, H, 0], [x0, H, 0], [k, k, c, c], [d + x0 / e, h0 / e, d + x1 / e, H / e]); }
  }
  // Habitations Curé Vianney-Savaria. Pans du polygone dans l’ordre du relevé.
  function habitations5770(k,L) {
    const el=[], cadre="#392e29", alu="#dedbd2", creme="#d7cbb4";
    const piles = k===26 ? [[.005,.215],[.785,.995]] : [20,22,30,34].includes(k)?[[.01,.99]]:[];
    const baies = k===26 ? [.37,.63] : k===28 ? [.21,.5,.79] : [18,24,32,36].includes(k)?[.5]:[];
    for(let i=0;i<6;i++){
      const y=1.32+2.95*i;
      if(k===28 && !i){
        el.push(["boite",.26,.84,0,y,1.65,"#bfb5a5"],
          ["porte",.36,.64,2.28,"verre",{double:true,y,recul:.65,numero:"5770",cadre}],
          ["boite",.05,.97,3.8,4.16,2.34,creme],["boite",.05,.97,4.16,4.22,2.4,alu],
          ["perron",.33,.67,y,1.65,"#b9afa0","#77736b",.28]);
        continue;
      }
      for(const x of baies){
        const d=.76/L;
        el.push(["fen",x-d,x+d,y+.73,y+2.17,"batt",cadre,(k+3*i+Math.round(x*9))%5<2?"noir":"noir+voile",{appui:"#ad9886"}]);
        if(k===26&&!i)el.push(["fen",x-d,x+d,.38,.94,"batt",cadre,"noir"]);
      }
      for(const [a,b] of piles){
        const w=b-a,m=a+.47*w;
        el.push(["porte",a+.09*w,a+.41*w,2.16,"verre",{y,cadre}],
          ["fen",a+.46*w,b-.08*w,y+.72,y+2.16,"batt",cadre,(k+i+Math.round(a*10))%3?"noir+voile":"noir"],
          ["balcon",a,b,y,1.3,"#b8ab98",alu],
          ["boiteZ",a,m,y,y+1,1.23,1.31,creme]);
        for(let x=a+.03*w;x<m;x+=.14/L)el.push(["boiteZ",x,x+.025/L,y,y+1,1.31,1.335,alu]);
        if(i===5)el.push(["boite",a,b,18.5,18.91,1.4,creme],["boite",a,b,18.91,18.99,1.45,alu]);
      }
    }
    return el;
  }
  function rampe5770(A,L){
    const u=A.uni, beton=teinte("#bfb5a5"), fer=teinte("#73726c");
    const a=.84*L,b=a+6.9,m=(HT+1.32)/2;
    // Accès jusqu’au trottoir, à niveau avec le pied des marches et de la rampe.
    u.boite(.33*L,0,3.25,.67*L,HT+.008,4.86,beton);
    u.boite(.67*L,0,1.75,a,HT+.008,4.86,beton);
    for(const [x0,x1,z] of [[.1,.29*L,2.2],[b+1.65,b+5.3,2.45]]){
      u.boite(x0,0,z,x1,.68,z+1,teinte("#a69582"));
      u.boite(x0-.04,.68,z-.04,x1+.04,.76,z+1.04,beton);
      u.boite(x0+.08,.76,z+.08,x1-.08,.78,z+.92,teinte("#584636"));
      emprise(u,x0,z,x1,z+1);
      const M=u.M,r=hasard(5770+Math.round(x0));
      for(let x=x0+.27;x<x1-.15;x+=.43){
        const d=z+.4+r()*.2;
        plante3D(M[9]+M[0]*x+M[6]*d,.78,M[11]+M[2]*x+M[8]*d,PLANTES.fleurs(.32),r);
      }
    }
    emprise(u,.26*L,0,a,1.65);
    u.boite(b,0,.38,b+1.5,m,3.05,beton);
    emprise(u,b,.38,b+1.5,3.05);
    for(const [z,y,t] of [[.38,1.32,m],[1.68,HT,m]]){
      u.quad([a,y,z],[a,y,z+1.3],[b,t,z+1.3],[b,t,z],beton);
      emprise(u,a,z,b,z+1.3);
      for(const v of [z,z+1.3]){
        u.quad([a,0,v],[b,0,v],[b,t,v],[a,y,v],beton);
        u.tige([a,y+.93,v],[b,t+.93,v],.035,6,fer);
        for(let i=0;i<=5;i++){
          const x=a+(b-a)*i/5,h=y+(t-y)*i/5;
          u.tige([x,h,v],[x,h+.93,v],.023,5,fer);
        }
      }
    }
  }
  return { batir, murs, ronds, cones, sousRoues, bordure, libreCote, bosse, NIDS, FEUX, VELOS, veloBixi, coneQc, P, GAREES, BARRES, dansNouv, solXZ };
})();
