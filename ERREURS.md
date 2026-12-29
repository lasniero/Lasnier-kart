# Le registre des erreurs

Chaque erreur importante une fois, avec ses quatre parties : le problème observé, sa cause, la correction, pis la règle qui empêche qu'elle revienne. On le lit avant chaque nouvelle rue ([METHODE_NOUVELLE_RUE.md](METHODE_NOUVELLE_RUE.md)), pis on l'ajoute dans le même lot que la correction. Une cause qu'on connaît pas s'écrit « pas notée » jusqu'à ce qu'on la trouve; on la devine jamais.

## Les erreurs
| # | Quand | Le problème | La cause | La correction | La règle |
|---|---|---|---|---|---|
| 1 | 28 déc. 2026 | Le raton laveur arrivait avant toi : texte vide (kart) ou plantage (Ève) à la fin de la course | Le dictionnaire `eu` de `arrivee()` (`js/jeu.js`) avait pas d'entrée pour le raton | L'entrée ajoutée (commit 8614de0) | Un véhicule ou un personnage neuf : chercher toutes les tables par véhicule (ex. `grep -n "eve:" js/*.js`) pis le mettre partout |
| 2 | 28 déc. 2026 | Pas de message pour la 4e place | Les messages arrêtaient à la 3e | « Quatrième... pas fort. » ajouté (8614de0) | Chaque rang, du 1er au dernier, a son texte |
| 3 | 28 déc. 2026 | Un char stationné sur les triangles jaunes du dos d'âne (Denonville, côté sud, x 49) | Les chars placés d'après les images sans vérifier la peinture à terre | Le char enlevé (660df2c), vérifié avec `releve/lignes_jaunes.py` | Le prompt, « Les chars stationnés » |
| 4 | 27 déc. 2026 | Coin De Biencourt : la caméra de Street View 3,5 m trop au nord | Le GPS de Street View se trompe de quelques mètres | La caméra corrigée avec une capture du jeu prise de la même place; rien décalé dans le jeu | Le prompt, « Calage » pis « Du premier coup », 2 |
| 5 | 28 déc. 2026 | La poussée d'une étiquette Git coupe (« send-pack: unexpected disconnect ») | La connexion d'ici coupe sur les étiquettes | Une branche `ancienne-version/…` à la place | VISION 3.2 : l'ancienne version se garde dans une branche |
| 6 | 28 déc. 2026 | La vue du dessus (`vuexz.py`) sortait noire | Elle prenait pas le même chemin de rendu que `compare.py` | `releve/vuexz2.py`, même chemin que `compare.py` | Une vue d'essai passe par le rendu de `compare.py`; un nom de capture sans chemin |
| 7 | 28 déc. 2026 | Les mesures plantaient dans le banc (`m.type`, `camera.quaternion`) | La maquette de Three.js a pas tout | Vérifier avant de lire; garder juste les positions de caméra | Dans le banc, tester qu'une propriété existe avant de s'en servir |
| 8 | 28 déc. 2026 | Le compte des matériaux était faux | Plusieurs noms (`murO`, `uni~`, `deco~`, `grille~`) pointent sur le même objet | Compter par objet, pas par nom | — |
| 9 | 28 déc. 2026 | Des planches minces dos à dos comptées comme des murs collés | Le test regardait juste la distance | La condition face à face (−0,06 < décalage ≤ 0,005) | — |
| 10 | 28 déc. 2026 | La version en ligne du jeu avait changé depuis notre publication | Quelqu'un d'autre avait publié | Les 27 fichiers comparés (sha256) : identiques, rien publié | Lire la version en ligne pis comparer avant de publier |
| 11 | 28 déc. 2026 | Les bolides croches qui avançaient droit | Un « // » au milieu d'une ligne de `js/course.js` cachait la ligne qui tourne les adversaires | Corrigé (/* */); tout le code passé, aucun autre; `outils/commentaires.py` vérifie avant chaque livraison | Le prompt, « Du premier coup », 6 pis 7 |
| 12 | 28 déc. 2026 | Les escaliers mal faits | L'escalier droit (la pièce `droit`) avait une pente de 63°; les vrais font environ 48° | La vraie pente, des marches ouvertes sur deux limons, les barreaux un par un, la main courante | Le prompt, « Du premier coup », 4 |
| 13 | 28 déc. 2026 | Les maisons de Denonville pas bien faites : des rangées ~0,8 m trop hautes, la rangée au parapet décoré ~1 m trop basse | La cause notée : les hauteurs étaient pas mesurées maison par maison | 30 maisons mesurées avec `releve/contours.py` (`Hr` dans `js/facades.js`); les 5 triplex restent à mesurer | Le prompt, « Du premier coup », 3, pis les standards, 4 |
| 14 | 28 déc. 2026 | Des chars stationnés qui rentrent un dans l'autre sur Monk : les 37, 38 pis 39 (de 0,46 pis 0,54 m), les 40 pis 41 (de 0,88 m), dans le stationnement à l'est de Monk (s 268 à 288) | Les places sont aux 4 m pour des chars de 4,5 à 5,2 m de long, pis rien vérifiait l'écart entre deux chars stationnés | Trouvé par `outils/controles/controle_rue.py`, vu sur une capture du banc. Pas encore corrigé : ça change le jeu, ça attend l'OK d'Éric | Deux chars stationnés se touchent jamais : `controle_rue.py` le vérifie avant de livrer une rue |
| 15 | 28 déc. 2026 | Les premières alertes du contrôle des rues étaient fausses (des arbres « dans la rue », un char « à 0,9 m d'une borne ») | Le contrôle lisait les listes de données, alors que le jeu tasse les arbres, les lampadaires pis les bornes sur le trottoir; il prenait n'importe quel poteau de 0,22 m pour une borne; pis il croyait le sol de la physique plus loin que le trottoir, où les entrées s'étirent à l'infini | Le contrôle lit ce que le jeu a placé (`Ville.ronds`) avec la fonction qui l'a créé, pis juge le sol juste là où le jeu le connaît | Un contrôle regarde ce que le jeu place pis dessine, pas les listes de données; chaque alerte se vérifie avant de la croire |

## Les plaintes d'Éric déjà corrigées (la cause est pas notée dans le dépôt)
| Le problème | Corrigé dans | La règle d'aujourd'hui |
|---|---|---|
| Des lettres à l'envers | tâche 38 | REGLES.md 6; le prompt, « Les enseignes pis les lettres » |
| Des fenêtres génériques | tâches 43, 56 | REGLES.md 2 |
| Des chars transparents, des chars qui rentrent un dans l'autre, des autobus qui passent à travers | tâches 46, 73, 74 | Le prompt, « Véhicules » |
| Des carrés d'arbre dans la rue | tâche 53 | Le prompt, « Arbres de rue » |
| Les marches de Bicycles Eddy oubliées, l'entrée de Singh Horton mal faite, la Proximed oubliée, les vitres du Subway cachées | tâches 45, 63, 64, 67 | Le prompt, « Exemples du boulevard Monk » |
| Des coureurs pognés sur le camion de pompier; la police stationnée au milieu de la rue | tâches 106, 108 | Le prompt, « Jamais pogné » |
| La vieille à marchette disparaissait après avoir été frappée | tâche 109 | Le prompt, « Monde frappé » |

## Pour la prochaine rue
Ce que les erreurs d'avant demandent de faire, dans l'ordre du travail :
- **Préparer :** la caméra se cale sur un objet sûr, jamais sur le GPS de Street View (4).
- **Bâtir :** la profondeur de chaque bâtisse vient de `python3 outils/controles/profondeur.py <rue>`, jamais 12 m pour toutes; les hauteurs se mesurent maison par maison avec les contours (13); les escaliers ont la vraie pente, mesurée sur l'image (12); les chars stationnés évitent la peinture jaune, les entrées, les bornes pis les coins (3); un véhicule ou un personnage neuf entre dans toutes les tables par véhicule (1, 2).
- **Contrôler :** `python3 outils/controles/controle_rue.py <rue>` (14, 15), avec `--course` quand la rue touche le trajet; `releve/lignes_jaunes.py` (3), `outils/commentaires.py` (11); dans le banc, une propriété se teste avant de s'en servir (7).
- **Optimiser :** `python3 outils/controles/avant_apres.py` : la même chose au pixel, ou l'optimisation se fait pas.
- **Livrer :** comparer avec la version en ligne avant de publier (10); l'ancienne version dans une branche, pas une étiquette (5).
