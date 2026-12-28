# Le modèle d'une fiche de bâtisse

Une fiche par bâtisse : `RELEVES_RUES/<rue>/maisons/<numéro OSM>.json`. Elle dit d'où vient chaque affaire du jeu pis à quel point on en est sûr. La géométrie, elle, reste dans `js/` (`FACADES`, `CARTE`, `NOUV`) : la fiche la recopie pas, comme ça y'a jamais deux versions qui se contredisent.

## Les deux parties
- **`auto`** : réécrite à chaque `python3 outils/registre/genere.py`. On la touche pas à la main.
- **`manuel`** : le script y touche jamais. On y écrit ce qui est décidé : `statut`, `adresse` ou `nom` corrigés, `photos_eric`, `fiabilite` changée à la main, `notes`. Ce qui est écrit là passe avant `auto` dans les tableaux.

## Les niveaux de fiabilité
| Niveau | Veut dire |
|---|---|
| **confirmé** | vu sur une image datée pis notée (photo d'Éric, Street View), ou une donnée officielle (OSM, Ville de Montréal) |
| **estimé** | déduit ou pris à l'œil : une hauteur calculée avec les étages, une couleur choisie sur l'image, une source pas notée, la profondeur de 12 m des nouvelles rues |
| **inconnu** | on le sait pas, pis on l'invente pas |

« Confirmé » veut dire « relevé sur une image datée », pas « parfait » : une bâtisse peut être confirmée pis à refaire. C'est le statut qui le dit.

## L'ordre des sources
1. Les photos d'Éric, avant tout le reste (les plus récentes gagnent).
2. Street View : la date la plus récente qui montre la bâtisse.
3. OSM pour l'empreinte; la Ville de Montréal pour les arbres.

Une image se note avec sa date pis sa caméra (latitude, longitude, direction). L'image elle-même va jamais dans le dépôt public.

## Ce que le script remplit tout seul
| Champ | D'où ça vient |
|---|---|
| `id`, `rue`, `cote` | les listes du jeu (`CARTE.batiments`, `NOUV.BAT`, `NOUV.BS`) |
| `adresse`, `nom` | les notes de relevé (`releve/notes/avancement.md`), le commentaire de la fiche dans `js/facades.js`, ou une ligne de notes qui nomme la bâtisse |
| `auto.etat` | `spéciale` (dans `Speciaux`), `relevée` (une fiche avec des pièces), `relevée (FEN)`, `simple` (une fiche sans pièces), `sans fiche` |
| `auto.jeu` | ce que le jeu dessine : étages, hauteur, couleurs, matériau, pis le compte des pièces par sorte |
| `auto.sources` | une photo d'Éric si une note le dit; Street View août 2024 avec la caméra du relevé pour Monk (`releve/notes/facades.json`); les dates écrites dans le commentaire pis les notes de la bâtisse; OSM |
| `auto.fiabilite` | les niveaux du tableau plus haut, appliqués champ par champ |
| `auto.notes` | les lignes des notes de relevé qui nomment la bâtisse (`fichier:ligne`) |

Les dates de déc. 2026 sont celles des notes elles-mêmes, pas d'une image : le script les compte pas.

## Le statut (dans `manuel`)
Court : `fait`, `à refaire (pourquoi)`, `à mesurer`, `à vérifier`. Le script en met un juste à la création, quand c'est déjà décidé (les 5 triplex à mesurer, Springland pis Briand sud à refaire). Après, c'est à la main.
