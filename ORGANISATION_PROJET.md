# Organisation et conservation du projet Lasnier Kart

Ce document définit où conserver le travail et comment éviter de perdre les décisions, les ressources ou les versions validées.

## Source officielle du projet : GitHub

Le dépôt `lasniero/Lasnier-kart` est la référence durable du projet. Une information importante ne doit pas rester uniquement dans une conversation Slack, Claude ou ChatGPT.

À conserver dans GitHub, selon le type de contenu :

- le code source et les fichiers nécessaires au fonctionnement du jeu;
- les règles, décisions, spécifications et prompts validés;
- les relevés, mesures, références et données de construction;
- la documentation de la bibliothèque de ressources réutilisables;
- les rapports de tests, résultats, erreurs connues et corrections;
- les versions validées et les notes de changements.

## Rôle de Slack

Slack sert à discuter, coordonner les tâches, signaler les problèmes et partager les liens vers les changements GitHub.

Lorsqu'une décision prise dans Slack change le projet, elle doit être reportée dans le document ou le fichier GitHub approprié. Slack n'est pas l'unique endroit où conserver une décision importante.

## Bibliothèque de ressources

Les éléments réutilisables doivent être conservés dans le dépôt, dans leur emplacement logique, avec leur documentation.

Pour l'architecture, respecter en particulier :

- `BIBLIOTHEQUE_ARCHITECTURALE.md` comme index de référence;
- les composants et générateurs existants avant d'en créer de nouveaux;
- les scripts qui génèrent automatiquement les index : ne pas modifier à la main les sections générées;
- les caractéristiques propres à chaque bâtiment : réutiliser un composant ne signifie jamais rendre toutes les maisons identiques.

Les ressources lourdes (modèles 3D, textures, audio et autres médias) doivent être conservées dans un format et un emplacement adaptés. Si Git LFS ou un stockage externe est nécessaire, documenter clairement le lien, la version et la méthode de récupération. Ne jamais remplacer une ressource par une simple mention dans Slack.

## Règles de travail et de validation

1. Avant de modifier le projet, lire les règles et la documentation qui touchent la tâche.
2. Travailler sur une branche dédiée, jamais directement sur `main` pour une nouvelle tâche.
3. Faire des changements ciblés et garder un historique de commits compréhensible.
4. Ajouter ou mettre à jour la documentation, les données et les tests concernés dans le même changement.
5. Exécuter les vérifications pertinentes et noter exactement ce qui a été testé, ce qui a réussi et ce qui reste à faire.
6. Ne jamais déclarer une tâche terminée si elle n'a pas été vérifiée. Distinguer clairement « fait », « testé » et « validé visuellement ».
7. Ouvrir une pull request vers `main` avec un résumé, les fichiers touchés et les résultats des tests.
8. Intégrer dans `main` seulement après examen et validation. Ne pas fusionner un changement dont les tests échouent ou dont les résultats sont inconnus.
9. Après intégration, vérifier que `main` contient bien le changement et que le projet fonctionne toujours.

## Sécurité et sauvegarde

- Ne jamais committer de mots de passe, clés API, jetons d'accès, secrets ou données privées.
- Garder les fichiers de configuration d'exemple sans valeurs secrètes et documenter les variables nécessaires.
- Ne pas supprimer ou écraser une ressource existante sans vérifier ses usages et conserver une possibilité de retour arrière.
- Pour les étapes importantes, créer des tags ou des releases GitHub afin d'identifier les versions stables.
- GitHub est la référence de travail, mais les ressources irremplaçables et les versions publiées doivent aussi disposer d'une stratégie de sauvegarde appropriée lorsque leur perte serait coûteuse.

## Répartition simple

| Outil | Rôle |
|---|---|
| GitHub | Code, documentation, décisions, données, ressources, tests et historique |
| Slack | Discussions, coordination, alertes et liens vers GitHub |
| Bibliothèque du projet | Ressources réutilisables, conservées et documentées dans le dépôt |
| `main` | Version intégrée et validée du projet |

**Principe à retenir : si une information est nécessaire pour reconstruire, poursuivre, tester ou maintenir Lasnier Kart, elle doit être conservée dans GitHub ou dans un stockage durable explicitement référencé par GitHub.**
