// Sauvegarde locale. Rien ne quitte l'appareil.
import { PACKS } from "./mots.js";
import { MAX, borner, conseil, cle, clePaire } from "./jeu.js";
const CLE = "semence-demo-premium-v2:parabole:v1";
const vide = () => ({ version: 1, joueurs: [], reglage: null, aide: true, packs: PACKS.map(p => p.id), niveaux: [1, 2], perso: [], scores: {}, jouees: [], partie: null });
export let sauvegardeActive = true;

function lire() { try { return nettoyer(JSON.parse(localStorage.getItem(CLE))); } catch (e) { if (!(e instanceof SyntaxError)) console.error(e); return vide(); } }
const objet = x => x && typeof x === "object" && !Array.isArray(x), liste = x => Array.isArray(x) ? x : [], texte = (x, n) => typeof x === "string" ? x.trim().slice(0, n) : "";
// Ne garde que ce que l'on connaît : protège l'application d'une sauvegarde abîmée.
function nettoyer(x) {
  const v = vide(); if (!objet(x)) return v;
  for (const n of liste(x.joueurs)) { const nom = texte(n, 20); if (nom && v.joueurs.length < MAX && !v.joueurs.some(m => cle(m) === cle(nom))) v.joueurs.push(nom); }
  if (objet(x.reglage) && Number.isInteger(x.reglage.intrus) && Number.isInteger(x.reglage.sansmot)) v.reglage = { intrus: x.reglage.intrus, sansmot: x.reglage.sansmot };
  v.aide = x.aide !== false;
  if (Array.isArray(x.packs)) v.packs = v.packs.filter(id => x.packs.includes(id));
  if (Array.isArray(x.niveaux)) v.niveaux = [1, 2, 3].filter(n => x.niveaux.includes(n));
  for (const p of liste(x.perso)) if (objet(p) && texte(p.id, 40)) v.perso.push({ id: texte(p.id, 40), nom: texte(p.nom, 40) || "Mon pack", actif: p.actif !== false,
    paires: liste(p.paires).filter(q => objet(q) && texte(q.a, 40) && texte(q.b, 40)).slice(0, 500).map(q => ({ a: texte(q.a, 40), b: texte(q.b, 40), da: texte(q.da, 120), db: texte(q.db, 120) })) });
  if (objet(x.scores)) for (const s of Object.values(x.scores)) if (objet(s) && texte(s.nom, 20)) v.scores[cle(s.nom) || s.nom] = { nom: texte(s.nom, 20), points: Math.max(0, Math.floor(s.points) || 0), parties: Math.max(0, Math.floor(s.parties) || 0), victoires: Math.max(0, Math.floor(s.victoires) || 0) };
  v.jouees = liste(x.jouees).filter(k => typeof k === "string").slice(-5000);
  const p = x.partie, phases = ["mots", "indices", "vote", "depouillement", "egalite", "personne", "sortie", "devine", "rate", "fin"];
  if (objet(p) && phases.includes(p.phase) && liste(p.joueurs).length >= 3 && p.joueurs.every(j => objet(j) && texte(j.nom, 20) && ["civil", "intrus", "sansmot"].includes(j.role)) && objet(p.mots) && objet(p.votes) && Number.isInteger(p.rang)) v.partie = p;
  return v;
}
export let d = lire(); // après les fonctions dont elle a besoin
export function garder() { try { localStorage.setItem(CLE, JSON.stringify(d)); sauvegardeActive = true; } catch { sauvegardeActive = false; } return sauvegardeActive; }
export const surAutreOnglet = f => addEventListener("storage", e => { if (e.key === CLE || e.key === null) { d = lire(); f(); } });

// Tant que l'on n'a rien réglé, les rôles suivent le conseil selon le nombre de joueurs.
export const reglage = () => borner(d.reglage || conseil(d.joueurs.length), d.joueurs.length);
export const nouvelId = () => "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const categorie = { personnages: "Personnage", lieux: "Lieu", objets: "Objet", recits: "Récit", nature: "Nature", foi: "Foi", livres: "Livre de la Bible" };
// Une description : { genre, texte, ref }. Un pack personnel profite des descriptions déjà connues.
export function decrire(mot, pack, perso) {
  if (perso) return { texte: perso };
  const k = cle(mot);
  for (const p of [...PACKS.filter(p => p.id === pack), ...PACKS]) for (const [m, x] of Object.entries(p.mots)) if (cle(m) === k) return { genre: categorie[p.id], ...x };
  return null;
}
export function pairesActives() {
  return [...PACKS.filter(p => d.packs.includes(p.id)).flatMap(p => p.paires.filter(q => d.niveaux.includes(q.niveau)).map(q => ({ ...q, pack: p.id }))),
    ...d.perso.filter(p => p.actif).flatMap(p => p.paires.map(q => ({ ...q, pack: p.id })))];
}
export const nombreActif = () => new Set(pairesActives().map(p => clePaire(p.a, p.b))).size;
export function compterPoints(gains) {
  for (const { nom, points } of gains) { const s = d.scores[cle(nom) || nom] ??= { nom, points: 0, parties: 0, victoires: 0 }; s.nom = nom; s.points += points; s.parties++; if (points) s.victoires++; }
}
export const classement = () => { let rang = 0, avant = null; return Object.values(d.scores).sort((a, b) => b.points - a.points || b.victoires - a.victoires || a.nom.localeCompare(b.nom, "fr")).map((s, i) => { if (s.points !== avant) { rang = i + 1; avant = s.points; } return { ...s, rang }; }); };
