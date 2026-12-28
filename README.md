# Applications chrétiennes

Trois applications gratuites, sans compte, qui partagent le même style (`commun/` et `DESIGN_SYSTEM.md`) : **Fruit de l'Esprit**, **Parabole** et **Sept Fois**.

# Semence

La page `index.html` réunit toutes les applications. Elle s'installe sur l'écran d'accueil et prépare chaque application pour le mode hors ligne. Ouvertes depuis Semence, les applications affichent un bouton de retour.

Ajouter une application : copier un bloc `<li>` dans `index.html`, puis ajouter son dossier dans `APPLIS`, au début de `semence/accueil.js`, et son icône dans `FICHIERS`, dans `sw.js`. Icônes : voir ci-dessous. Test : `node tests/semence.mjs`.

# Icônes

Les originaux sont dans `ressources/icones` (1024 px, fond jusqu'aux bords). Après en avoir remplacé un, lancer `python3 outils/icones.py` : il prépare la favicon, l'icône d'iPhone et celles du manifeste.

# Parabole

Jeu de déduction biblique : un seul téléphone, de 3 à 20 joueurs. Inspiré du principe des jeux à mots secrets.

| Je veux changer | Fichier |
|---|---|
| Un mot, sa description, une paire, une catégorie | `parabole/mots.js`, puis lancer `node tests/parabole-mots.mjs` |
| Les règles et les points | `parabole/jeu.js` |
| Les textes des écrans et le prompt pour les IA | `parabole/app.js` |
| Les couleurs | `parabole/style.css` |
| Les images | Remplacer le PNG dans `ressources/parabole/`, puis lancer `python3 outils/images-parabole.py` |
| L'icône | Voir « Icônes » |

Règle à garder en écrivant une description : elle ne nomme jamais l'autre mot de la paire, sinon elle la trahit. Le test le vérifie.

Tests : `node tests/parabole-regles.mjs` (6000 parties simulées), `node tests/parabole-mots.mjs French.xml` (références comparées à la Bible), `node tests/parabole-parcours.mjs` (navigateur, avec le serveur ci-dessous).

# Sept Fois

Suivi de petites habitudes, avec un personnage qui avance. Le nom vient de Proverbes 24.16 : on tombe, on se relève.

| Je veux changer | Fichier |
|---|---|
| Une quête proposée, un titre, un décor, un teint, un verset | `sept-fois/donnees.js` |
| Les points, les niveaux, la règle des 7 pierres | `sept-fois/regles.js`, puis lancer `node tests/sept-fois-regles.mjs` |
| Les textes des écrans | `sept-fois/app.js` |
| Les couleurs et les décors | `sept-fois/style.css` |
| Les idées à cocher de l'onglet Quêtes | `IDEES`, dans `sept-fois/donnees.js` |
| Les groupes prêts (Matin, Soir, etc.) et la consigne pour une IA | `GROUPES` et `CONSIGNE`, dans `sept-fois/donnees.js` |
| Le visuel choisi pour un mot (« courir » donne le chronomètre) | `MOTS`, dans `sept-fois/visuels.js` |
| Un dessin de visuel | Remplacer le PNG dans `ressources/sept-fois/visuels` en gardant son nom, puis lancer `python3 outils/visuels.py` |
| Les sept pierres du 7 | Découpées dans `ressources/icones/sept-fois.png` par `outils/pierres.py` |
| La lecture d'une liste collée | `sept-fois/liste.js` |
| Le personnage | Les originaux sont dans `ressources/sept-fois`. `outils/personnage.py` les détoure et prépare les masques de peau et de cheveux |

Règles à garder : les points ne baissent jamais à cause d'un jour manqué, il n'y a pas de série à tenir, et les quêtes « Avec Dieu » ne rapportent pas de points.

**Sept Fois 2 (en chantier)** : elle s'ouvre par `sept-fois/v2.html` (`app-v2.js`, `style-v2.css`, `donnees-v2.js`, `son.js` pour le bruit de la pierre, `tact.js` pour le choc sous le doigt), sans toucher à la version 1. Aujourd'hui et Mon profil sont faits (`acquis.js` : ce qui se débloque et quand ; `dessins.js` : médaillon et hexagone), La Source et Progression restent à faire. Aperçu avec exemples : `python3 outils/apercu.py DOSSIER sept-fois-2`. Le socle : `sept-fois/cycles.js` (une pierre par habitude et par jour, sept pierres = un cycle), `sept-fois/migration.js` (passage des données de la version 1), `sept-fois/stockage-v2.js` (clé `sept-fois:v2`, copie de la version 1, copie de sécurité). Tant qu'ils ne sont pas reliés, ils ne sont pas dans `FICHIERS` de `sept-fois/sw.js` : les y ajouter en même temps que les écrans. Tests : `node tests/sept-fois-v2.mjs --bilan` et `node tests/sept-fois-v2-navigateur.mjs` et `node tests/sept-fois-v2-ecran.mjs` (navigateur).

Tests : `node tests/sept-fois-regles.mjs French.xml` et `node tests/sept-fois-parcours.mjs` (navigateur, avec le serveur ci-dessous).

# Fruit de l'Esprit

Application gratuite, sans compte, pour découvrir et vivre les neuf qualités de Galates 5.22-23. Elle s'installe sur l'écran d'accueil et fonctionne hors ligne.

## Où modifier quoi

| Je veux changer | Fichier |
|---|---|
| Un verset, une explication, une prière, une action | `fruit-de-l-esprit/donnees.js` |
| Les textes des écrans | `fruit-de-l-esprit/app.js` |
| L'image d'un fruit | Remplacer le PNG dans `ressources/`, puis lancer `python3 outils/images.py ressources` |
| L'icône de l'application | Voir « Icônes » |
| La place d'un fruit sur l'arbre | `PLACES`, au début de `fruit-de-l-esprit/app.js` |
| Les couleurs de l'application | `fruit-de-l-esprit/style.css` |
| Les règles communes à la famille | `commun/` et `DESIGN_SYSTEM.md` |

Aucune étape de compilation : on modifie un fichier, on publie. Les utilisateurs reçoivent la nouvelle version à l'ouverture suivante.

## Publier gratuitement

Publie **tout ce dossier**, car l'application utilise aussi `commun/`. Il faut une adresse en `https` : GitHub Pages, Netlify et Cloudflare Pages en fournissent une.

GitHub Pages : dépôt public, puis Settings, Pages, « Deploy from a branch », branche `main`, dossier `/ (root)`.

Garde ensuite la même adresse : les notes sont liées à l'adresse du site. En changer les rendrait invisibles, sauf si l'utilisateur a gardé une copie.

## Essayer sur un ordinateur

    python3 -m http.server 8123

Puis ouvrir http://localhost:8123. Un double-clic sur `index.html` ne suffit pas.

## Tester

    node tests/parcours.mjs               (demande Playwright et le serveur ci-dessus)
    node tests/versets.mjs French.xml     (compare les versets, voir l'en-tête du fichier)

## Données personnelles

Tout reste dans le navigateur (`localStorage`). Aucune statistique, aucun cookie, aucun appel extérieur, et une règle de sécurité dans `index.html` bloque tout envoi vers un autre site. La copie de sauvegarde n'est pas chiffrée.

## Droits

Versets : Bible Louis Segond 1910, domaine public. Polices EB Garamond et Figtree : licence OFL.
