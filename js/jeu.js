"use strict";
// Le jeu : écrans, boutons tactiles, caméra, déroulement de la course.

const Jeu = (() => {
  const $ = (id) => document.getElementById(id), montre = (id, v) => $(id).classList.toggle("cache", !v);
  let PAS = 1 / 90;
  const cmd = { gaz: false, frein: false, gauche: false, droite: false }, vide = { gaz: false, frein: false, gauche: false, droite: false };
  let rendu, scene, camera, soleil, ambiance, ville, kart, bus, pompier, pietons, cones, bouffees, confettis, mangeux, vieux;
  let feux, trafic, travers, ruelle, police, autoArret, velos, coureurs = [], progK = Parcours.nouveau(), arrives = [], rang = 1, rangVu = 0, tete = { i: 0, s: 0, v: 0 };
  // le décompte : la toune de départ (2 s), pis 3, 2, 1 (une seconde chaque), pis GO! (Son.depart joue pareil)
  const DECOMPTE = 5;
  let MODS = {}, choix = "kart", boucane = null, fumeeT = 0, echappement = null;
  try { const m = localStorage.getItem("monk-monture"); if (ORDRE_MONTURES.includes(m)) choix = m; } catch (e) { /* pas grave */ }
  let etat = "titre", temps = 0, chrono = 0, compte = 0, reste = 0, dernier = 0, record = null, secousse = 0, camCap = 0, camDist = 5, legende = 0, finDepuis = 0, plan = -1, planT = 0, vitesseVue = -1, zone30 = false, poussiere = 0, pogne = 0, klaxons = 0, test = false, survolT = 0, survolLieu = -1;
  try { record = parseFloat(localStorage.getItem("monk-record")) || null; } catch (e) { /* pas grave */ }

  // ------------------------------------------------------------------ mise en place
  function construit(progres) {
    rendu = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFShadowMap;
    $("scene").appendChild(rendu.domElement);
    envPolice(rendu); // ce qui se reflète dans la peinture des chars pis de la police (fait une fois)
    rendu.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); erreur("L'affichage 3D a planté. Recharge la page, ça va r'partir."); });
    scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xd3f0ff, 130, 500); camera = new THREE.PerspectiveCamera(60, 1, .12, 1400);
    ambiance = new THREE.HemisphereLight(0xffffff, 0xb9a6d0, .74); scene.add(ambiance); soleil = new THREE.DirectionalLight(0xfff2d6, .6); soleil.castShadow = true; scene.add(soleil, soleil.target);
    Object.assign(soleil.shadow.camera, { left: -44, right: 44, top: 44, bottom: -44, near: 1, far: 300 }); soleil.shadow.mapSize.set(2048, 2048); soleil.shadow.bias = -.0006; soleil.shadow.normalBias = .05;
    ville = Ville.batir(scene, (p) => progres(.1 + p * .7));
    Obstacles.charge(Ville.murs, Ville.ronds);
    for (const m of ORDRE_MONTURES) { MODS[m] = fabriqueMonture(m, ville.mats.ens); scene.add(MODS[m].racine); }
    kart = new Kart(MODS[choix]); kart.joueur = true; // la police (pis les autres) savent que c'est nous
    ville.mats.ens.map.needsUpdate = true; // la plaque pis la fleur de lys viennent d'être ajoutées à la feuille
    bus = new Autobus(); scene.add(bus.racine);
    pompier = new Pompier(scene, ville.porte);
    pietons = new Pietons(scene, 118); cones = new Cones(scene, Ville.cones); bouffees = new Bouffees(scene); boucane = new Boucane(scene); echappement = new Echappement(scene); echappement.cam = camera; confettis = new Confettis(scene);
    feux = new Feux(scene, Ville.FEUX); trafic = new Trafic(scene); travers = new Travers(scene); ruelle = new CharRuelle(scene); police = new Police(scene, rendu); mangeux = new Mangeux(scene); vieux = new PetitsVieux(scene); autoArret = new AutoArret(scene); velos = new VelosBixi(scene);
    equipe(choix); police.bus = bus; bus.police = police; bus.feux = feux; bus.trafic = trafic; // l'autobus arrête au rouge de Jolicoeur, pis réapparaît jamais sur un char
    Object.assign(kart, { L: 1.95, demi: .72, long: 1 }); Object.assign(bus, { L: BUS.L, demi: BUS.l / 2, long: BUS.L / 2 }); Object.assign(pompier, { L: 11.8, demi: 1.25, long: 6 }); Object.assign(police, { long: 2.55 });
    // les p'tits dessins sur la barre du trajet : l'église, le Green Stop, le parc
    for (const [id, d] of [["t-eglise", Parcours.dA(78.6)], ["t-stop", Parcours.dA(264.6)], ["t-parc", Parcours.cum[Parcours.ALLER + 1]]]) $(id).style.left = ((d / Parcours.total) * 100).toFixed(1) + "%";
    progres(.95); taille(); remets();
    // on prépare tout de suite les matériaux (l'auto de police est cachée au départ) pour pas que ça accroche quand elle arrive
    try { ville.arbresVus(camera.position); if (rendu.compile) rendu.compile(scene, camera); } catch (e) { /* tant pis, ça se fera au premier affichage */ }
  }
  // Ta monture, pis les quatre autres comme adversaires (déc. 2026 : les 5 dans la course, avec le raton). La grille : en avant, un à ta gauche pis
  // un à ta droite; le troisième en deuxième rangée, en arrière de celui de gauche (pas en arrière de toi : la caméra est là).
  function equipe(m) {
    choix = m; kart.prend(MODS[m]); MODS.kart.pilote(m === "kart" ? "eric" : "gars"); // Éric conduit le kart quand c'est lui qui joue avec
    for (const c of coureurs) if (c.pastille) c.pastille.remove();
    coureurs = RIVAUX.filter((x) => x !== m).map((x) => new Coureur(scene, x, MODS[x]));
    for (const k of ORDRE_MONTURES) MODS[k].racine.visible = true;
    coureurs[0].remets(-1.85, 0); coureurs[1].remets(2.0, 0); coureurs[2].remets(-1.85, -4.4); coureurs[3].remets(2.0, -4.4); // (le quatrième : en deuxième rangée, à droite)
    const piste = $("trajet"); for (const c of coureurs) { const e = document.createElement("i"); e.className = "rival"; e.style.background = c.p.couleur; piste.appendChild(e); c.pastille = e; }
    for (const b of document.querySelectorAll("#choix button")) b.setAttribute("aria-checked", String(b.dataset.m === m));
    if (kart.x !== undefined) kart.dessine(temps);
  }
  function choisit(m) { if (!ORDRE_MONTURES.includes(m) || etat !== "titre") return; equipe(m); try { localStorage.setItem("monk-monture", m); } catch (e) { /* pas grave */ } }
  // La caméra rentre jamais dans un char, l'auto de police, un autobus ou le camion (de l'intérieur, on voit au travers :
  // ça avait l'air transparent). Rend la fraction libre du segment kart → caméra (1 = rien dans le chemin).
  let vehiculesCam = [];
  function rayonRoulants(x0, z0, x1, z1) {
    let t = 1; const dx = x1 - x0, dz = z1 - z0;
    for (const o of vehiculesCam) {
      if (!o || o === kart || o.x == null || Math.hypot(o.x - x0, o.z - z0) > 16) continue;
      const c = Math.cos(o.cap || 0), sn = Math.sin(o.cap || 0), hL = (o.L ? o.L / 2 : o.long || 1) + .35, hD = (o.demi || o.rayon || .9) + .35, px = x0 - o.x, pz = z0 - o.z;
      let t0 = 0, t1 = 1, dedans = true;
      for (const [p, d, h] of [[px * sn + pz * c, dx * sn + dz * c, hL], [px * c - pz * sn, dx * c - dz * sn, hD]]) {
        if (Math.abs(d) < 1e-6) { if (Math.abs(p) > h) { dedans = false; break; } continue; }
        let a = (-h - p) / d, b = (h - p) / d; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) { dedans = false; break; }
      }
      if (dedans) t = Math.min(t, t0);
    }
    return t;
  }
  // Si la caméra est dans un véhicule (un coureur collé en arrière, un char qui passe), on la monte par-dessus : on voit jamais au travers.
  function hauteurDedans(x, z) {
    let h = 0;
    for (const o of vehiculesCam) {
      if (!o || o === kart || o.x == null) continue;
      const c = Math.cos(o.cap || 0), sn = Math.sin(o.cap || 0), px = x - o.x, pz = z - o.z, hL = (o.L ? o.L / 2 : o.long || 1) + .5, hD = (o.demi || o.rayon || .9) + .5;
      if (Math.abs(px * sn + pz * c) < hL && Math.abs(px * c - pz * sn) < hD) h = Math.max(h, (o.haut || (o.L > 8 ? 3.3 : 1.8)) + .55);
    }
    return h;
  }
  let camLeve = 0;
  function remets() { const g = Parcours.point(0, .1); kart.remets(g.s, g.lat, Parcours.cap(0)); camCap = kart.cap; camDist = 5; chrono = 0; secousse = 0; legende = 0; zone30 = false; bus.remets(); pompier.remets(); cones.remets(); pietons.remets(); progK = Parcours.nouveau(); arrives = []; rang = 1; rangVu = 0; tete = { i: 0, s: 0, v: 0 }; $("place").textContent = premier(1);
    if (feux) { feux.remets(); trafic.remets(); travers.remets(); ruelle.remets(); police.remets(); autoArret.remets(); velos.remets(); vieux.remets(); for (const c of coureurs) c.remets(); } confettis.arrete(); bulles.length = 0; for (const b of $("bulles").children) b.classList.add("cache"); montre("legende", false); }

  // ------------------------------------------------------------------ taille de l'écran et fluidité
  const ratios = [2, 1.7, 1.4, 1.15, 1, .85]; let cran = 0, L = 1, H = 1; const mesure = { t: 0, n: 0, avant: 0, fige: false };
  // La toile suit toujours la grandeur de l'écran (on vérifie à chaque image : l'iPhone avertit pas toujours quand on le tourne).
  function taille() {
    const e = $("scene"); L = Math.max(1, e.clientWidth); H = Math.max(1, e.clientHeight);
    while (cran < ratios.length - 1 && ratios[cran] > (window.devicePixelRatio || 1) + .05) cran++;
    rendu.setPixelRatio(Math.min(ratios[cran], window.devicePixelRatio || 1)); rendu.setSize(L, H, false); camera.aspect = L / H; camera.updateProjectionMatrix(); placeBoutons();
  }
  // Les karts des autres, loin de la caméra : la version légère (40 m, 36 m pour revenir).
  function detailMontures() { for (const k in MODS) { const M = MODS[k]; if (M.detail) M.detail(true); } } // les bolides toujours au complet, de proche comme de loin (déc. 2026, Éric : plus de version légère)
  const verifieTaille = () => { const e = $("scene"); if (e.clientWidth !== L || e.clientHeight !== H) taille(); };
  // Plein écran, là où le navigateur le permet (iPad, Android, ordi). Sur iPhone, voir « Ajouter à l'écran d'accueil ».
  const pleinPossible = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  const enPlein = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function pleinEcran(oui) {
    try {
      const d = document.documentElement;
      if (oui && !enPlein()) { const r = d.requestFullscreen ? d.requestFullscreen({ navigationUI: "hide" }) : d.webkitRequestFullscreen && d.webkitRequestFullscreen(); if (r && r.catch) r.catch(() => {}); }
      else if (!oui && enPlein()) { const r = (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (r && r.catch) r.catch(() => {}); }
    } catch (e) { /* refusé : on reste comme on est */ }
  }
  // Si l'appareil a d'la misère, on baisse la résolution un cran à la fois (et on revient si ça sert à rien).
  function fluidite(dt) {
    if (mesure.fige || dt > .2) return; mesure.t += dt; if (++mesure.n < 100) return; const m = mesure.t / mesure.n; mesure.t = mesure.n = 0;
    if (mesure.avant && m > mesure.avant * .88) { cran = Math.max(0, cran - 1); mesure.fige = true; taille(); return; }
    // Ne pas sacrifier la netteté pour 120 si le navigateur livre déjà 60 à vide.
    const seuil=cadence.cible===120 && sansScene>85 ? Math.min(102,sansScene*.85) : 48;
    mesure.avant = 0;
    if (m > 1 / seuil && cran < ratios.length - 1) { mesure.avant = m; cran++; taille(); }
  }

  // ------------------------------------------------------------------ les quatre boutons (multi-doigts, pis on peut glisser d'un à l'autre)
  const doigts = new Map(), boutons = []; let zoneB = [];
  function placeBoutons() { zoneB = boutons.map((b) => { const r = b.el.getBoundingClientRect(); return { b, x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; }); }
  function litDoigts() {
    for (const k in cmd) cmd[k] = false;
    for (const d of doigts.values()) { let mieux = null, q = 1.42; for (const z of zoneB) { const e = Math.hypot(d.x - z.x, d.y - z.y) / z.r; if (e < q) { q = e; mieux = z; } } if (mieux) cmd[mieux.b.nom] = true; }
    for (const b of boutons) b.el.classList.toggle("pese", cmd[b.nom]);
  }
  function brancheBoutons() {
    for (const b of document.querySelectorAll("#choix button")) b.addEventListener("click", () => { Son.demarre(); choisit(b.dataset.m); Son.joue("pouet"); });
    for (const nom of ["gauche", "droite", "frein", "gaz"]) boutons.push({ nom, el: $("b-" + nom) });
    const m = $("manettes"), bouge = (e) => { if (doigts.has(e.pointerId)) { doigts.set(e.pointerId, { x: e.clientX, y: e.clientY }); litDoigts(); } }, leve = (e) => { doigts.delete(e.pointerId); litDoigts(); };
    m.addEventListener("pointerdown", (e) => { e.preventDefault(); Son.demarre(); placeBoutons(); doigts.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { m.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } litDoigts(); });
    m.addEventListener("pointermove", bouge); for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) m.addEventListener(t, leve);
    for (const t of ["touchstart", "touchmove", "touchend"]) m.addEventListener(t, (e) => { e.preventDefault(); if (t === "touchend") Son.demarre(); }, { passive: false });
    for (const t of ["contextmenu", "gesturestart", "dblclick", "selectstart"]) document.addEventListener(t, (e) => e.preventDefault());
    const lache = () => { doigts.clear(); litDoigts(); }; window.addEventListener("blur", lache); document.addEventListener("visibilitychange", () => { lache(); dernier = 0; if(sonde) sonde=mesureSansScene(); compteur?.pause(); Son.pause(document.hidden); });
    window.addEventListener("resize", () => { taille(); setTimeout(verifieTaille, 300); });
    if (window.ResizeObserver) new ResizeObserver(verifieTaille).observe($("scene"));
    for (const t of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(t, () => { $("b-plein").classList.toggle("dedans", enPlein()); setTimeout(verifieTaille, 100); });
    if (!pleinPossible()) $("b-plein").classList.add("cache");
    const clic = (id, f) => $(id).addEventListener("click", (e) => { e.preventDefault(); Son.demarre(); f(); });
    const select=$("cadence");
    if (select) {
      try { select.value=localStorage.getItem("monk-cadence") || "auto"; } catch {}
      if (!select.value || select.value==="test") select.value="auto";
      let precedent=select.value;
      cadence.regle(select.value);
      select.addEventListener("change",()=>{
        if(select.value==="test"){
          select.value=precedent;
          sonde=mesureSansScene();
          afficheSonde("Test · 2 s…");
          return;
        }
        Object.assign(mesure,{fige:false,t:0,n:0,avant:0});
        precedent=select.value;
        cadence.regle(select.value);
        try { localStorage.setItem("monk-cadence",select.value); } catch {}
      });
    }
    const fps=$("b-fps");
    fps?.addEventListener("click", () => {
      if(sonde) return;
      suiviFPS=!suiviFPS;
      fps.setAttribute("aria-pressed",String(suiviFPS));
      fps.textContent=suiviFPS ? "FPS en direct ✓" : "FPS en direct";
    });
    clic("b-passer", finSurvol);
    clic("b-partir", depart); clic("b-encore", depart); clic("b-recommence", depart); clic("b-rouler", () => { montre("fin", false); montre("manettes", true); montre("hud", true); $("hud").classList.add("libre"); compteur=suiviFPS ? compteurFPS() : null; $("fps").hidden=!compteur; etat = "libre"; confettis.arrete(); placeBoutons(); });
    clic("b-son", () => { Son.silence(!Son.muet); sonVu(); }); sonVu();
    clic("b-plein", () => pleinEcran(!enPlein()));
  }
  function sonVu() { $("b-son").classList.toggle("muet", Son.muet); $("b-son").setAttribute("aria-label", Son.muet ? "Remettre le son" : "Couper le son"); }

  // ------------------------------------------------------------------ déroulement
  function depart() {
    if (pleinPossible() && matchMedia("(pointer: coarse)").matches) pleinEcran(true);
    Son.demarre(); Son.reveilleVoix(); Son.musique(false); remets(); montre("titre", false); montre("fin", false); $("hud").classList.remove("libre"); document.body.classList.add("course"); placeBoutons(); ecrisChrono();
    debutSurvol(); // le survol de la piste, pis le décompte après (ou tout de suite si on passe)
  }
  function arrivee() {
    if ($("bilan-fps")) {
      $("bilan-fps").hidden=!compteur;
      $("bilan-fps").textContent=compteur?.bilan() || "";
    }
    if ($("fps")) $("fps").hidden=true;
    compteur=null;
    etat = "fini"; finDepuis = 0; klaxons = 0; ecrisChrono(); Son.joue("bravo"); Son.musique(false); confettis.lance(kart.x, kart.z); montre("manettes", false); doigts.clear(); litDoigts();
    const neuf = !record || chrono < record; if (neuf) { record = chrono; try { localStorage.setItem("monk-record", String(chrono)); } catch (e) { /* pas grave */ } }
    rang = 1 + arrives.length; const fille = choix === "eve"; // au féminin quand c'est Eve
    $("f-titre").textContent = rang === 1 ? (fille ? "T'as gagné, ma chum!" : "T'as gagné, mon chum!") : rang === 2 ? "Deuxième. Pas pire!" : rang === 3 ? "Troisième... ayoye." : rang === 4 ? "Quatrième... pas fort." : fille ? "Cinquième... la dernière, esti." : "Cinquième... le dernier, esti.";
    $("f-temps").textContent = premier(rang) + " · " + joli(chrono); $("f-record").textContent = neuf ? "Nouveau record!" : "Ton record : " + joli(record);
    const eu = { vieux: "Le vieux t'a eu, tabarnak!", hipster: "Le hipster t'a eu avec son bikexi!", kart: "Le gars en kart t'a eu, tabarnak!", eve: "Eve t'a eu avec son kart rose, tabarnak!", raton: "Le raton laveur t'a eu, tabarnak!" };
    const devant = arrives.slice(0, rang - 1).map((c) => c.p.qui), liste = devant.length > 1 ? devant.slice(0, -1).join(", ") + " pis " + devant[devant.length - 1] : devant[0];
    $("f-mot").textContent = rang >= 3 ? (fille ? "Battue par " : "Battu par ") + liste + ". Esti." : rang === 2 ? (fille ? eu[arrives[0].sorte].replace("t'a eu", "t'a eue") : eu[arrives[0].sorte]) : chrono < 78 ? "T'as-tu pogné un ticket, toé?" : chrono < 88 ? "Pas pire pantoute!" : "Tranquille, la famille.";
  }
  const premier = (r) => (r === 1 ? (choix === "eve" ? "1re" : "1er") : r + "e"); // 1re pour Eve
  const joli = (t) => { const m = Math.floor(t / 60), s = t - m * 60; return (m ? m + ":" + (s < 10 ? "0" : "") : "") + s.toFixed(2).replace(".", ",") + (m ? "" : " s"); };
  function ecrisChrono() { const m = Math.floor(chrono / 60), s = chrono - m * 60; $("chrono").textContent = m + ":" + (s < 10 ? "0" : "") + s.toFixed(1).replace(".", ","); }

  // Les coins à remarquer
  const PA = Parcours, REPERES = [[6, "Parc Émery-Sauvé", "Sors du parc, pis à gauche sur Denonville!"], [PA.cum[3] + 8, "Rue Denonville", "Sens unique : watche le dos d'âne!"],
    [PA.cum[4] - 6, "Passage Albert-Millaire", "Tout drette dans l'passage!"], [PA.cum[PA.ALLER] - 2, "Boulevard Monk", "À gauche, vers le sud!"], [PA.dA(18.6), "Jacques-Hertel", "Ville-Émard"],
    [PA.dA(78.6), "Notre-Dame-du-Perpétuel-Secours", "Asteure, c'est le Théâtre Paradoxe", "cloche"], [PA.dA(152.6), "Caserne 33", "Tasse-toé, les pompiers sortent!"], [PA.dA(264.6), "Le Green Stop", "Watche le graffiti dans' ruelle!"],
    [PA.dA(305.6), "Singh Horton", "Un p'tit café avec ça?"], [PA.dA(318.6), "Jolicoeur", "Watche le feu rouge!"], [PA.dA(426.6), "Monk Café", ""], [PA.dA(440.6), "Parc Garneau", "À gauche, pis à droite sur Briand!"],
    [PA.cum[PA.ALLER + 3] + 4, "Rue Briand", "Tout drette jusqu'à Springland!"], [PA.cum[PA.RETOUR - 2] + 2, "Rue Springland", "À droite, vers Monk!"], [PA.cum[PA.RETOUR] + 4, "Retour sur Monk", "Envoye, t'achèves!"],
    [PA.dR(318), "Singh Horton", "Les beignes roses, ça pressait!"], [PA.dR(-90), "Denonville", "L'arrivée est au coin!"]];
  let legendeT = 0; function ditLegende(a, b) { $("l-nom").textContent = a; $("l-mot").textContent = b; $("l-mot").classList.toggle("cache", !b); montre("legende", true); legendeT = 2.6; }

  // Bulles des piétons
  const SACRES = ["Esti de colisse!", "Tabarnak!", "Criss de malade!", "Décolisse!", "Sti de cave!", "Va chier!", "Trou d'cul!", "Fuck you!", "Mange d'la marde!", "Mon esti d'épais!", "Calvaire!", "Ciboire!", "Maudit chauffard!", "Viarge!", "Sacrament!", "Colisse de fou!", "Gros colon!", "Va donc chier!", "Tabarnak de malade!", "Criss de sans-dessein!", "Mange un char de marde!", "Ayoye, esti!", "T'es-tu malade, toé?!", "Maudit cave!"];
  const bulles = [], MOTS = { sacre: SACRES, peur: ["Heille!!", "Ayoye!", "Tabarnouche!", "Wô minute!", "C't'un trottoir, ça!", "Voyons donc!", "Es-tu malade, toé?", "Câline de bine!"], tasse: ["Tasse-toé d'là!", "C't'un trottoir, ça!", "Heille, l'smatte!", "Parke-toé ailleurs!"], passe: ["Enweye, champion!", "Y'est pressé, lui!", "C't'une zone 30!", "Belle machine!", "Salut mon chum!", "Ralentis donc!"],
    vieux: ["Maudite jeunesse!", "Mon esti de p'tit morveux!", "J'vas l'dire à ta mère!", "Y'a pus d'respect, colisse!", "Ma marchette, esti!", "Mon pacemaker!", "Ralentis, mon verrat!", "Dans mon temps, on marchait!"],
    vieuxPasse: ["Wô les moteurs!", "C't'un passage piéton!", "Ralentis, jeunesse!", "On traverse, là!", "Bande de fous!"], };
  let numBulle = 0;
  // Au féminin quand c'est Eve qui se fait parler (déc. 2026); le reste des phrases marche pareil pour un gars ou une fille.
  const FEM = { "Mon esti d'épais!": "Mon esti d'épaisse!", "Maudit chauffard!": "Maudite chauffarde!", "Colisse de fou!": "Colisse de folle!", "Gros colon!": "Grosse niaiseuse!", "Maudit cave!": "Maudite cave!",
    "Enweye, champion!": "Enweye, championne!", "Y'est pressé, lui!": "A'l est pressée, elle!", "Salut mon chum!": "Salut ma chum!", "Mon esti de p'tit morveux!": "Mon esti de p'tite morveuse!",
    "Ralentis, mon verrat!": "Ralentis, ma p'tite vlimeuse!", "Bande de fous!": "Espèce de folle!" };
  function parle(p, sorte, qui) { // qui : la monture de celui (ou celle) à qui on parle
    if (sorte === "peur") Son.joue("hop"); const M = MOTS[sorte]; let mot = M[(Math.random() * M.length) | 0]; if (qui === "eve") mot = FEM[mot] || mot;
    if (etat !== "course" && etat !== "libre" && etat !== "fini") return; if (bulles.length >= 3) { if (sorte !== "peur" && sorte !== "sacre") return; bulles.shift(); }
    const duree = sorte === "sacre" ? 2.1 : 1.7; bulles.push({ p, t: duree, t0: duree, mot, n: numBulle++ % 4 });
  }
  const vP = { v: null };
  function dessineBulles(dt) {
    const els = $("bulles").children, pris = new Set(); vP.v = vP.v || new THREE.Vector3();
    for (let i = bulles.length - 1; i >= 0; i--) { const b = bulles[i]; b.t -= dt; if (b.t <= 0) { bulles.splice(i, 1); continue; } const v = vP.v.set(b.p.x, b.p.yy + 2.15 * b.p.k, b.p.z).project(camera), el = els[b.n]; if (v.z > 1 || Math.abs(v.x) > 1.05 || pris.has(b.n)) continue; pris.add(b.n); if (el.textContent !== b.mot) el.textContent = b.mot; const w = Math.min(130, L * .2); el.style.transform = `translate(${borne((v.x * .5 + .5) * L, w * .6, L - w * .6).toFixed(1)}px,${Math.max(54, (.5 - v.y * .5) * H).toFixed(1)}px) translate(-50%,-100%) scale(${borne(Math.min((b.t0 - b.t) * 9, b.t * 8), 0, 1).toFixed(2)})`; el.classList.remove("cache"); }
    for (let i = 0; i < 4; i++) if (!pris.has(i)) els[i].classList.add("cache");
  }

  // Un char ou la 37 vient de frapper un coureur qui passait sur la rouge : le bang pis le klaxon (moins fort de loin), un nuage de
  // poussière pis de boucane à l'impact, le chauffeur qui sacre après le coureur, pis la caméra qui brasse si c'est proche de nous.
  function accident(c, o) {
    const d = Math.hypot(c.x - kart.x, c.z - kart.z);
    if (d < 70) { const k = borne(1.25 - d / 60, .25, 1); Son.joue("mur", 15 * k); Son.joue(o === travers.bus ? "corne" : "klaxon"); if (d < 18) secousse = Math.max(secousse, .16 * (1 - d / 18) + .04); }
    for (let i = 0; i < 9; i++) bouffees.souffle(c.x + (Math.random() - .5) * .8, .35, c.z + (Math.random() - .5) * .8, (Math.random() - .5) * 5, (Math.random() - .5) * 5, .26, i % 3 ? "#d9d4cc" : "#9a9690");
    if (d < 60) parle({ x: o.x, z: o.z, yy: .2, k: 1 }, "sacre", c.sorte);
  }
  function evenement(nom, v) {
    if (nom === "mur") { Son.joue("mur", v); secousse = Math.min(.5, v * .035); for (let i = 0; i < 4; i++) bouffees.souffle(kart.x + Math.sin(kart.cap) * .75, .3, kart.z + Math.cos(kart.cap) * .75, (Math.random() - .5) * 4, (Math.random() - .5) * 4, .22, "#ffffff"); } else if (nom === "klaxon") { if (etat !== "fini" || klaxons++ < 1) Son.joue("klaxon"); } else if (nom === "pompiers") { /* la sirène part toute seule */ } else if (nom === "pieton") { Son.joue("mur", v * .45); Son.joue("hop"); secousse = .18; } else if (nom === "velo") { Son.joue("mur", v * .55); Son.joue("cone"); secousse = .15; } else if (nom === "sacre") { parle({ x: v.x, z: v.z, yy: 0, k: 1, femme: v.femme }, "sacre", kart.sorte); } else if (nom === "police") { Son.joue("mur", 14); secousse = .5; ditLegende("Ayoye!", "La police t'a rentré dedans!"); } else { Son.joue(nom, v); if (nom === "nid") secousse = .12; }
  }

  // ------------------------------------------------------------------ le survol de la piste avant chaque course (style drone)
  // L'église en premier, Singh Horton, le Green Stop, Bicycles Eddy, pis on revient se planter face au kart avant de passer derrière
  // (de proche sur la face du pilote, déc. 2026 : « juste la fin, mets ma face de plus proche »).
  const SURVOL = [
    { de: [130, -18, 31, 107, 19, 15], a: [95, -12, 8, 107, 19, 12.5], d: 4.6, nom: "" },                              // l'église
    { de: [286, -5, 2.4, 300, 11, 2.8], a: [311, -5.5, 3.6, 322, 11, 2.6], d: 3.3, nom: "Singh Horton" },
    { de: [323, -2.2, 2.4, 313, -9.75, 1.3], a: [318.6, -3.0, 1.85, 312.95, -9.75, 1.3], d: 4.0, fov: 30, nom: "Green Stop" }, // on zoome sur le couple qui mange dans l'entrée
    { de: [515, -3.2, 2.2, 523, 11, 2], a: [531, -2.4, 2.9, 539, 11, 1.8], d: 3.4, nom: "Bicycles Eddy" },
    // retour au départ : on file au ras des toits au-dessus de Denonville, en suivant la piste (de 165 m à 4 m de la ligne, de 8 m de
    // haut jusqu'à 2,2 m), pis on se pose face au kart (déc. 2026, Éric : « le fly over qui amène au parc, fais le bout sur Denonville
    // plus bas »; avant, ça partait de 40 m de haut)
    { route: [165, 4, 8, 2.2], d: 5.2, nom: "Parc Émery-Sauvé", fin: true },
  ];
  const SURVOL_FIN = SURVOL.reduce((t, p) => t + p.d, 0);
  function debutSurvol() {
    etat = "survol"; survolT = 0; survolLieu = -1; Son.survol(true);
    montre("survol", true); $("survol").classList.remove("fond"); montre("hud", false); montre("manettes", false);
  }
  function finSurvol() {
    if (etat !== "survol") return;
    Son.survol(false); montre("survol", false);
    cadence.repart();
    compteur=suiviFPS ? compteurFPS() : null;
    if ($("fps")) { $("fps").hidden=!compteur; $("fps").textContent="— FPS"; }
    etat = "compte"; compte = DECOMPTE; reste = 9; feux.depart(false); Son.depart(); montre("hud", true); montre("manettes", true); placeBoutons(); ecrisChrono();
  }
  const adoucis = (t) => t * t * (3 - 2 * t);
  function cameraSurvol(dt) {
    let t = survolT, i = 0; while (i < SURVOL.length - 1 && t > SURVOL[i].d) { t -= SURVOL[i].d; i++; }
    const p = SURVOL[i], u = borne(t / p.d, 0, 1), cz = camera.position;
    if (i !== survolLieu) { survolLieu = i; const el = $("s-lieu"); el.textContent = p.nom; el.classList.toggle("cache", !p.nom); el.classList.remove("entre"); void el.offsetWidth; el.classList.add("entre"); $("s-titre").classList.toggle("cache", i !== 0 && !p.fin); }
    if (!p.fin) {
      const w = adoucis(u), q = (k) => melange(p.de[k], p.a[k], w), A = Trajet.point(q(0), q(1)), B = Trajet.point(q(3), q(4));
      cz.set(A.x, q(2), A.z); camera.lookAt(B.x, q(5), B.z); return p.fov ? melange(55, p.fov, w) : 55;
    }
    // le dernier plan : on part de haut, on plonge vers la ligne de départ pis on arrive face au kart, à la pose du décompte
    const fov = cameraCourse(dt), B = cz.clone(), cam = MONTURES[kart.sorte].cam, vise = new THREE.Vector3(kart.x, kart.y * .7 + cam.vise, kart.z);
    const w = 1 - Math.pow(1 - u, 2.2), a = 1 - w, F = facePilote(), k = adoucis(borne((u - .5) / .5, 0, 1)); vise.set(vise.x + (F.x - vise.x) * k, vise.y + (F.y - vise.y) * k, vise.z + (F.z - vise.z) * k); // on finit les yeux dans les yeux
    if (p.route) { // on suit la piste à reculons (la rue, pis l'allée du parc) : jamais au travers d'une bâtisse; à la fin, on se pose à la pose du décompte
      const [d0, d1, h0, h1] = p.route, q = Parcours.point(melange(d0, d1, w), 0), Q = Trajet.point(q.s, q.lat), y = h1 + (h0 - h1) * Math.pow(a, .6), k2 = adoucis(borne((u - .62) / .38, 0, 1));
      cz.set(Q.x + (B.x - Q.x) * k2, y + (B.y - y) * k2, Q.z + (B.z - Q.z) * k2);
    } else {
      const A = Trajet.point(p.de[0], p.de[1]), P0 = new THREE.Vector3(A.x, p.de[2], A.z), M = Trajet.point(p.m[0], p.m[1]), P1 = new THREE.Vector3(M.x, p.m[2] ?? 15, M.z), P2 = new THREE.Vector3(B.x + (B.x - kart.x) * 1.6, B.y + 2.2, B.z + (B.z - kart.z) * 1.6);
      cz.set(a * a * a * P0.x + 3 * a * a * w * P1.x + 3 * a * w * w * P2.x + w * w * w * B.x, a * a * a * P0.y + 3 * a * a * w * P1.y + 3 * a * w * w * P2.y + w * w * w * B.y, a * a * a * P0.z + 3 * a * a * w * P1.z + 3 * a * w * w * P2.z + w * w * w * B.z);
    }
    camera.lookAt(vise.x, vise.y, vise.z);
    return melange(55, fov, w);
  }

  // ------------------------------------------------------------------ un pas de temps
  function pas(dt) {
    temps += dt; let c = vide;
    if (etat === "survol") { survolT += dt; if (survolT >= SURVOL_FIN) finSurvol(); }
    if (etat === "compte") { compte -= dt; const n = Math.ceil(compte); if (n !== reste && n <= 3) { reste = n; const el = $("compte"); el.textContent = n > 0 ? n : "GO!"; el.classList.remove("saute", "cache"); el.classList.toggle("go", n <= 0); void el.offsetWidth; el.classList.add("saute"); if (n <= 0) { feux.depart(true); Son.musique(true); } } if (compte <= 0) { etat = "course"; if (compteur) compteur=compteurFPS(); } } else if (compte > -1 && etat !== "titre") { compte -= dt; if (compte <= -1) montre("compte", false); }
    if (etat === "course" || etat === "libre") c = cmd; else if (etat === "compte") c = cmd.gaz && cmd.frein ? cmd : vide; else if (etat === "fini") { finDepuis += dt; c = { gaz: false, frein: kart.avance > .5, gauche: false, droite: false }; if (c.frein && kart.avance < 9 && finDepuis < 1.2) c.frein = false; if (finDepuis > 2.2 && Math.abs(kart.avance) < .4 && kart.vy === 0 && Math.sin(finDepuis * 5) > .97) kart.vy = 2.3; // y saute de joie
      if (finDepuis > 1.5 && $("fin").classList.contains("cache")) { montre("fin", true); montre("hud", false); } }
    if (etat === "course") chrono += dt;
    if (etat !== "titre") {
      kart.avanceTemps(dt, c, evenement);
      const gx = kart.x, gz = kart.z;
      const roulants = [bus.actif !== false ? bus : null, pompier, police, travers.bus.actif ? travers.bus : null].filter(Boolean), boites = [ruelle, autoArret, ...trafic.chars, ...travers.chars].filter((o) => o.actif && o.m.visible && !o.cyclo);
      for (const o of boites) for (const d of [.42, -.42]) degageBoite(o, o.L / 2, o.demi, kart.x + Math.sin(kart.cap) * d, kart.z + Math.cos(kart.cap) * d, .58, (nx, nz, prof, bx, bz) => { kart.x += nx * prof; kart.z += nz * prof; const vn = (kart.vx - bx) * nx + (kart.vz - bz) * nz;
        // un char nous rentre dedans (de face, ou y nous coupe) : l'impact nous fait reculer, pis lui s'arrête net
        const vb = bx * nx + bz * nz;
        if (vn < -5 && vb > 2.5 && kart.temps - (kart.coupP ?? -9) > .6) {
          kart.coupP = kart.coup = kart.temps; const vk = kart.vx * nx + kart.vz * nz, tx = kart.vx - nx * vk, tz = kart.vz - nz * vk, recul = Math.max(3.5, vb * 1.1 + Math.max(0, -vk) * .25 + 2.5);
          kart.vx = nx * recul + tx * .4; kart.vz = nz * recul + tz * .4; const fx = Math.sin(kart.cap), fz = Math.cos(kart.cap), face = Math.max(0, -(fx * nx + fz * nz)); kart.cap += borne(nx * fz - nz * fx, -1, 1) * (1 - face) * .6;
          kart.vpompe -= 1.8; evenement("mur", Math.max(8, -vn)); evenement("klaxon"); o.choc = 1.6; o.v *= .15; return;
        }
        if (vn < -4) o.choc = Math.max(o.choc || 0, .8);
        if (vn < 0) { kart.vx -= nx * vn * 1.45; kart.vz -= nz * vn * 1.45; const fr = vn < -1.5 ? .8 : .985; kart.vx *= fr; kart.vz *= fr; if (vn < -2.5 && kart.temps - kart.coup > .4) { kart.coup = kart.temps; kart.vpompe -= 1.4; evenement("mur", -vn); evenement("klaxon"); } } });
      for (const c of coureurs) { const dx = kart.x - c.x, dz = kart.z - c.z, dd = Math.hypot(dx, dz), r = .85 + c.rayon; if (dd < r && dd > 1e-3) { const nx = dx / dd, nz = dz / dd, cvx = Math.sin(c.cap) * c.v, cvz = Math.cos(c.cap) * c.v, vn = (kart.vx - cvx) * nx + (kart.vz - cvz) * nz; kart.x += nx * (r - dd) * .7; kart.z += nz * (r - dd) * .7; if (vn < 0) { kart.vx -= nx * vn * .9; kart.vz -= nz * vn * .9; c.v = Math.max(0, c.v + vn * .35); if (vn < -4.5) { c.frappe(-vn); evenement("mur", -vn * .6); } } } }
      vieux.heurte(kart, evenement, parle); // les deux petits vieux du coin de l'église : on rebondit dessus
      if (police.racine.visible && police.v > 3) for (const c of coureurs) degageBoite(police, 2.55, .97, c.x, c.z, c.rayon, () => { if (c.vrille <= 0) { c.frappe(police.v + c.v); evenement("mur", 9); } });
      for (const vh of roulants) for (const d of [.42, -.42]) vh.degage(kart.x + Math.sin(kart.cap) * d, kart.z + Math.cos(kart.cap) * d, .58, (nx, nz, prof, bx, bz) => { kart.x += nx * prof; kart.z += nz * prof; const vn = (kart.vx - bx) * nx + (kart.vz - bz) * nz;
        // le camion de pompier ou l'autobus nous rentre dedans : la force de l'impact nous fait reculer (de face, tout droit par en arrière)
        if (vh !== police && vn < -1.2 && kart.temps - (kart.coupP ?? -9) > .6) {
          kart.coupP = kart.coup = kart.temps;
          const vk = kart.vx * nx + kart.vz * nz, vb = bx * nx + bz * nz, tx = kart.vx - nx * vk, tz = kart.vz - nz * vk, btx = bx - nx * vb, btz = bz - nz * vb;
          const recul = Math.max(4.5, Math.max(0, vb) * 1.25 + Math.max(0, -vk) * .3 + 3.5), fx = Math.sin(kart.cap), fz = Math.cos(kart.cap), face = Math.max(0, -(fx * nx + fz * nz));
          kart.vx = nx * recul + tx * .45 + btx * .6; kart.vz = nz * recul + tz * .45 + btz * .6;
          kart.cap += borne(nx * fz - nz * fx, -1, 1) * (1 - face) * .7; // de côté, ça nous vire un peu de bord
          kart.vpompe -= 1.8; evenement("mur", Math.max(8, -vn)); evenement(vh === pompier ? "corne" : "klaxon"); if (vh === pompier) pompier.cogne(); return;
        }
        if (vn < 0) { kart.vx -= nx * vn * 1.45; kart.vz -= nz * vn * 1.45; if (vn < -2.5 && kart.temps - kart.coup > .4) { kart.coup = kart.temps; kart.vpompe -= 1.4; evenement("mur", -vn); evenement(vh === police ? (-vn > 9 ? "police" : "klaxon") : vh === pompier ? "corne" : "klaxon"); if (vh === police && -vn > 9) { kart.cap += (Math.random() < .5 ? -1 : 1) * 1.1; kart.vx *= .4; kart.vz *= .4; } } } });
      kart.garde(gx, gz);
    }
    bus.maj(dt, kart, etat !== "compte" || compte < .6, evenement, pompier); pompier.maj(dt, kart, bus, etat === "course" || etat === "libre", evenement, bus.voisins);
    const enCoursePieton = etat === "course" || etat === "fini" ? { prog: progK, coureurs } : null; // le monde frappé reste à terre jusqu'au dernier passage
    { const e = camera.matrixWorld.elements, q = Trajet.projette(camera.position.x, camera.position.z), c = Trajet.point(q.s).cap; pietons.sensVue = -e[8] * Math.sin(c) - e[10] * Math.cos(c) < 0 ? -1 : 1; } // vers où la caméra regarde, le long de Monk
    pietons.maj(dt, kart, etat === "fini", parle, etat === "titre" || etat === "survol" ? Trajet.projette(camera.position.x, camera.position.z).s : kart.s, feux, etat === "titre" || etat === "survol" ? null : evenement, coureurs, enCoursePieton);
    circulation(dt); cones.maj(dt, kart, evenement); confettis.maj(dt, kart.x, kart.z);
    // poussière : gazon, dérapage, grosse accélération
    const v = Math.abs(kart.avance), g = Math.abs(kart.glisse); poussiere -= dt;
    if (poussiere <= 0 && v > 3 && (kart.surface === "gazon" || g > 2.6 || (cmd.gaz && v < 6 && etat === "course"))) { poussiere = .045; const f = kart.cap, s = Math.random() < .5 ? -1 : 1, x = kart.x - Math.sin(f) * .62 - Math.cos(f) * .55 * s, z = kart.z - Math.cos(f) * .62 + Math.sin(f) * .55 * s; bouffees.souffle(x, kart.y + .1, z, kart.vx * .25, kart.vz * .25, kart.surface === "gazon" ? .22 : .17, kart.surface === "gazon" ? "#c8e89a" : "#f3f0f7"); }
    bouffees.maj(dt); secousse = Math.max(0, secousse - dt * 1.3);
    // la boucane des pneus (gaz pis frein en même temps), en arrière de la monture
    fumeeT -= dt; if (kart.patine > .15 && fumeeT <= 0) { fumeeT = .05; const sx = Math.sin(kart.cap), cx = Math.cos(kart.cap); for (const [x, z] of MONTURES[kart.sorte].fumee) { const k = x ? Math.sign(x) * 1.1 : (Math.random() - .5) * 2; boucane.souffle(kart.x + cx * x + sx * z, kart.y + .1, kart.z - sx * x + cx * z, kart.vx * .3 - sx * .5 + cx * k, kart.vz * .3 - cx * .5 - sx * k, kart.patine); } }
    boucane.maj(dt); Son.crisse(etat === "titre" ? 0 : kart.crie);
    // le muffler du kart (pis des coureurs qui en ont un) : un panache de boucane noire en continu, plus épais pis plus long à fond de train
    {
      const crache = (id, x0, y0, z0, cap, vit, gaz, vx, vz, e) => {
        const k = borne(Math.abs(vit) / REGL.vmax, 0, 1), f = borne(k * .85 + (gaz ? .25 : 0), 0, 1), sx = Math.sin(cap), cx = Math.cos(cap), [x, y, z] = e.p, px = x0 + cx * x + sx * z, py = y0 + y, pz = z0 - sx * x + cx * z, d = e.debit || 1, t = e.taille || 1;
        if (e.dir === "cote") { const L = 1.4 + f * 1.8; echappement.emet(id, px, py, pz, vx * .92 + cx * L - sx * .2, .35 + f * .35, vz * .92 - sx * L - cx * .2, f, dt, d, t); } // le muffler de côté : la boucane part sur le côté, pis monte
        else if (e.dir === "arriere") { const L = 1.1 + f * 1.6; echappement.emet(id, px, py, pz, vx * .85 - sx * L, .22 + f * .3, vz * .85 - cx * L, f, dt, d, t); } // les bouts d'en arrière : la boucane part vers l'arrière, au ras du sol, pis monte
        else echappement.emet(id, px, py, pz, vx * .8 - sx * .35, .7 + f * .6, vz * .8 - cx * .35, f, dt, d, t);
      };
      (MONTURES[kart.sorte].echaps || []).forEach((e, j) => crache("k" + j, kart.x, kart.y, kart.z, kart.cap, kart.avance, cmd.gaz && etat === "course", kart.vx, kart.vz, e));
      coureurs.forEach((c, i) => { if (c.racine.visible) (c.p.echaps || []).forEach((e, j) => crache(i + "_" + j, c.x, 0, c.z, c.cap, c.v, c.v > 2, Math.sin(c.cap) * c.v, Math.cos(c.cap) * c.v, e)); });
    }
    echappement.maj(dt); mangeux.maj(dt, temps);
    if (etat === "course") {
      while (legende < REPERES.length && progK.d > REPERES[legende][0]) { const r = REPERES[legende++]; ditLegende(r[1], r[2]); if (r[3]) Son.joue(r[3]); }
      if (!zone30 && kart.kmh > 45 && kart.s > 44 && kart.s < 72) { zone30 = true; ditLegende("C't'une zone 30, champion", "Tu clanches à " + Math.round(kart.kmh) + " km/h"); }
      if (progK.fini) arrivee();
    }
    // pogné dans un mur : on lui dit quoi faire
    pogne = cmd.gaz && !cmd.frein && (etat === "course" || etat === "libre") && v < .8 ? pogne + dt : Math.max(0, pogne - dt * 3); if (pogne > 1.5) { pogne = -4; ditLegende("T'es pogné?", "Pèse sur Frein pour reculer"); }
    if (legendeT > 0) { legendeT -= dt; if (legendeT <= 0) montre("legende", false); }
    cameraSuit(dt);
  }

  // ------------------------------------------------------------------ la course pis la circulation
  function circulation(dt) {
    const enCourse = etat === "course" || etat === "fini" || etat === "libre";
    // où est rendu chacun, pis qui est premier
    Parcours.suit(progK, kart.s, kart.lat);
    const capM = Trajet.point(kart.s).cap; kart.vs = kart.vx * Math.sin(capM) + kart.vz * Math.cos(capM);
    bus.vx = Math.sin(bus.cap) * bus.v; bus.vz = Math.cos(bus.cap) * bus.v; bus.vs = bus.v * bus.sens; pompier.vx = Math.sin(pompier.cap) * pompier.v; pompier.vz = Math.cos(pompier.cap) * pompier.v; pompier.vs = -pompier.v;
    let lead = { d: progK.d, s: kart.s, v: Math.abs(kart.avance) };
    for (const c of coureurs) { c.vx = Math.sin(c.cap) * c.v; c.vz = Math.cos(c.cap) * c.v; c.vs = c.v * Parcours.point(c.d).ds; c.L = 1.7; c.demi = c.rayon; c.long = .85; if (c.d > lead.d) lead = { d: c.d, s: c.s, v: c.v }; }
    tete = { i: Parcours.point(lead.d).i, s: lead.s, v: lead.v };
    feux.maj(dt, tete, [{ i: progK.i, s: kart.s, v: (kart.vs || 0) * (progK.i === Parcours.ALLER ? 1 : -1) }].concat(coureurs.filter((c) => !c.fini).map((c) => ({ i: Parcours.point(c.d).i, s: c.s, v: c.v }))));
    const monk = [kart, ...coureurs, bus, ...pompier.morceaux(), police, autoArret, ruelle].filter((o) => (o === police ? police.racine.visible : (o.actif ?? true))), tous = monk.concat(trafic.tous(), travers.liste());
    vieux.maj(dt, temps, etat, tous, etat === "course" || etat === "fini" ? { prog: progK, coureurs } : null); const vieuxO = vieux.obstacles(); bus.voisins = tous.concat(vieuxO); vehiculesCam = tous; // l'autobus regarde devant lui dans les virages (détour du parc, Jacques-Hertel)
    trafic.maj(dt, { kart, vehicules: tous.concat(vieuxO), feux, police, sensKart: progK.i >= Parcours.RETOUR - 1 ? -1 : 1, evenement });
    travers.maj(dt, { kart, feux, monk: monk.concat(trafic.tous()), temps, prog: progK, coureurs, police });
    ruelle.maj(dt, tete, tous.concat(vieuxO, pompier.futur()), kart); // (les petits vieux aussi : y les contourne, ou y arrête; pis où le camion de pompier va passer)
    police.voisins = tous.concat(pietons.dansLaRue()); police.maj(dt, tete, autoArret, temps); autoArret.maj(dt, police, 381.5 + 21, tous);
    const ctx = { course: enCourse && etat !== "compte", camion: pompier.etat === "roule" ? pompier : null, feuRouge: feux.monkRouge, obstacles: tous.concat(pietons.dansLaRue(), vieuxO, pietons.aTerre(), pompier.futur()), arrive: (c) => { if (etat === "course") arrives.push(c); } };
    for (const c of coureurs) { ctx.dKart = c.d - progK.d; c.maj(dt, ctx); }
    // les coureurs rentrent pas dans les chars : le char les tasse (de côté ou par en arrière) pis y perdent de la vitesse
    const boitesC = [ruelle, autoArret, ...trafic.chars].filter((o) => o.actif && o.m.visible && !o.cyclo).concat(police.racine.visible ? [police] : []); // (la police aussi : avec la sirène, elle les tasse)
    // deux coureurs sont jamais un dans l'autre : y se tassent chacun de la moitié (sinon y s'attendent l'un l'autre pour toujours)
    for (let i = 0; i < coureurs.length; i++) for (let j = i + 1; j < coureurs.length; j++) { const a = coureurs[i], b = coureurs[j]; if (a.fini || b.fini || a.fantome > 0 || b.fantome > 0) continue;
      const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), m = a.rayon + b.rayon; if (d >= m) continue; const nx = d > 1e-4 ? dx / d : 1, nz = d > 1e-4 ? dz / d : 0, k = (m - d) / 2;
      b.pousse(nx, nz, k, a.vx || 0, a.vz || 0); a.pousse(-nx, -nz, k, b.vx || 0, b.vz || 0); }
    for (const c of coureurs) if (!c.fini && !(c.fantome > 0)) for (const o of boitesC) degageBoite(o, o.L / 2, o.demi, c.x, c.z, c.rayon, (nx, nz, prof, bx, bz) => c.pousse(nx, nz, prof, bx, bz));
    // Le camion de pompier pis l'autobus (déc. 2026 : « y peuvent rentrer dedans, faire le tour, ralentir, mais laisse-les pas pogner
    // là ») : un coureur passe jamais au travers. Y se fait tasser; s'il rentre dedans fort (ou si le camion lui rentre dedans), y fait
    // un tour sur lui-même, pis y repart.
    for (const c of coureurs) if (!c.fini && !(c.fantome > 0)) for (const vh of [pompier, bus]) if (vh.racine.visible && vh.actif !== false) vh.degage(c.x, c.z, c.rayon, (nx, nz, prof, bx, bz) => {
      const choc = (bx - Math.sin(c.cap) * c.v) * nx + (bz - Math.cos(c.cap) * c.v) * nz;
      if (choc > 4.5 && c.vrille <= 0 && (etat === "course" || etat === "fini") && !(temps - ((c.chocs || (c.chocs = new Map())).get(vh) ?? -9) < 3.5)) { c.chocs.set(vh, temps); c.frappe(choc); if (Math.hypot(c.x - kart.x, c.z - kart.z) < 45) evenement(vh === pompier ? "corne" : "klaxon"); }
      c.pousse(nx, nz, prof, bx, bz);
    });
    // Jolicoeur : les coureurs passent sur la rouge, pis ce qui traverse (un char, la 37) leur rentre dedans pour vrai
    const croisent = travers.chars.filter((o) => o.actif && o.m.visible && !o.cyclo).concat(travers.bus.actif ? [travers.bus] : []);
    for (const c of coureurs) if (!c.fini && !(c.fantome > 0)) for (const o of croisent) degageBoite(o, o.L / 2, o.demi, c.x, c.z, c.rayon, (nx, nz, prof, bx, bz) => {
      const choc = (bx - Math.sin(c.cap) * c.v) * nx + (bz - Math.cos(c.cap) * c.v) * nz; // le char lui rentre dedans, ou lui dans le côté du char
      // (un coup par char aux 3,5 s : collé dessus, y se fait tasser, y refait pas un accident à chaque fois qu'y le touche)
      if (choc > 3 && c.vrille <= 0 && (etat === "course" || etat === "fini") && !(temps - ((c.chocs || (c.chocs = new Map())).get(o) ?? -9) < 3.5)) { c.chocs.set(o, temps); c.heurte(bx, bz, nx, nz, choc); o.fige = 2.4; accident(c, o); }
      c.pousse(nx, nz, prof, bx, bz);
    });
    vieux.pousse(coureurs);
    if (etat !== "titre") { velos.maj(dt, kart, evenement); trafic.frappeVelos(kart, evenement); travers.frappeVelos(kart, evenement); }
    // le rang
    if (etat === "course") { rang = 1 + arrives.length + coureurs.filter((c) => !c.fini && c.d > progK.d).length; if (rang !== rangVu) { rangVu = rang; $("place").textContent = premier(rang); $("place").classList.toggle("premier", rang === 1); } }
  }

  // ------------------------------------------------------------------ caméra
  const oeil = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0 };
  const PLANS = [ // écran titre : p'tit tour du quartier [s, lat, h] -> [s, lat, h] en regardant [s, lat, h], durée
    [[-47.6, -236.4, 1.05], [-46.4, -233.6, .95], [-39.7, -238.2, .5], 6.5], /* déc. 2026 : les bolides sur la ligne de départ, dans le parc Émery-Sauvé */ [[64, -3.6, 3], [80, -5.4, 4.6], [105, 17, 12.5], 7], [[278, 2.4, 2.5], [287, -.6, 2.6], [303, -11.2, 3.6], 6], [[349, -6.5, 2.6], [337, -4, 4], [314, 12, 6.4], 6], [[452, 5.2, 3.2], [470, 3.6, 3.8], [500, -3, 3.6], 6]];
  function cameraSuit(dt) {
    const port = L / H < 1, cz = camera.position;
    let fov;
    if (etat === "survol") fov = cameraSurvol(dt);
    else if (etat === "titre") {
      planT -= dt; if (planT <= 0 || plan < 0) { plan = (plan + 1) % PLANS.length; planT = PLANS[plan][3]; }
      const [a, b, r, d] = PLANS[plan], t = 1 - planT / d, p = Trajet.point(melange(a[0], b[0], t), melange(a[1], b[1], t)), q = Trajet.point(r[0], r[1]), y = melange(a[2], b[2], t), dist = Math.hypot(q.x - p.x, q.z - p.z);
      const vise = Math.atan2(q.x - p.x, q.z - p.z) + (port ? 0 : .3); // couché : le sujet à droite, le titre à gauche
      cz.set(p.x, y, p.z); camera.lookAt(p.x + Math.sin(vise) * dist, r[2] + (port ? dist * .04 : 0), p.z + Math.cos(vise) * dist); fov = port ? 74 : 52;
    } else fov = cameraCourse(dt);
    if (Math.abs(camera.fov - fov) > .02) { camera.fov = fov; camera.updateProjectionMatrix(); }
    ville.dome.position.set(cz.x, 0, cz.z); ville.nuages.position.x = Math.sin(temps * .008) * 26;
    // le soleil suit, calé sur la grille de l'ombre pour pas que ça scintille
    ville.eclairageDen(cz, soleil, ambiance);
    soleilSuit();
  }
  // la caméra de course (en arrière de la monture); pendant le décompte, elle part d'en avant du kart pis passe en arrière
  // La face du pilote (MONTURES[...].visage : la hauteur pis l'avant/arrière de la tête), pour le plan de proche du début du décompte.
  function facePilote() { const v = MONTURES[kart.sorte].visage || [.9, -.2]; return new THREE.Vector3(kart.x + Math.sin(kart.cap) * v[1], kart.y + v[0], kart.z + Math.cos(kart.cap) * v[1]); }
  function cameraCourse(dt) {
    const port = L / H < 1, cz = camera.position; let fov;
    {
      let d = kart.cap - camCap; d = Math.atan2(Math.sin(d), Math.cos(d)); camCap += d * (1 - Math.exp(-dt * 5.4));
      const fini = etat === "fini", av = borne(Math.abs(kart.avance) / REGL.vmax, 0, 1.1), f = fini ? adouci(borne(finDepuis / 3, 0, 1)) : 0, tourne = fini ? f * 2.55 : etat === "survol" ? 2.7 : etat === "compte" ? 2.7 * adouci(borne((compte - .9) / (DECOMPTE - .9), 0, 1)) : 0, pr = etat === "survol" || etat === "compte" ? adouci(borne((tourne - 1.6) / 1.1, 0, 1)) : 0, cap = camCap + tourne + (Math.PI - .12 - 2.7) * pr, cam = MONTURES[kart.sorte].cam;
      const veut = melange((port ? 3.9 : 3.3) + cam.d + av * .6 - f * .5, 1.05, pr), h = (port ? cam.hp : cam.h) - f * .6, sx = Math.sin(cap), cx = Math.cos(cap), face = pr ? facePilote() : null; // pr : le gros plan sur la face (presque de face, à 1,05 m)
      const k = Math.min(Obstacles.rayon(kart.x, kart.z, kart.x - sx * (veut + .4), kart.z - cx * (veut + .4)), rayonRoulants(kart.x, kart.z, kart.x - sx * (veut + .4), kart.z - cx * (veut + .4))), dm = k < 1 ? Math.max(1.3, veut * k - .25) : veut; camDist += (dm - camDist) * (1 - Math.exp(-dt * (dm < camDist ? 18 : 3.5)));
      const s = secousse * .22, al = () => (Math.random() - .5) * s, px = kart.x - sx * camDist, pz = kart.z - cx * camDist, yc = melange(kart.y * .6 + h * (.72 + .28 * Math.min(1, camDist / veut)), face ? face.y + .04 : 0, pr), hd = hauteurDedans(px, pz);
      camLeve += (Math.max(0, hd - yc) - camLeve) * (1 - Math.exp(-dt * (hd > yc ? 16 : 4))); cz.set(px + al(), yc + camLeve + al(), pz + al());
      // à l'arrivée, le kart se tasse à gauche (ou en haut) pour laisser la place au panneau
      const loin = (port ? 3.6 : 4.2) * (1 - Math.min(1, Math.abs(tourne))), cote = port ? 0 : f * 1.35 * Math.min(1, L / H / 1.9), bas = port ? f * .95 : 0;
      const lx = kart.x + sx * loin - cx * cote, ly = kart.y * .7 + melange(port ? cam.vise - .38 : cam.vise, .5, f) - bas, lz = kart.z + cx * loin + sx * cote;
      if (face) camera.lookAt(melange(lx, face.x, pr), melange(ly, face.y, pr), melange(lz, face.z, pr)); else camera.lookAt(lx, ly, lz);
      fov = melange((port ? 80 : 62) + av * av * 8, port ? 46 : 36, pr);
    }
    return fov;
  }
  function soleilSuit() {
    const cz = camera.position, cible = etat === "titre" || etat === "survol" ? cz : { x: kart.x, z: kart.z }, cap = etat === "titre" || etat === "survol" ? Math.atan2(camera.position.x, 1) : camCap, av = etat === "titre" || etat === "survol" ? 0 : 20, X = cible.x + Math.sin(cap) * av, Z = cible.z + Math.cos(cap) * av, D = [.483, .79, -.378], G = 88 / 2048, n = Math.hypot(...D), [dx, dy, dz] = D.map((e) => e / n), rl = Math.hypot(dz, dx), rx = dz / rl, rz = -dx / rl, ux = dy * rz, uy = dz * rx - dx * rz, uz = -dy * rx;
    const a = Math.round((X * rx + Z * rz) / G) * G, b = Math.round((X * ux + Z * uz) / G) * G, e = X * dx + Z * dz, tx = rx * a + ux * b + dx * e, ty = uy * b + dy * e, tz = rz * a + uz * b + dz * e; soleil.target.position.set(tx, ty, tz); soleil.position.set(tx + dx * 150, ty + dy * 150, tz + dz * 150);
  }

  function dessine(dt) {
    kart.dessine(temps); bus.dessine(temps); pompier.dessine(temps); dessineBulles(dt); camera.updateMatrixWorld(); echappement.oriente(); ville.vus(camera); detailMontures(); rendu.render(scene, camera);
    Son.sirene(pompier.volume(kart.x, kart.z), temps); Son.sirenePolice(police.volume(kart.x, kart.z), temps);
    if (etat === "course") ecrisChrono();
    const v = Math.round(kart.kmh); if (v !== vitesseVue) { vitesseVue = v; $("vitesse").textContent = v; }
    $("curseur").style.left = borne((progK.d / Parcours.total) * 100, 0, 100).toFixed(2) + "%";
    for (const c of coureurs) c.pastille.style.left = borne((c.d / Parcours.total) * 100, 0, 100).toFixed(2) + "%";
    Son.moteur(borne(Math.abs(kart.avance) / REGL.vmax, 0, 1), cmd.gaz && etat !== "titre" && etat !== "survol", Math.abs(kart.glisse) / 8, etat !== "titre" && (etat !== "survol" || survolT > SURVOL_FIN - 2.2)); Son.maj();
  }
  // Un intervalle par image affichée, pas par pas physique ni par tour de simulation.
  function compteurFPS() {
    let direct=0, trames=0;
    let t0=null, ms=0, n=0, fenetre=0, images=0, bas=Infinity, pire=0, taille="";
    return {
      pause() { t0=null; direct=trames=fenetre=images=0; },
      image(t, resolution) {
        if (t0===null) { t0=t; return; }
        const dt=t-t0; t0=t;
        if (dt<=0) return;
        n++; images++; ms+=dt; fenetre+=dt; pire=Math.max(pire,dt);
        if (fenetre >= 999.99) {
          bas=Math.min(bas,1000*images/fenetre); images=fenetre=0; taille=resolution();
        }
        direct+=dt; trames++;
        if (direct<249.99) return;
        const fps=Math.round(1000*trames/direct);
        direct=trames=0;
        return fps+" FPS";
      },
      bilan() {
        if (!n) return "";
        return (1000*n/ms).toFixed(1)+" FPS de moyenne"+(taille ? " · Min. sur 1 s "+bas.toFixed(1)+" FPS · "+taille : "")+" · Pire image "+Math.round(pire)+" ms";
      }
    };
  }
  let suiviFPS=true, compteur=null;
  // La cadence vient du navigateur. Compter uniquement les images rendues.
  function cadenceMobile() {
    let mode="auto", limite, prochaine, origine, n, lentes, rapides, appels;
    function repart() {
      limite=mode==="60"?60:120;
      prochaine=origine=null; n=lentes=rapides=appels=0;
    }
    return {
      regle(v){ mode=v; repart(); }, repart,
      get cible(){return limite;},
      get appels(){return appels;},
      image(t) {
        // Mesurer les rappels du navigateur avant de filtrer les images.
        // Ce débit inclut le coût du jeu et ne mesure pas les Hz physiques.
        if (origine===null) origine=t;
        else n++;
        if (t-origine>=999.9) {
          const hz=1000*n/(t-origine);
          appels=Math.round(hz);
          if(mode==="auto") {
            lentes=hz<85 ? lentes+1 : 0;
            rapides=hz>=89 ? rapides+1 : 0;
            const cible=lentes>=2 ? 60 : rapides>=2 ? 120 : limite;
            if (cible!==limite) { limite=cible; prochaine=null; }
          }
          origine=t; n=0;
        }
        const intervalle=1000/limite;
        if (prochaine!==null && t<prochaine-.7) return false;
        prochaine=prochaine===null || t-prochaine>=intervalle ? t+intervalle : prochaine+intervalle;
        return true;
      }
    };
  }
  // Mesure sans dessin, sans pas physique et sans le limiteur du jeu.
  function mesureSansScene(){
    let debut, origine, n=0;
    return t=>{
      debut??=t;
      if(t-debut<250) return 0;
      if(origine===undefined){origine=t;return 0;}
      n++;
      return t-origine>=1500-.01 ? Math.round(n*1000/(t-origine)) : 0;
    };
  }
  let sonde=null, sansScene=0;
  function afficheSonde(texte){
    const b=$("b-fps");
    if(b) b.textContent=texte || (suiviFPS?"FPS en direct ✓":"FPS en direct");
  }
  const cadence=cadenceMobile();
  cadence.repart();
  function boucle(t) {
    if (test) return; requestAnimationFrame(boucle); if (document.hidden) { dernier = 0; return; }
    if(sonde){
      if(etat==="titre"){
        const hz=sonde(t);
        dernier=0;
        if(!hz) return;
        sansScene=hz;
        Object.assign(mesure,{fige:false,t:0,n:0,avant:0});
        afficheSonde(hz+" appels/s sans 3D");
      }else afficheSonde();
      sonde=null;
    }
    if (!dernier) cadence.repart();
    if (!cadence.image(t)) return;
    PAS=cadence.cible===120 ? 1/120 : 1/90;
    if (compteur && ["compte","course","libre"].includes(etat)) {
      const texte=compteur.image(t,()=>rendu.domElement.width+"×"+rendu.domElement.height);
      if (texte) $("fps").textContent=texte+" · Cible "+cadence.cible+
        (cadence.appels ? "\nNavigateur · "+cadence.appels+" appels/s" : "")+
        (sansScene ? "\nSans 3D · "+sansScene+" appels/s" : "");
    }
    const dt = dernier ? (t - dernier) / 1000 : 1 / 60; dernier = t; verifieTaille(); fluidite(dt); let r = Math.min(.08, dt); accumule += r; while (accumule+1e-9 >= PAS) { pas(PAS); accumule -= PAS; } dessine(r);
  }
  let accumule = 0;
  function erreur(m) { $("ch-mot").textContent = m; $("chargement").classList.add("panne"); montre("chargement", true); }
  // Migration des icônes qui chargent encore un ancien index sur main.
  // Leur dernier script vient déjà du commit. Récupérer aussi son menu et ses styles.
  function ancienMenu(lien) {
    if (lien?.hostname !== "raw.githack.com" || lien.pathname !== "/lasniero/Lasnier-kart/main/index.html") return false;
    const sha = new URLSearchParams(lien.search).get("revision");
    if (!/^[a-f0-9]{40}$/.test(sha)) return false;
    lien.replace(lien.pathname + "?maj=" + sha);
    return true;
  }
  function lance(progres) {
    if (typeof window !== "undefined" && !window.lasnierDocument && ancienMenu(window.location)) return;
    brancheBoutons(); construit(progres); if (record) $("t-record").textContent = "Ton record : " + joli(record); montre("chargement", false); montre("titre", true); if (!test) requestAnimationFrame(boucle); }
  // Prise pour les essais automatiques
  const essai = { fige() { test = true; }, pas(n = 1) { for (let i = 0; i < n; i++) pas(PAS); }, dessine: () => dessine(1 / 60), cmd, depart() { depart(); finSurvol(); }, survol: depart, passe: finSurvol, get survolT() { return survolT; }, arrivee, place(s, lat) { kart.remets(s, lat); camCap = kart.cap; }, get kart() { return kart; }, get bus() { return bus; }, get coureurs() { return coureurs; }, get police() { return police; }, get feux() { return feux; }, get trafic() { return trafic; }, get travers() { return travers; }, get velos() { return velos; }, get progK() { return progK; }, get rang() { return rang; }, get ruelle() { return ruelle; }, get pompier() { return pompier; }, equipe: (m) => choisit(m), get choix() { return choix; }, get MODS() { return MODS; }, get pietons() { return pietons; }, get mangeux() { return mangeux; }, get autoArret() { return autoArret; }, get echappement() { return echappement; }, get vieux() { return vieux; }, get cones() { return cones; }, get etat() { return etat; }, set etat(v) { etat = v; }, get chrono() { return chrono; }, get ville() { return ville; }, get rendu() { return rendu; }, get camera() { return camera; }, get scene() { return scene; }, plan(n) { plan = n - 1; planT = 0; } };
  return { lance, erreur, essai };
})();
