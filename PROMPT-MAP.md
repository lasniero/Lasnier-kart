# Lasnier Kart — Prompt principal

Lire ce fichier à chaque intervention. Les 28 modules ci-dessous conservent intégralement les règles approuvées. Lire uniquement les modules applicables, en suivant leurs renvois. La présente règle de lecture sélective remplace uniquement l’ancienne obligation de lire tout le prompt avant chaque tâche. Aucune autre directive n’est annulée. En cas de doute, charger les modules supplémentaires concernés.

## Obligations universelles
Respecter la réalité documentée, les dimensions validées, les règles d’approbation d’Éric et la qualité visuelle. Ne rien inventer. Ne pas sacrifier la fidélité pour les FPS. Préserver le comportement du jeu. Avant toute intervention, consulter Slack #kart; pour toute modification, tester, publier sur main, vérifier et rendre compte dans Slack et la conversation. Ne jamais prétendre avoir effectué un contrôle non réalisé. Toute nouvelle règle exige l’approbation explicite d’Éric.

Lire systématiquement les modules 02, 21 et 22. Pour toute modification de la map, lire aussi 03, 18 et 20; pour toute modification du rendu ou du moteur, lire 16 et 19. Charger les modules suivants selon la tâche :

- Architecture : 07–10, 11, 27, 28; collisions 14 si accès ou géométrie.
- Arbres et végétation : 12, 28; parcs 24.
- Voirie : 04–06, 13–15, 25–26.
- Mobilier et commerces : 11, 13, 17, 24–26.
- Graphisme : 08, 12, 16, 19, 28.
- Nouvelle rue : tous les modules applicables à ses éléments; exemples 23 si utiles.
- Contexte général : 01. Toute tâche transversale cumule les modules concernés.

## Index
- [1 À quoi sert ce prompt](prompts/01-objet.md)
- [2 La règle d’or : rien d’inventé](prompts/02-regle-or.md)
- [3 Les sources](prompts/03-sources.md)
- [4 La rue pis les trottoirs](prompts/04-voirie.md)
- [5 La peinture à terre](prompts/05-peinture.md)
- [6 Les craques pis les trous](prompts/06-craques.md)
- [7 Les bâtisses](prompts/07-batisses.md)
- [8 Les façades : portes, fenêtres, entrées, vitrines](prompts/08-facades.md)
- [9 Les bâtisses : les standards](prompts/09-standards.md)
- [10 Du premier coup : la méthode](prompts/10-methode.md)
- [11 Les enseignes pis les lettres](prompts/11-enseignes.md)
- [12 Les arbres pis la végétation](prompts/12-arbres.md)
- [13 Le mobilier urbain pis la signalisation](prompts/13-mobilier.md)
- [14 Collisions physiques obligatoires](prompts/14-collisions.md)
- [15 La course pis le trafic](prompts/15-course.md)
- [16 L’échelle pis la technique](prompts/16-technique.md)
- [17 Le légal (pour vendre)](prompts/17-legal.md)
- [18 La vérification avant de dire que c’est fini](prompts/18-verification.md)
- [19 Performance et prévention des limitations FPS](prompts/19-fps.md)
- [20 Contrôle obligatoire avant validation](prompts/20-controle.md)
- [21 À chaque problème, prévenir sa répétition](prompts/21-regression.md)
- [22 La façon de travailler avec Éric](prompts/22-travail.md)
- [23 Exemples du boulevard Monk](prompts/23-exemples.md)
- [24 Parcs, passages et abribus](prompts/24-parcs.md)
- [25 Stationnement payant](prompts/25-stationnement.md)
- [26 Signalisation de rue](prompts/26-signalisation.md)
- [27 Contrôle indépendant des escaliers](prompts/27-escaliers.md)
- [28 Fidélité obligatoire des façades et des arbres](prompts/28-fidelite.md)

L’archive `prompts/original.md` est réservée à l’audit, pas à la lecture courante. Les renvois aux anciens titres désignent les modules de même titre. En cas de contradiction substantielle, demander à Éric avant de modifier.

## Sécurité de sélection
Lire [le protocole obligatoire](prompts/protocole.md). Utiliser `node prompts/select.cjs` avec toutes les catégories applicables; en cas de doute, sans argument. Les dépendances du sélecteur complètent les règles ci-dessus, sans les réduire.

Consulter [le suivi qualité](prompts/qualite.md) et vérifier les chemins modifiés avec `node prompts/guard.cjs <fichiers>` avant publication.

Registre permanent : `prompts/rules.json` (conserver les identifiants lors des éditions). Tableau de suivi : `node prompts/dashboard.cjs`. Contrôle du registre : `node prompts/rule-check.cjs`.
