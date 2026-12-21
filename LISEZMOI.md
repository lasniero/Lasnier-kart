# Lasnier Kart · Boulevard Monk

Course de kart en 3D (Three.js) sur le vrai boulevard Monk, à Ville-Émard : départ coin Jacques-Hertel, arrivée au parc Garneau, environ 500 m.

## Jouer

- **Sur iPhone** : ouvre `index.html` dans Safari (une fois le projet hébergé, voir plus bas). Couché ou debout, les deux marchent.
- **Boutons** : ◀ ▶ en bas à gauche, **Gaz** et **Frein** en bas à droite. Tu peux glisser le pouce d'une flèche à l'autre sans lever. Le frein, tenu une fois arrêté, te fait reculer.
- Pas de clavier, c'est voulu.
- ↻ en haut à droite recommence la course, 🔈 coupe le son (le bouton « silence » de l'iPhone coupe le son aussi).
- Passé l'église, le camion échelle de la caserne 33 sort avec la sirène pis remonte vers Jacques-Hertel. Reste dans ta voie!

## Plein écran

- **iPhone** : Safari laisse pas une page web cacher ses barres. Pour un vrai plein écran : héberge le dossier (voir plus bas), ouvre l'adresse dans Safari, **Partager → Sur l'écran d'accueil**. Le jeu s'ouvre ensuite comme une app, sans barres, couché.
- **iPad, Android, ordi** : le bouton aux quatre coins, en haut à droite, met le jeu en plein écran (il s'essaie tout seul quand tu pèses sur « Envoye, roule! » sur un écran tactile).
- Le jeu se redimensionne tout seul quand tu tournes le téléphone.

## Lancer le projet

Le jeu a besoin d'internet : Three.js r128 vient de cdnjs (avec deux autres adresses si celle-là plante) pis la police Lilita One vient de Google Fonts.

- **Sur un ordi** : double-clic sur `index.html`, ça s'ouvre dans le navigateur.
- **Pour l'avoir sur ton iPhone pis le partager** : mets le dossier au complet sur un hébergeur gratuit, par exemple Netlify Drop (tu glisses le dossier dans la page), GitHub Pages ou Cloudflare Pages. Ouvre l'adresse dans Safari.

## Ce qu'il y a dedans

| Fichier | Rôle |
|---|---|
| `index.html` | La page, les écrans, les boutons tactiles, le chargement |
| `js/carte.js` | Les données OpenStreetMap converties en mètres : rues, ruelles, 255 bâtiments, arbres, lampadaires, arrêts… |
| `js/outils.js` | Petites fonctions de géométrie (le tracé de la rue, la fabrication des formes) |
| `js/textures.js` | Toutes les textures dessinées au code : brique, asphalte, vitrines, enseignes |
| `js/ville.js` | La rue au complet : bâtiments en style cartoon, l'église, le Green Stop pis son graffiti, le Singh Horton, le parc, le mobilier |
| `js/kart.js` | Le kart, sa physique (accélération, freinage, inertie) pis les collisions |
| `js/autobus.js` | L'autobus électrique de la 36 |
| `js/pompiers.js` | Le camion échelle de la caserne 33 : la porte qui monte, la sortie, la sirène pis les gyrophares |
| `js/pietons.js` | Le monde sur les trottoirs |
| `js/effets.js` | Cônes orange, poussière, confettis |
| `js/son.js` | Moteur, klaxon, cloche pis le p'tit reel, tout généré en direct |
| `js/jeu.js` | La course : caméra, chrono, déroulement, plein écran |
| `manifest.json`, `icone-180.png`, `icone-512.png` | Pour l'installer sur l'écran d'accueil |

Pour changer la vitesse ou la tenue de route : `REGL` en haut de la physique dans `js/kart.js` (`vmax` est en mètres par seconde).

## Les données

- Rues, bâtiments, arbres et mobilier : © les contributeurs d'OpenStreetMap, licence ODbL (openstreetmap.org/copyright). Les formes au sol des bâtiments sont les vraies.
- OSM a pas la hauteur de ces bâtiments : le nombre d'étages pis les couleurs ont été estimés à l'œil à partir de photos de la rue.
- Le restaurant s'appelle **Green Stop** dans la vraie vie (6150, boul. Monk), c'est ce nom-là qui est dans le jeu.
- Les commerces sans nom dans OSM ont des noms génériques inventés.
- Le « Singh Horton » reprend juste le nom pis les couleurs rouge et brun, pour rire ; aucun vrai logo.
- La caisse reprend l'architecture de la vraie bâtisse (couronne de métal, bloc de béton cannelé, pilier de pierre, mur-rideau vert) avec des enseignes vertes génériques : pas de logo ni de nom de marque. Même affaire pour les vélos BIXI pis le camion de pompier.
- Les ruelles ont leur trottoir abaissé, leurs bacs (récup, compost, vidanges) pis leurs poteaux de bois ; le coin De Biencourt a ses avancées de trottoir plantées de graminées, sa rue de pavés pis sa petite place gazonnée.
