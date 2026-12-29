# Le modèle d'une fiche de bâtisse

Une fiche par bâtisse : `RELEVES_RUES/<rue>/maisons/<numéro OSM>.json`. Elle garde tout ce qu'on sait de la bâtisse, d'où ça vient pis à quel point on en est sûr, pour jamais refaire un relevé ou une recherche. La géométrie, elle, reste dans `js/` (`FACADES`, `CARTE`, `NOUV`) : la fiche la recopie pas, comme ça y'a jamais deux versions qui se contredisent.

## Les deux parties
- **`auto`** : réécrite à chaque `python3 outils/registre/genere.py`. On la touche pas à la main.
- **`manuel`** : le script y touche jamais. On y écrit le relevé, ce qui est décidé pis ce qui est corrigé : `statut`, `adresse` ou `nom` corrigés, `photos_eric`, `releve`, `corrections`, `fiabilite` changée à la main, `notes`. Ce qui est écrit là passe avant `auto` dans les tableaux.

## Les niveaux
| Niveau | Veut dire |
|---|---|
| **confirmé** | vu sur une image datée pis notée (photo d'Éric, Street View), ou une donnée officielle (OSM, Ville de Montréal) |
| **estimé** | déduit ou pris à l'œil : une hauteur calculée avec les étages, une couleur choisie sur l'image, une source pas notée, la profondeur de 12 m des nouvelles rues |
| **inconnu** | pas encore relevé, pis on l'invente pas |
| **impossible à vérifier** | aucune image peut le montrer (caché, flou, hors cadre) : on le dit à Éric |

« Confirmé » veut dire « relevé sur une image datée », pas « parfait » : une bâtisse peut être confirmée pis à refaire. C'est le statut qui le dit.

## L'ordre des sources
1. Une photo d'Éric gagne sur Street View, parce qu'elle est plus récente. On en demande une juste quand y a un problème (le prompt, « Les sources »).
2. Street View : la date la plus récente qui montre la bâtisse. Une image de plus de 3 ans se signale (les standards, 13).
3. OSM pour l'empreinte; la Ville de Montréal pour les arbres.

Une image se note avec sa date pis sa caméra (latitude, longitude, direction). L'image elle-même va jamais dans le dépôt public.

## Le relevé de la bâtisse (`manuel.releve`)
Chaque valeur a son niveau pis sa source :

```json
"releve": {
  "place":       {"valeur": "…", "niveau": "confirmé", "source": "l'image, sa date, sa caméra"},
  "largeur_m":   {"valeur": "…", "niveau": "…", "source": "…"},
  "hauteur_m":   {"valeur": "…", "niveau": "…", "source": "…"},
  "etages":      {"valeur": "…", "niveau": "…", "source": "…"},
  "materiaux":   {"valeur": "…", "niveau": "…", "source": "…"},
  "couleurs":    {"valeur": "…", "niveau": "…", "source": "…"},
  "portes":      [{"place": "…", "sorte": "…", "couleur": "…", "niveau": "…", "source": "…"}],
  "fenetres":    [{"etage": "…", "place": "…", "sorte": "…", "niveau": "…", "source": "…"}],
  "escaliers":   [{"forme": "…", "sens": "…", "pente": "…", "garde_corps": "…", "niveau": "…", "source": "…"}],
  "balcons":     [{"etage": "…", "largeur": "…", "garde_corps": "…", "niveau": "…", "source": "…"}],
  "corniches_details": [{"quoi": "…", "niveau": "…", "source": "…"}],
  "cour_avant":  {"valeur": "…", "niveau": "…", "source": "…"},
  "enseignes":   [{"texte": "…", "couleurs": "…", "niveau": "…", "source": "…"}]
}
```

Les pièces de la bibliothèque réutilisées sont déjà dans `auto.jeu.pieces` (le compte par sorte) : pas besoin de les écrire.

## Les corrections (`manuel.corrections`)
Ce qui a déjà été corrigé, pour pas le défaire ni le refaire :

```json
"corrections": [{"date": "…", "quoi": "…", "pourquoi": "…", "commit": "…"}]
```

## Ce que le script remplit tout seul
| Champ | D'où ça vient |
|---|---|
| `id`, `rue`, `cote` | les listes du jeu (`CARTE.batiments`, `NOUV.BAT`, `NOUV.BS`, `NOUV.MN`) |
| `adresse`, `nom` | les notes de relevé (`releve/notes/avancement.md`), le commentaire de la fiche dans `js/facades.js`, ou une ligne de notes qui nomme la bâtisse |
| `auto.etat` | `spéciale` (dans `Speciaux`), `relevée` (une fiche avec des pièces), `relevée (FEN)`, `simple` (une fiche sans pièces), `sans fiche` |
| `auto.jeu` | ce que le jeu dessine : étages, hauteur, couleurs, matériau, pis le compte des pièces par sorte |
| `auto.sources` | une photo d'Éric si une note le dit; Street View avec la caméra du relevé (Monk : `releve/notes/facades.json`; Denonville : `releve/denonville-2026.md`); les dates écrites dans les notes de la bâtisse; OSM |
| `auto.fiabilite` | les niveaux, champ par champ |
| `auto.manques` | ce qui manque avant de bâtir : les champs inconnus, pas de source datée, pas d'adresse, une image de plus de 3 ans |
| `auto.notes` | les lignes des notes de relevé qui nomment la bâtisse (`fichier:ligne`) |

Les dates de déc. 2026 sont celles des notes elles-mêmes, pas d'une image : le script les compte pas.

## Le relevé de la rue (`rue.md`)
Au-dessus du tableau généré, à la main, une section par sorte d'affaire. Chaque ligne dit quoi, où, la source (l'image pis sa date) pis le niveau :

- Les bâtisses qu'on voit de la piste (pis celles qu'on voit juste du survol)
- Les commerces pis leurs enseignes
- Les arbres : l'inventaire de la Ville, plus les arbres privés vus sur les images
- Les trottoirs pis les intersections
- Le mobilier urbain
- La peinture à terre pis les pancartes
- Les détails particuliers
- Ce qui manque avant de bâtir, pis les photos à demander à Éric

## Les fichiers générés de la rue
Dans le dossier de chaque rue, à côté de `rue.md` pis de `maisons/`, écrits par les outils (on les écrit pas à la main; ils se refont quand l'outil repasse) :

- `profondeur.json` : `python3 outils/controles/profondeur.py <rue>`. Une ligne par bâtisse : ses côtés (M, R, P, A), sa profondeur dans le jeu, si sa façade se voit de la piste, jusqu'où ses côtés pis son fond se voient (de la piste pis du survol), la profondeur minimale qu'il lui faut, pis le verdict. Le tableau « profondeur » de `rue.md` en est le résumé.
- `controle.md` : `python3 outils/controles/controle_rue.py <rue>`. Tous les contrôles automatiques de la rue, chacun confirmé, à vérifier, à corriger ou impossible à vérifier tout seul.

## Le statut (dans `manuel`)
Court : `fait`, `à refaire (pourquoi)`, `à mesurer`, `à vérifier`. Le script en met un juste à la création, quand c'est déjà décidé (les 5 triplex à mesurer, Springland pis Briand sud à refaire). Après, c'est à la main.
