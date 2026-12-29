# La méthode : une nouvelle rue, du premier coup

La procédure de production d'une rue, dans l'ordre, avec les outils. Les règles obligatoires sont dans le prompt de la map ([PROMPT-MAP.md](PROMPT-MAP.md)); les priorités pis la carte des documents, dans [VISION_ET_PROMPT_ORIGINAL.md](VISION_ET_PROMPT_ORIGINAL.md). Ici, on répète pas les règles : on dit quand les appliquer.

## 0. Lire juste ce qu'il faut
- Le prompt au complet, toujours : c'est lui qui le demande.
- [ERREURS.md](ERREURS.md), surtout « Pour la prochaine rue ».
- [RELEVES_RUES/PROGRESSION.md](RELEVES_RUES/PROGRESSION.md) pis le `rue.md` de la rue.
- Pour une bâtisse : sa fiche (`RELEVES_RUES/<rue>/maisons/<id>.json`) au lieu du code. Dans le code, juste la ligne que la fiche donne (`description_ou`, `notes`).
- La bibliothèque pis le générateur au moment de bâtir. Pas de fouille dans les 300 Ko de `js/facades.js`.

## 1. Préparer la rue, avant de bâtir quoi que ce soit
1. **Les données :** les bâtisses d'OpenStreetMap (pas de cabanons ni de garages de cour), l'inventaire des arbres de la Ville pour la rue, les notes de relevé déjà faites. La profondeur : [GENERATEUR_FACADES.md](GENERATEUR_FACADES.md), « La profondeur ».
2. **Les fiches :** une fois les bâtisses dans le jeu, `python3 outils/registre/genere.py`. Chaque fiche dit ce qu'on sait, d'où ça vient, pis ce qui manque (`auto.manques`).
3. **Le relevé de la rue,** dans `rue.md` (le modèle : [MODELE_FICHE.md](RELEVES_RUES/MODELE_FICHE.md)) : les bâtisses qu'on voit de la piste, leurs dimensions pis leurs façades, les commerces pis leurs enseignes, les arbres, les trottoirs pis les intersections, le mobilier, la peinture pis les pancartes, les détails particuliers.
4. **Ce qui manque, avant de bâtir :** la liste est faite au complet (les manques des fiches pis ceux du relevé de la rue). Les photos à prendre pis les images à ouvrir se demandent à Éric en une seule fois, avec son OK avant d'ouvrir des images.

## 2. Relever, une image à la fois
- **Les sources :** une photo d'Éric gagne sur Street View, parce qu'elle est plus récente; on en demande une juste quand y a un problème. Sinon, Street View, la date la plus récente qui montre la bâtisse. Une image de plus de 3 ans se signale à Éric (le script la marque dans les manques).
- **Une image ouverte,** c'est tout ce qu'elle montre qui se relève tout de suite, pour toutes les bâtisses qu'on y voit : façade, entrée, marches, mobilier, peinture, craques, arbres (règle « À mesure »).
- **Chaque valeur** va dans la fiche avec son niveau (confirmé, estimé, inconnu, impossible à vérifier) pis sa source (l'image, sa date, sa caméra).
- Ce qu'aucune image montre reste « inconnu » ou « impossible à vérifier ». On l'invente pas.

## 3. Bâtir
1. **Les volumes :** la forme au sol, la hauteur mesurée sur l'image (`releve/contours.py`), la profondeur (GENERATEUR, « La profondeur ») : `python3 outils/controles/profondeur.py <rue>` dit, pour chaque bâtisse, jusqu'où on voit ses côtés pis son fond, pis la profondeur qu'il lui faut.
2. **Les façades :** une fiche `FACADES[id]` par bâtisse, avec les pièces de la [bibliothèque](BIBLIOTHEQUE_ARCHITECTURALE.md) (« Avant de créer une pièce »). Une maison reprend la description d'une autre juste si elle est pareille sur les images, pis on vérifie quand même ses couleurs pis ses détails.
3. **Le reste de la rue :** les cours d'en avant, les arbres de l'inventaire, le mobilier, la peinture, les pancartes, les chars stationnés.
4. **Grouper :** toutes les maisons qu'une même image montre se bâtissent dans le même passage. Une graine de hasard par bâtisse (son numéro OSM).

## 4. Contrôler, avant de dire que c'est fini
Tout ce qui se vérifie tout seul, d'une commande : `python3 outils/controles/controle_rue.py <rue>` (pis `--course` à la fin : une course au complet). Le rapport va dans `RELEVES_RUES/<rue>/controle.md`, chaque point marqué confirmé, à vérifier, à corriger ou impossible à vérifier tout seul; la commande sort en erreur s'il y a quelque chose à corriger.

| À vérifier | Comment | Automatique |
|---|---|---|
| Le jeu part sans erreur | `python3 outils/banc/rapide.py` | oui |
| Pas de code caché par « // » | `outils/commentaires.py` (dans `outils/livre.sh`) | oui |
| Les façades fidèles : portes, fenêtres, escaliers, balcons, couleurs, matériaux | `releve/contours.py` pis `releve/compare.py` : l'image pis le jeu pris de la même place, les contours par-dessus | non : ça prend les images, pis chaque maison se regarde une par une |
| Les proportions pis les dimensions | la largeur de la carte; les hauteurs avec les marques aux 0,5 m de `contours.py` | à moitié |
| Les intersections | 2-3 Street View par coin (règle « Coins de rue ») | non |
| Les chars stationnés (bornes à 5 m, dos d'âne, trottoir, bâtisses, entre eux) pis les bolides jamais pognés | `controle_rue.py`, `controle_rue.py --course`; `releve/lignes_jaunes.py` | oui |
| Rien dans la rue, les bâtisses qui se chevauchent, les arbres de l'inventaire (données pis dessinés), les manques des fiches | `controle_rue.py` | oui |
| La profondeur de chaque bâtisse | `outils/controles/profondeur.py` | oui |
| Les trous, les affaires qui flottent, le sol plus loin que le trottoir | à l'œil sur les captures (`avant_apres.py` les prend aux mêmes places) | non |
| Les lettres à l'envers | les deux faces, à l'œil | non |
| Ce que la caméra dessine | `outils/mesures/`, avant pis après (règle « Mesure »); `controle_rue.py` compare à `outils/controles/reference_mesure.json` | oui |

- Une capture peut montrer 3-4 maisons (les standards, 14), mais chaque maison y passe avec ses contours par-dessus (« Du premier coup », 8).
- Les captures restent dans l'espace de travail : dans le chat, seulement avec l'OK d'Éric.
- Chaque point vérifié est marqué confirmé, estimé ou impossible à vérifier. La rue est pas finie tant qu'un point important est pas vérifié, pis la réponse à Éric donne la liste de ce qui l'est pas.

## 5. Optimiser, sans rien perdre
- Seulement une fois la rue juste.
- **Ce qu'on allège :** ce qu'aucune caméra voit (ni la piste ni le survol), ce qui se répète (une même forme ou une même matière, partagée), les calculs faits en double.
- **Ce qu'on touche jamais :** la résolution, les textures qu'on voit, les détails des façades, les arbres pis la végétation, les véhicules, ce qu'on voit dans la rue (VISION, 3.2).
- **La preuve :** `python3 outils/controles/avant_apres.py` (la dernière version sauvée contre les fichiers d'astheure, ou `--avant ancienne-version/…`) : les mêmes places de la piste, du survol pis des bâtisses, avec le même hasard, comparées au pixel. Une seule image changée, pis l'optimisation est refusée ou montrée à Éric. Le banc dessine avec la maquette de Three.js : pareil au pixel là prouve la même géométrie, les mêmes couleurs pis textures pis la même chose montrée ou cachée, pas le rendu exact du vrai Three.js (les ombres) : ça, avec `--three` et un vrai `three.min.js` r128, ou sur l'iPhone. Le rapport se garde avec `--rapport RELEVES_RUES/preuves/<date>-<sujet>.md`, avec les mesures avant/après. Un changement de qualité garde l'ancienne version dans une branche `ancienne-version/…`.

## 6. Livrer
- Le jeu publié pis GitHub, à chaque fois; une seule poussée à la fin, confirmée.
- Mettre à jour : la fiche (statut, corrections), `python3 outils/registre/genere.py`, puis `python3 outils/docs/index_bibliotheque.py`, pis [ERREURS.md](ERREURS.md) si une erreur est arrivée.
- Une nouvelle règle d'Éric s'écrit dans le chat d'abord, pis dans le prompt seulement après son OK.

## Une seule passe
- Lire juste ce que l'étape demande. Jamais refaire une recherche, ni rouvrir une image déjà notée dans une fiche.
- Tout préparer (le relevé, les manques, les photos à demander) avant de bâtir.
- La bibliothèque d'abord; une pièce neuve juste si aucune fait l'affaire.
- Grouper les opérations pareilles; vérifier à mesure, une bâtisse à la fois.
- Relire « Pour la prochaine rue » dans ERREURS.md. Une correction qu'on aurait pu prévoir s'ajoute à ERREURS.md.

## Les trois outils de contrôle (bâtis le 28 déc. 2026, avec l'OK d'Éric)
Tous dans `outils/controles/`, avec leurs essais dans `outils/tests/` (`python3 outils/tests/lance.py`, pis `--banc` pour ceux qui ouvrent le jeu). Aucun change le jeu. Ils lisent ce que le jeu place pis dessine (les positions, le sol, les caméras, les images), pas la façon dont les modèles sont faits : ils marchent pareil pour une rue neuve, pis après la refonte visuelle.

| Outil | Ce qu'il donne | Où |
|---|---|---|
| `profondeur.py [rue]` | Pour chaque bâtisse : sa façade vue ou pas de la piste, jusqu'où ses côtés se voient (la piste pis le survol), son fond, la profondeur qu'il lui faut. Les bâtisses du jeu changent juste avec l'OK d'Éric. | `RELEVES_RUES/<rue>/profondeur.json`, le tableau de `rue.md`, `PROGRESSION.md` |
| `controle_rue.py [rue] [--course]` | Tous les contrôles automatiques ci-dessus, en une commande. | `RELEVES_RUES/CONTROLE.md` ou `RELEVES_RUES/<rue>/controle.md` |
| `avant_apres.py [--avant X] [--apres Y] [--batisse id] [--rue r]` | Les mêmes places dans deux versions, au pixel, avec les images côte à côte de ce qui a changé. | `/tmp/lasnier-essai/avant_apres/`; la preuve gardée avec `--rapport` |

Une rue neuve : rien à changer dans les outils, tant que le jeu la dessine avec ses fonctions. Une liste d'arbres neuve s'ajoute dans `COLLECTE` de `controle_rue.py` (une ligne); une affaire faite pour être dans la rue (une balise, un potelet...) s'ajoute à `PERMIS_DANS_LA_RUE`, avec sa raison.
