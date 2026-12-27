# Fruit de l'Esprit

Application gratuite, sans compte, pour découvrir et vivre les neuf qualités de Galates 5.22-23. Elle s'installe sur l'écran d'accueil et fonctionne hors ligne.

## Où modifier quoi

| Je veux changer | Fichier |
|---|---|
| Un verset, une explication, une prière, une action | `fruit-de-l-esprit/donnees.js` |
| Les textes des écrans | `fruit-de-l-esprit/app.js` |
| L'image d'un fruit | Remplacer le PNG dans `ressources/`, puis lancer `python3 outils/images.py ressources` |
| L'icône de l'application | Lancer `node outils/icone.mjs` |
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
