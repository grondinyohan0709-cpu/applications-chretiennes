// Lit une liste d'habitudes collée : une par ligne, soit un simple nom, soit « nom ; version courte ; effort ; rythme ».
import { DOMAINES } from "./donnees.js";
import { VISUELS, simple, trouve } from "./visuels.js";
export const MAX_LISTE = 30;
const J = "lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche", JOURS = J.split("|"), NOMBRES = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7 }, jours = (a, z) => ({ genre: "jours", jours: Array.from({ length: (z - a + 7) % 7 + 1 }, (_, i) => (a + i) % 7).sort() });

export function lireRythme(texte) {
  const t = simple(texte); let m;
  if (/^(tous les jours|chaque jour|quotidien(nement|ne)?|(1 |une )fois par jour)$/.test(t)) return jours(0, 6);
  if (/^(en semaine|les? jours de semaine)$/.test(t)) return jours(0, 4);
  if (/^(les? )?week ?ends?$/.test(t)) return jours(5, 6);
  if (/^(chaque semaine|toutes les semaines|par semaine)$/.test(t)) return { genre: "semaine", fois: 1 };
  if ((m = t.match(/^(\d|une?|deux|trois|quatre|cinq|six|sept) ?(fois|x|jours?) (par |la )?semaine$/))) { const n = NOMBRES[m[1]] || +m[1]; return n >= 7 ? jours(0, 6) : n ? { genre: "semaine", fois: n } : null; }
  if ((m = t.match(new RegExp(`^du (${J}) au (${J})$`)))) return jours(JOURS.indexOf(m[1]), JOURS.indexOf(m[2]));
  if (new RegExp(`^(les? |chaque |tous les )?(${J})s?( (et )?(le )?(${J})s?)*$`).test(t)) return { genre: "jours", jours: [...new Set(t.match(new RegExp(J, "g")).map(x => JOURS.indexOf(x)))].sort() };
  return null;
}
const EFFORTS = { petit: 1, petite: 1, facile: 1, moyen: 2, moyenne: 2, grand: 3, grande: 3, difficile: 3 }, NOMS = Object.fromEntries(Object.entries(DOMAINES).map(([k, x]) => [simple(x.nom), k]));
const couper = t => { t = t.trim(); if (t.length <= 60) return t; const c = t.slice(0, 60), i = c.lastIndexOf(" "); return (i > 20 ? c.slice(0, i) : c).trim(); };

function lireLigne(brut) {
  const l = brut.replace(/^[\s>*•·☐☑✓✅#\u2013\u2014-]+/, "").replace(/^\[[ xX]?\]\s*/, "").replace(/^\d{1,2}\s*[.)]\s+/, "").replace(/\*\*|__|`/g, "").trim();
  if (!/[\p{L}\d]/u.test(l) || /:$/.test(l)) return null; // ligne vide ou titre (« Matin : »)
  let [nom, ...reste] = l.split(/\s*[;|\t]\s*/), rythme = null, taille = 1, courte = "", domaine = ""; reste = reste.filter(Boolean);
  for (const x of reste) { const c = simple(x), r = lireRythme(x); if (r) rythme = r; else if (Object.hasOwn(EFFORTS, c)) taille = EFFORTS[c]; else if (Object.hasOwn(NOMS, c)) domaine = NOMS[c]; else courte ||= x; }
  // « Courir 3 fois par semaine » : le rythme peut finir le nom.
  const mots = nom.split(/\s+/); for (let i = 1; i < mots.length && !rythme; i++) if ((rythme = lireRythme(mots.slice(i).join(" ")))) nom = mots.slice(0, i).join(" ").replace(/[\s,(:\u2013\u2014-]+$/, "");
  nom = couper(nom); if (!simple(nom)) return null; nom = nom[0].toUpperCase() + nom.slice(1);
  return { nom, courte: couper(courte), taille, rythme: rythme || jours(0, 6), domaine: domaine || VISUELS[trouve(nom)]?.domaine || "autre", visuel: "" };
}
// Renvoie les quêtes à proposer, le nombre déjà présent et le nombre au-delà de la limite.
export function lireListe(texte, dejaLa = []) {
  const vus = new Set(dejaLa.map(simple)), quetes = []; let doublons = 0, trop = 0;
  for (const l of String(texte).split(/\r?\n/)) { const q = lireLigne(l); if (!q) continue; const c = simple(q.nom); if (vus.has(c)) doublons++; else if (quetes.length >= MAX_LISTE) trop++; else { vus.add(c); quetes.push(q); } }
  return { quetes, doublons, trop };
}
