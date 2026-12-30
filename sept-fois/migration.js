// Passage des données de la version 1 à la version 2. Fonctions pures : elles lisent une copie et ne touchent à aucun stockage.
// Même entrée, même résultat : aucune date du jour, aucun hasard, aucune heure inventée.
import { joursValides } from "./regles.js";
import { cyclesDe, domaineConnu, profil } from "./cycles.js";

/* La version 1, figée : ces valeurs ne doivent plus jamais changer, même si l'application évolue. */
const SEUIL_V1 = n => { let t = 0; for (let i = 1; i < n; i++) t += 40 + 20 * (i - 1); return t; };
export const niveauV1 = xp => { let n = 1; while (n < 99 && xp >= SEUIL_V1(n + 1)) n++; return n; };
const TITRES_V1 = [[1, "Premier pas"], [5, "Bonne foulée"], [10, "Souffle long"], [15, "Main ferme"], [20, "Route tracée"]];
const TENUES_V1 = [[1, 1], [5, 2], [10, 3]], DECORS_V1 = [[1, "matin"], [3, "ciel"], [7, "olivier"], [12, "soir"], [16, "nuit"]]; // [niveau, identifiant]
const DOMAINES_V1 = ["corps", "maison", "travail", "relations", "repos", "dieu", "autre"];
// « repos » et « autre » n'ont pas d'équivalent sûr : ils restent à classer, on ne devine pas.
export const VERS_DOMAINE = { dieu: "spirituel", corps: "physique", travail: "travail", relations: "relations", maison: "quotidien" };

/* Petites vérifications partagées avec le stockage */
export const objet = x => !!x && typeof x === "object" && !Array.isArray(x);
export const liste = x => (Array.isArray(x) ? x : []);
export const texte = (x, n) => (typeof x === "string" ? x.trim().slice(0, n) : "");
export const entier = (x, min, max, defaut) => (Number.isInteger(x) && x >= min && x <= max ? x : defaut);
export const estId = x => typeof x === "string" && /^[a-z0-9]{1,30}$/.test(x);
const estPiece = x => typeof x === "string" && /^(tenue|decor)-[a-z0-9-]{2,40}$/.test(x);
export const rythmeSur = r => {
  if (!objet(r)) return null;
  if (r.genre === "semaine") return { genre: "semaine", fois: entier(r.fois, 1, 6, 1) };
  const jours = [0, 1, 2, 3, 4, 5, 6].filter(j => liste(r.jours).includes(j)); return { genre: "jours", jours: jours.length ? jours : [0, 1, 2, 3, 4, 5, 6] };
};
export const REGLAGES = { sons: true, vibrations: true, rayonnement: true, mouvementReduit: false };
// La personne à appeler quand ça ne va pas : un nom et un numéro, gardés sur l'appareil. Un numéro douteux est refusé.
export const proche = p => { const nom = objet(p) ? texte(p.nom, 40) : "", tel = objet(p) ? texte(p.tel, 25) : ""; return nom && /^\+?[0-9][0-9 .()-]+$/.test(tel) ? { nom, tel } : null; };
export const vide = () => ({ version: 2, migration: null, domaines: {}, habitudes: [], faits: {}, ancien: null, droits: { tenues: [1], decors: ["matin"], titres: [], collection: {}, aVoir: [] }, recompenses: [], distinctions: [], reflexions: [], memoires: [], ressentis: [], journees: [], proche: null, perso: { teint: "hale", cheveux: "brun", decor: "matin", tenue: 0, apparence: "", lieu: "" }, reglages: { ...REGLAGES }, retourVu: "", installationVue: false, copie: null });

export class DonneesInvalides extends Error {}

// Rend { donnees, bilan }. Lève DonneesInvalides si ce n'est pas une sauvegarde de version 1 : on ne remplace jamais par du vide.
export function migrer(source) {
  if (!objet(source) || (source.version ?? 1) !== 1 || !objet(source.faits) || !Array.isArray(source.quetes)) throw new DonneesInvalides("Ce ne sont pas des données de Sept Fois, version 1.");
  const v = vide(), rejets = [], ecarter = (quoi, raison) => rejets.push({ quoi, raison });
  const quetes = new Map(); for (const q of source.quetes) !objet(q) || !estId(q.id) || !texte(q.nom, 60) ? ecarter(`quête ${objet(q) ? texte(q.nom, 60) || q.id : "?"}`, "illisible") : quetes.has(q.id) ? ecarter(`quête ${q.id}`, "identifiant en double") : quetes.set(q.id, q);

  // 1. Chaque fait reste un fait : même habitude, même date. Sans heure de saisie, puisque la version 1 ne la gardait pas.
  let xp = 0; const noms = new Map();
  for (const jour of Object.keys(source.faits).sort()) {
    const F = source.faits[jour]; if (!joursValides(jour) || !objet(F)) { ecarter(`jour ${jour}`, "date illisible"); continue; }
    for (const h of Object.keys(F).sort()) {
      const f = F[h]; if (!estId(h) || !objet(f)) { ecarter(`${jour} ${h}`, "fait illisible"); continue; }
      const q = quetes.get(h), nom = texte(f.nom, 60) || "Quête", points = entier(f.xp, 0, 20, 0); xp += points; noms.set(h, nom);
      (v.faits[jour] ??= {})[h] = { type: f.courte === true ? "courte" : "normale", domaine: VERS_DOMAINE[q?.domaine] ?? null, saisie: null, nom, xpV1: points };
    }
  }
  // 2. Les quêtes deviennent des habitudes ; celles qui avaient été retirées reviennent en archives, avec leur dernier nom connu.
  for (const q of quetes.values()) {
    const origine = DOMAINES_V1.includes(q.domaine) ? q.domaine : "autre", domaine = VERS_DOMAINE[origine] ?? null;
    v.habitudes.push({ id: q.id, nom: texte(q.nom, 60), courte: texte(q.courte, 60), domaine, aConfirmer: noms.has(q.id) || !domaine, mode: "construire", raison: "", declencheur: "", alternative: "", objectif: "", rythme: rythmeSur(q.rythme) || rythmeSur({}), visuel: texte(q.visuel, 40), statut: q.pause === true ? "pause" : "active", v1: { domaine: origine, taille: entier(q.taille, 1, 3, 1) } });
  }
  for (const [id, nom] of noms) if (!quetes.has(id)) v.habitudes.push({ id, nom, courte: "", domaine: null, aConfirmer: true, mode: "construire", raison: "", declencheur: "", alternative: "", objectif: "", rythme: null, visuel: "", statut: "archivee", v1: null });

  // 3. L'ancien compteur est rangé à part. Il n'est jamais converti en cycles.
  const n = niveauV1(xp), jours = Object.keys(v.faits).length, vu = entier(source.niveauVu, 1, 99, 1), acquis = Math.max(n, vu), p = objet(source.perso) ? source.perso : {};
  v.ancien = { xp, niveau: n, niveauVu: vu, titre: TITRES_V1.filter(t => t[0] <= n).pop()[1], joursActifs: jours, sept: Math.floor(jours / 7) };
  // 4. Ce qui a été gagné reste gagné, y compris un niveau déjà fêté puis redescendu après une correction.
  v.perso = { ...v.perso, teint: texte(p.teint, 20) || "hale", cheveux: texte(p.cheveux, 20) || "brun", decor: texte(p.decor, 20) || "matin", tenue: entier(p.tenue, 0, 99, 0) };
  const garde = (L, choisi) => { const a = L.filter(x => x[0] <= acquis).map(x => x[1]); return choisi && L.some(x => x[1] === choisi) && !a.includes(choisi) ? [...a, choisi] : a; };
  v.droits = { ...v.droits, tenues: garde(TENUES_V1, v.perso.tenue), decors: garde(DECORS_V1, v.perso.decor), titres: TITRES_V1.filter(t => t[0] <= acquis).map(t => t[1]) };
  for (const r of liste(source.recompenses)) {
    if (!objet(r) || !estId(r.id) || !texte(r.nom, 80)) { ecarter("récompense", "illisible"); continue; }
    const cible = entier(r.niveau, 2, 99, 2); v.recompenses.push({ id: r.id, nom: texte(r.nom, 80), niveauV1: cible, etat: r.prise === true ? "vecue" : cible <= acquis ? "acquise" : "prevue", jalon: null });
  }
  v.retourVu = texte(source.retourVu, 10); v.installationVue = source.installationVue === true;
  v.migration = { de: 1, faits: [...noms.keys()].reduce((t, h) => t + cyclesDe(v.faits, h).actions, 0), rejets: rejets.length };
  return { donnees: v, bilan: bilanMigration(v, rejets) };
}

export function bilanMigration(d, rejets = []) {
  const P = profil(d), compte = s => d.habitudes.filter(h => h.statut === s).length, vus = {}; for (const h of d.habitudes) (vus[h.nom.toLocaleLowerCase("fr")] ??= []).push(h.id);
  return {
    habitudes: { actives: compte("active"), pause: compte("pause"), archivees: compte("archivee") }, faits: P.habitudes.reduce((t, x) => t + x.actions, 0),
    detail: P.habitudes.map(x => ({ id: x.habitude.id, nom: x.habitude.nom, statut: x.habitude.statut, domaine: x.habitude.domaine, actions: x.actions, cycles: x.cycles.length, pierres: x.pierres })),
    ancien: d.ancien, nouveau: P.general, domaines: P.domaines.map(({ id, nom, n, cycles }) => ({ id, nom, n, cycles })), cyclesAClasser: P.aClasser, habitudesAClasser: d.habitudes.filter(h => !h.domaine).length, habitudesAConfirmer: d.habitudes.filter(h => h.aConfirmer && h.domaine).length,
    memeNom: Object.values(vus).filter(L => L.length > 1), recompenses: Object.fromEntries(["vecue", "acquise", "prevue"].map(e => [e, d.recompenses.filter(r => r.etat === e).length])), droits: d.droits, rejets
  };
}

/* Relecture d'une sauvegarde de version 2 */
export function lireV2(x) {
  if (!objet(x) || !Number.isInteger(x.version)) throw new DonneesInvalides("Ce ne sont pas des données de Sept Fois.");
  if (x.version > 2) throw new DonneesInvalides("Ces données viennent d'une version plus récente de Sept Fois.");
  if (x.version !== 2 || !Array.isArray(x.habitudes) || !objet(x.faits)) throw new DonneesInvalides("Données de version 2 incomplètes.");
  const v = vide(); let rejets = 0; const rejeter = () => { rejets++; };
  for (const h of x.habitudes) {
    if (!objet(h) || !estId(h.id) || !texte(h.nom, 60) || v.habitudes.some(a => a.id === h.id)) { rejeter(); continue; }
    v.habitudes.push({ id: h.id, nom: texte(h.nom, 60), courte: texte(h.courte, 60), domaine: domaineConnu(h.domaine) ? h.domaine : null, aConfirmer: h.aConfirmer === true, mode: h.mode === "remplacer" ? "remplacer" : "construire", raison: texte(h.raison, 300), declencheur: texte(h.declencheur, 200), alternative: texte(h.alternative, 120), objectif: texte(h.objectif, 120), rythme: rythmeSur(h.rythme), visuel: texte(h.visuel, 40), statut: ["active", "pause", "archivee", "acquise"].includes(h.statut) ? h.statut : "active", v1: objet(h.v1) ? { domaine: DOMAINES_V1.includes(h.v1.domaine) ? h.v1.domaine : "autre", taille: entier(h.v1.taille, 1, 3, 1) } : null });
  }
  for (const jour of Object.keys(x.faits).sort()) for (const [h, f] of objet(x.faits[jour]) ? Object.entries(x.faits[jour]) : [["", null]]) {
    if (!joursValides(jour) || !objet(f) || !v.habitudes.some(a => a.id === h)) { rejeter(); continue; }
    (v.faits[jour] ??= {})[h] = { type: f.type === "courte" ? "courte" : "normale", domaine: domaineConnu(f.domaine) ? f.domaine : null, saisie: texte(f.saisie, 20) || null, nom: texte(f.nom, 60) || "Habitude", ...(Number.isInteger(f.xpV1) ? { xpV1: entier(f.xpV1, 0, 20, 0) } : {}) };
  }
  if (objet(x.domaines)) for (const [k, n] of Object.entries(x.domaines)) if (domaineConnu(k) && texte(n, 40)) v.domaines[k] = texte(n, 40);
  if (objet(x.ancien)) v.ancien = { xp: entier(x.ancien.xp, 0, 1e9, 0), niveau: entier(x.ancien.niveau, 1, 99, 1), niveauVu: entier(x.ancien.niveauVu, 1, 99, 1), titre: texte(x.ancien.titre, 40), joursActifs: entier(x.ancien.joursActifs, 0, 1e6, 0), sept: entier(x.ancien.sept, 0, 1e6, 0) };
  // Les droits de la collection se relisent même si leur identifiant est inconnu ici : on n'efface jamais un gain.
  if (objet(x.droits)) for (const [k, j] of Object.entries(objet(x.droits.collection) ? x.droits.collection : {})) if (estPiece(k)) v.droits.collection[k] = joursValides(j) ? j : null;
  if (objet(x.droits)) v.droits = { ...v.droits, aVoir: [...new Set(liste(x.droits.aVoir).filter(k => estPiece(k) && Object.hasOwn(v.droits.collection, k)))], tenues: [...new Set([1, ...liste(x.droits.tenues).filter(t => entier(t, 1, 99, 0))])], decors: [...new Set(["matin", ...liste(x.droits.decors).map(t => texte(t, 20)).filter(Boolean)])], titres: [...new Set(liste(x.droits.titres).map(t => texte(t, 40)).filter(Boolean))] };
  for (const r of liste(x.recompenses)) objet(r) && estId(r.id) && texte(r.nom, 80) ? v.recompenses.push({ id: r.id, nom: texte(r.nom, 80), niveauV1: entier(r.niveauV1, 2, 99, null), etat: ["vecue", "acquise", "prevue"].includes(r.etat) ? r.etat : "prevue", jalon: entier(r.jalon, 1, 1e6, null) }) : rejeter();
  for (const r of liste(x.distinctions)) objet(r) && texte(r.id, 40) ? v.distinctions.push({ id: texte(r.id, 40), jour: joursValides(r.jour) ? r.jour : null, preuves: liste(r.preuves).map(t => texte(t, 60)).filter(Boolean).slice(0, 20) }) : rejeter();
  for (const r of liste(x.reflexions)) objet(r) && estId(r.id) && (texte(r.texte, 1000) || texte(r.action, 60)) ? v.reflexions.push({ id: r.id, jour: joursValides(r.jour) ? r.jour : null, texte: texte(r.texte, 1000), fait: texte(r.fait, 60) || null, action: texte(r.action, 60) || null, domaine: domaineConnu(r.domaine) ? r.domaine : null }) : rejeter();
  // Une pierre de mémoire : une phrase, attachée au jour où un cycle s'est terminé. Elle reste même si la pierre est ensuite annulée.
  for (const r of liste(x.memoires)) objet(r) && estId(r.id) && estId(r.habitude) && joursValides(r.jour) && texte(r.texte, 500) ? v.memoires.push({ id: r.id, habitude: r.habitude, jour: r.jour, nom: texte(r.nom, 60) || "Habitude", texte: texte(r.texte, 500) }) : rejeter();
  // Deux choses à ne pas mélanger : un ressenti parle d'une habitude ce jour-là, une journée parle de la personne. Réponses de 1 à 3, ou vides. Ils restent même si la pierre est annulée.
  const note = (r, k) => entier(r[k], 1, 3, null), anciens = {};
  for (const r of liste(x.ressentis)) { const u = objet(r) && estId(r.id) && estId(r.habitude) && joursValides(r.jour) && { id: r.id, habitude: r.habitude, jour: r.jour, nom: texte(r.nom, 60) || "Habitude", effort: note(r, "effort"), texte: texte(r.texte, 500) }; if (u) for (const k of ["energie", "humeur"]) if (note(r, k)) ((anciens[r.jour] ??= {})[k] ??= []).push(r[k]); u && (u.effort || u.texte) ? v.ressentis.push(u) : u && (note(r, "energie") || note(r, "humeur")) || rejeter(); }
  for (const r of liste(x.journees)) { const u = objet(r) && joursValides(r.jour) && !v.journees.some(y => y.jour === r.jour) && { jour: r.jour, energie: note(r, "energie"), humeur: note(r, "humeur"), sommeil: note(r, "sommeil"), bas: r.bas === true, haut: r.haut === true, texte: texte(r.texte, 500) }; u && (u.energie || u.humeur || u.sommeil || u.bas || u.haut || u.texte) ? v.journees.push(u) : rejeter(); }
  // Le 30 décembre 2026, énergie et humeur se notaient habitude par habitude : elles passent dans la journée (la moyenne s'il y en a plusieurs), sans toucher à une journée déjà notée.
  const moyenne = L => (L ? Math.round(L.reduce((a, b) => a + b, 0) / L.length) : null);
  for (const [jour, a] of Object.entries(anciens)) if (!v.journees.some(y => y.jour === jour)) v.journees.push({ jour, energie: moyenne(a.energie), humeur: moyenne(a.humeur), sommeil: null, bas: false, haut: false, texte: "" });
  v.proche = proche(x.proche);
  if (objet(x.perso)) v.perso = { teint: texte(x.perso.teint, 20) || "hale", cheveux: texte(x.perso.cheveux, 20) || "brun", decor: texte(x.perso.decor, 20) || "matin", tenue: entier(x.perso.tenue, 0, 99, 0), apparence: x.perso.apparence === "origine" || estPiece(x.perso.apparence) ? x.perso.apparence : "", lieu: estPiece(x.perso.lieu) ? x.perso.lieu : "" };
  if (objet(x.reglages)) for (const k of Object.keys(REGLAGES)) if (typeof x.reglages[k] === "boolean") v.reglages[k] = x.reglages[k];
  if (objet(x.migration)) v.migration = { de: 1, faits: entier(x.migration.faits, 0, 1e6, 0), rejets: entier(x.migration.rejets, 0, 1e6, 0) };
  v.retourVu = texte(x.retourVu, 10); v.installationVue = x.installationVue === true; if (joursValides(x.copie)) v.copie = x.copie; // jour de la dernière copie gardée
  return { donnees: v, rejets };
}
