"use strict";
// Boîte à outils : maths, hasard, trajet du boulevard, et la « Forge » qui fabrique les modèles.

const TAU = Math.PI * 2;
const borne = (v, a, b) => (v < a ? a : v > b ? b : v);
const melange = (a, b, t) => a + (b - a) * t;
const adouci = (t) => t * t * (3 - 2 * t);

// Hasard reproductible : la ville est pareille à chaque partie.
function hasard(graine) {
  let s = graine >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Couleurs en [r, g, b] de 0 à 1.
const _teintes = new Map();
function teinte(hex) {
  let c = _teintes.get(hex);
  if (!c) {
    const n = parseInt(hex.slice(1), 16);
    c = [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
    _teintes.set(hex, c);
  }
  return c;
}
const fonce = (c, f) => [c[0] * f, c[1] * f, c[2] * f];
const mele = (a, b, t) => [melange(a[0], b[0], t), melange(a[1], b[1], t), melange(a[2], b[2], t)];
const BLANC = [1, 1, 1];

// ------------------------------------------------------------------ le boulevard
// s = distance depuis Jacques-Hertel (en descendant vers le parc), lat = écart au centre (+ = à droite, côté ouest).
const Trajet = (() => {
  const m = CARTE.monk, n = m.length / 2, X = [], Z = [], S = [];
  for (let i = 0; i < n; i++) {
    X.push(m[2 * i]);
    Z.push(m[2 * i + 1]);
    S.push(i ? S[i - 1] + Math.hypot(X[i] - X[i - 1], Z[i] - Z[i - 1]) : -CARTE.s0);
  }
  function point(s, lat = 0) {
    let i = 0;
    while (i < n - 2 && s > S[i + 1]) i++;
    const L = S[i + 1] - S[i], t = (s - S[i]) / L, tx = (X[i + 1] - X[i]) / L, tz = (Z[i + 1] - Z[i]) / L;
    return { x: melange(X[i], X[i + 1], t) - tz * lat, z: melange(Z[i], Z[i + 1], t) + tx * lat, tx, tz, cap: Math.atan2(tx, tz) };
  }
  function projette(x, z) {
    let best = 1e18, s = 0, lat = 0;
    for (let i = 0; i < n - 1; i++) {
      const dx = X[i + 1] - X[i], dz = Z[i + 1] - Z[i], L2 = dx * dx + dz * dz;
      const t = borne(((x - X[i]) * dx + (z - Z[i]) * dz) / L2, 0, 1);
      const px = X[i] + dx * t, pz = Z[i] + dz * t, d = (x - px) ** 2 + (z - pz) ** 2;
      if (d < best) {
        best = d;
        const L = Math.sqrt(L2);
        s = S[i] + t * L;
        lat = ((x - px) * -dz + (z - pz) * dx) / L;
      }
    }
    return { s, lat };
  }
  return { point, projette, debut: S[0], fin: S[n - 1] };
})();

// ------------------------------------------------------------------ triangulation d'un polygone simple
function triangule(pts) {
  const n = pts.length, idx = [...Array(n).keys()], tri = [];
  let aire = 0;
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    aire += a[0] * b[1] - b[0] * a[1];
  }
  if (aire < 0) idx.reverse();
  const croix = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  let garde = 0;
  while (idx.length > 3 && garde++ < 5000) {
    let coupe = false;
    for (let i = 0; i < idx.length; i++) {
      const ia = idx[(i + idx.length - 1) % idx.length], ib = idx[i], ic = idx[(i + 1) % idx.length];
      const a = pts[ia], b = pts[ib], c = pts[ic];
      if (croix(a, b, c) <= 1e-9) continue;
      let vide = true;
      for (const j of idx) {
        if (j === ia || j === ib || j === ic) continue;
        const p = pts[j];
        if (croix(a, b, p) >= -1e-9 && croix(b, c, p) >= -1e-9 && croix(c, a, p) >= -1e-9) { vide = false; break; }
      }
      if (!vide) continue;
      tri.push([ia, ib, ic]);
      idx.splice(i, 1);
      coupe = true;
      break;
    }
    if (!coupe) idx.splice(0, 1);
  }
  if (idx.length === 3) tri.push([idx[0], idx[1], idx[2]]);
  return tri;
}

// ------------------------------------------------------------------ la Forge
// Accumule des triangles (position, normale, couleur, uv) dans un repère qu'on peut empiler.
class Forge {
  constructor() {
    this.P = []; this.N = []; this.C = []; this.U = []; this.I = [];
    this.M = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]; // colonnes X, Y, Z puis origine
    this.pile = [];
  }
  // Entre dans un repère local : translation, rotations (Y puis X puis Z), échelle.
  empile(x = 0, y = 0, z = 0, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) {
    this.pile.push(this.M);
    const cy = Math.cos(ry), sY = Math.sin(ry), cx = Math.cos(rx), sX = Math.sin(rx), cz = Math.cos(rz), sZ = Math.sin(rz);
    // R = Ry * Rx * Rz
    const r = [cy * cz + sY * sX * sZ, cx * sZ, -sY * cz + cy * sX * sZ, -cy * sZ + sY * sX * cz, cx * cz, sY * sZ + cy * sX * cz, sY * cx, -sX, cy * cx];
    const l = [r[0] * sx, r[1] * sx, r[2] * sx, r[3] * sy, r[4] * sy, r[5] * sy, r[6] * sz, r[7] * sz, r[8] * sz];
    const m = this.M, o = new Array(12);
    for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) o[c * 3 + k] = m[k] * l[c * 3] + m[3 + k] * l[c * 3 + 1] + m[6 + k] * l[c * 3 + 2];
    for (let k = 0; k < 3; k++) o[9 + k] = m[k] * x + m[3 + k] * y + m[6 + k] * z + m[9 + k];
    this.M = o;
    return this;
  }
  depile() { this.M = this.pile.pop(); return this; }

  s(x, y, z, nx, ny, nz, c, u = 0, v = 0) {
    const m = this.M;
    this.P.push(m[0] * x + m[3] * y + m[6] * z + m[9], m[1] * x + m[4] * y + m[7] * z + m[10], m[2] * x + m[5] * y + m[8] * z + m[11]);
    const a = m[0] * m[0] + m[1] * m[1] + m[2] * m[2], b = m[3] * m[3] + m[4] * m[4] + m[5] * m[5], d = m[6] * m[6] + m[7] * m[7] + m[8] * m[8];
    nx /= a; ny /= b; nz /= d;
    const X = m[0] * nx + m[3] * ny + m[6] * nz, Y = m[1] * nx + m[4] * ny + m[7] * nz, Z = m[2] * nx + m[5] * ny + m[8] * nz, L = Math.hypot(X, Y, Z) || 1;
    this.N.push(X / L, Y / L, Z / L);
    this.C.push(c[0], c[1], c[2]);
    this.U.push(u, v);
    return this.P.length / 3 - 1;
  }
  // a, b, c, d dans le sens antihoraire vu de dehors. col = une couleur ou quatre. uv = [u0, v0, u1, v1].
  quad(a, b, c, d, col, uv = [0, 0, 1, 1]) {
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const L = Math.hypot(...n) || 1;
    n = [n[0] / L, n[1] / L, n[2] / L];
    const k = Array.isArray(col[0]) ? col : [col, col, col, col];
    const i = this.s(a[0], a[1], a[2], ...n, k[0], uv[0], uv[1]);
    this.s(b[0], b[1], b[2], ...n, k[1], uv[2], uv[1]);
    this.s(c[0], c[1], c[2], ...n, k[2], uv[2], uv[3]);
    this.s(d[0], d[1], d[2], ...n, k[3], uv[0], uv[3]);
    this.I.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  tri(a, b, c, col) {
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], L = Math.hypot(...n) || 1;
    const i = this.s(...a, n[0] / L, n[1] / L, n[2] / L, col);
    this.s(...b, n[0] / L, n[1] / L, n[2] / L, col, 1, 0);
    this.s(...c, n[0] / L, n[1] / L, n[2] / L, col, .5, 1);
    this.I.push(i, i + 1, i + 2);
  }
  // Panneau vertical face à +z, coin bas gauche (x, y).
  panneau(x, y, z, w, h, col, uv) { this.quad([x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z], col, uv); }
  boite(x0, y0, z0, x1, y1, z1, col, o = {}) {
    const h = o.haut || col, b = o.bas || col, g = [b, b, col, col];
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], g);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], g);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], g);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], g);
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], h);
    if (!o.sansFond) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], b);
  }
  // Boîte aux arêtes adoucies, centrée : parfaite pour les jouets.
  bombe(cx, cy, cz, sx, sy, sz, r, col, o = {}) {
    const n = Forge.detail !== 1 ? Math.max(1, Math.round((o.n || 3) * Forge.detail)) : o.n || 3, hx = sx / 2, hy = sy / 2, hz = sz / 2;
    r = Math.min(r, hx, hy, hz);
    const lat = [], lon = [];
    for (let i = 0; i <= n; i++) lat.push([-Math.PI / 2 + (Math.PI / 2) * (i / n), -1]);
    for (let i = 0; i <= n; i++) lat.push([(Math.PI / 2) * (i / n), 1]);
    for (let q = 0; q < 4; q++) for (let i = 0; i <= n; i++) lon.push([(Math.PI / 2) * (q + i / n), q]);
    const base = this.P.length / 3, W = lon.length, c2 = o.haut || col;
    for (const [a, sg] of lat) for (const [b, q] of lon) {
      const ny = Math.sin(a), k = Math.cos(a), nx = k * Math.cos(b), nz = k * Math.sin(b);
      const ox = q === 0 || q === 3 ? hx - r : r - hx, oz = q < 2 ? hz - r : r - hz;
      const y = sg * (hy - r) + ny * r;
      this.s(cx + ox + nx * r, cy + y, cz + oz + nz * r, nx, ny, nz, mele(col, c2, (y + hy) / sy));
    }
    for (let i = 0; i < lat.length - 1; i++) for (let j = 0; j < W; j++) {
      const a = base + i * W + j, b = base + i * W + ((j + 1) % W), c = a + W, d = b + W;
      this.I.push(a, c, b, b, c, d);
    }
  }
  // Solide tourné autour de Y. profil = [[rayon, y, couleur?], ...] de bas en haut.
  tour(cx, cy, cz, profil, n, col, o = {}) {
    n = Forge.peu(n); const m = profil.length;
    for (let k = 0; k < m - 1; k++) {
      const [r0, y0, c0] = profil[k], [r1, y1, c1] = profil[k + 1];
      const dy = y1 - y0, dr = r1 - r0, L = Math.hypot(dy, dr) || 1;
      let na = [dy / L, -dr / L], nb = na;
      if (o.lisse) {
        const moy = (i) => {
          const p = profil[Math.max(0, i - 1)], q = profil[Math.min(m - 1, i + 1)], a = q[1] - p[1], b = q[0] - p[0], l = Math.hypot(a, b) || 1;
          return [a / l, -b / l];
        };
        na = moy(k); nb = moy(k + 1);
      }
      const i0 = this.P.length / 3, ca = c0 || col, cb = c1 || c0 || col;
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * TAU, ca2 = Math.cos(a), sa = Math.sin(a);
        this.s(cx + ca2 * r0, cy + y0, cz + sa * r0, ca2 * na[0], na[1], sa * na[0], ca, i / n, 0);
        this.s(cx + ca2 * r1, cy + y1, cz + sa * r1, ca2 * nb[0], nb[1], sa * nb[0], cb, i / n, 1);
      }
      for (let i = 0; i < n; i++) { const a = i0 + i * 2; this.I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    }
  }
  cyl(cx, y0, cz, r0, r1, h, n, col, o = {}) {
    this.tour(cx, y0, cz, [[r0, 0], [r1, h]], n, col);
    if (!o.sansHaut && r1 > 0) this.disque(cx, y0 + h, cz, r1, n, o.haut || col, 1);
    if (o.bas && r0 > 0) this.disque(cx, y0, cz, r0, n, col, -1);
  }
  disque(cx, y, cz, r, n, col, sens = 1) {
    n = Forge.peu(n); const i0 = this.s(cx, y, cz, 0, sens, 0, col, .5, .5);
    for (let i = 0; i <= n; i++) { const a = (i / n) * TAU; this.s(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r, 0, sens, 0, col, .5 + Math.cos(a) * .5, .5 + Math.sin(a) * .5); }
    for (let i = 1; i <= n; i++) sens > 0 ? this.I.push(i0, i0 + i + 1, i0 + i) : this.I.push(i0, i0 + i, i0 + i + 1);
  }
  // Boule (ou oeuf) avec dégradé bas -> haut.
  boule(cx, cy, cz, rx, ry, rz, col, haut = col, n = 10, m = 7) {
    if (Forge.detail !== 1) { n = Math.max(4, Math.round(n * Forge.detail)); m = Math.max(3, Math.round(m * Forge.detail)); }
    const i0 = this.P.length / 3;
    for (let j = 0; j <= m; j++) {
      const a = -Math.PI / 2 + (Math.PI * j) / m, y = Math.sin(a), k = Math.cos(a), c = mele(col, haut, adouci((y + 1) / 2));
      for (let i = 0; i <= n; i++) {
        const b = (i / n) * TAU, x = k * Math.cos(b), z = k * Math.sin(b);
        this.s(cx + x * rx, cy + y * ry, cz + z * rz, x / rx, y / ry, z / rz, c, i / n, j / m);
      }
    }
    const W = n + 1;
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = i0 + j * W + i; this.I.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); }
  }
  // Murs + toit plat d'une empreinte [[x, z], ...] (aire positive).
  toit(pts, y, col) {
    const i0 = this.P.length / 3;
    for (const p of pts) this.s(p[0], y, p[1], 0, 1, 0, col, p[0] / 3, p[1] / 3);
    for (const [a, b, c] of triangule(pts)) this.I.push(i0 + a, i0 + c, i0 + b);
  }
  // Demi-anneau debout (arche), face à +z.
  arche(cx, cy, z, r0, r1, prof, n, col, o = {}) {
    const a0 = o.a0 || 0, a1 = o.a1 || Math.PI;
    for (let i = 0; i < n; i++) {
      const a = melange(a0, a1, i / n), b = melange(a0, a1, (i + 1) / n);
      const A = [Math.cos(a), Math.sin(a)], B = [Math.cos(b), Math.sin(b)];
      const p = (c, r, zz) => [cx + c[0] * r, cy + c[1] * r, zz];
      const k = o.alterne && i % 2 ? fonce(col, .86) : col;
      this.quad(p(A, r0, z + prof), p(A, r1, z + prof), p(B, r1, z + prof), p(B, r0, z + prof), k);
      if (prof > .01) {
        this.quad(p(A, r1, z + prof), p(A, r1, z), p(B, r1, z), p(B, r1, z + prof), k);
        if (r0 > 0) this.quad(p(B, r0, z + prof), p(B, r0, z), p(A, r0, z), p(A, r0, z + prof), fonce(k, .7));
      }
    }
  }
  // Tige entre deux points.
  tige(a, b, r, n, col) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d);
    this.empile(a[0], a[1], a[2], Math.atan2(d[0], d[2]), 1, 1, 1, Math.atan2(Math.hypot(d[0], d[2]), d[1]), 0);
    this.cyl(0, 0, 0, r, r, L, n, col, { bas: true });
    this.depile();
  }
  // Roue couchée sur l'axe X, centrée.
  roue(x, y, z, r, l, pneu, jante, n = 14) {
    this.empile(x, y, z, 0, 1, 1, 1, 0, -Math.PI / 2);
    const e = l / 2;
    this.tour(0, 0, 0, [[r * .62, -e], [r * .9, -e], [r, -e * .6], [r, e * .6], [r * .9, e], [r * .62, e]], n, pneu, { lisse: true });
    this.tour(0, 0, 0, [[r * .62, e], [r * .5, e * .62], [0, e * .8]], n, jante);
    this.tour(0, 0, 0, [[0, -e * .8], [r * .5, -e * .62], [r * .62, -e]], n, jante);
    this.depile();
  }
  geometrie(avecUv = true) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.P), 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(this.N), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(this.C), 3));
    if (avecUv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(this.U), 2));
    const n = this.P.length / 3;
    g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(this.I) : new Uint16Array(this.I), 1));
    g.computeBoundingSphere();
    return g;
  }
  // Coque un peu plus grosse, à dessiner à l'envers : ça donne le trait noir de bande dessinée.
  contour(ep) {
    const cle = (i) => Math.round(this.P[i * 3] * 500) + "," + Math.round(this.P[i * 3 + 1] * 500) + "," + Math.round(this.P[i * 3 + 2] * 500);
    const som = new Map(), n = this.P.length / 3;
    for (let i = 0; i < n; i++) {
      const k = cle(i), v = som.get(k) || [0, 0, 0];
      v[0] += this.N[i * 3]; v[1] += this.N[i * 3 + 1]; v[2] += this.N[i * 3 + 2];
      som.set(k, v);
    }
    const f = new Forge();
    for (let i = 0; i < n; i++) {
      const v = som.get(cle(i)), L = Math.hypot(...v) || 1;
      f.P.push(this.P[i * 3] + (v[0] / L) * ep, this.P[i * 3 + 1] + (v[1] / L) * ep, this.P[i * 3 + 2] + (v[2] / L) * ep);
      f.N.push(v[0] / L, v[1] / L, v[2] / L);
      f.C.push(1, 1, 1);
      f.U.push(0, 0);
    }
    f.I = this.I;
    return f.geometrie(false);
  }
}

// Range les morceaux par matériau et par tranche de rue, pour que l'iPhone dessine juste ce qu'il voit.
// La version légère d'un modèle (de loin, on voit pas les détails) : on le rebâtit avec moins de côtés à chaque rond (Forge.detail < 1).
Forge.detail = 1;
Forge.peu = (n) => (Forge.detail !== 1 ? Math.max(3, Math.round(n * Forge.detail)) : n);
class Chantier {
  constructor() { this.forges = new Map(); }
  f(mat, s) {
    const k = mat + "|" + Math.floor((borne(s, -120, 700) + 120) / 82);
    let f = this.forges.get(k);
    if (!f) this.forges.set(k, (f = new Forge()));
    return f;
  }
  livre(scene, mats, ombres, profondeurs = {}) { // profondeurs : le matériau d'ombre de ceux qui sont troués (les feuilles des arbres)
    this.mailles = this.mailles || [];
    for (const [k, f] of this.forges) {
      if (!f.I.length) continue;
      const nom = k.split("|")[0], g = f.geometrie(), m = new THREE.Mesh(g, mats[nom]);
      m.castShadow = ombres.includes(nom); if (profondeurs[nom]) m.customDepthMaterial = profondeurs[nom];
      m.receiveShadow = true;
      m.matrixAutoUpdate = false;
      scene.add(m); this.mailles.push({ m, c: g.boundingSphere.center.clone(), r: g.boundingSphere.radius, fin: nom.endsWith("~") }); // (pour cacher ce qui est passé le brouillard; « ~ » : les petits détails, passé 150 m)
      Chantier.lache(g);
    }
    this.forges.clear();
  }
}
// Une fois dans la carte graphique, la copie du téléphone sert plus : on la lâche (la mémoire de l'iPhone).
Chantier.lache = (g) => { const libere = function () { this.array = null; }; for (const a of Object.values(g.attributes || {}).concat(g.index ? [g.index] : [])) if (a && a.onUpload) a.onUpload(libere); };
