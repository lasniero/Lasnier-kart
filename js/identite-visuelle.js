"use strict";
// Identité visuelle : réglages d'ambiance séparés des parcours, collisions et comportements.
// Les profils changent l'éclairage, le brouillard et les couleurs d'interface sans toucher aux mécaniques.
const IdentiteVisuelle = (() => {
  const PROFILS = Object.freeze({
    "cartoon-detaille": Object.freeze({
      nom: "Cartoon détaillé",
      scene: { brouillard: "#d3f0ff", proche: 130, loin: 500 },
      lumiere: { ciel: "#ffffff", sol: "#b9a6d0", ambiante: .74, soleil: "#fff2d6", intensite: .6 },
      ombres: { actives: true, type: "pcf", resolution: 2048, biais: -.0006, biaisNormal: .05 },
      interface: { encre: "#2b2d47", jaune: "#ffcc1f", bleu: "#2468ee", rouge: "#ee2f3a", vert: "#1fae5f", creme: "#fffdf5" },
      materiaux: { metal: .12, rugosite: .78 }
    }),
    realisme: Object.freeze({
      nom: "Réalisme",
      scene: { brouillard: "#cbd5df", proche: 190, loin: 760 },
      lumiere: { ciel: "#eaf2ff", sol: "#77716a", ambiante: .92, soleil: "#fff0d8", intensite: 1.05 },
      ombres: { actives: true, type: "pcf", resolution: 2048, biais: -.00045, biaisNormal: .035 },
      interface: { encre: "#202733", jaune: "#f4bd32", bleu: "#326b9d", rouge: "#c94b45", vert: "#56845c", creme: "#f5f3ed" },
      materiaux: { metal: .28, rugosite: .62 }
    })
  });

  function nomDemande() {
    try {
      const url = new URL(window.location.href);
      const demande = url.searchParams.get("visuel") || localStorage.getItem("lasnier-visuel");
      return Object.prototype.hasOwnProperty.call(PROFILS, demande) ? demande : "cartoon-detaille";
    } catch (e) { return "cartoon-detaille"; }
  }

  let actif = nomDemande();

  function profil(nom = actif) {
    return PROFILS[nom] || PROFILS["cartoon-detaille"];
  }

  function applique({ scene, renderer, ambiante, soleil }) {
    const p = profil();
    scene.fog = new THREE.Fog(p.scene.brouillard, p.scene.proche, p.scene.loin);
    ambiante.color.set(p.lumiere.ciel);
    ambiante.groundColor.set(p.lumiere.sol);
    ambiante.intensity = p.lumiere.ambiante;
    soleil.color.set(p.lumiere.soleil);
    soleil.intensity = p.lumiere.intensite;
    soleil.castShadow = p.ombres.actives;
    renderer.shadowMap.enabled = p.ombres.actives;
    renderer.shadowMap.type = p.ombres.type === "pcf" ? THREE.PCFShadowMap : THREE.BasicShadowMap;
    soleil.shadow.mapSize.set(p.ombres.resolution, p.ombres.resolution);
    soleil.shadow.bias = p.ombres.biais;
    soleil.shadow.normalBias = p.ombres.biaisNormal;
    const racine = document.documentElement;
    for (const [cle, valeur] of Object.entries(p.interface)) racine.style.setProperty("--" + cle, valeur);
    racine.dataset.identiteVisuelle = actif;
    return p;
  }

  function choisir(nom) {
    if (!Object.prototype.hasOwnProperty.call(PROFILS, nom)) {
      throw new Error("Profil visuel inconnu : " + nom);
    }
    try { localStorage.setItem("lasnier-visuel", nom); } catch (e) { /* stockage indisponible : le paramètre URL reste utilisable */ }
    const url = new URL(window.location.href);
    url.searchParams.set("visuel", nom);
    window.location.href = url.toString();
  }

  return Object.freeze({
    profils: Object.freeze(Object.keys(PROFILS)),
    profil,
    applique,
    choisir,
    actif: () => actif
  });
})();

// API de diagnostic volontairement simple : LasnierVisuel.choisir("realisme") ou ?visuel=realisme.
window.LasnierVisuel = IdentiteVisuelle;
