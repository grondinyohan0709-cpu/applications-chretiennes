# État des applications

Écrit à partir du code, des tests et de l'historique.
Ce fichier est public. « À confirmer par Yohan » marque ce qui est déduit, pas décidé.

## En bref
Mis à jour le 30/12/2026.
- **Où ça en est** : Semence, Sept Fois, Fruit de l'Esprit et Parabole sont en ligne, tests réussis.
- **En attente d'accord** : Sept Fois, la journée hors norme et le sommeil.
- **En cours** : la refonte visuelle de Fruit de l'Esprit et Parabole, en brouillon.
- **Prochaine étape** : essayer « Ma journée », « Comment c'était ? » et « Ce qui se répète » de Sept Fois sur iPhone (publiés le 30/12/2026).
- **Bloqué par** : l'avis de Yohan sur la refonte visuelle.

## Semence (la page d'accueil)
- **Fait** : en ligne. Réunit les trois applications, s'installe, prépare le mode hors ligne.
- **En cours** : rien de visible.
- **Prochaine étape** : aucune connue, à confirmer par Yohan.
- **Décisions connues** : une seule page installable pour toutes les applications.

## Sept Fois
- **Fait** : version 2 en ligne depuis le 28/12/2026 (cycles de sept pierres, personnage, 50 tenues,
  20 décors, progression, bilan annuel, copie des données). Elle reprend les données de la version 1.
- **Publié le 30/12/2026, avec l'accord de Yohan** : « Mettre en pratique » est retiré, et
  « Comment c'était ? » apparaît sous chaque habitude cochée, avec l'évolution dans Progression.
- **Publié ensuite, avec l'accord de Yohan** : énergie et humeur se notent une fois par jour dans
  « Ma journée » ; « Comment c'était ? » ne parle plus que de l'habitude (difficile, moyen, facile) ;
  dans Progression, une courbe par habitude. Les réponses déjà notées en ligne sont reprises.
- **Prochaine étape** : l'essayer sur un vrai iPhone.
- **Publié aussi, avec l'accord de Yohan** : « Ce qui se répète », dans la fiche de chaque habitude,
  croise l'énergie ou l'humeur du jour (de bas en haut) avec la difficulté (de gauche à droite), axes croisés au centre. Aucune phrase
  avant dix jours comparés.
- **Prêt, pas en ligne** (branche `sept-fois-2`) : le sommeil dans « Ma journée » et dans « Ce qui se
  répète » ; la journée hors norme (très bas, très haut), qui ouvre l'aide (3114, 112, personne de
  confiance) et replie les habitudes ce jour-là. L'application ne pose aucun diagnostic.
- **Décisions connues** : rien ne baisse à cause d'un jour manqué ; pas de série à tenir ;
  la vie spirituelle n'a pas de niveau ; les fichiers de la version 1 restent le temps que
  chaque téléphone se mette à jour.
- **À trancher** : la branche `sept-fois-tenues` (27/12/2026 : six tenues, semaine type) semble
  remplacée par la version 2. À confirmer par Yohan avant de l'écarter.

## Fruit de l'Esprit
- **Fait** : en ligne. Neuf étapes, arbre à toucher, versets, prières, actions, carnet.
- **En cours** : une refonte visuelle « premium », proposée le 27/12/2026 en brouillon
  (demande de fusion n° 1, branche `design/premium-fruit-parabole`, partagée avec Parabole).
- **Prochaine étape** : la regarder sur iPhone, puis la garder ou l'abandonner. À confirmer par Yohan.
- **Décisions connues** : un seul arbre, car Galates parle du fruit au singulier ; images de la
  collection Premium.

## Parabole
- **Fait** : en ligne. 221 paires de mots, trois niveaux, packs personnels, classement,
  illustrations refaites le 27/12/2026.
- **En cours** : la même refonte visuelle en brouillon que Fruit de l'Esprit.
- **Prochaine étape** : la même que Fruit de l'Esprit. À confirmer par Yohan.
- **Décisions connues** : un seul téléphone pour tous ; un classement est permis, car c'est un jeu ;
  une description ne nomme jamais l'autre mot de la paire.

## Pour toute la famille
- **À trancher** : quatre dossiers de démonstration (`preview-premium`, `preview-premium-v2`,
  `preview-visuels`, `preview-visuels-v2`) sont en ligne avec le site. Les garder ou les retirer ?
  À confirmer par Yohan.

## Tests, le 30/12/2026
Lancés sur la version publiée ce jour-là, sur le Mac de Yohan, avec Chrome.

| Application | Résultat |
|---|---|
| Semence | Réussi |
| Fruit de l'Esprit | Réussi, versets compris |
| Parabole | Réussi : 6000 parties simulées, 221 paires et références contrôlées |
| Sept Fois | Réussi. Deux tests d'écran ont échoué une fois quand le Mac était chargé, puis réussi à la relance |

Rien n'a été essayé sur un vrai iPhone.
