# Lasnier Kart · Boulevard Monk

Course de kart en 3D (Three.js) sur le vrai boulevard Monk, à Ville-Émard : départ à la ligne d'arrêt juste avant Jacques-Hertel, descente jusqu'au parc Garneau, un tour du parc, pis retour à la même ligne. Environ 1,2 km.

Avant la course, tu choisis ta monture : **le kart**, **le kart rose d'Ève**, **le bac du raton** (un raton laveur dans son bac de recyclage), **le bikexi électrique** (avec le gros hipster dessus) ou **le quadriporteur** (avec le vieux). Les cinq ont la même vitesse pis la même largeur; les quatre que t'as pas choisis courent contre toi.

## Jouer

- **Sur iPhone** : ouvre `index.html` dans Safari (une fois le projet hébergé, voir plus bas). Couché ou debout, les deux marchent.
- **Boutons** : ◀ ▶ en bas à gauche, **Gaz** et **Frein** en bas à droite. Tu peux glisser le pouce d'une flèche à l'autre sans lever. Le frein, tenu une fois arrêté, te fait reculer.
- Pas de clavier, c'est voulu.
- **Gaz pis Frein en même temps** : les pneus crient pis ça boucane (marche avec les trois montures, même pendant le décompte).
- ↻ en haut à droite recommence la course, 🔈 coupe le son (le bouton « silence » de l'iPhone coupe le son aussi).

## Ce qui se passe sur la rue

- **Avant chaque course, le survol** (style drone, comme Mario Kart) : l'église en premier, Singh Horton, le Green Stop, Bicycles Eddy, pis la caméra plonge vers la ligne de départ, arrive face au kart, pis passe en arrière pendant le décompte. Musique d'orchestre faite pour le survol (cordes, cuivres, timbales), pas la même que la course. Le bouton **Passer ▸▸** saute direct au décompte.
- Le kart a un tuyau d'échappement chromé qui monte en arrière du pilote : boucane noire au ralenti, plus épaisse pis plus serrée selon la vitesse pis le gaz.
- Au départ, les trois sont sur la ligne d'arrêt, les deux feux de Jacques-Hertel sont rouges; une p'tite toune, 3-2-1, pis les feux virent au vert : GO!

- Des chars pis des vélos circulent dans les deux sens, en masse. Les deux autres coureurs brûlent les feux rouges pis zigzaguent entre les chars pour avancer.
- Au coin de Jolicoeur, chaque fois qu'un coureur arrive (toi ou un des deux autres, à l'aller comme au retour), le feu est rouge pour Monk pis vert pour Jolicoeur : les chars pis les vélos passent sur Jolicoeur, pis des chars tournent sur Monk vers les coureurs (dans la voie d'en face : gare quand tu dépasses). Des piétons traversent Monk. Ça ralentit tout le monde, les deux autres coureurs aussi. Si t'attends à la ligne, ton vert finit par arriver.
- L'autobus 37 arrive sur Jolicoeur juste quand tu arrives au coin pis te coupe le chemin : à l'aller (il vient de l'ouest) pis au retour (de l'est).
- Le tour du parc Garneau : chaussées de 8,6 m, trottoirs de 1,8 m (côté parc collés sur la bordure, côté maisons avec la bande de gazon), coins arrondis où on tourne; aucun trottoir sur la rue. Le boulevard Desmarchais part de Briand vers l'est (relevé satellite), barré avec une rangée de cônes.
- Au parc Garneau, la rue est barrée vers le sud (chevalets « RUE BARRÉE » pis pancarte « DÉTOUR » comme sur les photos) : à gauche, le tour du parc; au retour, tu passes entre la pancarte pis les chevalets. L'autobus 36 pis les chars font le même détour.
- Au départ, un char sort de la première ruelle à gauche.
- Avant la caserne 33, l'autobus 36 se tasse à droite pis le camion échelle sort le nez en travers de la rue jusqu'à toucher l'autobus : pas de place entre les deux. Tu ralentis, ou ben tu passes par le trottoir. Si tu forces, le camion te rentre dedans.
- Un camion ou un autobus qui te frappe de face te fait reculer par la force de l'impact.
- Après Jolicoeur, la police du SPVM arrive en sens inverse avec la sirène pis dépasse dans ta voie (l'autobus se tasse pour la laisser passer). Ensuite, elle est stationnée en plein devant le Singh Horton, proche du coin, pis les deux gros policiers sont sur le trottoir à manger des gros beignes roses.
- Une fois stationnée, les deux policiers (grandeur normale) sont debout sur la pointe du coin nord-ouest de Jolicoeur, à côté de la borne-fontaine, tournés vers le monde qui remonte Monk : ils mangent leurs beignes roses (le bras monte, la bouchée, ils mâchent, pis ça redescend). La boîte de beignes est sur le capot.
- L'auto de police est en style réaliste, pas cartoon comme les autres chars : une vraie Charger blanche (peinture lustrée, vitres teintées, roues d'acier noires avec le capuchon chromé, feu d'en arrière d'un bord à l'autre, gyrophares rouge pis bleu) avec la livrée des photos : la bande bleue qui monte dans la porte d'en arrière, POLICE, Montréal, 15-3, 9-1-1. Le POLICE sur le capot est écrit du bon sens (sur la vraie, il est à l'envers pour se lire dans le miroir).
- Les piétons qui se font frapper revolent en sacrant; les vélos de la station se font revoler aussi (« BIKEXI » écrit en lettres simples sur le panneau rouge du panier).
- Pas de voix : ce que le monde dit est écrit dans les bulles, toujours du bon sens.

## Plein écran

- **iPhone** : Safari laisse pas une page web cacher ses barres. Pour un vrai plein écran : héberge le dossier (voir plus bas), ouvre l'adresse dans Safari, **Partager → Sur l'écran d'accueil**. Le jeu s'ouvre ensuite comme une app, sans barres, couché.
- **iPad, Android, ordi** : le bouton aux quatre coins, en haut à droite, met le jeu en plein écran.
- Le jeu se redimensionne tout seul quand tu tournes le téléphone.

## Lancer le projet

Le jeu a besoin d'internet : Three.js r128 vient de cdnjs (avec deux autres adresses si celle-là plante) pis la police Lilita One vient de Google Fonts.

- **Sur un ordi** : double-clic sur `index.html`, ça s'ouvre dans le navigateur.
- **Avec GitHub Pages** : dans le repo, Settings → Pages → Branch `main`, dossier `/ (root)` → Save. Le jeu est ensuite à l'adresse que GitHub te donne.

## Ce qu'il y a dedans

| Fichier | Rôle |
|---|---|
| `index.html` | La page, les écrans, les boutons tactiles, le chargement |
| `js/carte.js` | Les données OpenStreetMap converties en mètres : rues, ruelles, bâtiments, arbres, lampadaires, arrêts, pis les enseignes relevées sur les photos |
| `js/outils.js` | Petites fonctions de géométrie (le tracé de la rue, la fabrication des formes) |
| `js/textures.js` | Toutes les textures dessinées au code : brique, asphalte, vitrines, enseignes |
| `js/facades.js` | Les façades relevées une par une dans Street View (2024) : chaque porte, fenêtre, vitrine pis enseigne à sa vraie place, pis ce qu'il y a pour vrai dans les vitres (affiches, lettrage, collants, stores). Aussi les maisons de la rue du Parc-Garneau autour du parc |
| `js/ville.js` | La rue au complet : bâtiments, église, Green Stop, Singh Horton, caisse, coins de Jolicoeur, lignes de peinture, parc, mobilier |
| `js/kart.js` | Le kart, sa physique (accélération, freinage, inertie) pis les collisions |
| `js/autobus.js` | L'autobus électrique de la 36 (pis la 37 sur Jolicoeur) |
| `js/pompiers.js` | Le camion échelle de la caserne 33 : la porte, la sortie, la sirène, le bloc avec l'autobus |
| `js/pietons.js` | Le monde sur les trottoirs pis aux traverses |
| `js/course.js` | Le tracé (départ au parc Émery-Sauvé, arrivée au coin Denonville/Monk), les cinq montures (kart, kart d'Ève, bac du raton, bikexi, quadriporteur), l'écriture « bikexi » pis les quatre adversaires |
| `js/raton.js` | Le bac du raton : le bac bleu de recyclage, le raton laveur au volant avec ses lunettes, les pneus à crampons pis les flammes aux tuyaux |
| `js/police.js` | L'auto de police du SPVM en style réaliste : la forme de la Charger, la peinture, les vitres, les roues, les feux pis la livrée |
| `js/trafic.js` | Les feux de Jolicoeur, les chars (pis les dépassements sur Monk), les vélos, le char de ruelle, la police pis les deux policiers aux beignes, les BIXI |
| `js/effets.js` | Cônes orange, poussière, boucane des pneus, confettis |
| `js/son.js` | Moteur, klaxon, sirènes, voix, pneus qui crient, la toune du départ pis le p'tit reel, tout généré en direct |
| `js/jeu.js` | La course : caméra, chrono, déroulement, classement, plein écran |
| `manifest.json`, `icone-180.png`, `icone-512.png` | Pour l'installer sur l'écran d'accueil |

Pour changer la vitesse ou la tenue de route : `REGL` en haut de la physique dans `js/kart.js` (`vmax` est en mètres par seconde).

## Les données

- Rues, bâtiments, arbres et mobilier : © les contributeurs d'OpenStreetMap, licence ODbL (openstreetmap.org/copyright). Les formes au sol des bâtiments sont les vraies, à la vraie grandeur.
- OSM a pas la hauteur de ces bâtiments : le nombre d'étages, les couleurs, les enseignes, les portes pis les vitrines viennent de photos de la rue. Une bâtisse sans enseigne lisible sur les photos a pas d'enseigne dans le jeu.
- La caisse Desjardins (6000 Monk) suit la photo Street View d'août 2024 que Lasnier a envoyée : la couronne de panneaux gris pâle, la grande enseigne toute verte avec « Desjardins » pis « Caisse du Sud-Ouest de Montréal » en blanc vers le bout sud du bloc cannelé (sans le logo), l'enseigne sur poteau plus haute (poteau de 4 m, le « 6000 » sous la boîte verte, le bas noir avec les petites cartes en carrés de couleur), les quatre auvents de toile beige du côté du stationnement avec leurs pancartes, la bande de cailloux blancs devant le muret pis les arbustes en arrière. La descente (l'escalier entre ses deux rampes, les portes en bas, le garde-corps le long du trottoir) était déjà à sa place sur la photo. La boîte de béton sur le bloc cannelé est pas sur cette photo : enlevée.
- L'entrée du Green Stop (6150 Monk) suit la photo d'août 2024 : tout le bas entre les deux piliers blancs est reculé d'environ 75 cm, avec la grande vitrine sur blocs de verre (lanternes rouges en haut, bannière rouge en bas, sans texte parce qu'il se lit pas), la petite vitre avec ses collants, la porte vitrée au cadre blanc (barre de poussée, poignée à gauche, avis collé) pis son imposte aux lanternes rouges, la vitre de droite avec ses deux avis, pis le retour vitré du côté sud.
- Le « Singh Horton », le « Moods Shawarma » pis le « bikexi » sont des clins d'œil : aucun vrai logo. « BIKEXI » est écrit en lettres simples, droites (Arial gras), pas dans le lettrage des vrais BIXI. « STM » est écrit nulle part dans le jeu. La caisse, les vélos BIXI, le camion de pompier pis l'auto de police ont pas de logo officiel non plus.

## Les façades (js/facades.js)

- `FACADES[id OSM]` : `el` pour la façade sur Monk (`segs` si le cadastre la coupe en morceaux), `R` ou `Rsegs` pour la façade sur l'autre rue. Les éléments : `vit`, `porte`, `fen`, `ens`, `bande`, `balcon`, `auvent`, `auventT` (auvent avec lettrage), `escalier`, `pignon`, `baie`, `boite`, `lampe`...
- `aplatir: true` : quand le cadastre dessine un renfoncement du rez (ou des balcons) comme une marche dans la bâtisse, la façade redevient droite pis la porte est reculée à sa place.
- Deux bâtisses que le cadastre avait collées sont séparées dans `js/carte.js` : le bureau d'avocat sur Jolicoeur (à côté du Subway) pis le bureau d'impôts d'un étage devant le 6329-6333.
- Les dessins dans les vitres (`Vitres.ajoute`) pis les enseignes vont dans une seule feuille de 2048 × 4096 : elle est pleine à ~95 %. Pour une autre rue, faut une deuxième feuille.
- Entrées reculées : `porte` avec `recul` (profondeur en m), `dans: [a, z]` pour une porte plus étroite au fond d'une alcôve (le reste du fond en panneau, `interphone`), `murNiche` pour la couleur des côtés. Un rez vitré au complet peut reculer sous l'étage : `vit` avec `recul` pis `haut`.
- Fenêtres pas encore relevées : juste la vitre foncée dans son cadre (plus de chat, de climatiseur, de rideau ni de vitrine remplie de boîtes). Les murs de côté (mitoyens) restent en brique, sans fenêtres inventées.
- Relevé des entrées (déc. 2026) : chaque porte sur Monk, de Jacques-Hertel au parc, vérifiée une par une dans Street View (en biais pour voir la profondeur) : entrées reculées, marches, perrons, galeries, rampes d'accès (`rampe` : de a à z, hauteur, largeur, sens, palier). Les notes sont dans `releve/entrees.md`. Le bloc au sud de la rue du Parc-Garneau (hors du trajet) est encore à relever.

## Tour des marches (déc. 2026)
- Chaque entrée de Monk repassée sur Street View (août 2024), avec les marches en plus des portes : vues cbk `ll=…&yaw=255` (côté ouest) ou `75` (côté est),
  `thumbfov=45` + `pitch=8` pour zoomer sur une porte. Notes complètes dans /home/claude/releve/marches.md.
- Nouveaux réglages de porte : `y` (porte montée sur une marche ou un palier), `main` (main courante), `dans` à plusieurs portes, `boiteLettres`.
  Nouvel élément `["garde", x0, x1, y, prof, cotes]` : le garde-corps de fer d'un palier.
- Refaits : Bicycles Eddy (2 marches sur toute la devanture, alcôve aux 2 portes noires, porte Cannondale, affiches SMITH), l'entrée reculée du
  Singh Horton, la maison rouge au nord du 5813, le 5813-5821 (portes manquantes), la galerie de la maison 5981-5985 (2e porte), le 6329-6333
  (2e porte, escalier en V), le local du temple, pis une vingtaine de marches ajoutées (Instacrispy, dépanneur, Spooks, Spa Mimi, Rembourrage, etc.).
- Pas vues de près : la porte noire du 6027, la porte noire du 6067, l'entrée de la boutique du 6245, le fond de l'entrée du Laminage.
- Les lampadaires « aux 34 m » (là où la carte en a pas) ne sont pas sur les photos à certains endroits (devant l'Eddy, devant le 5943) : à relever.
- AirMax (6085-6087) refait d'après la photo de Lasnier (déc. 2026) : l'enseigne « AirMax » est enlevée (juste la trace pâle du rond pis
  des lettres sur la bande d'aluminium blanc), le rez en aluminium argent avec ses affiches telles quelles, la porte 6087 (une marche, pas
  reculée : en 2024 elle était juste ouverte), la porte 6085, pis le balcon de fer forgé noir posé sur la bande, au deuxième.
- La vitre du milieu de l'AirMax montre la vraie affiche (la propriétaire de la compagnie, la sœur de Lasnier, qui a donné sa permission), redressée
  à partir de la photo de Lasnier. Les vraies photos sont dans PHOTOS (js/facades.js), une case de 256 x 512 chacune, collées avec l'élément
  ["photo", x0, x1, y0, y1, nom]. Garder la permission par écrit, au cas où.
- La rue De Biencourt refaite d'après les photos de Lasnier (déc. 2026, prises au zoom du coin de la rue Briand), sans la neige : en asphalte
  (plus en pavés), le kiosque au toit en pente raide avec ses lumières, le banc noir, les deux petites cabanes, les jeunes arbres sur leurs
  tuteurs jaunes, les lampadaires à globes, pis au coin de Briand le poteau avec les plaques, le « cédez aux piétons » pis le 20 km/h.
  Les chevalets « RUE BARRÉE » restent : ils montrent que la course passe pas par là.
- Le kart : le muffler est couché sur le côté gauche, en arrière de la roue, pis la boucane noire part de côté.

- Le Subway (6201, coin Jolicoeur) : les vitrines étaient cachées en arrière de la bande de pierre du rez (un bogue : la pierre avançait
  plus que les vitres). La bande est maintenant trouée vis-à-vis de chaque vitrine pis porte (`{ troue: true }` sur une bande, avec un
  dégradé continu d'un morceau à l'autre). Les vitres montrent ce qu'il y a dans Street View (août 2024), sans logo : la bande
  « RESTAURANT », l'affiche « TOUT NOUVEAU / ROULÉS 12 POUCES / 6$ », l'affiche aux lettres vertes, les collants de la porte 6201
  (un contenu par battant : `contenu: [gauche, droite]`), le « 6201 » de l'imposte, l'affiche du bol, du monde assis, les tables pis
  les chaises à pattes en A. Les cadres sont gris pâle comme sur les photos. Les pancartes électorales du poteau (dehors) sont pas faites.
- Dans l'entrée du Green Stop (js/gens.js, demande de Lasnier) : un gros monsieur laid en camisole tachée qui mange des hot-dogs (son
  cabaret accoté sur sa bedaine) pis une grosse madame laide pis sale en bigoudis qui mange un burger, sa liqueur dans l'autre main.
  Des mouches leur tournent autour. Le plan « Green Stop » du survol zoome sur eux (`fov` par plan dans SURVOL).
- Au coin de l'église (le passage pour piétons vis-à-vis De Biencourt, s = 114,5) : une petite vieille à marchette pis un vieux en chaise
  roulante qui traversent Monk à 35 cm/s. Y partent au décompte, se reposent de l'autre bord, pis reviennent. Les chars pis l'autobus
  arrêtent pour eux, les coureurs passent à côté, eux autres laissent passer ce qui s'en vient; le kart rebondit dessus pis y nous engueulent.
- La boucane du muffler : un panache noir en continu (des centaines de petits ronds flous face à la caméra), plus de boucane qu'avant,
  plus épaisse pis plus longue à fond de train. L'orientation se fait juste avant de dessiner (`echappement.oriente()`).

## Autobus contre les chars (déc. 2026)
- Banc d'essai (gardé à part, pas livré avec le jeu) : `essai/moniteur_bus.js` (`window.__surv`) regarde à chaque image si la boîte de l'autobus 36 ou de la 37 rentre dans un
  char, la police, le camion de pompier ou l'autre autobus (boîtes orientées, plus de 12 cm de profondeur = un passage à travers).
  `t68.py` (kart arrêté, promenades, écran titre), `t70.py <vitesse>` (course aller-retour au complet à une vitesse de kart donnée),
  `t69.py` (scènes arrangées), `t71.py` (vues de Jolicoeur).
- Avant : 8 à 15 passages à travers par course. Après : 0 sur les 5 scènes pis les 9 courses de 9 à 17 m/s.
- La 36 suit ce qui roule devant elle dans sa voie (avec une marge de freinage), arrête au feu rouge de Jolicoeur, attend avant de
  revenir dans sa voie si un char est à côté, se range collée au trottoir quand elle attend le camion de pompier, cède à la police qui
  arrive en arrière, pis cède au trafic de Monk à la sortie du détour du parc. Quand elle est replacée loin du kart, elle prend une place libre.
- La 37 : ses voies de Jolicoeur continuent en ligne droite au-delà de 14 m (le trajet sautait de 1,5 m, l'autobus virait d'un coup);
  elle attend à sa ligne quand la police passe avec la sirène.
- Les chars dépassent plus quand un autobus ou le camion est dans leur voie, laissent plus d'espace en arrière d'un gros véhicule,
  se tassent plus pour la police; le char qui s'arrête pour la police, le char de ruelle pis le char « matante » rentrent plus
  dans l'autobus. La police peut encore se tasser quand elle est arrêtée face à un char.

## Chars un dans l'autre (déc. 2026)
- Le bogue (photo de Lasnier au coin de Jolicoeur) : après 6 s arrêté, un char « perdait patience » pis ignorait les autres chars
  devant lui. La file derrière le kart arrêté (ou derrière n'importe quoi) s'empilait un dans l'autre. Les chars qui se tassaient
  pour la police rentraient aussi dans les chars stationnés (ils se tassaient de 2,4 m, en plein dans la voie de stationnement).
- Le garde-fou (`rentre()` dans js/trafic.js) : avant chaque pas, chaque véhicule (chars, vélos, chars de Jolicoeur, char de ruelle,
  char arrêté pour la police, police, autobus 36 pis 37, camion de pompier) vérifie que sa boîte rentre pas plus dans une autre,
  dans un char stationné (`Ville.GAREES`) ou dans les petits vieux. Sinon : il avance sans se tasser, se tasse sans avancer, ou arrête.
- Plus de « patience » : un char pris en dépassement depuis 6 s lâche le dépassement; derrière le kart planté dans sa voie, après
  2,5 s, il le contourne par la voie d'en face quand c'est libre. Un char qui a quelqu'un collé sur son pare-chocs (un coureur qui
  tourne au parc, un vélo qui l'a coupé) recule un brin.
- Pour la police, on se tasse juste autant que la place le permet (`placeCote()` : chars stationnés pis bordure). La police prend le
  trou libre le plus proche de sa ligne (`couloir()`), elle arrive pis son char arrêté partent dans une place libre (entre 552 pis 592);
  une fois partie, elle vient pour vrai. Si sa place au bord du trottoir reste prise plus de 4 s, elle se stationne en double.
- Jolicoeur : on traverse juste quand le coin est dégagé (`occupe()`); pour ceux de Monk, ce qui traverse compte en travers.
- Le passage des petits vieux au coin de l'église : quand y sont dans leur moitié de rue, les chars pis les vélos arrêtent à une
  ligne avant le passage (112,7 vers le sud, 116,1 vers le nord); un qui est resté pogné dessus recule un peu. Les petits vieux, eux,
  attendent jusqu'à 25 s (au lieu de 8) un véhicule arrêté dans leur chemin avant de repartir.
- Les dépassements finissent avant les bouts (Jacques-Hertel, le parc), jamais au passage des petits vieux; le virage de
  Jacques-Hertel part d'où le char est rendu; en rentrant dans le détour du parc, un char encore tassé revient doucement sur son chemin.
- Le camion de pompier attend que la circulation passe pour sortir, suit ce qui est devant lui, pis s'arrête avant de toucher.
- L'autobus se colle sur le trottoir juste où y a de la place, pis il est remis plus loin seulement dans une place vraiment libre.
- Deux lignes de code étaient restées prises dans un commentaire (la penche de l'autobus pis celle de la police) : réparé.
- Banc d'essai (à part du jeu) : `essai/moniteur_chars.js` (toutes les paires de véhicules, pis ceux qui restent plantés plus de 20 s),
  `t72.py` (scènes, dont « bouche » : le kart planté dans une voie à 9 places), `t73.py <vitesse>` (courses), `t74.py` (le kart
  au pilote automatique avec la physique; planté plus de 2 s, il recule pis attend comme un vrai joueur), `t75.py <vitesse>`
  (combien de temps les petits vieux pis le trafic s'attendent). Avant : 8 à 27 chevauchements par scène ou par course;
  après : 0 sur les 6 scènes, les 9 courses de 9 à 17 m/s pis le pilote automatique; la police se rend à ses beignes chaque fois.
  Le temps de calcul par image est pareil comme avant.
- La boucane du muffler : à peu près deux fois moins, gris foncé au lieu de noire.

## Le monde frappé, les petits vieux en file, Éric au volant, le kart d'Eve (23 déc. 2026)
- Pendant une course, le monde qu'on frappe reste couché à terre jusqu'à ce que tout le monde (le kart pis les deux autres coureurs)
  l'ait dépassé pour la dernière fois (`Route.dernier()` pis `Route.passe()` dans js/course.js) : celui qu'on frappe sur Monk en
  descendant reste là jusqu'au retour du parc. Après, il disparaît (rien à dessiner). Couché dans la rue, il roule jusqu'au bord du
  trottoir le plus proche (`versTrottoir()`), pour que les chars passent pas au travers. Hors course (rouler librement), on se relève
  au bout de 2,4 s comme avant. Tout le monde est remis debout à sa place au départ de chaque course.
- Les petits vieux du coin de l'église traversent un derrière l'autre (1,3 m entre les deux) : plus dur à contourner. Le kart qui
  leur rentre dedans à plus de 1,6 m/s les fait revoler (un coureur, à plus de 5 m/s); ils restent couchés pareil, pis celui qui reste
  continue de traverser tout seul. Les chars attendent tant qu'un des deux est encore dans la rue.
- Ceux qui revolent font pas de flip : dans les airs, ils basculent à plat (un quart de tour au plus) pis retombent couchés.
- Éric Lasnier conduit le kart quand c'est le joueur qui le prend (js/eric.js) : sa face, c'est sa photo (redressée, remise de face,
  pas à l'envers comme dans le miroir), posée sur le relief d'une vraie tête (nez, arcades, lèvres, menton); 1,80 m, lunettes,
  cheveux courts, chemise foncée à petits pois blancs avec le collet fleuri, jeans foncés (la photo montre pas ses pantalons).
  Quand c'est un adversaire qui conduit le kart, c'est encore le gars en manteau rouge.
- Le kart d'Eve (js/eve.js), d'après les deux images d'Éric : rose, plein de fleurs, hibiscus, couronne, gros nœud, lumières mauves,
  deux grandes cheminées chromées trouées (la boucane sort des deux), aileron, « Eve » en arrière. Même physique que le kart. Il est
  dans le choix des véhicules, mais il court pas contre nous. En attendant qu'Eve soit dedans, c'est Éric qui conduit.
- Essais : `essai/t76.py` (le monde frappé reste à terre jusqu'au dernier passage, disparaît après, est remis au départ; les vieux
  en file; hors course on se relève). Courses à 9, 13 pis 17 m/s pis pilote automatique : 0 chevauchement, la police se rend à ses
  beignes. Les chars plantés plus de 20 s sur Jolicoeur sont pareils comme avant ces changements (12 à 13 m/s avant comme après).

## Le prompt appliqué à Monk, 1re partie : le mobilier, les pancartes pis les arbres (nuit du 23 déc. 2026)
- Relevé dans Street View (août 2024) le long de Monk pis autour du parc : notes dans NOTES-RELEVE.md (dépôt GitHub).
- Plus de lampadaires aux 34 m inventés : ceux de la carte (OSM) pis ceux vus sur les images. Deux sortes : les trois globes, pis
  les grands à bras (`cobra()`), plus les petits à deux globes du parvis de l'église (`lampe2()`).
- Les deux bancs inventés enlevés (devant le stationnement pis à 196); le vrai banc foncé à 221,5 O; celui au sud de Jolicoeur est foncé.
- Bornes de paiement aux places vues (196,5 O au lieu de 213, -16 E, 266 E, 394 E); poubelle grise devant le stationnement;
  la poubelle à trois bacs à 360 E; les bacs sortis (devant 6077, devant Les Trouvailles); jardinières aux coins de Jacques-Hertel,
  à côté du banc pis devant la physio; potelets de la saillie du Monk Café.
- Pancartes (`pancartes()`, en français, tournées vers le trafic) : MAXIMUM 30 + dos d'âne + 30 km/h sur le lampadaire d'Eurofishing,
  le 30 sur le lampadaire à 377 O, le passage pour piétons du Monk Café, le Corridor scolaire sur les feux du coin SO de JH.
  Les pancartes de stationnement : pas lisibles sur les images, pas mises (liste des photos).
- Arbres d'après les photos, à peu près (prompt du 23 déc.) : genres « fin » (vert pâle, ajouré), « dense », « grand », « jeune »,
  « parc » (les énormes du parc Garneau, 15-21 m); chaque arbre de Monk a son genre pis sa hauteur vus sur les photos (`ARBRES_VUS`).
- Listes sur GitHub : PERMISSIONS.md, PHOTOS-A-PRENDRE.md, NOTES-RELEVE.md.

## Les vrais arbres, les bornes-fontaines pis la peinture (nuit du 23 déc. 2026, suite)
- Les arbres viennent asteure de l'inventaire des arbres publics de la Ville de Montréal (donnees.montreal.ca, CC BY 4.0) :
  Monk, le parc Garneau, Parc-Garneau, Briand, De Biencourt (pis son parvis), Jolicoeur, Jacques-Hertel. 237 arbres, 39 sortes.
  `js/arbres.js` est fait par `releve/arbres/calcule.js` (copié dans le dépôt) : la place, la sorte, le DHP mesuré + la pousse
  depuis la mesure (0,35 à 1,1 cm/an selon la sorte, moitié moins les 2 ans après la plantation), pis la hauteur pis la largeur
  du feuillage d'après des courbes de croissance d'arbres de ville par sorte. Vérifié sur Street View (l'érable argenté
  pyramidal devant l'école dépasse 15 m, comme calculé).
- Chaque sorte a son allure (`SORTES` dans ville.js) : févier fin pis jaune-vert en parasol, érable de Norvège rond pis foncé,
  érable argenté pâle, colonnaires, orme en vase, chicot clairsemé bleuté, pommetier Prairifire pourpre, etc.
- Les arbres plantés depuis l'été 2024 ont leurs trois piquets jaunes. Le parvis De Biencourt : les arbres de l'inventaire sont
  ramenés sur les tuteurs des photos de Lasnier (la Ville les met ~10 m trop loin).
- Les arbres de la carte (OSM) que l'inventaire a pas : gardés s'ils sont privés (en retrait) ou vus sur les photos.
- Bornes-fontaines avec leur tige de plastique jaune : coin De Biencourt (106 E), devant la caserne (245 E), coin de Jolicoeur
  (322 O), coin du parc (466 E).
- Les deux triangles jaunes du dos d'âne au sud de De Biencourt (voie vers le nord). Pas de T de stationnement côté ouest de
  286 à 362 (aucun sur les images).
- Crédit dans le jeu : « Arbres : Ville de Montréal, données ouvertes (CC BY 4.0) ».
- Rue Briand, en face du coin nord-est du parc : les trois maisons du coin codées d'après Street View (oct. 2023) : la maison de
  brique peinte gris pâle (790), le 6296 beige pis pierre grise avec ses balcons noirs (791), le 6310 en pierre blanche pis
  planches rouges avec son porche (792). Nouvelle option `seg` dans FACADES : une façade par numéro de côté, pour les rues que
  la carte connaît pas (Briand). Le reste de Briand : pas d'images utilisables (photos à prendre).
- Lampadaires : la bannière bleue sur ceux de Jolicoeur SE pis de Boom J's (341 E, 410 E); le lampadaire à un globe sur col de
  cygne au coin de Briand pis Parc-Garneau, avec sa plaque BRIAND (triangulé sur deux images Street View).
- Rue Briand, côté est, de Desmarchais au sud de Parc-Garneau : les sept maisons (756 à 763) d'après Street View (oct. 2023, pis
  nov. 2022 pour voir entre les branches). Nouvelles pièces de façade : `colonne`, `fronton`, `perron`, `pente`, `arc`; option
  `retire` (enlever des coins du cadastre, comme une galerie dessinée en bout de bâtisse); option `res` sur `ens` (pixels par mètre).
- Le monument aux morts du parc Garneau, au milieu de la place où les sentiers se rejoignent : la face gravée vient de la photo
  d'Éric, redressée (feuille PHOTOS); la place en dalles carrées posées en diagonale (texture `dalles`), deux bancs pis la haie.
- Graffitis (OK d'Éric) : le STOP peint du mur de la ruelle du Green Stop, refait à sa vraie grandeur, le tag blanc au deuxième pis
  un vieux tag pâli; les tags de la porte verte de la Soupe populaire (`griffonne` : griffonnés, pas copiés).
- La pancarte du courtier de la Soupe populaire : enlevée (jamais de pancarte d'agent immobilier).
- Les craques (`FISSURES`) : la chaussée craquée de Briand entre le dos d'âne pis le 6358, le trottoir au pied du lampadaire.
  On en ajoute chaque fois qu'une image en montre.
- Rue Briand : le dos d'âne aux trois triangles jaunes (s 512,8), deux lampadaires noirs à lanterne côté est (514,6 pis 562,8).
- Les 4 dans la course (déc. 2026) : les trois montures qu'on prend pas courent contre nous (RIVAUX = les quatre). La grille : un
  à gauche pis un à droite en avant, le troisième en deuxième rangée en arrière de celui de gauche (`remets(e, d)` : d < 0, en
  arrière de la ligne). L'arrivée compte jusqu'à 4e (« Battu par X, Y pis Z »).
- Le kart d'Eve : c'est Éric qui le conduit (sa face) en attendant celle d'Eve (ça prend l'OK de ses parents). Quand on prend le
  kart rouge, Éric est donc deux fois dans la course (demande d'Éric, déc. 2026 : le casque est enlevé).
- Au féminin quand on parle à Eve : `parle(p, sorte, qui)` avec la monture de celui ou celle à qui on parle; la table FEM; l'arrivée
  (« T'as gagné, ma chum! », « 1re », « Battue par », « t'a eue »).
- Le kart d'Eve : juste un filet de boucane en haut des cheminées, le gros sort par les deux bouts d'échappement en arrière
  (`echaps` avec `dir: "arriere"`, `debit`, `taille`).
- La rouge à Jolicoeur : les chars de Jolicoeur cèdent juste au joueur; les coureurs freinent pas pour eux, ni pour les piétons
  au rouge. Un char (ou la 37) qui rentre dans un coureur, ou un coureur qui rentre dans le côté d'un char : `heurte` (le coup
  l'emporte, y lève sur deux roues, fait un tour sur lui-même, pis repart), le bang, le klaxon (la corne pour la 37), la poussière,
  le chauffeur qui sacre; le char pile pis reste là 2,4 s (`fige`, pis `choc` quand c'est nous autres qu'y frappe). Essai : t77.py.
- À la verticale : le choix des 4 rentre dans l'écran, le crédit (OSM, Ville) passe sur deux lignes au lieu d'être coupé, le
  survol sans bandes noires (plein écran), la barre du trajet à côté du rang au lieu de dessus. Essai : t80.py.
- Les arbres réalistes (`js/arbres3d.js`, déc. 2026, OK d'Éric sur les images) : chaque arbre de l'inventaire garde sa place, sa
  sorte pis sa grandeur, mais il est bâti pour vrai : un squelette selon l'architecture de la sorte (`E` : charpentières,
  branches, rameaux, forme de couronne `ENV`, bosses), l'écorce de la sorte (atlas `ECORCES`, 8 bandes qui se répètent), pis des
  touffes de vraies feuilles dessinées feuille par feuille (atlas `FEUILLES`, 4 tuiles par sorte, mipmaps faites à la main pour
  garder la couverture de loin). Les cartes sont éclairées comme un volume (`userData.lumiereAvant` + `onBeforeCompile`), font de
  l'ombre tachetée (`customDepthMaterial`), pis rien en bas de 4,2 m au-dessus de la rue (la Ville taille pour les autobus).
- Allégé de loin : les arbres sont rangés par carré de 28 m (`arbresLod` dans ville.js), chacun en deux versions (de proche au
  complet, de loin léger : le tronc pis les grosses branches, une touffe sur trois, plus grandes); `arbresVus` montre l'une ou
  l'autre à chaque image selon la distance de la caméra (58 m, 64 m pour revenir). Bâtis carré par carré à la fin (moins de
  mémoire), pis la copie du téléphone est lâchée une fois dans la carte graphique (`onUpload`). `window.__arbresCartoon` : les
  anciens arbres en boules, pour comparer dans les essais (t84.py). La maquette de Three.js (outils/) a appris les mipmaps à la
  main, `MeshDepthMaterial` pis l'éclairage du devant des deux bords des feuilles.
- Le kart d'Eve : le nom « Eve » en arrière, plus gros (plaque de 76 x 33 cm, lettres de 196 px), pour qu'on le voie de la caméra.
- La boucane des échappements s'efface proche de la caméra (de 1,6 m à 4,6 m) : elle cache jamais la vue.
- Le survol finit par un gros plan sur la face du pilote (`visage` dans MONTURES : la hauteur pis l'avant/arrière de la tête),
  presque de face, de 1,15 m jusqu'à 95 cm, champ de 30° à 25° : la face remplit la moitié de l'image (qu'on reconnaisse Éric);
  pis la caméra recule jusqu'à la pose du décompte.

- 23 déc. 2026 : survol remis comme avant (5 plans, fin 4,6 s); seule la pose de la fin (= début du décompte) est maintenant à 1,05 m devant la face, presque de face (fov 36/46), pis elle recule derrière le kart pendant le décompte. Version 1798045878-c163.

## Lot du 27 déc. 2026 (le « Go » d'Éric du 23 au 27 déc.)
- Char de ruelle : le trafic le bloque plus au départ. Coureurs : plus jamais pognés sur le camion de pompier (y peuvent rentrer
  dedans, faire le tour, ralentir). L'autobus 36 se tasse encore sur le bord pour le camion de pompier (le `decalMin` de la terrasse
  l'en empêchait : bouchon derrière le char de ruelle).
- Police : se stationne juste le long du trottoir devant le Singh Horton, jamais en double; le long de l'avancée de trottoir au coin
  sud-ouest de Jolicoeur, elle reste dans la rue (à côté de l'autobus arrêté) pis se tasse rendue passé l'avancée.
- La petite vieille à marchette frappée reste couchée jusqu'au dernier passage (elle disparaît plus).
- Coin du parc (Parc-Garneau nord) : le chevalet est solide pour tout le monde (`BARRES` : chevalets, pancarte DÉTOUR, terrasse);
  la borne-fontaine de la bouche de rue enlevée (mise à la main comme si le trottoir continuait; la vraie est sur l'avancée du
  Monk Café, comme dans OSM); lampadaire pis bornes sur le vrai trottoir. Terrasse du Monk Café dans la rue (plancher, poteaux,
  bacs à fleurs, tables), solide (`libreCote`).
- Avancées de trottoir mesurées dans Street View (août 2024) : coins de Jacques-Hertel (NE, SE, SO), Jolicoeur (en face du Subway
  pis du Moods), Monk Café. `SAILLIES` a maintenant ses biseaux à chaque bout; `rayonCoin` par coin; `courbe(c, s)` = la bordure
  avec les coins ronds, utilisée aussi par `sousRoues` (le sol sous les roues suit le trottoir dessiné).
- Jacques-Hertel refait : passages piétons (sud à 5,5-8,3), ligne d'arrêt nord à 10,4, passages des deux bouts de JH, plaques de
  fonte, couvercles d'égout, puisards, plates-bandes pis bornes de coin à leurs places mesurées.
- Plaques de fonte (podotactiles) aux bouts des passages, couvercles d'égout pis puisards juste là où les images les montrent
  (les couvercles au hasard, inventés, sont enlevés). Textures `Matieres.fonte` pis `Matieres.regards` (aucune lettre).
- Rue Briand : le dos d'âne sous la peinture (`BOSSES`, profil en sinus carré, les karts pis les chars le montent), triangles
  pointe vers le sud.
- Banc de la ville sans dossier, parallèle à la bordure, comme la photo. Jardinières, plates-bandes, bacs pis buissons réalistes
  (feuilles en cartes, sorte `jardin` : fleurs pis herbes; `Arbres3D.buisson`), comme devant le Green Stop.
- Bâtisses : entrée du Silvana reculée, porte inventée du Singh Horton (côté Jolicoeur) enlevée, la grosse bâtisse entre De
  Biencourt pis JH avec sa porte pis ses marches, au 5975 la vraie lunetterie Les Binocles (pas une galerie : l'affiche « Galerie · Atelier » était juste collée dans sa vitrine), balcons pis escaliers
  des maisons de Parc-Garneau.
- Trafic : autour du parc, les chars se tiennent au large dans les virages à droite (coins du trottoir); au virage à gauche du
  parc, on attend juste ceux qui montent vraiment (plus de face-à-face avec un coureur qui tourne lui aussi).
- Essais (t110.py) : courses au complet avec chaque bolide, plusieurs graines : tout le monde arrive, personne dans une barre,
  personne pris, aucun char sur le trottoir (sauf le coin avant de l'autobus qui se colle au trottoir, pis Jolicoeur loin à l'est
  où `sousRoues` garde une rue droite).

## Lot du 27 déc. 2026 (soir) : alléger le jeu, De Biencourt, Parc-Garneau sud
- Ce qu'on voit pas, on le dessine pas (rien d'effacé) : `Ville.vus(caméra)` à chaque image. Passé le brouillard (500 m de profondeur),
  les carrés d'arbres, les bouts de la ville (`Chantier.mailles`) pis les chars stationnés se dessinent pas.
- Chars stationnés : en bouts de 50 m (`GAREES_LOD`), la vraie version jusqu'à 150 m (160 m pour revenir), passé ça une boîte de la
  même grandeur pis de la même couleur avec ses vitres. Avant : un seul gros morceau de 160 000 triangles, dessiné au complet (pis
  dans les ombres) tout le temps.
- Monde à pied : la fenêtre de dessin suit le bord où la caméra regarde (`pietons.sensVue`) : au retour vers le nord, 150 m en avant
  pis 26 m en arrière (avant : le contraire).
- Karts d'Eve pis kart : une version légère (`Forge.detail = .4`, sans les traits noirs) passé 40 m de la caméra (36 m pour revenir).
- Arbres au milieu du parc Garneau (à plus de 7 m de ses rues) : leurs carrés à eux, la version complète juste à moins de 36 m.
- La mémoire : les morceaux de la ville pis les chars stationnés lâchent leur copie une fois dans la carte graphique (`Chantier.lache`).
- Mesuré le long de la course : de 10 à 26 % moins de triangles par image (jusqu'à 39 % autour du parc), 15 à 25 % de moins dans les
  ombres. L'arrière des maisons pèse environ 30 000 triangles sur 2 millions : pas touché.
- De Biencourt : le passage sud pis la ligne d'arrêt du jeu étaient bons (le GPS du Street View était décalé de 3,5 m vers le nord :
  vérifié en comparant une capture du jeu avec la photo). Corrigé : les deux triangles jaunes sur une vraie bosse dans la voie vers le
  nord (129,1-131,9), la pancarte du dos d'âne avec sa flèche sur le poteau des feux, l'avancée ouest ajoutée pis l'avancée est
  allongée (bord à 3,9 m, solides pour les véhicules via `barre`), le bout pavé où le passage arrive avec la plaque de fonte, les bornes
  noires à bande blanche, la BIXI décalée à 131,9, un couvercle d'égout sur le trottoir ouest. `bosse()` descend sur 50 cm de côté.
- Parc-Garneau sud, coin sud-est (Street View d'août 2024, vue du sud) : l'avancée plantée le long du 6379 Monk (bord à 5,2 m), le
  lampadaire à globe avec la pancarte de la chaussée qui rétrécit, trois bornes; le mur du 6379 sur Monk refait (brique rouge, deux
  étages sur un sous-sol). À photographier : la façade du 6379 sur Parc-Garneau sud pis les autres coins.
