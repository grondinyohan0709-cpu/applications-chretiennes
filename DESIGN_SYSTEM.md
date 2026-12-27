# Système de design commun

Pour toute la famille d'applications chrétiennes. Fichiers réutilisables : `commun/tokens.css` (variables) et `commun/composants.css` (composants).

## 1. L'idée centrale

**Du blanc, de l'or, et un seul beau sujet dans la lumière.** Chaque écran montre une image très détaillée sur un fond blanc réchauffé. Le luxe vient du vide et de la lumière, pas des ornements.

Chaque application choisit une seule famille d'images tirée de la nature ou de la Bible, et ces images servent à naviguer. Pour Fruit de l'Esprit : un arbre porte neuf fruits, on touche un fruit pour ouvrir sa fiche. Un seul arbre, car Galates parle du fruit au singulier.

Avant d'ajouter un élément, pose la question : « Qu'est-ce qu'il aide à comprendre ou à faire ? » Sans réponse, on l'enlève.

## 2. Ce qui rend la famille reconnaissable

| Toujours identique | Propre à chaque application |
|---|---|
| Fond blanc, or, encre chaude | `--teinte`, la couleur de la lueur en haut à droite |
| EB Garamond et Figtree | La famille d'images |
| Le sujet net devant, son écho géant et fondu derrière | Les sujets eux-mêmes |
| Icône : un sujet en relief, ivoire de préférence, sur fond doré | L'objet choisi |
| Les trois voix (section 4) | Le contenu |

## 3. Couleurs et supports

**Le blanc domine, l'or guide le regard.** Une lueur dorée vient du coin haut droit, à peine teintée par la couleur du sujet.

- **La page** (`--lait`, puis `--blanc`) : le fond de tous les écrans.
- **La feuille** (classe `.feuille`) : blanc pur, coins hauts arrondis, ombre dorée légère, pour lire longtemps, choisir et écrire.
- **Le tableau** (classe `.scene`, accueil seulement) : le seul endroit qui peut être sombre, car il raconte un passage. Dans Fruit de l'Esprit, l'olivier passe de la nuit au plein jour, à mesure que les étapes se terminent (variable `--clarte`, de 0 à 1). Le texte n'est jamais posé dessus.

**Composition d'un écran, de haut en bas :** le sujet net, assez petit pour respirer ; son écho géant à droite, qui descend derrière le titre ; les points à gauche ; le titre en capitales ; une phrase courte et discrète ; deux vignettes décalées en hauteur, avec leur pastille ronde. Un décor porte toujours `pointer-events: none`.

| Variable | Valeur | Usage |
|---|---|---|
| `--blanc`, `--lait` | #FFFFFF, #FFFBF2 | Surfaces, fond des pages |
| `--or-metal` | dégradé #F0DBA9, #D2AE6C, #BC9554 | Bouton principal, partout |
| `--or` | #C5A46D | Traits, contours |
| `--or-texte` | #7A5A1E | Étiquettes et références, seul or lisible en texte sur blanc |
| `--encre` | #2B2620 | Titres |
| `--alerte` | #9A3B2A | Suppression définitive uniquement |

Un composant n'utilise que les variables `--c-...` (titre, texte, trait, surface).

## 4. Les trois voix

Le lecteur doit toujours savoir qui parle. C'est une règle théologique autant que graphique.

| Voix | Apparence | Étiquette |
|---|---|---|
| **La Bible** | Garamond droit, grand, entre guillemets, référence dorée | « Texte biblique » |
| **L'explication** | Figtree, taille courante | « Explication » |
| **La prière proposée** | Garamond italique | « Proposition de prière » |

Une explication n'est jamais mise en forme comme un verset. Une prière n'est jamais présentée comme une parole de Dieu.

## 5. Typographie

- **EB Garamond** (titres, versets) : dessinée d'après les caractères de Claude Garamont, au XVIe siècle, l'époque des premières Bibles imprimées en français.
- **Figtree** (textes, boutons) : ronde, claire, très lisible en petit.
- Texte courant à 17 px, rien sous 13 px, sauf dans un dessin réduit dont le texte n'est pas utile.
- Pas de texte tout en majuscules. Graisse 500 pour les titres, 600 pour les boutons.

Les polices sont dans `commun/polices` (licence libre OFL). Aucun appel à un service extérieur.

## 6. Composants

- **Bouton principal** `.bouton` : doré, un seul par écran, un verbe d'action, 54 px de haut. Version courte : `.court`.
- **Bouton second** `.bouton.second` : contour doré seul. **Lien d'action** `.lien` : texte souligné d'or.
- **Carte** `.carte` : seulement pour ce que l'on peut saisir (une note, un choix, une action). Un paragraphe n'a pas besoin de carte.
- **Menu** `.onglets` : en bas, trois entrées au maximum. Il disparaît pendant une étape guidée.
- **Icônes** : trait de 1,6 px, bouts ronds, grille de 24 px. Jamais d'émoji.
- **Fenêtre** `dialog` : pour écrire ou confirmer une suppression.
- **Espacements** : `--e1` à `--e8`, multiples de 4. Marge latérale de 24 px. Arrondis : 14 px (boutons), 20 px (cartes), 28 px (feuille).

## 7. Images

- Réalistes, détourées, sans texte ni décor. Jamais de photo de banque d'images avec des mains ou des visages.
- **Même lumière de studio partout** : grande source chaude en haut à droite, liseré doré à gauche, ombre douce.
- Chaque sujet existe en grand (vedette et écho) et en 384 px (arbre et vignettes), en WebP transparent. On ne déforme jamais, on réduit seulement le vide autour.
- Une illustration dont la taille dépend de l'écran se règle en `svh`, jamais en `dvh` : sinon elle grossit et rétrécit quand la barre de Safari se replie pendant le défilement.
- **Les 48 visuels de Sept Fois** (`sept-fois/images/visuels`) remplacent les emojis : bronze doré, touches d'ivoire, une couleur au plus. 48 px sur une quête, 44 px dans la grille. Toujours accompagnés d'un nom écrit.
- Les images officielles de Fruit de l'Esprit sont dans `ressources/` : la collection Premium, neuf fruits et un olivier assorti. `outils/images.py` les prépare pour l'application.
- Sur une image qui sert à naviguer, chaque sujet porte son nom en texte et une zone tactile d'au moins 44 px.
- Les icônes sont préparées par `outils/icones.py` à partir de `ressources/icones`.
- Quand une image s'inspire d'un passage, on donne la référence et on précise que l'association est un choix pédagogique.

## 8. Mouvement

Lent et rare : le sujet glisse et s'éclaire en 1 seconde, la lueur change de couleur en 0,9 seconde. Pas de confettis, pas de vibration. Sur une image qui sert à naviguer, une brise passe d'un sujet à l'autre pour montrer qu'on peut toucher, et une étiquette dorée désigne le prochain pas. Un seul état se voit, « parcouru » : un liseré doré autour du fruit et sa branche éclairée. Il peut toujours être remis à zéro, sans perdre les notes. Le réglage « Réduire les animations » du téléphone est respecté.

## 9. Ton

- On tutoie, avec des phrases courtes et un exemple concret.
- Aucune série de jours, aucun « tu es en retard ». Aucun score dans une application de vie spirituelle ; un jeu entre amis comme Parabole peut avoir un classement.
- À chaque invitation à agir, une phrase de grâce pour ceux qui n'y arrivent pas.
- Les limites sont dites clairement : une application ne remplace ni l'Église, ni un professionnel de santé.
- Pas de tiret long dans les textes.

## 10. Logo d'une nouvelle application

1. Carré doré (dégradé #F3D995, #CB9A45, #A87A2E) avec une lueur derrière le sujet, sans arrondi (l'iPhone l'ajoute).
2. Un seul sujet, tiré de l'image principale de l'application. Pour Fruit de l'Esprit : l'olivier en porcelaine ivoire. Pour Parabole : le sceau de cire rouge. Pour Sept Fois : un 7 bâti de sept pierres.
3. Lisible à 60 px. Aucun texte.

## 11. Démarrer une nouvelle application

1. Copier le dossier `fruit-de-l-esprit` sous un nouveau nom.
2. Remplacer `donnees.js` (textes et `teinte` de chaque sujet).
3. Remplacer le dossier `images`, en gardant les deux tailles.
4. Changer la clé `CLE` et le nom d'application dans `stockage.js`, et `CACHE` dans `sw.js`. Sinon, deux applications partageraient leurs données.
5. Changer le nom et les icônes dans `manifest.webmanifest` et `index.html`.

## 12. Personnalité de Parabole

- Parchemin, or et cire. Le rouge de la cire (`--cire`) est réservé au secret et au vote.
- L'écran est sombre seulement quand le sceau est fermé : le secret dans l'ombre, le mot dans la lumière.
- Un mot secret n'est jamais affiché sans un geste volontaire, et se referme si l'on quitte l'application.
