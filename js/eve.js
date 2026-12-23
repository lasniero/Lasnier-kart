// Le kart d'Eve (la nièce d'Éric), d'après les deux images qu'Éric a fournies (déc. 2026) : rose, plein de fleurs, des hibiscus
// blancs, la couronne, le gros nœud en avant, les lumières mauves, les deux grandes cheminées chromées trouées, l'aileron, pis
// « Eve » en arrière. Même grandeur pis même poste de pilotage que le kart (le siège pis le volant à la même place). En attendant
// la face d'Eve (ça prend l'OK de ses parents), c'est elle, mais avec son casque fermé, la visière baissée : on voit pas de visage.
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
  // « Eve » : lettres attachées, roses avec un gros contour blanc
  g.save(); g.translate(256, 380); g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.font = "bold italic 150px 'Snell Roundhand', 'Savoye LET', 'Brush Script MT', 'Segoe Script', 'Comic Sans MS', cursive";
  g.lineWidth = 30; g.strokeStyle = "#ffffff"; g.strokeText("Eve", 0, 0);
  g.lineWidth = 12; g.strokeStyle = "#ff2f96"; g.strokeText("Eve", 0, 0);
  g.fillStyle = "#ff58ad"; g.fillText("Eve", 0, 0);
  g.restore();
  const tDessins = textureDe(cd, false, 4), dessins = new T.MeshLambertMaterial({ map: tDessins, transparent: true, alphaTest: .35, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const UV = { hib: [0, 1 - 256 / 512, 256 / 512, 1], cour: [256 / 512, 1 - 128 / 512, 384 / 512, 1], fleur: [384 / 512, 1 - 128 / 512, 1, 1], eve: [0, .0625, 1, .49] };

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
  f.bombe(0, .31, -.873, .62, .25, .006, .02, roseP);                                    // la plaque du nom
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
    pan(x * .33, .3, -.871, Math.PI, 0, .12, .12, UV.hib);                                    // en arrière, de chaque bord du nom
  }
  pan(0, .31, -.879, Math.PI, 0, .56, .24, UV.eve);                                          // « Eve », sur sa plaque rose pâle
  pan(0, .462, -.872, Math.PI, 0, .14, .07, UV.cour);                                        // la couronne au-dessus du nom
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

  // la pilote : Eve, casquée (voir fabriquePiloteEve)
  const pi = fabriquePiloteEve(); caisse.add(pi.corps, pi.tete);
  return { racine, caisse, roues, volant, tete: pi.tete, corps: pi.corps };
}

// Eve au volant, en attendant sa vraie face : casque intégral rose avec une bande blanche, la visière foncée baissée (aucun visage),
// combinaison de course rose avec des bandes blanches, gants pis souliers blancs. Même place pis même pose qu'Éric dans le kart
// (assise, accotée sur le dossier, les deux mains sur le volant). Repère de la caisse; la tête pivote au haut du cou.
function fabriquePiloteEve() {
  const T = THREE;
  const rose = teinte("#ff3d9a"), roseC = teinte("#ff7fbe"), roseF = teinte("#c71d6f"), blanc = teinte("#ffffff"), gris = teinte("#d8d9e2"), noir = teinte("#23252f"), joint = teinte("#3b3e4b");
  const uni = new T.MeshLambertMaterial({ vertexColors: true }), trait = new T.MeshBasicMaterial({ color: 0x1d1f38, side: T.BackSide });
  const maille = (f, ep) => { const g = new T.Group(), m = new T.Mesh(f.geometrie(false), uni); m.castShadow = true; g.add(m); if (ep) g.add(new T.Mesh(f.contour(ep), trait)); return g; };

  // ---------------------------------------------------------------- le corps, assis
  const P0 = [0, .22, -.15], PENCHE = -.24, u = new Forge();
  u.empile(P0[0], P0[1], P0[2], 0, 1, 1, 1, PENCHE);
  u.bombe(0, .14, 0, .32, .27, .21, .09, rose, { haut: roseC });                // le ventre
  u.bombe(0, .36, 0, .37, .28, .22, .09, rose, { haut: roseC });                // la poitrine pis les épaules
  u.bombe(0, .31, .004, .375, .05, .225, .02, blanc);                          // la bande blanche autour de la poitrine
  u.bombe(0, .08, .004, .33, .045, .215, .02, noir);                           // la ceinture
  u.tour(0, .49, .004, [[.075, 0], [.072, .05], [.066, .07]], 16, noir);       // le collet monté (le cou paraît pas)
  u.depile();
  for (const x of [-1, 1]) {
    const S = [x * .178, .672, -.262], E = [x * .245, .5, -.08], W = [x * .147, .5, .152], M = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    u.boule(S[0], S[1], S[2], .055, .056, .06, rose, roseC, 10, 7);           // l'épaule
    u.tige(S, E, .047, 10, rose); u.boule(E[0], E[1], E[2], .046, .046, .046, rose, rose, 8, 6); // le bras pis le coude
    u.tige(E, M(E, W, .78), .041, 9, rose);                                    // l'avant-bras
    u.tige(M(E, W, .5), M(E, W, .62), .044, 9, blanc);                         // la bande blanche
    u.tige(M(E, W, .74), W, .038, 9, blanc);                                   // le poignet du gant
    u.boule(x * .139, .5, .178, .037, .047, .053, blanc, gris, 8, 6);         // le gant sur le volant
    // les jambes : la combinaison jusqu'aux chevilles, une bande blanche sur le côté, souliers blancs sur les pédales
    const H = [x * .095, .245, -.12], K = [x * .155, .41, .15], A = [x * .13, .18, .44];
    u.tige(H, K, .07, 10, rose); u.boule(K[0], K[1], K[2], .066, .064, .068, roseC, roseC, 9, 6); u.tige(K, A, .054, 9, rose);
    u.tige([H[0] + x * .068, H[1] + .01, H[2]], [K[0] + x * .062, K[1], K[2]], .012, 5, blanc);
    u.bombe(x * .125, .135, .5, .095, .09, .26, .04, blanc, { haut: blanc });
    u.bombe(x * .125, .095, .5, .1, .022, .27, .01, gris);                    // la semelle
  }
  u.bombe(0, .23, -.18, .34, .16, .29, .07, rose);                             // le bassin sur le siège
  const corps = new T.Group(); corps.add(maille(u, .01));

  // ---------------------------------------------------------------- le casque (pivot au haut du cou, comme la tête d'Éric)
  const tete = new T.Group(); tete.position.set(0, .793, -.27);
  const C = [0, .083, .018], R = [.131, .146, .152];
  // une nappe d'œuf (de a0 à a1 en hauteur, de b0 à b1 autour; b = π/2, c'est en avant), colorée point par point
  const nappe = (f, k, a0, a1, b0, b1, n, m, couleur) => {
    const i0 = f.P.length / 3, W = n + 1;
    for (let j = 0; j <= m; j++) {
      const a = a0 + ((a1 - a0) * j) / m, y = Math.sin(a), q = Math.cos(a);
      for (let i = 0; i <= n; i++) { const b = b0 + ((b1 - b0) * i) / n, x = q * Math.cos(b), z = q * Math.sin(b); f.s(C[0] + x * R[0] * k, C[1] + y * R[1] * k, C[2] + z * R[2] * k, x / R[0], y / R[1], z / R[2], couleur(x, y, z), i / n, j / m); }
    }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = i0 + j * W + i; f.I.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); }
  };
  const VA0 = -.2, VA1 = .4, VB = 1.02; // la visière : de 11° sous les yeux à 23° au-dessus, 58° de chaque bord du devant
  const dansVisiere = (x, y, z, marge) => { const a = Math.asin(Math.max(-1, Math.min(1, y))), b = Math.atan2(z, x); return z > 0 && a > VA0 - marge && a < VA1 + marge && Math.abs(b - Math.PI / 2) < VB + marge; };
  const coque = new Forge();
  nappe(coque, 1, -1.05, Math.PI / 2, 0, TAU, 40, 26, (x, y, z) => {
    if (dansVisiere(x, y, z, .07)) return joint;                                // le joint caoutchouc autour de la visière
    if (Math.abs(x) < .085 && y > -.2 && !(z > 0 && y < .62)) return blanc;     // la bande blanche, du front jusqu'à la nuque
    if (z > .55 && y < -.3) return mele(roseF, rose, .35);                      // la mentonnière
    return mele(rose, roseC, Math.max(0, y) * .7);
  });
  coque.cyl(C[0], C[1] - R[1] * .87 - .004, C[2], R[0] * .5, R[0] * .5, .006, 14, noir); // le dessous (le trou pour la tête, foncé)
  for (const x of [-1, 1]) coque.boule(C[0] + x * R[0] * .99, C[1] + .005, C[2] + .025, .012, .022, .022, gris, gris, 8, 6); // les pivots de la visière
  tete.add(maille(coque, .006));
  const vi = new Forge();
  nappe(vi, 1.03, VA0, VA1, Math.PI / 2 - VB, Math.PI / 2 + VB, 26, 9, (x, y, z) => {
    const reflet = Math.exp(-(((x * .8 + y * 1.6 - .38) / .16) ** 2)) * .55 + Math.max(0, y) * .25; // un reflet en diagonale, plus pâle en haut
    return mele(teinte("#141824"), teinte("#7d8fb3"), Math.min(.75, reflet));
  });
  const visiere = new T.Mesh(vi.geometrie(false), new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); tete.add(visiere);
  return { corps, tete };
}
