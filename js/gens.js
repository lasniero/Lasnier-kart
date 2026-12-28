"use strict";
// Du monde qu'on a demandé (déc. 2026), en cartoon comme les policiers aux beignes :
//  - dans l'entrée reculée du Green Stop, un gros monsieur laid en camisole tachée qui mange des hot-dogs (son cabaret de hot-dogs
//    accoté sur sa bedaine) pis une grosse madame laide pis sale en bigoudis qui mange un burger, son gros verre de liqueur dans
//    l'autre main. Des mouches leur tournent autour.
//  - au coin de l'église (le passage pour piétons de Monk vis-à-vis De Biencourt), une petite vieille avec sa marchette pis un vieux
//    en chaise roulante qui traversent la rue, ben ben lentement, un derrière l'autre. Si on leur rentre dedans, y revolent comme le
//    monde des trottoirs pis restent couchés jusqu'à ce que tout le monde les ait dépassés pour la dernière fois (doucement, le kart rebondit).

const lisseG = (x) => x * x * (3 - 2 * x), entreG = (a, b, k) => a + (b - a) * k;
// le point sur le devant d'un ellipsoïde (centre c, rayons r) à (a, b) : a de gauche à droite, b de bas en haut (-1 à 1)
const surfG = (c, r, a, b, dz = 0) => [c[0] + r[0] * a, c[1] + r[1] * b, c[2] + r[2] * Math.sqrt(Math.max(0, 1 - a * a - b * b)) + dz];
const tacheG = (f, c, r, a, b, rr, col, e = .012) => { const p = surfG(c, r, a, b, -.004); f.boule(p[0], p[1], p[2], rr, rr * .8, e, col, col, 7, 5); };
const meshG = (f, mat) => { const m = new THREE.Mesh(f.geometrie(false), mat); m.castShadow = true; return m; };

// ------------------------------------------------------------------ le couple du Green Stop
class Mangeux {
  constructor(scene) {
    this.racine = new THREE.Group(); scene.add(this.racine); this.bras = []; this.mouches = [];
    const M = MAT_UNI(), T = teinte;
    const pain = T("#dba465"), painH = T("#ecc07e"), saucisse = T("#b2503a"), moutarde = T("#e2b31c"), ketchup = T("#b8302a"), graisse = T("#a48c5c");
    // un hot-dog couché le long de x (la moutarde sur le dessus)
    const hotDog = (f) => {
      f.bombe(0, 0, 0, .19, .055, .065, .026, pain, { haut: painH }); f.tige([-.105, .012, 0], [.105, .012, 0], .021, 8, saucisse);
      for (let i = 0; i < 6; i++) { const x0 = -.075 + i * .026; f.tige([x0, .034, i % 2 ? .011 : -.011], [x0 + .026, .034, i % 2 ? -.011 : .011], .0065, 4, moutarde); }
    };
    // le même, debout le long de y (de y0 à y1), la moutarde du bord +z : celui qu'il a dans la main
    const hotDogY = (f, y0, y1) => {
      const ym = (y0 + y1) / 2, L = Math.abs(y1 - y0); f.bombe(0, ym, 0, .065, L * .9, .055, .026, pain); f.tige([0, y0, .012], [0, y1, .012], .021, 8, saucisse);
      for (let i = 0; i < 6; i++) { const a = y0 + (y1 - y0) * (.15 + i * .12), b = a + (y1 - y0) * .12; f.tige([i % 2 ? .011 : -.011, a, .034], [i % 2 ? -.011 : .011, b, .034], .0065, 4, moutarde); }
    };
    const burger = (f) => { // un burger debout le long de y, centré
      const viande = T("#5a3220"), fromage = T("#f3c21c"), laitue = T("#6cbf3a"), tomate = T("#d8402f"), sesame = T("#f6efd8");
      f.cyl(0, -.04, 0, .058, .063, .024, 14, pain, { bas: true }); f.cyl(0, -.016, 0, .066, .066, .02, 14, viande);
      f.empile(0, .004, 0, Math.PI / 4); f.boite(-.056, 0, -.056, .056, .006, .056, fromage); f.depile();
      f.cyl(0, .008, 0, .071, .069, .007, 14, laitue); f.cyl(0, .014, 0, .056, .056, .008, 12, tomate);
      f.boule(0, .022, 0, .065, .048, .065, pain, painH, 12, 6);
      for (const [a, r] of [[0, .03], [1.1, .045], [2.3, .035], [3.4, .048], [4.5, .022], [5.4, .04]]) f.boule(Math.cos(a) * r, .022 + .048 * Math.sqrt(1 - (r / .065) ** 2), Math.sin(a) * r, .006, .003, .004, sesame, sesame, 5, 3);
    };
    // un bras qui mange, en deux bouts (comme les policiers) : l'épaule pis le coude plient pour amener la bouffe à la bouche
    const bras = (corps, E, Lu, Lf, r, col, peau, bouffe, repos, mange, cycle, ph) => {
      const epaule = new THREE.Group(), coude = new THREE.Group(), b1 = new Forge(), b2 = new Forge();
      b1.tige([0, 0, 0], [0, -Lu, 0], r, 8, col); b1.boule(0, 0, 0, r * 1.15, r * 1.15, r * 1.15, col);
      b2.tige([0, 0, 0], [0, -Lf, 0], r * .85, 8, col); b2.boule(0, -Lf - .02, 0, r * .85, r * .78, r * .85, peau); bouffe(b2);
      epaule.position.set(...E); epaule.add(meshG(b1, M)); coude.position.y = -Lu; coude.add(meshG(b2, M)); epaule.add(coude); corps.add(epaule);
      this.bras.push({ epaule, coude, repos, mange, cycle, ph });
    };
    const personne = (s, lat) => { const g = new THREE.Group(), p = Trajet.point(s, lat), q = Trajet.point(s, lat + 1); g.position.set(p.x, HT + .012, p.z); g.rotation.y = Math.atan2(q.x - p.x, q.z - p.z); this.racine.add(g); return g; };

    // ---------------- le gros monsieur laid : camisole tachée, la bedaine qui dépasse, jeans, running sales, chauve avec trois poils
    // ramenés sur le dessus, barbe pas faite, double menton, gros nez rouge, un seul sourcil, les yeux croches
    {
      const g = personne(313.55, -9.8), f = new Forge();
      const peau = T("#efb59a"), peauF = T("#d98f78"), jean = T("#3f5a86"), cami = T("#e6dec6"), camiH = T("#efe9d8"), nez = T("#d24b58"), cheveux = T("#4a3b2e"), barbe = mele(peau, T("#4b4f5e"), .4);
      for (const sx of [-.13, .13]) {
        f.boite(sx - .085, 0, -.1, sx + .085, .03, .22, T("#8f8a7e")); f.bombe(sx, .075, .05, .165, .1, .3, .05, T("#d3cfc2"), { haut: T("#e2dfd6") }); // les running sales
        f.bombe(sx, .5, 0, .24, .82, .26, .09, jean, { haut: mele(jean, BLANC, .06) }); f.bombe(sx, .14, .015, .26, .07, .28, .03, mele(jean, T("#1d2638"), .3));
      }
      f.bombe(0, .9, -.03, .58, .32, .42, .15, jean); f.bombe(0, .97, -.02, .6, .06, .45, .03, T("#2a1f18"));         // les fesses pis la ceinture
      const Cb = [0, 1.0, .14], Rb = [.34, .3, .36], Cc = [0, 1.1, .13], Rc = [.37, .24, .4];
      f.boule(...Cb, ...Rb, peauF, peau, 14, 10); f.boule(0, .9, .14 + .36 * Math.sqrt(1 - (.1 / .3) ** 2) - .004, .022, .014, .01, T("#8a4a3a"), T("#8a4a3a"), 6, 4); // la bedaine pis le nombril
      for (const [a, b] of [[-.18, -.5], [.15, -.55], [-.05, -.75], [.22, -.3], [-.25, -.25]]) { const p = surfG(Cb, Rb, a, b, -.002); f.boule(p[0], p[1], p[2], .006, .012, .006, T("#3a2a20"), T("#3a2a20"), 4, 3); } // des poils
      f.boule(...Cc, ...Rc, cami, camiH, 14, 10); f.boule(0, 1.29, .03, .36, .21, .3, cami, camiH, 12, 8);              // la camisole
      for (const sx of [-.17, .17]) f.bombe(sx, 1.46, 0, .08, .05, .32, .02, cami);                                    // les bretelles
      for (const [a, b, r, c] of [[-.3, .45, .035, moutarde], [-.27, .25, .018, moutarde], [.32, .15, .045, ketchup], [.05, -.1, .065, graisse], [-.12, .6, .03, graisse], [.18, .5, .022, ketchup], [-.4, -.05, .03, graisse]]) tacheG(f, Cc, Rc, a, b, r, c);
      for (const sx of [-1, 1]) { const p = surfG(Cc, Rc, sx * .86, .28); f.boule(p[0], p[1], p[2] - .02, .05, .06, .03, T("#d9c98a"), T("#d9c98a"), 7, 5); } // les auréoles sous les bras
      for (const sx of [-.31, .31]) f.boule(sx, 1.38, .01, .12, .1, .12, peau);                                         // les épaules
      f.tige([0, 1.42, 0], [0, 1.52, .01], .105, 10, peau); f.boule(0, 1.5, .075, .105, .06, .08, mele(peau, barbe, .5)); // le cou pis le double menton
      f.boule(0, 1.62, 0, .13, .14, .13, peau, mele(peau, BLANC, .2), 14, 10);                                          // la tête (le dessus luit)
      f.boule(0, 1.565, .015, .127, .075, .118, barbe, barbe, 12, 7);                                                    // la barbe pas faite
      for (const sx of [-1, 1]) f.boule(sx * .128, 1.615, -.005, .03, .055, .035, mele(peau, nez, .25));               // les oreilles
      f.boule(0, 1.6, -.035, .137, .075, .122, cheveux, cheveux, 12, 7);                                                 // la couronne de cheveux
      for (const z of [-.06, -.02, .02, .06]) { let a = null; for (const x of [-.115, -.05, .02, .095]) { const y = 1.62 + .14 * Math.sqrt(Math.max(0, 1 - (x / .13) ** 2 - (z / .13) ** 2)) + .004, b = [x, y, z]; if (a) f.tige(a, b, .007, 4, cheveux); a = b; } } // les trois poils ramenés
      for (const sx of [-1, 1]) {
        f.boule(sx * .042, 1.648, .113, .022, .014, .012, T("#f2efe6")); f.boule(sx * .034, 1.648, .123, .009, .009, .006, T("#1a1a1a")); // les yeux croches
        f.boule(sx * .042, 1.632, .112, .026, .01, .012, peauF);                                                          // les poches
      }
      f.tige([-.078, 1.684, .1], [0, 1.672, .124], .014, 6, T("#2b2119")); f.tige([0, 1.672, .124], [.078, 1.684, .1], .014, 6, T("#2b2119")); // le sourcil
      f.boule(0, 1.612, .14, .044, .037, .044, nez, mele(nez, BLANC, .2)); f.boule(.03, 1.627, .17, .008, .008, .008, T("#8a4a3a")); // le gros nez rouge pis sa verrue
      f.boule(.037, 1.556, .128, .016, .01, .008, moutarde);                                                              // de la moutarde dans le coin de la bouche
      // le bras gauche : le cabaret de hot-dogs accoté sur la bedaine
      f.tige([.36, 1.36, .01], [.45, 1.09, .09], .068, 8, peau); f.tige([.45, 1.09, .09], [.33, 1.17, .45], .058, 8, peau); f.boule(.31, 1.18, .48, .055, .05, .055, peau);
      f.boite(.0, 1.17, .4, .34, 1.215, .62, T("#f4f1ea"), { haut: T("#f4f1ea") }); for (const z of [.4, .615]) f.boite(0, 1.17, z, .34, 1.222, z + .006, ketchup); // la barquette
      for (const z of [.455, .51, .565]) { f.empile(.17, 1.245, z, 0); hotDog(f); f.depile(); }
      g.add(meshG(f, M));
      const fb = new Forge(); fb.boule(0, 0, 0, .04, .017, .012, T("#4a1414")); fb.boite(-.014, .002, .004, -.002, .013, .011, T("#e8d9a0"));
      const bouche = meshG(fb, M); bouche.position.set(0, 1.565, .128); g.add(bouche);
      bras(g, [-.36, 1.36, .01], .3, .26, .068, peau, peau, (b) => hotDogY(b, -.265, -.475), [[-.25, .2, -.3], -1.5], [[-1.35, .95, .15], -2.05], [.8, .9, .6, .5], .4);
      this.bras[this.bras.length - 1].bouche = bouche;
      this.tete1 = [g, [0, 1.64, .05]];
    }
    // ---------------- la grosse madame laide pis sale : bigoudis dans les cheveux blonds aux racines noires, le rouge à lèvres tout
    // croche, du fard bleu, un grain de beauté avec un poil, de la saleté dans la face, le t-shirt rose plein de taches, les pantalons
    // de jogging tachés, les pantoufles roses, la bedaine qui dépasse; un burger dans une main, sa grosse liqueur dans l'autre
    {
      const g = personne(312.35, -9.72), f = new Forge();
      const peau = T("#f0c2a6"), peauF = T("#d99c83"), ts = T("#d47fa3"), tsH = T("#e09ab8"), jog = T("#8b8e95"), pant = T("#f0a3c4"), blond = T("#d8c06a"), racine = T("#5a4630");
      const joues = T("#e98a86"), sale = T("#7d6b57"), rouge = T("#cf2342");
      for (const sx of [-.11, .11]) {
        f.bombe(sx, .05, .05, .15, .1, .28, .045, pant); f.boule(sx, .105, .17, .045, .04, .045, mele(pant, BLANC, .35)); // les pantoufles à pompon
        f.tige([sx, .08, 0], [sx, .16, 0], .05, 8, peau); f.bombe(sx, .46, 0, .25, .66, .27, .1, mele(jog, T("#55575d"), .25), { haut: jog });
        f.boule(sx + .02, .62, .13, .05, .07, .012, T("#5f6168")); f.boule(sx - .03, .38, .125, .035, .03, .012, T("#a07850")); // des taches sur les jogging
      }
      f.boule(0, .86, -.05, .36, .21, .3, jog, jog, 12, 8);                                                              // les fesses
      const Cs = [0, .9, .1], Rs = [.33, .15, .335], Cv = [0, .98, .1], Rv = [.34, .26, .34];
      f.boule(...Cs, ...Rs, peauF, peau, 12, 8);                                                                         // la bedaine qui dépasse en bas du t-shirt
      f.boule(...Cv, ...Rv, ts, tsH, 14, 10); f.boule(0, 1.17, .05, .34, .2, .29, ts, tsH, 12, 8);                         // le t-shirt rose
      for (const [a, b, r, c] of [[-.25, .3, .04, ketchup], [.2, .1, .055, T("#c9772b")], [-.05, .55, .04, T("#7a5230")], [.3, .4, .025, moutarde], [0, .0, .05, graisse], [-.35, .55, .03, graisse], [.12, .62, .028, ketchup]]) tacheG(f, Cv, Rv, a, b, r, c);
      for (const sx of [-.3, .3]) f.boule(sx, 1.23, 0, .12, .1, .12, ts);                                               // les manches
      f.tige([0, 1.3, 0], [0, 1.4, .01], .085, 9, peau); f.boule(0, 1.385, .07, .095, .055, .075, peau);                 // le cou pis le double menton
      f.boule(0, 1.5, 0, .122, .13, .12, peau, mele(peau, BLANC, .1), 14, 10);                                          // la tête
      f.boule(0, 1.575, -.035, .158, .125, .145, blond, mele(blond, BLANC, .2), 12, 8);                                 // la tignasse
      for (const [x, y, z, r] of [[-.14, 1.53, -.04, .055], [.14, 1.52, -.05, .05], [-.12, 1.63, -.06, .06], [.12, 1.64, -.07, .055], [0, 1.67, -.09, .065], [-.07, 1.66, .04, .045], [.08, 1.655, .03, .045], [-.15, 1.46, -.07, .045], [.15, 1.45, -.06, .04], [0, 1.55, -.17, .06]])
        f.boule(x, y, z, r, r * .9, r, mele(blond, BLANC, (x * 7 + y) % .2), blond, 7, 5);                              // la frisette en broussaille
      f.bombe(0, 1.698, -.03, .035, .012, .2, .005, racine); f.boule(0, 1.69, -.07, .06, .02, .07, racine);              // les racines noires
      f.tige([-.075, 1.69, .03], [-.075, 1.69, -.09], .024, 8, T("#e85d9c")); f.tige([.07, 1.695, .03], [.07, 1.695, -.09], .024, 8, T("#7fc4e8")); f.tige([-.05, 1.65, .09], [.05, 1.65, .09], .022, 8, T("#e85d9c")); // les bigoudis
      for (const sx of [-1, 1]) {
        f.boule(sx * .041, 1.512, .107, .02, .013, .01, T("#f2efe6")); f.boule(sx * .04, 1.512, .116, .0085, .0085, .005, T("#2a2a2a")); // les yeux
        f.boule(sx * .041, 1.527, .106, .026, .011, .01, T("#5b8ad6")); f.boule(sx * .072, 1.478, .087, .038, .028, .028, joues); // le fard bleu pis les joues
        f.boule(sx * .011, 1.484, .146, .007, .005, .004, T("#4a2a22"));                                                // les narines de cochon
      }
      f.boule(0, 1.493, .122, .031, .026, .03, mele(peau, joues, .35));                                                  // le nez retroussé
      f.boule(.006, 1.455, .107, .042, .017, .012, rouge); f.boule(.045, 1.461, .099, .022, .011, .01, rouge);          // le rouge à lèvres tout croche
      f.boule(.058, 1.44, .1, .009, .009, .006, T("#4a3020")); f.tige([.058, 1.44, .104], [.072, 1.453, .114], .0022, 4, T("#2a1a10")); // le grain de beauté pis son poil
      f.boule(-.075, 1.468, .085, .032, .02, .012, sale); f.boule(.02, 1.405, .1, .025, .015, .01, sale);               // de la saleté dans la face
      // le bras gauche : la grosse liqueur
      f.tige([.32, 1.25, .01], [.4, 1.0, .07], .062, 8, peau); f.tige([.4, 1.0, .07], [.36, 1.0, .31], .052, 8, peau); f.boule(.355, 1.0, .335, .05, .045, .05, peau);
      f.cyl(.34, .9, .37, .044, .054, .2, 12, T("#f2f2f2"), { bas: true }); f.cyl(.34, .98, .37, .0505, .0535, .06, 12, T("#d22f2f"), { sansHaut: true });
      f.cyl(.34, 1.1, .37, .056, .053, .015, 12, T("#f8f8f8")); f.tige([.345, 1.11, .37], [.37, 1.2, .35], .006, 5, T("#f2d23a"));
      // les papiers pis un hot-dog échappé à terre, entre les deux
      for (const [x, z, c] of [[.55, .3, "#efe9da"], [.7, .05, "#f2e4c0"], [-.35, .4, "#efe9da"]]) f.boule(x, .025, z, .045, .028, .04, T(c), T(c), 6, 4);
      f.empile(.62, .028, .42, .6); hotDog(f); f.depile(); f.boule(.66, .003, .45, .09, .004, .06, ketchup, ketchup, 8, 3);
      g.add(meshG(f, M));
      const fb = new Forge(); fb.boule(0, 0, 0, .028, .012, .008, T("#3a1010"));
      const bouche = meshG(fb, M); bouche.position.set(.006, 1.454, .117); g.add(bouche);
      bras(g, [-.32, 1.25, .01], .27, .24, .062, peau, peau, () => {}, [[-.35, .2, -.15], -1.35], [[-1.95, .95, .3], -1.45], [1.0, 1.1, .7, .9], 1.7);
      const br = this.bras[this.bras.length - 1], fbg = new Forge(); br.bouche = bouche; burger(fbg);
      // le burger dans la main, penché pour être à peu près droit autant au repos qu'à la bouche (calculé avec les angles du bras)
      const bg = meshG(fbg, M); bg.position.set(0, -.33, .04); bg.rotation.set(2.215, 0, .742); br.coude.add(bg); // son haut pointe vers (-0,676, -0,442, 0,589) dans le repère du coude
      this.tete2 = [g, [0, 1.52, .04]];
    }
    // les mouches
    const fm = new Forge(); fm.boule(0, 0, 0, .012, .01, .015, T("#151515")); for (const sx of [-1, 1]) fm.boule(sx * .012, .008, -.002, .012, .003, .008, T("#c9d3da"));
    const gm = fm.geometrie(false);
    for (const [t, i] of [[this.tete1, 0], [this.tete1, 1], [this.tete2, 2], [this.tete2, 3]]) { const m = new THREE.Mesh(gm, M); t[0].add(m); this.mouches.push({ m, c: t[1], ph: i * 1.7, w: 2.2 + i * .6, r: .2 + (i % 2) * .09 }); }
  }
  maj(dt, temps) {
    for (const b of this.bras) {
      const [a, c, d, e] = b.cycle, T = a + c + d + e, t = (temps + b.ph) % T;
      const k = t < a ? lisseG(t / a) : t < a + c ? 1 : t < a + c + d ? 1 - lisseG((t - a - c) / d) : 0, mache = t > a && t < a + c ? Math.sin((t - a) * 22) : 0;
      b.epaule.rotation.set(entreG(b.repos[0][0], b.mange[0][0], k) + mache * .04, entreG(b.repos[0][1], b.mange[0][1], k), entreG(b.repos[0][2], b.mange[0][2], k));
      b.coude.rotation.x = entreG(b.repos[1], b.mange[1], k);
      b.bouche.scale.y = k > .85 && t < a + .12 ? 2.1 : t > a && t < a + c + d * .6 ? 1 + Math.abs(mache) * 1.1 : 1; // ouvre grand, mâche la bouche ouverte
    }
    for (const m of this.mouches) { const a = temps * m.w + m.ph; m.m.position.set(m.c[0] + Math.cos(a) * m.r + Math.sin(temps * 13 + m.ph) * .02, m.c[1] + Math.sin(a * 1.7) * .08, m.c[2] + Math.sin(a) * m.r * .8); m.m.rotation.y = -a; }
  }
}

// ------------------------------------------------------------------ les deux petits vieux du coin de l'église
// Le passage pour piétons de Monk vis-à-vis De Biencourt (s = 114,5), du trottoir de l'église (à l'ouest) jusqu'à l'avancée de trottoir
// en face. Y attendent sur le trottoir pendant le survol; au décompte, y partent (35 cm/s : y sont en plein dans la rue quand on arrive),
// se reposent de l'autre bord, pis reviennent (y sont encore dans la rue au retour).
class PetitsVieux {
  constructor(scene) {
    this.racine = new THREE.Group(); scene.add(this.racine); const M = MAT_UNI(), T = teinte;
    this.finO = 8.9; this.finE = -5.9; this.ecart = 1.3; this.v = .35; // en file, 1,3 m entre les deux : celui d'en avant arrête à 8,9 (trottoir ouest) ou à -5,9 (côté est)
    // ---------------- la petite vieille à la marchette : courbée, la permanente bleutée, les grosses lunettes qui grossissent les yeux,
    // la veste rose, la jupe longue, les bas de nylon, la sacoche accrochée en avant de la marchette (avec les balles de tennis en arrière)
    {
      const g = new THREE.Group(), f = new Forge(), peau = T("#f1cdb8"), joues = T("#eaa3a0"), veste = T("#d98ca6"), cheveux = T("#e6e4ee"), cadre = T("#4a3a2e");
      for (const sx of [-.08, .08]) { f.bombe(sx, .04, .035, .095, .075, .2, .03, T("#3b302b")); f.tige([sx, .07, 0], [sx, .36, 0], .043, 8, T("#d8b49c")); }
      f.cyl(0, .3, 0, .23, .165, .47, 14, T("#7d6f94"), { bas: true }); f.cyl(0, .3, 0, .233, .229, .035, 14, T("#655a7a"), { sansHaut: true }); // la jupe
      f.empile(0, .76, 0, 0, 1, 1, 1, .38); // le dos rond : tout le haut du corps penche en avant
      f.bombe(0, .22, 0, .37, .46, .27, .11, veste, { haut: mele(veste, BLANC, .1) }); f.boule(0, .36, -.1, .16, .13, .11, veste); // la veste pis la bosse
      f.bombe(0, .45, .07, .17, .05, .11, .02, T("#f4f1ea")); for (let i = 0; i < 4; i++) f.boule(0, .1 + i * .09, .135, .011, .011, .006, T("#f0e6cc"));
      f.tige([0, .44, .02], [0, .52, .06], .042, 8, peau);
      f.empile(0, .6, .08, 0, 1, 1, 1, -.42); // la tête regarde en avant
      f.boule(0, 0, 0, .095, .105, .095, peau, mele(peau, BLANC, .1), 12, 9);
      f.boule(0, .055, -.012, .105, .08, .105, cheveux, mele(cheveux, BLANC, .4), 10, 7); f.boule(0, .1, -.01, .06, .04, .06, cheveux);
      for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; if (Math.sin(a) > .75) continue; f.boule(Math.cos(a) * .085, .05 + (i % 2) * .02, Math.sin(a) * .085 - .012, .038, .034, .038, mele(cheveux, T("#c9c6dc"), (i % 3) * .3)); } // les bouclettes
      for (const sx of [-1, 1]) {
        f.boule(sx * .036, 0, .087, .031, .029, .008, cadre); f.boule(sx * .036, 0, .093, .026, .024, .005, T("#f4f6f8")); f.boule(sx * .036, -.002, .098, .012, .012, .003, T("#2a2a35")); // les lunettes pis les gros yeux
        f.tige([sx * .064, 0, .08], [sx * .092, .005, 0], .004, 4, cadre); f.boule(sx * .05, -.035, .07, .025, .02, .02, joues);
        f.boule(sx * .093, -.005, 0, .016, .03, .02, peau); f.boule(sx * .095, -.04, .005, .008, .008, .008, T("#f6f2e6"));   // les oreilles pis les perles
      }
      f.tige([-.008, .005, .095], [.008, .005, .095], .004, 4, cadre); f.boule(0, -.025, .1, .016, .02, .025, mele(peau, joues, .2)); f.bombe(0, -.058, .082, .03, .007, .01, .003, T("#a65e60"));
      f.depile(); f.depile();
      for (const sx of [-1, 1]) { const ep = [sx * .18, 1.124, .167], cd = [sx * .25, .93, .2], m = [sx * .235, .825, .38]; f.tige(ep, cd, .04, 8, veste); f.tige(cd, m, .034, 8, veste); f.boule(...m, .035, .03, .045, peau); } // les bras sur les poignées
      g.add(meshG(f, M));
      // la marchette (à part : elle avance par petits coups)
      const fm = new Forge(), alu = T("#c3c7ce");
      for (const sx of [-1, 1]) {
        fm.tige([sx * .26, .03, .32], [sx * .25, .8, .34], .012, 6, alu); fm.boule(sx * .26, .033, .32, .033, .033, .033, T("#cfe04a")); // les pattes d'en arrière, les balles de tennis
        fm.tige([sx * .27, .045, .62], [sx * .25, .8, .6], .012, 6, alu); fm.roue(sx * .27, .045, .62, .045, .025, T("#24252a"), T("#dfe2e6"), 10); // celles d'en avant, les roulettes
        fm.tige([sx * .25, .8, .34], [sx * .25, .8, .6], .012, 6, alu); fm.tige([sx * .25, .82, .3], [sx * .25, .82, .44], .019, 8, T("#5a5d64")); fm.tige([sx * .26, .35, .33], [sx * .26, .35, .61], .01, 6, alu);
      }
      fm.tige([-.25, .62, .6], [.25, .62, .6], .011, 6, alu);
      fm.tige([-.06, .62, .6], [-.04, .52, .62], .006, 4, T("#7a5a3a")); fm.tige([.06, .62, .6], [.04, .52, .62], .006, 4, T("#7a5a3a"));
      fm.bombe(0, .44, .62, .2, .15, .08, .02, T("#b9935c")); fm.boule(0, .5, .665, .012, .012, .01, T("#d8b84a"));    // la sacoche
      const marchette = meshG(fm, M); g.add(marchette);
      this.racine.add(g); this.vieille = { g, marchette, s: 114.45, k: .8, r: .52, av: .23, leve: .2 };
    }
    // ---------------- le vieux en chaise roulante : la casquette plate en tweed, les grosses lunettes noires, la moustache pis les
    // sourcils blancs, les grandes oreilles, la veste beige, la couverture à carreaux sur les genoux; y pousse ses roues avec ses mains
    {
      const g = new THREE.Group(), f = new Forge(), peau = T("#f0c8b0"), joues = T("#e7a59a"), chrome = T("#b8bcc4"), marine = T("#2a3550"), noir = T("#1d1d20"), veste = T("#a8946c"), pant = T("#6b6b70"), blanc = T("#efede6");
      for (const sx of [-1, 1]) {
        f.tige([sx * .23, .5, -.2], [sx * .23, .5, .25], .014, 6, chrome); f.tige([sx * .23, .5, .25], [sx * .2, .16, .3], .014, 6, chrome); f.tige([sx * .23, .3, -.22], [sx * .23, 1.0, -.26], .014, 6, chrome);
        f.tige([sx * .23, 1.0, -.26], [sx * .23, 1.0, -.37], .014, 6, chrome); f.tige([sx * .23, 1.0, -.33], [sx * .23, 1.0, -.39], .021, 6, noir); // les poignées
        f.boite(sx * .26 - .025, .7, -.18, sx * .26 + .025, .73, .12, noir); f.tige([sx * .26, .5, .08], [sx * .26, .7, .08], .01, 5, chrome);     // les appuie-bras
        f.boite(sx * .13 - .07, .13, .3, sx * .13 + .07, .15, .44, noir);                                                // les repose-pieds
        f.roue(sx * .2, .055, .3, .055, .03, noir, chrome, 10); f.tige([sx * .2, .055, .3], [sx * .2, .2, .27], .01, 5, chrome); // les petites roues d'en avant
      }
      f.boite(-.22, .48, -.22, .22, .54, .22, marine); f.boite(-.22, .54, -.25, .22, .98, -.21, marine);                  // le siège pis le dossier
      f.bombe(0, .62, -.08, .36, .16, .3, .06, pant);                                                                      // les fesses
      for (const sx of [-.1, .1]) { f.bombe(sx, .6, .12, .14, .13, .42, .05, pant); f.bombe(sx, .37, .33, .12, .42, .13, .05, pant); f.bombe(sx, .19, .4, .11, .08, .23, .03, T("#3a2a22")); }
      const plaid = T("#8b2f2f"), vertP = T("#2c4a30"), jaune = T("#d8b84a");                                              // la couverture à carreaux
      f.bombe(0, .69, .12, .48, .05, .46, .02, plaid); f.bombe(0, .55, .36, .48, .26, .04, .015, plaid);
      for (const x of [-.15, 0, .15]) { f.boite(x - .013, .714, -.1, x + .013, .719, .35, vertP); f.boite(x - .013, .42, .38, x + .013, .68, .385, vertP); f.boite(x + .03, .714, -.1, x + .036, .72, .35, jaune); }
      for (const z of [-.02, .12, .26]) f.boite(-.24, .716, z - .013, .24, .721, z + .013, vertP);
      for (const y of [.62, .5]) f.boite(-.24, y - .013, .378, .24, y + .013, .386, vertP);
      f.bombe(0, .88, -.08, .34, .44, .22, .09, veste, { haut: mele(veste, BLANC, .08) }); f.bombe(0, 1.07, -.02, .15, .04, .1, .02, T("#d9d2c0")); // la veste pis le collet
      for (let i = 0; i < 3; i++) f.boule(0, .78 + i * .1, .03, .011, .011, .006, T("#5a4a30"));
      f.tige([0, 1.06, -.04], [0, 1.14, -.01], .042, 8, peau); f.boule(0, 1.11, .03, .04, .04, .03, peau);              // le cou de dinde
      f.boule(0, 1.23, .01, .1, .115, .105, peau, mele(peau, BLANC, .15), 12, 9); f.boule(0, 1.23, -.03, .105, .06, .1, blanc); // la tête, les cheveux blancs
      f.bombe(0, 1.33, -.005, .22, .06, .225, .025, T("#6a5e50")); f.bombe(0, 1.315, .115, .18, .018, .09, .008, T("#5e5345")); // la casquette plate
      for (const sx of [-1, 1]) {
        f.boule(sx * .1, 1.22, 0, .026, .052, .032, mele(peau, joues, .2));                                               // les grandes oreilles
        f.boule(sx * .038, 1.245, .1, .032, .024, .008, noir); f.boule(sx * .038, 1.245, .106, .026, .019, .004, T("#dfe8ee")); f.boule(sx * .038, 1.244, .109, .008, .008, .003, T("#2a2a2a")); // les lunettes
        f.bombe(sx * .04, 1.278, .1, .05, .016, .02, .006, blanc);                                                        // les sourcils
      }
      f.boule(0, 1.215, .118, .028, .034, .032, mele(peau, joues, .3)); f.bombe(0, 1.178, .108, .085, .026, .03, .012, blanc); f.bombe(0, 1.155, .1, .04, .008, .01, .003, T("#8a4a48")); // le nez, la moustache, la bouche
      f.boule(.075, 1.27, .06, .014, .01, .01, T("#b07a5a"));                                                             // une tache de vieillesse
      g.add(meshG(f, M));
      // les grandes roues (à part : elles tournent), avec leurs rayons pis la main courante
      const roues = [];
      for (const sx of [-1, 1]) {
        const fr = new Forge(); fr.roue(0, 0, 0, .3, .035, noir, T("#8e939b"), 20);
        for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; fr.tige([sx * .005, 0, 0], [sx * .005, Math.cos(a) * .27, Math.sin(a) * .27], .004, 3, chrome); }
        let a0 = null; for (let i = 0; i <= 16; i++) { const a = (i / 16) * TAU, p = [sx * .04, Math.cos(a) * .27, Math.sin(a) * .27]; if (a0) fr.tige(a0, p, .008, 4, chrome); a0 = p; }
        const r = meshG(fr, M); r.position.set(sx * .3, .3, -.08); g.add(r); roues.push(r);
      }
      // les bras : y poussent les mains courantes (pis le droit lève le poing quand on y passe trop proche)
      const bras = [];
      for (const sx of [-1, 1]) {
        const ep = new THREE.Group(), cd = new THREE.Group(), b1 = new Forge(), b2 = new Forge();
        b1.tige([0, 0, 0], [0, -.25, 0], .042, 8, veste); b1.boule(0, 0, 0, .05, .05, .05, veste); b2.tige([0, 0, 0], [0, -.22, 0], .036, 8, veste); b2.boule(0, -.245, 0, .036, .036, .04, peau);
        ep.position.set(sx * .2, 1.03, -.06); ep.add(meshG(b1, M)); cd.position.y = -.25; cd.add(meshG(b2, M)); ep.add(cd); g.add(ep); bras.push({ ep, cd, sx });
      }
      this.racine.add(g); this.vieux = { g, roues, bras, s: 114.45, k: .7, r: .5, av: .04, tourne: 0, leve: .32 };
    }
    this.gens = [this.vieille, this.vieux]; this.colere = 0; this.cri = 0; this.attenteV = 0; this.remets();
  }
  remets() {
    this.etat = "attend"; this.sens = -1; this.pause = 0; this.colere = 0; this.cri = 0; this.marche = 0; this.attenteV = 0; this.attend = false; this.absent = 0;
    this.vieille.lat = this.finO - this.ecart; this.vieux.lat = this.finO; // sur le trottoir ouest, en file : la vieille en avant (vers l'est), le vieux en arrière
    for (const p of this.gens) { p.cap = null; p.vol = false; p.aTerre = false; p.parti = false; p.dansRue = false; p.roul = 0; p.cible = null; p.dFin = null; p.y = 0; p.vy = 0; p.couche = 0; p.g.visible = true; p.g.rotation.set(0, 0, 0); }
    this.place(0);
  }
  debout() { return this.gens.filter((p) => !p.vol && !p.aTerre && !p.parti); }
  // place les deux à leur latéral, face à où y s'en vont (ou à la rue s'y attendent); ceux qui revolent ou qui sont à terre, là où y sont
  place(dt) {
    const sens = this.sens;
    for (const p of this.gens) {
      if (p.parti) continue;
      if (p.vol || p.aTerre) { p.yy = Ville.sousRoues(p.s, p.lat).h; p.g.position.set(p.x, p.yy + p.y + (p.aTerre ? p.leve : 0), p.z); p.g.rotation.set(0, p.cap, p.roul); p.vx = p.vol ? p.vx : 0; p.vz = p.vol ? p.vz : 0; continue; }
      const a = Trajet.point(p.s, p.lat), b = Trajet.point(p.s, p.lat + sens), voulu = Math.atan2(b.x - a.x, b.z - a.z);
      if (p.cap == null) p.cap = voulu; else { let d = voulu - p.cap; d = Math.atan2(Math.sin(d), Math.cos(d)); p.cap += d * Math.min(1, dt * 1.6); }
      p.yy = Ville.sousRoues(p.s, p.lat).h; p.g.position.set(a.x, p.yy, a.z); p.g.rotation.set(0, p.cap, 0);
      p.x = a.x; p.z = a.z; p.cx = a.x + Math.sin(p.cap) * p.av; p.cz = a.z + Math.cos(p.cap) * p.av;
      const v = this.etat === "traverse" ? this.v : 0; p.vx = Math.sin(p.cap) * v; p.vz = Math.cos(p.cap) * v;
    }
  }
  // un des deux se fait frapper : y revole (comme le monde des trottoirs)
  revole(p, vx, vz, v) {
    p.vol = true; p.vx = vx; p.vz = vz; p.vy = 3.2 + v * .32; p.y = .05; p.wb = (Math.random() < .5 ? -1 : 1) * (5 + v * .45); p.roul = 0; p.x = p.cx; p.z = p.cz;
  }
  // Un véhicule dans leur chemin (là où y sont, un pas plus loin, ou qui va y être d'ici trois secondes)? Y le laissent
  // passer, comme du vrai monde, aussi longtemps qu'il le faut; un véhicule arrêté dans leur chemin, 8 s au plus (après, y repartent).
  bloque(vehicules) {
    for (const p of this.debout()) {
      const a = Trajet.point(p.s, p.lat + this.sens * .8);
      for (const o of vehicules) {
        if (!o || o.x == null || o.actif === false || (o.m && o.m.visible === false) || (o.racine && o.racine.visible === false)) continue;
        const c = Math.cos(o.cap || 0), s = Math.sin(o.cap || 0), L = (o.L ? o.L / 2 : 1) + .45, W = (o.demi || o.rayon || .9) + .45, vx = o.vx || 0, vz = o.vz || 0;
        for (let t = 0; t <= 3.01; t += .2) for (const [x, z] of [[a.x, a.z], [p.cx, p.cz]]) { const dx = x - o.x - vx * t, dz = z - o.z - vz * t; if (Math.abs(dx * s + dz * c) < L && Math.abs(dx * c - dz * s) < W) return o; } // (aux 2/10 de seconde : un char à 16 m/s fait 3 m, il peut pas « sauter » par-dessus eux)
      }
    }
    return null;
  }
  // etat : l'état du jeu (y partent au décompte); vehicules : tout ce qui roule sur Monk
  // course : { prog, coureurs } pendant une course (ceux qui sont à terre disparaissent quand tout le monde les a dépassés pour la dernière fois)
  maj(dt, temps, etat, vehicules = [], course = null) {
    const D = this.debout();
    if (this.etat === "attend") { if (etat === "compte" || etat === "course" || etat === "libre") this.etat = "traverse"; }
    else if (this.etat === "traverse" && D.length) {
      const bv = this.bloque(vehicules), arrete = bv && Math.hypot(bv.vx || 0, bv.vz || 0) < .3; this.attenteV = bv && arrete ? this.attenteV + dt : 0;
      this.attend = !!bv && this.attenteV < 25; const stop = this.colere > 2.2 || this.attend ? 0 : 1; // y s'arrêtent net quand on vient de leur passer dedans, pis y laissent passer ce qui est dans leur chemin
      for (const p of D) p.lat += this.sens * this.v * dt * stop; this.marche += dt * stop;
      const tete = this.sens < 0 ? Math.min(...D.map((p) => p.lat)) : Math.max(...D.map((p) => p.lat)), fin = this.sens < 0 ? this.finE : this.finO;
      if ((this.sens < 0 && tete <= fin) || (this.sens > 0 && tete >= fin)) { for (const p of D) p.lat += fin - tete; this.etat = "pause"; this.pause = 6; } // celui d'en avant est rendu : y se reposent
    } else if (this.etat === "pause") { this.pause -= dt; if (this.pause < 4.5 && D.length) this.sens = D[0].lat < 0 ? 1 : -1; if (this.pause <= 0) this.etat = "traverse"; } // y se retournent, se reposent, pis repartent (l'autre en avant)
    // ceux qui revolent, pis ceux qui sont à terre
    for (const p of this.gens) {
      if (p.parti) continue;
      if (p.vol) {
        p.vy -= 13 * dt; p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt; p.roul += (Math.sign(p.wb) * Math.PI / 2 - p.roul) * Math.min(1, dt * 5); // y tombe sur le côté, sans faire de flip
        Obstacles.degage(p.x, p.z, .35, (nx, nz, pr) => { p.x += nx * pr; p.z += nz * pr; const q = p.vx * nx + p.vz * nz; if (q < 0) { p.vx -= nx * q * 1.6; p.vz -= nz * q * 1.6; } });
        const q = Trajet.projette(p.x, p.z); p.s = q.s; p.lat = q.lat;
        if (p.y <= 0 && p.vy < 0) { // y tombe sur le côté, couché le long de la rue; s'il est dans la rue, y roule jusqu'au trottoir
          p.vol = false; p.aTerre = true; p.y = 0; p.vy = 0; p.couche = 0; p.roul = Math.sign(Math.sin(p.roul) || 1) * Math.PI / 2;
          const r = Trajet.point(p.s, p.lat); p.cap = r.cap + (Math.sin(p.cap - r.cap) >= 0 ? 1 : -1) * Math.PI / 2;
          p.cible = versTrottoir(p.s, p.lat, this.gens.filter((o) => o !== p && o.aTerre).map((o) => o.cible || o)); p.dansRue = !p.cible && Ville.sousRoues(p.s, p.lat).h <= .05;
          const c = p.cible || p; p.dFin = course ? Parcours.dernier(c.s, c.lat, 30) : null; // (30 m : jusqu'au passage du retour de l'autre bord de la rue, même couché loin sur le parvis)
        }
      } else if (p.aTerre) {
        if (p.cible) { const ds = p.cible.s - p.s, dl = p.cible.lat - p.lat, d = Math.hypot(ds, dl), k = Math.min(d, 2.6 * dt); if (d < .02) p.cible = null; else { p.s += (ds / d) * k; p.lat += (dl / d) * k; } const q = Trajet.point(p.s, p.lat); p.x = q.x; p.z = q.z; }
        p.couche += dt;
        if (course && p.dFin != null ? Parcours.passe(p.dFin, course.prog, course.coureurs) : p.couche > 4) { p.parti = true; p.g.visible = false; } // tout le monde l'a dépassé pour la dernière fois (hors course : au bout de 4 s)
      }
    }
    // hors course, on les remet au coin de l'église un bout de temps après (pendant une course, y reviennent juste à la prochaine)
    this.absent = this.gens.some((p) => p.parti) ? this.absent + dt : 0; if (!course && this.absent > 8) this.remets();
    this.colere = Math.max(0, this.colere - dt); this.cri = Math.max(0, this.cri - dt);
    this.place(dt);
    // la vieille : elle avance la marchette par petits coups pis traîne les pieds
    const W = this.vieille, ph = this.marche * 2.4, bouge = this.etat === "traverse" && this.colere <= 2.2 && !this.attend, bW = bouge && !W.vol && !W.aTerre;
    W.marchette.position.set(0, bW ? Math.max(0, Math.sin(ph)) * .025 : 0, bW ? Math.sin(ph) * .035 : 0); if (!W.vol && !W.aTerre) W.g.rotation.z = bW ? Math.sin(ph * .5) * .025 : 0;
    // le vieux : les roues tournent, les bras poussent les mains courantes (ou le poing en l'air)
    const V = this.vieux; V.tourne += (bouge && !V.vol && !V.aTerre ? this.v : 0) * dt / .3; for (const r of V.roues) r.rotation.x = V.tourne;
    const pousse = bouge ? (Math.sin(this.marche * 4.2) + 1) / 2 : .3;
    for (const b of V.bras) {
      if (b.sx < 0 && this.colere > 0) { const sec = Math.sin(temps * 18) * .18; b.ep.rotation.set(-2.75 + sec, 0, -.35 + sec * .5); b.cd.rotation.x = -.6; continue; } // le poing en l'air qui shake
      b.ep.rotation.set(entreG(.13, -.34, pousse), 0, b.sx * entreG(.277, .266, pousse)); b.cd.rotation.x = 0;
    }
  }
  // pour les chars, l'autobus pis les deux autres coureurs : on les voit pis on arrête (ou on passe à côté)
  // (en pause du côté est, celui d'en arrière est encore dans la rue : on attend encore pour lui)
  obstacles() {
    const r = [];
    for (const p of this.gens) {
      if (p.parti || p.vol || p.dansRue) continue;
      if (p.aTerre) { r.push({ x: p.x, z: p.z, s: p.s, lat: p.lat, demi: .55, L: 1.4, long: .7, rayon: .65, vx: 0, vz: 0, vieux: true, traverse: false, couche: true }); continue; }
      r.push({ x: p.cx, z: p.cz, s: p.s, lat: p.lat, demi: .55, L: 1.1, long: .55, rayon: .55, vx: p.vx, vz: p.vz, vieux: true, traverse: this.etat === "traverse" || (this.etat === "pause" && Math.abs(p.lat) < 5.2) });
    }
    return r;
  }
  // le kart leur rentre dedans : y revolent comme le monde des trottoirs (doucement, y bougent pas pis c'est le kart qui rebondit), pis y nous engueulent
  heurte(kart, evenement, parle) {
    const fx = Math.sin(kart.cap), fz = Math.cos(kart.cap), v = Math.hypot(kart.vx, kart.vz);
    for (const p of this.debout()) {
      const ddk = Math.hypot(kart.x - p.cx, kart.z - p.cz);
      if (ddk < 4.2 && v > 6 && this.cri <= 0 && this.etat !== "attend") { this.cri = 7; parle(Math.random() < .5 ? this.vieille : this.vieux, "vieuxPasse", kart.sorte); } // on passe trop vite trop proche
      if (ddk > 2.5) continue;
      for (const d of [.42, -.42]) {
        const kx = kart.x + fx * d, kz = kart.z + fz * d, dx = kx - p.cx, dz = kz - p.cz, dd = Math.hypot(dx, dz), r = .58 + p.r;
        if (dd >= r || dd < 1e-4) continue;
        if (v > 1.6 && kart.y < .8) { // pour vrai : y revole
          const k = Math.min(1, v / 12), a = Math.atan2(kart.vx, kart.vz) + (Math.random() - .5) * .9;
          this.revole(p, Math.sin(a) * v * (.55 + .2 * k), Math.cos(a) * v * (.55 + .2 * k), v);
          kart.vx *= .55; kart.vz *= .55; kart.vpompe -= 1.2; evenement("pieton", v); this.colere = 3.2; this.cri = 7; parle(this.vieille, "vieux", kart.sorte); parle(this.vieux, "vieux", kart.sorte); break;
        }
        const nx = dx / dd, nz = dz / dd; kart.x += nx * (r - dd); kart.z += nz * (r - dd);
        const vn = (kart.vx - p.vx) * nx + (kart.vz - p.vz) * nz;
        if (vn < 0) { kart.vx -= nx * vn * 1.5; kart.vz -= nz * vn * 1.5; kart.vx *= .75; kart.vz *= .75;
          if (vn < -1.2 && kart.temps - (kart.coup ?? -9) > .4) { kart.coup = kart.temps; kart.vpompe -= 1.2; evenement("mur", -vn); this.colere = 3.2; this.cri = 7; parle(this.vieille, "vieux", kart.sorte); parle(this.vieux, "vieux", kart.sorte); } }
      }
    }
  }
  // les deux autres coureurs passent pas au travers non plus
  pousse(coureurs) {
    for (const c of coureurs) { if (c.fini) continue; for (const p of this.debout()) { const dx = c.x - p.cx, dz = c.z - p.cz, dd = Math.hypot(dx, dz), r = (c.rayon || .6) + p.r; if (dd < r && dd > 1e-4) {
      if (c.v > 5) { const a = c.cap + (Math.random() - .5) * .9; this.revole(p, Math.sin(a) * c.v * .6, Math.cos(a) * c.v * .6, c.v); c.v *= .45; this.colere = 3.2; } // y revole
      else c.pousse(dx / dd, dz / dd, r - dd, p.vx, p.vz); } } }
  }
}
