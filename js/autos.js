"use strict";
// Les chars du boulevard, refaits en vrais chars avec leurs vraies mesures : berline, hatchback, VUS pis minifourgonnette
// (longueur, largeur, hauteur, empattement, grosseur des roues). Coque lissée, vitres teintées, vraies roues, phares, feux,
// rétroviseurs, poignées pis joints de portes. Style Mario Kart : couleurs vives, formes propres, peinture qui brille.
// Repère d'un char : x = de côté (+x = côté chauffeur), y = en haut, z = vers l'avant, centre du char à z = 0.
// Chaque char est fermé de partout (aucun trou dans la coque, les passages de roue ont leur doublure) : on voit jamais au travers.

// ---------------------------------------------------------------- les modèles (mesures de vrais chars courants à Montréal)
const MODELES_AUTO = {
  // berline 4 portes (genre Corolla / Elantra) : 4,63 m x 1,79 m x 1,45 m, empattement 2,70 m
  berline: {
    L: 4.63, W: 1.79, wb: 2.70, fo: .92, rR: .315, rA: .385,
    larg: [[-2.315, .74], [-2.25, .83], [-2.08, .875], [-1.5, .893], [0, .895], [1.5, .893], [1.95, .875], [2.18, .83], [2.315, .72]],
    epaule: [[-2.315, .84], [-2.24, .95], [-2.0, .995], [-1.55, .99], [-.8, .972], [0, .962], [.7, .952], [1.2, .9], [1.75, .83], [2.15, .77], [2.315, .69]],
    dessus: [[-2.315, .88], [-2.25, .99], [-2.05, 1.012], [-1.66, 1.0], [-1.3, .98], [0, .96], [.75, .945], [1.2, .9], [1.75, .835], [2.15, .775], [2.315, .70]],
    plancher: [[-2.315, .33], [-2.2, .27], [-2.0, .2], [1.95, .19], [2.2, .2], [2.315, .22]],
    cab: [-1.66, .80], toit: [[-1.66, 1.0], [-1.5, 1.09], [-1.25, 1.24], [-1.0, 1.36], [-.75, 1.42], [-.45, 1.445], [-.15, 1.44], [.05, 1.41], [.3, 1.27], [.55, 1.12], [.8, .96]],
    toitL: [[-1.66, .72], [-1.2, .655], [-.5, .64], [0, .64], [.4, .68], [.8, .76]], toitAv: .02, toitAr: -1.02,
    vitres: [["peint", "C"], ["vitre", -.43], ["noir", -.35], ["vitre", .56], ["noir", 9]], cLigne: [-1.28, -1.03],
    phares: [.6, .7, 1.86, .5], feux: [.84, .955, -1.98, .36], calandre: [.46, .56, .655], prise: [.6, .27, .44], plaque: [.6, .5],
    joints: [.76, -.38, -1.26], poignees: [-.16, -1.1], habille: false, jante: "alliage",
  },
  // hatchback 5 portes (genre Mazda3 / Civic) : 4,46 m x 1,80 m x 1,44 m, empattement 2,72 m
  hatch: {
    L: 4.46, W: 1.80, wb: 2.72, fo: .92, rR: .32, rA: .39,
    larg: [[-2.23, .76], [-2.17, .84], [-2.0, .882], [-1.4, .9], [0, .9], [1.4, .9], [1.85, .882], [2.1, .835], [2.23, .73]],
    epaule: [[-2.23, .86], [-2.17, .99], [-1.95, 1.03], [-1.5, 1.01], [-.8, .985], [0, .97], [.7, .955], [1.15, .9], [1.65, .83], [2.05, .77], [2.23, .69]],
    dessus: [[-2.23, .93], [-2.18, 1.04], [-2.1, 1.07], [-1.6, 1.04], [0, .97], [.75, .95], [1.15, .9], [1.65, .835], [2.05, .775], [2.23, .70]],
    plancher: [[-2.23, .33], [-2.12, .27], [-1.95, .2], [1.85, .19], [2.1, .2], [2.23, .22]],
    cab: [-2.1, .80], toit: [[-2.1, 1.07], [-2.02, 1.16], [-1.85, 1.26], [-1.6, 1.35], [-1.3, 1.41], [-.9, 1.44], [-.4, 1.445], [-.1, 1.44], [.08, 1.41], [.32, 1.27], [.56, 1.12], [.8, .96]],
    toitL: [[-2.1, .74], [-1.6, .67], [-.8, .645], [0, .645], [.4, .69], [.8, .77]], toitAv: .05, toitAr: -1.5,
    vitres: [["peint", "C"], ["vitre", -.45], ["noir", -.37], ["vitre", .56], ["noir", 9]], cLigne: [-1.58, -1.32],
    phares: [.6, .7, 1.8, .5], feux: [.88, 1.02, -1.95, .36], calandre: [.46, .56, .655], prise: [.6, .27, .44], plaque: [.62, .5],
    joints: [.74, -.4, -1.3], poignees: [-.18, -1.12], habille: false, jante: "alliage",
  },
  // VUS compact (genre RAV4 / CR-V / Rogue) : 4,60 m x 1,86 m x 1,69 m, empattement 2,69 m
  vus: {
    L: 4.6, W: 1.86, wb: 2.69, fo: .94, rR: .36, rA: .43,
    larg: [[-2.3, .8], [-2.24, .88], [-2.05, .915], [-1.5, .93], [0, .93], [1.5, .93], [1.95, .912], [2.18, .87], [2.3, .78]],
    epaule: [[-2.3, 1.0], [-2.25, 1.1], [-2.05, 1.13], [-1.4, 1.12], [-.5, 1.1], [0, 1.09], [.85, 1.075], [1.3, 1.03], [1.85, .98], [2.15, .93], [2.3, .86]],
    dessus: [[-2.3, 1.05], [-2.26, 1.13], [-2.2, 1.15], [-1.6, 1.12], [0, 1.09], [.88, 1.07], [1.35, 1.04], [1.85, .99], [2.15, .94], [2.3, .87]],
    plancher: [[-2.3, .45], [-2.18, .36], [-1.95, .29], [1.85, .28], [2.15, .3], [2.3, .33]],
    cab: [-2.2, .88], toit: [[-2.2, 1.15], [-2.17, 1.32], [-2.12, 1.5], [-2.04, 1.62], [-1.88, 1.675], [-1.4, 1.69], [-.4, 1.69], [.12, 1.68], [.32, 1.61], [.58, 1.42], [.88, 1.11]],
    toitL: [[-2.2, .8], [-2.0, .75], [-1.0, .725], [0, .725], [.5, .76], [.88, .82]], toitAv: .14, toitAr: -1.92,
    vitres: [["noir", "D"], ["vitre", -1.27], ["noir", -1.2], ["vitre", -.36], ["noir", -.28], ["vitre", .62], ["noir", 9]], cLigne: [-2.02, -1.82],
    phares: [.76, .87, 1.86, .55], feux: [.95, 1.2, -2.12, .2], calandre: [.52, .58, .8], prise: [.62, .37, .5], plaque: [.66, .62],
    joints: [.82, -.3, -1.25], poignees: [-.08, -1.06], habille: true, jante: "alliage",
  },
  // minifourgonnette (genre Grand Caravan / Sienna) : 5,15 m x 2,00 m x 1,73 m, empattement 3,08 m
  fourgonnette: {
    L: 5.15, W: 2.0, wb: 3.08, fo: .96, rR: .345, rA: .41,
    larg: [[-2.575, .86], [-2.52, .94], [-2.3, .985], [-1.5, 1.0], [0, 1.0], [1.6, 1.0], [2.1, .98], [2.4, .93], [2.575, .82]],
    epaule: [[-2.575, .98], [-2.52, 1.08], [-2.3, 1.1], [-1.0, 1.08], [0, 1.07], [.95, 1.055], [1.5, 1.0], [2.05, .93], [2.4, .88], [2.575, .81]],
    dessus: [[-2.575, 1.02], [-2.53, 1.1], [-2.48, 1.12], [-1.6, 1.1], [0, 1.07], [1.0, 1.05], [1.55, .99], [2.05, .93], [2.4, .87], [2.575, .79]],
    plancher: [[-2.575, .4], [-2.45, .3], [-2.2, .22], [2.2, .22], [2.45, .24], [2.575, .27]],
    cab: [-2.48, 1.0], toit: [[-2.48, 1.12], [-2.45, 1.3], [-2.4, 1.5], [-2.33, 1.64], [-2.2, 1.71], [-1.5, 1.73], [0, 1.73], [.3, 1.72], [.5, 1.66], [.75, 1.45], [1.0, 1.1]],
    toitL: [[-2.48, .86], [-2.2, .8], [-1.0, .78], [0, .78], [.5, .82], [1.0, .9]], toitAv: .34, toitAr: -2.22,
    vitres: [["noir", "D"], ["vitre", -1.12], ["noir", -1.04], ["vitre", .02], ["noir", .1], ["vitre", .78], ["noir", 9]], cLigne: [-2.36, -2.18],
    phares: [.7, .82, 2.1, .55], feux: [.95, 1.3, -2.45, .2], calandre: [.5, .58, .7], prise: [.6, .33, .47], plaque: [.66, .62],
    joints: [.92, -.02, -1.12], poignees: [.3, -.6], habille: false, jante: "alliage",
  },
};
// les couleurs des chars de Montréal (beaucoup de blanc, de gris pis de noir), avivées style Mario Kart
const COULEURS_CHARS = ["#f4f5f7", "#f4f5f7", "#c3c9d1", "#c3c9d1", "#70767f", "#27292e", "#27292e", "#d8262b", "#2b62c8", "#1d2f5e", "#2f6b4e", "#f27a1d", "#f2c230", "#8a1c22"];
const TYPES_CHARS = ["berline", "berline", "hatch", "vus", "vus", "fourgonnette"];

// ---------------------------------------------------------------- un petit fabricant de maillage avec couleurs
class MailleAuto {
  constructor() { this.P = []; this.N = []; this.C = []; this.I = []; }
  get n() { return this.P.length / 3; }
  grille(G, inverse, col) {
    const b = this.n, ni = G.length, nj = G[0].length, nrm = new Float32Array(ni * nj * 3);
    for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) { const p = G[i][j]; this.P.push(p[0], p[1], p[2]); this.C.push(...(typeof col === "function" ? col(i, j, p) : col)); }
    const V = (k) => [this.P[k * 3], this.P[k * 3 + 1], this.P[k * 3 + 2]];
    for (let i = 0; i < ni - 1; i++) for (let j = 0; j < nj - 1; j++) {
      const a = b + i * nj + j, c = a + nj + 1, bb = a + 1, d = a + nj, tris = inverse ? [[a, c, bb], [a, d, c]] : [[a, bb, c], [a, c, d]];
      for (const [p, q, r] of tris) {
        this.I.push(p, q, r); const A = V(p), B = V(q), C = V(r), e1 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], e2 = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
        const fn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
        for (const k of [p, q, r]) { const o = (k - b) * 3; nrm[o] += fn[0]; nrm[o + 1] += fn[1]; nrm[o + 2] += fn[2]; }
      }
    }
    for (let k = 0; k < ni * nj; k++) { const x = nrm[k * 3], y = nrm[k * 3 + 1], z = nrm[k * 3 + 2], l = Math.hypot(x, y, z) || 1; this.N.push(x / l, y / l, z / l); }
    return this;
  }
  eventail(pts, vers, col) {
    const c = pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length, s[2] + p[2] / pts.length], [0, 0, 0]), b = this.n;
    this.P.push(...c); this.N.push(...vers); this.C.push(...col);
    for (const p of pts) { this.P.push(...p); this.N.push(...vers); this.C.push(...col); }
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k], q = pts[(k + 1) % pts.length], e1 = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], e2 = [q[0] - c[0], q[1] - c[1], q[2] - c[2]];
      const fn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      if (fn[0] * vers[0] + fn[1] * vers[1] + fn[2] * vers[2] >= 0) this.I.push(b, b + 1 + k, b + 1 + ((k + 1) % pts.length)); else this.I.push(b, b + 1 + ((k + 1) % pts.length), b + 1 + k);
    }
    return this;
  }
  // révolution autour de l'axe x : profil [[rayon, x], ...] ; cote +1 / -1 ; sy, sz : coupe ovale
  tour(prof, seg, cx, cy, cz, cote, col, sy = 1, sz = 1) {
    const G = []; for (let i = 0; i <= seg; i++) { const t = (i / seg) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); G.push(prof.map(([r, a]) => [cx + a * cote, cy + r * c * sy, cz + r * s * sz])); }
    return this.grille(G, cote < 0, col);
  }
  boite(x0, y0, z0, x1, y1, z1, col) {
    const f = [[[1, 0, 0], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], [[-1, 0, 0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [x0, y0, z0]], [[0, 1, 0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]],
      [[0, -1, 0], [x0, y0, z1], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1]], [[0, 0, 1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [x0, y0, z1]], [[0, 0, -1], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]]];
    for (const [nv, ...q] of f) { const b = this.n; for (const p of q) { this.P.push(...p); this.N.push(...nv); this.C.push(...col); } this.I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    return this;
  }
  geometrie() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(this.N), 3)); g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(this.C), 3));
    g.setIndex(new THREE.BufferAttribute(this.n > 65535 ? new Uint32Array(this.I) : new Uint16Array(this.I), 1)); g.computeBoundingSphere(); return g;
  }
}

// ---------------------------------------------------------------- la coque d'un modèle (profils lissés, coupes)
class CoqueAuto {
  constructor(S) {
    this.S = S; this.h = S.L / 2; this.zAv = this.h - S.fo; this.zAr = this.zAv - S.wb; this.NZ = Math.round(S.L / .11);
    this.larg = cle(S.larg); this.epaule = cle(S.epaule); this.dessus = cle(S.dessus); this.plancher = cle(S.plancher); this.toit = cle(S.toit); this.toitL = cle(S.toitL);
    this.cLigne = (y) => { const y0 = this.epaule(S.cLigne[0]), y1 = this.toit(S.cLigne[1]) - .06; return melange(S.cLigne[0], S.cLigne[1], borne((y - y0) / Math.max(.05, y1 - y0), 0, 1)); };
  }
  arche(z) { for (const zw of [this.zAv, this.zAr]) { const d = Math.abs(z - zw); if (d < this.S.rA) return this.S.rR + Math.sqrt(this.S.rA * this.S.rA - d * d) * .97; } return -1; }
  bas(z) { return Math.max(this.plancher(z) + .02, this.arche(z)); }
  // la coupe du flanc pis du dessus, moitié +x : du bas du flanc jusqu'au milieu du dessus
  coupe(z) {
    const hw = this.larg(z), ys0 = this.epaule(z), yb = this.bas(z), ys = Math.max(ys0, yb + .06), yt = Math.max(this.dessus(z), ys - .02), hf = ys - yb, xs = hw - .045;
    const P = [[hw - .05, yb], [hw, yb + Math.min(.08, hf * .25)], [hw + .008, yb + hf * .55], [hw - .006, ys - Math.min(.09, hf * .18)], [xs, ys]];
    for (let k = 1; k <= 3; k++) { const x = xs * (1 - k / 3), f = x / xs; P.push([x, yt - (yt - ys) * f * f * f]); }
    return P;
  }
  flancX(z, y) { const P = this.coupe(z); if (y <= P[0][1]) return P[0][0]; if (y >= P[4][1]) return P[4][0]; for (let i = 1; i <= 4; i++) if (y <= P[i][1]) { const t = (y - P[i - 1][1]) / Math.max(1e-6, P[i][1] - P[i - 1][1]); return melange(P[i - 1][0], P[i][0], t); } return P[4][0]; }
  zRang(i) { return -this.h + (this.S.L * i) / this.NZ; }
  flancMX(z, y) { const f = ((z + this.h) / this.S.L) * this.NZ, i = borne(Math.floor(f), 0, this.NZ - 1), t = borne(f - i, 0, 1); return melange(this.flancX(this.zRang(i), y), this.flancX(this.zRang(i + 1), y), t); }
  // la coupe de l'habitacle : du bas des vitres jusqu'au milieu du toit (7 points)
  coupeH(z) {
    const yb = this.epaule(z), yt = Math.max(yb + .004, this.toit(z)), dr = Math.min(.075, (yt - yb) * .3), ys = yt - dr, hb = this.larg(z) - .07, ht = Math.min(hb - .02, this.toitL(z));
    return [[hb, yb], [melange(hb, ht, .36) + .012, melange(yb, ys, .36)], [melange(hb, ht, .7) + .006, melange(yb, ys, .7)], [ht, ys], [ht - .08, yt - dr * .3], [ht * .5, yt - dr * .05], [0, yt]];
  }
  // un point de l'habitacle : u de 0 à 1 le long de la coupe (0 = bas des vitres, .5 = rebord du toit, 1 = milieu du toit)
  habP(z, u) { const Q = this.coupeH(z), j = borne(u, 0, 1) * 6, k = Math.min(5, Math.floor(j)), t = j - k; return [melange(Q[k][0], Q[k + 1][0], t), melange(Q[k][1], Q[k + 1][1], t)]; }
}

// ---------------------------------------------------------------- un char au complet : { corps, vitres } (deux géométries)
const cacheAutos = new Map();
function geomAuto(nom, couleur, jante) {
  const cleC = nom + "|" + couleur + "|" + (jante || "");
  if (cacheAutos.has(cleC)) return cacheAutos.get(cleC);
  const S = MODELES_AUTO[nom], K = new CoqueAuto(S), corps = new MailleAuto(), verre = new MailleAuto(), h = K.h;
  const PEINT = teinte(couleur), NOIR = teinte("#17181b"), GRIS = teinte("#2c2e33"), PNEU = teinte("#1b1b1e"), JANTE = teinte(jante === "noire" ? "#26282d" : "#c9cfd6"), CHROME = teinte("#d9dee4");
  const VITRE = teinte("#1b2430"), LENTILLE = teinte("#dfe7ef"), ROUGE = teinte("#b3141d"), AMBRE = teinte("#ff9425"), BLANCP = teinte("#f3f4f2"), FOND = teinte("#0f1012");
  const plusFonce = fonce(PEINT, .78);

  // --- la coque : flancs pis dessus en peinture, avec le bas un brin plus foncé (l'ombre du bas de caisse)
  const zs = []; for (let i = 0; i <= K.NZ; i++) zs.push(K.zRang(i));
  for (const cote of [1, -1]) {
    corps.grille(zs.map((z) => K.coupe(z).map(([x, y]) => [x * cote, y, z])), cote < 0, (i, j) => (j === 0 ? plusFonce : PEINT));
    // le plancher pis le dedans des passages de roue (noir) : ferme le bas
    const F = zs.map((z) => { const P = K.coupe(z), yb = P[0][1], yf = K.plancher(z), xi = K.arche(z) > 0 ? K.larg(z) - .32 : P[0][0] - .002; return [[P[0][0] * cote, yb, z], [xi * cote, yb, z], [xi * cote, yf, z], [0, yf, z]]; });
    corps.grille(F, cote > 0, FOND);
  }
  for (const [z, vers] of [[h, [0, 0, 1]], [-h, [0, 0, -1]]]) { // les deux bouts
    const P = K.coupe(z), boucle = P.map(([x, y]) => [x, y, z]).concat(P.slice(0, -1).reverse().map(([x, y]) => [-x, y, z]));
    corps.eventail(boucle, vers, PEINT);
  }
  for (const zw of [K.zAv, K.zAr]) for (const cote of [1, -1]) { // la doublure des passages de roue (vue du dehors, du côté de la roue)
    const G = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * (i / 8), r = S.rA - .012, y = S.rR + Math.sin(a) * r * .97, z = zw + Math.cos(a) * r; G.push([[(K.larg(zw) - .32) * cote, y, z], [(K.larg(zw) - .02) * cote, y, z]]); }
    corps.grille(G, cote > 0, FOND);
  }
  // l'habillage noir du VUS : le bas des flancs pis le tour des roues
  if (S.habille) for (const cote of [1, -1]) {
    const G = zs.map((z) => { const yb = K.bas(z), hb = (K.arche(z) > 0 ? .09 : .17), r = []; for (let k = 0; k <= 1; k++) { const y = yb + hb * k; r.push([(K.flancMX(z, y) + .006) * cote, y, z]); } return r; });
    corps.grille(G, cote < 0, GRIS);
  }

  // --- l'habitacle : les côtés (vitres, pieds, montant d'en arrière), le rebord du toit, le pare-brise, le toit, la lunette
  const [z0, z1] = S.cab, NU = 4;
  const posH = (z, u, d = 0) => { const [x, y] = K.habP(z, u); return [x + d, y, z]; };
  const bande = (fz0, fz1, u0, u1, nz, nu, col, dans, d = 0) => { // fz0, fz1 : z des bords en fonction de u (pour les montants en biais)
    for (const cote of [1, -1]) {
      const G = []; for (let i = 0; i <= nz; i++) { const t = i / nz, r = []; for (let k = 0; k <= nu; k++) { const u = melange(u0, u1, k / nu), za = fz0(u), zb = fz1(u), p = posH(melange(za, zb, t), u, d); r.push([p[0] * cote, p[1], p[2]]); } G.push(r); }
      dans.grille(G, cote < 0, col);
    }
  };
  // les z des bords des morceaux de côté : C (ou D) = la ligne du montant d'en arrière (en biais), sinon un z fixe
  const zDe = (v) => (v === "C" || v === "D" ? (u) => Math.max(z0, K.cLigne(K.habP(K.cLigne(.5), u)[1])) : (u) => borne(v, z0, z1));
  let za = () => z0;
  for (const [sorte, borneZ] of S.vitres) {
    const zb = borneZ === 9 ? () => z1 : zDe(borneZ), nz = Math.max(1, Math.round(Math.abs((borneZ === 9 ? z1 : typeof borneZ === "number" ? borneZ : -1.2) - za(.25)) / .3)), A = za, B = zb;
    if (sorte === "vitre") { bande(A, B, 0, .07, nz, 1, NOIR, corps); bande(A, B, .07, .44, nz, NU, VITRE, verre); bande(A, B, .44, .5, nz, 1, NOIR, corps); }
    else bande(A, B, 0, .5, nz, NU, sorte === "peint" ? PEINT : NOIR, corps); // les morceaux se touchent bord à bord : aucune fente
    za = zb;
  }
  // le dessus : rebord peint partout, pis vitre / toit / vitre
  bande(() => z0, () => S.toitAr, .5, .667, 5, 1, PEINT, corps); bande(() => S.toitAr, () => S.toitAv, .5, .667, 6, 1, PEINT, corps); bande(() => S.toitAv, () => z1, .5, .667, 5, 1, PEINT, corps);
  bande(() => z0, () => S.toitAr, .667, 1, 5, 3, VITRE, verre); bande(() => S.toitAr, () => S.toitAv, .667, 1, 6, 3, PEINT, corps); bande(() => S.toitAv, () => z1, .667, 1, 5, 3, VITRE, verre);

  // --- les joints des portes pis les poignées (un brin en avant de la peinture)
  for (const cote of [1, -1]) {
    for (const zj of S.joints) { const G = []; for (const dz of [-.006, .006]) { const r = []; for (let k = 0; k <= 3; k++) { const y = melange(K.bas(zj) + .02, K.epaule(zj) - .01, k / 3); r.push([(K.flancMX(zj + dz, y) + .0025) * cote, y, zj + dz]); } G.push(r); } corps.grille(G, cote < 0, fonce(PEINT, .55)); }
    for (const zp of S.poignees) { const y = K.epaule(zp) - .1, x = K.flancMX(zp, y); corps.boite(cote > 0 ? x : -x - .025, y - .022, zp - .13, cote > 0 ? x + .025 : -x, y + .022, zp + .02, cote > 0 ? fonce(PEINT, .9) : fonce(PEINT, .9)); }
  }

  // --- les rétroviseurs (couleur du char, sur une base noire)
  { const zr = S.cab[1] - .22, yr = K.epaule(zr) + .08, xr = K.larg(zr) - .03;
    for (const cote of [1, -1]) { corps.tour([[0, -.09], [.05, -.07], [.06, .04], [0, .088]], 8, cote * (xr + .1), yr + .03, zr, cote, PEINT, .8, 1.35); corps.boite(cote > 0 ? xr - .02 : -xr - .06, yr - .03, zr - .05, cote > 0 ? xr + .06 : -xr + .02, yr + .02, zr + .06, NOIR); } }

  // --- le devant : calandre noire, prise d'air du bas, phares qui font le tour du coin
  const zF = h + .003, [cy0, cy1, cw] = [S.calandre[1], S.calandre[2], S.calandre[0]], [py0, py1, pw] = [S.prise[1], S.prise[2], S.prise[0]];
  corps.eventail([[-cw, cy1, zF], [cw, cy1, zF], [cw * .9, cy0, zF], [-cw * .9, cy0, zF]], [0, 0, 1], NOIR);
  for (let y = cy0 + .03; y < cy1 - .015; y += .045) corps.eventail([[-cw * .88, y, zF + .004], [cw * .88, y, zF + .004], [cw * .88, y + .01, zF + .004], [-cw * .88, y + .01, zF + .004]], [0, 0, 1], GRIS);
  corps.boite(-cw, cy1, zF - .005, cw, cy1 + .014, zF + .012, CHROME);
  corps.eventail([[-pw, py1, zF], [pw, py1, zF], [pw * .92, py0, zF], [-pw * .92, py0, zF]], [0, 0, 1], NOIR);
  const ruban = (chemin, y0, y1, cote, col, dans, decal, envers) => {
    const pt = ([x, z, nx, nz], y) => [(nx ? Math.sign(nx) * (K.flancMX(z, y) + decal) : x) * cote, y, z + nz * decal * (nx ? 1.2 : 1)];
    dans.grille(chemin.map((c, i) => { const t = i / (chemin.length - 1); return [pt(c, y0(t)), pt(c, y1(t))]; }), (cote < 0) !== envers, col);
  };
  const [ph0, ph1, phz, phx] = S.phares;
  for (const cote of [1, -1]) {
    const P = []; for (let i = 0; i <= 6; i++) { const z = phz + (h - phz) * (i / 6); P.push([0, z, 1, 0]); }
    P.push([0, h, 1, 1]); const x0 = K.flancX(h, (ph0 + ph1) / 2); for (let i = 1; i <= 3; i++) P.push([melange(x0, phx, i / 3), h, 0, 1]);
    ruban(P, (t) => ph0 + (t < .2 ? (.2 - t) * .25 : 0), (t) => ph1 - (t < .2 ? (.2 - t) * .12 : 0), cote, LENTILLE, verre, .006, false);
    ruban(P, (t) => ph1 - .016, (t) => ph1 - .004, cote, CHROME, corps, .009, false);
    const zc = phz - .12; ruban([[0, zc, 1, 0], [0, zc + .06, 1, 0]], () => ph0 - .03, () => ph0 + .02, cote, AMBRE, corps, .006, false); // le petit feu de côté orange
  }
  // --- le derrière : feux rouges qui font le tour des coins, plaque, pare-chocs
  const [fy0, fy1, fz, fx] = S.feux;
  for (const cote of [1, -1]) {
    const P = []; for (let i = 0; i <= 5; i++) { const z = fz + (-h - fz) * (i / 5); P.push([0, z, 1, 0]); }
    P.push([0, -h, 1, -1]); const x0 = K.flancX(-h, (fy0 + fy1) / 2); for (let i = 1; i <= 3; i++) P.push([melange(x0, fx, i / 3), -h, 0, -1]);
    ruban(P, () => fy0, () => fy1, cote, ROUGE, verre, .006, true);
  }
  const [pq, pyq] = S.plaque; corps.boite(-.26, pyq, -h - .012, .26, pyq + .13, -h + .01, BLANCP); corps.boite(-.26, pyq + .1, -h - .014, .26, pyq + .13, -h - .006, teinte("#2a56b8"));
  void pq;
  corps.eventail([[-K.larg(-h) * .92, K.plancher(-h) + .14, -h - .004], [K.larg(-h) * .92, K.plancher(-h) + .14, -h - .004], [K.larg(-h) * .9, K.plancher(-h) + .02, -h - .004], [-K.larg(-h) * .9, K.plancher(-h) + .02, -h - .004]], [0, 0, -1], GRIS);

  // --- les roues : pneu, jante (rayons), capuchon
  const roues = [];
  for (const zw of [K.zAv, K.zAr]) for (const cote of [1, -1]) {
    const x = (K.larg(zw) - .14) * cote, r = S.rR, pr = [[r * .7, .1], [r * .92, .112], [r, .07], [r, -.07], [r * .92, -.112], [r * .7, -.1]];
    corps.tour(pr, 14, x, r, zw, cote, PNEU);
    corps.tour([[.02, .086], [r * .55, .07], [r * .64, .086], [r * .7, .1]], 12, x, r, zw, cote, JANTE);
    for (let k = 0; k < 5; k++) { // les trous entre les rayons
      const a = (k / 5) * Math.PI * 2 + .3, pts = [];
      for (const [rr, da] of [[r * .24, -.22], [r * .24, .22], [r * .58, .4], [r * .58, -.4]]) { const b = a + da; pts.push([x + (rr < r * .4 ? .085 : .073) * cote + .002 * cote, r + Math.cos(b) * rr, zw + Math.sin(b) * rr]); }
      corps.eventail(pts, [cote, 0, 0], FOND);
    }
    corps.tour([[0, .1], [r * .16, .088]], 8, x, r, zw, cote, CHROME);
    roues.push([x, r, zw]);
  }
  const res = { corps: corps.geometrie(), vitres: verre.geometrie(), L: S.L, W: S.W, roues };
  cacheAutos.set(cleC, res);
  return res;
}

// ---------------------------------------------------------------- les matériaux (partagés par tous les chars) pis un char prêt à mettre dans la scène
let matsAutos = null;
function materiauxAutos(rendu) {
  if (matsAutos) return matsAutos;
  const env = typeof envPolice === "function" ? envPolice(rendu) : null, E = env ? { envMap: env } : {};
  matsAutos = {
    corps: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .36, metalness: .05, envMapIntensity: .5, ...E }),
    vitres: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .06, metalness: .2, envMapIntensity: 1.1, ...E }),
  };
  return matsAutos;
}
function charRealiste(nom, couleur, rendu) {
  const g = geomAuto(nom, couleur), m = materiauxAutos(rendu), racine = new THREE.Group();
  const c = new THREE.Mesh(g.corps, m.corps); c.castShadow = true; racine.add(c);
  racine.add(new THREE.Mesh(g.vitres, m.vitres));
  racine.userData = { L: g.L, W: g.W };
  return racine;
}
