# Empreintes OSM des 34 bâtiments trop courts

Collecte automatique effectuée le 29 décembre 2026 par `outils/controles/empreintes_osm.py`.

- Source : API OpenStreetMap 0.6, rectangle Denonville–Cardinal.
- Attribution : © les contributeurs d'OpenStreetMap, données sous ODbL.
- Résultat : **34 empreintes reçues sur 34; 34 polygones fermés et valides; aucune empreinte manquante.**
- Contrôle géométrique indépendant avec Shapely 2.1.2 : 0 polygone invalide, 0 empreinte de moins de 20 m² et 0 chevauchement entre ces 34 empreintes.
- Correspondance entre la façade relevée dans le jeu et un côté OSM : 21 empreintes passent le contrôle préliminaire; **13 restent à vérifier visuellement** parce que la somme des écarts aux deux extrémités dépasse 4 m.
- La collecte n'a modifié aucun bâtiment dans le jeu. Les empreintes sont des preuves de travail, pas une autorisation de remplacer les profondeurs actuelles.

Le JSON complet est conservé dans l'artefact GitHub Actions `validation-lasnier-kart` du 29 décembre 2026. Il contient les identifiants OSM des nœuds, les coordonnées latitude/longitude, la projection X/Z utilisée, les tags et la correspondance préliminaire avec la façade.

## Suite obligatoire avant toute modification

1. Examiner les 13 correspondances signalées, et vérifier les façades à l'œil sur les photos/relevés.
2. Confirmer que le côté choisi correspond bien au devant du bâtiment, pas à une façade latérale.
3. Construire les profondeurs depuis les polygones complets, sans changer les deux points de façade déjà relevés.
4. Vérifier les chevauchements entre voisins et refaire les captures avant/après.
5. Ne modifier les données du jeu qu'après validation explicite.

Ce rapport ne prétend pas que les profondeurs sont corrigées : il confirme que les empreintes OSM ont enfin été récupérées et identifie les correspondances à vérifier.
