# La progression des rues

Le tableau se refait tout seul avec `python3 outils/registre/genere.py`. La liste « À faire » plus bas s'écrit à la main.

<!-- AUTO:DEBUT progression -->
_Généré par `outils/registre/genere.py` : on l'écrit pas à la main._

| Rue | Bâtisses | Relevées | Spéciales | FEN | Simples | Sans fiche | Statut décidé | Source datée | Photo d'Éric | Avec un manque | Arbres de la Ville |
|---|---|---|---|---|---|---|---|---|---|---|---|
| [Boulevard Monk (pis les bâtisses de coin)](monk/rue.md) | 247 | 92 | 16 | 0 | 3 | 136 | 0 | 70 | 0 | 209 | 115 |
| [Monk au nord, près de Denonville pis du passage (NOUV.MN)](monk-nord/rue.md) | 9 | 4 | 0 | 0 | 5 | 0 | 0 | 0 | 0 | 9 | 115 |
| [Briand, en face du parc Garneau](briand/rue.md) | 10 | 3 | 0 | 0 | 7 | 0 | 0 | 2 | 0 | 10 | 34 |
| [Briand au sud du parc Garneau, pis Springland](briand-sud-springland/rue.md) | 18 | 11 | 0 | 0 | 7 | 0 | 18 | 0 | 0 | 18 | 34 |
| [Rue Denonville](denonville/rue.md) | 53 | 53 | 0 | 0 | 0 | 0 | 5 | 28 | 0 | 53 | — |
| [Rue Cardinal](cardinal/rue.md) | 11 | 11 | 0 | 0 | 0 | 0 | 0 | 8 | 0 | 11 | — |

**Les arbres de la Ville déjà lus**

| Fichier | Rue ou parc | Arbres | Lu le |
|---|---|---|---|
| releve/monk.csv | Monk | 115 | 23 déc. 2026 |
| releve/parc.csv | parc Garneau | 65 | 23 déc. 2026 |
| releve/rues.csv | Briand | 34 | 23 déc. 2026 |
| releve/rues.csv | De Biencourt | 16 | 23 déc. 2026 |
| releve/rues.csv | Jacques-Hertel | 12 | 23 déc. 2026 |
| releve/rues.csv | Jolicoeur | 2 | 23 déc. 2026 |
| releve/rues.csv | Parc-Garneau | 10 | 23 déc. 2026 |
| releve/rues.csv | Parvis De Biencourt | 3 | 23 déc. 2026 |
<!-- AUTO:FIN progression -->

## À faire (à la main)
- Jolicoeur jusqu'à Beaulieu, les deux bords (tâche 134) : pas commencée, pas encore dans le jeu.
- Springland pis Briand sud : refaire les façades (tâche 136).
- Cardinal : les maisons à l'ouest du 306 (tâche 138), pas encore dans le jeu.
- Le registre des arbres de la Ville pour les nouvelles rues (tâche 139).
- Les 5 triplex pas mesurés : 1248459701, 1248459702, 1248459866, 1248459868, 1248473283.
- Les maisons autour du parc Garneau (tâche 47, encore ouverte).
- Ce qui bloque : les images. Ça prend les photos d'Éric, ou qu'il permette streetviewpixels-pa.clients6.google.com, api.openstreetmap.org pis donnees.montreal.ca dans Settings > Capabilities sur claude.ai (ça marche juste dans un nouveau chat).

<!-- AUTO:DEBUT profondeur -->
_Généré par `outils/controles/profondeur.py` : on l'écrit pas à la main._

**La profondeur des bâtisses** (le détail dans chaque rue.md) :

| Rue | Bâtisses | Trop courtes (piste) | Bout vu du survol | Fond jamais vu | Jamais vues | Côté libre marqué collé |
|---|---|---|---|---|---|---|
| [briand](briand/rue.md) | 10 | 0 | 0 | 2 | 0 | 1 |
| [briand-sud-springland](briand-sud-springland/rue.md) | 18 | 0 | 0 | 7 | 0 | 0 |
| [cardinal](cardinal/rue.md) | 11 | 1 | 10 | 0 | 0 | 5 |
| [denonville](denonville/rue.md) | 53 | 33 | 18 | 0 | 0 | 17 |
| [monk](monk/rue.md) | 247 | 0 | 0 | 78 | 13 | 3 |
| [monk-nord](monk-nord/rue.md) | 9 | 0 | 0 | 6 | 0 | 0 |
<!-- AUTO:FIN profondeur -->
