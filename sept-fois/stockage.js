// Sauvegarde locale. Rien ne quitte l'appareil.
import { DOMAINES, TEINTS, CHEVEUX, DECORS, TENUES } from "./donnees.js";
import { existe } from "./visuels.js";
import { cleJour, decaler, joursValides, xpTotal, niveau, gain } from "./regles.js";
const CLE = "sept-fois:v1";
const vide = () => ({ version: 1, quetes: [], faits: {}, recompenses: [], perso: { teint: "hale", cheveux: "brun", decor: "matin", tenue: 0 }, niveauVu: 1, retourVu: "", installationVue: false });
export let sauvegardeActive = true;

const objet = x => x && typeof x === "object" && !Array.isArray(x), liste = x => (Array.isArray(x) ? x : []), texte = (x, n) => (typeof x === "string" ? x.trim().slice(0, n) : "");
const entier = (x, min, max, defaut) => (Number.isInteger(x) && x >= min && x <= max ? x : defaut), id = x => (/^[a-z0-9]{1,30}$/.test(x) ? x : "");
export const nouvelId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function quete(q) {
  if (!objet(q) || !id(q.id) || !texte(q.nom, 60)) return null;
  const domaine = Object.hasOwn(DOMAINES, q.domaine) ? q.domaine : "autre", r = objet(q.rythme) ? q.rythme : {};
  const jours = [0, 1, 2, 3, 4, 5, 6].filter(j => liste(r.jours).includes(j));
  return { id: q.id, nom: texte(q.nom, 60), courte: texte(q.courte, 60), domaine, visuel: existe(q.visuel) ? q.visuel : "", taille: entier(q.taille, 1, 3, 1), points: domaine !== "dieu",
    rythme: r.genre === "semaine" ? { genre: "semaine", fois: entier(r.fois, 1, 6, 1) } : { genre: "jours", jours: jours.length ? jours : [0, 1, 2, 3, 4, 5, 6] }, pause: q.pause === true };
}
// Ne garde que ce que l'on connaît : protège l'application d'une sauvegarde abîmée.
function nettoyer(x) {
  const v = vide(); if (!objet(x)) return v;
  for (const b of liste(x.quetes)) { const q = quete(b); if (q && !v.quetes.some(a => a.id === q.id)) v.quetes.push(q); }
  if (objet(x.faits)) for (const [j, f] of Object.entries(x.faits)) if (joursValides(j) && objet(f)) for (const [k, e] of Object.entries(f)) if (id(k) && objet(e))
    (v.faits[j] ??= {})[k] = { xp: entier(e.xp, 0, 20, 0), courte: e.courte === true, nom: texte(e.nom, 60) || "Quête" };
  for (const r of liste(x.recompenses)) if (objet(r) && id(r.id) && texte(r.nom, 80)) v.recompenses.push({ id: r.id, nom: texte(r.nom, 80), niveau: entier(r.niveau, 2, 99, 2), prise: r.prise === true });
  const p = objet(x.perso) ? x.perso : {};
  if (TEINTS[p.teint]) v.perso.teint = p.teint; if (CHEVEUX[p.cheveux]) v.perso.cheveux = p.cheveux; if (DECORS.some(d => d.id === p.decor)) v.perso.decor = p.decor; if (TENUES.some(t => t.n === p.tenue)) v.perso.tenue = p.tenue;
  v.niveauVu = entier(x.niveauVu, 1, 99, 1); v.retourVu = texte(x.retourVu, 10); v.installationVue = x.installationVue === true;
  return v;
}
function lire() { try { return nettoyer(JSON.parse(localStorage.getItem(CLE))); } catch { return vide(); } }
export let d = lire();
export function garder() { try { localStorage.setItem(CLE, JSON.stringify(d)); sauvegardeActive = true; } catch { sauvegardeActive = false; } return sauvegardeActive; }
export const surAutreOnglet = f => addEventListener("storage", e => { if (e.key === CLE || e.key === null) { d = lire(); f(); } });

/* Quêtes */
export const actives = () => d.quetes.filter(q => !q.pause);
export const trouver = i => d.quetes.find(q => q.id === i);
export function ecrireQuete(b) { const q = quete({ ...b, id: b.id || nouvelId() }); if (!q) return null; const i = d.quetes.findIndex(a => a.id === q.id); i < 0 ? d.quetes.push(q) : (d.quetes[i] = q); garder(); return q; }
export function supprimerQuete(i) { d.quetes = d.quetes.filter(q => q.id !== i); garder(); } // les points et l'historique restent

export function cocher(i, jour, courte = false) {
  const q = trouver(i); if (!q || ![cleJour(new Date()), decaler(cleJour(new Date()), -1)].includes(jour)) return null;
  const f = (d.faits[jour] ??= {}); f[i] = { xp: gain(q, f, courte), courte, nom: q.nom }; garder(); return f[i];
}
export function decocher(i, jour) { const f = d.faits[jour]; if (!f?.[i]) return; delete f[i]; if (!Object.keys(f).length) delete d.faits[jour]; garder(); }
export const xp = () => xpTotal(d.faits);
export const niv = () => niveau(xp());

/* Copie de sécurité */
export const exporter = () => JSON.stringify({ application: "sept-fois", ...d }, null, 2);
export function preparerImport(contenu) { const b = JSON.parse(contenu); if (b?.application !== "sept-fois") throw new Error("fichier inconnu"); return nettoyer(b); }
export function remplacer(n) { d = n; return garder(); }
export function toutEffacer() { d = vide(); try { localStorage.removeItem(CLE); } catch { sauvegardeActive = false; } }
