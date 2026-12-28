// Ce qui se débloque en avançant : tenues, décors, distinctions. Tout s'ajoute, rien ne se retire jamais, même si une pierre est ensuite annulée.
import { cyclesDe, niveauRpg } from "./cycles.js";
import { dateDe } from "./regles.js";
// Niveau général où chaque apparence arrive. Réglages de départ, à ajuster après essai.
export const TENUE_AU = { 1: 0, 2: 2, 3: 4 };
export const DECOR_AU = { matin: 0, ciel: 1, olivier: 3, soir: 5, nuit: 6 };
const PAUSE = 7; // jours sans pierre à partir desquels un retour compte comme un relèvement

const jours = d => Object.keys(d.faits).filter(j => Object.keys(d.faits[j]).length).sort();
const clos = d => d.habitudes.flatMap(h => cyclesDe(d.faits, h.id).cycles.map((c, i) => ({ jour: c.cloture, rang: i + 1, nom: h.nom }))).sort((a, b) => (a.jour < b.jour ? -1 : a.jour > b.jour ? 1 : 0));
// Chaque distinction a sa médaille : images/medailles/<id>.webp, sculptée par outils/medailles.py. sens : ce qu'elle raconte.
// trouver : rend [jour, preuve] quand c'est acquis, sinon rien.
export const DISTINCTIONS = [
  { id: "premier-pas", nom: "Premier pas", quoi: "Poser ta première pierre", sens: "Le plus dur, c’est souvent de commencer.", trouver: d => { const [j] = jours(d); return j && [j, Object.values(d.faits[j])[0].nom]; } },
  { id: "sept-fois", nom: "Sept Fois", quoi: "Terminer un premier cycle", sens: "Sept gestes, posés l’un sur l’autre. C’est solide.", trouver: d => { const [c] = clos(d); return c && [c.jour, c.nom]; } },
  { id: "relevement", nom: "Le Relèvement", quoi: "Reprendre après une semaine de pause ou plus", sens: "S’arrêter arrive à tout le monde. Tu t’es relevé, et ça compte.", trouver: d => { const L = jours(d), i = L.findIndex((j, k) => k && Math.round((dateDe(j) - dateDe(L[k - 1])) / 864e5) > PAUSE); return i > 0 && [L[i], "De retour"]; } },
  { id: "perseverance", nom: "Persévérance", quoi: "Terminer sept cycles de la même habitude", sens: "Un olivier pousse lentement. Ses racines, elles, tiennent.", trouver: d => { const c = clos(d).find(x => x.rang === 7); return c && [c.jour, c.nom]; } },
  { id: "autonomie", nom: "Autonomie", quoi: "Ranger une habitude dans tes acquis", sens: "Tu as la clé : ce geste fait partie de toi.", trouver: (d, auj) => { const h = d.habitudes.find(x => x.statut === "acquise"); return h && [auj, h.nom]; } },
  { id: "memoire", nom: "Mémoire", quoi: "Agir pendant cent jours, à ton rythme", sens: "Cent jours écrits. Rien ne peut les effacer.", trouver: d => { const L = jours(d); return L.length >= 100 && [L[99], "Cent jours"]; } }
];

// Ajoute à d ce qui vient d'être gagné et rend le nombre de nouveautés. Refaire l'appel ne change rien.
export function accorder(d, auj) {
  const { n, cycles } = niveauRpg(clos(d).length); let neuf = 0;
  for (const [t, au] of Object.entries(TENUE_AU)) if (n >= au && !d.droits.tenues.includes(+t)) { d.droits.tenues.push(+t); neuf++; }
  for (const [t, au] of Object.entries(DECOR_AU)) if (n >= au && !d.droits.decors.includes(t)) { d.droits.decors.push(t); neuf++; }
  for (const x of DISTINCTIONS) if (!d.distinctions.some(y => y.id === x.id)) { const r = x.trouver(d, auj); if (r) { d.distinctions.push({ id: x.id, jour: r[0], preuves: [r[1]] }); neuf++; } }
  for (const r of d.recompenses) if (r.etat === "prevue" && r.jalon && cycles >= r.jalon) { r.etat = "acquise"; neuf++; }
  return neuf;
}
