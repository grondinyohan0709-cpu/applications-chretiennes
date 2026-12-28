// Ce qui se débloque en avançant : tenues, décors, distinctions. Tout s'ajoute, rien ne se retire jamais, même si une pierre est ensuite annulée.
import { cyclesDe } from "./cycles.js";
import { dateDe } from "./regles.js";
import { EQUIPEMENTS, LIEUX, PAR_ID } from "./collections.js";
// Un décor gagné avec la version 1 donne droit au nouveau décor du même nom, même si le total de cycles est encore plus bas.
const DECOR_V1 = { matin: LIEUX[1].id, ciel: LIEUX[2].id, olivier: LIEUX[4].id, soir: LIEUX[7].id, nuit: LIEUX[11].id };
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

export const ORIGINE = "origine"; // une des trois tenues d'avant, avec son teint et ses cheveux
export const aDroit = (d, id) => Object.hasOwn(d.droits.collection, id);
// Ce qui est vraiment porté. Un choix inconnu ou jamais gagné retombe sur le premier de la collection, sans effacer le choix enregistré.
export const tenuePortee = d => (d.perso.apparence === ORIGINE ? null : aDroit(d, d.perso.apparence) && PAR_ID[d.perso.apparence] || EQUIPEMENTS[0]);
export const lieuChoisi = d => aDroit(d, d.perso.lieu) && PAR_ID[d.perso.lieu] || LIEUX[0];
export const prochain = (d, G) => G.find(x => !aDroit(d, x.id)) || null;

// Ajoute à d ce qui vient d'être gagné et rend le nombre de nouveautés. Refaire l'appel ne change rien.
export function accorder(d, auj) {
  const L = clos(d), cycles = L.length, C = d.droits.collection; let neuf = 0;
  // La date gardée est celle du cycle qui a donné le droit. Un droit venu de la version 1 n'a pas de date connue : on n'en invente pas.
  for (const x of [...EQUIPEMENTS, ...LIEUX]) if (cycles >= x.seuil && !Object.hasOwn(C, x.id)) { C[x.id] = x.seuil ? L[x.seuil - 1].jour : null; if (x.seuil) d.droits.aVoir.push(x.id); neuf++; }
  if (d.ancien) for (const t of d.droits.decors) if (DECOR_V1[t] && !Object.hasOwn(C, DECOR_V1[t])) { C[DECOR_V1[t]] = null; neuf++; }
  // Au tout premier passage : on garde l'apparence que la personne avait choisie. Sinon, la plus récente. Ensuite, plus rien ne change tout seul.
  const p = d.perso, dernier = G => G.filter(x => Object.hasOwn(C, x.id)).pop().id;
  if (!p.apparence) { p.apparence = p.tenue || p.teint !== "hale" || p.cheveux !== "brun" ? ORIGINE : dernier(EQUIPEMENTS); neuf++; }
  if (!p.lieu) { const v = DECOR_V1[p.decor]; p.lieu = Object.hasOwn(C, v) ? v : dernier(LIEUX); neuf++; }
  for (const x of DISTINCTIONS) if (!d.distinctions.some(y => y.id === x.id)) { const r = x.trouver(d, auj); if (r) { d.distinctions.push({ id: x.id, jour: r[0], preuves: [r[1]] }); neuf++; } }
  for (const r of d.recompenses) if (r.etat === "prevue" && r.jalon && cycles >= r.jalon) { r.etat = "acquise"; neuf++; }
  return neuf;
}
