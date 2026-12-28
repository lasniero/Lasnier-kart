// Le bac du raton (déc. 2026), d'après les deux images qu'Éric a fournies : un raton laveur à lunettes fumées dans un bac de recyclage
// bleu (le logo blanc devant pis derrière), une canette rouge, une pelure de banane, une canette écrasée pis un sac noir dans le bac,
// le pare-buffle chromé, les phares jaunes, les catadioptres rayés rouge et blanc en avant, les gros pneus noirs; en arrière, les deux
// gros tuyaux chromés avec leurs flammes, les feux rouges, pis la plaque LASNIER avec la couronne. Même grandeur pis même largeur que
// les autres karts (le pilote est plus haut : il est assis dans le bac).
function fabriqueKartRaton(matEns) {
  const T = THREE;
  const uni = new T.MeshLambertMaterial({ vertexColors: true }), trait = new T.MeshBasicMaterial({ color: 0x1d1f38, side: T.BackSide });
  const maille = (f, ep, mat = uni) => { const g = new T.Group(), m = new T.Mesh(f.geometrie(true), mat); m.castShadow = true; g.add(m); if (ep) g.add(new T.Mesh(f.contour(ep), trait)); return g; };
  const bleu = teinte("#2a6fdc"), bleuC = teinte("#3d84e6"), bleuF = teinte("#2160c4"), dedans = teinte("#163f86"), chrome = teinte("#c9d1dd"), chromeF = teinte("#8f98a8"),
    noir = teinte("#141418"), pneu = teinte("#1b1b20"), jante = teinte("#2c2e34"), N = teinte("#232430"), blanc = teinte("#ffffff"),
    gris = teinte("#6f737b"), grisC = teinte("#979aa1"), grisF = teinte("#4f5259"), masque = teinte("#1e1f24"), museau = teinte("#f1f0ec"), rouge = teinte("#d8222e"),
    jaune = teinte("#ffd21a"), jauneF = teinte("#c9a312"), sac = teinte("#1a1b1f"), vertC = teinte("#2f9a45");

  // les dessins : le logo du recyclage (trois flèches blanches), les rayures rouge et blanc, la plaque LASNIER avec la couronne
  const [cd, g] = toile(512, 512);
  { g.save(); g.translate(128, 136); g.fillStyle = "#ffffff"; const r = 96, P = (k) => [r * Math.sin((k * TAU) / 3), -r * Math.cos((k * TAU) / 3)];
    for (let i = 0; i < 3; i++) { const a = P(i), b = P(i + 1), dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, nx = -uz, nz = ux, w = 15, at = (t, n) => [a[0] + dx * t + nx * n, a[1] + dz * t + nz * n];
      g.beginPath(); for (const [t, n] of [[.08, -w], [.6, -w], [.6, -w * 2.2], [.86, 0], [.6, w * 2.2], [.6, w], [.08, w]]) g.lineTo(...at(t, n)); g.closePath(); g.fill(); // la flèche
      g.beginPath(); for (const [t, n] of [[.08, -w], [.08, w], [.02, w * .4], [.02, -w * .4]]) g.lineTo(...at(t, n)); g.closePath(); g.fill(); } // le pli du coin
    g.restore(); }
  { g.save(); g.beginPath(); g.rect(256, 0, 128, 256); g.clip(); g.fillStyle = "#ffffff"; g.fillRect(256, 0, 128, 256); g.fillStyle = "#d8222e";
    for (let k = -8; k < 12; k++) { g.beginPath(); g.moveTo(256 + k * 36, 256); g.lineTo(256 + k * 36 + 18, 256); g.lineTo(256 + k * 36 + 18 + 256, 0); g.lineTo(256 + k * 36 + 256, 0); g.closePath(); g.fill(); }
    g.restore(); }
  { g.save(); g.translate(0, 320); g.fillStyle = "#2b2d34"; rond(g, 8, 8, 496, 176, 22); g.fill(); g.fillStyle = "#f7f2e4"; rond(g, 20, 20, 472, 152, 14); g.fill();
    g.fillStyle = "#1d1e22"; g.font = "bold 92px Arial, Helvetica, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("LASNIER", 256, 112);
    g.translate(256, 44); g.lineJoin = "round"; g.beginPath(); g.moveTo(-30, 18); g.lineTo(-34, -10); g.lineTo(-16, 4); g.lineTo(0, -20); g.lineTo(16, 4); g.lineTo(34, -10); g.lineTo(30, 18); g.closePath();
    g.fillStyle = "#e9b524"; g.fill(); g.lineWidth = 3; g.strokeStyle = "#8a5d0c"; g.stroke(); g.restore(); }
  const dessins = new T.MeshLambertMaterial({ map: textureDe(cd, false, 4), transparent: true, alphaTest: .35, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const UV = { recy: [0, 1 - 256 / 512, 256 / 512, 1], rayes: [256 / 512, 1 - 256 / 512, 384 / 512, 1], plaque: [0, 1 - 512 / 512, 1, 1 - 320 / 512] };

  const racine = new T.Group(); racine.rotation.order = "YXZ";
  const caisse = new T.Group(); racine.add(caisse);

  // ---------------------------------------------------------------- le bac : plus large en haut qu'en bas, ouvert, avec son rebord
  const f = new Forge(), Y0 = .22, Y1 = 1.0, CZ = -.05, b0 = [.46, .62], b1 = [.56, .72]; // demi-largeur pis demi-longueur, en bas pis en haut
  const coin = (k, y, dehors = 0) => { const [hx, hz] = y > .5 ? b1 : b0, sx = k === 0 || k === 3 ? -1 : 1, sz = k < 2 ? 1 : -1; return [sx * (hx + dehors), y, CZ + sz * (hz + dehors)]; };
  for (let k = 0; k < 4; k++) { const a0 = coin(k, Y0), a1 = coin((k + 1) % 4, Y0), c1 = coin((k + 1) % 4, Y1), c0 = coin(k, Y1);
    f.quad(a1, a0, c0, c1, [bleuF, bleuF, bleu, bleu]); f.quad(a0, a1, c1, c0, dedans); } // le dehors (dégradé), pis le dedans foncé
  f.quad(coin(0, Y0), coin(1, Y0), coin(2, Y0), coin(3, Y0), bleuF); // le fond
  f.bombe(0, .64, CZ, .96, .03, 1.28, .01, dedans); // le fond du dedans, où le raton est assis (on voit pas le fond du bac)
  for (const [x, z, w, d] of [[0, CZ + b1[1] + .02, b1[0] * 2 + .1, .09], [0, CZ - b1[1] - .02, b1[0] * 2 + .1, .09], [b1[0] + .02, CZ, .09, b1[1] * 2 + .1], [-b1[0] - .02, CZ, .09, b1[1] * 2 + .1]])
    f.bombe(x, Y1 + .02, z, w, .09, d, .03, bleuC, { haut: teinte("#4a8be6") }); // le rebord du couvercle
  for (const x of [-.3, .3]) f.bombe(x, Y1 - .16, CZ - b1[1] + .0, .2, .06, .05, .02, bleuF); // les poignées en arrière
  // le châssis en dessous, les essieux
  f.bombe(0, .14, -.02, .86, .08, 1.5, .02, N);
  for (const z of [.55, -.58]) f.tige([-.62, .2, z], [.62, .2, z], .03, 6, chromeF);
  // les phares jaunes en avant, dans leur boîtier noir, pis les catadioptres (le dessin des rayures va dessus)
  for (const x of [-1, 1]) { f.bombe(x * .34, .21, .74, .24, .14, .08, .02, noir); f.bombe(x * .46, .5, CZ + .7, .1, .36, .02, .005, blanc); }
  // les feux rouges en arrière
  for (const x of [-1, 1]) f.bombe(x * .38, .56, CZ - .69, .16, .12, .04, .015, noir);
  // la colonne de direction
  f.tige([0, .62, .52], [0, .96, .3], .022, 6, N);
  caisse.add(maille(f, .014));

  // le chrome : le pare-buffle en avant, le pare-chocs en arrière, les deux gros tuyaux d'échappement
  const ch = new Forge();
  ch.tige([-.56, .12, .86], [.56, .12, .86], .04, 10, chrome); ch.tige([-.4, .3, .84], [.4, .3, .84], .035, 10, chrome);
  for (const x of [-1, 1]) { ch.tige([x * .56, .12, .86], [x * .62, .14, .62], .04, 10, chrome); ch.tige([x * .4, .3, .84], [x * .56, .12, .86], .035, 10, chrome); ch.tige([x * .14, .12, .86], [x * .14, .3, .84], .03, 8, chrome); }
  ch.tige([-.54, .2, -.88], [.54, .2, -.88], .035, 10, chrome); ch.tige([-.3, .3, -.86], [.3, .3, -.86], .03, 8, chrome);
  for (const x of [-1, 1]) { ch.tige([x * .54, .2, -.88], [x * .6, .2, -.64], .035, 10, chrome); ch.tige([x * .3, .3, -.86], [x * .3, .2, -.88], .03, 8, chrome); }
  ch.bombe(0, .27, -.9, .38, .14, .02, .01, chromeF); // le support de la plaque
  for (const x of [-1, 1]) { // les tuyaux : du dessous du bac, en arrière, qui remontent vers l'extérieur
    ch.tige([x * .44, .24, -.62], [x * .56, .32, -.82], .06, 12, chrome); ch.tige([x * .56, .32, -.82], [x * .63, .66, -.92], .075, 12, chrome);
    ch.tige([x * .6, .5, -.875], [x * .62, .53, -.89], .081, 12, chromeF); ch.tige([x * .63, .66, -.92], [x * .635, .68, -.925], .079, 12, noir); }
  caisse.add(maille(ch, .01));
  // la lumière : les phares jaunes, les feux rouges, pis les flammes au bout des tuyaux
  const lum = (c) => new T.MeshBasicMaterial({ color: c });
  const lf = new Forge(); for (const x of [-1, 1]) lf.bombe(x * .34, .21, .782, .2, .1, .01, .005, blanc); caisse.add(new T.Mesh(lf.geometrie(false), lum(0xffc83a)));
  const lr = new Forge(); for (const x of [-1, 1]) lr.bombe(x * .38, .56, CZ - .712, .12, .085, .008, .004, blanc); caisse.add(new T.Mesh(lr.geometrie(false), lum(0xff2a2a)));
  const fl = new Forge(); for (const x of [-1, 1]) { fl.tour(x * .635, .69, -.93, [[.06, 0], [.075, .06], [.05, .16], [0, .26]], 10, blanc); } caisse.add(new T.Mesh(fl.geometrie(false), lum(0xff8a1e)));
  const fl2 = new Forge(); for (const x of [-1, 1]) { fl2.tour(x * .635, .7, -.93, [[.035, 0], [.045, .05], [.025, .12], [0, .17]], 8, blanc); } caisse.add(new T.Mesh(fl2.geometrie(false), lum(0xffe066)));

  // les dessins sur le bac : le logo devant pis derrière, les rayures en avant, la plaque LASNIER
  const d = new Forge(), pan = (x, y, z, ry, rx, w, h, uv) => { d.empile(x, y, z, ry, 1, 1, 1, rx); d.panneau(-w / 2, -h / 2, 0, w, h, blanc, uv); d.depile(); };
  const pente = Math.atan2(b1[1] - b0[1], Y1 - Y0); // le bac penche vers dehors
  pan(0, .6, CZ + (b0[1] + b1[1]) / 2 + .006, 0, -pente, .56, .56, UV.recy); pan(0, .6, CZ - (b0[1] + b1[1]) / 2 - .006, Math.PI, -pente, .56, .56, UV.recy);
  for (const x of [-1, 1]) pan(x * .46, .5, CZ + .7 + .012, 0, 0, .09, .34, UV.rayes);
  pan(0, .27, -.912, Math.PI, 0, .34, .117, UV.plaque);
  caisse.add(new T.Mesh(d.geometrie(true), dessins));

  // ce qu'il y a dans le bac : la canette rouge, la pelure de banane sur le bord, la canette écrasée, la canette verte, le sac noir
  const v = new Forge();
  v.empile(-.34, 1.02, .48, .3, 1, 1, 1, .35); v.cyl(0, -.1, 0, .065, .065, .2, 12, rouge); v.cyl(0, .1, 0, .06, .05, .02, 12, chrome); v.boite(-.05, -.02, .062, .05, .05, .066, blanc); v.depile();
  v.empile(.22, 1.0, .4, 1.1, 1, 1, 1, 1.45); v.cyl(0, -.07, 0, .06, .062, .14, 10, chrome); v.depile(); // la canette écrasée, couchée
  v.empile(-.36, 1.0, -.42, -.6, 1, 1, 1, 1.2); v.cyl(0, -.08, 0, .055, .058, .16, 10, vertC); v.depile();
  v.boule(.3, 1.08, -.38, .19, .2, .18, sac, teinte("#33353b"), 10, 8); v.boule(.3, 1.3, -.38, .045, .06, .045, sac, sac, 6, 4); for (const s of [-1, 1]) v.boule(.3 + s * .04, 1.35, -.38, .03, .045, .02, sac, sac, 5, 3); // le sac noir attaché
  for (const [x0, a] of [[-.02, .9], [.06, 1.3], [.13, 1.7]]) { const p0 = [.1 + x0 * .4, Y1 + .07, CZ + b1[1] + .03], p1 = [.1 + x0 + Math.cos(a) * .03, Y1 - .02, CZ + b1[1] + .1], p2 = [.1 + x0 * 1.6, Y1 - .2, CZ + b1[1] + .1];
    v.tige(p0, p1, .025, 5, jaune); v.tige(p1, p2, .022, 5, jaune); v.boule(...p2, .02, .02, .02, jauneF, jauneF, 4, 3); } // la pelure de banane qui pend par-dessus le bord
  v.boule(.1, Y1 + .09, CZ + b1[1] - .02, .07, .05, .07, jaune, jauneF, 7, 5);
  caisse.add(maille(v, .008));

  // le volant (noir)
  const w = new Forge(), volant = new T.Group(); w.empile(0, 0, 0, 0, 1, 1, 1, Math.PI / 2);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, b = ((i + 1) / 14) * TAU; w.tige([Math.cos(a) * .15, 0, Math.sin(a) * .15], [Math.cos(b) * .15, 0, Math.sin(b) * .15], .024, 6, noir); } w.tige([-.15, 0, 0], [.15, 0, 0], .018, 5, N); w.depile();
  volant.add(maille(w, .008)); volant.position.set(0, .98, .28); volant.rotation.order = "YXZ"; caisse.add(volant);

  // le raton : assis dans le bac, la fourrure grise, la face blanche avec son masque noir, les lunettes fumées, les mains noires, la queue rayée
  const c = new Forge(), corps = new T.Group();
  c.boule(0, .92, -.14, .26, .3, .22, gris, grisC, 12, 9); c.boule(0, .9, -.02, .17, .22, .12, grisC, museau, 10, 7); // le corps pis le ventre pâle
  // le bras gauche sur le volant, le bras droit levé : le pouce en l'air (comme sur l'image)
  c.tige([-.22, 1.08, -.12], [-.2, 1.0, .1], .055, 8, gris); c.tige([-.2, 1.0, .1], [-.12, .99, .24], .048, 8, gris); c.boule(-.1, .99, .26, .055, .05, .06, masque, masque, 8, 6);
  c.tige([.22, 1.08, -.12], [.3, 1.12, .06], .055, 8, gris); c.tige([.3, 1.12, .06], [.32, 1.34, .14], .048, 8, gris); c.boule(.32, 1.38, .15, .05, .055, .05, masque, masque, 8, 6); c.tige([.32, 1.4, .15], [.31, 1.48, .16], .02, 5, masque); // le pouce
  // la queue rayée, qui remonte en arrière dans le bac
  { const pts = [[.06, .8, -.34], [.14, .86, -.48], [.2, 1.0, -.56], [.22, 1.16, -.6], [.2, 1.3, -.6]]; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; for (let k = 0; k < 3; k++) { const t0 = k / 3, t1 = (k + 1) / 3, p = (t) => a.map((v, j) => v + (b[j] - v) * t); c.tige(p(t0), p(t1), .085 - i * .008, 9, (i * 3 + k) % 2 ? masque : grisC); } } c.boule(.2, 1.31, -.6, .06, .05, .06, masque, masque, 7, 5); }
  corps.add(maille(c, .01)); caisse.add(corps);
  const tete = new T.Group(), h = new Forge(); tete.position.set(0, 1.32, -.1); tete.rotation.order = "YXZ";
  h.boule(0, 0, 0, .19, .17, .18, gris, grisC, 14, 10); // la tête
  h.boule(0, -.04, .14, .1, .075, .1, museau, museau, 10, 7); h.boule(0, -.02, .23, .035, .028, .03, masque, masque, 7, 5); // le museau blanc pis le nez noir
  h.boule(0, -.09, .17, .06, .025, .04, teinte("#c2434f"), teinte("#e86c78"), 8, 5); // la bouche ouverte (le sourire)
  h.boule(0, .03, .1, .17, .055, .1, masque, masque, 12, 6); // le masque noir
  for (const s of [-1, 1]) { h.boule(s * .1, .09, .12, .05, .028, .04, museau, museau, 7, 4); // les sourcils blancs
    h.boule(s * .13, .17, -.02, .055, .07, .03, gris, grisF, 7, 5); h.boule(s * .13, .17, -.005, .03, .045, .012, masque, masque, 6, 4); // les oreilles
    h.boite(s * .015 + (s > 0 ? 0 : -.1), -.005, .182, s * .015 + (s > 0 ? .1 : 0), .07, .2, noir); } // les verres fumés
  h.boite(-.017, .02, .19, .017, .045, .2, noir); for (const s of [-1, 1]) h.tige([s * .115, .04, .19], [s * .17, .05, .02], .009, 4, noir); // le pont pis les branches des lunettes
  tete.add(maille(h, .01)); caisse.add(tete);

  // les roues : gros pneus noirs à crampons, jantes foncées (celles d'en arrière plus larges)
  const roues = [];
  for (const [x, z, r, l, av] of [[-.62, .55, .2, .22, 1], [.62, .55, .2, .22, 1], [-.635, -.58, .22, .28, 0], [.635, -.58, .22, .28, 0]]) {
    const q = new Forge(); q.roue(0, 0, 0, r, l, pneu, jante, 18);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; q.boite(-l * .48, Math.cos(a) * r - .012, Math.sin(a) * r - .03, l * .48, Math.cos(a) * r + .012, Math.sin(a) * r + .03, pneu); } // les crampons
    const gg = new T.Group(), m = maille(q, .012); gg.add(m); gg.position.set(x, r, z); caisse.add(gg); roues.push({ g: gg, m, r, av });
  }
  return { racine, caisse, roues, volant, tete, corps };
}
