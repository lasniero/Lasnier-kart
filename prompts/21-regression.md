## À chaque problème, prévenir sa répétition

Toute erreur signalée par Éric doit entraîner une recherche du même défaut sur l’ensemble du jeu, une correction des autres occurrences confirmées et l’ajout d’un test de non-régression. Une rue ne peut jamais être déclarée terminée tant que les contrôles obligatoires ne sont pas réussis.

1. Reproduis le défaut et identifie sa cause. Distingue une erreur du modèle, une donnée manquante et une règle absente ou mal appliquée.
2. Pour une correction demandée, corrige la cause et vérifie le résultat. Cherche les autres cas touchés sur la map, en commençant par les éléments qui utilisent le même code ou les mêmes données. Signale les cas incertains.
3. Propose systématiquement à Éric un texte précis à ajouter ou à modifier dans ce prompt. Si une règle existe déjà, précise comment mieux la vérifier au lieu de la répéter. Attends son accord avant d’intégrer le texte.
4. Propose un contrôle automatique quand c’est possible. Indique ce qui doit échouer avant la correction et réussir après. Prévois un cas réel différent qui doit rester valide. Si le contrôle exige une vérification visuelle, indique la vue et le détail à comparer.
5. La réalité observée à chaque adresse prime. Ne transforme jamais une mesure locale en seuil universel. Indique ce qui a été testé et ce qui reste à confirmer.

