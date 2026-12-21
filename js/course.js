"use strict";
// La course : on descend Monk jusqu'au parc Garneau, on fait le tour du parc (rue du Parc-Garneau, rue Briand,
// rue du Parc-Garneau), pis on remonte Monk jusqu'à Jacques-Hertel. Deux adversaires : un vieux en quadriporteur
// pis un hipster sur un bikexi (le BIXI électrique bleu).

// Repousse un cercle hors d'une boîte qui tourne (o.x, o.z, o.cap, o.v) : demi-longueur F, demi-largeur D.
function degageBoite(o, F, D, x, z, r, frappe) {
  const dx = x - o.x, dz = z - o.z, s = Math.sin(o.cap), c = Math.cos(o.cap), f = dx * s + dz * c, d = dz * s - dx * c;
  if (Math.abs(f) > F + r || Math.abs(d) > D + r) return;
  let ed = d - borne(d, -D, D), ef = f - borne(f, -F, F), q = Math.hypot(ed, ef), prof;
  if (q > r) return;
  if (q < 1e-4) { const a = D - Math.abs(d), b = F - Math.abs(f); if (a < b) { ed = Math.sign(d) || 1; ef = 0; prof = a + r; } else { ed = 0; ef = Math.sign(f) || 1; prof = b + r; } } else { ed /= q; ef /= q; prof = r - q; }
  const v = o.v || 0; frappe(ef * s - ed * c, ef * c + ed * s, prof, s * v, c * v);
}

const Route = (() => {
  // Le trajet, au centre de la voie de droite, en (s, lat). Les coins sont coupés en diagonale.
  const P = [[S_DEPART - 4.4, 2.85], [455, 2.85], [466.6, -5.6], [466.6, -69.4], [472.6, -73.4], [537, -73.4], [542.4, -68.4], [542.4, -7.8], [535.4, -2.85], [S_DEPART, -2.85]];
  const seg = [], cum = [0];
  for (let i = 0; i < P.length - 1; i++) { const [s0, l0] = P[i], [s1, l1] = P[i + 1], L = Math.hypot(s1 - s0, l1 - l0); seg.push({ s0, l0, s1, l1, ds: (s1 - s0) / L, dl: (l1 - l0) / L, L }); cum.push(cum[i] + L); }
  const total = cum[cum.length - 1];
  const indice = (d) => { let i = 0; while (i < seg.length - 1 && d > cum[i + 1]) i++; return i; };
  // Point à la distance d (avant le départ : on prolonge le premier bout), e = décalage vers la droite.
  function point(d, e = 0) {
    const i = d < 0 ? 0 : indice(Math.min(d, total)), g = seg[i], t = Math.min(d, total) - cum[i];
    return { s: g.s0 + g.ds * t - g.dl * e, lat: g.l0 + g.dl * t + g.ds * e, ds: g.ds, dl: g.dl, i };
  }
  // Suit un véhicule (le kart) : on change de bout seulement quand on est passé proche du coin. Pas de raccourci par le parc.
  function suit(p, s, lat) {
    const proj = (i) => { const g = seg[i], a = s - g.s0, b = lat - g.l0, t = borne(a * g.ds + b * g.dl, 0, g.L); return { t, e: Math.hypot(a - g.ds * t, b - g.dl * t) }; };
    let q = proj(p.i);
    while (p.i < seg.length - 1) { const g = seg[p.i], n = proj(p.i + 1), fin = Math.hypot(s - g.s1, lat - g.l1); if (n.e < q.e + 1 && fin < 15) { p.i++; q = n; } else break; }
    p.d = cum[p.i] + q.t; p.fini = p.i === seg.length - 1 && q.t >= seg[p.i].L - .3; return p;
  }
  // Angle du prochain virage pis distance jusqu'à lui.
  function virage(d) {
    const i = indice(Math.max(0, d)); if (i >= seg.length - 1) return { dist: 1e9, angle: 0 };
    const a = seg[i], b = seg[i + 1]; return { dist: cum[i + 1] - d, angle: Math.acos(borne(a.ds * b.ds + a.dl * b.dl, -1, 1)) };
  }
  return { point, suit, virage, total, cum, seg, nouveau: () => ({ i: 0, d: 0, fini: false }) };
})();

// ------------------------------------------------------------------ les adversaires
const PERSOS = {
  vieux: { nom: "Le vieux en quadriporteur", court: "Le vieux", vmax: 15.6, accel: 5.2, rayon: .72, couleur: "#c8323c" },
  hipster: { nom: "Le hipster en bikexi", court: "Le hipster", vmax: 16.2, accel: 5.8, rayon: .6, couleur: "#1590b8" },
};

function fabriqueVieux() {
  const f = new Forge(), N = teinte("#23252e"), rouge = teinte("#c8323c"), rougeC = teinte("#e2525a"), gris = teinte("#8d93a6"), peau = teinte("#f2c6a4");
  // le quadriporteur : plancher, capot avant, siège pivotant, guidon (« tiller »), panier, drapeau orange
  f.bombe(0, .26, .05, .62, .14, 1.22, .06, gris, { haut: teinte("#aab0c0") });
  f.bombe(0, .44, .5, .58, .42, .46, .14, rouge, { haut: rougeC, n: 2 });
  f.bombe(0, .4, -.48, .6, .3, .34, .1, rouge, { haut: rougeC, n: 2 });
  for (const x of [-.27, .27]) f.boite(x - .02, .5, -.32, x + .02, .62, .1, N);
  f.tige([0, .62, -.15], [0, .3, -.15], .05, 6, N);
  f.bombe(0, .66, -.2, .48, .12, .46, .05, teinte("#2f323c"), { haut: teinte("#41454f") });
  f.bombe(0, 1.0, -.43, .46, .62, .12, .05, teinte("#2f323c"), { haut: teinte("#41454f") });
  for (const x of [-.25, .25]) f.boite(x - .03, .82, -.36, x + .03, .86, .06, N);
  f.tige([0, .6, .62], [0, 1.0, .42], .045, 6, N); f.tige([-.24, 1.02, .4], [.24, 1.02, .4], .025, 6, N);
  f.boite(-.2, .66, .62, .2, .9, .9, teinte("#3a3d48"));
  f.tige([.18, .5, -.62], [.18, 2.15, -.66], .008, 3, N); f.tri([.18, 2.15, -.66], [.18, 1.85, -.65], [.5, 2.02, -.72], teinte("#ff7a1e"));
  for (const z of [-.42, .48]) for (const x of [-.3, .3]) f.roue(x, .15, z, .15, .09, N, teinte("#c9ced8"), 10);
  // le vieux : casquette plate, cheveux blancs, grosses lunettes, coupe-vent beige, pantalon gris
  const veste = teinte("#d9c49a"), pant = teinte("#6e7486");
  for (const x of [-.12, .12]) { f.bombe(x, .73, -.02, .17, .15, .46, .06, pant); f.bombe(x, .5, .22, .14, .42, .16, .05, pant); f.bombe(x, .3, .32, .15, .08, .26, .03, teinte("#4a3a30")); }
  f.bombe(0, 1.06, -.24, .5, .62, .32, .14, veste, { haut: mele(veste, BLANC, .2), n: 2 });
  for (const x of [-.27, .27]) { f.tige([x, 1.28, -.2], [x * 1.05, 1.08, .14], .06, 6, veste); f.tige([x * 1.05, 1.08, .14], [x * .9, 1.03, .38], .05, 6, veste); f.boule(x * .9, 1.03, .42, .055, .05, .06, peau); }
  f.boule(0, 1.5, -.22, .17, .2, .18, peau, undefined, 9, 7); f.boule(0, 1.47, -.06, .04, .05, .04, mele(peau, teinte("#e89a8a"), .5), undefined, 5, 4);
  f.boule(0, 1.55, -.3, .19, .15, .17, teinte("#eceff3"), undefined, 8, 6); for (const x of [-.16, .16]) f.boule(x, 1.48, -.24, .05, .07, .07, teinte("#eceff3"), undefined, 5, 4);
  f.bombe(0, 1.65, -.24, .37, .09, .38, .04, teinte("#6b5a48")); f.bombe(0, 1.62, -.03, .3, .03, .14, .02, teinte("#5a4a3a"));
  for (const x of [-.065, .065]) { f.tige([x - .045, 1.53, -.04], [x + .045, 1.53, -.04], .012, 4, N); f.tige([x - .045, 1.47, -.04], [x + .045, 1.47, -.04], .012, 4, N); f.tige([x - .045, 1.47, -.04], [x - .045, 1.53, -.04], .012, 4, N); f.tige([x + .045, 1.47, -.04], [x + .045, 1.53, -.04], .012, 4, N); }
  return f;
}

function fabriqueHipster() {
  // le bikexi : même cadre que le BIXI classique, mais bleu paon, avec la batterie dans le tube pis le moteur dans le moyeu
  const v = new Forge(), bleu = teinte("#1590b8"), bleuC = teinte("#38b6dc"), bleuF = teinte("#0d6a8c"), N = teinte("#24262f"), alu = teinte("#d7dbe3");
  const cadre = [[0, 1.0, .34], [0, .74, .28], [0, .5, .16], [0, .34, -.02], [0, .38, -.18], [0, .62, -.25], [0, .92, -.29]];
  for (let i = 0; i < cadre.length - 1; i++) v.tige(cadre[i], cadre[i + 1], i ? .072 : .05, 8, i % 2 ? bleu : bleuC);
  v.bombe(0, .45, .07, .11, .26, .3, .05, bleuF, { haut: bleu });
  for (const x of [-.045, .045]) { v.tige([x, .76, .29], [x, .33, .52], .024, 5, bleuF); v.tige([x, .36, -.06], [x, .33, -.56], .024, 5, bleuF); v.tige([x, .84, -.27], [x, .33, -.56], .02, 5, bleuF); }
  v.cyl(0, .26, .52, .09, .09, .14, 10, N); v.empile(0, .33, .52, 0, 1, 1, 1, 0, Math.PI / 2); v.cyl(0, -.06, 0, .085, .085, .12, 10, teinte("#3a3d48")); v.depile();
  for (const x of [-.17, .17]) v.boite(x - .02, .94, .34, x + .02, .97, .77, N);
  v.boite(-.19, .94, .73, .19, 1.03, .77, N); v.boite(-.19, .94, .34, .19, .97, .38, N); v.boite(-.02, .94, .38, .02, .96, .73, N);
  v.tige([0, 1.0, .34], [0, 1.13, .27], .03, 6, N); v.tige([-.3, 1.13, .24], [.3, 1.13, .24], .022, 6, N); for (const x of [-.3, .3]) v.tige([x * .75, 1.13, .24], [x, 1.13, .24], .035, 6, N);
  v.tige([0, .92, -.29], [0, 1.02, -.31], .03, 6, alu); v.bombe(0, 1.05, -.33, .17, .07, .27, .03, N);
  for (const [z, a0, a1] of [[.52, 1.05, 2.75], [-.56, .22, 1.95]]) { v.empile(0, .33, z, Math.PI / 2); v.arche(0, 0, -.045, .355, .38, .09, 7, bleuF, { a0, a1 }); v.depile(); v.empile(0, .33, z, -Math.PI / 2); v.arche(0, 0, -.045, .355, .38, .09, 7, bleuF, { a0: Math.PI - a1, a1: Math.PI - a0 }); v.depile(); }
  v.boite(-.045, .4, -.97, .045, .48, -.92, teinte("#e8322c"));
  // le hipster : tuque moutarde, barbe, lunettes rondes, chemise à carreaux, jeans serrés, souliers blancs
  const peau = teinte("#f1c7a2"), barbe = teinte("#5a3a24"), chem = teinte("#b8322f"), chemF = teinte("#5a1c1c"), jean = teinte("#2f3f6a");
  v.bombe(0, 1.32, -.14, .4, .56, .26, .12, chem, { haut: mele(chem, BLANC, .12), n: 2 });
  for (const y of [1.14, 1.3, 1.46]) v.boite(-.205, y, -.28, .205, y + .035, .0, chemF);
  v.boite(-.035, 1.1, -.01, .035, 1.56, .01, chemF);
  for (const x of [-.23, .23]) { v.tige([x, 1.52, -.12], [x * 1.1, 1.3, .1], .055, 6, chem); v.tige([x * 1.1, 1.3, .1], [x * 1.2, 1.15, .23], .045, 6, chem); v.boule(x * 1.25, 1.13, .25, .05, .05, .05, peau); }
  v.boule(0, 1.74, -.08, .15, .18, .16, peau, undefined, 9, 7);
  v.boule(0, 1.66, -.0, .14, .12, .12, barbe, undefined, 8, 6); v.boule(0, 1.62, .03, .1, .08, .08, barbe, undefined, 6, 5);
  v.bombe(0, 1.88, -.12, .33, .22, .32, .12, teinte("#e3a92b"), { haut: teinte("#f2c34a") }); v.bombe(0, 1.97, -.2, .22, .12, .2, .06, teinte("#d89a22"));
  for (const x of [-.06, .06]) { v.tige([x - .04, 1.78, .07], [x + .04, 1.78, .07], .01, 4, N); v.tige([x - .04, 1.72, .07], [x + .04, 1.72, .07], .01, 4, N); }
  v.tige([-.1, 1.75, .07], [-.15, 1.76, -.05], .01, 3, N); v.tige([.1, 1.75, .07], [.15, 1.76, -.05], .01, 3, N);
  // sac en toile sur l'épaule
  v.bombe(-.24, 1.05, -.24, .08, .38, .32, .03, teinte("#e8e0cc")); v.tige([-.22, 1.25, -.12], [.12, 1.58, -.06], .015, 3, teinte("#e8e0cc"));
  // une jambe (qu'on fait pédaler) : cuisse pis mollet d'un bloc, pivot à la hanche
  const jambe = new Forge(); jambe.bombe(0, -.24, .08, .15, .5, .17, .06, jean); jambe.bombe(0, -.62, .1, .13, .42, .14, .05, jean); jambe.bombe(0, -.86, .18, .12, .09, .27, .04, teinte("#f4f4f2"));
  return { v, jambe };
}

// Une étiquette « bikexi » (le nom sur le panier pis le cadre).
function etiquetteBikexi() {
  const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d");
  g.fillStyle = "#0d6a8c"; g.fillRect(0, 0, 256, 64); g.fillStyle = "#ffffff"; g.font = "700 44px " + POLICE; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("bikexi", 128, 34);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}

class Coureur {
  constructor(scene, sorte) {
    this.sorte = sorte; this.p = PERSOS[sorte]; this.racine = new THREE.Group(); scene.add(this.racine);
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    if (sorte === "vieux") { const m = new THREE.Mesh(fabriqueVieux().geometrie(false), mat); m.castShadow = true; this.racine.add(m); this.corps = m; }
    else {
      const { v, jambe } = fabriqueHipster(), m = new THREE.Mesh(v.geometrie(false), mat); m.castShadow = true; this.corps = new THREE.Group(); this.corps.add(m); this.racine.add(this.corps);
      const gj = jambe.geometrie(false); this.jambes = [-1, 1].map((k) => { const j = new THREE.Mesh(gj, mat); j.position.set(k * .11, 1.02, -.27); j.castShadow = true; this.corps.add(j); return j; });
      this.roues = [.52, -.56].map((z) => { const w = new Forge(); w.roue(0, 0, 0, .33, .055, teinte("#24262f"), teinte("#cfd4de"), 12); const r = new THREE.Mesh(w.geometrie(false), mat); r.position.set(0, .33, z); this.corps.add(r); return r; });
      const et = new THREE.Mesh(new THREE.PlaneGeometry(.36, .09), new THREE.MeshLambertMaterial({ map: etiquetteBikexi() })); et.position.set(0, .99, .785); this.corps.add(et);
      for (const k of [-1, 1]) { const e2 = new THREE.Mesh(new THREE.PlaneGeometry(.22, .055), et.material); e2.position.set(k * .075, .46, .07); e2.rotation.y = k * Math.PI / 2; this.corps.add(e2); }
    }
    this.racine.rotation.order = "YXZ"; this.remets();
  }
  remets() {
    const [d, e] = this.sorte === "vieux" ? [-4.6, .1] : [0, 1.45];
    this.d = d; this.e = e; this.eVoulu = e; this.v = 0; this.cap = 0; this.fini = false; this.temps = 0; this.vrille = 0; this.tour = 0; this.attend = 0; this.depasse = 0; this.pedale = 0; this.roule = 0;
    this.place(0);
  }
  get rayon() { return this.p.rayon; }
  place(dt) {
    const a = Route.point(this.d, this.e), b = Route.point(this.d + 2.5, this.eVoulu), q = Trajet.point(a.s, a.lat), r = Trajet.point(b.s, b.lat);
    const nx = q.x, nz = q.z; this.x = nx; this.z = nz; this.s = a.s; this.lat = a.lat; this.i = a.i;
    let c = Math.atan2(r.x - q.x, r.z - q.z), dc = c - this.cap; dc = Math.atan2(Math.sin(dc), Math.cos(dc)); this.cap += dt ? dc * Math.min(1, dt * 6) : dc;
  }
  // ctx : { obstacles: [{x, z, v, cap, demi}], feuRouge: bool, dKart, temps }
  maj(dt, ctx) {
    this.roule = ctx.course ? 1 : 0;
    if (this.fini) { this.v = Math.max(0, this.v - 6 * dt); this.d += this.v * dt; this.place(dt); this.anime(dt); return; }
    if (!ctx.course) { this.place(dt); this.anime(dt); return; }
    this.temps += dt;
    // vitesse voulue : le max, l'élastique (on lâche pas le joueur trop loin), les virages, le feu rouge, ce qu'il y a devant
    let vmax = this.p.vmax * (ctx.dKart > 60 ? .9 : ctx.dKart < -35 ? 1.13 : 1) * (this.vrille > 0 ? 0 : 1);
    const vr = Route.virage(this.d); if (vr.angle > .2) { const vc = vr.angle > 1.2 ? 5.2 : vr.angle > .7 ? 7 : 10; vmax = Math.min(vmax, Math.sqrt(vc * vc + 2 * 5.5 * Math.max(0, vr.dist - 2))); }
    const seg = Route.point(this.d).i;
    if (ctx.feuRouge) {
      if (seg === 0 && this.s < 321.6) vmax = Math.min(vmax, Math.sqrt(2 * 6 * Math.max(0, 320.4 - this.s)));
      if (seg === Route.seg.length - 1 && this.s > 342.4) vmax = Math.min(vmax, Math.sqrt(2 * 6 * Math.max(0, this.s - 343.6)));
    }
    // devant : le plus proche dans le corridor
    const fx = Math.sin(this.cap), fz = Math.cos(this.cap); let gene = null;
    for (const o of ctx.obstacles) {
      if (o === this) continue;
      const dx = o.x - this.x, dz = o.z - this.z, av = dx * fx + dz * fz, la = Math.abs(dx * fz - dz * fx);
      if (av > 0 && av < 26 && la < (o.demi || 1) + this.rayon + .35) { const g = av - (o.long || 2.2) - 1.2; if (!gene || g < gene.g) gene = { g, o, va: (o.vx || 0) * fx + (o.vz || 0) * fz }; }
    }
    if (gene) vmax = Math.min(vmax, Math.max(0, Math.sqrt(2 * 7 * Math.max(0, gene.g)) + Math.max(0, gene.va * .9)));
    // dépasser par la voie d'en face si on est pogné derrière quelque chose de lent sur Monk
    const surMonk = seg === 0 || seg === Route.seg.length - 1;
    if (gene && surMonk && gene.g < 9 && gene.va < this.v + 1) {
      this.attend += dt;
      if (this.attend > .8 && !this.depasse) {
        const voie = -5.7, libre = ctx.obstacles.every((o) => { if (o === this) return true; const p = Route.point(this.d, voie), q = Trajet.point(p.s, p.lat), dx = o.x - q.x, dz = o.z - q.z, av = dx * fx + dz * fz, la = Math.abs(dx * fz - dz * fx); return !(av > -6 && av < 34 && la < 2.4); });
        if (libre) { this.depasse = 3.2; this.eVoulu = voie; }
      }
    } else this.attend = 0;
    if (this.depasse > 0) { this.depasse -= dt; if (this.depasse <= 0) this.eVoulu = this.sorte === "vieux" ? .1 : 1.2; }
    else if (!surMonk) this.eVoulu = 0; else if (this.eVoulu === 0) this.eVoulu = this.sorte === "vieux" ? .1 : 1.2;
    this.e += borne(this.eVoulu - this.e, -dt * 2.2, dt * 2.2);
    this.v += borne(vmax - this.v, -9 * dt, this.p.accel * dt * (1 - Math.min(.6, this.v / 30)));
    if (this.vrille > 0) { this.vrille -= dt; this.tour += dt * 9; }
    this.d += this.v * dt; this.place(dt); this.anime(dt);
    if (this.d >= Route.total) { this.fini = true; ctx.arrive(this); }
  }
  // Se fait frapper (par la police, le kart...) : il tourne sur lui-même pis arrête.
  frappe(force) { this.vrille = Math.max(this.vrille, borne(force * .12, .5, 2.2)); this.v *= .2; }
  anime(dt) {
    this.racine.position.set(this.x, 0, this.z); this.racine.rotation.set(0, this.cap + (this.vrille > 0 ? Math.sin(this.tour) * 1.2 : 0), 0);
    if (this.sorte === "hipster") {
      this.pedale += dt * this.v * 1.6; for (const [k, j] of this.jambes.entries()) j.rotation.x = Math.sin(this.pedale + k * Math.PI) * .55 - .25;
      for (const r of this.roues) r.rotation.x += (this.v * dt) / .33;
      this.corps.rotation.z = Math.sin(this.pedale) * .03; // y se dandine en pédalant
    } else this.corps.rotation.z = Math.sin(this.temps * 9) * .01 * Math.min(1, this.v / 4);
  }
}
