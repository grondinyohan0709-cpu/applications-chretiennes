// Sept Fois 2.0, les règles : une action = une pierre dans le cycle de SON habitude, sept pierres = un cycle, un cycle = un point d'expérience.
// Rien n'est compté à part : tout se recalcule depuis les faits enregistrés. Aucun affichage ici, tests dans tests/sept-fois-v2.mjs.
import { joursValides } from "./regles.js";

export const PIERRES = 7;
export const SEUILS = [1, 3, 7, 14, 28, 52, 104];
export const TITRES_RPG = ["Départ", "Apprenti", "Marcheur", "Explorateur", "Persévérant", "Aguerri", "Bâtisseur", "Pionnier"];
export const DOMAINES_RPG = [
  { id: "spirituel", nom: "Pratiques spirituelles" }, { id: "physique", nom: "Physique" }, { id: "relations", nom: "Relations" },
  { id: "travail", nom: "Travail et projets" }, { id: "quotidien", nom: "Quotidien" }, { id: "mental", nom: "Mental et apprentissage" }
]; // l'ordre du radar, dans le sens des aiguilles d'une montre
export const domaineConnu = x => DOMAINES_RPG.some(d => d.id === x);

export function niveauRpg(cycles) {
  const n = SEUILS.filter(x => cycles >= x).length, suivant = SEUILS[n] ?? null;
  return { n, titre: TITRES_RPG[n], cycles, suivant, reste: suivant === null ? 0 : suivant - cycles };
}
export const idFait = (habitude, jour) => `${habitude}.${jour}`;

// Tous les faits d'une habitude, dans l'ordre des dates.
export const faitsDe = (faits, habitude) => Object.keys(faits).filter(j => joursValides(j) && Object.hasOwn(faits[j], habitude)).sort().map(jour => ({ id: idFait(habitude, jour), habitude, jour, ...faits[jour][habitude] }));

// Un cycle garde le domaine de sa première pierre : changer une habitude de domaine ne vaut donc que pour le cycle suivant.
export function cyclesDe(faits, habitude) {
  const L = faitsDe(faits, habitude), n = Math.floor(L.length / PIERRES);
  const cycles = Array.from({ length: n }, (_, i) => { const lot = L.slice(i * PIERRES, (i + 1) * PIERRES); return { id: `${habitude}.c${i + 1}`, habitude, domaine: lot[0].domaine ?? null, faits: lot.map(f => f.id), cloture: lot[PIERRES - 1].jour }; });
  return { actions: L.length, cycles, pierres: L.length % PIERRES, enCours: L.slice(n * PIERRES) };
}
export function profil(d) {
  const habitudes = d.habitudes.map(h => ({ habitude: h, ...cyclesDe(d.faits, h.id) })), tous = habitudes.flatMap(x => x.cycles);
  const domaines = DOMAINES_RPG.map(x => ({ ...x, nom: d.domaines?.[x.id] || x.nom, ...niveauDomaine(tous, x.id) }));
  return { habitudes, general: niveauRpg(tous.length), domaines, aClasser: tous.filter(c => !c.domaine).length };
}
const niveauDomaine = (tous, id) => { const { n, titre, cycles, suivant, reste } = niveauRpg(tous.filter(c => c.domaine === id).length); return { n, titre, cycles, suivant, reste }; };

// Bilan d'une année : les actions de l'année, et les cycles dont la septième pierre a été posée cette année-là.
export function bilanAnnuel(d, annee) {
  const dans = j => j.startsWith(`${annee}-`);
  const habitudes = profil(d).habitudes.map(x => ({ id: x.habitude.id, nom: x.habitude.nom, actions: faitsDe(d.faits, x.habitude.id).filter(f => dans(f.jour)).length, cycles: x.cycles.filter(c => dans(c.cloture)).length, pierres: x.pierres }));
  return { annee, habitudes, actions: habitudes.reduce((t, x) => t + x.actions, 0), cycles: habitudes.reduce((t, x) => t + x.cycles, 0) };
}
