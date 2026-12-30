// Stockage de la version 2. Rien ne quitte l'appareil.
// Trois clés : la version 1, jamais modifiée ici ; sa copie exacte au moment du passage ; la version 2.
import { cleJour, decaler, joursValides } from "./regles.js";
import { cyclesDe, domaineConnu } from "./cycles.js";
import { DonneesInvalides, estId, lireV2, migrer, objet, rythmeSur, texte, vide } from "./migration.js";
export const V1 = "sept-fois:v1";
export const V1_COPIE = "sept-fois:v1-copie";
export const V2 = "sept-fois:v2";
export const V2_COPIE = "sept-fois:v2-copie";
export const V2_AVANT = "sept-fois:v2-avant"; // ce qu'il y avait juste avant une restauration
export const TAILLE_MAX = 4_000_000; // caractères
export const nouvelId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// etat : "v2" (déjà là), "migre" (le passage vient d'avoir lieu), "neuf", ou "erreur". En cas d'erreur, donnees vaut null et rien n'a été écrit.
export function ouvrir(stock) {
  let brut1, brut2; try { brut2 = stock.getItem(V2); brut1 = stock.getItem(V1); } catch { return erreur("indisponible", "Le stockage de l'appareil est inaccessible."); }
  if (brut2 !== null) {
    try { const { donnees, rejets } = lireV2(JSON.parse(brut2)); if (rejets || !brut2.includes('"collection":{')) ecrire(stock, V2_COPIE, brut2); /* abîmée, ou d'avant les collections : copie exacte d'abord */ return { etat: "v2", donnees, rejets, nouveauxEnV1: brut1 !== null && nouveautes(stock, brut1) > 0 }; }
    catch (e) { return erreur("v2-illisible", e instanceof DonneesInvalides ? e.message : "Les données de Sept Fois 2 sont abîmées."); }
  }
  if (brut1 === null) return { etat: "neuf", donnees: vide() };
  let r; try { r = migrer(JSON.parse(brut1)); } catch (e) { return erreur("v1-illisible", e instanceof DonneesInvalides ? e.message : "Les anciennes données sont abîmées."); }
  // La copie d'abord, la version 2 ensuite, puis relecture. Au moindre raté, on retire ce qui vient d'être écrit.
  const texte2 = JSON.stringify(r.donnees);
  if (!ecrire(stock, V1_COPIE, brut1) || !ecrire(stock, V2, texte2)) { for (const k of [V2, V1_COPIE]) try { stock.removeItem(k); } catch { /* déjà absent */ } return erreur("place", "Le passage à la version 2 n'a pas pu être enregistré. Tes données d'origine sont intactes."); }
  return { etat: "migre", ...r };
}
const erreur = (code, message) => ({ etat: "erreur", code, message, donnees: null });
const ecrire = (stock, cle, valeur) => { try { stock.setItem(cle, valeur); return stock.getItem(cle) === valeur; } catch { return false; } };
export const garder = (stock, d) => ecrire(stock, V2, JSON.stringify(d)); // faux : l'écran doit prévenir que rien n'est enregistré

/* Retour à la version 1, puis à nouveau à la version 2 : on ajoute ce qui a été coché entre-temps, sans rien retirer. */
const lireV1 = b => { try { const x = JSON.parse(b); return objet(x?.faits) && Array.isArray(x.quetes) ? x : null; } catch { return null; } };
function ecartV1(stock, brut) { // ce que la version 1 contient de plus que sa copie
  const neuf = lireV1(brut), vieux = lireV1(stock.getItem(V1_COPIE)); if (!neuf) return { faits: [], quetes: [], recompenses: [] };
  const plus = k => { const L = Array.isArray(neuf[k]) ? neuf[k] : [], deja = new Set((Array.isArray(vieux?.[k]) ? vieux[k] : []).map(x => x?.id)); return L.map(x => x?.id).filter(i => estId(i) && !deja.has(i)); };
  return { quetes: plus("quetes"), recompenses: plus("recompenses"), faits: Object.keys(neuf.faits).flatMap(j => Object.keys(neuf.faits[j] || {}).filter(h => !vieux?.faits[j] || !Object.hasOwn(vieux.faits[j], h)).map(h => [j, h])) };
}
const nouveautes = (stock, brut) => { const e = ecartV1(stock, brut); return e.faits.length + e.quetes.length + e.recompenses.length; };
export function rattraper(stock, d) { // rend le nombre d'éléments ajoutés, ou -1 si rien n'a pu être enregistré
  const brut = stock.getItem(V1); if (brut === null || !nouveautes(stock, brut)) return 0;
  const e = ecartV1(stock, brut), { donnees: n } = migrer(JSON.parse(brut)), suite = structuredClone(d); let ajoutes = 0;
  const habitude = id => { const h = n.habitudes.find(x => x.id === id); if (!h || trouver(suite, id)) return false; suite.habitudes.push(h); return true; };
  for (const id of e.quetes) if (habitude(id)) ajoutes++;
  for (const [j, h] of e.faits) { const f = n.faits[j]?.[h]; if (!f || (suite.faits[j] && Object.hasOwn(suite.faits[j], h))) continue; habitude(h); (suite.faits[j] ??= {})[h] = f; ajoutes++; }
  for (const id of e.recompenses) { const r = n.recompenses.find(x => x.id === id); if (r && !suite.recompenses.some(x => x.id === id)) { suite.recompenses.push(r); ajoutes++; } }
  if (!garder(stock, suite)) return -1; Object.assign(d, suite); ecrire(stock, V1_COPIE, brut); return ajoutes;
}
export function restaurerV1(stock) { const c = stock.getItem(V1_COPIE); return c !== null && ecrire(stock, V1, c); } // si la clé d'origine a disparu ou s'est abîmée
export function toutEffacer(stock) { for (const k of [V2, V2_COPIE, V2_AVANT, V1_COPIE, V1]) stock.removeItem(k); } // V1 comprise, sinon tout reviendrait à la prochaine ouverture

/* Actions. Elles changent d et rendent ce qui s'est passé ; l'appelant garde ensuite. */
export const trouver = (d, id) => d.habitudes.find(h => h.id === id);
export function poser(d, id, jour, type = "normale", maintenant = new Date()) {
  const h = trouver(d, id), auj = cleJour(maintenant); if (!h || ![auj, decaler(auj, -1)].includes(jour)) return null;
  if (d.faits[jour] && Object.hasOwn(d.faits[jour], id)) return { nouveau: false, cycleClos: false, ...compte(d, id) }; // un seul fait par habitude et par jour : un double appui ne change rien
  const avant = cyclesDe(d.faits, id).cycles.length;
  (d.faits[jour] ??= {})[id] = { type: type === "courte" ? "courte" : "normale", domaine: h.domaine, saisie: maintenant.toISOString().slice(0, 16) + "Z", nom: h.nom };
  const c = compte(d, id); return { nouveau: true, cycleClos: c.cycles > avant, ...c };
}
const compte = (d, id) => { const c = cyclesDe(d.faits, id); return { cycles: c.cycles.length, pierres: c.pierres }; };
export const annulationDefaitUnCycle = (d, id) => { const c = cyclesDe(d.faits, id); return c.cycles.length > 0 && c.pierres === 0; }; // à demander avant d'annuler
export function annuler(d, id, jour) { const F = d.faits[jour]; if (!F || !Object.hasOwn(F, id)) return false; delete F[id]; if (!Object.keys(F).length) delete d.faits[jour]; return true; }
export function ecrireHabitude(d, x) { // création ou modification ; l'historique déjà enregistré ne bouge pas
  if (!texte(x.nom, 60)) return null; const vieille = x.id ? trouver(d, x.id) : null, id = x.id || nouvelId(); if (!estId(id)) return null;
  const h = { courte: "", domaine: null, aConfirmer: false, mode: "construire", raison: "", declencheur: "", alternative: "", objectif: "", rythme: rythmeSur({}), visuel: "", statut: "active", v1: null, ...vieille, ...x, id, nom: texte(x.nom, 60) };
  const sure = lireV2({ version: 2, habitudes: [h], faits: {} }).donnees.habitudes[0]; vieille ? (d.habitudes[d.habitudes.indexOf(vieille)] = sure) : d.habitudes.push(sure); return sure;
}
// Retirer : une habitude déjà vécue part aux archives, une habitude jamais faite disparaît vraiment. Rend de quoi annuler.
export function retirer(d, id) {
  const h = trouver(d, id); if (!h) return null; const i = d.habitudes.indexOf(h), avant = h.statut;
  if (Object.values(d.faits).some(F => Object.hasOwn(F, id))) { h.statut = "archivee"; return () => { const x = trouver(d, id); if (x) x.statut = avant; }; }
  d.habitudes.splice(i, 1); return () => { if (!trouver(d, id)) d.habitudes.splice(i, 0, h); };
}
export function changerStatut(d, id, statut) { const h = trouver(d, id); if (!h || !["active", "pause", "archivee", "acquise"].includes(statut)) return false; h.statut = statut; if (statut === "active") h.rythme ??= rythmeSur({}); return true; }
// Corrige le domaine du passé repris de la version 1, et de ce qui était encore à classer. Les autres faits gardent le leur.
export function classerHistorique(d, id, domaine) {
  const h = trouver(d, id); if (!h || !domaineConnu(domaine)) return false;
  for (const F of Object.values(d.faits)) if (Object.hasOwn(F, id) && (Number.isInteger(F[id].xpV1) || !F[id].domaine)) F[id].domaine = domaine;
  h.domaine = domaine; h.aConfirmer = false; return true;
}

// Une seule pierre de mémoire par habitude et par jour de fin de cycle. Un texte vide la retire. Rend de quoi annuler.
export function memoriser(d, id, jour, phrase) {
  const avant = structuredClone(d.memoires), h = trouver(d, id), t = texte(phrase, 500), m = d.memoires.find(x => x.habitude === id && x.jour === jour); if (!joursValides(jour) || !(h || m)) return null;
  if (!t) d.memoires = d.memoires.filter(x => x !== m); else if (m) m.texte = t; else d.memoires.push({ id: nouvelId(), habitude: id, jour, nom: h.nom, texte: t });
  return () => { d.memoires = avant; };
}

// Un seul ressenti par habitude et par jour, une seule note par journée. Sans aucune réponse, elle se retire. Rend de quoi annuler.
const trois = n => (Number.isInteger(n) && n >= 1 && n <= 3 ? n : null);
function noter(d, liste, vieille, y, neuve) { const avant = structuredClone(d[liste]); if (!Object.values(y).some(Boolean)) d[liste] = d[liste].filter(z => z !== vieille); else if (vieille) Object.assign(vieille, y); else d[liste].push({ ...neuve, ...y }); return () => { d[liste] = avant; }; }
export function ressentir(d, id, jour, x) {
  const h = trouver(d, id), r = d.ressentis.find(y => y.habitude === id && y.jour === jour); if (!joursValides(jour) || !(h || r)) return null;
  return noter(d, "ressentis", r, { effort: trois(x.effort), texte: texte(x.texte, 500) }, { id: nouvelId(), habitude: id, jour, nom: h?.nom });
}
export function noterJournee(d, jour, x) { return joursValides(jour) ? noter(d, "journees", d.journees.find(y => y.jour === jour), { energie: trois(x.energie), humeur: trois(x.humeur), sommeil: trois(x.sommeil), bas: x.bas === true, haut: x.haut === true, texte: texte(x.texte, 500) }, { jour }) : null; }

// Croise une habitude avec l'énergie ou l'humeur du même jour. grille[niveau][effort], de 0 à 2. Compte seulement les jours faits et notés des deux côtés, les 40 derniers.
export function croiser(d, id, cle) {
  const J = new Map(d.journees.map(x => [x.jour, x[cle]])), L = d.ressentis.filter(r => r.habitude === id && r.effort && J.get(r.jour) && d.faits[r.jour]?.[id]).sort((a, b) => (a.jour < b.jour ? 1 : -1)).slice(0, 40), grille = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const r of L) grille[J.get(r.jour) - 1][r.effort - 1]++;
  // Une tendance demande dix jours en tout, quatre à ce niveau, et la même réponse au moins six fois sur dix. Sinon null : on ne devine pas.
  const tendances = grille.map(R => { const n = R[0] + R[1] + R[2], m = Math.max(...R); return L.length >= 10 && n >= 4 && m / n >= .6 ? R.indexOf(m) : null; });
  return { total: L.length, grille, tendances };
}

/* Copie de sécurité. Un nom d'application différent : la version 1 refuse ce fichier au lieu de se vider en le lisant. */
export const exporter = d => JSON.stringify({ application: "sept-fois-2", ...d }, null, 2);
export function preparerImport(contenu) { // lit et montre, sans rien remplacer
  if (typeof contenu !== "string" || contenu.length > TAILLE_MAX) throw new DonneesInvalides("Ce fichier est trop gros.");
  let b; try { b = JSON.parse(contenu); } catch { throw new DonneesInvalides("Ce fichier est illisible."); }
  if (b?.application === "sept-fois") return { version: 1, ...migrer(b) };
  if (b?.application === "sept-fois-2") { const r = lireV2(b); if (r.rejets) throw new DonneesInvalides("Ce fichier est abîmé."); return { version: 2, donnees: r.donnees }; }
  throw new DonneesInvalides("Ce fichier ne vient pas de Sept Fois.");
}
// Après confirmation. Les données en place sont d'abord mises de côté ; si c'est impossible, on ne remplace rien.
export function remplacer(stock, d) { const brut = stock.getItem(V2); return (brut === null || ecrire(stock, V2_AVANT, brut)) && garder(stock, d); }
export function avantRestauration(stock) { try { return lireV2(JSON.parse(stock.getItem(V2_AVANT))).donnees; } catch { return null; } }
export function revenir(stock) { // échange les deux : ce retour s'annule de la même façon
  const avant = stock.getItem(V2_AVANT), brut = stock.getItem(V2); if (!avantRestauration(stock) || !ecrire(stock, V2, avant)) return false;
  if (brut !== null && !ecrire(stock, V2_AVANT, brut)) { ecrire(stock, V2, brut); return false; } return true;
}
