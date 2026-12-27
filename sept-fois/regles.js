// Les règles : points, niveaux, jours, pierres du 7. Aucun affichage ici, tout est testé dans tests/sept-fois-regles.mjs.
export const POINTS = { 1: 5, 2: 10, 3: 20 };     // petite, moyenne, grande quête
export const COURTE = { 1: 5, 2: 5, 3: 10 };      // version courte : presque rien vaut toujours mieux que rien
export const MAX_PAR_JOUR = 5;                    // au-delà, une quête se coche mais ne rapporte plus : pas de course
export const NIVEAU_MAX = 99;

/* Jours : toujours l'heure de l'appareil, jamais UTC */
const deux = n => String(n).padStart(2, "0");
export const cleJour = d => `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
export const dateDe = cle => { const [a, m, j] = cle.split("-").map(Number); return new Date(a, m - 1, j, 12); };
export const decaler = (cle, n) => { const d = dateDe(cle); d.setDate(d.getDate() + n); return cleJour(d); };
export const jourSemaine = cle => (dateDe(cle).getDay() + 6) % 7; // 0 = lundi
export const ecart = (a, b) => Math.round((dateDe(b) - dateDe(a)) / 864e5);
export const joursValides = cle => /^\d{4}-\d{2}-\d{2}$/.test(cle) && cleJour(dateDe(cle)) === cle;

/* Niveaux */
export const seuil = n => { let t = 0; for (let i = 1; i < n; i++) t += 40 + 20 * (i - 1); return t; }; // points pour atteindre le niveau n
export function niveau(xp) {
  let n = 1; while (n < NIVEAU_MAX && xp >= seuil(n + 1)) n++;
  const debut = seuil(n), fin = seuil(n + 1), plein = n === NIVEAU_MAX;
  return { n, reste: plein ? 0 : fin - xp, part: plein ? 1 : (xp - debut) / (fin - debut) };
}
export const xpTotal = faits => Object.values(faits).reduce((t, j) => t + Object.values(j).reduce((s, f) => s + f.xp, 0), 0);

/* Quêtes */
export const prevue = (q, jour) => q.rythme.genre === "semaine" || q.rythme.jours.includes(jourSemaine(jour));
export function foisCetteSemaine(faits, id, jour) { const lundi = decaler(jour, -jourSemaine(jour)); let n = 0; for (let i = 0; i < 7; i++) if (faits[decaler(lundi, i)]?.[id]) n++; return n; }
// Une quête de la semaine dont le compte est atteint quitte la liste du jour, sauf si elle a été faite ce jour-là.
export const aFaire = (q, faits, jour) => prevue(q, jour) && (q.rythme.genre !== "semaine" || !!faits[jour]?.[q.id] || foisCetteSemaine(faits, q.id, jour) < q.rythme.fois);
export function gain(q, faitsDuJour = {}, courte = false) {
  if (!q.points) return 0;
  const dejaPayees = Object.entries(faitsDuJour).filter(([id, f]) => id !== q.id && f.xp > 0).length;
  return dejaPayees >= MAX_PAR_JOUR ? 0 : (courte ? COURTE : POINTS)[q.taille];
}

/* Régularité : on compte les jours où l'on a agi. Rien ne se perd, rien ne revient à zéro. */
export const joursActifs = faits => Object.keys(faits).filter(j => Object.keys(faits[j]).length).sort();
export const actifsSur = (faits, jour, n = 28) => { const debut = decaler(jour, 1 - n); return joursActifs(faits).filter(j => j >= debut && j <= jour).length; };
// Pour chaque jour de la semaine : combien sont passés, combien ont été actifs. Aujourd'hui n'est pas fini, il ne compte pas.
// Il faut trois semaines pour dire quelque chose de juste ; on regarde au plus les huit dernières.
export function semaineType(faits, jour, libre = () => false) {
  const passes = joursActifs(faits).filter(j => j < jour); if (!passes.length) return { attente: 21 };
  const age = ecart(passes[0], jour); if (age < 21) return { attente: 21 - age };
  const jours = Array.from({ length: 7 }, () => ({ passes: 0, actifs: 0 })); for (let i = 1; i <= Math.min(age, 56); i++) { const j = decaler(jour, -i), x = jours[jourSemaine(j)]; x.passes++; if (faits[j] && Object.keys(faits[j]).length) x.actifs++; }
  const part = jours.map(x => x.actifs / x.passes), utiles = [0, 1, 2, 3, 4, 5, 6].filter(i => !libre(i)), moyenne = utiles.reduce((t, i) => t + part[i], 0) / (utiles.length || 1);
  const extremes = (f, signe) => { const v = f(...utiles.map(i => part[i])), L = utiles.filter(i => Math.abs(part[i] - v) < .01); return signe * (v - moyenne) >= .2 && L.length < 3 ? L : []; };
  return { jours, creux: extremes(Math.min, -1), forts: extremes(Math.max, 1) };
}
export function pierres(faits, jour) { // un 7 = sept jours actifs, qu'ils se suivent ou non
  const t = joursActifs(faits).length, r = t % 7, plein = t > 0 && r === 0 && !!faits[jour] && Object.keys(faits[jour]).length > 0;
  return { posees: plein ? 7 : r, finis: Math.floor(t / 7), plein };
}
export const absence = (faits, jour) => { const passes = joursActifs(faits).filter(j => j <= jour), d = passes[passes.length - 1]; return d ? ecart(d, jour) : 0; };
