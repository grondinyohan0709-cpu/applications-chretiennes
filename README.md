# Applications chrétiennes

Deux applications gratuites, sans compte, qui partagent le même style (`commun/` et `DESIGN_SYSTEM.md`) : **Fruit de l'Esprit** et **Parabole**.

# Semence

La page `index.html` réunit toutes les applications. Elle s'installe sur l'écran d'accueil et prépare chaque application pour le mode hors ligne. Ouvertes depuis Semence, les applications affichent un bouton de retour.

Ajouter une application : copier un bloc `<li>` dans `index.html`, puis ajouter son dossier dans `APPLIS`, au début de `semence/accueil.js`, et son icône dans `FICHIERS`, dans `sw.js`. Icônes : voir ci-dessous. Test : `node tests/semence.mjs`.

# Icônes

Les originaux sont dans `ressources/icones` (1024 px, fond jusqu'aux bords). Après en avoir remplacé un, lancer `python3 outils/icones.py` : il prépare la favicon, l'icône d'iPhone et celles du manifeste. `become-a-disciple.png` attend la création de son application.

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
