// Règles du jeu, sans aucun affichage. Chaque fonction modifie la partie reçue.
export const MIN = 3, MAX = 20;
export const POINTS = { civil: 2, intrus: 2, sansmot: 3 };
export const cle = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/[^a-z0-9]+/g, " ").trim();
export const clePaire = (a, b) => [cle(a), cle(b)].sort().join("|");

const hasard = n => { const max = Math.floor(2 ** 32 / n) * n; let x; do x = crypto.getRandomValues(new Uint32Array(1))[0]; while (x >= max); return x % n; };
const melange = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = hasard(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };

// Les civils sont toujours plus nombreux que leurs adversaires au départ.
export const adversairesMax = n => Math.max(1, Math.floor((n - 1) / 2));
export const conseil = n => n < 5 ? { intrus: 1, sansmot: 0 } : n < 7 ? { intrus: 1, sansmot: 1 } : n < 10 ? { intrus: 2, sansmot: 1 } : n < 15 ? { intrus: 3, sansmot: 1 } : { intrus: 4, sansmot: 2 };
export function borner({ intrus, sansmot }, n) {
  const max = adversairesMax(n); intrus = Math.min(Math.max(0, intrus), max); sansmot = Math.min(Math.max(0, sansmot), max - intrus);
  return intrus + sansmot ? { intrus, sansmot } : { intrus: 1, sansmot: 0 };
}

export function creerPartie(noms, reglage, paire) {
  const n = noms.length, { intrus, sansmot } = borner(reglage, n);
  if (n < MIN || n > MAX) throw new Error("nombre de joueurs");
  const roles = melange([...Array(intrus).fill("intrus"), ...Array(sansmot).fill("sansmot"), ...Array(n - intrus - sansmot).fill("civil")]);
  const mots = hasard(2) ? [paire.a, paire.b] : [paire.b, paire.a];
  const p = { joueurs: noms.map((nom, i) => ({ nom, role: roles[i], vivant: true })), mots: { civil: mots[0], intrus: mots[1] }, pack: paire.pack, descriptions: paire.descriptions || [],
    phase: "mots", rang: 0, manche: 1, premier: 0, votes: {}, candidats: null, sorti: null, compte: null, gagnant: null, devine: null };
  p.premier = tirerPremier(p);
  return p;
}
export const vivants = p => p.joueurs.map((j, i) => i).filter(i => p.joueurs[i].vivant);
export const combien = (p, role) => p.joueurs.filter(j => j.vivant && j.role === role).length;
export const motDe = (p, i) => p.mots[p.joueurs[i].role] ?? null;
// Le Sans-mot ne parle jamais en premier : il n'aurait aucun indice pour se cacher.
function tirerPremier(p) { const l = vivants(p).filter(i => p.joueurs[i].role !== "sansmot"); return l[hasard(l.length)]; }
export function ordre(p) { const v = vivants(p), k = v.indexOf(p.premier); return [...v.slice(k), ...v.slice(0, k)]; }

export function motVu(p) { if (++p.rang >= p.joueurs.length) p.phase = "indices"; }
export function ouvrirVote(p, candidats = null) { p.phase = "vote"; p.rang = 0; p.votes = {}; p.candidats = candidats; }
export const votant = p => vivants(p)[p.rang];
export const choixPossibles = p => (p.candidats || vivants(p)).filter(i => i !== votant(p));
export function voter(p, cible) {
  if (p.phase !== "vote" || !choixPossibles(p).includes(cible)) throw new Error("vote impossible");
  p.votes[votant(p)] = cible;
  if (++p.rang >= vivants(p).length) p.phase = "depouillement";
}
export function depouiller(p) {
  const c = {}; for (const v of Object.values(p.votes)) c[v] = (c[v] || 0) + 1;
  const haut = Math.max(...Object.values(c)), tete = Object.keys(c).filter(i => c[i] === haut).map(Number);
  p.compte = c; p.votes = {};
  if (tete.length > 1) { // première égalité : nouveau vote entre les ex aequo ; seconde : personne ne sort
    p.egalite = tete; p.phase = p.candidats ? "personne" : "egalite"; return;
  }
  p.sorti = tete[0]; p.joueurs[tete[0]].vivant = false; p.phase = "sortie"; p.candidats = null;
}
export function apresSortie(p) {
  if (p.joueurs[p.sorti].role === "sansmot") { p.phase = "devine"; return; }
  continuer(p);
}
export function deviner(p, essai) {
  p.devine = { nom: p.joueurs[p.sorti].nom, essai: essai.trim().slice(0, 60), juste: ressemble(essai, p.mots.civil) && cle(essai) !== cle(p.mots.intrus) };
  if (p.devine.juste) terminer(p, "sansmot"); else p.phase = "rate";
}
export function continuer(p) {
  const g = p.phase === "personne" ? null : vainqueur(p);
  if (g) return terminer(p, g);
  p.phase = "indices"; p.manche++; p.candidats = p.sorti = p.compte = p.egalite = null; p.premier = tirerPremier(p);
}
export function vainqueur(p) {
  const c = combien(p, "civil"), i = combien(p, "intrus"), s = combien(p, "sansmot");
  if (!i && !s) return "civil";
  if (i && i + s >= c) return "intrus";
  if (!i && c <= 1) return "sansmot";
  return null;
}
function terminer(p, camp) { p.gagnant = camp; p.phase = "fin"; }
export const gains = p => p.joueurs.map(j => ({ nom: j.nom, points: j.role === p.gagnant ? POINTS[j.role] : 0 }));

// Accepte les accents oubliés, l'article en trop et une faute de frappe.
export function ressemble(a, b) {
  const net = t => cle(t).replace(/^(le|la|les|l|un|une|du|de la|livre de|livre d)( |$)/, "");
  a = net(a); b = net(b); if (!a) return false; if (a === b) return true;
  return b.length > 5 && ecart(a, b) === 1;
}
function ecart(a, b) {
  if (Math.abs(a.length - b.length) > 1) return 2;
  let l = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { const m = [i]; for (let j = 1; j <= b.length; j++) m[j] = Math.min(m[j - 1] + 1, l[j] + 1, l[j - 1] + (a[i - 1] !== b[j - 1])); l = m; }
  return l[b.length];
}

// Tire une paire jamais jouée parmi celles proposées. Quand tout a été joué, on recommence.
export function tirerPaire(paires, jouees) {
  const uniques = [...new Map(paires.map(p => [clePaire(p.a, p.b), p])).values()];
  if (!uniques.length) return null;
  const neuves = uniques.filter(p => !jouees.includes(clePaire(p.a, p.b)));
  const l = neuves.length ? neuves : uniques;
  return { paire: l[hasard(l.length)], recommence: !neuves.length };
}

/* Lecture d'une liste : « Moïse ; Aaron », avec deux descriptions facultatives.
   Séparateurs acceptés : point-virgule, tabulation, ou virgule s'il n'y a rien d'autre. */
const LIMITE = { mot: 40, texte: 120, paires: 500 };
function decouper(l) {
  const sep = l.includes(";") ? ";" : l.includes("\t") ? "\t" : ",", r = [""]; let dans = false;
  for (let i = 0; i < l.length; i++) {
    const c = l[i];
    if (c === '"' && (dans || !r.at(-1).trim())) { if (dans && l[i + 1] === '"') { r[r.length - 1] += '"'; i++; } else dans = !dans; }
    else if (c === sep && !dans) r.push(""); else r[r.length - 1] += c;
  }
  return r.map(x => x.replace(/\s+/g, " ").trim());
}
export function lireListe(texte) {
  const paires = [], erreurs = [], vues = new Map();
  String(texte).replace(/^\uFEFF/, "").split(/\r\n|\r|\n/).forEach((brut, i) => {
    const ligne = i + 1, contenu = brut.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, ""); if (!contenu.trim() || /^\s*(#|```)/.test(contenu)) return;
    const non = raison => erreurs.push({ ligne, texte: brut.trim().slice(0, 60), raison });
    const [a = "", b = "", da = "", db = "", ...reste] = decouper(contenu);
    if (/^(mot|word)/.test(cle(a)) && /^(mot|word)/.test(cle(b))) return; // ligne de titres d'un tableau
    if (!cle(a) || !cle(b)) return non("il manque un mot");
    if (reste.some(Boolean)) return non("trop d’éléments");
    if (a.length > LIMITE.mot || b.length > LIMITE.mot) return non("mot trop long (40 caractères maximum)");
    if (cle(a) === cle(b)) return non("les deux mots sont identiques");
    const k = clePaire(a, b); if (vues.has(k)) return non(`doublon de la ligne ${vues.get(k)}`);
    if (paires.length >= LIMITE.paires) return non("500 paires maximum");
    vues.set(k, ligne); paires.push({ a, b, da: da.slice(0, LIMITE.texte), db: db.slice(0, LIMITE.texte) });
  });
  return { paires, erreurs };
}
const cote = t => /[;"\t]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
export const ecrireListe = paires => paires.map(p => [p.a, p.b, ...(p.da || p.db ? [p.da, p.db] : [])].map(x => cote(x || "")).join(" ; ")).join("\n");
