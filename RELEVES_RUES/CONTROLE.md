# Le contrôle des rues

_Généré par `outils/controles/controle_rue.py` le 2026-12-28 (13 s) : on l'écrit pas à la main._

**1 à corriger, 7 à vérifier, 3 confirmés.** Le contrôle change rien dans le jeu.

| Contrôle | Résultat | Ce qu'on a trouvé |
|---|---|---|
| Le jeu part sans erreur | confirmé | 0 erreur(s) dans la console |
| Pas de code caché derrière un « // » | confirmé | outils/commentaires.py sur js/ |
| Rien dans la rue : arbres, poteaux, lampadaires, bornes-fontaines, bancs | à vérifier | 539 affaires rondes placées par le jeu pis 6 bancs; 0 dans la rue, 1 qui touchent la bordure; 151 plus loin que ce que le sol du jeu connaît (pas vérifiées); 8 faites pour la rue (pas comptées) |
| Les chars stationnés : pas sur une borne, un dos d'âne, un trottoir, une bâtisse ou un autre char | à corriger | 101 chars, 6 bornes-fontaines dessinées; 3 à corriger, 0 à vérifier; 6 dans des stationnements hors de la rue (le sol là, pas vérifié) |
| Les bâtisses rentrent pas une dans l'autre | à vérifier | 348 bâtisses; 19 qui partagent plus d'1 m² avec une autre (un mur en commun compte pas) |
| Les arbres de l'inventaire de la Ville sont dans les données du jeu (à 4 m près) | à vérifier | 243 arbres de l'inventaire dans la carte (14 plus loin); 8 sans arbre du jeu à 4 m. Pas encore d'inventaire lu pour Denonville, Cardinal, Briand sud pis Springland, Monk nord (tâche 139) |
| Chaque arbre des données est dessiné (à 6 m près, le jeu en tasse) | à vérifier | 334 arbres dans les données; 9 pas dessinés (le jeu saute ceux qui tombent dans la rue, sur une allée ou dans les jeux du parc). Le journal du jeu sur Monk : 237 placés, 0 tassés, 0 sautés (pas de place libre) |
| Les fiches : chaque façade relevée, des images de 3 ans ou moins | à vérifier | 4 rue(s) avec des manques |
| La profondeur des bâtisses (outils/controles/profondeur.py) | à vérifier | les bâtisses du jeu changent juste avec l'OK d'Éric |
| Ce que la scène pèse (triangles, morceaux) | confirmé | 2 830 415 triangles (+0), 784 morceaux (+0) par rapport à la référence du 2026-12-28 |
| La course au complet : tout le monde finit, personne reste pogné | à vérifier | eve : fini en 143.4 s, plus long arrêt 0.9 s (à 1505 m, Monk s = 336); raton : fini en 146.6 s, plus long arrêt 2 s (à 1504 m, Monk s = 337); hipster : fini en 173.7 s, plus long arrêt 7 s (à 1690 m, Monk s = 151); vieux : fini en 136.7 s, plus long arrêt 0.1 s (à -4 m, Monk s = -38) |
| Ce qui se vérifie pas tout seul | impossible à vérifier tout seul | ça prend les images pis les yeux |

## Rien dans la rue : arbres, poteaux, lampadaires, bornes-fontaines, bancs

- poubelle (ville.js:1856) à x -37.8, z -138.9 : touche la bordure
- Fait pour la rue, pas compté : 2 × les stations BIXI sont dans la voie de stationnement, comme à Montréal
- Fait pour la rue, pas compté : 4 × les potelets flexibles sont faits pour la rue (passages pis saillies, d'après les images)
- Fait pour la rue, pas compté : 1 × le DÉTOUR de la rue barrée au parc Garneau, comme sur les photos
- Fait pour la rue, pas compté : 1 × la balise PRIORITÉ PIÉTONS sur la ligne du centre

## Les chars stationnés : pas sur une borne, un dos d'âne, un trottoir, une bâtisse ou un autre char

- les chars 37 (hatch) pis 38 (hatch) rentrent un dans l'autre de 0.46 m (x 9.4, z -0.9)
- les chars 38 (hatch) pis 39 (berline) rentrent un dans l'autre de 0.54 m (x 10.6, z 2.9)
- les chars 40 (fourgonnette) pis 41 (vus) rentrent un dans l'autre de 0.88 m (x 13.6, z 14.9)

## Les bâtisses rentrent pas une dans l'autre

- 1248459840 (denonville) : 7.5 m² dans une autre
- 1248459841 (denonville) : 7.5 m² dans une autre
- 1248459856 (denonville) : 6.1 m² dans une autre
- 1248459855 (denonville) : 6.2 m² dans une autre
- 1248459850 (denonville) : 2.9 m² dans une autre
- 1248384006 (denonville) : 2.9 m² dans une autre
- 1248459867 (denonville) : 1.2 m² dans une autre
- 1248459866 (denonville) : 1.2 m² dans une autre
- 1332108227 (denonville) : 1.2 m² dans une autre
- 1332108231 (denonville) : 2.3 m² dans une autre
- 1332108232 (denonville) : 1.7 m² dans une autre
- 1248459697 (denonville) : 5.2 m² dans une autre
- 1248459698 (denonville) : 4.6 m² dans une autre
- 1248459701 (denonville) : 6.4 m² dans une autre
- 1248459702 (denonville) : 6.4 m² dans une autre

## Les arbres de l'inventaire de la Ville sont dans les données du jeu (à 4 m près)

- GIBI (DHP 5 cm, releve/monk.csv) à x -125.2, z -406.9, l'arbre du jeu le plus proche à 23.8 m
- GIBI (DHP 5 cm, releve/monk.csv) à x -110.1, z -401.3, l'arbre du jeu le plus proche à 7.7 m
- FRPE (DHP 38 cm, releve/monk.csv) à x -114.0, z -415.9, l'arbre du jeu le plus proche à 20.4 m
- GLSK (DHP 7 cm, releve/monk.csv) à x -117.0, z -427.3, l'arbre du jeu le plus proche à 31.8 m
- ACMI (DHP 9 cm, releve/monk.csv) à x -134.6, z -439.8, l'arbre du jeu le plus proche à 51.8 m
- ACPL (DHP 23 cm, releve/monk.csv) à x -130.5, z -423.8, l'arbre du jeu le plus proche à 37.2 m
- MAPF (DHP 6 cm, releve/rues.csv, Parvis De Biencourt) à x -17.8, z -154.0, l'arbre du jeu le plus proche à 9.8 m
- MAGR (DHP 6 cm, releve/rues.csv, Parvis De Biencourt) à x -20.4, z -157.0, l'arbre du jeu le plus proche à 9.9 m

## Chaque arbre des données est dessiné (à 6 m près, le jeu en tasse)

- NOUV.arbresParc à x 135.2, z -320.0
- NOUV.arbresParc à x 181.1, z -312.4
- NOUV.arbresParc à x 175.9, z -317.8
- NOUV.arbresParc à x 171.5, z -322.9
- NOUV.arbresParc à x 161.7, z -333.5
- NOUV.arbresParc à x 161.9, z -347.6
- NOUV.arbresParc à x 166.8, z -353.2
- NOUV.arbresParc à x 132.5, z -365.5
- NOUV.arbresParc à x 144.2, z -352.2

## Les fiches : chaque façade relevée, des images de 3 ans ou moins

- briand : 0 façades pas relevées, 2 bâtisses avec une image de plus de 3 ans
- cardinal : 0 façades pas relevées, 8 bâtisses avec une image de plus de 3 ans
- denonville : 0 façades pas relevées, 28 bâtisses avec une image de plus de 3 ans
- monk : 136 façades pas relevées, 2 bâtisses avec une image de plus de 3 ans

## La profondeur des bâtisses (outils/controles/profondeur.py)

- cardinal : 1 bâtisses trop courtes vues de la piste (le détail : RELEVES_RUES/cardinal/rue.md)
- denonville : 33 bâtisses trop courtes vues de la piste (le détail : RELEVES_RUES/denonville/rue.md)

## La course au complet : tout le monde finit, personne reste pogné

- hipster : arrêté 7 s, le dernier recours du jeu l'a sorti de là, à 1690 m du départ (Monk, s = 151 m)
- hipster : arrêté 7 s, le dernier recours du jeu l'a sorti de là, à 1710 m du départ (Monk, s = 131 m)

## Ce qui se vérifie pas tout seul

- La ressemblance de chaque façade avec ses photos : releve/contours.py pis releve/compare.py, maison par maison.
- Les lettres à l'envers : les deux faces de chaque enseigne pis pancarte, à l'œil.
- Le sol plus loin que le trottoir de Monk (stationnements, cours, bouts de rues de côté) : à l'œil.
- Les trous dans les entrées reculées pis les couleurs au soleil : à l'œil, sur les captures côte à côte (avant_apres.py les prend).
