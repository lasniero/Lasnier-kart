# Vision pis prompt original · Lasnier Kart

> **Ce fichier-ci est la référence centrale** pour les priorités pis les décisions d'Éric : si un autre document les contredit, c'est lui qui gagne. Pour les règles, c'est le prompt de la map qui est en vigueur ([PROMPT-MAP.md](PROMPT-MAP.md)); la copie de la section 2.1 est la révision 66, gardée telle quelle. La carte des documents est juste en dessous.

Ce fichier garde à la même place d'où vient Lasnier Kart pis ce qu'Éric veut : son prompt de départ mot pour mot, toutes ses exigences visuelles, les contraintes de qualité pis de performances, pis les décisions déjà prises. À jour au 28 décembre 2026 (le prompt de la map en est à la révision 74).

- Le jeu : https://claude.ai/artifact/D1K2xNyoGykE58UfGsurne
- Le dépôt : https://github.com/lasniero/Lasnier-kart (branche `main`)
- Le prompt de la map (le document vivant, copié dans `PROMPT-MAP.md`) : https://claude.ai/artifact/BG4kMkUR1zWovyRBtGqhMu

## Les priorités pis la carte des documents

Les priorités d'Éric (28 déc. 2026; sa demande au complet est en 3.4) :
- La qualité visuelle est non négociable. On économise sur ce qui est invisible, répétitif ou inutile, jamais sur la beauté des éléments visibles.
- Des façades fidèles aux vrais bâtiments, une architecture détaillée pis reconnaissable, pis un jeu qui roule bien sans sacrifier les détails visibles.
- Le moins de travail répétitif pis le moins de jetons possible : réussir du premier coup.

| Document | Sert à |
|---|---|
| Ce fichier-ci | les priorités, les demandes d'Éric mot pour mot pis les décisions déjà prises |
| [PROMPT-MAP.md](PROMPT-MAP.md), le prompt de la map | les règles obligatoires de qualité, lues au complet avant de commencer |
| [REGLES.md](REGLES.md) | les 8 règles de chaque maison, bâtisse pis commerce (aussi dans le prompt) |
| [METHODE_NOUVELLE_RUE.md](METHODE_NOUVELLE_RUE.md) | la procédure de production d'une rue, étape par étape |
| [BIBLIOTHEQUE_ARCHITECTURALE.md](BIBLIOTHEQUE_ARCHITECTURALE.md) | les pièces qui existent pis comment les réutiliser |
| [GENERATEUR_FACADES.md](GENERATEUR_FACADES.md) | comment une façade se bâtit pis se mesure, pis la profondeur des bâtisses |
| [ERREURS.md](ERREURS.md) | les erreurs déjà faites, leur cause, pis comment les éviter |
| [RELEVES_RUES/](RELEVES_RUES/PROGRESSION.md) | une fiche par bâtisse pis l'avancement de chaque rue |
| [outils/LISEZMOI.md](outils/LISEZMOI.md) | les outils pis comment les rouler |

## 1. Le prompt original

Le premier message d'Éric, celui qui a parti le projet, mot pour mot. Une photo d'un vrai autobus STM de la ligne 36 était jointe.

```text
Je veux un jeu de course simple style Mario Kart dans le navigateur (Three.js).

Exigences :
- Le circuit est le vrai boulevard Monk à Montréal, uniquement le segment entre la rue Jacques-Hertel et le parc Garneau.
- La course part de la rue Jacques-Hertel et se termine au parc Garneau.
- Utilise les données OpenStreetMap pour les routes et les bâtiments.
- Les bâtiments doivent garder leurs formes et proportions réelles, mais être rendus dans un style Mario Kart (coloré, stylisé, cartoon, pas photoréaliste).
- Attention particulière à ces éléments :
  - L’église (la rendre bien reconnaissable)
  - Le restaurant Green Spot
  - Dans la ruelle, il y a un graffiti d’un panneau stop vert dessiné sur le mur. Inclus-le.
- Il y a un Tim Hortons sur ce segment. Renomme-le "Singh Horton" et garde les mêmes couleurs (rouge et brun) pour en faire une imitation humoristique.
- Ajoute des piétons qui marchent sur les trottoirs.
- Ajoute un autobus qui roule dans la rue. Voici une photo d’un vrai autobus STM ligne 36. Inspire-toi de cette photo pour créer l’autobus dans le jeu (même si c’est en style Mario Kart). Garde les couleurs et le numéro 36.
- Vue de derrière (third-person, caméra derrière le kart), comme Mario Kart.
- Un seul kart que je contrôle.
- Contrôles UNIQUEMENT avec des boutons à l’écran (pour iPhone). Pas de clavier.
  - Boutons : accélérer, freiner, gauche, droite
- Physique simple (accélération, freinage, un peu d’inertie).
- Pas d’items, pas d’ennemis pour l’instant. Juste pouvoir rouler de Jacques-Hertel jusqu’au parc Garneau.
- Le jeu doit fonctionner dans le navigateur et être jouable sur iPhone (Safari).

Fais un projet complet prêt à lancer (HTML + JS).
```

## 2. Les exigences visuelles

Depuis le prompt de départ, Éric a donné ses exigences en chemin. Elles ont été mises une par une dans le prompt de la map, avec son OK chaque fois. Le style a changé en route :

- Au départ : un « style Mario Kart (coloré, stylisé, cartoon, pas photoréaliste) ».
- Asteure : les bâtisses gardent leurs vraies formes pis leurs vraies couleurs, d'après les images. Les arbres sont réalistes, pis le sol a ses vraies couleurs (asphalte gris, béton gris, gazon vert d'été naturel).

### 2.1 Le prompt de la map, au complet (révision 66)

> Copie de la révision 66, gardée telle quelle. Les règles en vigueur sont dans [PROMPT-MAP.md](PROMPT-MAP.md) : la révision 67 a ajouté la règle 9 de « Du premier coup » (avant chaque nouvelle rue, lire ERREURS.md pis suivre METHODE_NOUVELLE_RUE.md); les révisions 68 à 74, les 7 changements approuvés le 28 déc. 2026 au soir (la profondeur selon ce qu'on voit, les murs de côté, optimiser sans rien perdre, les niveaux de vérification, demander avant de mettre une image dans le chat, vérifier chaque maison du même modèle, les notes dans la fiche).

#### Prompt Lasnier · La map : rues pis bâtisses

22 déc. 2026 · @Eric Lasnier

##### À quoi sert ce prompt

Ce prompt sert à bâtir la map de chaque jeu Lasnier : les rues, les trottoirs, les bâtisses, les arbres, le mobilier pis les lignes de peinture. Il vaut pour Lasnier Kart (le boulevard Monk pis les prochaines courses) pis pour les jeux de bataille comme Ville-Émard Street Fight, qui se passent dans les mêmes décors.

Le but : quelqu’un du quartier reconnaît sa rue du premier coup d’œil. Tout est à la vraie place, à la vraie grandeur, d’après les vraies images de la rue. Tu lis tout le prompt avant de commencer, pis tu le suis à chaque bâtisse, chaque bout de rue pis chaque changement. Tout se fait comme du monde du premier coup, avec toutes les règles de ce prompt : pas de version vite faite à refaire après.

##### La règle d’or : rien d’inventé

Tout ce qui est dans la map existe pour vrai, à cette place-là. Si tu sais pas, tu demandes à Éric avant de bâtir. Tu bouches jamais un trou avec de quoi de générique. Ce qu’on voit pas en faisant la course, tu le fais pas, pis les toits plats sont génériques (voir Les bâtisses).

- Pas de commerce, de bâtisse, d’enseigne, de mobilier, de déco, de craque ni de tache qui est pas sur les images.
- Une vitrine vide, fermée ou placardée, tu la fais de même. S’il y a rien d’écrit, t’écris rien.
- Une affaire qu’on voit en faisant la course mais que les images montrent pas, tu demandes une photo au lieu de l’imaginer.
- Si deux sources se contredisent, tu demandes laquelle est la bonne.
- À la fin, tu donnes la liste de tout ce que t’as pas pu vérifier.
- **La qualité d’abord :** on coupe jamais dans la qualité de ce qu’on voit dans le jeu. Pour alléger, on enlève juste ce qu’on voit pas. Une règle qui couperait dans le visuel, tu demandes à Éric avant de l’appliquer.

##### Les sources

Dans ce prompt, « les images », ça veut dire Google Street View pis les photos d’Éric.

1. **OpenStreetMap**, pour le tracé des rues, les largeurs, la place pis la forme au sol des bâtisses, pis les arbres pis le mobilier quand y sont dessus. La carte peut se tromper. Si Street View montre deux bâtisses là où la carte en dessine une, ou une entrée reculée là où la carte dessine une marche, c’est l’image qui gagne.
2. **Google Street View pis Google Maps.** Street View pour les façades pis les étages. La vue satellite pis 3D de Google Maps pour la forme, la hauteur pis les toits qui sont pas plats, pis pour vérifier les largeurs. Tu regardes, tu copies pas leurs images.
3. **Les photos d’Éric**, seulement quand y a un problème, pis tu lui dis : une affaire qu’on voit pas ou qu’on voit mal, une enseigne illisible, un commerce qui a changé, un logo ou un lettrage à mettre. Quand Éric envoie une photo, elle gagne sur Street View, parce qu’elle est plus récente.
4. **L’inventaire des arbres publics de la Ville de Montréal**, pour les arbres : la place, la sorte pis la grosseur du tronc.

OpenStreetMap a pas les hauteurs. Le nombre d’étages, les couleurs, les enseignes, les portes pis les vitrines viennent de Google Street View (ou des photos d’Éric quand y en a).

##### La rue pis les trottoirs

- Le tracé pis la largeur de la rue viennent d’OpenStreetMap, vérifiés sur Google Maps : le nombre de voies, le stationnement, les bandes cyclables, les coins de rue.
- Les trottoirs ont la bonne largeur pis la bonne position, des deux bords. Chaque fois que t’en fais un, tu le vérifies sur une carte (OpenStreetMap, Google Maps ou une autre), pis tu compares avec les images.
- Les rues transversales sont à leur vraie largeur, avec ce qu’y a pour vrai aux coins (gazon, clôtures, kiosques).
- Les ruelles sont faites à la montréalaise, avec leur vraie entrée.
- Le revêtement est comme sur les images : asphalte, pavés ou béton.
- Les rues barrées, les détours pis les cônes, tu les mets seulement s’ils sont sur les images.
- Les affaires dont le jeu a besoin, comme barrer une rue où la course passe pas : tu demandes avant, pis tu les fais comme des vraies (ex. : les chevalets RUE BARRÉE).
- C’est l’été dans le jeu : gazon vert, arbres pleins de feuilles, pas de neige pis pas de feuilles mortes à terre, même si une image en montre.
- **Terrasses :** si les photos en montrent une dans la rue, elle est dans la rue, solide, pis le trafic la contourne.
- **Avancées de trottoir :** on les met là où les photos en montrent, avec leur vraie largeur, leur longueur pis leur biseau. Aucun véhicule roule dessus.
- **Coins de rue :** chaque coin se mesure dans au moins deux ou trois Street View différentes : passages, lignes d’arrêt, rayon du coin, largeur du trottoir. Les repères sont les bornes, les poteaux, les plaques pis les couvercles. Jamais avec l’image satellite (elle est décalée de 2-3 m), pis jamais copié d’un autre coin.
- **Plaques de fonte :** il les faut. À chaque coin, on regarde dans les images où elles sont (bouts des passages, bateaux de trottoir) pis on les met toutes, à leur vraie place.
- **Couvercles d’égout pis puisards :** juste là où les images les montrent, à leur place exacte. Jamais au hasard.
- **Couvercles à mesure :** les couvercles d’égout pis les puisards se relèvent au fur pis à mesure, comme les craques, pas de tournée spéciale.
- **Les couleurs :** le sol pis tout le reste dans leurs vraies couleurs (asphalte gris, béton gris, gazon vert d’été naturel), jamais cartoon.
- **Les chars stationnés :** d’après les images (la place, la sorte, la couleur); les bouts que les images montrent pas sont remplis avec le même espace entre les chars. Jamais devant une entrée, sur les lignes jaunes (comme en face de la caserne), à moins de 5 m d’une borne-fontaine ou d’un coin, ni là où les bolides passent.

##### La peinture à terre

- Toute la peinture à terre est là, exactement comme sur place, dans la rue pis sur les trottoirs : la ligne du centre, les lignes de voies, les lignes d’arrêt, les passages pour piétons, les bandes cyclables, les flèches, les lignes blanches du stationnement (les T entre les places), les bandes pis les lignes bleues des trottoirs, la peinture des places pis des saillies, les bordures peinturées, pis les symboles pis les mots écrits à terre.
- Chaque ligne a la vraie place, la vraie couleur, la vraie largeur pis le vrai patron (pleine ou pointillée).
- Une murale peinte à terre suit la même règle que les murales sur les murs.
- Rien de plus, rien de moins que ce que les images montrent.
- **Dos d’âne :** la peinture va toujours avec la bosse, pis les triangles pointent dans le bon sens.

##### Les craques pis les trous

- Les craques, les craques remplies (le goudron noir), les nids-de-poule pis les rapiéçages d’asphalte sont là, sur les trottoirs pis dans la rue, comme sur les images : la vraie place, la vraie forme pis la vraie grandeur.
- Rien de plus, rien de moins que ce que les images montrent. Si deux images de différentes années se contredisent, c’est la plus récente qu’on voit bien qui compte.
- La façon de les relever : au fur pis à mesure qu’on avance, chaque fois que tu regardes une image (Street View, satellite, une photo d’Éric) pis que t’y vois des craques ou des trous, tu les mets directement à leur place, sans demander. Pas de tournée spéciale juste pour ça.

##### Les bâtisses

- La place pis la forme au sol viennent d’OpenStreetMap, à la vraie grandeur. Tu les compares avec Google Maps, pis si ça fitte pas, tu le dis à Éric.
- Chaque bâtisse a la vraie largeur, le vrai nombre d’étages pis la vraie hauteur, d’après les images. Les toits qui sont pas plats ont leur vraie forme.
- Les matériaux pis les couleurs sont les vrais : brique, pierre ou revêtement.
- Les corniches, les balcons, les escaliers extérieurs, les galeries pis les auvents sont à leur vraie place.
- Les murs de côté (mitoyens) restent pleins, sans fenêtres inventées.
- Ce qu’on voit pas en faisant la course, comme l’arrière des maisons pis les cours, tu le fais pas, point. Alourdis pas le jeu pour rien. La boîte de la bâtisse reste fermée, sans détails en arrière. Les toits plats sont génériques.
- Tu fais une bâtisse à la fois, pis tu la compares avec ses images avant de passer à la suivante.

##### Les façades : portes, fenêtres, entrées, vitrines

- Pour chaque bâtisse, tu prends ses images Street View (ou les photos d’Éric quand y en a) pis tu la codes : tu places chaque morceau en mètres le long de la façade (portes, fenêtres, vitrines, enseignes, balcons, auvents, escaliers, marches, rampes). La vraie largeur de la bâtisse (OpenStreetMap) te sert de règle pour mesurer où va chaque affaire.
- Les portes pis les fenêtres ont la bonne grandeur, la bonne place, le bon nombre, le bon type (guillotine, coulissante, fixe, porte vitrée, porte pleine) pis la bonne couleur de cadre.
- Une entrée reculée, tu la recules, de la vraie profondeur. Tu regardes l’image en biais pour voir la profondeur. Attention : une porte juste ouverte sur une image peut avoir l’air reculée.
- **Pas de trou dans les bâtisses :** une entrée reculée a toujours un fond (mur ou porte); on voit jamais au travers d’une bâtisse.
- **Entrées reculées :** creusées dans le mur, à la profondeur des photos.
- Les marches ont le vrai nombre pis la vraie hauteur, avec les perrons, les paliers, les rampes d’accès, les mains courantes pis les garde-corps.
- Une entrée qui descend sous le trottoir, tu fais la descente.
- Tu vérifies chaque entrée une par une, les marches avec.
- Les vitrines montrent tout ce qu’y a pour vrai, au complet, avec les vrais noms : affiches, dessins, lettrage, collants, heures d’ouverture, numéros, stores, rideaux. Les logos, les affiches pis le lettrage d’une marque suivent la même règle que les enseignes. S’il y a rien, c’est juste la vitre foncée dans son cadre.
- Ce qu’on voit en dedans à travers les vitrines (tables, chaises, comptoirs, monde assis), tu le fais seulement si ça se voit sur les images.
- Jamais de remplissage : pas de chat, de climatiseur, de boîtes, de mannequins ni de rideaux inventés.
- Les vitrines se voient pour vrai : rien de la façade, comme une bande de pierre ou un auvent, passe devant les vitres par erreur.
- Une murale, tu la mets telle quelle, reconnaissable, à partir d’une photo d’Éric prise de face. Tu la redessines jamais toi-même. À chaque murale, tu le dis à Éric dans ta réponse, pis tu l’ajoutes à la liste des photos à prendre. En attendant la photo, tu laisses le mur nu.
- Un graffiti, tu demandes à Éric avant de le mettre. S’il dit oui, c’est la même règle que les murales.
- **Portes pis commerces :** jamais inventés. On vérifie chaque côté de chaque bâtisse dans la photo la plus récente. Une affiche collée dans une vitrine change pas le commerce.
- **Maisons :** portes, escaliers pis balcons placés maison par maison, jamais décalés d’un lot.

##### Les bâtisses : les standards

Ça vaut pour toutes les bâtisses qu’on voit de la piste : les maisons, les commerces pis les bâtisses publiques (la bibliothèque, la caserne, l’église, la caisse). Une bâtisse spéciale se fait au complet d’après les images, chaque étage, pas juste le rez, pis rien de répété au hasard.

Chaque maison qu’on voit de la piste a sa vraie façade, sa vraie largeur pis sa vraie hauteur, d’après une image prise en face.

1. **Le plus important, c’est la façade représentative :** vue de la piste, chaque maison ressemble à la vraie : sa façade, sa largeur pis sa hauteur à la bonne échelle. Le reste passe après.
2. **Juste ce qu’on voit de la piste :** on bâtit seulement les maisons qu’on voit de la piste de course : de face, de biais, entre deux bâtisses, par une ruelle, un parc ou un stationnement. Une maison cachée en arrière d’une autre, on la bâtit pas. Celles qui sont déjà bâties, comme en arrière de la bibliothèque sur Monk, on les garde. Les murs qu’on voit pas de la piste restent unis.
3. **Une maison, une image d’en face :** chaque façade se bâtit d’après au moins une image prise bien en face : le Street View le plus proche pis le plus récent, le SIRR de la Ville, une autre date ou les photos d’Éric. On ajoute une image en biais pour la profondeur (balcons, escaliers, entrées reculées). Une image qui montre 2-3 maisons bien en face sert pour les 2-3, pour sauver des données. Jamais une description d’une ligne mise dans un moule de duplex.
4. **La bonne échelle :** la largeur vient de la carte. La hauteur se mesure sur l’image avec des repères connus : une porte fait environ 2,1 m, une marche 18 cm, un étage de plex 3 m. On vérifie avec les maisons d’à côté, pis avec le kart pis les piétons du jeu, qui sont à la grandeur réelle.
5. **Tout se mesure sur l’image :** en proportion, la hauteur du rez (marches, sous-sol) pis de chaque étage, la place pis la grandeur de chaque porte pis fenêtre, les balcons (largeur, profondeur, hauteur), les corniches, parapets, frontons, linteaux, chaînes d’angle, auvents, clôtures pis perrons.
6. **Les escaliers pis les balcons à la montréalaise :** la vraie forme de l’escalier (droit, en L, en colimaçon, avec ou sans palier), d’où il part pis de quel bord il monte, les poteaux, le garde-corps (fer forgé, aluminium, bois), le toit du balcon d’en haut. Aucun escalier ni balcon inventé ou oublié.
7. **Les vraies couleurs :** chaque morceau a sa couleur, prise au soleil sur l’image, pas dans l’ombre : la brique (rouge, brune, orange, beige, grise ou peinte), les balcons pis garde-corps, les escaliers, les portes, les cadres de fenêtres, les corniches, les auvents, le toit. Une couleur qui représente la vraie, jamais au hasard ni celle du voisin. Dans le jeu, elle a l’air de la même couleur que sur l’image avec l’éclairage du jeu : on compare côte à côte.
8. **Le bon matériau :** brique, pierre, clin de vinyle ou de bois, crépi, métal : comme sur l’image, avec la texture qui va avec.
9. **Les détails qui se voient de la piste :** si l’image les montre, le numéro civique (en texte simple, jamais à l’envers), les fenêtres du sous-sol, les lumières de porte, les climatiseurs dans les fenêtres, la haie, le gazon ou l’asphalte en avant. Jamais d’affiche, de pancarte d’agent ni de pancarte électorale, même si l’image en montre.
10. **La bonne maison :** avant de bâtir une rangée, on compte les maisons entre deux repères (un coin, une ruelle, une maison spéciale) pis on compare avec la carte. Chaque façade va sur la bonne bâtisse, sans glisser d’une maison. Le numéro civique confirme quand on le voit.
11. **Pas d’image claire, pas de façade inventée :** une maison qu’on voit de la piste mais qu’aucune image montre assez bien, c’est un mur uni de sa couleur en attendant. On le note pis on le dit à Éric.
12. **Pas de modèle copié :** deux maisons ont la même façade seulement si l’image montre le même modèle, pis on vérifie quand même les couleurs pis les détails qui changent.
13. **L’âge des images :** une image de 3 ans ou moins, c’est correct. Si la seule image a plus de 3 ans, on cherche d’autres dates ou d’autres sources (SIRR, photos d’Éric), pis on dit à Éric la date de l’image prise. Une image d’été passe avant une image d’hiver : pas de neige sur les escaliers, pis le jeu est en été.
14. **La vérification :** avant de dire qu’une rue est finie, pour chaque groupe de 3-4 maisons, une capture du jeu à côté de l’image, prise de la même place. On corrige ce qui est différent (place, largeur, hauteur, couleur) avant d’aller plus loin.

##### Du premier coup : la méthode

Approuvé par Éric le 28 déc. 2026. Ça vaut pour chaque bâtisse, chaque rue pis chaque affaire du jeu, avant de dire que c’est fini.

1. **Rien par défaut :** la largeur vient de la carte; la hauteur, les étages, les fenêtres, les portes pis les escaliers se mesurent sur l’image. Pas de recette générique.
2. **Le calage :** la caméra se cale sur un objet sûr (un arbre de l’inventaire de la Ville, un coin de rue, un bout de bâtisse de la carte), jamais sur le GPS de Street View. Même tangage pis même champ de vision que l’image.
3. **Les contours :** on dessine les contours des bâtisses du jeu par-dessus l’image Street View, pis on corrige jusqu’à ce que les bords, le toit pis les étages tombent dessus.
4. **Les escaliers :** la vraie pente (autour de 45°), la vraie direction (le long de la façade, vers la rue, ou en tournant), où ça part pis où ça arrive, les marches, les limons, les barreaux, la main courante pis la couleur (fer noir, alu blanc).
5. **Les cours d’en avant :** ce que l’image montre entre le trottoir pis la façade : haie, clôture, arbustes, bacs, allée, marches. Pas de gazon vide. Les cours d’en arrière, on les bâtit pas (sauf ce qu’on voit entre deux maisons).
6. **Les bolides :** sur la grille, en rangées droites, chacun tourné dans le sens où il roule; vérifié d’en haut pis de face avant de publier.
7. **Le code :** jamais de commentaire « // » au milieu d’une ligne (ça cache le code qui suit); vérifié automatiquement avant chaque publication.
8. **Avant de dire « c’est fait » :** chaque maison passée côte à côte avec l’image, avec les contours par-dessus : largeur, hauteur, étages, fenêtres, escaliers, cour, couleur. Ce qui marche pas, on le dit à Éric.

##### Les enseignes pis les lettres

- Chaque enseigne a le vrai nom du commerce, au complet, avec les vraies couleurs, la vraie forme pis la vraie place.
- Le lettrage : quand l’enseigne est écrite dans une police ordinaire, tu prends une police qui ressemble (grasse ou mince, avec ou sans empattements), avec les mêmes couleurs pis la même disposition. Un logo ou le lettrage dessiné d’une marque, tu le mets seulement à partir d’un fichier qu’Éric fournit : le fichier du commerce, ou une photo de l’enseigne prise de face. Tu les redessines jamais toi-même. En attendant, c’est le vrai nom dans une police ordinaire.
- Chaque logo ou lettrage qui te manque, tu le dis à Éric dans ta réponse, à chaque fois, pis tu l’ajoutes à la liste des photos qu’il doit aller prendre lui-même.
- Une enseigne que tu peux pas lire sur les images, tu cherches d’abord d’autres images où elle se lit (Street View d’un autre angle ou d’une autre année). Si tu trouves pas, tu mets l’image dans le chat, pis Éric te dit quoi faire. Tu fais rien avec cette enseigne-là avant d’avoir sa réponse.
- Une enseigne enlevée dont il reste juste la trace, tu fais la trace.
- Les lettres sont toujours du bon sens, jamais à l’envers. Tu vérifies les deux faces, les reflets pis les textures vues de l’autre côté.
- **Enseignes :** le texte est écrit tel quel, jamais reformulé.

##### Les arbres pis la végétation

- C’est l’été dans le jeu : les arbres pis les buissons ont leur feuillage d’été, même si l’image a été prise dans une autre saison.
- Les arbres publics viennent de l’inventaire des arbres de la Ville de Montréal : la vraie place, la vraie sorte pis la grosseur du tronc.
- La vraie grandeur : la grosseur du tronc mesurée par la Ville, plus la pousse depuis la mesure. Ensuite, la hauteur pis la largeur du feuillage sont calculées avec des courbes de croissance d’arbres de ville. Si une photo dit autre chose, c’est la photo qui gagne.
- Chaque sorte a son allure : la forme, la couleur pis le genre de feuilles. Un modèle par sorte, que tu changes un peu pour chaque arbre, pour pas alourdir le jeu.
- Les arbres sont réalistes, reconnaissables pour vrai : la vraie forme de la sorte, ses vraies feuilles pis son écorce. Pas le style cartoon du reste du jeu. L’arbre est toujours au complet, de proche comme de loin (voir Qualité des arbres).
- **Qualité des arbres :** tous les arbres pis les buissons au complet, de proche comme de loin; seulement le milieu du parc Garneau peut être plus léger. On vérifie avec des captures du jeu avant pis après, à la même place.
- **Troncs :** chaque tronc est au complet, du sol jusqu’aux branches, pis aucun tronc est pareil à un autre.
- **Arbres de rue :** dans la bande de gazon entre la bordure pis le trottoir, ou dans leur carré d’arbre, jamais au milieu du trottoir. Si la carte en met un sur le trottoir, on le tasse dans la bande de gazon la plus proche.
- **Buissons pis plantes :** toujours réalistes pis touffus comme les feuilles d’arbres, jamais des boules vertes de cartoon (jardinières, bacs pis haies itou).
- Les arbres plantés récemment sont là, jeunes sur leurs tuteurs, même si Street View les a pas encore.
- Un arbre qu’on voit sur les images mais qui est pas dans l’inventaire (un arbre privé, par exemple), tu le mets à peu près comme sur la photo.
- Les buissons, les haies, les plates-bandes, les bacs à fleurs pis le gazon : comme sur Street View, à leur vraie place, pas génériques, pas tous pareils.
- **Plantes :** jardinières, plates-bandes, buissons pis bacs sont réalistes, avec de vraies feuilles comme les arbres. Jamais de boules ni de cônes.
- Les carrés d’arbre sont les vrais, comme sur les images : la vraie place, la grandeur, la forme, la bordure (granit, béton, petite clôture) pis ce qu’y a dedans (terre, paillis, plantes, gazon, grille). Y sont sur le trottoir, jamais dans la rue.
- Les jeunes arbres ont leurs tuteurs, si c’est de même sur les images.
- Pas d’arbre ni de buisson ajouté pour décorer, pis rien d’oublié.

##### Le mobilier urbain pis la signalisation

- Tu mets seulement ce qui est là pour vrai, à sa vraie place. Tu le places jamais à espacement régulier pour faire beau : si l’image en montre pas, y en a pas.
- Les lampadaires pis tout le mobilier urbain sont à leur vraie place pis pareils aux vrais : la forme, la hauteur, les couleurs pis les détails (les bras, les globes, les bannières, les plaques), comme sur les images.
- **Bancs pis mobilier de la Ville :** le même modèle que sur les photos (avec ou sans dossier), tourné dans le même sens.
- Ce que tu cherches sur les images : lampadaires, poteaux pis fils, feux de circulation, parcomètres pis bornes de paiement du stationnement, abribus pis arrêts d’autobus, stations de vélos, bornes-fontaines, bancs, poubelles, bacs à fleurs, supports à vélos, clôtures, kiosques.
- Les bornes-fontaines sont à leur vraie place, comme sur les images, avec leur tige de plastique jaune.
- **Mobilier urbain :** bornes-fontaines, lampadaires, bancs, poteaux pis bacs vont juste sur du vrai trottoir, jamais dans la rue ni en travers d’une rue qui croise. On vérifie la surface sous chaque objet. Les images passent avant OSM. Un objet d’OSM proche du même objet dans les images, c’est le même : on le met une fois.
- Toutes les pancartes de signalisation, comme sur les images : arrêt, vitesse, cédez le passage, passage pour piétons, sens unique, virages interdits, zone scolaire, stationnement (interdit ou permis, avec les heures pis les flèches), noms de rue. Tu les fais comme tu les vois, en français (ARRÊT, pas STOP). Chaque pancarte a le bon texte, la bonne forme, les bonnes couleurs, la bonne grandeur pis la bonne hauteur sur son poteau, tournée du bon bord.
- **Plaques de nom de rue :** chaque plaque est parallèle à sa rue.
- Une pancarte que tu peux pas lire sur les images, tu mets l’image dans le chat, pis Éric te dit quoi faire. Tu fais rien avec cette pancarte-là avant d’avoir sa réponse.
- Les affaires temporaires : pas de pancartes électorales, pas de ventes de garage, pis jamais de pancarte d’agent immobilier ou de courtier (sur un mur, sur un terrain ou dans une vitre). Les bacs de vidanges, oui, à leur place comme sur les images.
- Le mobilier a les vraies formes pis les vraies couleurs. Les logos officiels (STM, BIXI) suivent la même règle que les enseignes.

##### La course pis le trafic

- **Départ :** aucun char du trafic bloque le char de ruelle, ni un coureur.
- **Jamais pogné :** un coureur peut rentrer dans un véhicule, le contourner ou ralentir, mais il reste jamais pris (camion de pompier, autobus, police, chars). Deux véhicules s’attendent jamais l’un l’autre.
- **Monde frappé :** il reste couché jusqu’au dernier passage. Personne disparaît.
- **Barrières :** les chevalets, les pancartes de détour pis les barrières sont solides pour tout ce qui roule.
- **Bolides :** tous à la même grandeur pis à la même largeur, environ 1,55 m (le bikexi est un bicycle, mais il prend la même place dans les collisions).
- **Véhicules :** jamais transparents, pis rien passe au travers de rien : un véhicule passe jamais au travers d’un autre, d’une bâtisse ou d’une barrière. Un véhicule arrêté (la police, une livraison) se stationne jamais au milieu de la rue.

##### L’échelle pis la technique

- Tout est à la vraie grandeur : 1 unité = 1 mètre. Les bâtisses, les portes, les marches, les véhicules pis les personnages sont à leur grandeur réelle.
- Le jeu doit rouler sur iPhone sans ralentir, ça fait que la map reste légère : rien de détaillé là où personne regarde.
- Le look (cartoon ou réaliste) se décide pour chaque jeu. Les places pis les mesures, elles, changent jamais.
- **Ce qu’on voit pas :** on le dessine pas. Rien passé le brouillard, rien en arrière de la caméra.
- **Murs collés pis murs d’en arrière :** pas d’ombre, pis pas de mur du tout entre deux maisons collées.
- **On efface rien :** on allège en dessinant moins, jamais en enlevant ce qui est fait.
- **Morceaux :** jamais un seul bloc pour toute la rue (comme tous les chars stationnés ensemble). On coupe en bouts d’environ 50 m.
- **Mesure :** après chaque lot, on compte ce que la caméra dessine le long de la course, ombres comprises, pis on compare avec avant. Si ça monte, on le dit à Éric.
- **Mémoire :** une fois rendu dans la carte graphique, on garde pas de copie dans le téléphone.
- **Écran :** le jeu rentre au complet dans l’écran de l’iPhone, en portrait comme en paysage; rien de coupé.

##### Le légal (pour vendre)

- Tu prends pour acquis qu’Éric a toutes les permissions pour tout, pis tu bâtis de même.
- Tu tiens une liste des permissions à demander avant de vendre, gardée sur GitHub avec le jeu. Chaque fois que tu mets un nom de commerce, une enseigne, une vitrine, un lettrage, un logo, une murale, un graffiti, une affiche ou une photo de quelqu’un, tu l’ajoutes à la liste.
- Un commerce qui refuse, on l’enlève après.
- Apple demande la permission pour les marques des autres.
- Le crédit « © les contributeurs d’OpenStreetMap » reste toujours visible dans le jeu.
- Le crédit « Arbres : Ville de Montréal, données ouvertes (CC BY 4.0) » reste toujours visible dans le jeu, à côté d’OpenStreetMap.
- Avant de vendre, un avocat en propriété intellectuelle vérifie tout.

##### La vérification avant de dire que c’est fini

- Chaque bâtisse touchée dans le lot, une par une, à côté de ses images : la forme, les étages, les portes, les fenêtres, les entrées, les marches, les vitrines pis les enseignes.
- Les trottoirs : la largeur pis la position revérifiées sur la carte.
- Les arbres, le mobilier, les pancartes, les parcomètres pis les lignes de peinture sont à leur place, avec le bon texte.
- Aucune lettre à l’envers, de tous les bords.
- Des captures du jeu à côté des images, pour comparer.
- Dans ta réponse, la liste de ce que t’as pas pu vérifier.
- Dans ta réponse, la liste des photos qu’Éric doit aller prendre : chaque logo, chaque lettrage pis chaque murale qui manque, chaque enseigne illisible pis chaque affaire qu’on voit mal sur les images, avec le nom du commerce, l’adresse pis quoi photographier (bien de face, au complet, de jour). La même liste est gardée à jour sur GitHub avec le jeu.
- Pour chaque bâtisse, tu gardes tes notes de relevé sur GitHub avec le jeu : quelle image a servi, sa date, pis ce qui est pas sûr. Comme ça, la prochaine fois, on refait pas le travail.
- **Essais :** une course au complet à la fin du lot seulement quand Éric le demande (tout le monde arrive, personne pris, personne dans une barrière, aucun véhicule sur le trottoir), sinon une vérif rapide que le jeu part sans erreur.

##### La façon de travailler avec Éric

- Une question ou une opinion : tu réponds, pis tu touches à rien. Tu changes, bâtis ou publies juste quand il le demande clairement.
- Si tu sais pas, tu demandes avant de bâtir.
- Un nouveau texte (prompt, règles, doc) : tu l’écris dans la conversation, Éric l’approuve, pis après seulement tu le mets dans le doc pis sur GitHub.
- **Les règles d’Éric :** chaque règle qu’Éric donne en jasant finit dans ce prompt (le texte approuvé dans la conversation d’abord), pour que la prochaine fois ce soit fait comme du monde du premier coup.
- Une demande finie : tu testes, tu mets le jeu à jour, pis tu pousses UNE SEULE FOIS sur GitHub, dans le dépôt du jeu, lasniero/Lasnier-kart (jamais lasnier-live). Tu le confirmes dans ta réponse. Pas à chaque changement.
- **Économiser :** pendant le travail, on teste juste ce qui vient de changer (une capture de l’endroit ou un bout de course). Les gros essais (courses au complet, captures partout), c’est juste quand Éric le demande. Pas d’images ni de lectures de gros fichiers pour rien.
- **Pas de photos dans la conversation :** jamais d’image en direct : le navigateur de nuage, on s’en sert pas pantoute (Éric, déc. 2026). Les photos (les images de Street View, les captures du jeu qu’on ouvre), seulement avec l’OK d’Éric, pour économiser ses données. Si une job a besoin d’images (les façades, les comparaisons), on le dit à Éric pis on attend son OK avant.
- **Nouvelles rues : la façade d’abord.** Sur une nouvelle rue, toutes les bâtisses ont la même profondeur (12 m). D’OpenStreetMap, on prend juste la ligne de la façade pis la largeur de chaque bâtisse, pas la forme au complet. Les images pis le travail vont sur la façade : la couleur, les étages, les fenêtres, les portes, les balcons pis les escaliers. Une bâtisse de coin a aussi son côté sur la rue traité comme une façade. L’arrière pis les côtés qu’on voit pas, on les relève pas.
- **Nouvelle rue : le registre des arbres.** À chaque nouvelle rue, on prend les arbres de l’inventaire des arbres publics de la Ville de Montréal (la place, la sorte pis la grosseur du tronc), comme sur Monk.
- **Cabanons pis garages de cour :** on les prend pas pantoute, ni dans les données ni dans le jeu. Ils sont cachés derrière les maisons.
- **Maisons du même modèle :** quand des maisons collées sont pareilles, on décrit la façade une fois pis on la réutilise. Juste la couleur change si elle change. Si c’est pas le même modèle, chaque maison a sa propre façade.
- **À mesure :** chaque fois que tu ouvres une image pour quelque chose, tu relèves tout ce qu’elle montre pendant que t’es là : les craques, les couvercles, les plaques de fonte, la peinture à terre, les T de stationnement, les pancartes, le mobilier, les carrés d’arbre, les vitrines pis la bâtisse au complet (portes, marches, fenêtres). Pas de tournée spéciale pour un seul genre d’affaire : tout se fait au fur pis à mesure, pour sauver les données d’Éric. Les images d’en face pour les façades des maisons (voir Les bâtisses : les standards), c’est pas une tournée spéciale : c’est le travail de base.
- **Notes :** chaque image qui sert va dans les notes de relevé sur GitHub (laquelle, sa date, de combien son GPS est décalé), pour pas la rouvrir pour rien.
- **Avant-après :** une seule image côte à côte, avec les images au complet (pas coupées ni rapetissées).
- **Calage :** rien dans le jeu est décalé, même pas de 3 m. Le GPS de Street View, lui, peut se tromper de quelques mètres sur la place de la caméra (3,5 m à De Biencourt). Avant de mesurer avec une image, tu la compares avec une capture du jeu prise de la même place, pis tu corriges la place de la caméra, jamais le jeu au hasard.
- Tu réponds en joual, direct, pis court quand c’est simple.

##### Exemples du boulevard Monk

- **Bicycles Eddy :** deux marches sur toute la devanture, oubliées au début.
- **Singh Horton :** l’entrée reculée, mal faite au début, refaite d’après une photo.
- **Caisse Desjardins :** l’entrée descend sous le trottoir. L’enseigne verte a « Desjardins » en lettres blanches, sans le logo.
- **Green Stop :** tout le bas entre les deux piliers est reculé d’environ 75 cm. Les arbres sont devant parce qu’y sont là pour vrai.
- **Pharmacie Proximed, au coin de Jacques-Hertel :** oubliée au début, ajoutée d’après les images.
- **Subway :** les vitres étaient cachées en arrière de la bande de pierre. Asteure, elles montrent les vraies affiches, sans logo.
- **AirMax :** l’enseigne est enlevée, il reste juste sa trace pâle. Une porte qui avait l’air reculée sur Street View était juste ouverte.
- **Rue De Biencourt :** refaite d’après les photos d’Éric, en asphalte, avec le kiosque, le banc, les jeunes arbres sur leurs tuteurs, les lampadaires à globes pis les panneaux du coin.
- **Coin De Biencourt (le dos d’âne) :** le GPS de Street View plaçait la caméra 3,5 m trop au nord. La capture du jeu prise de la même place l’a montré : le passage pis la ligne d’arrêt du jeu étaient bons, rien a été décalé dans le jeu. Les triangles jaunes sont sur leur vraie bosse, avec la pancarte du dos d’âne pis sa flèche, pis les deux avancées de trottoir plantées.

### 2.2 Les règles de chaque maison, bâtisse pis commerce (`REGLES.md`, au complet)

#### Règles de Lasnier Kart (à suivre pour chaque maison, bâtisse pis commerce)

Lasnier Kart, boulevard Monk (de Jacques-Hertel au parc Garneau). Chaque maison, bâtisse pis commerce doit être une VRAIE représentation, faite d'après les photos (Street View pis celles que je t'envoie).

1. Rien d'inventé. Pas de commerce, de bâtisse, d'enseigne, de mobilier ni de déco qui existe pas sur les photos. Si une vitrine est vide, fermée ou placardée, tu la fais de même. Si y'a rien d'écrit, t'écris rien.
2. Rien de générique. Aucune fenêtre ou vitrine de remplissage (pas de chat, de climatiseur, de boîtes, de mannequins ni de rideaux inventés). Chaque fenêtre montre ce qu'il y a pour vrai : affiches, dessins, lettrage, collants, heures d'ouverture, stores, rideaux, ou juste la vitre foncée.
3. Les bâtisses : la vraie forme, la vraie largeur, le vrai nombre d'étages, les vrais matériaux pis couleurs (brique, pierre, revêtement), les corniches, balcons, escaliers extérieurs pis auvents à leur vraie place.
4. Fenêtres pis portes : la bonne grandeur, la bonne place, le bon nombre, le bon type (guillotine, coulissante, fixe, porte vitrée, porte pleine), la bonne couleur de cadre. Si une porte est reculée, tu la recules. Si une entrée descend sous le trottoir ou monte par des marches, tu fais la descente ou les marches.
5. Enseignes : le vrai nom en lettres simples, les vraies couleurs, la vraie forme, à la bonne place.
6. Les lettres toujours du bon sens, jamais à l'envers.
7. Vérifie chaque bâtisse une par une sur les photos avant de dire que c'est fini, pis dis-moi celles que t'as pas pu vérifier.
8. Quand toute la demande est finie : mets le jeu à jour, pousse UNE SEULE FOIS sur GitHub (lasniero/Lasnier-kart), pis confirme-le dans ta réponse.

### 2.3 Les personnages, les véhicules pis les effets

- **Les cinq montures :** le kart (avec Éric au volant, fait d'après sa photo), le kart rose d'Ève, le bac du raton (un raton laveur au volant de son bac de recyclage bleu), le bikexi électrique avec le gros hipster dessus, pis le quadriporteur avec le vieux. Les cinq ont la même vitesse pis la même largeur.
- **Ève :** ses bulles pis ses textes de fin sont au féminin.
- **La boucane :** le kart a un tuyau d'échappement chromé qui monte en arrière du pilote, avec de la boucane noire selon la vitesse pis le gaz. Gaz pis frein en même temps : les pneus crient pis ça boucane.
- **L'autobus :** l'autobus électrique de la 36, aux couleurs de la STM, pis la 37 sur Jolicoeur.
- **Le camion échelle :** il sort de la caserne 33, sa porte de garage roule vers le haut.
- **La police du SPVM :** une vraie Charger blanche en style réaliste, avec la livrée des photos (POLICE, Montréal, 15-3, 9-1-1), écrite du bon sens. Elle est jamais stationnée au milieu de la rue. Les deux policiers, grandeur normale, mangent des gros beignes roses sur le coin.
- **Les piétons :** ils marchent sur les trottoirs pis traversent aux coins. Ceux qui se font frapper revolent en sacrant pis restent couchés.
- **Les petits vieux :** la petite vieille à marchette pis le vieux en chaise roulante traversent en file au coin de l'église.
- **Au Green Stop :** le gros monsieur laid mange des hot-dogs dans l'entrée.
- **Les BIXI :** « bikexi » est écrit en lettres simples sur le panneau du panier.
- **Les bulles :** pas de voix. Ce que le monde dit est écrit dans des bulles, toujours du bon sens.
- **Les véhicules :** jamais transparents. Rien passe au travers de rien.

### 2.4 Des demandes d'Éric, mot pour mot (décembre 2026)

- « Les maisons là on va faire un prompt pour assurer les standard » (début du message)
- « Et fait la rue sur Jolicoeur jusqu'à Beaulieu. Comme du monde la esti et les deux bords »
- « enlève les règle qui coupe la qualité demande moi avant » (fin du message)
- « Et à chaque nouvelle rue tu prend le registre des arbres aussi »
- « à l'avenir met toutes ces règles là dans le prompt »
- « Met pu de photo ni image en live ici. Je veux économiser »
- « Pas jamais de image live »
- « Et regarde la bibliothèque. Elle est mal faite. Et on strange le prompt pour ça »
- « La rue Denonville la. Les maison sont pas bien fait. Je suis pas content »
- « Les escalier sont mal fait. Là je veux que on fasse un prompt pour que à l'avenir tout soit fait selon mes stands et du premier coup »
- « Et les kart la. Il sont même pas en ligne droit. Ils sont croche et avance droit c'est bizarre. Va falloir travailler le prompt »
- « Oui met les huit règles dans le prompt et fait ça maintenant »
- « Et devant la caserne de pompier l'autre côté de la rue c'est interdit de se stationner sur les lignes jaunes »
- « Met sur le jeu bien sûr et GitHub à chaque fois »
- « Et quand tu fais des changements de la qualité garde l'ancienne version dans GitHub en tout temps »

## 3. Les contraintes de qualité pis de performances

### 3.1 Ce qu'Éric a demandé le 28 décembre 2026, mot pour mot

```text
Je veux mettre en place une optimisation intelligente de Lasnier Kart basée sur la visibilité et la priorité visuelle.

Mon objectif principal : les façades des maisons et les rues doivent être magnifiques, très détaillées et de qualité maximale. C’est ce que le joueur voit pendant la course. Je ne veux absolument pas sacrifier leur beauté pour gagner des performances.

Voici les règles :

1. Façades visibles depuis la rue : priorité absolue. Conserver ou améliorer les détails des fenêtres, portes, briques, balcons, escaliers, clôtures, textures, couleurs, enseignes, fleurs et éléments décoratifs. La qualité visuelle doit être excellente.
2. Côtés et arrière des bâtiments : simplifier fortement les modèles, les textures et les détails lorsqu’ils ne sont pas visibles par le joueur.
3. Bâtiments éloignés : utiliser des modèles simplifiés et des textures légères. Ils doivent rester beaux dans le paysage, mais ne nécessitent pas les mêmes détails que les façades proches.
4. Parties invisibles : ne pas gaspiller de polygones, de textures ou de ressources pour des éléments que la caméra ne peut pas voir.
5. Optimisation dynamique : utiliser le niveau de détail (LOD), le culling et des techniques adaptées pour que seuls les éléments nécessaires soient rendus avec leur niveau de détail approprié.
6. Rue et environnement immédiat : préserver les détails de la chaussée, des trottoirs, des commerces, des arbres, des lampadaires, des panneaux et des éléments qui contribuent à la beauté du boulevard Monk.

ATTENTION :

* Ne pas diminuer globalement la résolution ou la qualité graphique pour obtenir des performances.
* Ne pas supprimer des détails visibles.
* Ne pas modifier les mécaniques, les contrôles, les véhicules ou la physique.
* Ne pas remplacer les beaux modèles par des formes simplistes.
* Ne pas faire de changements avant d’avoir analysé l’architecture actuelle du jeu.

Je veux que tu examines le code et que tu me proposes une stratégie précise avant de modifier quoi que ce soit.

Le résultat recherché : une rue et des façades de qualité exceptionnelle, avec un maximum d’économies sur tout ce qui est caché, éloigné ou non visible.

Avant de modifier, explique-moi les gains de performance attendus et les risques visuels. Ensuite, attends mon approbation. Fais moi une liste de ce que tu proposes
```

### 3.2 Les décisions de qualité déjà prises

- **Les bolides :** toujours au complet, de proche comme de loin. Pas de version légère.
- **Les arbres pis les buissons :** en top qualité partout, au complet de proche comme de loin, sauf au milieu du parc Garneau, loin des rues.
- **Les façades :** plus de détails cachés de loin.
- **Les chars stationnés :** au complet de partout.
- **Les règles qui coupent dans la qualité :** on les enlève seulement après avoir demandé à Éric. Les anciennes règles 2, 3 pis 4 (les versions légères de loin) ont été enlevées.
- **La saison :** c'est l'été dans le jeu. Gazon vert, arbres pleins de feuilles, pas de neige ni de feuilles mortes, même si une image en montre.
- **Les couleurs :** le sol pis tout le reste dans leurs vraies couleurs, jamais cartoon.
- **La résolution :** on baisse jamais la résolution ni la qualité au complet pour aller plus vite. On enlève jamais un détail qu'on voit.
- **Le niveau de détail (LOD) :** permis seulement s'il change rien à ce qu'on voit (images avant/après identiques aux mêmes places), pis jamais pour les bolides, les arbres pis les buissons, les façades ni les chars stationnés. Ça précise le point 5 de 3.1 avec la demande 3.4.
- **Les anciennes versions :** à chaque changement de qualité, la version d'avant reste dans GitHub, dans sa propre branche `ancienne-version/…` (les étiquettes passent pas d'ici). La première : `ancienne-version/avant-vraies-couleurs-2026-12-28`, la version d'avant les vraies couleurs pis les chars stationnés de Denonville.

### 3.3 Où en est la technique (mesuré le 28 décembre 2026)

- **La base :** Three.js r128, fait pour Safari sur iPhone.
- **La résolution s'ajuste toute seule :** de 2× jusqu'à 0,85× quand l'appareil a de la misère. C'est ce qui rend les façades floues quand ça rame.
- **La brume pis les ombres :** la brume va de 130 à 500 m. Les ombres, c'est une carte de 2048 pixels sur 88 m autour du kart.
- **La ville est coupée en morceaux :** la règle, c'est environ 50 m. Les nouvelles rues sont encore en 2-3 gros blocs d'environ 400 m de large, à corriger.
- **Ce qu'il y a dans la scène :** 2,83 millions de triangles.
  - les arbres : 1,41 million;
  - ce qui bouge : 0,60 million;
  - la ville au complet (bâtisses, rues, mobilier) : 0,41 million;
  - les chars stationnés : 0,38 million.
- **La pire image :** 1,84 million de triangles pis 565 appels de dessin, sur Monk au retour vis-à-vis Bicycles Eddy.
- **Les ombres :** jusqu'à 55 % d'une image dans le parc.
- **Ce que la caméra voit jamais :** 18 % de la géométrie de la ville (les murs collés entre deux maisons, les faces tournées vers aucun point de la piste ni du survol, pis ce qui est sous le sol).
- **D'où viennent ces chiffres :** du banc d'essai. Les triangles pis les appels de dessin sont exacts; la vitesse réelle dépend de l'iPhone.
- **En attente de la décision d'Éric :** la proposition d'optimisation, faite le 28 déc. 2026.
  - Sans changement visible : 1. couper la ville en morceaux de 40 m; 2. enlever les faces jamais vues; 3. regrouper les morceaux de la police pis des piétons; 4. un compteur caché de performance.
  - À son choix, avec des images avant/après : 5. l'ombre des feuilles faite avec l'arbre allégé; 6. les arbres à plus de 180 m en version légère; 7. les petits détails de façade passé 220 m. **Retirés le 28 déc. 2026 au soir :** ils contredisent les décisions de qualité (3.2) pis la demande 3.4 (pas de version simplifiée qui va contre les décisions d'Éric).

### 3.4 Ce qu'Éric a demandé le 28 décembre 2026 au soir, mot pour mot (le système des rues)

```text
MISE À JOUR DU SYSTÈME DE CRÉATION DES RUES – LASNIER KART

Je veux améliorer et compléter le système de prompts et de règles de Lasnier Kart.

Dépôt officiel : https://github.com/lasniero/Lasnier-kart

1. CONSIGNE PRINCIPALE

Avant toute modification, examine les documents existants et comprends leur fonctionnement.

Documents concernés :

* VISION_ET_PROMPT_ORIGINAL.md
* PROMPT-MAP.md
* METHODE_NOUVELLE_RUE.md
* BIBLIOTHEQUE_ARCHITECTURALE.md
* GENERATEUR_FACADES.md
* ERREURS.md

Ne repars pas de zéro. Conserve toutes les règles déjà approuvées par Éric.

Ne supprime aucune règle existante sans raison valable. Repère les contradictions et propose une harmonisation.

2. OBJECTIF

Créer un système de production des rues qui permet d’obtenir :

* La meilleure qualité visuelle possible.
* Des façades fidèles aux vrais bâtiments.
* Une architecture détaillée et reconnaissable.
* Le minimum de travail répétitif.
* Une consommation minimale de tokens et de ressources.
* Un jeu performant sans sacrifier les détails visibles.

La qualité visuelle est non négociable.

On économise sur ce qui est invisible, répétitif ou inutile, jamais sur la beauté des éléments visibles.

3. PROFONDEUR INTELLIGENTE DES BÂTIMENTS

La règle actuelle de profondeur uniforme de 12 mètres doit être réévaluée.

Créer une méthode permettant de déterminer la profondeur nécessaire pour chaque bâtiment selon :

* Les angles de caméra possibles.
* La visibilité des côtés.
* Les déplacements du kart.
* Les intersections et les virages.
* Les vues en hauteur et les angles obliques.

Exigences :

* Façade avant en qualité maximale.
* Côtés visibles détaillés.
* Profondeur suffisante pour éviter les effets de façade plate.
* Arrière simplifié lorsqu’il est réellement invisible.
* Géométrie invisible optimisée au maximum.

Ne jamais imposer arbitrairement une profondeur de deux pieds ou une profondeur uniforme sans vérification.

4. BIBLIOTHÈQUE ARCHITECTURALE INTELLIGENTE

Améliorer l’utilisation de la bibliothèque existante.

Avant de créer un élément :

* Vérifier s’il existe déjà.
* Vérifier s’il peut être adapté.
* Vérifier s’il existe un élément presque identique.
* Réutiliser les éléments validés.
* Ajouter une nouvelle pièce uniquement si nécessaire.

Éviter les doublons sans rendre les bâtiments génériques.

Chaque bâtiment doit conserver ses particularités réelles.

La bibliothèque doit devenir progressivement plus complète et plus utile à chaque nouvelle rue.

5. FICHE DE CONSTRUCTION PAR BÂTIMENT

Prévoir un système de documentation qui conserve pour chaque bâtiment :

* Adresse ou emplacement.
* Largeur et hauteur.
* Nombre d’étages.
* Matériaux et couleurs.
* Portes et fenêtres.
* Escaliers et balcons.
* Corniches et détails architecturaux.
* Références photographiques et dates.
* Éléments réutilisés de la bibliothèque.
* Informations confirmées, estimées ou manquantes.
* Corrections déjà effectuées.

Éviter de refaire les relevés et les recherches déjà réalisés.

6. PRÉPARATION COMPLÈTE AVANT CONSTRUCTION

Avant de construire une nouvelle rue, préparer un relevé regroupant :

* Tous les bâtiments visibles.
* Les dimensions et les façades.
* Les commerces et leurs enseignes.
* Les arbres et leur emplacement.
* Les trottoirs et les intersections.
* Le mobilier urbain.
* Les éléments routiers.
* Les détails particuliers.

Identifier les informations manquantes avant la construction.

Regrouper les observations provenant d’une même image afin d’éviter les recherches répétitives.

Respecter les règles existantes concernant les images et demander l’autorisation d’Éric lorsqu’elles sont nécessaires.

7. CONTRÔLE QUALITÉ

Créer une procédure de contrôle systématique.

Vérifier notamment :

* La fidélité des façades.
* Les proportions et les dimensions.
* Les couleurs et les matériaux.
* Les fenêtres et les portes.
* Les escaliers et les balcons.
* Les intersections.
* Les collisions.
* Les trous dans la géométrie.
* Les éléments flottants.
* Les objets mal positionnés.
* Les éléments manquants.

Une rue ne doit jamais être déclarée terminée si des éléments importants n’ont pas été vérifiés.

Distinguer clairement les éléments confirmés, les éléments estimés et les éléments impossibles à vérifier.

8. OPTIMISATION DU JEU SANS PERTE VISUELLE

Préparer des règles d’optimisation qui respectent les décisions de qualité déjà approuvées.

Optimiser notamment :

* Les éléments invisibles.
* Les géométries inutiles.
* Les répétitions.
* Les matériaux identiques.
* Les calculs redondants.
* Les objets qui peuvent partager des ressources.

Ne jamais réduire arbitrairement :

* La résolution.
* La qualité des textures visibles.
* Les détails des façades.
* La qualité des arbres et de la végétation.
* La qualité des véhicules.
* Les éléments visibles de la rue.

Ne pas introduire de niveaux de détail simplifiés qui contredisent les décisions de qualité déjà prises par Éric.

Toute optimisation doit préserver le résultat visuel.

9. APPRENTISSAGE À PARTIR DES ERREURS

Renforcer ERREURS.md.

Chaque erreur importante doit être documentée avec :

1. Le problème observé.
2. Sa cause.
3. La correction appliquée.
4. La règle qui empêchera sa répétition.

Les nouvelles rues doivent bénéficier des erreurs et des corrections des rues précédentes.

10. PRODUCTION EN UNE SEULE PASSE

Créer une méthode de travail qui réduit les allers-retours avec l’IA.

Claude doit :

* Lire uniquement les documents nécessaires.
* Réutiliser les informations déjà disponibles.
* Ne pas refaire les recherches déjà effectuées.
* Préparer les relevés avant de construire.
* Réutiliser la bibliothèque.
* Regrouper les opérations similaires.
* Vérifier les résultats au fur et à mesure.
* Éviter les corrections qui auraient pu être anticipées.

L’objectif est de réussir du premier coup, avec le moins de tokens et de corrections possible.

11. ORGANISATION DES DOCUMENTS

Intégrer ces améliorations dans les documents existants plutôt que de créer huit nouveaux documents redondants.

Respecter cette organisation :

* VISION_ET_PROMPT_ORIGINAL.md : principes fondamentaux et priorités.
* PROMPT-MAP.md : règles obligatoires de qualité.
* METHODE_NOUVELLE_RUE.md : procédure de production.
* BIBLIOTHEQUE_ARCHITECTURALE.md : réutilisation des éléments.
* GENERATEUR_FACADES.md : construction et précision des façades.
* ERREURS.md : historique des erreurs et prévention.

Ajouter des liens entre les documents lorsque nécessaire.

Éviter les répétitions et les contradictions.

12. LIMITES DE CETTE MISSION

IMPORTANT :

* Ne modifie aucun fichier JavaScript.
* Ne modifie aucun fichier HTML.
* Ne modifie aucun élément du jeu.
* Ne change pas les modèles existants.
* Ne lance pas de refonte technique.
* Ne touche pas au dépôt lasnier-live.

Cette mission concerne exclusivement les prompts, les règles et la documentation de production.

13. COMPTE RENDU OBLIGATOIRE

Avant de terminer :

1. Liste les documents examinés.
2. Explique les règles existantes conservées.
3. Liste les nouvelles règles ajoutées.
4. Signale les contradictions corrigées.
5. Confirme que le code du jeu n’a pas été modifié.
6. Explique comment Claude devra utiliser ce système pour la prochaine rue.
7. Confirme les fichiers modifiés et le commit GitHub.

Ne prétends jamais avoir vérifié quelque chose qui ne l’a pas été.

Résultat recherché : un système professionnel de création de rues, extrêmement détaillé, fidèle à Montréal, efficace en consommation de tokens et performant dans le jeu, sans compromis sur la qualité visuelle.
```

Pis, quelques minutes après :

```text
Avant de terminer, je veux que tu répondes aussi à ces questions :

1. Profondeur des bâtiments : Peux-tu calculer automatiquement la profondeur minimale nécessaire pour chaque bâtiment selon les angles de caméra et les portions visibles pendant la course?
2. Bibliothèque architecturale : Peux-tu reconnaître automatiquement les éléments déjà disponibles et les réutiliser sans créer inutilement de nouveaux modèles?
3. Qualité visuelle : Comment peux-tu garantir que les façades visibles restent aussi détaillées et fidèles aux photos de référence, même avec les optimisations?
4. Génération des rues : Peut-on préparer toutes les mesures, les façades, les matériaux, les objets et les placements avant de générer une rue, afin d’éviter les corrections répétitives?
5. Performances : Quelles optimisations concrètes peut-on appliquer pour améliorer les FPS et réduire le poids du jeu sans diminuer la qualité visuelle?
6. Automatisation : Peut-on créer un système qui vérifie automatiquement chaque nouvelle rue et détecte les erreurs avant de me présenter le résultat?

Pour chaque réponse, distingue ce qui est déjà fonctionnel, ce que tu peux implémenter maintenant et ce qui nécessite encore du travail.

Je veux des solutions concrètes, pas seulement des suggestions.
```

## 4. Les décisions déjà prises

### 4.1 La course

- **Le parcours :** 1 965 m.
  - Départ dans le parc Émery-Sauvé.
  - Denonville, en sens unique vers l'ouest, avec son dos d'âne.
  - Le passage Albert-Millaire.
  - Monk vers le sud jusqu'au parc Garneau, pis le tour du parc par Briand.
  - Monk vers le nord, jusqu'à l'arrivée au coin de Denonville.
- **Les adversaires :** les quatre montures que le joueur a pas choisies courent contre lui.
- **Avant chaque course, le survol :** l'église, Singh Horton, le Green Stop, Bicycles Eddy, pis le bout au ras des toits sur Denonville. Ensuite, le décompte 3-2-1-GO.
- **Les contrôles :** boutons à l'écran seulement (◀ ▶, Gaz, Frein), pas de clavier. On peut jouer couché ou debout.
- **Sur la rue :**
  - le feu rouge de Jolicoeur;
  - l'autobus 37 qui coupe le chemin;
  - le camion échelle qui bloque avec l'autobus 36 devant la caserne;
  - la police qui arrive avec la sirène;
  - le char qui sort de la ruelle;
  - le trafic pis les vélos dans les deux sens.
- **L'écran d'arrivée :**
  - 1re place : « T'as gagné, mon chum! » (« ma chum » pour Ève).
  - 2e place : « Deuxième. Pas pire! » avec qui t'a eu (« t'a eue » pour Ève), le raton compris.
  - 3e place : « Troisième... ayoye. »
  - 4e place : « Quatrième... pas fort. »
  - 5e place : « Cinquième... le dernier, esti. » (« la dernière » pour Ève).

### 4.2 Ce qu'on met pis ce qu'on met pas

- Rien d'inventé : on suit les dernières images (Street View, les photos d'Éric, le registre des arbres de la Ville).
- Les logos pis les murales viennent seulement des fichiers d'Éric. Les lettres sont jamais à l'envers. Le vrai nom d'un commerce peut être écrit en lettres ordinaires.
- Jamais d'affiches, de logos (à part ceux des fichiers d'Éric), de pancartes d'agent d'immeuble, de « À louer » ni de pancartes d'élection.
- Le Tim Hortons s'appelle Singh Horton, avec les mêmes couleurs (rouge pis brun).
- Le calage : on corrige la place de la caméra, jamais celle du jeu. On efface rien des bâtisses.

### 4.3 Le légal

- On fait comme si toutes les permissions étaient données.
- On voit un avocat en propriété intellectuelle avant de vendre.
- Les crédits d'OpenStreetMap pis du registre des arbres de la Ville restent visibles.

### 4.4 La façon de travailler

- **Le dépôt :** GitHub, seulement `lasniero/Lasnier-kart`, jamais `lasnier-live`. Aucun mot de passe ni clé dans le dépôt.
- **Chaque changement va dans le jeu publié pis sur GitHub,** à chaque fois. On pousse une fois à la fin de chaque demande, pis on le confirme.
- **Une question d'Éric ou une demande d'opinion :** on répond, pis on change rien tant qu'il le demande pas.
- **Les nouvelles règles :** écrites dans le chat d'abord. Elles vont dans le prompt de la map seulement après l'OK d'Éric.
- **Avant chaque nouvelle rue :** lire ERREURS.md pis suivre METHODE_NOUVELLE_RUE.md (la règle 9 de « Du premier coup », approuvée le 28 déc. 2026).
- **Les 7 changements du prompt du 28 déc. 2026 au soir :** approuvés par Éric pis mis dans le prompt (révisions 68 à 74). Pour la profondeur, les bâtisses du jeu changent pas avant qu'Éric ait vu les résultats de l'outil.
- **Les trois outils de contrôle (28 déc. 2026, avec l'OK d'Éric) :** la profondeur automatique, le contrôle complet des rues pis l'avant/après au pixel, dans `outils/controles/` ([METHODE_NOUVELLE_RUE.md](METHODE_NOUVELLE_RUE.md), « Les trois outils de contrôle »), avec leurs essais. Ils lisent ce que le jeu place pis dessine (les positions, le sol, les caméras, les images), pas la façon dont les modèles sont faits : ils restent bons pour les rues à venir pis pour la refonte visuelle complète prévue plus tard. On perd pas de temps à embellir les modèles d'astheure, qui vont être remplacés; la qualité maximale reste sur les rues, les façades pis ce qu'on voit, l'économie sur ce qu'on voit pas.
- **Sauver les données d'Éric :**
  - on teste juste ce qui vient de changer; pas de course complète à moins qu'il la demande, juste un essai rapide que le jeu part sans erreur;
  - jamais d'image en direct (le navigateur de nuage, on s'en sert pas pantoute);
  - les photos pis les captures dans le chat, seulement avec son OK;
  - on relève les détails à mesure dans les images déjà ouvertes, pas de tournée spéciale.
- **Être franc :** si une modification ou un test peut pas se faire, on le dit clairement. On invente pas de résultat.
