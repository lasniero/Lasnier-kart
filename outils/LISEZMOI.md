# Les outils de Lasnier Kart

Tout se roule à partir du dépôt, sans internet. Les captures pis les résultats vont dans `/tmp/lasnier-essai` (ou `$SORTIE`), jamais dans le dépôt. `$RACINE` change le dossier du jeu à tester (par défaut : le dépôt).

| Pour | Rouler |
|---|---|
| Vérifier que le jeu part sans erreur | `python3 outils/banc/rapide.py` |
| Refaire le registre des rues | `python3 outils/registre/genere.py` |
| Refaire les tableaux de la bibliothèque, du générateur pis de cette page | `python3 outils/docs/index_bibliotheque.py` |
| Rebâtir le dossier de livraison | `bash outils/livre.sh` |
| Refaire la carte à partir d'OSM | `python3 outils/carte/genere_carte.py` : ça écrit `/tmp/lasnier-essai/carte.js`. Avec `--ecrire`, ça remplace `js/carte.js` : seulement si c'est voulu, pis on compare avant. |

Le banc (`outils/banc/banc.py`) ouvre le jeu dans un Chromium sans écran, avec une maquette de Three.js r128 (`outils/banc/three-maquette.js`) : mêmes noms, mêmes maths, mais c'est pas le vrai Three.js. Le compte des triangles pis des appels de dessin suit la même logique que Three.js; les images servent à comparer, c'est pas le rendu exact du téléphone.

## Tous les outils
<!-- AUTO:DEBUT outils -->
_Généré par `outils/docs/index_bibliotheque.py` à partir du code : on l'écrit pas à la main._

| Outil | Ce qu'il fait (sa première phrase) |
|---|---|
| `outils/commentaires.py` | Règle 7 du prompt : jamais de commentaire « // » au milieu d'une ligne qui cache du code. Sort avec 1 si on en trouve. |
| `outils/livre.sh` | Rebâtit le dossier de livraison à partir du dépôt (ou de $M), pis le zip. |
| `outils/banc/arrivee.py` | Essai de l'écran d'arrivée (js/jeu.js, arrivee()) dans le vrai jeu : on choisit le véhicule, on part la course, on fait finir |
| `outils/banc/banc.py` | Banc d'essai : ouvre le vrai index.html, remplace juste Three.js par la maquette locale. |
| `outils/banc/rapide.py` | (pas de description dans le script) |
| `outils/carte/genere_carte.py` | Transforme les donnees OSM brutes (donnees/osm/) en js/carte.js, en metres. |
| `outils/carte/gps.py` | GPS -> (s, lat) du repère de Monk : python3 gps.py lat,lon [lat,lon ...] |
| `outils/carte/sgps.py` | (s, lat) du repère de Monk -> GPS : python3 sgps.py s,lat [s,lat ...] |
| `outils/carte/verifie.py` | Verifie les donnees OSM transcrites : dessine le plan et sort des stats. |
| `outils/commun/geometrie.py` | La géométrie de base des outils de contrôle, sans le banc pis sans le jeu : les empreintes, la grille des hauteurs pis les rayons de vue. |
| `outils/commun/jeu.py` | Ce que les outils de contrôle partagent pour lire le jeu : l'ouvrir dans le banc toujours de la même façon (hasard pis horloge fixes), lire toutes les bâtisses avec leur… |
| `outils/controles/avant_apres.py` | La comparaison avant/après au pixel : la même scène, aux mêmes places, avec le même hasard, dans deux versions du jeu. |
| `outils/controles/controle_rue.py` | Le contrôle automatique des rues : tout ce qui se vérifie sans les yeux, avant de montrer une rue à Éric. |
| `outils/controles/profondeur.py` | La profondeur bâtisse par bâtisse : jusqu'où les caméras du jeu (la piste pis le survol) voient les côtés, l'arrière pis le toit de chaque bâtisse, pis la profondeur qu'… |
| `outils/docs/index_bibliotheque.py` | Refait les tableaux générés de BIBLIOTHEQUE_ARCHITECTURALE.md, GENERATEUR_FACADES.md pis outils/LISEZMOI.md en lisant le code du jeu pis des outils (pas besoin du banc). |
| `outils/mesures/banc_mesure.py` | Banc d'essai : ouvre le vrai index.html, remplace juste Three.js par la maquette locale. |
| `outils/mesures/mesure1.py` | Mesures pour la proposition d'optimisation (rien de changé dans le jeu) : l'inventaire de la scène, pis ce que coûte chaque image le |
| `outils/mesures/mesure2.py` | Par sorte d'affaire (arbres, chars stationnés, ville, ce qui bouge, ciel) : ce que chaque image dessine, avec pis sans les ombres. |
| `outils/mesures/mesure3.py` | La géométrie de la ville (bâtisses, rues, mobilier fusionnés) : combien de triangles sont tournés vers aucun point d'où la caméra |
| `outils/mesures/mesure4.py` | Ce qui bouge : combien de morceaux (appels de dessin) par objet; pis la grandeur des textures. |
| `outils/mesures/mesure5.py` | (pas de description dans le script) |
| `outils/registre/genere.py` | Remplit le registre des rues (RELEVES_RUES/) avec ce que le jeu pis le dépôt savent déjà. |
| `outils/tests/lance.py` | Lance les essais des outils de contrôle. |
| `outils/tests/test_avant_apres.py` | Les essais de la comparaison avant/après au pixel. |
| `outils/tests/test_controle.py` | Les essais du contrôle des rues, sur des cas inventés (pas besoin du banc ni du jeu). |
| `outils/tests/test_profondeur.py` | Les essais de l'outil de profondeur, sur des rues inventées pour l'essai (pas besoin du banc ni du jeu). |
| `outils/banc/three-maquette.js` | Maquette locale de Three.js r128 : SEULEMENT pour tester sans internet. |
| `releve/compare.py` | Côte à côte : l'image Street View (à g.) pis le jeu vu de la même place (à dr.). |
| `releve/contours.py` | Les contours des maisons du jeu dessinés PAR-DESSUS l'image Street View (pour lire les hauteurs pis les places). |
| `releve/den_garees.py` | Les coureurs sur Denonville avec les chars stationnés : la distance la plus petite à un char (le coin du kart compris), pis s'ils arrêtent |
| `releve/lignes_jaunes.py` | Y a-tu quelque chose d'arrêté sur les lignes jaunes en face de la caserne (côté ouest, s 196-248, lat > 3,2)? Pis au début de la course? |
| `releve/vuexz2.py` | Une vue du jeu en (x, z) du monde, rendue comme compare.py : python3 vuexz2.py sortie.jpg x,y,z,x2,y2,z2[,fov[,w,h]] ... |
| `releve/calcule.js` | Les vrais arbres du trajet : l'inventaire des arbres publics de la Ville de Montréal (donnees.montreal.ca, CC BY 4.0) |
<!-- AUTO:FIN outils -->
