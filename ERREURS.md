# Le registre des erreurs

Chaque erreur une fois : ce qui est arrivé, pourquoi, ce qui l'a réglée, pis la règle qui l'empêche de revenir. On le lit avant chaque nouvelle rue ([METHODE_NOUVELLE_RUE.md](METHODE_NOUVELLE_RUE.md)). Quand une erreur arrive, on l'ajoute ici dans le même lot que la correction. Si la cause est pas connue, on écrit « pas notée » au lieu de la deviner.

| # | Quand | Ce qui est arrivé | Pourquoi | Ce qui l'a réglée | La règle |
|---|---|---|---|---|---|
| 1 | déc. 2026 | Le raton laveur arrivait avant toi : texte vide (kart) ou plantage (Ève) à la fin de la course | Le dictionnaire `eu` de `arrivee()` (`js/jeu.js`) avait pas d'entrée pour le raton | L'entrée ajoutée (commit 8614de0) | Un véhicule ou un personnage neuf : chercher toutes les tables par véhicule (ex. `grep -n "eve:" js/*.js`) pis le mettre partout |
| 2 | déc. 2026 | Pas de message pour la 4e place | Les messages arrêtaient à la 3e | « Quatrième... pas fort. » ajouté (8614de0) | Chaque rang, du 1er au dernier, a son texte |
| 3 | déc. 2026 | Un char stationné sur les triangles jaunes du dos d'âne (Denonville, côté sud, x 49) | Les chars stationnés placés d'après les images sans vérifier la peinture à terre | Le char enlevé (660df2c), vérifié avec `releve/lignes_jaunes.py` | PROMPT-MAP « Les chars stationnés » : jamais sur les lignes jaunes |
| 4 | — | Coin De Biencourt : la caméra de Street View 3,5 m à côté de sa vraie place | Le GPS de Street View | On a corrigé la caméra, pas le jeu | PROMPT-MAP « Calage » |
| 5 | déc. 2026 | La poussée d'une étiquette Git coupe (« send-pack: unexpected disconnect ») | La connexion d'ici coupe sur les étiquettes | Une branche `ancienne-version/…` à la place | VISION : l'ancienne version se garde dans une branche |
| 6 | déc. 2026 | La vue du dessus (`vuexz.py`) sortait noire | Elle prenait pas le même chemin de rendu que `compare.py` | `releve/vuexz2.py`, même chemin que `compare.py` | Une vue d'essai passe par le même rendu que `compare.py`; un nom de capture sans chemin |
| 7 | déc. 2026 | Les mesures plantaient dans le banc (`m.type`, `camera.quaternion`) | La maquette de Three.js a pas tout | Vérifier avant de lire; garder juste les positions de caméra | Le banc est une maquette : tester qu'une propriété existe avant de s'en servir |
| 8 | déc. 2026 | Le compte des matériaux était faux | Plusieurs noms (`murO`, `uni~`, `deco~`, `grille~`) pointent sur le même objet | Compter par objet, pas par nom | — |
| 9 | déc. 2026 | Des planches minces dos à dos comptées comme des « murs collés » | Le test regardait juste la distance | La condition face à face (−0,06 < décalage ≤ 0,005) | — |
| 10 | déc. 2026 | La version en ligne du jeu avait changé depuis notre dernière publication | Quelqu'un d'autre avait publié | Les 27 fichiers comparés (sha256) : identiques, rien publié | Lire la version en ligne pis comparer avant de publier |
| 11 | — | Les bolides croches qui avançaient droit | Un commentaire « // » au milieu d'une ligne de `js/course.js` cachait la ligne qui tourne les adversaires (NOTES-RELEVE.md) | Corrigé; pis `outils/commentaires.py` arrête la livraison s'il en trouve un autre | Règle 7 du prompt : jamais de commentaire « // » au milieu d'une ligne qui cache du code |

## Les plaintes d'Éric déjà corrigées (la cause est pas notée dans le dépôt)
| Ce qui était pas correct | Corrigé dans | La règle d'aujourd'hui |
|---|---|---|
| Des lettres à l'envers | tâche 38 | REGLES.md 6; PROMPT-MAP « Les enseignes pis les lettres » |
| Des fenêtres génériques | tâches 43, 56 | REGLES.md 2 |
| Des chars transparents, des chars qui rentrent un dans l'autre, des autobus qui passent à travers | tâches 46, 73, 74 | PROMPT-MAP « Véhicules » |
| Des carrés d'arbre dans la rue | tâche 53 | PROMPT-MAP « Arbres de rue » |
| Les marches de Bicycles Eddy oubliées, l'entrée de Singh Horton mal faite, la Proximed oubliée, les vitres du Subway cachées | tâches 45, 63, 64, 67 | PROMPT-MAP « Exemples du boulevard Monk » |
| Des coureurs pognés sur le camion de pompier; la police stationnée au milieu de la rue | tâches 106, 108 | PROMPT-MAP « Jamais pogné » |
| La vieille à marchette disparaissait après avoir été frappée | tâche 109 | PROMPT-MAP « Monde frappé » |
| Les maisons de Denonville pas bien faites, les escaliers mal faits | Denonville refaite | PROMPT-MAP « Les bâtisses : les standards » pis « Du premier coup : la méthode » |
