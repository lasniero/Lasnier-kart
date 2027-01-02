# Lasnier Kart — Instructions communes aux agents

L’objectif de Lasnier Kart est qu’un résident de Montréal puisse reconnaître immédiatement sa propre maison en passant devant dans le jeu, même sans voir son numéro civique.

Avant chaque intervention, consulter Slack #kart, lire en entier [PROMPT-MAP.md](PROMPT-MAP.md), [le protocole](prompts/protocole.md) et [le suivi qualité](prompts/qualite.md). Exécuter `node prompts/select.cjs <catégories>` et lire intégralement tous les modules sélectionnés, y compris leurs dépendances. En cas de doute, exécuter sans argument pour charger les 28 modules. Élargir la sélection si le périmètre change. Appliquer les règles à chaque bâtiment et modification.

Avant publication, vérifier les chemins modifiés avec `node prompts/guard.cjs <fichiers>`, compléter les modules nécessaires, exécuter `node prompts/select.cjs --test`, `node prompts/guard.cjs --test`, `node prompts/audit.cjs`, `node prompts/rule-check.cjs` et les tests du jeu applicables. Vérifier les résultats GitHub Actions avant fusion, puis vérifier main. Consigner les preuves et limites dans la conversation et Slack #kart. Ne jamais prétendre avoir effectué un test non réalisé. Aucune nouvelle règle de fond sans approbation d’Éric.
