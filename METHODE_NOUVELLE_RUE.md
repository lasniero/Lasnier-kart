# La méthode : une nouvelle rue, du premier coup

Une page. Chaque étape dit quoi ouvrir pis quoi écrire. Les règles elles-mêmes sont dans PROMPT-MAP.md (le prompt de la map) pis REGLES.md; [VISION_ET_PROMPT_ORIGINAL.md](VISION_ET_PROMPT_ORIGINAL.md) reste la référence centrale.

## 0. Avant de commencer (aucune image)
- Lire [ERREURS.md](ERREURS.md), pour pas refaire une erreur déjà faite, pis [RELEVES_RUES/PROGRESSION.md](RELEVES_RUES/PROGRESSION.md), pour savoir où on en est.
- Les données : l'empreinte OSM des bâtisses de la rue (juste la ligne de façade, 12 m de profondeur), pis le registre des arbres de la Ville pour la rue (règle « Nouvelle rue : le registre des arbres »). Pas de cabanons ni de garages de cour.
- Une fois les bâtisses dans le jeu, `python3 outils/registre/genere.py` crée `RELEVES_RUES/<rue>/` avec une fiche par bâtisse. Tant que le relevé est pas fait, la façade est « inconnu ».

## 1. Les sources, dans l'ordre
1. Les photos d'Éric : elles passent avant tout le reste.
2. Street View : la date la plus récente qui montre la bâtisse.

Chaque image qui sert se note dans la fiche : laquelle, sa date, d'où elle a été prise (règle « Notes »). Les images vont jamais dans le dépôt public, pis jamais d'image en direct.

## 2. Le relevé, maison par maison
- Une image ouverte, c'est tout ce qu'on voit dedans qui se relève tout de suite (règle « À mesure ») : pas de tournée juste pour regarder.
- Pour chaque bâtisse : étages, matériaux, couleurs, portes, fenêtres, entrées pis marches, escaliers, balcons, enseignes, ce qu'il y a dans les vitres. Chaque valeur a son niveau : confirmé, estimé ou inconnu ([MODELE_FICHE.md](RELEVES_RUES/MODELE_FICHE.md)).
- Ce qu'aucune image montre reste « inconnu ». On l'invente pas.

## 3. La construction
- La façade d'abord, 12 m de profondeur (règle « Nouvelles rues : la façade d'abord »).
- Une fiche `FACADES[id]` par bâtisse ([GENERATEUR_FACADES.md](GENERATEUR_FACADES.md)), avec les pièces de la bibliothèque ([BIBLIOTHEQUE_ARCHITECTURALE.md](BIBLIOTHEQUE_ARCHITECTURALE.md)). Une pièce neuve seulement si aucune fait l'affaire.
- Deux maisons partagent une description juste si elles sont pareilles sur les images (règle « Maisons du même modèle »).
- Une graine de hasard par bâtisse (son numéro OSM), jamais la suite partagée.

## 4. Les contrôles (juste ce qui a changé)
- `python3 outils/banc/rapide.py` : le jeu part, 0 erreur.
- Une image avant-après par bâtisse refaite, prise à la place de la caméra de l'image (règles « Avant-après » pis « Calage »).
- Selon ce qui a changé : `releve/lignes_jaunes.py` (rien de stationné sur les lignes jaunes), `releve/den_garees.py` (les chars stationnés), `outils/mesures/` (ce que la caméra dessine, les faces cachées, les murs collés).
- Pas de course au complet, sauf si Éric la demande (règle « Essais »).

## 5. Livrer
- Le jeu publié pis GitHub, à chaque fois. Si ça touche à la qualité, l'ancienne version reste dans une branche `ancienne-version/…`.
- Une seule poussée sur GitHub à la fin, confirmée (REGLES.md, 8).
- Mettre à jour : le statut dans la fiche, `python3 outils/registre/genere.py` (le tableau de progression), pis [ERREURS.md](ERREURS.md) si une erreur est arrivée.
- Une nouvelle règle d'Éric s'écrit dans le chat d'abord, pis dans le prompt seulement après son OK.

## Pour économiser
- Lire la fiche pis la bibliothèque au lieu de fouiller dans les 300 Ko de `js/facades.js`.
- Grouper les commandes. Une image par bâtisse, sauf si ça en prend plus.
