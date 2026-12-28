# La bibliothèque architecturale de Lasnier Kart

Toutes les pièces que le jeu sait déjà bâtir, à la même place : on réutilise avant de coder du neuf, pis on voit tout de suite ce qui manque. La référence centrale reste [VISION_ET_PROMPT_ORIGINAL.md](VISION_ET_PROMPT_ORIGINAL.md) : si quelque chose ici la contredit, c'est elle qui gagne.

Les tableaux viennent du code : `python3 outils/docs/index_bibliotheque.py` les refait. On les écrit jamais à la main; après un ajout dans le code, on relance le script.

## Où sont les affaires

| Dans | Quoi |
|---|---|
| `js/ville.js` → `ELEMENTS` | Les pièces de façade (bande, fenêtre, porte, balcon, escalier, corniche, enseigne…). Une façade, c'est une liste de pièces. |
| `js/ville.js` → `Speciaux` | Les bâtisses trop spéciales pour une liste de pièces (Singh Horton, Green Stop, la caserne, la caisse…). |
| `js/ville.js` → `FEN` | Les vieilles fiches de fenêtres (rez pis étages), d'avant `FACADES`. |
| `js/facades.js` → `Vitres` | Ce qu'on voit dans les vitres, en couches séparées par « + » (ex. `"noir+store40"`). |
| `js/facades.js` → `FACADES` | Une fiche de façade par bâtisse, sous son numéro OSM ([GENERATEUR_FACADES.md](GENERATEUR_FACADES.md)). |
| `js/facades.js` → `maisonFace`, `plex` | Les deux générateurs qui écrivent une fiche à partir de quelques mesures. |
| `js/textures.js` → `Matieres` | Les textures peintes (brique, pierre, asphalte, trottoir, gazon…). |
| `js/ville.js`, les fonctions | Le mobilier urbain, la signalisation, la végétation pis tout le reste de la rue. |

## Pour s'en servir
- Une pièce qui existe passe avant une pièce neuve. Si aucune fait ce que l'image montre, on en ajoute une dans `ELEMENTS` avec un nom français, pis on relance le script.
- Les mesures : x = la fraction de la largeur de la façade vue de la rue, de gauche (0) à droite (1); y = les mètres à partir du trottoir (l'en-tête de `js/facades.js`).
- Une pièce va juste là où les images la montrent (REGLES.md, règles 1 pis 2).

## Les pièces de façade (ELEMENTS)
<!-- AUTO:DEBUT elements -->
_Généré par `outils/docs/index_bibliotheque.py` à partir du code : on l'écrit pas à la main._

33 en tout.

| Nom | Paramètres | Où | Utilisée (fois dans le code) | Note dans le code |
|---|---|---|---|---|
| `rampe` | `(A, L, e)` | js/ville.js:536 | 2 |  |
| `garde` | `(A, L, [, a, z, y, prof, cotes = "", col])` | js/ville.js:545 | 23 |  |
| `photo` | `(A, L, [, a, z, y0, y1, nom])` | js/ville.js:552 | 1 |  |
| `bande` | `(A, L, e, c, t, trous, ouv)` | js/ville.js:553 | 179 | les bandes sont trouées vis-à-vis des portes reculées; avec { troue: true }, aussi vis-à-vis des vitrines, fe… |
| `bande1` | `(A, x0, x1, y0, y1, [, , , , , col, pr = .035, mat], Y0 = y0, Y1 = y1)` | js/ville.js:565 | 0 | Y0, Y1 : la bande au complet (le dégradé suit la bande, pas le morceau) |
| `vit` | `(A, L, e, c)` | js/ville.js:571 | 146 |  |
| `vit1` | `(A, L, [, a, z, y0, y1, contenu, cadre, o = {}])` | js/ville.js:588 | 0 |  |
| `fen` | `(A, L, e, c, t)` | js/ville.js:596 | 166 |  |
| `fen1` | `(A, L, [, a, z, y0, y1, sorte, cadre, contenu, o = {}], c, t)` | js/ville.js:597 | 0 |  |
| `porte` | `(A, L, [, a, z, h, sorte, o = {}], c)` | js/ville.js:609 | 253 |  |
| `ens` | `(A, L, [, a, z, y0, y1, texte, fond, lettres, o = {}])` | js/ville.js:635 | 52 |  |
| `balcon` | `(A, L, [, a, z, y, pr, col, fer])` | js/ville.js:646 | 79 |  |
| `auvent` | `(A, L, [, a, z, y0, y1, pr, c1, c2])` | js/ville.js:647 | 23 |  |
| `auventT` | `(A, L, [, a, z, y0, y1, pr, col, dessin])` | js/ville.js:648 | 5 | un auvent de toile avec son lettrage peint sur la pente |
| `chaine` | `(A, L, [, a, y0, y1, col])` | js/ville.js:653 | 9 |  |
| `baie` | `(A, L, [, a, z, h, pr, col])` | js/ville.js:654 | 2 | une baie arrondie en saillie (brique), avec son dessus plat |
| `pignon` | `(A, L, [, a, z, y0, h, pr, col])` | js/ville.js:658 | 3 | un pignon de pierre en saillie : deux piliers, le linteau, le triangle, les rampants |
| `dents` | `(A, L, [, y0, y1, col])` | js/ville.js:666 | 14 |  |
| `corniche` | `(A, L, [, y0, y1, col, pr = .25])` | js/ville.js:667 | 18 |  |
| `boite` | `(A, L, [, a, z, y0, y1, pr, col])` | js/ville.js:668 | 88 |  |
| `lame` | `(A, L, [, a, y0, y1, pr, texte, fond, lettres, cadre])` | js/ville.js:670 | 2 |  |
| `escalier` | `(A, L, [, a, sens, h, col, dz])` | js/ville.js:680 | 20 | dz : l'escalier au complet plus proche (négatif) ou plus loin du mur |
| `arc` | `(A, L, [, a, z, y, fl, dedans, brique, ep = .2])` | js/ville.js:686 | 5 |  |
| `colonne` | `(A, L, [, a, y0, y1, prof, cote, col])` | js/ville.js:698 | 12 |  |
| `fronton` | `(A, L, [, a, z, y, h, prof, col])` | js/ville.js:703 | 7 |  |
| `volee` | `(A, L, [, a, z, y, z0, z1, col, fer])` | js/ville.js:712 | 1 |  |
| `perron` | `(A, L, [, a, z, y, prof, col, fer])` | js/ville.js:718 | 16 |  |
| `pente` | `(A, L, [, y0, y1, recul, col, deb = .3])` | js/ville.js:724 | 12 |  |
| `lampe` | `(A, L, [, a, y, col])` | js/ville.js:729 | 6 |  |
| `droit` | `(A, L, [, a, b, h, z = 1.4, w = .95, col, fer])` | js/ville.js:737 | 33 |  |
| `colimacon` | `(A, L, [, a, z, r, h, col, sens = 1])` | js/ville.js:754 | 1 |  |
| `clin` | `(A, L, [, a, z, y0, y1, col, pas, vert])` | js/ville.js:767 | 2 |  |
| `boiteZ` | `(A, L, [, a, z, y0, y1, z0, z1, col])` | js/ville.js:773 | 5 |  |
<!-- AUTO:FIN elements -->

## Les bâtisses spéciales (Speciaux)
<!-- AUTO:DEBUT speciaux -->
_Généré par `outils/docs/index_bibliotheque.py` à partir du code : on l'écrit pas à la main._

8 en tout.

| Nom | Paramètres | Où | Note dans le code |
|---|---|---|---|
| `singh` | `(A, b, L, H, code)` | js/ville.js:894 |  |
| `greenstop` | `(A, b, L, H, code, R, dx, dz)` | js/ville.js:977 |  |
| `caserne` | `(A, b, L, H, code)` | js/ville.js:1045 |  |
| `cafe` | `(A, b, L, H, code, R)` | js/ville.js:1136 |  |
| `murale` | `(A, b, L, H, code, R, dx, dz)` | js/ville.js:1155 |  |
| `ecole` | `(A, b, L, H, code, R)` | js/ville.js:1158 |  |
| `caisse` | `(A, b, L, H, code, R, dx)` | js/ville.js:1201 |  |
| `moderne` | `(A, b, L, H, code, R)` | js/ville.js:1312 |  |
<!-- AUTO:FIN speciaux -->

## Ce qu'on voit dans les vitres (Vitres)
<!-- AUTO:DEBUT vitres -->
_Généré par `outils/docs/index_bibliotheque.py` à partir du code : on l'écrit pas à la main._

20 en tout.

| Nom | Paramètres | Où | Note dans le code |
|---|---|---|---|
| `noir` | `(g, w, h)` | js/facades.js:17 |  |
| `clair` | `(g, w, h)` | js/facades.js:18 | la vitre reflète le ciel |
| `dedans` | `(g, w, h, p, a)` | js/facades.js:19 | intérieur éclairé (couleur des murs) |
| `store` | `(g, w, h, p = 100, a)` | js/facades.js:20 |  |
| `storeB` | `(g, w, h, p = 100)` | js/facades.js:21 |  |
| `venitien` | `(g, w, h, p = 100, a)` | js/facades.js:22 |  |
| `rideau` | `(g, w, h, p, a)` | js/facades.js:23 |  |
| `rideaux` | `(g, w, h, p, a)` | js/facades.js:24 | fermés |
| `voile` | `(g, w, h, p = 100)` | js/facades.js:25 |  |
| `film` | `(g, w, h, p = 100, a)` | js/facades.js:26 | pellicule givrée / opaque |
| `papier` | `(g, w, h, p = 100, a)` | js/facades.js:27 |  |
| `placard` | `(g, w, h)` | js/facades.js:28 |  |
| `carton` | `(g, w, h, p = 40)` | js/facades.js:29 |  |
| `noirmat` | `(g, w, h, p = 100, a)` | js/facades.js:30 |  |
| `clim` | `(g, w, h)` | js/facades.js:31 |  |
| `affiches` | `(g, w, h, n = 3, a)` | js/facades.js:32 | des affiches collées dans la vitrine, aux couleurs vues sur la photo |
| `ouvert` | `(g, w, h)` | js/facades.js:36 |  |
| `livres` | `(g, w, h)` | js/facades.js:37 |  |
| `plantes` | `(g, w, h)` | js/facades.js:38 |  |
| `rayons` | `(g, w, h, p, a)` | js/facades.js:39 | les tablettes du magasin, vues par la vitrine |
<!-- AUTO:FIN vitres -->

## Les textures (Matieres)
<!-- AUTO:DEBUT matieres -->
_Généré par `outils/docs/index_bibliotheque.py` à partir du code : on l'écrit pas à la main._

10 en tout.

| Nom | Paramètres | Où | Note dans le code |
|---|---|---|---|
| `brique` | `()` | js/textures.js:45 | carreau de 2,4 m, presque blanc : la couleur vient du mur |
| `pierre` | `()` | js/textures.js:56 | carreau de 4 m, gros blocs taillés |
| `asphalte` | `()` | js/textures.js:72 | carreau de 8 m : le grain fin de l'asphalte, sans taches (elles se répétaient en carreaux; réaliste, déc. 202… |
| `trottoir` | `()` | js/textures.js:78 | carreau de 3 m, deux dalles de béton : le grain, les joints plus foncés (réaliste, déc. 2026) |
| `pave` | `()` | js/textures.js:85 | carreau de 2 m, pavés de béton gris posés en panneresse |
| `dalles` | `()` | js/textures.js:96 | carreau de 2 m : dalles carrées de béton (35 cm) posées en diagonale, du gazon dans les joints (la place du m… |
| `fonte` | `()` | js/textures.js:109 |  |
| `regards` | `()` | js/textures.js:124 |  |
| `gazon` | `()` | js/textures.js:142 | carreau de 5 m : des brins de vert plus pâle pis plus foncé, sans taches blanches (réaliste, déc. 2026) |
| `grille` | `()` | js/textures.js:148 | garde-corps en fer forgé, 1 m x 1 m |
<!-- AUTO:FIN matieres -->

## Les vieilles fiches de fenêtres (FEN)
<!-- AUTO:DEBUT fen -->
_Généré par `outils/docs/index_bibliotheque.py` à partir du code : on l'écrit pas à la main._

15 bâtisses ont encore une vieille fiche de fenêtres (`FEN`, js/ville.js:475) : 547330002, 547330010, 547330005, 547330003, 547329998, 1046862583, 1046866425, 1046862582, 1046862581, 1046862580, 1046862586, 1046862592, 1046862589, 1046862588, 1046886049.
<!-- AUTO:FIN fen -->

## Les arbres pis les plantes
<!-- AUTO:DEBUT especes -->
_Généré par `outils/docs/index_bibliotheque.py` à partir du code : on l'écrit pas à la main._

| Table | Où | Entrées | Les noms |
|---|---|---|---|
| `FEUILLES` | js/arbres3d.js:114 | 16 | fevier, frene, argente, norvege, sucre, freeman, chicot, ginkgo, orme, chene, pommetier, pommetierPourpre, lilas, tilleul, ostryer, jardin |
| `P` | js/arbres3d.js:291 | 8 | frene, argente, fevier, orme, chicot, chene, norvege, lisse |
| `E` | js/arbres3d.js:326 | 17 | fevier, frene, argente, argentePyr, norvege, sucre, colonne, freeman, chicot, ginkgo, orme, chene, pommetier, pommetierPourpre, lilas, tilleul, ostryer |
| `ENV` | js/arbres3d.js:346 | 6 | rond, ovale, vase, etale, pyramide, colonne |
<!-- AUTO:FIN especes -->

## Toutes les fonctions de js/ville.js
<!-- AUTO:DEBUT fonctions -->
_Généré par `outils/docs/index_bibliotheque.py` à partir du code : on l'écrit pas à la main._

152 fonctions.

| Fonction | Paramètres | Où | Note dans le code |
|---|---|---|---|
| `hTrot` | `c, s` | js/ville.js:37 |  |
| `bordure` | `c, s` | js/ville.js:67 |  |
| `bosse` | `s, lat` | js/ville.js:79 |  |
| `courbe` | `c, s` | js/ville.js:92 | La bordure (\|lat\|) avec les coins ronds, comme le trottoir est bâti; null dans l'entrée d'une rue. |
| `dalle` | `f, s0, s1, l0, l1, y, col, ech = 3` | js/ville.js:103 | Dalle plate entre deux distances et deux écarts latéraux (l0 < l1). |
| `zone` | `mat, s0, s1, l0, l1, y, col, ech` | js/ville.js:106 |  |
| `ruban` | `mat, pts, demi, y, col, ech = 8` | js/ville.js:110 |  |
| `terrain` | `scene, mats` | js/ville.js:126 | Le gazon de fond : posé après les bâtisses, avec un trou là où l'entrée de la caisse descend sous le niveau de la rue. |
| `sol` | `scene, mats` | js/ville.js:133 |  |
| `fissures` |  | js/ville.js:304 |  |
| `marquage` |  | js/ville.js:321 |  |
| `damier` | `s, larg` | js/ville.js:372 |  |
| `fenetre` | `A, nom, x, y, w, h, t` | js/ville.js:387 |  |
| `balcon` | `A, x, y, w, prof, col, fer` | js/ville.js:393 |  |
| `auvent` | `A, x, w, y0, y1, prof, c1, c2` | js/ville.js:400 |  |
| `enseigne` | `A, txt, fond, lettre, cx, y, wMax, h = .84` | js/ville.js:410 |  |
| `drapeau` | `A, nom, x, y, col` | js/ville.js:416 | Enseigne ronde qui dépasse : c'est elle qu'on voit en roulant. |
| `couronne` | `A, b, L, H, c` | js/ville.js:423 |  |
| `etages` | `A, b, L, y0, nb, R, detail, zone` | js/ville.js:433 | zone = [x0, x1] si le reste du mur est déjà pris |
| `devanture` | `A, b, L, R` | js/ville.js:448 |  |
| `maison` | `A, b, L, R` | js/ville.js:461 |  |
| `facadeVue` | `A, b, L, R, f` | js/ville.js:492 |  |
| `vitreUV` | `contenu, w, h` | js/ville.js:511 |  |
| `murTrous` | `A, L, H, c, mat, e, trous` | js/ville.js:517 | Le mur avec des trous (au ras du sol) là où les portes sont reculées. |
| `niche` | `A, x0, x1, y1, r, cMur, sol, yf = HT` | js/ville.js:523 | yf : la hauteur du plancher (une entrée montée de quelques marches) |
| `facadeReelle` | `A, b, L, H, F, c` | js/ville.js:778 |  |
| `escalier` | `A, x, sens, h, col` | js/ville.js:790 | L'escalier extérieur qui monte au deuxième, marque de commerce de Montréal. |
| `mur` | `A, L, H, c, mat = "mur", e = 2.4` | js/ville.js:801 |  |
| `murTrou` | `A, L, H, c, x0, x1, y1, e = 2.4` | js/ville.js:806 | Un mur de brique avec un trou (pour la porte de garage qui ouvre). |
| `baie` | `A, x0, w, h` | js/ville.js:812 | L'intérieur du garage, qu'on voit quand la porte monte. |
| `aplatie` | `F0, b` | js/ville.js:822 | une façade que le cadastre a dessinée en escalier (un renfoncement au rez) redevient droite |
| `batiments` |  | js/ville.js:827 |  |
| `tourelle` | `A, L, H` | js/ville.js:880 |  |
| `vitrine` | `A, x, y, w, h, n, col, ep = .07` | js/ville.js:1342 | Vitrine : un carreau de vitre foncée par section, cadre pis montants de la couleur col. |
| `porte` | `A, x, w, h, col, n = 1` | js/ville.js:1350 | Porte vitrée (simple ou double), de la couleur col, avec ses poignées. |
| `entreeGS` | `A, c0, c1, r, X` | js/ville.js:1380 | lui aussi, sur des blocs de verre. Le plancher est au niveau du trottoir. |
| `vestibuleTH` | `A, x0, x1, r` | js/ville.js:1412 | Le côté nord est vitré; le côté sud, c'est le flanc du pilier blanc. |
| `auventTexte` | `A, x, w, y0, y1, prof, uv, c` | js/ville.js:1430 | Auvent en panneau incliné avec l'écriture dessus (les auvents de l'épicerie). |
| `lampe` | `A, x, y, col` | js/ville.js:1437 |  |
| `socle` | `A, x0, x1, h, prof, col, trous = [], o = {}` | js/ville.js:1439 | Socle (base de mur) de x0 à x1, sauf dans les trous [a, b] (les portes descendent jusqu'au trottoir). |
| `panneaux` | `A, x0, x1, y0, y1, cols, cadre` | js/ville.js:1444 | Panneaux opaques de couleur (les vitres peintes du Green Stop) avec leur cadre blanc. |
| `stopMur` | `A, x, y, r` | js/ville.js:1450 | L'octogone vert STOP à plat sur le coin nord du Green Stop, sur sa petite potence. |
| `fruits` | `g, x, y, s` | js/ville.js:1462 | Petit dessin de fruits comme sur les auvents de l'épicerie (melon, fraise, banane, melon d'eau, mûres). |
| `panneauxCaisse` |  | js/ville.js:1594 | les pancartes sur le mur du stationnement, avec leur texte (photo de Lasnier) |
| `signesCaisse` |  | js/ville.js:1607 |  |
| `graffitiStop` | `g, w, h` | js/ville.js:1634 | de vert, à la bombe. Le dedans reste vide : la brique paraît à travers. |
| `muraleCouleurs` | `g, w, h` | js/ville.js:1641 |  |
| `tasseGeante` | `A, x, y, z` | js/ville.js:1649 |  |
| `terrasse` | `b, pts` | js/ville.js:1664 | la terrasse couverte rouge à côté de chez Ping |
| `eglise` | `b, pts` | js/ville.js:1670 | ================================================================= L'ÉGLISE Notre-Dame-du-Perpétuel-Secours |
| `demiDisque` | `f, cx, cy, z, r, col, n = 12` | js/ville.js:1735 |  |
| `croix` | `f, x, y, z, h, col, socle` | js/ville.js:1736 |  |
| `lampadaire` | `s, lat` | js/ville.js:1739 | les trois globes jaunes de la rue Monk |
| `monumentGarneau` | `s, lat` | js/ville.js:1753 | autres côtés restent unis en attendant ses photos. En arrière de la place : deux bancs foncés pis la haie, comme sur la… |
| `globeCol` | `s, lat` | js/ville.js:1774 |  |
| `cobra` | `s, lat` | js/ville.js:1780 | le grand lampadaire à bras (tête de cobra) de Monk : poteau gris foncé, bras courbé qui s'avance au-dessus de la rue |
| `lampe2` | `s, lat` | js/ville.js:1787 | les petits lampadaires du parvis de l'église : poteau noir, deux globes blancs |
| `textesPancartes` |  | js/ville.js:1795 |  |
| `pancartes` | `s, lat, face, liste, poteauNeuf = true` | js/ville.js:1821 |  |
| `poubelle3` | `s, lat` | js/ville.js:1833 | la poubelle à trois bacs (déchets, recyclage gris, pis le vert), rectangulaire, au bord du trottoir |
| `poubelleGrise` | `s, lat` | js/ville.js:1837 |  |
| `feux` | `s, lat, versNord, dyn = 0` | js/ville.js:1838 |  |
| `banc` | `s, lat, t = 0` | js/ville.js:1855 |  |
| `poubelle` | `s, lat` | js/ville.js:1856 |  |
| `borneFontaine` | `s, lat` | js/ville.js:1858 | la tige de plastique jaune, pour la trouver dans la neige |
| `jardiniere` | `s, lat, R` | js/ville.js:1859 | le gros pot noir des coins (Street View) : pétunias, feuillage pourpre, la patate douce vert lime qui retombe |
| `arret` | `s, lat, nom` | js/ville.js:1864 | arrêt de la 36 |
| `abribus` | `s, lat` | js/ville.js:1870 |  |
| `veloBixi` | `u` | js/ville.js:1876 | Le vélo classique : gros cadre d'alu en courbe, support noir en avant, garde-boue d'alu, réflecteurs rouges. Avant = +z. |
| `stationBixi` | `s0, n, c, vides` | js/ville.js:1899 | Station dans la voie de stationnement : plateforme grise, borne à panneaux solaires, points d'ancrage. |
| `saillie` | `s0, s1, c, R, li = 4.34, palier = 0` | js/ville.js:1918 | li : le bord du côté de la rue. palier : le bout pavé où le passage arrive (pas de plantes, la plaque de fonte au bord). |
| `tablePique` | `s, lat` | js/ville.js:1926 |  |
| `chaiseLongue` | `s, lat, col` | js/ville.js:1927 |  |
| `aPlat` | `f, a, b, c, d, col, uv` | js/ville.js:1929 | Un quadrilatère à plat, toujours la face vers le haut (sinon il disparaît vu d'en haut). |
| `plaqueFonte` | `c, s0, s1` | js/ville.js:1932 | la bordure, coins ronds compris (Éric : « les affaires de métal à terre au coin des rues »). 60 cm de profond. |
| `plaqueRue` | `c, sb, l0, l1, sens` | js/ville.js:1943 | La même, le long de la bordure d'une rue de côté (s constant) : de \|lat\| l0 à l1, vers le trottoir (sens -1 : vers le… |
| `regard` | `s, lat, dalleB` | js/ville.js:1948 | Le couvercle d'égout rond (75 cm), en fonte : foncé dans la rue, brun-rouille sur le trottoir; dalle : le carré de béto… |
| `puisard` | `s, lat` | js/ville.js:1956 | La grille de puisard dans le caniveau, contre la bordure : 90 cm de long (dans le sens de la rue) sur 45. |
| `litBordure` | `s0, s1, c, l1, R, sorte` | js/ville.js:1961 | Une plate-bande d'avancée dont le devant suit la bordure (elle peut revenir en biseau) : paillis, graminées hautes ou a… |
| `potelet` | `s, lat, bande = "#ffd34d"` | js/ville.js:1970 |  |
| `coinBiencourt` | `R` | js/ville.js:1971 |  |
| `kiosque` | `s, lat, R` | js/ville.js:1989 | le toit à deux pentes raides (le faîte dans le sens de la rue), les planches épaisses du pignon, les lumières en dessous |
| `bancFonce` | `s, lat` | js/ville.js:2006 | le banc noir au bord du trottoir, qui regarde la rue |
| `bancSansDossier` | `s, lat` | js/ville.js:2011 | deux pattes de fonte noire recourbées. (Avant : un banc à dossier, tourné de travers vers la rue — Éric : « dans le mau… |
| `cabane` | `s, lat` | js/ville.js:2018 | les petites cabanes de bois sur pattes, au toit en pente |
| `tuteurs` | `s, lat` | js/ville.js:2025 | les trois piquets jaunes autour d'un jeune arbre |
| `coinBriand` | `s, lat` | js/ville.js:2028 | au coin de la rue Briand : le poteau avec les deux plaques, le « cédez aux piétons » pis le 20 km/h |
| `placeCaisse` | `R` | js/ville.js:2045 | ---------------------------------------------------- la petite place de la caisse |
| `coneQc` | `u` | js/ville.js:2075 | Le cône orange de Québec : grand baril, deux bandes blanches, base de caoutchouc noire. |
| `rangCones` | `s0, s1, lat, y, mur = true` | js/ville.js:2080 |  |
| `poubelleNoire` | `s, lat` | js/ville.js:2085 |  |
| `poubelleBois` | `s, lat` | js/ville.js:2086 |  |
| `borneRecharge` | `s, lat` | js/ville.js:2087 |  |
| `lanterne` | `s, lat` | js/ville.js:2088 |  |
| `abribusJoli` | `s, lat` | js/ville.js:2090 | L'abribus STM de Jolicoeur, devant le Green Stop : poteau d'inox au bout ouest, verre, toit plat, banc de métal. |
| `arretJoli` | `s, lat, num` | js/ville.js:2100 | le poteau de l'arrêt de la 37, sur Jolicoeur |
| `corridorScolaire` | `s, lat` | js/ville.js:2105 |  |
| `bacBrun` | `s, lat` | js/ville.js:2109 |  |
| `avancee6211` | `s0, s1, R` | js/ville.js:2111 | L'avancée de trottoir plantée devant le 6211 : arbustes, hortensias, potelets noirs pis une corde jaune. |
| `platebande` | `s0, s1, c, l0, l1, R` | js/ville.js:2122 | Plate-bande dans une avancée de trottoir : bordure de béton, paillis, vivaces avec des fleurs roses (photos du Green St… |
| `litAvancee` | `s0, s1, c, l0, l1, R` | js/ville.js:2136 |  |
| `bancMetal` | `s, lat` | js/ville.js:2149 | Banc de métal gris à lattes foncées, sans dossier (au bout nord de l'avancée du Green Stop). |
| `coinsJolicoeur` | `R` | js/ville.js:2150 |  |
| `bordParc` | `R` | js/ville.js:2169 | Devant le parc : pas de stationnement; une bande de grandes graminées le long de la bordure, le trottoir plus large. |
| `dedans` | `x, z, s` | js/ville.js:2183 | Est-ce qu'un point est dans une bâtisse? (pour placer les affaires contre les murs) |
| `bac` | `s, lat, col, cv` | js/ville.js:2193 |  |
| `poteauBois` | `s, lat, h, transfo` | js/ville.js:2194 | poteau d'électricité en bois, avec sa traverse pis ses isolateurs |
| `fil` | `a, b, creux, r = .018` | js/ville.js:2201 |  |
| `porteRuelle` | `s0, s1, lat, R` | js/ville.js:2202 | clôture de bois avec une porte au milieu |
| `entreeRuelle` | `o, R` | js/ville.js:2214 |  |
| `barriere` | `s0, s1, lat` | js/ville.js:2230 | barrière levante du stationnement |
| `bornesChaine` | `s0, s1, lat` | js/ville.js:2240 | petits poteaux avec une chaîne |
| `parcometre` | `s, lat` | js/ville.js:2244 |  |
| `cloture` | `s0, s1, lat, col = N` | js/ville.js:2245 |  |
| `palissade` | `s0, s1, lat` | js/ville.js:2248 | Clôture de bois entre deux bâtisses, pour pas se ramasser dans les cours |
| `deuxFaces` | `q, x, y, z, w, h, uv, dos = true` | js/ville.js:2254 | Deux faces lisibles : le devant (face à +z) pis le derrière, avec le dessin remis à l'endroit pour celui qui le regarde… |
| `treteau` | `A, panneau` | js/ville.js:2260 | pis la pancarte carrée orange « RUE BARRÉE » vissée par-dessus. Les lettres se lisent du bon sens des deux bords. |
| `panneauDetour` | `A` | js/ville.js:2284 | Le derrière est en métal gris, sans rien d'écrit (une flèche à l'envers dirait le contraire). |
| `barree` | `s, lat, demi` | js/ville.js:2296 |  |
| `barre` | `s, lat, L, demi, tourne = 0, coteRue = false` | js/ville.js:2308 |  |
| `libreCote` | `c, s, F = 0` | js/ville.js:2311 | pis ce qui est installé dans la voie de stationnement (la terrasse du Monk Café), avec 3 m pour s'en écarter doucement … |
| `auto` | `s, lat, col, type, inverse` | js/ville.js:2318 | un char stationné : un vrai modèle (berline, hatchback, VUS, fourgonnette) |
| `livreGarees` | `scene` | js/ville.js:2322 | tous les chars stationnés dans deux maillages (carrosseries pis vitres) : deux dessins pour toute la rue |
| `vus` | `cam` | js/ville.js:2362 |  |
| `mobilier` |  | js/ville.js:2370 |  |
| `feuillage` | `u, R, y0, rC, bas, haut, n, br, ht, taille` | js/ville.js:2500 | nuance (plus pâle en haut, au soleil), pis quelques branches qui partent du tronc vers les grappes du bas. |
| `carreArbre` | `u, R, w, l, monde` | js/ville.js:2512 | quelques touffes de vivaces le long des bords. w : en travers de la rue, l : le long de la rue. |
| `arbre3D` | `x, y, z, nom, h, cd, d, cr, R` | js/ville.js:2536 |  |
| `plante3D` | `x, y, z, o, R` | js/ville.js:2543 | dans les mêmes carrés (de proche pis de loin). Déc. 2026, Éric : « je veux toutes ces plantes-là réalistes », pas en bo… |
| `jeuneArbre` | `x, z, R` | js/ville.js:2559 |  |
| `feuillu` | `u, R, y0, rC, sy, bas, haut, S, br, ht` | js/ville.js:2590 | Le feuillage : un cœur foncé pis trois rangs de touffes; sy étire la couronne en hauteur. |
| `arbreReel` | `x, z, h, cd, d, R, sorte, pit` | js/ville.js:2604 | La couronne prend la part cr de la hauteur; le tronc a la vraie grosseur. pit : le carré d'arbre du trottoir de Monk. |
| `vegetation` |  | js/ville.js:2623 |  |
| `panneauParc` |  | js/ville.js:2656 |  |
| `arcDeRue` | `s, txt, c1, c2` | js/ville.js:2662 | ================================================================= ARCHES de départ et d'arrivée |
| `nomsDeRue` |  | js/ville.js:2672 | plaques aux coins |
| `ciel` | `scene` | js/ville.js:2685 | ================================================================= CIEL ET LOINTAIN |
| `batir` | `scene, progres` | js/ville.js:2706 | ================================================================= ASSEMBLAGE |
| `sousRoues` | `s, lat` | js/ville.js:2769 | Ce qu'il y a sous les roues : hauteur et type de surface. |
| `bosseDen` | `x, z` | js/ville.js:2804 | le dos d'âne de Denonville (dosDane : l'est, l'ouest) : 8 cm, en dos rond, d'une bordure à l'autre |
| `dansNouv` | `x, z` | js/ville.js:2814 |  |
| `solXZ` | `x, z` | js/ville.js:2815 |  |
| `barreeXZ` | `a, b, demi` | js/ville.js:2833 | les « RUE BARRÉE » au bout d'une rue qu'on bâtit pas plus loin : en travers de la ligne a→b, au point a, avec le mur in… |
| `nouvellesRues` |  | js/ville.js:2838 |  |
| `arche` | `x, z, cap, demi, txt, c1, c2, y0 = 0` | js/ville.js:3016 | Une arche gonflable de départ/arrivée, en travers d'une rue qui va au cap donné (demi : de chaque bord du centre) |
| `monkNord` |  | js/ville.js:3029 | Denonville-ouest, pis Monk barrée plus au nord (on bâtit pas encore jusqu'au pont) |
| `briandSud` |  | js/ville.js:3050 | trottoir, côté est le trottoir collé sur la bordure, des petites cours des deux bords. Springland jusqu'à Monk, avec se… |
| `nouvellesBatisses` |  | js/ville.js:3074 |  |
| `prepareVoisins` | `liste` | js/ville.js:3092 |  |
| `caches` | `id, p, q, L` | js/ville.js:3095 |  |
| `murCache` | `A, L, H, c, cs` | js/ville.js:3105 | Un mur d'en arrière ou de côté : sans ombre (murO), pis troué là où un voisin collé le cache, jusqu'à sa hauteur à lui |
| `elTour` | `L, T, monk` | js/ville.js:3113 | les balcons empilés une colonne sur deux. |
<!-- AUTO:FIN fonctions -->
