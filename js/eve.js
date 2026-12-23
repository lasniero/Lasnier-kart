// Le kart d'Eve (la nièce d'Éric), d'après les deux images qu'Éric a fournies (déc. 2026) : rose, plein de fleurs, des hibiscus
// blancs, la couronne, le gros nœud en avant, les lumières mauves, les deux grandes cheminées chromées trouées, l'aileron, pis
// « Eve » en arrière. Même grandeur pis même poste de pilotage que le kart (le siège pis le volant à la même place). En attendant
// qu'Eve soit dedans, c'est Éric qui conduit.
function fabriqueKartEve(matEns) {
  const T = THREE;
  const uni = new T.MeshLambertMaterial({ vertexColors: true }), trait = new T.MeshBasicMaterial({ color: 0x1d1f38, side: T.BackSide });
  const maille = (f, ep, mat = uni) => { const g = new T.Group(), m = new T.Mesh(f.geometrie(true), mat); m.castShadow = true; g.add(m); if (ep) g.add(new T.Mesh(f.contour(ep), trait)); return g; };
  const rose = teinte("#ff2f96"), roseC = teinte("#ff6db9"), roseP = teinte("#ffa6d6"), roseF = teinte("#d81a7c"), N = teinte("#232430"), siege = teinte("#26272e"),
    siegeH = teinte("#3a3b44"), chrome = teinte("#c9d1dd"), chromeF = teinte("#8f98a8"), noir = teinte("#141418"), pneu = teinte("#1c1c21"), argent = teinte("#d0d6df"),
    blanc = teinte("#ffffff"), vitre = teinte("#9fb4c8");

  // les dessins : hibiscus, couronne, petite fleur, pis « Eve » (pas à l'envers)
  const [cd, g] = toile(512, 512);
  const hibiscus = (cx, cy, r) => {
    g.save(); g.translate(cx, cy);
    for (let i = 0; i < 5; i++) {
      g.save(); g.rotate((i / 5) * TAU - Math.PI / 2);
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-r * .62, -r * .25, -r * .62, -r * 1.02, 0, -r * .96); g.bezierCurveTo(r * .62, -r * 1.02, r * .62, -r * .25, 0, 0);
      g.fillStyle = "#fff4fa"; g.fill(); g.lineWidth = r * .035; g.strokeStyle = "#ffb8dc"; g.stroke();
      g.strokeStyle = "#ffc9e5"; g.lineWidth = r * .02; for (const a of [-.25, 0, .25]) { g.beginPath(); g.moveTo(0, -r * .15); g.quadraticCurveTo(a * r * .5, -r * .5, a * r * .9, -r * .82); g.stroke(); }
      g.restore();
    }
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, r * .32); gr.addColorStop(0, "#e0187a"); gr.addColorStop(1, "rgba(255,120,190,0)"); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r * .32, 0, TAU); g.fill();
    g.strokeStyle = "#ffffff"; g.lineWidth = r * .045; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * .12, -r * .3, r * .05, -r * .5); g.stroke();
    g.fillStyle = "#ffd23f"; g.beginPath(); g.arc(r * .05, -r * .52, r * .06, 0, TAU); g.fill();
    g.restore();
  };
  hibiscus(128, 128, 118);
  // la couronne (rose pâle, contour blanc)
  g.save(); g.translate(320, 70); g.lineJoin = "round";
  g.beginPath(); g.moveTo(-50, 34); g.lineTo(-56, -14); g.lineTo(-28, 8); g.lineTo(0, -34); g.lineTo(28, 8); g.lineTo(56, -14); g.lineTo(50, 34); g.closePath();
  g.lineWidth = 14; g.strokeStyle = "#ffffff"; g.stroke(); g.fillStyle = "#ffb0d8"; g.fill(); g.lineWidth = 3; g.strokeStyle = "#ff5fae"; g.stroke();
  g.fillStyle = "#ffffff"; for (const [x, y] of [[-56, -18], [0, -40], [56, -18]]) { g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); }
  g.fillStyle = "#ff5fae"; g.fillRect(-46, 18, 92, 7);
  g.restore();
  // une petite fleur blanche (sur les rétroviseurs pis les côtés)
  g.save(); g.translate(448, 64); g.fillStyle = "#ffffff";
  for (let i = 0; i < 5; i++) { g.save(); g.rotate((i / 5) * TAU); g.beginPath(); g.ellipse(0, -26, 15, 24, 0, 0, TAU); g.fill(); g.restore(); }
  g.fillStyle = "#ffd23f"; g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fill(); g.restore();
  // « Eve » : lettres attachées, roses avec un gros contour blanc (plus gros, déc. 2026 : qu'on le voie bien de la caméra)
  g.save(); g.translate(256, 388); g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.font = "bold italic 196px 'Snell Roundhand', 'Savoye LET', 'Brush Script MT', 'Segoe Script', 'Comic Sans MS', cursive";
  g.lineWidth = 34; g.strokeStyle = "#ffffff"; g.strokeText("Eve", 0, 0);
  g.lineWidth = 14; g.strokeStyle = "#ff2f96"; g.strokeText("Eve", 0, 0);
  g.fillStyle = "#ff58ad"; g.fillText("Eve", 0, 0);
  g.restore();
  const tDessins = textureDe(cd, false, 4), dessins = new T.MeshLambertMaterial({ map: tDessins, transparent: true, alphaTest: .35, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const UV = { hib: [0, 1 - 256 / 512, 256 / 512, 1], cour: [256 / 512, 1 - 128 / 512, 384 / 512, 1], fleur: [384 / 512, 1 - 128 / 512, 1, 1], eve: [0, 0, 1, .49] };

  const racine = new T.Group(); racine.rotation.order = "YXZ";
  const caisse = new T.Group(); racine.add(caisse);

  // ---------------------------------------------------------------- le kart
  const f = new Forge();
  f.bombe(0, .055, 0, .84, .045, 1.62, .02, N);                                          // plancher
  f.bombe(0, .2, .74, .64, .24, .6, .1, rose, { haut: roseC });                          // le nez
  f.bombe(0, .31, .66, .4, .1, .42, .05, roseC, { haut: roseP });                        // le capot bombé
  f.bombe(0, .1, 1.04, 1.2, .14, .22, .05, rose, { haut: roseC });                       // le pare-chocs avant
  for (const x of [-1, 1]) {
    f.bombe(x * .49, .2, -.015, .24, .26, .63, .08, rose, { haut: roseC, n: 2 });           // les pontons
    f.bombe(x * .49, .31, -.015, .18, .05, .57, .02, roseP);                                // le dessus des pontons
    f.bombe(x * .42, .1, 1.135, .23, .075, .035, .02, N);                                  // le tour des lumières mauves
    f.tige([x * .3, .12, .46], [x * .5, .12, .5], .018, 5, chromeF);                       // biellettes
    // les rétroviseurs : une tige rose, pis le miroir
    f.tige([x * .55, .32, .25], [x * .64, .5, .27], .014, 6, rose); f.bombe(x * .66, .52, .27, .11, .075, .035, .02, rose, { haut: roseC });
  }
  f.bombe(0, .34, -.72, .86, .36, .3, .08, rose, { haut: roseC });                       // le capot du moteur, en arrière
  f.bombe(0, .16, -.93, 1.3, .14, .16, .05, rose, { haut: roseC });                      // le pare-chocs arrière
  f.bombe(0, .33, -.873, .76, .33, .006, .02, roseP);                                    // la plaque du nom (plus grande, déc. 2026)
  f.bombe(0, .06, -.96, .9, .04, .14, .015, roseF);                                      // le diffuseur
  // l'aileron, sur deux pattes
  for (const x of [-1, 1]) { f.tige([x * .38, .48, -.78], [x * .38, .78, -.86], .022, 6, rose); f.bombe(x * .69, .77, -.88, .03, .15, .27, .01, rose); }
  f.bombe(0, .8, -.88, 1.36, .035, .25, .015, rose, { haut: roseC });
  // le siège noir de course, bordé de rose
  f.bombe(0, .12, -.24, .42, .12, .36, .05, siege, { haut: siegeH });
  f.empile(0, .3, -.36, 0, 1, 1, 1, -.32);
  f.bombe(0, .02, 0, .44, .56, .14, .06, siege, { haut: siegeH }); for (const x of [-1, 1]) f.bombe(x * .21, 0, .01, .06, .52, .17, .03, rose);
  f.bombe(0, .27, .005, .46, .06, .16, .03, rose);
  f.depile();
  f.tige([0, .16, .52], [0, .47, .21], .02, 6, N);                                       // colonne de direction
  caisse.add(maille(f, .013));

  // le chrome : les deux grandes cheminées trouées derrière le siège, pis les deux bouts d'échappement en arrière
  const ch = new Forge();
  for (const x of [-1, 1]) {
    ch.tige([x * .36, .28, -.5], [x * .36, 1.18, -.5], .052, 14, chrome);
    ch.tige([x * .36, 1.18, -.5], [x * .36, 1.26, -.5], .056, 14, noir);                  // le bout foncé
    for (const y of [.46, .66, 1.12]) ch.tige([x * .36, y, -.5], [x * .36, y + .018, -.5], .056, 14, chromeF); // les joints
    for (let k = 0; k < 4; k++) for (let a = 0; a < 7; a++) { const b = (a / 7) * TAU + k * .45, y = .78 + k * .095; ch.boule(x * .36 + Math.cos(b) * .05, y, -.5 + Math.sin(b) * .05, .013, .016, .013, noir, noir, 6, 4); } // les trous
    ch.tige([x * .1, .15, -.92], [x * .1, .15, -1.06], .062, 14, chrome); ch.boule(x * .1, .15, -1.062, .046, .046, .006, noir, noir, 10, 3);
  }
  caisse.add(maille(ch, .01));

  // la lumière : les phares mauves, la barre blanche en arrière, pis la lueur rose au bout des cheminées
  const lum = (c) => new T.MeshBasicMaterial({ color: c });
  const lf = new Forge(); for (const x of [-1, 1]) lf.bombe(x * .42, .1, 1.153, .19, .042, .012, .006, blanc); caisse.add(new T.Mesh(lf.geometrie(false), lum(0xc890ff)));
  const lb = new Forge(); lb.bombe(0, .2, -1.012, .62, .026, .01, .005, blanc); caisse.add(new T.Mesh(lb.geometrie(false), lum(0xfff0fa)));
  const lc = new Forge(); for (const x of [-1, 1]) { lc.tour(x * .36, 1.26, -.5, [[.057, 0], [.057, .032], [.044, .034]], 14, blanc); } caisse.add(new T.Mesh(lc.geometrie(false), lum(0xff5fd6)));

  // les dessins
  const d = new Forge(), pan = (x, y, z, ry, rx, w, h, uv) => { d.empile(x, y, z, ry, 1, 1, 1, rx); d.panneau(-w / 2, -h / 2, 0, w, h, blanc, uv); d.depile(); };
  pan(0, .367, .67, 0, -(Math.PI / 2 - .08), .36, .36, UV.hib);                             // le gros hibiscus sur le capot
  pan(0, .367, .46, 0, -(Math.PI / 2 - .08), .13, .065, UV.cour);                           // la couronne au-dessus
  for (const x of [-1, 1]) {
    pan(x * .613, .2, .1, x * Math.PI / 2, 0, .19, .19, UV.hib); pan(x * .613, .2, -.2, x * Math.PI / 2, 0, .12, .12, UV.hib); // sur les côtés
    pan(x * .66, .52, .288, 0, 0, .07, .07, UV.fleur);                                       // le dos des rétroviseurs
    pan(x * .41, .31, -.884, Math.PI, 0, .1, .1, UV.hib);                                     // en arrière, de chaque bord du nom
  }
  pan(0, .33, -.879, Math.PI, 0, .66, .31, UV.eve);                                          // « Eve », sur sa plaque rose pâle
  pan(0, .5, -.881, Math.PI, 0, .14, .07, UV.cour);                                          // la couronne au-dessus du nom
  d.empile(0, .3, -.36, 0, 1, 1, 1, -.32); d.panneau(-.07, .16, .072, .14, .07, blanc, UV.cour); d.depile(); // la couronne sur le siège (en avant)
  d.empile(0, .3, -.36, Math.PI, 1, 1, 1, .32); d.panneau(-.08, .1, .072, .16, .08, blanc, UV.cour); d.depile(); // pis en arrière du siège (c'est ça que la caméra voit)
  const dm = new T.Mesh(d.geometrie(true), dessins); caisse.add(dm);
  // le miroir des rétroviseurs
  const mi = new Forge(); for (const x of [-1, 1]) mi.bombe(x * .66, .52, .252, .085, .055, .01, .005, vitre); caisse.add(new T.Mesh(mi.geometrie(false), uni));

  // le gros nœud rose en avant
  const nd = new Forge();
  for (const x of [-1, 1]) { nd.empile(x * .075, .29, 1.05, 0, 1, 1, 1, 0, x * -.35); nd.boule(0, 0, 0, .075, .048, .03, rose, roseP, 10, 7); nd.depile(); nd.empile(x * .04, .22, 1.06, 0, 1, 1, 1, 0, x * .35); nd.bombe(0, 0, 0, .035, .09, .012, .006, rose); nd.depile(); }
  nd.boule(0, .285, 1.07, .032, .034, .026, roseF, rose, 8, 6);
  caisse.add(maille(nd, .008));

  // les fleurs : roses, marguerites, tulipes, petites fleurs mauves, pis des feuilles, le long des bords comme sur les images
  const fl = new Forge(); let graine = 7; const R = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);
  const couleurs = ["#d91e2b", "#ff5f9e", "#ff8a3d", "#ffb3cf", "#ff9e1f", "#e8265f"].map(teinte), tulipes = ["#ffd21f", "#e3263a", "#ff6fb0", "#9a5cff"].map(teinte);
  const vert = teinte("#3e9a3a"), vertF = teinte("#2c6e2a"), jauneC = teinte("#ffc515"), mauve = teinte("#8f5bff"), mauveC = teinte("#b996ff");
  // dos : de quel bord la fleur regarde (en haut, ou en arrière sur le capot du moteur)
  const fleur = (x, y, z, dos = "haut") => {
    const q = R(), j = () => (R() - .5) * .022, h = dos === "haut", e = (a, b) => (h ? [a, b, a] : [a, a, b]); x += j(); y += j() * .5; z += j();
    const o = (d) => (h ? [x, y + d, z] : [x, y, z - d]);
    if (q < .44) { const c = couleurs[Math.floor(R() * couleurs.length)]; fl.boule(x, y, z, .04, .036, .04, c, c, 7, 5); fl.boule(...o(.02), ...e(.02, .016), mele(c, N, .25), c, 6, 4); }
    else if (q < .68) { fl.boule(x, y, z, ...e(.046, .015), blanc, blanc, 9, 4); fl.boule(...o(.01), ...e(.016, .01), jauneC, jauneC, 6, 3); }
    else if (q < .86) { const c = tulipes[Math.floor(R() * tulipes.length)]; fl.boule(...o(.02), .026, h ? .046 : .026, h ? .026 : .046, c, c, 7, 5); }
    else { fl.boule(x, y, z, .022, .022, .022, mauve, mauveC, 6, 4); fl.boule(x + .03, y - .006, z + .014, .019, .019, .019, mauve, mauveC, 6, 4); }
    if (R() < .7) { const a = R() * TAU; fl.boule(x + Math.cos(a) * .045, y - .01, z + Math.sin(a) * .045, .036, .009, .018, vert, vertF, 6, 3); }
  };
  const guirlande = (pts, pas, dos) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.round(L / pas));
      for (let k = 0; k < n; k++) { const t = k / n; fleur(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, dos); }
    }
  };
  for (const x of [-1, 1]) {
    guirlande([[x * .3, .335, .44], [x * .29, .32, .78], [x * .2, .28, 1.0]], .05);      // le long du nez
    guirlande([[x * .6, .345, .3], [x * .6, .345, -.33]], .05);                            // sur les pontons
    guirlande([[x * .45, .2, -.89], [x * .45, .5, -.89]], .05, "arriere");              // de chaque bord du nom, en arrière
    for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU; fleur(x * .36 + Math.cos(a) * .075, .5 + (k % 2) * .04, -.5 + Math.sin(a) * .075); } // au pied des cheminées
  }
  guirlande([[-.6, .185, 1.06], [-.3, .185, 1.13], [.3, .185, 1.13], [.6, .185, 1.06]], .05); // le pare-chocs avant
  guirlande([[-.3, .345, .43], [.3, .345, .43]], .05);                                     // en avant du volant
  guirlande([[-.62, .83, -.79], [.62, .83, -.79]], .055);                                  // l'aileron
  guirlande([[-.44, .53, -.85], [.44, .53, -.85]], .05);                                   // le haut du capot arrière
  guirlande([[-.62, .245, -.985], [.62, .245, -.985]], .055);                              // le pare-chocs arrière
  caisse.add(maille(fl, 0));

  // le volant (noir), comme celui du kart
  const v = new Forge(), volant = new T.Group(); v.empile(0, 0, 0, 0, 1, 1, 1, Math.PI / 2);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, b = ((i + 1) / 14) * TAU; v.tige([Math.cos(a) * .14, 0, Math.sin(a) * .14], [Math.cos(b) * .14, 0, Math.sin(b) * .14], .022, 6, noir); } v.tige([-.14, 0, 0], [.14, 0, 0], .016, 5, rose); v.depile();
  volant.add(maille(v, .008)); volant.position.set(0, .5, .19); volant.rotation.order = "YXZ"; caisse.add(volant);

  // les roues : grosses gommes noires, jantes argent à cinq rayons (celles d'en arrière plus larges)
  const roues = [];
  for (const [x, z, r, l, av] of [[-.57, .5, .165, .17, 1], [.57, .5, .165, .17, 1], [-.64, -.55, .185, .27, 0], [.64, -.55, .185, .27, 0]]) {
    const w = new Forge(); w.roue(0, 0, 0, r, l, pneu, argent, 18); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; for (const s of [-1, 1]) w.boule(s * l * .41, Math.cos(a) * r * .38, Math.sin(a) * r * .38, .01, .03, .03, N, undefined, 5, 3); }
    const gg = new T.Group(), m = maille(w, .012); gg.add(m); gg.position.set(x, r, z); caisse.add(gg); roues.push({ g: gg, m, r, av });
  }

  // le pilote : Éric, en attendant Eve
  const eric = fabriqueEric(); caisse.add(eric.corps, eric.tete);
  return { racine, caisse, roues, volant, tete: eric.tete, corps: eric.corps };
}
