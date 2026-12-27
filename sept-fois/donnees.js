// Tous les contenus que l'on peut vouloir changer : quêtes proposées, titres, décors, couleurs, versets.

export const DOMAINES = {
  corps: { nom: "Corps", trait: "M4 9v6M7 6.5v11M17 6.5v11M20 9v6M7 12h10" },
  maison: { nom: "Maison", trait: "M4 11.5L12 5l8 6.5M6.5 10v9h11v-9M10 19v-5h4v5" },
  travail: { nom: "Travail et études", trait: "M12 7c-2-1.6-4.6-2-8-2v12.5c3.4 0 6 .4 8 2 2-1.6 4.6-2 8-2V5c-3.4 0-6 .4-8 2zM12 7v12.5" },
  relations: { nom: "Relations et service", trait: "M12 19.5S4.5 15 4.5 9.6A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7.5 1.6c0 5.4-7.5 9.9-7.5 9.9z" },
  repos: { nom: "Repos", trait: "M19 14.5A7.5 7.5 0 1 1 10 5a6 6 0 0 0 9 9.5z" },
  dieu: { nom: "Avec Dieu", trait: "M12 4v16M7.5 9h9" },
  autre: { nom: "Autre", trait: "M12 5l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" }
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

// Un titre parle des habitudes, jamais de la foi de la personne.
export const TITRES = [[1, "Premier pas"], [5, "Bonne foulée"], [10, "Souffle long"], [15, "Main ferme"], [20, "Route tracée"]];
export const TENUES = [{ n: 1, niveau: 1, nom: "Tunique de lin" }, { n: 2, niveau: 5, nom: "Sac et bâton" }, { n: 3, niveau: 10, nom: "Manteau et lampe" }];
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
