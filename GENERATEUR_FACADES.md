# Le générateur de façades

Comment une bâtisse passe de l'image au jeu, sans rien inventer pis toujours de la même façon : la façade, la profondeur, les côtés pis la précision. Les règles obligatoires sont dans [PROMPT-MAP.md](PROMPT-MAP.md); les priorités, dans [VISION_ET_PROMPT_ORIGINAL.md](VISION_ET_PROMPT_ORIGINAL.md).

## Le chemin
1. **Le relevé :** la fiche de la bâtisse, `RELEVES_RUES/<rue>/maisons/<numéro OSM>.json`, dit d'où vient chaque affaire pis à quel point on est sûr ([MODELE_FICHE.md](RELEVES_RUES/MODELE_FICHE.md)).
2. **La fiche de façade :** `FACADES[<numéro OSM>]` dans `js/facades.js`, écrite pièce par pièce (`el`) ou par `maisonFace({...})` / `plex({...})` à partir de quelques mesures.
3. **Le dessin :** `facadeReelle` (`js/ville.js`) bâtit la façade avec les pièces de `ELEMENTS` ([BIBLIOTHEQUE_ARCHITECTURALE.md](BIBLIOTHEQUE_ARCHITECTURALE.md)).

## Une fiche FACADES
| Champ | Ce que c'est |
|---|---|
| `n` | le nombre d'étages |
| `H` | la hauteur de la façade, en mètres |
| `mur` | la couleur du mur |
| `mat` | le matériau du mur : `"brique"` (le défaut), `"pierre"` ou `"uni"` |
| `t` | la couleur des garnitures pis du couronnement |
| `p` | le couronnement du haut; `"aucune"` = pas de couronnement (sous un toit en pente, par exemple) |
| `el` | les pièces de la façade sur Monk : `["sorte", ...mesures]` |
| `R` | la façade sur une autre rue que Monk (un coin, ou les nouvelles rues), avec son propre `el` |
| `segs`, `Rsegs` | plusieurs bouts de façade d'une même bâtisse, sur Monk (`segs`) ou sur l'autre rue (`Rsegs`) |
| `retire`, `aplatir` | des corrections de l'empreinte OSM : enlever un bout que le cadastre a dessiné de trop, aligner des points |

Les autres champs, pis la ligne de code exacte qui lit chacun : le tableau généré plus bas.

## maisonFace pis plex
Les deux écrivent une fiche complète à partir de mesures : le nombre d'étages (`n`), la hauteur du rez au-dessus du trottoir (`y0`), la hauteur d'un étage (`hE`), la hauteur relevée (`Hr`, qui met la façade à l'échelle), les couleurs (`mur`, `fc` pour les cadres, `t`), les rangées d'ouvertures par étage (`e`), les balcons (`g`), les escaliers (`s`), les perrons (`pe`), les soupiraux (`ss`), les auvents (`aw`), la corniche (`cor`), le toit (`m`, `toit`). La liste au complet est dans les tableaux plus bas.

## La profondeur, bâtisse par bâtisse
> **Approuvée par Éric le 28 déc. 2026** (le prompt, « Nouvelles rues : la façade d'abord », révision 74). Les rues déjà bâties gardent leurs 12 m tant qu'Éric a pas vu les résultats de l'outil de profondeur pis donné son OK pour changer les bâtisses du jeu.

Le but : jamais une façade en carton, d'aucune caméra, pis rien de bâti que personne voit.

1. **Les caméras du jeu :** celle de la course (la piste ±4 m, à 1,6 pis 3 m de haut), celle du survol d'avant la course (de haut pis en biais), pis l'arrivée. C'est dans les virages pis aux intersections qu'on voit le plus les côtés.
2. **Les côtés de chaque bâtisse :** la carte donne une lettre à chaque côté de l'empreinte (`outils/carte/genere_carte.py`) : M = la façade sur Monk, R = une façade sur une autre rue, P = collé à une autre bâtisse, A = un côté libre.
3. **Ce qu'on fait de chaque côté :**
   - M pis R : la façade, en qualité maximale.
   - P : jamais vu, pas de mur (règle « Murs collés »).
   - A, ou un côté qu'on voit d'un virage, d'un coin, par un trou entre deux bâtisses, par une ruelle ou du survol : fait comme les images le montrent, sur sa vraie longueur, sans fenêtre inventée.
   - L'arrière : une boîte fermée unie, sans détails, quand il est vraiment jamais vu; d'après les images s'il se voit.
4. **La profondeur :** celle de l'empreinte OSM, la vraie, dès qu'un côté, l'arrière ou le toit se voit. On raccourcit juste ce qu'aucune caméra voit, pis jamais au point de voir le bout d'une bâtisse. Pas de profondeur pareille pour toutes (ni 12 m, ni deux pieds) sans cette vérification.
5. **La vérification :** `python3 outils/controles/profondeur.py [rue]` (bâti le 28 déc. 2026). Pour chaque bâtisse, d'après les vraies caméras du jeu (la piste aux 5 m, à −4, 0 pis 4 m du milieu, à 1,6 pis 3 m de haut; le survol, aux 9 pas) pis une grille des hauteurs de la ville : sa façade vue ou pas de la piste, jusqu'où ses côtés se voient, son fond, son toit du survol, pis la profondeur minimale qu'il lui faut. Une boîte de 12 m s'essaie aussi plus longue (jusqu'à 30 m) : si on voit encore son côté au bout, elle est trop courte. Les résultats : `RELEVES_RUES/<rue>/profondeur.json` (une ligne par bâtisse, avec son verdict), le tableau « profondeur » de `rue.md` pis le résumé de `PROGRESSION.md`. `outils/mesures/mesure3.py` compte, pour la ville au complet, ce que ni la piste ni le survol voient (18 % de la géométrie le 28 déc. 2026).
6. **Le premier résultat (28 déc. 2026, rien changé dans le jeu) :** sur Denonville, 33 boîtes de 12 m sur 53 sont trop courtes vues de la piste (surtout du parc Émery-Sauvé au départ, du passage pis des trous entre les maisons); sur Cardinal, 1 sur 11; sur Monk, aucune, pis 78 bâtisses ont un fond qu'aucune caméra voit (il peut rester une boîte unie). Les bâtisses du jeu changent juste quand Éric a vu ces résultats pis donné son OK.

## La précision
- Les mesures se prennent sur l'image avec des repères connus : une porte fait environ 2,1 m, une marche 18 cm, un étage de plex 3 m (les standards, 4 pis 5).
- Les contours du jeu se dessinent par-dessus l'image (`releve/contours.py`), pis on corrige jusqu'à ce que les bords, le toit pis les étages tombent dessus (« Du premier coup », 3).
- Les couleurs se prennent au soleil sur l'image, pis se comparent côte à côte avec l'éclairage du jeu (les standards, 7).

## Les règles
- **Rien d'inventé, rien de générique** (REGLES.md, 1 pis 2). Les valeurs par défaut de `maisonFace` pis `plex` (2 étages, rez à 1 m, étages de 3 m, cadres blancs) sont là pour que le code plante pas, pas pour remplacer un relevé : chaque valeur s'écrit d'après l'image, pis ce qu'on sait pas reste « inconnu » dans la fiche.
- **La profondeur :** voir plus haut (elle remplace la règle des 12 m depuis la révision 74 du prompt).
- **La même description seulement si c'est pareil :** deux maisons partagent une fiche juste si elles sont pareilles sur les images, pis on vérifie quand même la couleur pis les détails de chacune (les standards, 12).
- **Toujours le même résultat :** la même fiche donne la même façade, chaque fois. Le hasard du jeu (`hasard(graine)`, `js/outils.js`) est pris à la suite dans les grosses fonctions : ajouter ou enlever une affaire peut changer les voisines. Pour du neuf, une graine par bâtisse (son numéro OSM), jamais la suite partagée.
- **Changer une maison sans toucher aux autres :** on modifie juste sa fiche, pis on vérifie avec une image avant-après de cette bâtisse-là (règle « Avant-après »).
- **Calage :** si l'image pis le jeu concordent pas, on corrige la caméra, jamais le jeu (règle « Calage »).

## Les options de maisonFace
<!-- AUTO:DEBUT maisonface -->
_Généré par `outils/docs/index_bibliotheque.py` à partir du code : on l'écrit pas à la main._

`maisonFace(o)` commence à js/facades.js:1447. 27 options.

| Option | Défaut | La première ligne qui s'en sert |
|---|---|---|
| `n` | `2` | `const el = [], n = o.n ?? 2, fc = o.fc ?? "#f4f3ef", t = o.t ?? "#e2ddd4"; let y0 = o.y0 ?? 1, hE = o.hE ?? 3, par = o.…` |
| `fc` | `"#f4f3ef"` | `const el = [], n = o.n ?? 2, fc = o.fc ?? "#f4f3ef", t = o.t ?? "#e2ddd4"; let y0 = o.y0 ?? 1, hE = o.hE ?? 3, par = o.…` |
| `t` | `"#e2ddd4"` | `const el = [], n = o.n ?? 2, fc = o.fc ?? "#f4f3ef", t = o.t ?? "#e2ddd4"; let y0 = o.y0 ?? 1, hE = o.hE ?? 3, par = o.…` |
| `y0` | `1` | `const el = [], n = o.n ?? 2, fc = o.fc ?? "#f4f3ef", t = o.t ?? "#e2ddd4"; let y0 = o.y0 ?? 1, hE = o.hE ?? 3, par = o.…` |
| `hE` | `3` | `const el = [], n = o.n ?? 2, fc = o.fc ?? "#f4f3ef", t = o.t ?? "#e2ddd4"; let y0 = o.y0 ?? 1, hE = o.hE ?? 3, par = o.…` |
| `par` | `.5` | `const el = [], n = o.n ?? 2, fc = o.fc ?? "#f4f3ef", t = o.t ?? "#e2ddd4"; let y0 = o.y0 ?? 1, hE = o.hE ?? 3, par = o.…` |
| `Hr` |  | `if (o.Hr) { const base = y0 + n * hE; if (o.m \|\| o.toit) k = o.Hr / base; else if (o.Hr < base + par) { par = Math.mi…` |
| `m` | `o.toit` | `if (o.Hr) { const base = y0 + n * hE; if (o.m \|\| o.toit) k = o.Hr / base; else if (o.Hr < base + par) { par = Math.mi…` |
| `toit` |  | `if (o.Hr) { const base = y0 + n * hE; if (o.m \|\| o.toit) k = o.Hr / base; else if (o.Hr < base + par) { par = Math.mi…` |
| `pierre` |  | `if (o.pierre) el.push(["bande", 0, 1, o.pierre[0], o.pierre[1], o.pierre[2] \|\| "#9a9690", .02, "pierre"]);` |
| `clin` |  | `if (o.clin) el.push(["clin", 0, 1, o.clin[0], o.clin[1], o.clin[2] \|\| o.mur, o.clin[3], o.clin[4]]);` |
| `mur` |  | `if (o.clin) el.push(["clin", 0, 1, o.clin[0], o.clin[1], o.clin[2] \|\| o.mur, o.clin[3], o.clin[4]]);` |
| `v` | `[]` | `for (const v of o.v \|\| []) el.push(["bande", v[0], v[1], v[2] ?? 0, v[3] ?? H, v[4], .03]);` |
| `e` | `[]` | `(o.e \|\| []).forEach((r, k) => { const b = y0 + k * hE; for (const [s, a, z, q = {}] of r) {` |
| `lin` |  | `else { el.push(["fen", a, z, b + (q.h0 ?? .85) * k, b + (q.h1 ?? 2.25) * k, q.s \|\| "guil", q.c \|\| fc, k ? "noir+voi…` |
| `ss` | `[]` | `for (const [a, z] of o.ss \|\| []) el.push(["fen", a, z, .12, Math.max(.3, y0 - .25), "fixe", fc, "noir", { appui: fals…` |
| `g` | `[]` | `for (const [k, a, z, f, q = {}] of o.g \|\| []) { const y = y0 + k * hE, pr = q.prof ?? 1.3;` |
| `s` | `[]` | `for (const s of o.s \|\| []) {` |
| `aw` | `[]` | `for (const [k, a, z, c] of o.aw \|\| []) { const b = y0 + k * hE; el.push(["auvent", a, z, b + 2.35 * k, b + 2.7 * k, .…` |
| `pe` | `[]` | `for (const [a, z, f, pr] of o.pe \|\| []) el.push(["perron", a, z, y0, pr ?? .25, "#b7b2aa", f ? fer(f) : undefined]);` |
| `ch` |  | `if (o.ch) { el.push(["chaine", 0, .1, H, o.ch]); el.push(["chaine", 1, .1, H, o.ch]); }` |
| `cor` |  | `if (o.cor) el.push(["corniche", H + .1, H + .45, o.cor, .14]);` |
| `dents` |  | `if (o.dents) el.push(["dents", H - .05, H + .35, o.dents]);` |
| `toitH` | `1.6` | `if (o.toit) el.push(["pente", H - .05, H + (o.toitH \|\| 1.6), o.toitR \|\| 2.6, o.toit]); // le toit en pente part du …` |
| `toitR` | `2.6` | `if (o.toit) el.push(["pente", H - .05, H + (o.toitH \|\| 1.6), o.toitR \|\| 2.6, o.toit]); // le toit en pente part du …` |
| `plus` | `[]` | `for (const p of o.plus \|\| []) { const q = p.slice(); if (k !== 1) for (const i of IY[q[0]] \|\| []) q[i] *= k; el.pus…` |
| `mat` | `"brique"` | `return { n, H: H + (o.m ? 1 : o.toit ? 0 : par), mur: o.mur, mat: o.mat \|\| "brique", t, p: o.m \|\| o.toit ? "aucune"…` |
<!-- AUTO:FIN maisonface -->

## Les options de plex
<!-- AUTO:DEBUT plex -->
_Généré par `outils/docs/index_bibliotheque.py` à partir du code : on l'écrit pas à la main._

`plex(o)` commence à js/facades.js:1314. 19 options.

| Option | Défaut | La première ligne qui s'en sert |
|---|---|---|
| `y0` | `1` | `const el = [], y0 = o.y0 ?? 1, hE = 3, n = o.n \|\| 2, fc = o.fc \|\| "#f4f3ef", t = o.t \|\| "#e8e6e1", FER = { n: "#1…` |
| `n` | `2` | `const el = [], y0 = o.y0 ?? 1, hE = 3, n = o.n \|\| 2, fc = o.fc \|\| "#f4f3ef", t = o.t \|\| "#e8e6e1", FER = { n: "#1…` |
| `fc` | `"#f4f3ef"` | `const el = [], y0 = o.y0 ?? 1, hE = 3, n = o.n \|\| 2, fc = o.fc \|\| "#f4f3ef", t = o.t \|\| "#e8e6e1", FER = { n: "#1…` |
| `t` | `"#e8e6e1"` | `const el = [], y0 = o.y0 ?? 1, hE = 3, n = o.n \|\| 2, fc = o.fc \|\| "#f4f3ef", t = o.t \|\| "#e8e6e1", FER = { n: "#1…` |
| `pi` |  | `if (o.pi) el.push(["bande", 0, 1, 0, o.pi, "#9a9690", .02, "pierre"]);` |
| `v` | `[]` | `for (const [a, z, c] of o.v \|\| []) el.push(["bande", a, z, 0, y0 + n * hE, c, .03]);` |
| `e` | `[]` | `(o.e \|\| []).forEach((r, k) => { const b = y0 + k * hE; for (const [s, a, z] of r) {` |
| `pc` | `"#f4f3ef"` | `if (s === "p") el.push(["porte", a, z, 2.05, "vitree", { couleur: o.pc \|\| "#f4f3ef", y: b }]);` |
| `ss` | `[]` | `for (const [a, z] of o.ss \|\| []) el.push(["fen", a, z, .12, Math.max(.3, y0 - .25), "fixe", fc, "noir", { appui: fals…` |
| `b` | `[]` | `for (const [k, a, z, c] of o.b \|\| []) el.push(["baie", a, z, y0 + k * hE + .3, .6, c \|\| "#f2f1ee"]);` |
| `g` | `[]` | `for (const [k, a, z, f, toit] of o.g \|\| []) { const y = y0 + k * hE; el.push(["balcon", a, z, y, 1.3, k ? "#c9c6bf" :…` |
| `s` | `[]` | `for (const [a, sens, f] of o.s \|\| []) el.push(["escalier", a, sens, y0 + hE, fer(f)]);` |
| `pe` | `[]` | `for (const [a, z, f] of o.pe \|\| []) el.push(["perron", a, z, y0, 1.2, "#b7b2aa", fer(f)]);` |
| `bd` |  | `if (o.bd) el.push(["bande", 0, 1, y0 + hE - .16, y0 + hE - .02, t, .03]);` |
| `cor` |  | `if (o.cor) el.push(["corniche", y0 + n * hE + .15, y0 + n * hE + .5, o.cor, .14]);` |
| `m` | `o.toit ? "aucune" : "plat"` | `if (o.m) el.push(["pente", y0 + n * hE - .1, y0 + n * hE + .9, .55, o.m]);` |
| `toit` |  | `if (o.toit) el.push(["pente", y0 + n * hE, y0 + n * hE + 2.2, 2.6, o.toit]);` |
| `mur` |  | `return { n, H: y0 + n * hE + (o.m ? 1 : o.toit ? 2.4 : .5), mur: o.mur, mat: o.mat \|\| "brique", t, p: o.m \|\| o.toit…` |
| `mat` | `"brique"` | `return { n, H: y0 + n * hE + (o.m ? 1 : o.toit ? 2.4 : .5), mur: o.mur, mat: o.mat \|\| "brique", t, p: o.m \|\| o.toit…` |
<!-- AUTO:FIN plex -->

## Les champs de FACADES lus par js/ville.js
<!-- AUTO:DEBUT champs -->
_Généré par `outils/docs/index_bibliotheque.py` à partir du code : on l'écrit pas à la main._

14 champs lus sous `F` ou `F0` (la fiche de la bâtisse) dans js/ville.js.

| Champ | Où | La première ligne qui le lit |
|---|---|---|
| `mat` | js/ville.js:779 | `const mat = F.mat === "pierre" ? "pierre" : F.mat === "uni" ? "uni" : "mur";` |
| `el` | js/ville.js:780 | `const trous = F.el.filter((e) => e[0] === "porte" && e[5] && e[5].recul).map((e) => [e[1] * L, e[2] * L, (e[5].y != nul…` |
| `t` | js/ville.js:783 | `const t = teinte(F.t \|\| b.t \|\| "#e2ddd4");` |
| `p` | js/ville.js:787 | `if (F.p !== "aucune") couronne(A, { t: F.t \|\| b.t, p: F.p \|\| b.p }, L, H, c);` |
| `retire` | js/ville.js:823 | `const pts = paires(b.pt); if (F0 && F0.retire) return pts.filter((p, i) => !F0.retire.includes(i)); // une galerie que …` |
| `aplatir` | js/ville.js:824 | `if (!F0 \|\| !F0.aplatir) return pts;` |
| `n` | js/ville.js:830 | `const F0 = FACADES[b.id], pts = aplatie(F0, b), fc = F0 && F0.retire ? [...b.f].filter((x, i) => !F0.retire.includes(i)…` |
| `H` | js/ville.js:830 | `const F0 = FACADES[b.id], pts = aplatie(F0, b), fc = F0 && F0.retire ? [...b.f].filter((x, i) => !F0.retire.includes(i)…` |
| `mur` | js/ville.js:830 | `const F0 = FACADES[b.id], pts = aplatie(F0, b), fc = F0 && F0.retire ? [...b.f].filter((x, i) => !F0.retire.includes(i)…` |
| `segs` | js/ville.js:832 | `const fc2 = F0 && F0.el && !F0.segs && fc.indexOf("M") < 0 ? devantDe(pts, distMonk, "M", fc) : fc; // une façade de Mo…` |
| `seg` | js/ville.js:843 | `if (F0 && F0.seg && F0.seg[k]) { facadeReelle(A, b, L, H, Object.assign({ mat: F0.mat, t: F0.t, p: F0.p }, F0.seg[k]), …` |
| `R` | js/ville.js:844 | `if (code === "R" && F0 && (F0.R \|\| F0.Rsegs)) { const f = F0.R \|\| F0.Rsegs[iR++]; if (f) { A.recul = b.nv ? reculCo…` |
| `Rsegs` | js/ville.js:844 | `if (code === "R" && F0 && (F0.R \|\| F0.Rsegs)) { const f = F0.R \|\| F0.Rsegs[iR++]; if (f) { A.recul = b.nv ? reculCo…` |
| `tour` | js/ville.js:845 | `if (F0 && F0.tour && L > 2.4) { facadeReelle(A, b, L, H, { mat: "brique", t: F0.t \|\| "#e2ddd4", p: "plat", el: elTour…` |
<!-- AUTO:FIN champs -->
