"use strict";
// Toutes les images du jeu sont dessinées ici au canvas : aucune photo, aucun fichier à charger.

const ENCRE = "#2b2d47"; // le « trait noir » cartoon, un bleu nuit
const POLICE = '"Lilita One","Arial Rounded MT Bold","Arial Black",Impact,sans-serif';

function toile(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return [c, c.getContext("2d")];
}
function rond(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
function octogone(g, cx, cy, r) {
  g.beginPath();
  for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + (i * Math.PI) / 4; g[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
  g.closePath();
}
// Texte qui rentre toujours dans sa case.
function texteAjuste(g, t, cx, cy, wMax, hMax, o = {}) {
  let p = hMax;
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  do { g.font = (o.gras || "400") + " " + p + "px " + (o.police || POLICE); p -= 2; } while (g.measureText(t).width > wMax && p > 8);
  if (o.trait) { g.strokeStyle = o.trait; g.lineWidth = o.ep || Math.max(4, p * .16); g.strokeText(t, cx, cy + p * .04); }
  g.fillStyle = o.col || "#fff";
  g.fillText(t, cx, cy + p * .04);
  return p;
}
function textureDe(c, repete, aniso = 4) {
  const t = new THREE.CanvasTexture(c);
  if (repete) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = aniso;
  return t;
}

// ------------------------------------------------------------------ matières qui se répètent
const Matieres = {
  brique() {               // carreau de 2,4 m, presque blanc : la couleur vient du mur
    const [c, g] = toile(512, 512), R = hasard(7), bw = 64, bh = 32;
    g.fillStyle = "#f4f0ee"; g.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 16; j++) for (let i = -1; i < 8; i++) {
      const x = i * bw + (j % 2 ? bw / 2 : 0), y = j * bh, k = R();
      if (k < .2) { g.fillStyle = "rgba(90,30,40,.16)"; rond(g, x + 3, y + 3, bw - 6, bh - 6, 6); g.fill(); if (j % 2 && i === -1) { rond(g, x + 3 + 512, y + 3, bw - 6, bh - 6, 6); g.fill(); } }
      else if (k < .34) { g.fillStyle = "rgba(255,255,255,.75)"; rond(g, x + 3, y + 3, bw - 6, bh - 6, 6); g.fill(); if (j % 2 && i === -1) { rond(g, x + 3 + 512, y + 3, bw - 6, bh - 6, 6); g.fill(); } }
      else if (k < .5) { g.strokeStyle = "rgba(90,30,40,.2)"; g.lineWidth = 3; rond(g, x + 4, y + 4, bw - 8, bh - 8, 6); g.stroke(); if (j % 2 && i === -1) { rond(g, x + 4 + 512, y + 4, bw - 8, bh - 8, 6); g.stroke(); } }
    }
    return textureDe(c, true);
  },
  pierre() {               // carreau de 4 m, gros blocs taillés
    const [c, g] = toile(512, 512), R = hasard(21);
    g.fillStyle = "#cfc9d6"; g.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 10; j++) {
      const y = j * 51.2; let x = 0;
      while (x < 511) {
        let w = 50 + R() * 70; if (512 - x - w < 46) w = 512 - x;
        const k = .84 + R() * .2, v = Math.min(255, 250 * k) | 0;
        g.fillStyle = `rgb(${v},${Math.min(255, v * .985) | 0},${Math.min(255, v * 1.01) | 0})`;
        rond(g, x + 2.5, y + 2.5, w - 5, 46, 8); g.fill();
        g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 10, y + 6); g.lineTo(x + w - 12, y + 6); g.stroke();
        x += w;
      }
    }
    return textureDe(c, true);
  },
  asphalte() {             // carreau de 8 m
    const [c, g] = toile(512, 512), R = hasard(3);
    g.fillStyle = "#efeff4"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) { g.fillStyle = R() < .5 ? "rgba(255,255,255,.55)" : "rgba(40,40,80,.13)"; const r = 1 + R() * 2.2; g.beginPath(); g.arc(R() * 512, R() * 512, r, 0, TAU); g.fill(); }
    for (let i = 0; i < 5; i++) { g.fillStyle = "rgba(40,40,90,.06)"; const x = 60 + R() * 330, y = 60 + R() * 330; rond(g, x, y, 60 + R() * 60, 40 + R() * 50, 14); g.fill(); }
    return textureDe(c, true, 8);
  },
  trottoir() {             // carreau de 3 m, deux dalles
    const [c, g] = toile(256, 256), R = hasard(5);
    g.fillStyle = "#f8f5f0"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 260; i++) { g.fillStyle = R() < .5 ? "rgba(255,255,255,.7)" : "rgba(120,90,60,.10)"; g.beginPath(); g.arc(R() * 256, R() * 256, 1 + R() * 2, 0, TAU); g.fill(); }
    g.strokeStyle = "rgba(120,95,80,.5)"; g.lineWidth = 5; g.strokeRect(0, 0, 256, 256); g.beginPath(); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke();
    return textureDe(c, true, 8);
  },
  pave() {                 // carreau de 2 m, pavés de béton gris posés en panneresse
    const [c, g] = toile(256, 256), R = hasard(9), h = 32, w = 64;
    g.fillStyle = "#8f8f9c"; g.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) {
      const x = i * w + (j % 2) * (w / 2), y = j * h, t = 200 + R() * 34 | 0;
      g.fillStyle = `rgb(${t - 4},${t - 2},${t + 6})`; g.fillRect(x + 3, y + 3, w - 6, h - 6);
      g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(x + 3, y + 3, w - 6, 4);
    }
    for (let i = 0; i < 120; i++) { g.fillStyle = R() < .5 ? "rgba(255,255,255,.25)" : "rgba(60,60,80,.12)"; g.beginPath(); g.arc(R() * 256, R() * 256, 1 + R() * 2, 0, TAU); g.fill(); }
    return textureDe(c, true, 8);
  },
  gazon() {                // carreau de 5 m
    const [c, g] = toile(256, 256), R = hasard(11);
    g.fillStyle = "#f2f2e8"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 420; i++) { const x = R() * 256, y = R() * 256; g.strokeStyle = R() < .5 ? "rgba(255,255,220,.75)" : "rgba(20,80,20,.18)"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .5) * 6, y - 6 - R() * 6); g.stroke(); }
    return textureDe(c, true);
  },
  grille() {               // garde-corps en fer forgé, 1 m x 1 m
    const [c, g] = toile(256, 256);
    g.clearRect(0, 0, 256, 256); g.strokeStyle = "#fff"; g.fillStyle = "#fff";
    g.fillRect(0, 6, 256, 18); g.fillRect(0, 226, 256, 14);
    for (let i = 0; i < 4; i++) g.fillRect(26 + i * 64, 6, 11, 234);
    g.lineWidth = 8;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(i * 64 + 64 - .5, 70, 18, 0, TAU); g.stroke(); if (i === 3) { g.beginPath(); g.arc(-.5, 70, 18, 0, TAU); g.stroke(); } }
    return textureDe(c, true);
  },
};

// ------------------------------------------------------------------ fenêtres, portes et vitrines
const DECO_W = 2048, DECO_H = 1024, DECO = {};
function uvDeco(nom) {
  const [x, y, w, h] = DECO[nom], e = 2;
  return [(x + e) / DECO_W, 1 - (y + h - e) / DECO_H, (x + w - e) / DECO_W, 1 - (y + e) / DECO_H];
}
function atlasDeco() {
  const [c, g] = toile(DECO_W, DECO_H), R = hasard(99);
  g.fillStyle = "#fff"; g.fillRect(0, 0, DECO_W, DECO_H);
  const vitre = (x, y, w, h, a = "#4fa9ea", b = "#c9efff") => {
    const d = g.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, a); d.addColorStop(1, b);
    g.fillStyle = d; g.fillRect(x, y, w, h);
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = "rgba(255,255,255,.42)";
    const p = w * .16;
    g.beginPath(); g.moveTo(x + w * .12, y + h); g.lineTo(x + w * .12 + p, y + h); g.lineTo(x + w * .72 + p, y); g.lineTo(x + w * .72, y); g.fill();
    g.beginPath(); g.moveTo(x + w * .42, y + h); g.lineTo(x + w * .42 + p * .45, y + h); g.lineTo(x + w * 1.02 + p * .45, y); g.lineTo(x + w * 1.02, y); g.fill();
    g.restore();
  };
  const cadre = (x, y, w, h, col = "#fffdf5", e = 14) => { g.fillStyle = ENCRE; g.fillRect(x, y, w, h); g.fillStyle = col; g.fillRect(x + 6, y + 6, w - 12, h - 12); return [x + 6 + e, y + 6 + e, w - 12 - 2 * e, h - 12 - 2 * e]; };
  const barre = (x, y, w, h, col = "#fffdf5") => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const rideau = (x, y, w, h, col) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * .5, y); g.quadraticCurveTo(x + w * .36, y + h * .6, x, y + h * .86); g.fill();
    g.beginPath(); g.moveTo(x + w, y); g.lineTo(x + w * .5, y); g.quadraticCurveTo(x + w * .64, y + h * .6, x + w, y + h * .86); g.fill();
  };
  const tuile = (nom, x, y, w, h, f) => { DECO[nom] = [x, y, w, h]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); f(x, y, w, h); g.restore(); };

  // Rangée 1 : fenêtres
  const guillotine = (extra, col) => (x, y, w, h) => { const [a, b, l, k] = cadre(x, y, w, h, col); vitre(a, b, l, k); extra && extra(a, b, l, k); barre(a, b + k / 2 - 7, l, 14, col); };
  tuile("f0", 0, 0, 192, 256, guillotine((a, b, l, k) => rideau(a, b, l, k, "#fff3d6")));
  tuile("f1", 192, 0, 192, 256, guillotine((a, b, l, k) => { g.fillStyle = "#ffe08a"; g.fillRect(a, b, l, k * .42); g.strokeStyle = "rgba(170,110,20,.35)"; g.lineWidth = 3; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(a, b + i * k * .07); g.lineTo(a + l, b + i * k * .07); g.stroke(); } }));
  tuile("f2", 384, 0, 192, 256, guillotine((a, b, l, k) => { // le chat
    rideau(a, b, l, k, "#ffc7d6"); g.fillStyle = "#3b3650"; const cx = a + l * .5, by = b + k;
    g.beginPath(); g.ellipse(cx, by - 18, 30, 34, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(cx, by - 60, 22, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(cx - 21, by - 66); g.lineTo(cx - 17, by - 94); g.lineTo(cx - 3, by - 78); g.fill(); g.beginPath(); g.moveTo(cx + 21, by - 66); g.lineTo(cx + 17, by - 94); g.lineTo(cx + 3, by - 78); g.fill();
    g.fillStyle = "#ffe14a"; g.beginPath(); g.arc(cx - 9, by - 62, 5, 0, TAU); g.arc(cx + 9, by - 62, 5, 0, TAU); g.fill(); }));
  tuile("f3", 576, 0, 192, 256, (x, y, w, h) => { // climatiseur
    const [a, b, l, k] = cadre(x, y, w, h); vitre(a, b, l, k); barre(a, b + k * .46, l, 14); g.fillStyle = "#e9edf5"; g.fillRect(a + 6, b + k * .62, l - 12, k * .38 - 4);
    g.strokeStyle = "#9aa3ba"; g.lineWidth = 5; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(a + 16, b + k * .68 + i * 14); g.lineTo(a + l - 16, b + k * .68 + i * 14); g.stroke(); } });
  tuile("large", 768, 0, 320, 256, (x, y, w, h) => { const [a, b, l, k] = cadre(x, y, w, h); vitre(a, b, l, k); rideau(a, b, l, k, "#fff3d6"); barre(a + l * .28 - 6, b, 12, k); barre(a + l * .72 - 6, b, 12, k); });
  tuile("large2", 1088, 0, 320, 256, (x, y, w, h) => { const [a, b, l, k] = cadre(x, y, w, h, "#3a3d55"); vitre(a, b, l, k, "#3f86c8", "#a9dcf8"); barre(a + l * .5 - 6, b, 12, k, "#3a3d55"); });
  tuile("volets", 1408, 0, 320, 256, (x, y, w, h) => {
    g.fillStyle = ENCRE; g.fillRect(x, y, w, h); for (const ox of [4, 240]) { g.fillStyle = "#3fae8c"; g.fillRect(x + ox, y + 6, 76, h - 12); g.strokeStyle = "#2a7d66"; g.lineWidth = 5; for (let i = 1; i < 11; i++) { g.beginPath(); g.moveTo(x + ox + 10, y + i * 22 + 4); g.lineTo(x + ox + 66, y + i * 22 + 4); g.stroke(); } }
    const [a, b, l, k] = cadre(x + 78, y, 164, h); vitre(a, b, l, k); rideau(a, b, l, k, "#ffe3ec"); barre(a, b + k / 2 - 6, l, 12); });
  tuile("arc", 1728, 0, 192, 256, (x, y, w, h) => { g.fillStyle = "#fffdf5"; g.fillRect(x, y, w, h); const [a, b, l, k] = cadre(x, y, w, h); vitre(a, b, l, k); barre(a, b + k * .34, l, 12); barre(a + l / 2 - 6, b, 12, k); });

  // Rangée 2 : portes
  const porte = (col, fonceCol) => (x, y, w, h) => {
    g.fillStyle = ENCRE; g.fillRect(x, y, w, h); g.fillStyle = "#fffdf5"; g.fillRect(x + 5, y + 5, w - 10, h); vitre(x + 18, y + 16, w - 36, 34);
    g.fillStyle = col; g.fillRect(x + 18, y + 60, w - 36, h - 60); g.strokeStyle = fonceCol; g.lineWidth = 6; rond(g, x + 34, y + 76, w - 68, 66, 8); vitre(x + 36, y + 78, w - 72, 62); g.stroke(); rond(g, x + 34, y + 160, w - 68, 76, 8); g.stroke();
    g.fillStyle = "#ffd34d"; g.beginPath(); g.arc(x + w - 32, y + 152, 8, 0, TAU); g.fill(); };
  tuile("p0", 0, 256, 144, 256, porte("#e4453c", "#a82a2a")); tuile("p1", 144, 256, 144, 256, porte("#2f9f78", "#1d6e54")); tuile("p2", 288, 256, 144, 256, porte("#3d78d8", "#2a529c")); tuile("p3", 432, 256, 144, 256, porte("#8a5a3c", "#5d3a26"));
  tuile("patio", 576, 256, 256, 256, (x, y, w, h) => { const [a, b, l, k] = cadre(x, y, w, h, "#fffdf5", 12); vitre(a, b, l, k + 20); rideau(a, b, l / 2, k * 1.1, "#fff3d6"); barre(a + l / 2 - 7, b, 14, k + 20); });
  tuile("verreNoir", 832, 256, 256, 256, (x, y, w, h) => { g.fillStyle = "#454a68"; g.fillRect(x, y, w, h); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) vitre(x + 10 + i * 122, y + 10 + j * 122, 114, 114, "#4a6f9e", "#93c3e6"); });
  tuile("garage", 1088, 256, 256, 256, (x, y, w, h) => {
    g.fillStyle = ENCRE; g.fillRect(x, y, w, h); g.fillStyle = "#e8352e"; g.fillRect(x + 8, y + 8, w - 16, h); g.strokeStyle = "#a81f24"; g.lineWidth = 5;
    for (let j = 1; j < 5; j++) { g.beginPath(); g.moveTo(x + 8, y + 8 + j * 50); g.lineTo(x + w - 8, y + 8 + j * 50); g.stroke(); } for (let i = 0; i < 4; i++) vitre(x + 20 + i * 56, y + 66, 46, 34), vitre(x + 20 + i * 56, y + 116, 46, 34); });
  tuile("vitrail", 1344, 256, 192, 256, (x, y, w, h) => {
    g.fillStyle = "#39406b"; g.fillRect(x, y, w, h); const cols = ["#4fb4f0", "#ffd34d", "#f0605a", "#8fe0c0", "#b48cf0", "#ff9ec4", "#6fd0ff"];
    for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { g.fillStyle = cols[(R() * cols.length) | 0]; rond(g, x + 10 + i * 44, y + 8 + j * 31, 38, 25, 6); g.fill(); } g.fillStyle = "rgba(255,255,255,.28)"; g.beginPath(); g.moveTo(x + 20, y + h); g.lineTo(x + 60, y + h); g.lineTo(x + 170, y); g.lineTo(x + 130, y); g.fill(); });
  tuile("porteEglise", 1536, 256, 192, 256, (x, y, w, h) => {
    g.fillStyle = "#2c3152"; g.fillRect(x, y, w, h); for (const i of [0, 1]) { g.fillStyle = "#3d4674"; g.fillRect(x + 8 + i * 90, y + 6, 84, h); g.strokeStyle = "#56619a"; g.lineWidth = 6; for (let j = 0; j < 3; j++) { rond(g, x + 22 + i * 90, y + 22 + j * 78, 56, 60, 8); g.stroke(); } }
    g.fillStyle = "#ffd34d"; g.beginPath(); g.arc(x + 84, y + 146, 7, 0, TAU); g.arc(x + 108, y + 146, 7, 0, TAU); g.fill(); });

  // Fenêtres en arc dans leur cadre de pierre pâle (église)
  const enArc = (pierre, remplis) => (x, y, w, h) => {
    g.fillStyle = pierre; g.fillRect(x, y, w, h); const m = 20, r = w / 2 - m; g.save(); g.beginPath(); g.moveTo(x + m, y + h); g.lineTo(x + m, y + m + r); g.arc(x + w / 2, y + m + r, r, Math.PI, 0); g.lineTo(x + w - m, y + h); g.closePath(); g.lineWidth = 12; g.strokeStyle = ENCRE; g.stroke(); g.clip(); remplis(x + m, y + m, w - 2 * m, h - m); g.restore(); };
  tuile("arcVitrail", 1728, 256, 160, 256, enArc("#e9e4f0", (x, y, w, h) => {
    g.fillStyle = "#39406b"; g.fillRect(x, y, w, h); const q = ["#4fb4f0", "#ffd34d", "#f0605a", "#8fe0c0", "#b48cf0", "#ff9ec4", "#6fd0ff"]; for (let j = 0; j < 8; j++) for (let i = 0; i < 3; i++) { g.fillStyle = q[(R() * 7) | 0]; rond(g, x + 4 + i * 40, y + 4 + j * 30, 35, 25, 5); g.fill(); } }));
  tuile("arcFonce", 1888, 256, 160, 256, enArc("#e9e4f0", (x, y, w, h) => { vitre(x, y, w, h, "#3c5f9c", "#9fc9ec"); barre(x + w / 2 - 5, y, 10, h, "#39406b"); barre(x, y + h * .5, w, 9, "#39406b"); }));

  // Rangée 3 : vitrines de 4 m
  const vitrine = (cad, dessin, posPorte) => (x, y, w, h) => {
    g.fillStyle = cad; g.fillRect(x, y, w, h); const d = posPorte * w, pw = 112;
    for (const [a, l] of [[x + 12, d - 20], [x + d + pw + 8, w - d - pw - 20]]) if (l > 30) { vitre(a, y + 14, l, h - 58, "#3f9fe0", "#d6f4ff"); g.save(); g.beginPath(); g.rect(a, y + 14, l, h - 58); g.clip(); dessin(a, y + 14, l, h - 58); g.restore(); g.strokeStyle = ENCRE; g.lineWidth = 5; g.strokeRect(a, y + 14, l, h - 58); }
    g.fillStyle = ENCRE; g.fillRect(x + d - 4, y + 10, pw + 8, h); g.fillStyle = "#fffdf5"; g.fillRect(x + d + 2, y + 16, pw - 4, h); vitre(x + d + 16, y + 30, pw - 32, h - 76); g.fillStyle = "#ffd34d"; g.fillRect(x + d + pw - 24, y + 128, 8, 44);
  };
  const boites = (a, b, l, k) => { const q = ["#ff6f61", "#ffd34d", "#6fd08c", "#ff9ec4", "#8fb8ff", "#fff3d6"]; for (let i = 0; i < l / 34; i++) { const hh = 26 + R() * 56; g.fillStyle = q[(R() * 6) | 0]; rond(g, a + 6 + i * 34, b + k - hh, 28, hh + 8, 5); g.fill(); g.strokeStyle = "rgba(43,45,71,.5)"; g.lineWidth = 3; g.stroke(); } };
  const tables = (a, b, l, k) => { for (let i = 0; i < l / 90; i++) { const x = a + 44 + i * 90; g.fillStyle = "#b5703f"; g.fillRect(x - 30, b + k - 46, 60, 9); g.fillRect(x - 4, b + k - 46, 8, 50); g.fillStyle = "#fff"; g.fillRect(x - 8, b + k - 62, 16, 16); g.strokeStyle = "#ffd34d"; g.lineWidth = 4; g.beginPath(); g.moveTo(x, b); g.lineTo(x, b + 34); g.stroke(); g.fillStyle = "#ffe48a"; g.beginPath(); g.arc(x, b + 42, 16, 0, TAU); g.fill(); } };
  const mannequins = (a, b, l, k) => { const q = ["#ff6f61", "#ffd34d", "#7a6ff0", "#3fb8a0"]; for (let i = 0; i < l / 70; i++) { const x = a + 36 + i * 70; g.fillStyle = "#fbe6cf"; g.beginPath(); g.arc(x, b + k - 118, 13, 0, TAU); g.fill(); g.fillStyle = q[i % 4]; g.beginPath(); g.moveTo(x - 16, b + k - 102); g.lineTo(x + 16, b + k - 102); g.lineTo(x + 27, b + k - 30); g.lineTo(x - 27, b + k - 30); g.fill(); } };
  const rien = (a, b, l, k) => { g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(a, b + k * .55, l, k * .45); };
  tuile("v0", 0, 512, 512, 256, vitrine("#f6efe2", boites, .66)); tuile("v1", 512, 512, 512, 256, vitrine("#3a3d55", tables, .39)); tuile("v2", 1024, 512, 512, 256, vitrine("#fffdf5", mannequins, .05)); tuile("v3", 1536, 512, 512, 256, vitrine("#4a4f6d", rien, .62));
  // Rangée 4 : spéciaux
  tuile("vVert", 0, 768, 512, 256, (x, y, w, h) => { // Green Stop : vitres vertes et turquoise
    g.fillStyle = "#e9e6df"; g.fillRect(x, y, w, h); const k = [["#19a866", 0, 92], ["#2fd0bb", 100, 92], ["#19a866", 200, 104], ["#2fd0bb", 312, 92], ["#19a866", 412, 92]];
    for (const [q, a, l] of k) { g.fillStyle = ENCRE; g.fillRect(x + a + 3, y + 10, l, h - 46); g.fillStyle = q; g.fillRect(x + a + 8, y + 15, l - 10, h - 56); g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.moveTo(x + a + 18, y + h - 42); g.lineTo(x + a + 34, y + h - 42); g.lineTo(x + a + l - 10, y + 16); g.lineTo(x + a + l - 26, y + 16); g.fill(); } });
  tuile("vResto", 512, 768, 512, 256, vitrine("#e9e6df", (a, b, l, k) => { g.fillStyle = "#19a866"; g.fillRect(a, b + k * .72, l, k * .3); tables(a, b - 20, l, k * .78 + 20); }, .4));
  tuile("vCafe", 1024, 768, 512, 256, (x, y, w, h) => { g.fillStyle = "#26b5c8"; g.fillRect(x, y, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) vitre(x + 10 + i * 126, y + 10 + j * 122, 112, 112, j ? "#8fe0e8" : "#2a8fb8", j ? "#e2fbff" : "#7fd6ec"); });
  tuile("vSingh", 1536, 768, 512, 256, vitrine("#7a3b25", (a, b, l, k) => { tables(a, b, l, k); g.fillStyle = "rgba(122,59,37,.9)"; g.fillRect(a, b + k * .84, l, k * .2); }, .39));
  // Case unie blanche
  tuile("blanc", 1920, 0, 120, 120, (x, y, w, h) => { g.fillStyle = "#fff"; g.fillRect(x, y, w, h); });
  return textureDe(c, false, 4);
}

// ------------------------------------------------------------------ enseignes, graffitis, panneaux : une grande feuille qu'on remplit au fur et à mesure
const Enseignes = {
  W: 2048, H: 2560, tablettes: [], bas: 4, cache: new Map(),
  init() { [this.c, this.g] = toile(this.W, this.H); this.tablettes = []; this.bas = 4; this.cache.clear(); },
  // Réserve une case w x h sur la tablette qui fait le mieux et y dessine. Retourne [u0, v0, u1, v1].
  dessine(w, h, f) {
    const cherche = (perte) => { let t = null; for (const q of this.tablettes) if (q.h >= h && q.h <= h * perte + 8 && q.x + w + 4 <= this.W && (!t || q.h < t.h)) t = q; return t; };
    let t = cherche(1.35);
    if (!t && this.bas + h + 4 <= this.H) { this.tablettes.push((t = { x: 4, y: this.bas, h })); this.bas += h + 4; }
    if (!t && !(t = cherche(99))) { console.warn("feuille d'enseignes pleine"); t = { x: 4, y: 4, h }; }
    const x = t.x, y = t.y, g = this.g;
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); f(g, w, h); g.restore();
    t.x += w + 4;
    return [(x + 1) / this.W, 1 - (y + h - 1) / this.H, (x + w - 1) / this.W, 1 - (y + 1) / this.H];
  },
  // Pareil, mais un dessin demandé deux fois prend juste une case.
  unique(cle, w, h, f) {
    if (!this.cache.has(cle)) this.cache.set(cle, this.dessine(w, h, f));
    return this.cache.get(cle);
  },
  // Enseigne de commerce : fond, bordure, lettres. ratio = largeur / hauteur.
  commerce(t, fond, lettre, ratio) {
    const h = 64, w = Math.round(borne(h * ratio, 96, 660));
    return this.unique([t, fond, lettre, w].join("|"), w, h, (g) => {
      g.fillStyle = ENCRE; g.fillRect(0, 0, w, h); g.fillStyle = fond; rond(g, 4, 4, w - 8, h - 8, 10); g.fill();
      g.strokeStyle = lettre; g.globalAlpha = .55; g.lineWidth = 3; rond(g, 9.5, 9.5, w - 19, h - 19, 7); g.stroke(); g.globalAlpha = 1;
      texteAjuste(g, t, w / 2, h / 2, w - 30, 45, { col: lettre });
    });
  },
  texture() { return textureDe(this.c, false, 8); },
};

// ------------------------------------------------------------------ pictos ronds des enseignes qui dépassent sur le trottoir (case de 128)
const Pictos = (() => {
  const forme = (g, col, f, ep = 5) => { g.beginPath(); f(); g.fillStyle = col; g.fill(); if (ep) { g.lineWidth = ep; g.strokeStyle = ENCRE; g.lineJoin = "round"; g.stroke(); } };
  const trait = (g, col, ep, f) => { g.beginPath(); f(); g.lineWidth = ep; g.strokeStyle = col; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(); };
  return {
    pizza(g) { forme(g, "#ffc940", () => { g.moveTo(64, 104); g.lineTo(28, 40); g.quadraticCurveTo(64, 20, 100, 40); g.closePath(); }); trait(g, "#c9793a", 10, () => { g.moveTo(30, 38); g.quadraticCurveTo(64, 20, 98, 38); }); for (const [x, y] of [[52, 52], [76, 50], [64, 74]]) forme(g, "#e8352e", () => g.arc(x, y, 8, 0, TAU), 3); },
    sushi(g) { forme(g, "#fff", () => g.ellipse(64, 76, 40, 24, 0, 0, TAU)); forme(g, "#ff7f5c", () => g.ellipse(64, 58, 44, 20, 0, 0, TAU)); trait(g, "#ffd0be", 6, () => { g.moveTo(40, 52); g.lineTo(48, 66); g.moveTo(62, 46); g.lineTo(70, 66); g.moveTo(84, 48); g.lineTo(90, 60); }); },
    ciseaux(g) { trait(g, ENCRE, 13, () => { g.moveTo(38, 26); g.lineTo(80, 88); g.moveTo(90, 26); g.lineTo(48, 88); }); trait(g, "#dfe6f2", 6, () => { g.moveTo(38, 26); g.lineTo(80, 88); g.moveTo(90, 26); g.lineTo(48, 88); }); trait(g, "#ff5fa0", 9, () => { g.arc(42, 96, 12, 0, TAU); g.moveTo(98, 96); g.arc(86, 96, 12, 0, TAU); }); },
    lunettes(g) { trait(g, ENCRE, 9, () => { g.arc(40, 66, 20, 0, TAU); g.moveTo(108, 66); g.arc(88, 66, 20, 0, TAU); g.moveTo(58, 60); g.quadraticCurveTo(64, 54, 70, 60); }); },
    pomme(g) { forme(g, "#ee3f3a", () => { g.arc(50, 70, 25, 0, TAU); g.arc(78, 70, 25, 0, TAU); }); forme(g, "#ee3f3a", () => g.ellipse(64, 72, 34, 28, 0, 0, TAU), 0); trait(g, "#7a4a2a", 7, () => { g.moveTo(64, 48); g.lineTo(68, 28); }); forme(g, "#58c04a", () => g.ellipse(84, 32, 15, 8, -.4, 0, TAU), 4); },
    fourchette(g) { trait(g, ENCRE, 8, () => { g.moveTo(46, 24); g.lineTo(46, 104); g.moveTo(34, 24); g.lineTo(34, 46); g.quadraticCurveTo(46, 62, 58, 46); g.lineTo(58, 24); g.moveTo(84, 104); g.lineTo(84, 24); g.quadraticCurveTo(106, 44, 86, 66); }); },
    pain(g) { forme(g, "#e8a04a", () => g.ellipse(64, 64, 46, 22, -.5, 0, TAU)); trait(g, "#fff0cf", 7, () => { g.moveTo(44, 62); g.lineTo(54, 80); g.moveTo(60, 50); g.lineTo(72, 70); g.moveTo(80, 42); g.lineTo(88, 56); }); },
    bonbon(g) { forme(g, "#ffd34d", () => { g.moveTo(42, 64); g.lineTo(14, 44); g.lineTo(14, 84); g.closePath(); g.moveTo(86, 64); g.lineTo(114, 44); g.lineTo(114, 84); g.closePath(); }); forme(g, "#ff5fa0", () => g.arc(64, 64, 27, 0, TAU)); trait(g, "#fff", 7, () => { g.arc(64, 64, 14, .4, 4.4); }); },
    dollar(g) { texteAjuste(g, "$", 64, 66, 100, 96, { col: "#2fae5a", trait: ENCRE, ep: 10 }); },
    bol(g) { trait(g, "#c9793a", 7, () => { g.moveTo(74, 60); g.lineTo(104, 18); g.moveTo(86, 60); g.lineTo(114, 24); }); forme(g, "#e8352e", () => { g.arc(64, 60, 40, 0, Math.PI); g.closePath(); }); trait(g, "#ffe04a", 7, () => { g.moveTo(34, 72); g.lineTo(94, 72); }); },
    tasse(g) { forme(g, "#fff", () => { g.moveTo(30, 46); g.lineTo(86, 46); g.lineTo(80, 100); g.lineTo(36, 100); g.closePath(); }); trait(g, ENCRE, 7, () => g.arc(90, 68, 14, -1.4, 1.5)); trait(g, "#b98a64", 6, () => { g.moveTo(46, 36); g.quadraticCurveTo(38, 28, 48, 18); g.moveTo(68, 36); g.quadraticCurveTo(60, 28, 70, 18); }); },
    velo(g) { trait(g, ENCRE, 7, () => { g.arc(34, 80, 20, 0, TAU); g.moveTo(114, 80); g.arc(94, 80, 20, 0, TAU); }); trait(g, "#ff7a2e", 8, () => { g.moveTo(34, 80); g.lineTo(52, 46); g.lineTo(82, 46); g.lineTo(62, 80); g.lineTo(34, 80); g.moveTo(52, 46); g.lineTo(62, 80); g.moveTo(94, 80); g.lineTo(80, 36); g.lineTo(94, 34); }); },
    montagne(g) { forme(g, "#6f8fd0", () => { g.moveTo(14, 98); g.lineTo(58, 30); g.lineTo(114, 98); g.closePath(); }); forme(g, "#fff", () => { g.moveTo(44, 52); g.lineTo(58, 30); g.lineTo(78, 54); g.lineTo(66, 50); g.lineTo(58, 60); g.closePath(); }, 4); },
    poulet(g) { forme(g, "#e8863a", () => g.ellipse(54, 54, 34, 27, -.7, 0, TAU)); trait(g, ENCRE, 17, () => { g.moveTo(76, 78); g.lineTo(98, 100); }); trait(g, "#fff3e0", 9, () => { g.moveTo(76, 78); g.lineTo(98, 100); }); forme(g, "#fff3e0", () => { g.arc(104, 96, 8, 0, TAU); g.arc(95, 106, 8, 0, TAU); }, 0); },
    pates(g) { forme(g, "#fff", () => g.ellipse(64, 84, 46, 18, 0, 0, TAU)); trait(g, "#ffcf4a", 8, () => { g.arc(64, 66, 26, 0, TAU); g.moveTo(80, 66); g.arc(64, 66, 14, 0, TAU); }); forme(g, "#e8352e", () => g.arc(64, 48, 13, 0, TAU), 4); },
    chaise(g) { forme(g, "#d8503c", () => rond(g, 36, 22, 50, 46, 10)); forme(g, "#ee7a5c", () => rond(g, 28, 64, 68, 20, 9)); trait(g, ENCRE, 7, () => { g.moveTo(36, 86); g.lineTo(34, 108); g.moveTo(88, 86); g.lineTo(90, 108); }); },
    flamme(g) { forme(g, "#ff7a2e", () => { g.moveTo(64, 16); g.quadraticCurveTo(104, 58, 92, 90); g.quadraticCurveTo(64, 122, 36, 90); g.quadraticCurveTo(26, 64, 48, 46); g.quadraticCurveTo(58, 54, 64, 16); }); forme(g, "#ffd34d", () => g.ellipse(64, 88, 15, 20, 0, 0, TAU), 0); },
  };
})();
const PICTO_DE = {
  "PASTAMALFI": "pates", "POULET FRIT": "poulet", "COIFFURE": "ciseaux", "SOUCHI": "sushi", "LES BINOCLES": "lunettes", "REMBOURRAGE A&B": "chaise", "POULET FOU": "poulet", "FRUITERIE": "pomme",
  "MARCHÉ DU BOULEVARD": "pomme", "SALON MONK": "ciseaux", "RESTO DU COIN": "fourchette", "PIZZA SILVANA": "pizza", "SOUS-MARINS": "pain", "UMAI SUSHI & POKÉ": "sushi", "BICYCLES EDDY": "velo",
  "BISTRO KILIMANJARO": "montagne", "AVEC LE TEMPS": "pain", "CANDYLABS CONFISERIE": "bonbon", "CHEZ PING": "bol", "DOLLARIUM": "dollar", "BOOM J'S": "flamme", "MONK CAFÉ": "tasse", "CAISSE": "dollar",
};
