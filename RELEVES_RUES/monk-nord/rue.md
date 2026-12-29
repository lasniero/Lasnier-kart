# Monk au nord, près de Denonville pis du passage (NOUV.MN)

Une fiche par bâtisse dans `maisons/` (le modèle : [MODELE_FICHE.md](../MODELE_FICHE.md)). Ce qui est écrit à la main en dehors du tableau généré reste quand le script repasse.

<!-- AUTO:DEBUT rue -->
_Généré par `outils/registre/genere.py` : on l'écrit pas à la main._

**9 bâtisses** : 4 relevées, 0 spéciales, 0 en FEN, 5 simples, 0 sans fiche. 0 ont une source datée, 0 une photo d'Éric, 0 une adresse connue, 9 avec quelque chose qui manque (la dernière colonne).

Arbres de la Ville : 9 sur « Monk » (releve/monk.csv, lu le 23 déc. 2026) (comptés par la place : chaque arbre va à la rue de la bâtisse la plus proche)

| Numéro OSM | Adresse | Nom | Côté | État | Statut décidé | Étages | Façade | Sources datées | Ce qui manque |
|---|---|---|---|---|---|---|---|---|---|
| 1046889142 |  |  |  | simple |  | 2 | estimé (source pas notée) |  | profondeur : inconnu; aucune source datée; pas d'adresse |
| 1046889145 |  |  |  | simple |  | 3 | estimé (source pas notée) |  | profondeur : inconnu; aucune source datée; pas d'adresse |
| 1046889144 |  |  |  | simple |  | 3 | estimé (source pas notée) |  | profondeur : inconnu; aucune source datée; pas d'adresse |
| 1046889143 |  |  |  | simple |  | 2 | estimé (source pas notée) |  | profondeur : inconnu; aucune source datée; pas d'adresse |
| 1046889141 |  |  |  | simple |  | 2 | estimé (source pas notée) |  | profondeur : inconnu; aucune source datée; pas d'adresse |
| 1046889139 |  |  |  | relevée |  | 2 | estimé (source pas notée) |  | profondeur : inconnu; aucune source datée; pas d'adresse |
| 1046889140 |  |  |  | relevée |  | 2 | estimé (source pas notée) |  | profondeur : inconnu; aucune source datée; pas d'adresse |
| 1046889138 |  |  |  | relevée |  | 2 | estimé (source pas notée) |  | profondeur : inconnu; aucune source datée; pas d'adresse |
| 1046866439 |  |  |  | relevée |  | 2 | estimé (source pas notée) |  | profondeur : inconnu; aucune source datée; pas d'adresse |
<!-- AUTO:FIN rue -->

<!-- AUTO:DEBUT profondeur -->
_Généré par `outils/controles/profondeur.py` : on l'écrit pas à la main._

**9 bâtisses** mesurées avec 2364 places de la caméra de la course pis 205 du survol. 0 trop courtes vues de la piste, 0 dont le bout se voit du survol, 6 dont le fond se voit jamais (il peut rester simple), 0 jamais vues, 0 avec un côté libre marqué collé (le mur est là, sans voisin : il se voit).

« Vue de la piste » : jusqu'où, à partir de la façade, la caméra de la course voit les côtés (pour une boîte de 12 m, en la prolongeant jusqu'à 30 m). « Profondeur minimale » : ce qu'il faut pour jamais voir le bout de la piste. Rien a changé dans le jeu.

| Numéro OSM | Adresse | Profondeur dans le jeu (m) | Vue de la piste (m) | Profondeur minimale (m) | Du survol | Ce que ça donne |
|---|---|---|---|---|---|---|
| 1046889142 |  | 3.3 | 3.3 | 4.0 | le toit, les côtés, l'arrière | toute sa profondeur se voit de la piste |
| 1046889138 |  | 13.0 | 0.0 | 0.0 | le toit | ses côtés pis son fond se voient jamais de la piste : ils peuvent rester simples |
| 1046889144 |  | 16.4 | 15.9 | 16.5 | le toit, les côtés | sa profondeur se voit en partie : correcte |
| 1046889145 |  | 16.6 | 3.1 | 4.0 | le toit, les côtés | le fond, passé 3 m, se voit jamais : il peut rester simple |
| 1046889143 |  | 16.8 | 5.2 | 6.0 | le toit, les côtés | le fond, passé 5 m, se voit jamais : il peut rester simple |
| 1046889140 |  | 17.6 | 10.3 | 11.0 | le toit, les côtés | le fond, passé 10 m, se voit jamais : il peut rester simple |
| 1046889141 |  | 18.0 | 11.1 | 12.0 | le toit, les côtés | le fond, passé 11 m, se voit jamais : il peut rester simple |
| 1046889139 |  | 25.4 | 3.0 | 3.5 | le toit, les côtés | le fond, passé 3 m, se voit jamais : il peut rester simple |
| 1046866439 |  | 37.2 | 37.2 | 38.0 | le toit, les côtés, l'arrière | toute sa profondeur se voit de la piste |
<!-- AUTO:FIN profondeur -->
