// Contenus propres à la version 2 : domaines proposés, exemples du formulaire, obstacles, consigne pour une IA.
import { VERS_DOMAINE } from "./migration.js";
import { visuel, simple } from "./visuels.js";

// Texte Louis Segond 1910, mot pour mot.
export const PAROLES = {
  source: { texte: "Je suis le cep, vous êtes les sarments. Celui qui demeure en moi et en qui je demeure porte beaucoup de fruit, car sans moi vous ne pouvez rien faire.", ref: "Jean 15.5" },
  vivre: { texte: "Et quoi que vous fassiez, en parole ou en œuvre, faites tout au nom du Seigneur Jésus, en rendant par lui des actions de grâces à Dieu le Père.", ref: "Colossiens 3.17" },
  pierres: { texte: "Que signifient pour vous ces pierres?", ref: "Josué 4.6" }
};
export const SOUS_TITRE = "Chaque effort compte.";
// Domaine proposé pour une nouvelle habitude : d'abord quelques mots clairs du nom, puis le visuel, puis l'ancien domaine. La personne peut toujours le changer.
const PAR_MOT = [
  ["spirituel", /\b(prier|priere|prieres|bible|dieu|jesus|christ|seigneur|louange|louanges|culte|evangile|psaume|psaumes|careme|foi|cantique|cantiques)\b/],
  ["relations", /\b(enfants?|femme|mari|epouse|epoux|fils|fille|filles|parents|grands parents|freres?|soeurs?|voisins?|couple)\b/],
  ["physique", /\b(fumer|cigarettes?|alcool|zumba|danser|danse|nager|natation|escalade|foot|football|tennis|basket|judo|surf|randonnee|gainage|squats?|pompes)\b/],
  ["mental", /\b(reseaux|ecrans?|instagram|tiktok|scroller|gratitude|journal)\b/]
];
const PAR_VISUEL = { "livre-ouvert": "mental", crayon: "mental", "globe-terrestre": "mental", "note-musique": "mental", "de-a-jouer": "mental", respiration: "mental", telephone: "quotidien", lune: "quotidien", lit: "quotidien", reveil: "quotidien", "tasse-fumante": "quotidien", soleil: "quotidien", olivier: "quotidien" };
export const domainePropose = q => (q.domaine === "dieu" ? "spirituel" : PAR_MOT.find(([, m]) => m.test(simple(q.nom)))?.[0] || PAR_VISUEL[visuel(q)] || VERS_DOMAINE[q.domaine] || null);

export const EXEMPLES = {
  construire: { nom: "Marcher 20 minutes", courte: "Marcher 5 minutes", declencheur: "Après le repas de midi", raison: "Retrouver de l’énergie", objectif: "" },
  remplacer: { nom: "Moins de réseaux au réveil", courte: "Attendre 5 minutes", declencheur: "Au réveil, au lit", raison: "Commencer la journée au calme", objectif: "Pas de réseaux avant 9 h", alternative: "Boire un verre d’eau" }
};
export const OBSTACLES = [
  ["Oubli", "Accroche ton habitude à un geste que tu fais déjà : après le café, avant la douche.", "declencheur"],
  ["Fatigue", "Fais seulement la version courte aujourd’hui. Elle pose la même pierre.", "courte"],
  ["Manque de temps", "Réduis l’action à deux minutes. Tu pourras l’agrandir plus tard.", "courte"],
  ["Trop difficile", "L’étape est peut-être trop haute. Choisis plus petit ou moins souvent.", "courte"],
  ["Moins envie", "Relis pourquoi tu avais commencé. Si la raison a changé, change l’habitude.", "raison"]
];
export const CONSIGNE_V2 = `Aide-moi à créer une liste de petites habitudes réalistes. Pose-moi d'abord trois questions : ce que je veux améliorer, le temps dont je dispose et ce qui m'a fait abandonner avant. Attends mes réponses.
Ensuite, propose 3 à 7 habitudes. Réponds avec une habitude par ligne, sans titre, sans numéro et sans autre texte, exactement dans ce format :
Nom ; version courte pour les jours difficiles ; rythme
Nom et version courte : 60 caractères au maximum, avec un verbe d'action.
Rythme : tous les jours, en semaine, le week-end, des jours précis (lundi, jeudi) ou 3 fois par semaine.
Exemple :
Marcher 20 minutes ; Marcher 5 minutes ; 3 fois par semaine`;
