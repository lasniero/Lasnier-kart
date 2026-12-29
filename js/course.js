"use strict";
// La course : départ à la ligne d'arrêt de Monk juste avant Jacques-Hertel, on descend jusqu'au parc Garneau, on fait
// le tour du parc (rue du Parc-Garneau, rue Briand, rue du Parc-Garneau), pis on remonte jusqu'à la même ligne.
// Trois montures (le kart, le bikexi électrique, le quadriporteur) : on en choisit une, les deux autres courent contre nous.

// Repousse un cercle hors d'une boîte qui tourne (o.x, o.z, o.cap, o.v) : demi-longueur F, demi-largeur D.
function degageBoite(o, F, D, x, z, r, frappe) {
  const dx = x - o.x, dz = z - o.z, s = Math.sin(o.cap), c = Math.cos(o.cap), f = dx * s + dz * c, d = dz * s - dx * c;
  if (Math.abs(f) > F + r || Math.abs(d) > D + r) return;
  let ed = d - borne(d, -D, D), ef = f - borne(f, -F, F), q = Math.hypot(ed, ef), prof;
  if (q > r) return;
  if (q < 1e-4) { const a = D - Math.abs(d), b = F - Math.abs(f); if (a < b) { ed = Math.sign(d) || 1; ef = 0; prof = a + r; } else { ed = 0; ef = Math.sign(f) || 1; prof = b + r; } } else { ed /= q; ef /= q; prof = r - q; }
  const v = o.v || 0; frappe(ef * s - ed * c, ef * c + ed * s, prof, s * v, c * v);
}

// Un trajet en (s, lat), au centre de la voie de droite. Les coins sont coupés en diagonale.
function trajetCourse(P) {
  const seg = [], cum = [0];
  for (let i = 0; i < P.length - 1; i++) { const [s0, l0] = P[i], [s1, l1] = P[i + 1], L = Math.hypot(s1 - s0, l1 - l0); seg.push({ s0, l0, s1, l1, ds: (s1 - s0) / L, dl: (l1 - l0) / L, L }); cum.push(cum[i] + L); }
  const total = cum[cum.length - 1];
  const indice = (d) => { let i = 0; while (i < seg.length - 1 && d > cum[i + 1]) i++; return i; };
  // Point à la distance d (avant le départ pis après l'arrivée : on prolonge le premier pis le dernier bout), e = décalage vers la droite.
  function point(d, e = 0) {
    const i = d < 0 ? 0 : indice(Math.min(d, total)), g = seg[i], t = d - cum[i];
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
  // La dernière fois que la course passe proche d'un point (s, lat) : la plus grande distance d où le trajet passe à moins de R m.
  function dernier(s, lat, R = 16) { for (let d = total; d >= 0; d -= 1) { const q = point(d); if (Math.hypot(q.s - s, q.lat - lat) < R) return d; } return 0; }
  // Tout le monde (le kart pis les deux autres coureurs) est passé là pour la dernière fois (8 m de marge)?
  function passe(dFin, prog, coureurs = []) { if (!prog) return false; let m = prog.fini ? Infinity : prog.d; for (const c of coureurs) if (!c.fini) m = Math.min(m, c.d); return m > dFin + 8; }
  return { point, suit, virage, dernier, passe, total, cum, seg, P, nouveau: () => ({ i: 0, d: 0, fini: false }) };
}
// L'ancienne boucle (Jacques-Hertel, le tour du parc Garneau, retour à Jacques-Hertel) : le trafic pis l'autobus font encore ce détour-là.
const Route = trajetCourse([[S_DEPART - 1.1, 2.85], [455, 2.85], [466.6, -5.6], [466.6, -69.4], [472.6, -73.4], [537, -73.4], [542.4, -68.4], [542.4, -7.8], [535.4, -2.85], [S_DEPART, -2.85]]);
// La course (déc. 2026, Éric) : départ dans le parc Émery-Sauvé, on sort sur Denonville vers l'ouest (sens unique), on traverse Briand
// pis le passage Albert-Millaire, à gauche sur Monk jusqu'au parc Garneau, la rue du Parc-Garneau, Briand jusqu'à Springland, Springland
// jusqu'à Monk, pis on remonte Monk jusqu'au coin de Denonville : l'arrivée. Les points des nouvelles rues viennent de la carte (NOUV).
const Parcours = (() => {
  const sl = (la, lo) => { const [x, z] = NOUV.G(la, lo), q = Trajet.projette(x, z); return [q.s, q.lat]; };
  const P = [sl(45.4607022, -73.5937061), sl(45.4608133, -73.5938313), sl(45.4608757, -73.5940400), sl(45.4609672, -73.5960000), // le parc, la sortie, Denonville
    sl(45.4610331, -73.5963158), sl(45.4609831, -73.5966129), sl(45.4609459, -73.5968322), // le passage Albert-Millaire jusqu'au trottoir de Monk
    [-120, 2.85], [455, 2.85], [466.6, -5.6], [466.6, -69.4], [472.6, -73.4], [655, -73.4], [659.7, -68.4], [659.7, -7.8], [653, -2.85], [S_ARRIVEE, -2.85]];
  const T = trajetCourse(P);
  T.ALLER = 7; T.RETOUR = P.length - 2; T.PASSAGE = [4, 5]; // Monk vers le sud, Monk vers le nord, le passage (étroit)
  T.cap = (d) => { const a = T.point(d), b = T.point(d + 1), A = Trajet.point(a.s, a.lat), B = Trajet.point(b.s, b.lat); return Math.atan2(B.x - A.x, B.z - A.z); }; // le cap du monde
  T.dA = (s) => T.cum[T.ALLER] + (s - P[T.ALLER][0]); T.dR = (s) => T.cum[T.RETOUR] + (P[T.RETOUR][0] - s); // la distance d'un point de Monk, à l'aller pis au retour
  return T;
})();

// Quelqu'un est couché dans la rue (frappé) : le point le plus proche hors de la rue (trottoir, gazon), libre de poteaux pis de murs,
// où y finit de rouler. On le laisse pas dans la rue : les chars pis l'autobus passeraient au travers. (null : il est déjà hors de la rue,
// ou y a rien de libre proche : y reste là, pis les véhicules le contournent pas, pour que personne reste bloqué)
// evite : les autres qui sont déjà couchés là (on les empile pas)
function versTrottoir(s, lat, evite = []) {
  if (Ville.sousRoues(s, lat).h > .05) return null;
  const libre = (S, L) => { if (Ville.sousRoues(S, L).h <= .1) return false; if (evite.some((o) => Math.hypot(o.s - S, o.lat - L) < 1.3)) return false; const q = Trajet.point(S, L); let ok = true; Obstacles.degage(q.x, q.z, .45, () => (ok = false)); return ok; };
  for (let r = .5; r <= 16; r += .5) for (let k = 0; k < 16; k++) {
    const a = k * Math.PI / 8, ds = Math.cos(a) * r, dl = Math.sin(a) * r, S = s + ds + Math.cos(a) * .6, L = lat + dl + Math.sin(a) * .6; // un bon pas en dedans : le corps est couché de tout son long
    if (libre(S, L)) return { s: S, lat: L };
  }
  return null;
}

// ------------------------------------------------------------------ l'écriture « BIKEXI »
// Le nom est pour rire. En lettres simples, droites, en blanc, comme nos autres enseignes :
// rien du lettrage ni du logo des vrais BIXI.
const BLEU_BIKEXI = "#2aa7df", ROUGE_BIKEXI = "#e8322c";
const POLICE_BIKEXI = (u) => "bold " + Math.round(u / .716) + "px Arial, Helvetica, sans-serif"; // u : hauteur d'une majuscule, en pixels
function ecritBikexi(g, x, y, u, couleur) {
  // x, y : début de la ligne de base; u : hauteur d'une majuscule, en pixels. Retourne la largeur.
  g.save(); g.font = POLICE_BIKEXI(u); g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillStyle = couleur;
  g.fillText("BIKEXI", x, y); const w = g.measureText("BIKEXI").width; g.restore(); return w;
}
// « panneau » : le panneau rouge du panier avant (BIXI ordinaire, gris); « tube » : le gros tube bleu du BIXI électrique.
const _texBikexi = {};
function texBikexi(sorte) {
  if (_texBikexi[sorte]) return _texBikexi[sorte];
  const c = document.createElement("canvas"), g = c.getContext("2d"), panneau = sorte === "panneau";
  c.width = panneau ? 256 : 512; c.height = panneau ? 192 : 96;
  if (panneau) { g.fillStyle = ROUGE_BIKEXI; g.beginPath(); g.moveTo(20, 0); g.arcTo(256, 0, 256, 192, 20); g.arcTo(256, 192, 0, 192, 20); g.arcTo(0, 192, 0, 0, 20); g.arcTo(0, 0, 256, 0, 20); g.fill(); }
  else { g.fillStyle = BLEU_BIKEXI; g.fillRect(0, 0, 512, 96); }
  const u = panneau ? 45 : 56; g.font = POLICE_BIKEXI(u); const w = g.measureText("BIKEXI").width;
  ecritBikexi(g, (c.width - w) / 2, c.height / 2 + u / 2, u, "#ffffff");
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (_texBikexi[sorte] = t);
}

// ------------------------------------------------------------------ les trois montures
// Le kart, le bikexi électrique pis le quadriporteur. On choisit la sienne; les deux autres courent contre nous.
// Mêmes caractéristiques pour les trois : même vitesse, même largeur hors tout (1,40 m, celle du kart).
// visage : où est la face du pilote [hauteur, en avant (+) ou en arrière (-) du milieu], pour le gros plan du survol.
// echaps : d'où sort la boucane du moteur. dir : « haut » (une cheminée), « cote » (le muffler couché du kart) ou « arriere » (les bouts
// d'échappement en arrière); debit pis taille : moins de bouffées, plus petites (le kart d'Eve, déc. 2026 : juste un filet en haut,
// pis le gros sort par les deux bouts d'échappement en arrière; en tout, à peu près la moitié d'avant).
const MONTURES = {
  kart: { nom: "Le kart", qui: "un gars en kart", court: "Le kart", couleur: "#ee2f3a", visage: [.87, -.25], e: -.75, fumee: [[-.6, -.62], [.6, -.62]], echaps: [{ p: [.84, .385, -.84], dir: "cote" }], cam: { h: 1.5, hp: 1.85, d: 0, vise: .58 } },
  hipster: { nom: "Le bikexi électrique", qui: "un hipster en bikexi", court: "Le hipster", couleur: BLEU_BIKEXI, visage: [1.74, -.1], e: 1.3, fumee: [[0, -.66]], cam: { h: 2.75, hp: 3.0, d: 1.0, vise: 1.25 } },
  vieux: { nom: "Le quadriporteur", qui: "un vieux en quadriporteur", court: "Le vieux", couleur: "#ff7a1e", visage: [1.42, -.22], e: .3, fumee: [[-.56, -.48], [.56, -.48]], cam: { h: 2.2, hp: 2.5, d: .55, vise: .95 } },
  eve: { nom: "Le kart d'Eve", qui: "Eve dans son kart rose", court: "Eve", couleur: "#ff2f96", visage: [.87, -.25], e: -.75, fumee: [[-.64, -.62], [.64, -.62]], echaps: [{ p: [-.36, 1.3, -.5], debit: .15, taille: .55 }, { p: [.36, 1.3, -.5], debit: .15, taille: .55 }, { p: [-.1, .15, -1.1], dir: "arriere", debit: .5 }, { p: [.1, .15, -1.1], dir: "arriere", debit: .5 }], cam: { h: 1.75, hp: 2.05, d: 0, vise: .62 } },
  raton: { nom: "Le bac du raton", qui: "un raton laveur dans son bac de recyclage", court: "Le raton", couleur: "#1f63c9", visage: [1.32, -.05], e: 1.0, fumee: [[-.635, -.58], [.635, -.58]], echaps: [{ p: [-.635, .74, -.94], dir: "arriere", debit: .45, taille: .7 }, { p: [.635, .74, -.94], dir: "arriere", debit: .45, taille: .7 }], cam: { h: 2.05, hp: 2.35, d: .25, vise: .8 } }, // le raton dans son bac (déc. 2026, les images d'Éric)
};
const ORDRE_MONTURES = ["kart", "eve", "raton", "hipster", "vieux"];
const RIVAUX = ["kart", "eve", "raton", "hipster", "vieux"]; // tout le monde court (déc. 2026) : les quatre montures qu'on prend pas sont nos adversaires
const IA = { vmax: 16.9, accel: 6.8, rayon: .7 }; // les adversaires : pareil pour les trois montures

function fabriqueVieux() {
  const f = new Forge(), N = teinte("#23252e"), rouge = teinte("#c8323c"), rougeC = teinte("#e2525a"), gris = teinte("#8d93a6"), peau = teinte("#f2c6a4"), siege = teinte("#2f323c"), siegeC = teinte("#41454f");
  // le quadriporteur, large comme le kart : plancher, capot avant, ailes sur les quatre roues, pare-chocs, siège capitaine, guidon (« tiller »), panier, drapeau orange
  f.bombe(0, .26, .02, 1.12, .14, 1.36, .06, gris, { haut: teinte("#aab0c0") });
  f.bombe(0, .46, .53, 1.0, .44, .5, .16, rouge, { haut: rougeC, n: 2 });
  f.bombe(0, .42, -.5, 1.16, .34, .42, .12, rouge, { haut: rougeC, n: 2 });
  for (const z of [-.45, .5]) for (const x of [-.56, .56]) f.bombe(x, .38, z, .2, .1, .44, .05, rouge, { haut: rougeC });
  for (const z of [.84, -.76]) f.bombe(0, .3, z, 1.4, .12, .12, .05, N);
  f.disque(0, .5, .79, .07, 10, teinte("#fff4b0"));
  f.bombe(0, .68, -.22, .62, .14, .52, .06, siege, { haut: siegeC });
  f.bombe(0, 1.02, -.45, .6, .62, .13, .05, siege, { haut: siegeC });
  for (const x of [-.33, .33]) { f.boite(x - .04, .8, -.4, x + .04, .86, .08, N); f.tige([x, .62, -.15], [x, .8, -.15], .025, 5, N); }
  f.tige([0, .62, -.15], [0, .3, -.15], .05, 6, N);
  f.tige([0, .6, .62], [0, 1.02, .42], .045, 6, N); f.tige([-.27, 1.04, .4], [.27, 1.04, .4], .025, 6, N);
  for (const x of [-1, 1]) { f.tige([x * .2, 1.04, .4], [x * .38, 1.2, .42], .012, 4, N); f.boule(x * .4, 1.24, .42, .07, .05, .02, teinte("#cfe4f2"), N, 8, 5); }
  f.boite(-.27, .66, .64, .27, .92, .93, teinte("#3a3d48"));
  f.tige([.5, .5, -.66], [.5, 2.15, -.7], .008, 3, N); f.tri([.5, 2.15, -.7], [.5, 1.85, -.69], [.82, 2.02, -.76], teinte("#ff7a1e"));
  // le vieux : casquette plate, cheveux blancs, grosses lunettes, coupe-vent beige, pantalon gris
  const veste = teinte("#d9c49a"), pant = teinte("#6e7486");
  f.empile(0, .8 * (1 - .92), -.2 * (1 - .92), 0, .92); // un monsieur de grandeur normale (pas un géant sur son quadriporteur)
  for (const x of [-.12, .12]) { f.bombe(x, .75, -.02, .17, .15, .46, .06, pant); f.bombe(x, .52, .22, .14, .42, .16, .05, pant); f.bombe(x, .32, .32, .15, .08, .26, .03, teinte("#4a3a30")); }
  f.bombe(0, 1.08, -.24, .5, .62, .32, .14, veste, { haut: mele(veste, BLANC, .2), n: 2 });
  for (const x of [-.27, .27]) { f.tige([x, 1.3, -.2], [x * 1.05, 1.1, .14], .06, 6, veste); f.tige([x * 1.05, 1.1, .14], [x * .9, 1.05, .38], .05, 6, veste); f.boule(x * .9, 1.05, .42, .055, .05, .06, peau); }
  f.empile(0, 1.38 * (1 - .65), -.22 * (1 - .65), 0, .65); // une tête de grandeur normale
  f.boule(0, 1.52, -.22, .17, .2, .18, peau, undefined, 9, 7); f.boule(0, 1.49, -.06, .04, .05, .04, mele(peau, teinte("#e89a8a"), .5), undefined, 5, 4);
  f.boule(0, 1.57, -.3, .19, .15, .17, teinte("#eceff3"), undefined, 8, 6); for (const x of [-.16, .16]) f.boule(x, 1.5, -.24, .05, .07, .07, teinte("#eceff3"), undefined, 5, 4);
  f.bombe(0, 1.67, -.24, .37, .09, .38, .04, teinte("#6b5a48")); f.bombe(0, 1.64, -.03, .3, .03, .14, .02, teinte("#5a4a3a"));
  for (const x of [-.065, .065]) { f.tige([x - .045, 1.55, -.04], [x + .045, 1.55, -.04], .012, 4, N); f.tige([x - .045, 1.49, -.04], [x + .045, 1.49, -.04], .012, 4, N); f.tige([x - .045, 1.49, -.04], [x - .045, 1.55, -.04], .012, 4, N); f.tige([x + .045, 1.49, -.04], [x + .045, 1.55, -.04], .012, 4, N); }
  f.depile(); f.depile();
  return f;
}

function fabriqueHipster() {
  // le bikexi : le cadre du BIXI électrique, bleu paon (photos de bixi.com), batterie dans le gros tube, moteur dans le moyeu, panier noir en avant
  const v = new Forge(), bleu = teinte(BLEU_BIKEXI), bleuC = teinte("#5cc4ee"), bleuF = teinte("#1b7fb3"), N = teinte("#24262f"), alu = teinte("#d7dbe3");
  const cadre = [[0, 1.0, .34], [0, .74, .28], [0, .5, .16], [0, .34, -.02], [0, .38, -.18], [0, .62, -.25], [0, .92, -.29]];
  for (let i = 0; i < cadre.length - 1; i++) v.tige(cadre[i], cadre[i + 1], i ? .072 : .05, 8, i % 2 ? bleu : bleuC);
  v.bombe(0, .45, .07, .11, .26, .3, .05, bleuF, { haut: bleu });
  for (const x of [-.045, .045]) { v.tige([x, .76, .29], [x, .33, .52], .024, 5, N); v.tige([x, .36, -.06], [x, .33, -.56], .024, 5, bleuF); v.tige([x, .84, -.27], [x, .33, -.56], .02, 5, bleuF); }
  v.cyl(0, .26, .52, .09, .09, .14, 10, N); v.empile(0, .33, .52, 0, 1, 1, 1, 0, Math.PI / 2); v.cyl(0, -.06, 0, .085, .085, .12, 10, teinte("#3a3d48")); v.depile();
  for (const x of [-.17, .17]) v.boite(x - .02, .94, .34, x + .02, .97, .77, N);
  v.boite(-.19, .94, .73, .19, 1.03, .77, N); v.boite(-.19, .94, .34, .19, .97, .38, N); v.boite(-.02, .94, .38, .02, .96, .73, N);
  // guidon large, pour que le bonhomme tienne les poignées par-dessus sa bedaine
  v.tige([0, 1.0, .34], [0, 1.15, .27], .03, 6, N); v.tige([-.5, 1.15, .26], [.5, 1.15, .26], .022, 6, N); for (const x of [-.5, .5]) v.tige([x * .8, 1.15, .26], [x, 1.15, .26], .04, 6, N);
  v.tige([0, .92, -.29], [0, 1.0, -.31], .03, 6, alu); v.bombe(0, 1.03, -.33, .2, .07, .3, .03, N);
  for (const [z, a0, a1] of [[.52, 1.05, 2.75], [-.56, .22, 1.95]]) { v.empile(0, .33, z, Math.PI / 2); v.arche(0, 0, -.045, .355, .38, .09, 7, N, { a0, a1 }); v.depile(); v.empile(0, .33, z, -Math.PI / 2); v.arche(0, 0, -.045, .355, .38, .09, 7, N, { a0: Math.PI - a1, a1: Math.PI - a0 }); v.depile(); }
  v.boite(-.045, .4, -.97, .045, .48, -.92, teinte("#e8322c"));
  // le hipster, très gros : bedaine, grosses cuisses, bras écartés jusqu'aux poignées; tuque moutarde, barbe, lunettes rondes, chemise à carreaux, jeans
  const peau = teinte("#f1c7a2"), joue = teinte("#f0ad98"), barbe = teinte("#5a3a24"), chem = teinte("#b8322f"), chemC = mele(chem, BLANC, .14), chemF = teinte("#5a1c1c"), jean = teinte("#2f3f6a");
  v.empile(0, 1.03 * (1 - .78), -.33 * (1 - .78), 0, .78); // grandeur normale, mais toujours bien gros
  v.bombe(0, 1.13, -.36, .9, .42, .64, .2, jean);                                         // les fesses débordent du siège
  v.bombe(0, 1.3, -.07, 1.0, .8, .86, .36, chem, { haut: chemC, n: 2 });                  // la bedaine
  v.bombe(0, 1.66, -.17, .9, .44, .64, .2, chem, { haut: chemC });                         // les épaules
  for (const y of [1.08, 1.22, 1.36, 1.5]) { const k = (y - 1.3) / .4, z = -.07 + .43 * Math.sqrt(Math.max(0, 1 - k * k)); v.boule(0, y, z, .028, .028, .02, chemF, undefined, 5, 4); }
  for (const x of [-1, 1]) v.tige([x * .44, 1.64, -.17], [x * .62, 1.38, .02], .11, 7, chem);
  v.empile(0, 1.86 * (1 - .6), -.06 * (1 - .6), 0, .6); // la tête à grandeur normale
  v.boule(0, 1.88, -.06, .2, .1, .17, peau, undefined, 9, 6);                              // le double menton
  v.boule(0, 2.03, -.1, .22, .23, .21, peau, undefined, 10, 8); for (const x of [-.16, .16]) v.boule(x, 1.98, .03, .08, .07, .07, joue, undefined, 6, 5);
  v.boule(0, 1.93, .04, .17, .12, .13, barbe, undefined, 8, 6); v.boule(0, 1.87, .08, .12, .08, .09, barbe, undefined, 6, 5);
  v.bombe(0, 2.2, -.13, .44, .25, .42, .14, teinte("#e3a92b"), { haut: teinte("#f2c34a") }); v.bombe(0, 2.3, -.2, .28, .13, .26, .07, teinte("#d89a22"));
  for (const x of [-.075, .075]) { v.tige([x - .05, 2.08, .11], [x + .05, 2.08, .11], .011, 4, N); v.tige([x - .05, 2.01, .11], [x + .05, 2.01, .11], .011, 4, N); v.tige([x - .05, 2.01, .11], [x - .05, 2.08, .11], .011, 4, N); v.tige([x + .05, 2.01, .11], [x + .05, 2.08, .11], .011, 4, N); }
  v.tige([-.125, 2.05, .11], [-.2, 2.06, -.03], .01, 3, N); v.tige([.125, 2.05, .11], [.2, 2.06, -.03], .01, 3, N);
  v.depile();
  v.bombe(-.46, 1.12, -.42, .1, .38, .32, .03, teinte("#e8e0cc")); v.tige([-.44, 1.3, -.32], [.3, 1.74, -.2], .016, 3, teinte("#e8e0cc")); // le sac en toile
  v.depile();
  for (const x of [-1, 1]) { const c = [x * .62 * .78, 1.03 + .35 * .78, -.33 + .35 * .78]; v.tige(c, [x * .45, 1.17, .25], .075, 7, chem); v.boule(x * .45, 1.16, .27, .06, .055, .065, peau); } // les avant-bras jusqu'aux poignées
  // une jambe (qu'on fait pédaler) : grosse cuisse pis mollet d'un bloc, pivot à la hanche
  const jambe = new Forge(); jambe.bombe(0, -.2, .1, .3, .5, .32, .12, jean); jambe.bombe(0, -.6, .14, .22, .42, .24, .08, jean); jambe.bombe(0, -.86, .22, .16, .1, .3, .05, teinte("#f4f4f2"));
  return { v, jambe };
}

// Fabrique une monture prête à poser : { sorte, racine, anime(e) }.
// e : { v (vitesse vers l'avant), braquage, tangage, roulis, pompe, dist (roues d'en avant), distArr (roues d'en arrière, qui spinnent), patine, t }
// Les gros karts (le kart, celui d'Eve pis le raton) : toujours au complet, de proche comme de loin (déc. 2026, Éric a enlevé la règle
// de la version légère de loin; detail() reste là mais fait rien).
function fabriqueMonture(sorte, matEns) {
  if (sorte === "eve" || sorte === "kart" || sorte === "raton") {
    const fab = sorte === "eve" ? fabriqueKartEve : sorte === "raton" ? fabriqueKartRaton : fabriqueKart, m = fab(matEns);
    const pilote = (k, qui) => { const e = qui === "eric"; k.corps.visible = k.tete.visible = !e; k.eric.corps.visible = k.eric.tete.visible = e; };
    return { sorte, racine: m.racine, anime: (e) => animeKart(m, e), detail() {}, get proche() { return true; }, ...(sorte === "kart" ? { pilote: (qui) => pilote(m, qui) } : {}) };
  }
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), racine = new THREE.Group(), caisse = new THREE.Group(); racine.rotation.order = "YXZ"; racine.add(caisse);
  const maille = (f) => { const m = new THREE.Mesh(f.geometrie(false), mat); m.castShadow = true; return m; };
  if (sorte === "hipster") {
    const { v, jambe } = fabriqueHipster(); caisse.add(maille(v));
    const gj = jambe.geometrie(false), jambes = [-1, 1].map((k) => { const j = new THREE.Mesh(gj, mat); j.position.set(k * .21 * .78, 1.03 - .01 * .78, -.33 + .03 * .78); j.scale.setScalar(.78); j.castShadow = true; caisse.add(j); return j; });
    const roues = [.52, -.56].map((z) => { const w = new Forge(); w.roue(0, 0, 0, .33, .055, teinte("#24262f"), teinte("#cfd4de"), 12); const r = maille(w); r.position.set(0, .33, z); caisse.add(r); return r; });
    // « bikexi » en blanc sur le gros tube bleu, des deux bords, comme sur les vrais
    const ecrit = new THREE.MeshLambertMaterial({ map: texBikexi("tube") }), a = Math.atan2(.4, .3);
    for (const k of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.38, .072), ecrit); p.rotation.order = "YXZ"; p.position.set(k * .082, .55, .14); p.rotation.set(0, k * Math.PI / 2, -k * a); caisse.add(p); }
    let ped = 0, tAvant = null;
    return { sorte, racine, anime(e) {
      const dt = tAvant === null ? 0 : borne(e.t - tAvant, 0, .1); tAvant = e.t; ped += dt * (Math.max(0, e.v) * 1.6 + e.patine * 14);
      for (const [k, j] of jambes.entries()) j.rotation.x = Math.sin(ped + k * Math.PI) * .55 - .25;
      roues[0].rotation.x = e.dist / .33; roues[1].rotation.x = e.distArr / .33;
      caisse.position.y = borne(e.pompe, -.1, .16) * .4; caisse.rotation.set(e.tangage * .6, 0, e.roulis * 1.8 + Math.sin(ped) * .025);
    } };
  }
  const f = fabriqueVieux(); caisse.add(maille(f));
  const roues = []; for (const z of [-.45, .5]) for (const x of [-.56, .56]) { const w = new Forge(); w.roue(0, 0, 0, .17, .13, teinte("#23252e"), teinte("#c9ced8"), 10); const r = maille(w); r.position.set(x, .17, z); caisse.add(r); roues.push({ r, av: z > 0 }); }
  return { sorte, racine, anime(e) {
    for (const w of roues) w.r.rotation.x = (w.av ? e.dist : e.distArr) / .17;
    caisse.position.y = borne(e.pompe, -.1, .16) * .5 + Math.sin(e.t * 9) * .004 * Math.min(1, Math.abs(e.v) / 4); caisse.rotation.set(e.tangage * .8, 0, e.roulis * 1.1);
  } };
}

class Coureur {
  constructor(scene, sorte, mod) { this.coureur = true;
    this.sorte = sorte; this.p = MONTURES[sorte]; this.mod = mod; this.racine = mod.racine; if (!this.racine.parent) scene.add(this.racine);
    this.eGrille = 0; this.dGrille = 0; this.remets();
  }
  remets(eGrille = this.eGrille, dGrille = this.dGrille) { // sa place sur la grille de départ : de côté (e) pis en arrière de la ligne (d < 0)
    this.eGrille = eGrille; this.dGrille = dGrille; this.d = dGrille; this.e = eGrille; this.eVoulu = eGrille; this.v = 0; this.cap = 0; this.fini = false; this.temps = 0; this.vrille = 0; this.tour = 0; this.y = 0; this.vy = 0; this.roll = 0; this.rollV = 0; this.cvx = 0; this.cvz = 0; this.spin = 0; this.spinV = 0; this.wob = 1; this.attend = 0; this.depasse = 0; this.roule = 0; this.dist = 0; this.braq = 0; this.force = 0; this.pogne = 0; this.fantome = 0; this.arrete = 0; this.chocs = null;
    this.place(0); this.capAvant = this.cap; this.anime(0);
  }
  get rayon() { return IA.rayon; }
  place(dt) {
    const a = Parcours.point(this.d, this.e), b = Parcours.point(this.d + 2.5, this.eCap ?? this.eVoulu), q = Trajet.point(a.s, a.lat), r = Trajet.point(b.s, b.lat);
    const nx = q.x, nz = q.z; this.x = nx; this.z = nz; this.s = a.s; this.lat = a.lat; this.i = a.i;
    let c = Math.atan2(r.x - q.x, r.z - q.z), dc = c - this.cap; dc = Math.atan2(Math.sin(dc), Math.cos(dc)); this.cap += dt ? dc * Math.min(1, dt * 6) : dc;
  }
  // ctx : { obstacles: [{x, z, v, cap, demi}], feuRouge: bool, dKart, temps }
  maj(dt, ctx) {
    this.roule = ctx.course ? 1 : 0;
    // arrivé : on continue un bout passé la ligne pis on se tasse à droite, pour pas bloquer l'arrivée des autres
    if (this.fini) { this.v = Math.min(Math.max(0, this.v - 6 * dt), Math.max(0, (Parcours.total + 8.5 - this.d) * 1.6)); this.d += this.v * dt; this.eVoulu = 2.6; this.e += borne(this.eVoulu - this.e, -dt * 1.6, dt * 1.6); this.place(dt); this.anime(dt); return; }
    if (!ctx.course) { this.place(dt); this.anime(dt); return; }
    this.temps += dt;
    // vitesse voulue : le max, l'élastique (on lâche pas le joueur trop loin), les virages, ce qu'il y a devant
    let vmax = IA.vmax * (ctx.dKart > 60 ? .94 : ctx.dKart < -35 ? 1.14 : 1) * (this.vrille > 0 ? 0 : 1);
    const vr = Parcours.virage(this.d); if (vr.angle > .2) { const vc = vr.angle > 1.2 ? 5.2 : vr.angle > .7 ? 7 : 10; vmax = Math.min(vmax, Math.sqrt(vc * vc + 2 * 5.5 * Math.max(0, vr.dist - 2))); }
    const seg = Parcours.point(this.d).i; // pas d'arrêt au feu rouge : les coureurs passent pareil, en zigzaguant
    // devant : le plus proche dans le corridor
    // le sens de la rue ici (pas celui du nez du bolide : en zigzaguant, il pointe de travers)
    const r0 = Parcours.point(this.d), r1 = Parcours.point(this.d + 1.5), q0 = Trajet.point(r0.s, r0.lat), q1 = Trajet.point(r1.s, r1.lat), qn = Math.hypot(q1.x - q0.x, q1.z - q0.z) || 1;
    const fx = (q1.x - q0.x) / qn, fz = (q1.z - q0.z) / qn; let gene = null;
    // Pogné (déc. 2026 : « y peuvent rentrer dedans, faire le tour, ralentir, mais laisse-les pas pogner là ») : arrêté depuis 2 s à
    // cause d'un char, de l'autobus ou du camion de pompier, on force doucement : on lui rentre dedans pis on glisse autour (le véhicule
    // nous tasse, on passe jamais au travers), vers le bord où c'est libre. Jamais à travers le monde à pied, les vélos pis le kart.
    const forcable = (o) => !(o.pieton || o.vieux || o.cyclo || o.coureur || o.joueur), force = (this.force || 0) > 0; if (force) this.force -= dt;
    // Le dernier recours : arrêté depuis 7 s quand même (coincé entre deux véhicules, par exemple), y passe tout droit doucement
    // pendant 2,5 s, sans se faire tasser : jamais pogné pour de bon.
    const fantome = (this.fantome || 0) > 0; if (fantome) this.fantome -= dt;
    for (const o of ctx.obstacles) {
      if (o === this || (o.travers && !o.mode && o.v > 1)) continue; // ce qui traverse Jolicoeur : on freine pas, on passe sur la rouge (pis des fois on mange un char)
      if ((force && forcable(o)) || (fantome && !o.joueur)) continue;
      if (o.pieton && (this.impatient || (ctx.feuRouge && Math.abs(this.s - 331.5) < 28))) continue; // trop attendu les piétons, ou le rouge à Jolicoeur : on passe pareil (y revolent)
      const dx = o.x - this.x, dz = o.z - this.z, av = dx * fx + dz * fz, dr = dz * fx - dx * fz, la = Math.abs(dr), lg = o.long || (o.L ? o.L / 2 : 2.2);
      const cor = (o.demi || 1) + this.rayon + (((o.vx || 0) * fx + (o.vz || 0) * fz) < -2 ? .15 : .35); // (ce qui s'en vient en face pis qui passe à côté : on se croise au ras)
      if (o.futur && av < lg + 3) continue; // (où le camion va passer : déjà rendu dedans, on en sort au lieu d'arrêter là)
      if (av > 0 && av < 26 && la < cor) { const g = av - lg - 1.2; if (!gene || g < gene.g) gene = { g, o, va: (o.vx || 0) * fx + (o.vz || 0) * fz }; continue; }
      // ce qui traverse (la circulation de Jolicoeur, un char qui sort) : si ça va être dans notre chemin quand on va y être, on freine
      const vla = (o.vz || 0) * fx - (o.vx || 0) * fz, vav = (o.vx || 0) * fx + (o.vz || 0) * fz;
      if (av > -2 && av < 30 && la >= cor && Math.abs(vla) > .5 && Math.sign(vla) === -Math.sign(dr)) {
        const tIn = (la - cor) / Math.abs(vla), tOut = (la + cor + 2 * (o.L ? o.L / 2 : 2)) / Math.abs(vla), aIn = av + (vav - this.v) * tIn;
        if (tIn < 2.4 && aIn > -lg - 1 && aIn < 4 + this.v * .6) { const g = av - lg - 1.6; if (!gene || g < gene.g) gene = { g, o, va: 0, tOut }; }
      }
    }
    if (gene) vmax = Math.min(vmax, Math.max(0, Math.sqrt(2 * 7 * Math.max(0, gene.g)) + Math.max(0, gene.va * .9)));
    this.dbgGene = gene ? [gene.o.coureur ? 'coureur:' + gene.o.sorte : gene.o.joueur ? 'kart' : gene.o.pieton ? 'pieton' : gene.o.vieux ? 'vieux' : gene.o.cyclo ? 'velo' : gene.o.camion ? 'camion' : gene.o.travers ? 'travers' : gene.o.sirene !== undefined ? 'police' : gene.o.L > 9 ? 'bus' : 'char', +(gene.o.s ?? 0).toFixed(1), +(gene.o.lat ?? 0).toFixed(1), +(gene.o.v ?? 0).toFixed(1), +gene.g.toFixed(1)] : null; // (pour les essais)
    // Un coureur arrêté sans obstacle directement dans son corridor peut être coincé latéralement (ex. circulation tassée pour la police à Jolicoeur).
    // Après 2 s immobile, on active aussi la recherche forcée d'un passage; les piétons, vélos, autres coureurs et le joueur restent non franchissables.
    this.pogne = this.v < 1.2 && this.vrille <= 0 && (gene ? forcable(gene.o) : this.arrete > 2) ? (this.pogne || 0) + dt : Math.max(0, (this.pogne || 0) - dt * 2);
    if (this.pogne > 2) { this.force = 2.5; this.pogne = 0; }
    if (force) vmax = Math.min(vmax, 7); // (on force à petite vitesse : on glisse dessus, on fait pas de tête-à-queue)
    this.arrete = ctx.course && this.v < .6 && this.vrille <= 0 && !fantome ? (this.arrete || 0) + dt : 0;
    if (this.arrete > 7) { this.fantome = 2.5; this.arrete = 0; }
    if (fantome) vmax = Math.min(vmax, 6);
    if (gene && gene.o.pieton && this.v < 2.5) this.attPieton = (this.attPieton || 0) + dt; else if (this.v > 5) this.attPieton = 0;
    this.impatient = (this.attPieton || 0) > 2.5;
    // Zigzaguer : si quelque chose nous ralentit, on prend la voie (sur toute la largeur de la rue) où c'est le plus libre devant.
    const surMonk = seg === Parcours.ALLER || seg === Parcours.RETOUR, s = this.s;
    let choix = surMonk ? [-5, -3.4, -1.7, 0, 1] : Parcours.PASSAGE.includes(seg) ? [-.4, 0, .4] : seg < 3 ? [-1.2, 0, 1.2] : [-1.9, 0, 1.9]; // le passage pis le parc : étroit
    if (seg === Parcours.RETOUR && s > 456 && s < 490) choix = [-1.7, 0, 1]; // au retour, on passe entre la pancarte de détour pis les barres
    if (surMonk && Ville.libreCote(seg === Parcours.ALLER ? 1 : -1, s, 3) < 6) choix = choix.filter((e) => e < .5); // une avancée de trottoir (ou la terrasse du Monk Café) : pas de place à droite
    // le camion de pompier qui sort pis s'en va vers le nord dans la voie de l'est : en descendant, on prend jamais son chemin (on
    // resterait pogné devant lui), on passe du bord ouest
    const C = ctx.camion; if (C && seg === Parcours.ALLER && C.s - s > -6 && C.s - s < 60) { const c2 = choix.filter((e) => e >= -1.7); if (c2.length) choix = c2; }
    // en forçant (pogné) : on cherche le moindre trou, aux 40 cm
    if (force) { const a = Math.min(...choix), b = Math.max(...choix), f = []; for (let e = a; e <= b + .01; e += .4) f.push(+e.toFixed(2)); choix = f; }
    const libre = (e) => {
      let m = 40; const dE = e - this.e;
      for (const o of ctx.obstacles) {
        if (o === this) continue; const dx = o.x - this.x, dz = o.z - this.z, av = dx * fx + dz * fz; if (av < -6 || av > 40) continue;
        const dr = dz * fx - dx * fz, va = (o.vx || 0) * fx + (o.vz || 0) * fz, w = (o.demi || 1) + this.rayon + .3, lg = o.long || (o.L ? o.L / 2 : 2.2);
        // à côté de nous, entre ici pis la voie visée : on peut pas y aller
        if (Math.abs(dE) > .3 && av > -lg - 2.5 && av < lg + 3 && Math.abs(dr) > w * .6 && dr * dE > 0 && Math.abs(dr) < Math.abs(dE) + w && !(force && forcable(o))) return -99; // (en forçant : on glisse le long)
        if (av < -2 || Math.abs(dr - dE) > w || va > this.v + .5) continue;
        m = Math.min(m, av - lg - 1 + (va < 0 ? va * 1.6 : 0));
      }
      return m;
    };
    this.dbgVoies = choix.map((e) => [e, +libre(e).toFixed(2)]);
    if (this.d < 55) { this.eVoulu = this.eGrille; if (surMonk && Ville.libreCote(seg === Parcours.ALLER ? 1 : -1, s, 6) < 6) this.eVoulu = Math.min(this.eVoulu, 0); } // au départ, chacun garde sa ligne (sauf à l'avancée du coin sud-ouest de Jacques-Hertel)
    else {
      if (!choix.includes(this.eVoulu)) this.eVoulu = choix.reduce((a, b) => (Math.abs(b - this.p.e) < Math.abs(a - this.p.e) ? b : a));
      this.revise = (this.revise || 0) - dt;
      if (this.revise <= 0) {
        this.revise = .25; const ici = libre(this.eVoulu);
        if (ici < 30) { let mieux = this.eVoulu, note = ici; for (const e of choix) { const n = libre(e) - 1.5 * Math.abs(e - this.e); if (n > note + 3) { note = n; mieux = e; } } this.eVoulu = mieux; }
        else { const pref = choix.reduce((a, b) => (Math.abs(b - this.p.e) < Math.abs(a - this.p.e) ? b : a)); if (pref !== this.eVoulu && libre(pref) >= 30) this.eVoulu = pref; }
      }
    }
    // de côté, jamais trop raide; pis jamais dans ce qui est collé à côté de nous de ce bord-là (un char arrêté, la 37) : on avance
    // d'abord pour le dépasser, au lieu de pousser dedans pour toujours
    let coteBloque = false; { const dE = this.eVoulu - this.e, cR = Math.atan2(fx, fz);
      if (Math.abs(dE) > .3) for (const o of ctx.obstacles) {
        if (o === this || o.pieton || o.futur || o.x == null) continue; const dx = o.x - this.x, dz = o.z - this.z; if (dx * dx + dz * dz > 100) continue;
        const av = dx * fx + dz * fz, dr = dz * fx - dx * fz, L2 = o.L ? o.L / 2 : o.long || 1, W = o.demi || o.rayon || .9, k = o.camion ? o.camion.cap : o.cap;
        const cs = k == null ? 1 : Math.abs(Math.cos(k - cR)), sn = k == null ? 0 : Math.abs(Math.sin(k - cR)), le = cs * L2 + sn * W, tr = sn * L2 + cs * W;
        if ((gene && o === gene.o && this.v < 1.2 && av - le > -.3) || (force && forcable(o))) continue; // Le véhicule qui nous freine est devant, ou qu'on contourne en forçant : il ne bloque pas le changement de voie.
        if (Math.abs(av) < le + this.rayon + .2 && dr * dE > 0 && Math.abs(dr) < tr + this.rayon + .45) { coteBloque = true; break; }
      } }
    this.dbgCoteBloque = coteBloque;
    this.dbgCoteBloque = coteBloque;
    this.eCap = coteBloque ? this.e : this.eVoulu;
    const vl = Math.max(.9, Math.min(3.2, this.v * .36)); if (!coteBloque) this.e += borne(this.eVoulu - this.e, -dt * vl, dt * vl);
    this.dbgV = [+vmax.toFixed(2), +this.v.toFixed(2), +(this.vrille || 0).toFixed(2), +(this.fantome || 0).toFixed(2), +(this.arrete || 0).toFixed(2), +(this.cvx || 0).toFixed(2), +(this.cvz || 0).toFixed(2), +this.d.toFixed(2)]; // (pour les essais)
    this.v += borne(vmax - this.v, -9 * dt, IA.accel * dt * (1 - Math.min(.6, this.v / 30)));
    if (this.vrille > 0) { this.vrille -= dt; this.tour += dt * 9; }
    this.secoue(dt);
    this.d += this.v * dt; this.place(dt); this.anime(dt);
    if (this.d >= Parcours.total) { this.fini = true; ctx.arrive(this); }
  }
  // Un char le tasse : on sort de la boîte (en d pis en e, le long du trajet), pis on perd la vitesse qui rentrait dedans.
  decale(nx, nz, prof) { // bouge de prof mètres dans la direction (nx, nz), en d pis en e le long du trajet
    const a = Parcours.point(this.d, this.e), b = Parcours.point(this.d + 1, this.e), c = Parcours.point(this.d, this.e + 1), pa = Trajet.point(a.s, a.lat), pb = Trajet.point(b.s, b.lat), pc = Trajet.point(c.s, c.lat);
    this.d += (nx * (pb.x - pa.x) + nz * (pb.z - pa.z)) * prof; this.e += (nx * (pc.x - pa.x) + nz * (pc.z - pa.z)) * prof;
  }
  pousse(nx, nz, prof, bx, bz, source = "inconnue") {
    this.decale(nx, nz, prof);
    // Diagnostic : garder les dernières poussées qui retirent de la vitesse.
    const vn = Math.sin(this.cap) * this.v * nx + Math.cos(this.cap) * this.v * nz;
    if (vn < -.05) { this.dbgPousse = this.dbgPousse || []; this.dbgPousse.push({ source, vn: +vn.toFixed(2), nx: +nx.toFixed(2), nz: +nz.toFixed(2), prof: +prof.toFixed(2), d: +this.d.toFixed(2), e: +this.e.toFixed(2), v: +this.v.toFixed(2) }); if (this.dbgPousse.length > 12) this.dbgPousse.shift(); this.v = Math.max(0, this.v + vn * .9); }
    this.place(1e-6);
  }
  // Se fait frapper (par la police, le kart...) : il tourne sur lui-même pis arrête.
  frappe(force) { this.vrille = Math.max(this.vrille, borne(force * .12, .5, 2.2)); this.v *= .2; this.wob = 1; }
  // Un accident en passant sur la rouge à Jolicoeur (déc. 2026, « fais ça beau ») : un char ou la 37 lui rentre dedans, ou bedon c'est
  // lui qui rentre dans le côté d'un char. (bx, bz) : la vitesse du char; (nx, nz) : du char vers lui; choc : la vitesse à laquelle
  // on se rentre dedans. Le coup l'emporte dans le sens du char pis le renvoie de bord; y décolle un brin en levant sur deux roues,
  // pis y fait à peu près un tour complet sur lui-même (dans le sens où le coup lui pousse le nez) avant de retomber pis de repartir.
  heurte(bx, bz, nx, nz, choc) {
    this.frappe(choc); this.vrille = Math.max(this.vrille, 1.7); this.wob = 0; // (pas le petit branlement de frappe : le vrai tour)
    this.cvx = bx * .6 + nx * choc * .3; this.cvz = bz * .6 + nz * choc * .3; this.vy = Math.min(4.2, 1.8 + choc * .14); this.y = Math.max(this.y, .02);
    { const k = Math.hypot(this.cvx, this.cvz); if (k > 8) { this.cvx *= 8 / k; this.cvz *= 8 / k; } } // (y revole à 3-4 m au plus : pas jusqu'au bout de Jolicoeur)
    const cote = this.cvx * Math.cos(this.cap) - this.cvz * Math.sin(this.cap), s = cote >= 0 ? 1 : -1; // de quel bord le coup le pousse
    this.spinV = s * (12 + choc * .3); this.rollV = -s * (2.2 + choc * .1);
  }
  secoue(dt) { // ce qui reste du coup : la poussée qui s'essouffle, le saut, le penché pis le tour sur lui-même
    if (this.cvx || this.cvz) { const n = Math.hypot(this.cvx, this.cvz) * dt; if (n > 1e-5) this.decale(this.cvx * dt / n, this.cvz * dt / n, n); const f = Math.exp(-dt * 2.2); this.cvx *= f; this.cvz *= f; if (Math.hypot(this.cvx, this.cvz) < .05) this.cvx = this.cvz = 0; }
    if (this.y > 0 || this.vy > 0) { this.vy -= 13 * dt; this.y += this.vy * dt; if (this.y <= 0) { this.y = 0; this.vy = 0; } }
    if (this.roll || this.rollV) { this.rollV += (-42 * this.roll - 5.5 * this.rollV) * dt; this.roll += this.rollV * dt; if (Math.abs(this.roll) < 1e-3 && Math.abs(this.rollV) < 1e-2) this.roll = this.rollV = 0; } // y lève sur deux roues pis retombe
    if (this.spinV) { this.spin += this.spinV * dt; this.spinV *= Math.exp(-dt * 2.4); if (Math.abs(this.spinV) < .4) { this.spinV = 0; this.spin = Math.atan2(Math.sin(this.spin), Math.cos(this.spin)); } } // à peu près un tour complet
    else this.spin *= Math.exp(-dt * 5); // pis il se replace dans le sens de la rue, par le plus court
  }
  anime(dt) {
    const w = dt > 0 ? Math.atan2(Math.sin(this.cap - this.capAvant), Math.cos(this.cap - this.capAvant)) / dt : 0; this.capAvant = this.cap;
    this.braq += (borne(-w / 1.4, -1, 1) - this.braq) * Math.min(1, dt * 8); this.dist += this.v * dt;
    this.racine.position.set(this.x, (this.y || 0) + (Ville.dansNouv(this.x, this.z) ? Ville.solXZ(this.x, this.z).h : Ville.bosse(this.s, this.lat)), this.z); /* (dans le parc pis le passage : sur le gazon pis l'allée) */ this.racine.rotation.set(0, this.cap + (this.spin || 0) + (this.vrille > 0 ? Math.sin(this.tour) * 1.2 * (this.wob ?? 1) : 0), this.roll || 0);
    const k = borne(this.v / IA.vmax, 0, 1);
    this.mod.anime({ v: this.v, braquage: this.braq, tangage: 0, roulis: this.braq * k * .11, pompe: 0, dist: this.dist, distArr: this.dist, patine: 0, t: this.temps });
  }
}
