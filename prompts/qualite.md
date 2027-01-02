# Qualité et économie des instructions
- Sous-catégories fenêtres, portes, Unity : conservatrices, les modules parents restent obligatoires tant que les sous-sections n'ont pas été validées.
- Avant publication, exécuter guard.cjs avec tous les chemins modifiés; comparer la liste aux modules effectivement lus et compléter avant validation. Un chemin inconnu exige les 28 modules.
- Identifiants permanents : conserver un registre de correspondance lors des modifications; ne jamais réattribuer un identifiant retiré. Les identifiants de ligne actuels restent versionnés.
- Références visuelles : enregistrer chemin, source, droits, date, SHA, validation Éric, accepté/refusé. Ne pas inventer de photo approuvée.
- Double contrôle : constructeur et vérificateur distincts; le second consulte sources et règles originales, signe le rapport. Si indisponible, indiquer non vérifié.
- Cache : garder le préfixe d'instructions stable, mesurer les jetons réellement mis en cache si exposés; ne pas prétendre à une économie sans mesure.
- Unity et Three.js : mêmes dimensions, références, collisions et critères visuels; tests moteur distincts, comparaison sur iPhone.
- Tableau de suivi : compléter quality.json après chaque intervention avec preuves, FPS mesurés, jetons et erreurs; null signifie non mesuré.
- CI : les tests sont exécutés sur push/PR. Le blocage de fusion nécessite une protection de branche configurée séparément.
