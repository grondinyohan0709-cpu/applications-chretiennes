// Tous les contenus que l'on peut vouloir changer : quêtes proposées, groupes prêts, titres, décors, couleurs, versets.

export const DOMAINES = {
  corps: { nom: "Corps" },
  maison: { nom: "Maison" },
  travail: { nom: "Travail et études" },
  relations: { nom: "Relations et service" },
  repos: { nom: "Repos" },
  dieu: { nom: "Avec Dieu" },
  autre: { nom: "Autre" }
};

// taille : 1 petite, 2 moyenne, 3 grande. jours : 0 = lundi. Les quêtes « dieu » ne rapportent jamais de points.
const tous = { genre: "jours", jours: [0, 1, 2, 3, 4, 5, 6] };
export const IDEES = [
  { nom: "Marcher 20 minutes", courte: "Marcher 5 minutes", domaine: "corps", taille: 2, rythme: tous },
  { nom: "Boire un verre d’eau au réveil", courte: "Boire une gorgée", domaine: "corps", taille: 1, rythme: tous },
  { nom: "Faire une séance de sport", courte: "Faire 5 minutes de mouvements", domaine: "corps", taille: 3, rythme: { genre: "semaine", fois: 2 } },
  { nom: "Faire mon lit", courte: "Tirer la couette", domaine: "maison", taille: 1, rythme: tous },
  { nom: "Ranger 10 minutes", courte: "Ranger 3 objets", domaine: "maison", taille: 2, rythme: tous },
  { nom: "Avancer 25 minutes sur une tâche importante", courte: "Ouvrir le dossier et faire 2 minutes", domaine: "travail", taille: 2, rythme: { genre: "jours", jours: [0, 1, 2, 3, 4] } },
  { nom: "Lire 10 pages", courte: "Lire une page", domaine: "travail", taille: 2, rythme: tous },
  { nom: "Prendre des nouvelles de quelqu’un", courte: "Envoyer un message", domaine: "relations", taille: 1, rythme: { genre: "semaine", fois: 2 } },
  { nom: "Rendre un service", courte: "Proposer mon aide", domaine: "relations", taille: 2, rythme: { genre: "semaine", fois: 1 } },
  { nom: "Poser le téléphone 30 minutes avant de dormir", courte: "Poser le téléphone 5 minutes avant", domaine: "repos", taille: 2, rythme: tous },
  { nom: "Lire la Bible", courte: "Lire un verset", domaine: "dieu", taille: 1, rythme: tous },
  { nom: "Prendre un temps de prière", courte: "Dire merci en une phrase", domaine: "dieu", taille: 1, rythme: tous }
];

// Groupes prêts pour « Ajouter plusieurs quêtes ». Une ligne : nom ; version courte ; effort ; rythme (tous les jours si rien n'est écrit).
export const GROUPES = [
  { nom: "Matin", visuel: "reveil", quetes: `Boire un verre d’eau au réveil ; Boire une gorgée ; petit\nFaire mon lit ; Tirer la couette ; petit\nPréparer ma journée ; Choisir une seule priorité ; petit` },
  { nom: "Soir", visuel: "lune", quetes: `Poser le téléphone 30 minutes avant de dormir ; Poser le téléphone 5 minutes avant ; moyen\nPréparer mes affaires du lendemain ; Sortir une seule chose ; petit\nNoter une gratitude ; Dire merci en une phrase ; petit` },
  { nom: "Maison", visuel: "maison", quetes: `Ranger 10 minutes ; Ranger 3 objets ; moyen\nFaire la vaisselle ; Laver une assiette ; petit\nLancer une lessive ; Remplir la machine ; moyen ; 2 fois par semaine` },
  { nom: "Études", visuel: "livre-ouvert", quetes: `Réviser 25 minutes ; Relire une page ; moyen ; en semaine\nLire 10 pages ; Lire une page ; moyen\nPréparer ma semaine ; Noter une échéance ; petit ; le dimanche` },
  { nom: "Avec Dieu", visuel: "bible", quetes: `Lire la Bible ; Lire un verset\nPrendre un temps de prière ; Dire merci en une phrase\nAller au culte ; Regarder le culte en ligne ; 1 fois par semaine` }
];
// Consigne à donner à une IA pour obtenir une liste que l'application sait lire.
export const CONSIGNE = `Aide-moi à créer une liste de petites habitudes réalistes. Pose-moi d'abord trois questions : ce que je veux améliorer, le temps dont je dispose et ce qui m'a fait abandonner avant. Attends mes réponses.
Ensuite, propose 3 à 7 habitudes. Réponds avec une habitude par ligne, sans titre, sans numéro et sans autre texte, exactement dans ce format :
Nom ; version courte pour les jours difficiles ; effort ; rythme
Nom et version courte : 60 caractères au maximum, avec un verbe d'action.
Effort : petit, moyen ou grand.
Rythme : tous les jours, en semaine, le week-end, des jours précis (lundi, jeudi) ou 3 fois par semaine.
Exemple :
Marcher 20 minutes ; Marcher 5 minutes ; moyen ; 3 fois par semaine`;

// Un titre parle des habitudes, jamais de la foi de la personne.
export const TITRES = [[1, "Premier pas"], [5, "Bonne foulée"], [10, "Souffle long"], [15, "Main ferme"], [20, "Route tracée"], [25, "Cap tenu"], [30, "Cœur à l’ouvrage"], [40, "Longue haleine"], [50, "Au long cours"]];
// n : numéro de l'image, à ne jamais changer (il est enregistré chez les utilisateurs). masque : la figurine d'origine, 1, 2 ou 3.
// Pour ajouter une étape, prendre un niveau libre : déplacer un ancien niveau retirerait une tenue déjà gagnée.
export const TENUES = [
  { n: 1, masque: 1, niveau: 1, nom: "Tunique de lin" }, { n: 4, masque: 1, niveau: 2, nom: "Tunique sauge" }, { n: 2, masque: 2, niveau: 5, nom: "Sac et bâton" },
  { n: 5, masque: 2, niveau: 8, nom: "Tunique indigo" }, { n: 3, masque: 3, niveau: 10, nom: "Manteau et lampe" }, { n: 6, masque: 3, niveau: 14, nom: "Manteau bleu nuit" },
  { n: 7, masque: 3, niveau: 18, nom: "Manteau des collines" }, { n: 8, masque: 3, niveau: 24, nom: "Manteau de terre" }, { n: 9, masque: 3, niveau: 30, nom: "Manteau doré" }
];
export const DECORS = [{ id: "matin", nom: "Matin d’or", niveau: 1 }, { id: "ciel", nom: "Ciel clair", niveau: 3 }, { id: "olivier", nom: "Oliveraie", niveau: 7 }, { id: "soir", nom: "Soir", niveau: 12 }, { id: "nuit", nom: "Nuit étoilée", niveau: 16 }];

// c : couleur visée, f : force des ombres, g : part de la lumière dorée d'origine. Sans c, on garde l'image d'origine.
export const TEINTS = {
  ivoire: { nom: "Ivoire", c: [240, 190, 156], f: .6, g: .4 }, clair: { nom: "Clair", c: [224, 165, 122], f: .65, g: .4 }, dore: { nom: "Doré", c: [204, 138, 88], f: .75, g: .4 },
  hale: { nom: "Hâlé", vue: [168, 100, 54] }, brun: { nom: "Brun", c: [142, 88, 56], f: .85, g: .35 }, ebene: { nom: "Ébène", c: [104, 64, 42], f: .85, g: .35 }
};
export const CHEVEUX = {
  noir: { nom: "Noirs", c: [46, 38, 34], f: .95, g: .35 }, brun: { nom: "Bruns", vue: [78, 48, 28] }, chatain: { nom: "Châtains", c: [120, 74, 44], f: .85, g: .35 },
  blond: { nom: "Blonds", c: [180, 134, 76], f: .75, g: .35 }, roux: { nom: "Roux", c: [158, 74, 36], f: .8, g: .35 }, gris: { nom: "Gris", c: [170, 164, 154], f: .7, g: .1 }
};

// Louis Segond 1910. « a » : première partie du verset.
export const VERSETS = {
  titre: { texte: "Car sept fois le juste tombe, et il se relève", ref: "Proverbes 24.16a" },
  retour: { texte: "S’il tombe, il n’est pas terrassé, Car l’Éternel lui prend la main.", ref: "Psaume 37.24" },
  grace: { texte: "Car c’est par la grâce que vous êtes sauvés, par le moyen de la foi. Et cela ne vient pas de vous, c’est le don de Dieu.", ref: "Éphésiens 2.8" }
};
export const DU_JOUR = [
  VERSETS.titre,
  { texte: "Celui qui est fidèle dans les moindres choses l’est aussi dans les grandes", ref: "Luc 16.10a" },
  { texte: "Ne nous lassons pas de faire le bien; car nous moissonnerons au temps convenable, si nous ne nous relâchons pas.", ref: "Galates 6.9" },
  { texte: "Les bontés de l’Éternel ne sont pas épuisées, Ses compassions ne sont pas à leur terme; Elles se renouvellent chaque matin. Oh! que ta fidélité est grande!", ref: "Lamentations 3.22-23" },
  VERSETS.retour,
  { texte: "Soit donc que vous mangiez, soit que vous buviez, soit que vous fassiez quelque autre chose, faites tout pour la gloire de Dieu.", ref: "1 Corinthiens 10.31" },
  VERSETS.grace
];
