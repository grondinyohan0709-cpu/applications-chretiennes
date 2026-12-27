// Sauvegarde locale. Rien ne quitte l'appareil.
const CLE = "semence-demo-premium-v2:fruit-de-l-esprit:v1";
const vide = () => ({ version: 1, etapes: {}, notes: [], installationVue: false });

let etat = lire();
export let sauvegardeActive = true;

function lire() {
  try { return nettoyer(JSON.parse(localStorage.getItem(CLE))); } catch { return vide(); }
}

// Ne garde que ce que l'on connaît : protège l'application d'un fichier abîmé.
function nettoyer(d) {
  const p = vide();
  if (!d || typeof d !== "object") return p;
  const texte = (v, max = 100) => (typeof v === "string" ? v.slice(0, max) : "");
  p.installationVue = d.installationVue === true;
  for (const [id, e] of Object.entries(d.etapes || {})) if (e && typeof e === "object" && /^[a-z]+$/.test(id)) p.etapes[id] = {
    moment: Math.min(5, Math.max(0, Number(e.moment) || 0)), action: [0, 1, 2].includes(e.action) ? e.action : null,
    encours: e.encours === true, fini: e.fini === true, note: texte(e.note) || null, finiLe: texte(e.finiLe) || null, retourVu: e.retourVu === true
  };
  if (Array.isArray(d.notes)) for (const x of d.notes) if (x && texte(x.texte, 1e5).trim() && !isNaN(Date.parse(x.date))) p.notes.push({
    id: texte(x.id) || nouvelId(), qualite: texte(x.qualite) || null, genre: ["reflexion", "vecu", "libre"].includes(x.genre) ? x.genre : "libre", date: x.date, texte: texte(x.texte, 1e5)
  });
  return p;
}
const nouvelId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function enregistrer() {
  try { localStorage.setItem(CLE, JSON.stringify(etat)); sauvegardeActive = true; } catch { sauvegardeActive = false; }
}
export const recharger = () => { etat = lire(); };
export const surAutreOnglet = f => addEventListener("storage", e => { if (e.key === CLE || e.key === null) { recharger(); f(); } });

/* Étapes */
export const etape = id => etat.etapes[id] || { moment: 0, action: null, encours: false, fini: false, note: null, finiLe: null, retourVu: false };
export function majEtape(id, champs) { etat.etapes[id] = { ...etape(id), ...champs }; enregistrer(); }
export const refaireEtape = id => majEtape(id, { moment: 1, action: null, encours: true, note: null, retourVu: true });
export function remettreAZero(id) { delete etat.etapes[id]; enregistrer(); }
export function recommencer() { etat.etapes = {}; enregistrer(); }

/* Notes */
export const notes = () => [...etat.notes].sort((a, b) => b.date.localeCompare(a.date));
export const note = id => etat.notes.find(x => x.id === id);
export function ecrireNote({ id = null, qualite = null, genre = "libre", texte }) {
  const existante = id && note(id);
  if (!texte.trim()) { if (existante) supprimerNote(id); return null; }
  if (existante) existante.texte = texte;
  else { id = nouvelId(); etat.notes.push({ id, qualite, genre, date: new Date().toISOString(), texte }); }
  enregistrer();
  return id;
}
export function supprimerNote(id) { etat.notes = etat.notes.filter(x => x.id !== id); enregistrer(); }

/* Installation, copie de sécurité, effacement */
export const installationVue = () => etat.installationVue;
export function masquerInstallation() { etat.installationVue = true; enregistrer(); }
export const exporter = () => JSON.stringify({ application: "fruit-de-l-esprit-demo-premium-v2", ...etat }, null, 2);
export function importer(contenu) {
  const brut = JSON.parse(contenu);
  if (brut?.application !== "fruit-de-l-esprit-demo-premium-v2") throw new Error("fichier inconnu");
  const d = nettoyer(brut), connus = new Set(etat.notes.map(x => x.id));
  const ajoutees = d.notes.filter(x => !connus.has(x.id));
  etat.notes.push(...ajoutees);
  for (const [id, e] of Object.entries(d.etapes)) if (!etat.etapes[id] || (e.fini && !etat.etapes[id].fini)) etat.etapes[id] = e;
  enregistrer();
  return ajoutees.length;
}
export function toutEffacer() { etat = vide(); try { localStorage.removeItem(CLE); } catch { sauvegardeActive = false; } }
