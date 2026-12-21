// L'auto de police du SPVM (Dodge Charger blanche), en style réaliste, d'après les photos de Lasnier :
// vraie forme de Charger, peinture lustrée, vitres teintées, roues d'acier noires avec le gros capuchon chromé,
// feu d'en arrière d'un bord à l'autre, barre de gyrophares basse (rouge du bord du chauffeur, bleu de l'autre),
// pis la livrée des photos : la bande bleue, POLICE, Montréal, le numéro, 9-1-1. Pas d'écusson ni de logo officiel.
// Repère de l'auto : x = de côté (+x = côté chauffeur), y = en haut, z = vers l'avant. Longueur 5,04 m, largeur 1,91 m, hauteur 1,48 m.

const CHARGER = { L: 5.04, zAv: 1.54, zAr: -1.51, rRoue: .36, voie: .805, rArche: .43 };

// interpolation douce entre des points clés [[z, valeur], ...]
function cle(pts) {
  return (z) => {
    if (z <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) if (z <= pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i], t = (z - a) / (b - a), s = t * t * (3 - 2 * t); return va + (vb - va) * s; }
    return pts[pts.length - 1][1];
  };
}
// les mesures, prises sur les photos (côté pis trois-quarts avant)
const CH_LARG = cle([[-2.52, .8], [-2.47, .88], [-2.36, .925], [-2.1, .945], [-1.5, .953], [-.5, .947], [.5, .947], [1.5, .952], [2.1, .937], [2.32, .905], [2.44, .865], [2.52, .8]]);
const CH_EPAULE = cle([[-2.52, .97], [-2.47, 1.06], [-2.2, 1.08], [-1.8, 1.065], [-1.3, 1.04], [-.4, 1.025], [.5, 1.015], [1.0, 1.005], [1.6, .975], [2.2, .95], [2.42, .915], [2.52, .875]]);
const CH_DESSUS = cle([[-2.52, 1.02], [-2.48, 1.1], [-2.3, 1.11], [-2.0, 1.105], [-1.9, 1.09], [-1, 1.04], [0, 1.02], [.9, 1.0], [1.0, 1.01], [1.6, .99], [2.2, .965], [2.42, .93], [2.52, .885]]);
const CH_PLANCHER = cle([[-2.52, .36], [-2.42, .27], [-2.2, .21], [2.2, .2], [2.42, .23], [2.52, .26]]);
const CH_TOIT = cle([[-1.98, 1.1], [-1.86, 1.135], [-1.6, 1.235], [-1.3, 1.345], [-1.1, 1.41], [-.95, 1.445], [-.75, 1.468], [-.45, 1.478], [-.15, 1.474], [.1, 1.455], [.2, 1.435], [.4, 1.335], [.6, 1.225], [.8, 1.11], [.98, 1.0]]);
const CH_TOITL = cle([[-1.98, .8], [-1.6, .72], [-1.1, .675], [-.5, .665], [.2, .665], [.6, .72], [.98, .8]]);
const CH_Z0 = -1.98, CH_Z1 = .98; // l'habitacle, du bas de la lunette au bas du pare-brise

function archeY(z) { // le haut de l'arche de roue, ou -1 si on est pas vis-à-vis d'une roue
  for (const zw of [CHARGER.zAv, CHARGER.zAr]) { const d = Math.abs(z - zw); if (d < CHARGER.rArche) return CHARGER.rRoue + Math.sqrt(CHARGER.rArche * CHARGER.rArche - d * d) * .98; }
  return -1;
}
const chBasFlanc = (z) => Math.max(CH_PLANCHER(z) + .02, archeY(z));
// la coupe du flanc pis du dessus (moitié +x), du bas du flanc jusqu'au milieu du dessus : [[x, y], ...]
function chCoupe(z) {
  const hw = CH_LARG(z), ys = CH_EPAULE(z), yt = Math.max(CH_DESSUS(z), ys - .02), yb = chBasFlanc(z), xs = hw - .045, yr = Math.min(yb + .1, ys - .2);
  const P = [[hw - .05, yb], [hw - .012, yb + .035], [hw, yr], [hw + .008, (yr + ys - .1) / 2], [hw - .004, ys - .1], [hw - .022, ys - .03], [xs, ys]];
  for (let k = 1; k <= 5; k++) { const x = xs * (1 - k / 5), f = x / xs; P.push([x, yt - (yt - ys) * f * f * f]); }
  return P;
}
function chFlancX(z, y) { // x du flanc à la hauteur y
  const P = chCoupe(z); if (y <= P[0][1]) return P[0][0]; if (y >= P[6][1]) return P[6][0];
  for (let i = 1; i <= 6; i++) if (y <= P[i][1]) { const t = (y - P[i - 1][1]) / Math.max(1e-6, P[i][1] - P[i - 1][1]); return P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t; }
  return P[6][0];
}
// x du flanc tel que le maillage le dessine (rangées aux mêmes z que la carrosserie), pour coller les phares pis les feux dessus
const CH_NZ = 112;
function chFlancMailleX(z, y) {
  const f = ((z + 2.52) / 5.04) * CH_NZ, i = Math.max(0, Math.min(CH_NZ - 1, Math.floor(f))), t = Math.min(1, Math.max(0, f - i));
  return chFlancX(-2.52 + (5.04 * i) / CH_NZ, y) * (1 - t) + chFlancX(-2.52 + (5.04 * (i + 1)) / CH_NZ, y) * t;
}
// la coupe de l'habitacle (moitié +x) : du bas des vitres jusqu'au milieu du toit
function chCoupeH(z) {
  const yb = CH_EPAULE(z), yt = Math.max(yb + .004, CH_TOIT(z)), dr = Math.min(.085, (yt - yb) * .3), ys = yt - dr;
  const hb = CH_LARG(z) - .085, ht = Math.min(hb - .02, CH_TOITL(z));
  return [[hb, yb], [hb + (ht - hb) * .36 + .014, yb + (ys - yb) * .36], [hb + (ht - hb) * .7 + .008, yb + (ys - yb) * .7], [ht, ys], [ht - .085, yt - dr * .3], [ht * .5, yt - dr * .05], [0, yt]];
}

// ---------------------------------------------------------------- petit fabricant de maillage lisse
class Maille {
  constructor() { this.P = []; this.N = []; this.U = []; this.I = []; }
  get n() { return this.P.length / 3; }
  // grille de points G[i][j]; triangles seulement là où garde(i, j) est vrai; uv(i, j, p) au besoin
  grille(G, inverse = false, uv = null, garde = null) {
    const b = this.n, ni = G.length, nj = G[0].length, nrm = new Float32Array(ni * nj * 3);
    for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) { const p = G[i][j]; this.P.push(p[0], p[1], p[2]); this.U.push(...(uv ? uv(i, j, p) : [j / (nj - 1), i / (ni - 1)])); }
    const id = (i, j) => b + i * nj + j, V = (k) => [this.P[k * 3], this.P[k * 3 + 1], this.P[k * 3 + 2]];
    for (let i = 0; i < ni - 1; i++) for (let j = 0; j < nj - 1; j++) {
      if (garde && !garde(i, j)) continue;
      const a = id(i, j), c = id(i + 1, j + 1), bb = id(i, j + 1), d = id(i + 1, j), tris = inverse ? [[a, c, bb], [a, d, c]] : [[a, bb, c], [a, c, d]];
      for (const [p, q, r] of tris) {
        this.I.push(p, q, r); const A = V(p), B = V(q), C = V(r), e1 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], e2 = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
        const fn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
        for (const k of [p, q, r]) { const o = (k - b) * 3; nrm[o] += fn[0]; nrm[o + 1] += fn[1]; nrm[o + 2] += fn[2]; }
      }
    }
    for (let k = 0; k < ni * nj; k++) { const x = nrm[k * 3], y = nrm[k * 3 + 1], z = nrm[k * 3 + 2], l = Math.hypot(x, y, z) || 1; this.N.push(x / l, y / l, z / l); }
    return this;
  }
  // un polygone (presque convexe) fermé en éventail, tourné vers la normale voulue
  eventail(pts, vers) {
    const c = pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length, s[2] + p[2] / pts.length], [0, 0, 0]), b = this.n;
    this.P.push(...c); this.N.push(...vers); this.U.push(.5, .5);
    for (const p of pts) { this.P.push(...p); this.N.push(...vers); this.U.push(.5, .5); }
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k], q = pts[(k + 1) % pts.length], e1 = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], e2 = [q[0] - c[0], q[1] - c[1], q[2] - c[2]];
      const fn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      if (fn[0] * vers[0] + fn[1] * vers[1] + fn[2] * vers[2] >= 0) this.I.push(b, b + 1 + k, b + 1 + ((k + 1) % pts.length)); else this.I.push(b, b + 1 + ((k + 1) % pts.length), b + 1 + k);
    }
    return this;
  }
  // tour (révolution) autour de l'axe x : profil [[rayon, x], ...]; cote : +1 ou -1 (miroir en x); sy, sz : coupe ovale
  tour(prof, seg, cx, cy, cz, cote = 1, sy = 1, sz = 1) {
    const G = []; for (let i = 0; i <= seg; i++) { const t = (i / seg) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); G.push(prof.map(([r, a]) => [cx + a * cote, cy + r * c * sy, cz + r * s * sz])); }
    return this.grille(G, cote < 0);
  }
  boite(x0, y0, z0, x1, y1, z1) {
    const f = [[[1, 0, 0], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], [[-1, 0, 0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [x0, y0, z0]], [[0, 1, 0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]],
      [[0, -1, 0], [x0, y0, z1], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1]], [[0, 0, 1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [x0, y0, z1]], [[0, 0, -1], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]]];
    for (const [nv, ...q] of f) { const b = this.n; for (const p of q) { this.P.push(...p); this.N.push(...nv); this.U.push(0, 0); } this.I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    return this;
  }
  geometrie() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(this.N), 3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(this.U), 2));
    g.setIndex(new THREE.BufferAttribute(this.n > 65535 ? new Uint32Array(this.I) : new Uint16Array(this.I), 1)); g.computeBoundingSphere(); return g;
  }
}

// ---------------------------------------------------------------- ce qui se reflète dans la peinture pis les vitres (ciel, rue, bâtisses)
let envPoliceTex;
function envPolice(rendu) {
  if (envPoliceTex !== undefined) return envPoliceTex;
  envPoliceTex = null;
  try {
    if (!rendu || !THREE.PMREMGenerator) return null;
    const sc = new THREE.Scene(), m = new Maille(), C = [], G = [], ni = 36, nj = 18;
    for (let i = 0; i <= ni; i++) { const a = (i / ni) * Math.PI * 2, r = []; for (let j = 0; j <= nj; j++) { const b = (j / nj) * Math.PI - Math.PI / 2; r.push([Math.cos(b) * Math.cos(a) * 50, Math.sin(b) * 50, Math.cos(b) * Math.sin(a) * 50]); } G.push(r); }
    m.grille(G, true);
    for (let k = 0; k < m.n; k++) {
      const y = m.P[k * 3 + 1] / 50, a = Math.atan2(m.P[k * 3 + 2], m.P[k * 3]), bat = y > -.02 && y < .2 && Math.sin(a * 7) > -.3;
      C.push(...(y < -.03 ? [.3, .3, .32] : bat ? (Math.sin(a * 13) > 0 ? [.55, .42, .37] : [.74, .71, .68]) : y < .28 ? [.86, .9, .94] : [.42 + (1 - y) * .3, .63 + (1 - y) * .2, .9]));
    }
    const g = m.geometrie(); g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(C), 3));
    sc.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const sol = new THREE.Mesh(new Maille().boite(-5, -5, -1, 5, 5, 1).geometrie(), new THREE.MeshBasicMaterial({ color: 0xffffff })); sol.position.set(26, 32, 18); sol.lookAt(0, 0, 0); sc.add(sol); // le soleil
    const pm = new THREE.PMREMGenerator(rendu); envPoliceTex = pm.fromScene(sc, .015).texture; pm.dispose();
  } catch (e) { envPoliceTex = null; }
  return envPoliceTex;
}

// ---------------------------------------------------------------- les vitres de l'habitacle : un dessin vu de côté (z, y) — vitre, peinture ou noir
function texteHabitacle() {
  const W = 1024, H = 256, Y0 = .97, Y1 = 1.5, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d"), img = g.createImageData(W, H), d = img.data;
  const VITRE = [13, 17, 24], PEINT = [255, 255, 255], NOIR = [22, 23, 27];
  const cLigne = (y) => -1.28 + ((y - 1.03) / .35) * .22; // le devant du montant d'en arrière
  for (let px = 0; px < W; px++) {
    const z = CH_Z0 + ((px + .5) / W) * (CH_Z1 - CH_Z0), Q = chCoupeH(z), yb = Q[0][1], ys = Q[3][1];
    for (let py = 0; py < H; py++) {
      const y = Y1 - ((py + .5) / H) * (Y1 - Y0); let col = PEINT;
      if (y >= ys + .025) { // le dessus : pare-brise, toit, lunette (avec la bordure noire autour de la vitre)
        if (z > .2) col = z > .235 && z < .945 && y > ys + .04 ? VITRE : NOIR;
        else if (z < -.98) col = z < -1.015 && z > -1.84 && y > ys + .04 ? VITRE : NOIR;
      } else if (y <= ys - .02 && y >= yb - .01) { // les côtés
        const cl = cLigne(y);
        if (y < yb + .012 || z > .79 || (z > -.455 && z < -.365) || (z > -1.07 && z < -1.04)) col = NOIR; // moulure, coin du miroir, pied du milieu, séparateur
        else if (z < cl) col = PEINT;                                                                         // le montant d'en arrière
        else if (z < cl + .014 || y > ys - .032) col = NOIR;                                                   // le cadre noir autour des vitres
        else col = VITRE;
      }
      const o = (py * W + px) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.anisotropy = 4;
  return { t, uv: (i, j, p) => [(p[2] - CH_Z0) / (CH_Z1 - CH_Z0), (p[1] - Y0) / (Y1 - Y0)] };
}

// ---------------------------------------------------------------- la livrée (photos) : un dessin par côté, lettres toujours à l'endroit
// avantGauche : vrai pour le côté qu'on voit avec le devant de l'auto à gauche. Couvre z de -2,56 à 2,56 pis y de 0,26 à 1,06.
const BLEU_SPVM = "#1a4aa8", BLEU_PALE = "#2a86d6";
function livreePolice(avantGauche) {
  const W = 2048, H = 320, k = 400, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  const X = (z) => (avantGauche ? (2.56 - z) : (z + 2.56)) * k, Y = (y) => (1.06 - y) * k;
  const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([z, y], i) => (i ? g.lineTo(X(z), Y(y)) : g.moveTo(X(z), Y(y)))); g.closePath(); g.fill(); };
  const trait = (pts, col, ep) => { g.strokeStyle = col; g.lineWidth = ep; g.lineCap = "round"; g.beginPath(); pts.forEach(([z, y], i) => (i ? g.lineTo(X(z), Y(y)) : g.moveTo(X(z), Y(y)))); g.stroke(); };
  // la grande bande bleue : le bas des portes d'en avant, la montée en angle dans la porte d'en arrière, pis par-dessus la roue d'en arrière
  poly([[1.4, .505], [-.26, .505], [-.5, .99], [-2.33, .99], [-2.33, .79], [-.78, .79], [-.61, .39], [1.4, .39]], BLEU_SPVM);
  // la ligne bleu pâle en dessous, avec un mince filet blanc entre les deux
  poly([[1.4, .38], [-.595, .38], [-.765, .78], [-2.33, .78], [-2.33, .74], [-.705, .74], [-.535, .34], [1.4, .34]], BLEU_PALE);
  for (const z of [-2.06, -2.125, -2.19]) poly([[z, .735], [z - .024, .735], [z - .069, .995], [z - .045, .995]], "#ffffff"); // les trois lignes blanches en arrière
  // les joints des portes pis du bas de caisse
  const J = "rgba(60,66,78,.75)";
  trait([[.88, 1.0], [.9, .27]], J, 2.4); trait([[-.34, 1.0], [-.27, .27]], J, 2.4); trait([[-1.3, 1.0], [-1.285, .75]], J, 2.4); trait([[.9, .275], [-1.0, .275]], "rgba(60,66,78,.45)", 2);
  // les poignées (de la couleur de l'auto, avec un creux en dessous)
  for (const [z0, z1] of [[-.03, -.21], [-1.05, -1.23]]) {
    const x0 = Math.min(X(z0), X(z1)), w = Math.abs(X(z1) - X(z0)), y0 = Y(.877);
    g.fillStyle = "rgba(40,46,58,.55)"; g.beginPath(); g.ellipse(x0 + w / 2, Y(.848), w * .42, 6, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#f4f6f9"; g.strokeStyle = "rgba(70,78,92,.8)"; g.lineWidth = 2; g.beginPath(); if (g.roundRect) g.roundRect(x0, y0, w, 13, 6); else g.rect(x0, y0, w, 13); g.fill(); g.stroke();
  }
  // les feux de côté : orange en avant de la roue d'en avant, rouge en arrière de la roue d'en arrière
  poly([[1.988, .46], [2.012, .46], [1.982, .6], [1.958, .6]], "#ff7a1c");
  poly([[-1.958, .49], [-1.982, .49], [-1.996, .63], [-1.972, .63]], "#c4161e");
  // les lettres (police grasse, comme sur l'auto)
  const txt = (t, z, y, haut, col, poids, larg) => {
    g.font = poids + " " + Math.round(haut * k * 1.39) + "px Arial, Helvetica, sans-serif"; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = col;
    const m = g.measureText(t).width, sx = larg ? (larg * k) / m : 1; g.save(); g.translate(X(z), Y(y - haut / 2)); g.scale(sx, 1); g.fillText(t, 0, 0); g.restore();
  };
  txt("POLICE", .34, .69, .155, BLEU_SPVM, "bold", .76);
  txt("Montréal", .3, .45, .062, "#ffffff", "normal", .33);
  txt("15-3", -1.78, .89, .135, "#ffffff", "bold", .45);
  txt("15-3", 1.04, .84, .064, BLEU_SPVM, "bold", .19);
  txt("9-1-1", -2.13, .6, .07, BLEU_SPVM, "bold", .22);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
function decalTexte(txt, w, h, col, taille, poids = "bold") { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.fillStyle = col; g.font = poids + " " + taille + "px Arial, Helvetica, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2 + 2); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; }

// un ruban collé sur la carrosserie (phares, feux) : chemin en plan [[x, z, nx, nz], ...], hauteurs y0(t), y1(t)
function ruban(chemin, y0, y1, cote, decal = .004, envers = false) {
  const pt = ([x, z, nx, nz], y) => [(nx ? Math.sign(nx) * (chFlancMailleX(z, y) + decal) : x) * cote, y, z + nz * decal * (nx ? 1.2 : 1)];
  const G = chemin.map((c, i) => { const t = i / (chemin.length - 1); return [pt(c, y0(t)), pt(c, y1(t))]; });
  return new Maille().grille(G, (cote < 0) !== envers);
}
// le contour de la carrosserie en plan à la hauteur y : sur le flanc (+x) de zA jusqu'au bout d'en avant, puis sur la face d'en avant jusqu'à xFin
function contourAvant(y, zA, xFin, n = 24) {
  const P = []; for (let i = 0; i <= n; i++) { const z = zA + (2.52 - zA) * (i / n); P.push([chFlancX(z, y), z, 1, 0]); }
  P.push([0, 2.52, 1, 1]); const x0 = chFlancX(2.52, y); for (let i = 1; i <= 6; i++) P.push([x0 + (xFin - x0) * (i / 6), 2.52, 0, 1]);
  return P;
}
function contourArriere(y, zA, n = 14) { // d'un flanc à l'autre en passant par la face d'en arrière (de +x vers -x)
  const P = []; for (let i = 0; i <= n; i++) { const z = zA + (-2.52 - zA) * (i / n); P.push([chFlancX(z, y), z, 1, 0]); }
  P.push([0, -2.52, 1, -1]); const x0 = chFlancX(-2.52, y); for (let i = 1; i < 16; i++) P.push([x0 - 2 * x0 * (i / 16), -2.52, 0, -1]);
  P.push([0, -2.52, -1, -1]); for (let i = n; i >= 0; i--) { const z = zA + (-2.52 - zA) * (i / n); P.push([-chFlancX(z, y), z, -1, 0]); }
  return P;
}

// ---------------------------------------------------------------- l'auto
function chargerRealiste(rendu) {
  const env = envPolice(rendu), E = env ? { envMap: env } : {}, racine = new THREE.Group();
  const BLANC = 0xe6eaef;
  const peinture = new THREE.MeshPhysicalMaterial({ color: BLANC, roughness: .32, metalness: 0, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: .45, ...E });
  const hab = texteHabitacle();
  const habitacle = new THREE.MeshPhysicalMaterial({ color: BLANC, map: hab.t, roughness: .2, metalness: 0, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: .8, ...E });
  const noir = new THREE.MeshStandardMaterial({ color: 0x141518, roughness: .5, metalness: .1, envMapIntensity: .5, ...E });
  const dessous = new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: .95, metalness: 0, side: THREE.DoubleSide });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xe4e8ee, roughness: .1, metalness: 1, envMapIntensity: 1.2, ...E });
  const pneu = new THREE.MeshStandardMaterial({ color: 0x1c1c1f, roughness: .92, metalness: 0 });
  const jante = new THREE.MeshPhysicalMaterial({ color: 0x131416, roughness: .4, metalness: .2, clearcoat: .6, clearcoatRoughness: .1, envMapIntensity: .7, ...E });
  const disque = new THREE.MeshStandardMaterial({ color: 0x6a5f56, roughness: .6, metalness: .5, envMapIntensity: .4, ...E });
  const grille = new THREE.MeshStandardMaterial({ color: 0x0c0d0f, roughness: .45, metalness: .1, envMapIntensity: .4, ...E });
  const lattes = new THREE.MeshPhysicalMaterial({ color: 0x1d1f23, roughness: .25, metalness: .3, clearcoat: .8, envMapIntensity: .8, ...E });
  const verrePhare = new THREE.MeshPhysicalMaterial({ color: 0x30343b, roughness: .08, metalness: .75, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.3, ...E });
  const del = new THREE.MeshBasicMaterial({ color: 0xf4f8ff });
  const feuArr = new THREE.MeshPhysicalMaterial({ color: 0x5a0d14, roughness: .15, metalness: .1, clearcoat: 1, emissive: 0x7a0a12, emissiveIntensity: .55, envMapIntensity: .8, ...E });
  const delArr = new THREE.MeshBasicMaterial({ color: 0xff3a3a });
  const ajoute = (m, mat, ombre = true, parent = racine) => { const o = new THREE.Mesh(m.geometrie(), mat); o.castShadow = ombre; parent.add(o); return o; };

  // --- la carrosserie : flancs pis dessus (peinture), plancher pis passages de roue (noir)
  const NZ = CH_NZ, zs = []; for (let i = 0; i <= NZ; i++) zs.push(-2.52 + (5.04 * i) / NZ);
  for (const cote of [1, -1]) {
    ajoute(new Maille().grille(zs.map((z) => chCoupe(z).map(([x, y]) => [x * cote, y, z])), cote < 0), peinture);
    const F = zs.map((z) => { const P = chCoupe(z), yb = P[0][1], yf = CH_PLANCHER(z), xi = archeY(z) > 0 ? .6 : P[0][0] - .002; return [[P[0][0] * cote, yb, z], [xi * cote, yb, z], [xi * cote, yf, z], [0, yf, z]]; });
    ajoute(new Maille().grille(F, cote > 0), dessous, false);
  }
  for (const [z, vers] of [[2.52, [0, 0, 1]], [-2.52, [0, 0, -1]]]) { // les deux bouts
    const P = chCoupe(z), boucle = P.map(([x, y]) => [x, y, z]).concat(P.slice(0, -1).reverse().map(([x, y]) => [-x, y, z]));
    ajoute(new Maille().eventail(boucle, vers), peinture);
  }
  for (const zw of [CHARGER.zAv, CHARGER.zAr]) for (const cote of [1, -1]) { // le dedans des arches
    const G = []; for (let i = 0; i <= 18; i++) { const a = Math.PI * (i / 18), r = CHARGER.rArche - .01; G.push([[.6 * cote, CHARGER.rRoue + Math.sin(a) * r, zw + Math.cos(a) * r], [(CH_LARG(zw) - .03) * cote, CHARGER.rRoue + Math.sin(a) * r, zw + Math.cos(a) * r]]); }
    ajoute(new Maille().grille(G, cote < 0), dessous, false);
  }

  // --- l'habitacle : un seul morceau, dessiné (vitres teintées, toit pis montants blancs, pied du milieu noir)
  const NC = 72, zc = []; for (let i = 0; i <= NC; i++) zc.push(CH_Z0 + ((CH_Z1 - CH_Z0) * i) / NC);
  for (const cote of [1, -1]) ajoute(new Maille().grille(zc.map((z) => chCoupeH(z).map(([x, y]) => [x * cote, y, z])), cote < 0, hab.uv), habitacle);

  // --- la livrée, collée sur les flancs (elle suit la carrosserie, un brin en avant de la peinture)
  for (const cote of [1, -1]) {
    const NY = 30, G = zs.map((z) => { const a = Math.max(.26, chBasFlanc(z) + .004), b = Math.max(a, Math.min(1.06, CH_EPAULE(z) - .003)), r = [];
      for (let k = 0; k <= NY; k++) { const y = a + ((b - a) * k) / NY; r.push([(chFlancX(z, y) + .0035) * cote, y, z]); } return r; });
    const uv = (i, k, p) => [cote > 0 ? (2.56 - p[2]) / 5.12 : (p[2] + 2.56) / 5.12, (p[1] - .26) / .8];
    const mat = new THREE.MeshPhysicalMaterial({ map: livreePolice(cote > 0), transparent: true, alphaTest: .4, roughness: .32, metalness: 0, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: .45, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...E });
    ajoute(new Maille().grille(G, cote < 0, uv), mat, false);
  }

  // --- les roues : pneus, jantes d'acier noires à six trous, gros capuchon chromé
  const roues = [];
  const profPneu = [[.24, .1], [.3, .118], [.344, .112], [.36, .088], [.36, -.088], [.344, -.112], [.3, -.118], [.24, -.1]];
  const profJante = [[.07, .074], [.09, .07], [.13, .055], [.19, .064], [.218, .084], [.24, .1]];
  const aJante = (r) => { for (let i = 1; i < profJante.length; i++) if (r <= profJante[i][0]) { const [r0, a0] = profJante[i - 1], [r1, a1] = profJante[i]; return a0 + ((a1 - a0) * (r - r0)) / (r1 - r0); } return .1; };
  for (const zw of [CHARGER.zAv, CHARGER.zAr]) for (const cote of [1, -1]) {
    const r = new THREE.Group(); r.position.set(CHARGER.voie * cote, CHARGER.rRoue, zw); racine.add(r); roues.push(r);
    ajoute(new Maille().tour(profPneu, 32, 0, 0, 0, cote), pneu, true, r);
    ajoute(new Maille().tour(profJante, 30, 0, 0, 0, cote), jante, false, r);
    const t = new Maille(); for (let k = 0; k < 6; k++) { // les six trous (on voit le disque de frein au travers)
      const a = (k / 6) * Math.PI * 2, pts = [];
      for (const [rr, da] of [[.1, -.2], [.1, .2], [.172, .3], [.172, -.3]]) { const b = a + da; pts.push([(aJante(rr) + .003) * cote, Math.cos(b) * rr, Math.sin(b) * rr]); }
      t.eventail(pts, [cote, 0, 0]);
    }
    ajoute(t, disque, false, r);
    ajoute(new Maille().tour([[0, .118], [.035, .114], [.06, .102], [.074, .086], [.08, .074]], 20, 0, 0, 0, cote), chrome, false, r);
  }

  // --- le devant : la grande grille noire avec ses lattes, les antibrouillards, les phares minces qui font le tour du coin
  const zF = 2.52 + .003, av = new Maille(), lat = new Maille();
  av.eventail([[-.56, .845, zF], [.56, .845, zF], [.5, .29, zF], [-.5, .29, zF]], [0, 0, 1]);                     // la grille
  for (const s of [1, -1]) av.eventail([[s * .6, .385, zF], [s * .77, .385, zF], [s * .75, .29, zF], [s * .61, .29, zF]], [0, 0, 1]); // les antibrouillards
  ajoute(av, grille, false);
  for (const y of [.8, .755, .71]) lat.boite(-.54, y - .012, zF, .54, y + .012, zF + .02);                         // les lattes du haut
  lat.boite(-.52, .5, zF, .52, .514, zF + .015);
  ajoute(lat, lattes, false);
  for (const cote of [1, -1]) {
    const ch = contourAvant(.74, 1.93, .56);
    const y0 = (t) => (t < .2 ? .71 - .23 * t : t > .8 ? .664 - (t - .8) * .12 : .664), y1 = (t) => (t < .2 ? .78 + .15 * t : .81);
    ajoute(ruban(ch, y0, y1, cote, .006), verrePhare, false);
    ajoute(ruban(ch, (t) => y1(t) - .014, (t) => y1(t) - .004, cote, .009), del, false);                        // la barre de DEL
  }
  // le POLICE sur le capot (écrit du bon sens)
  { const zc2 = 2.24, pente = (CH_DESSUS(2.14) - CH_DESSUS(2.34)) / .2;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(.62, .13), new THREE.MeshStandardMaterial({ map: decalTexte("POLICE", 512, 108, BLEU_SPVM, 104), transparent: true, alphaTest: .4, roughness: .3, polygonOffset: true, polygonOffsetFactor: -2, ...E }));
    p.rotation.x = -Math.PI / 2 + Math.atan(pente); p.position.set(0, CH_DESSUS(zc2) + .006, zc2); racine.add(p); }

  // --- le derrière : le feu rouge d'un bord à l'autre (avec son contour de DEL), le bas noir, les deux sorties d'échappement
  { const ch = contourArriere(.9, -2.3);
    const bout = (e) => (e < .025 ? (.025 - e) * 1.6 : 0), mi = (e) => Math.min(1, Math.max(0, (e - .14) / .08)); const y0 = (t) => { const e = Math.min(t, 1 - t); return .8 + mi(e) * .045 + bout(e); }, y1 = (t) => { const e = Math.min(t, 1 - t); return .975 - mi(e) * .02 - bout(e); };
    ajoute(ruban(ch, y0, y1, 1, .006, true), feuArr, false);
    ajoute(ruban(ch, (t) => y1(t) - .012, (t) => y1(t) - .004, 1, .009, true), delArr, false);
    ajoute(ruban(ch, (t) => y0(t) + .004, (t) => y0(t) + .012, 1, .009, true), delArr, false); }
  { const ar = new Maille(); ar.eventail([[-.8, .42, -2.523], [.8, .42, -2.523], [.78, .37, -2.523], [-.78, .37, -2.523]], [0, 0, -1]); ajoute(ar, noir, false); }
  for (const s of [1, -1]) { const e = new THREE.Mesh(new Maille().tour([[0, -.03], [.042, -.03], [.042, .05], [.034, .05], [.034, -.02]], 16, 0, 0, 0, 1, .8, 1.25).geometrie(), chrome); e.rotation.y = Math.PI / 2; e.position.set(s * .6, .36, -2.53); racine.add(e); }
  { const num = new THREE.Mesh(new THREE.PlaneGeometry(.42, .14), new THREE.MeshStandardMaterial({ map: decalTexte("15-3", 256, 88, BLEU_SPVM, 80), transparent: true, alphaTest: .4, roughness: .3, ...E }));
    num.rotation.y = Math.PI; num.position.set(0, .73, -2.527); racine.add(num); }

  // --- les rétroviseurs (blancs, sur une base noire), l'antenne sur le toit
  for (const s of [1, -1]) {
    ajoute(new Maille().tour([[0, -.11], [.04, -.106], [.064, -.08], [.074, -.03], [.074, .065], [.058, .095], [0, .104]], 16, s * .99, 1.09, .6, s, .85, 1.45), peinture);
    ajoute(new Maille().boite(s > 0 ? .86 : -.93, 1.02, .56, s > 0 ? .93 : -.86, 1.07, .68), noir, false);
  }
  ajoute(new Maille().boite(-.005, 1.44, -1.0, .005, 1.84, -.99), noir, false);

  // --- la barre de gyrophares : basse, sur deux pattes; rouge du bord du chauffeur, bleu de l'autre bord
  const barre = new Maille(); barre.boite(-.62, 1.49, -.56, .62, 1.525, -.29); for (const s of [1, -1]) barre.boite(s * .5 - .05, 1.445, -.52, s * .5 + .05, 1.5, -.33);
  ajoute(barre, noir);
  const lentille = (x0, x1, col) => ajoute(new Maille().boite(x0, 1.525, -.55, x1, 1.585, -.3), new THREE.MeshPhysicalMaterial({ color: col, roughness: .1, metalness: 0, clearcoat: 1, emissive: 0x000000, emissiveIntensity: 1, envMapIntensity: .8, ...E }), false);
  const feuR = lentille(.045, .61, 0x6a1219), feuB = lentille(-.61, -.045, 0x15296e);
  ajoute(new Maille().boite(-.045, 1.525, -.55, .045, 1.585, -.3), new THREE.MeshStandardMaterial({ color: 0xc9d0d8, roughness: .1, metalness: .3, ...E }), false);

  return { racine, feuR, feuB, roues };
}
