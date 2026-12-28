# Le contrôle de la rue denonville

_Généré par `outils/controles/controle_rue.py` le 2026-12-28 (6 s) : on l'écrit pas à la main._

**0 à corriger, 4 à vérifier, 6 confirmés.** Le contrôle change rien dans le jeu.

| Contrôle | Résultat | Ce qu'on a trouvé |
|---|---|---|
| Le jeu part sans erreur | confirmé | 0 erreur(s) dans la console |
| Pas de code caché derrière un « // » | confirmé | outils/commentaires.py sur js/ |
| Rien dans la rue : arbres, poteaux, lampadaires, bornes-fontaines, bancs | confirmé | 91 affaires rondes placées par le jeu pis 0 bancs; 0 dans la rue, 0 qui touchent la bordure; 3 plus loin que ce que le sol du jeu connaît (pas vérifiées); 0 faites pour la rue (pas comptées) |
| Les chars stationnés : pas sur une borne, un dos d'âne, un trottoir, une bâtisse ou un autre char | confirmé | 59 chars, 6 bornes-fontaines dessinées; 0 à corriger, 0 à vérifier; 0 dans des stationnements hors de la rue (le sol là, pas vérifié) |
| Les bâtisses rentrent pas une dans l'autre | à vérifier | 54 bâtisses; 14 qui partagent plus d'1 m² avec une autre (un mur en commun compte pas) |
| Les arbres de l'inventaire de la Ville sont dans les données du jeu (à 4 m près) | confirmé | 0 arbres de l'inventaire dans la carte (257 plus loin); 0 sans arbre du jeu à 4 m. Pas encore d'inventaire lu pour Denonville, Cardinal, Briand sud pis Springland, Monk nord (tâche 139) |
| Chaque arbre des données est dessiné (à 6 m près, le jeu en tasse) | à vérifier | 85 arbres dans les données; 8 pas dessinés (le jeu saute ceux qui tombent dans la rue, sur une allée ou dans les jeux du parc). Le journal du jeu sur Monk : 237 placés, 0 tassés, 0 sautés (pas de place libre) |
| Les fiches : chaque façade relevée, des images de 3 ans ou moins | à vérifier | 1 rue(s) avec des manques |
| La profondeur des bâtisses (outils/controles/profondeur.py) | à vérifier | les bâtisses du jeu changent juste avec l'OK d'Éric |
| Ce que la scène pèse (triangles, morceaux) | confirmé | 2 830 415 triangles (+0), 784 morceaux (+0) par rapport à la référence du 2026-12-28 |
| Ce qui se vérifie pas tout seul | impossible à vérifier tout seul | ça prend les images pis les yeux |

## Les bâtisses rentrent pas une dans l'autre

- 1248459840 (denonville) : 7.2 m² dans une autre
- 1248459841 (denonville) : 7.2 m² dans une autre
- 1248459856 (denonville) : 6.2 m² dans une autre
- 1248459855 (denonville) : 6.2 m² dans une autre
- 1248459850 (denonville) : 2.9 m² dans une autre
- 1248384006 (denonville) : 2.9 m² dans une autre
- 1332108221 (denonville) : 1.1 m² dans une autre
- 1332108227 (denonville) : 1.1 m² dans une autre
- 1332108231 (denonville) : 2.3 m² dans une autre
- 1332108232 (denonville) : 1.6 m² dans une autre
- 1248459697 (denonville) : 5.7 m² dans une autre
- 1248459698 (denonville) : 5.1 m² dans une autre
- 1248459701 (denonville) : 4.2 m² dans une autre
- 1248459702 (denonville) : 4.2 m² dans une autre

## Chaque arbre des données est dessiné (à 6 m près, le jeu en tasse)

- NOUV.arbresParc à x 135.2, z -320.0
- NOUV.arbresParc à x 175.9, z -317.8
- NOUV.arbresParc à x 171.5, z -322.9
- NOUV.arbresParc à x 161.7, z -333.5
- NOUV.arbresParc à x 161.9, z -347.6
- NOUV.arbresParc à x 166.8, z -353.2
- NOUV.arbresParc à x 132.5, z -365.5
- NOUV.arbresParc à x 144.2, z -352.2

## Les fiches : chaque façade relevée, des images de 3 ans ou moins

- denonville : 0 façades pas relevées, 28 bâtisses avec une image de plus de 3 ans

## La profondeur des bâtisses (outils/controles/profondeur.py)

- denonville : 33 bâtisses trop courtes vues de la piste (le détail : RELEVES_RUES/denonville/rue.md)

## Ce qui se vérifie pas tout seul

- La ressemblance de chaque façade avec ses photos : releve/contours.py pis releve/compare.py, maison par maison.
- Les lettres à l'envers : les deux faces de chaque enseigne pis pancarte, à l'œil.
- Le sol plus loin que le trottoir de Monk (stationnements, cours, bouts de rues de côté) : à l'œil.
- Les trous dans les entrées reculées pis les couleurs au soleil : à l'œil, sur les captures côte à côte (avant_apres.py les prend).
