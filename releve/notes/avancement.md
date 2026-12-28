# Relevé des façades (déc. 2026) — où j'en suis

Méthode : Street View (cloud browser, fenêtre 1400×720), URL
https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=LAT,LON&heading=H&pitch=10&fov=72
— cam = facades.json[id].cam ; heading 67 (côté est, lat<0) ou 247 (côté ouest) pour sortir du panneau de gauche.
Les données vont dans /home/claude/monk/js/facades.js (FACADES[id]), le rendu dans ville.js (facadeReelle, ELEMENTS).
x en fraction de la façade vue de la rue (gauche→droite ; côté est : gauche = nord ; côté ouest : gauche = sud).
Photos gardées dans /home/claude/releve/sv/.

Fait (relevé + écrit) :
- 1046866438 5831 (Centre éducatif Monk)
- 1046866437 5836 Proximed
- 1046866436 + 1046866435 : 5902-5916 (une seule bâtisse, dépanneur au coin, librairie avec OUVERT)
- 1046866427 + 426 (6016-6024 pilastres orange), 1046866425 Candylabs, 547329999 Chez Ping, 547330002 Dollarium,
  1046879950 Boom J's, 547330017 (pierre + pignons)
- ouest : 1046889127 Verbe de Vie, 1046889128 (placardé), 1046886056 (coin SO JH, À LOUER), 1046886055 Instacrispy,
  1046886054 La Petite Pause + Linda T, 1046886051 + 052 (Spooks & Spanks + dépanneur), 1046886050 (galerie blanche), 1046886049 Eurofishing

Trottoirs : avancées mesurées devant le Green Stop (305.2→coin, plate-bande 306.4-320.8, 2 jeunes arbres, banc de métal)
pis devant le Subway (coin→357.8). SAILLIES dans ville.js. Enseigne « SUBWAY » lettres simples (pas de logo).

À faire : le reste des façades (liste dans facades.json), les spéciaux à vérifier (fenêtres génériques : école, moderne,
caserne, greenstop, moods, singh, subway, silvana, église, café, tourelle, escalier), les FEN (contenu générique à remplacer),
maisons autour du parc Garneau + monument, tests, README, publication, UNE poussée GitHub.
