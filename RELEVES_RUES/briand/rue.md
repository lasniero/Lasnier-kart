# Briand, en face du parc Garneau

Une fiche par bâtisse dans `maisons/` (le modèle : [MODELE_FICHE.md](../MODELE_FICHE.md)). Ce qui est écrit à la main en dehors du tableau généré reste quand le script repasse.

<!-- AUTO:DEBUT rue -->
_Généré par `outils/registre/genere.py` : on l'écrit pas à la main._

**10 bâtisses** : 3 relevées, 0 spéciales, 0 en FEN, 7 simples, 0 sans fiche. 2 ont une source datée, 0 une photo d'Éric, 1 une adresse connue, 10 avec quelque chose qui manque (la dernière colonne).

Arbres de la Ville : 13 sur « parc Garneau » (releve/parc.csv, lu le 23 déc. 2026); 11 sur « Briand » (releve/rues.csv, lu le 23 déc. 2026) (comptés par la place : chaque arbre va à la rue de la bâtisse la plus proche)

| Numéro OSM | Adresse | Nom | Côté | État | Statut décidé | Étages | Façade | Sources datées | Ce qui manque |
|---|---|---|---|---|---|---|---|---|---|
| 1228337790 | 6310 |  |  | relevée |  | 2 | confirmé | oct. 2023 | image la plus récente : oct. 2023 (plus de 3 ans) |
| 1228337791 |  |  |  | relevée |  | 2 | estimé (source pas notée) |  | aucune source datée; pas d'adresse |
| 1228337792 |  |  |  | simple |  | 2 | estimé (source pas notée) |  | aucune source datée; pas d'adresse |
| 1228337756 |  |  |  | simple |  | 2 | confirmé | nov. 2022, oct. 2023 | pas d'adresse; image la plus récente : oct. 2023 (plus de 3 ans) |
| 1228337757 |  |  |  | simple |  | 3 | estimé (source pas notée) |  | aucune source datée; pas d'adresse |
| 1228337759 |  |  |  | simple |  | 2 | estimé (source pas notée) |  | aucune source datée; pas d'adresse |
| 1228337760 |  |  |  | simple |  | 2 | estimé (source pas notée) |  | aucune source datée; pas d'adresse |
| 1228337761 |  |  |  | simple |  | 2 | estimé (source pas notée) |  | aucune source datée; pas d'adresse |
| 1228337762 |  |  |  | simple |  | 2 | estimé (source pas notée) |  | aucune source datée; pas d'adresse |
| 1228337763 |  |  |  | relevée |  | 3 | estimé (source pas notée) |  | aucune source datée; pas d'adresse |
<!-- AUTO:FIN rue -->

<!-- AUTO:DEBUT profondeur -->
_Généré par `outils/controles/profondeur.py` : on l'écrit pas à la main._

**10 bâtisses** mesurées avec 2364 places de la caméra de la course pis 205 du survol. 0 trop courtes vues de la piste, 0 dont le bout se voit du survol, 2 dont le fond se voit jamais (il peut rester simple), 0 jamais vues, 1 avec un côté libre marqué collé (le mur est là, sans voisin : il se voit).

« Vue de la piste » : jusqu'où, à partir de la façade, la caméra de la course voit les côtés (pour une boîte de 12 m, en la prolongeant jusqu'à 30 m). « Profondeur minimale » : ce qu'il faut pour jamais voir le bout de la piste. Rien a changé dans le jeu.

| Numéro OSM | Adresse | Profondeur dans le jeu (m) | Vue de la piste (m) | Profondeur minimale (m) | Du survol | Ce que ça donne |
|---|---|---|---|---|---|---|
| 1228337761 |  | 9.0 | 9.0 | 9.5 | les côtés, l'arrière | toute sa profondeur se voit de la piste |
| 1228337759 |  | 9.2 | 9.2 | 10.0 | les côtés, l'arrière | toute sa profondeur se voit de la piste |
| 1228337762 |  | 9.2 | 9.2 | 10.0 | les côtés | toute sa profondeur se voit de la piste |
| 1228337763 |  | 9.3 | 9.3 | 10.0 | les côtés, l'arrière | toute sa profondeur se voit de la piste |
| 1228337756 |  | 9.4 | 9.4 | 10.0 | le toit, les côtés, l'arrière | toute sa profondeur se voit de la piste |
| 1228337757 |  | 11.1 | 11.1 | 12.0 | le toit, les côtés, l'arrière | toute sa profondeur se voit de la piste |
| 1228337792 |  | 11.9 | 11.9 | 12.5 | les côtés | toute sa profondeur se voit de la piste |
| 1228337791 |  | 15.4 | 14.9 | 15.5 | le toit, les côtés | sa profondeur se voit en partie : correcte; 1 côté libre (sans voisin collé) : son mur se voit |
| 1228337760 |  | 15.6 | 12.9 | 13.5 | les côtés | le fond, passé 13 m, se voit jamais : il peut rester simple |
| 1228337790 | 6310 | 16.4 | 14.1 | 15.0 | le toit, les côtés | le fond, passé 14 m, se voit jamais : il peut rester simple |
<!-- AUTO:FIN profondeur -->
