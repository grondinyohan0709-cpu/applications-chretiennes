// Dessine le personnage et change la couleur de sa peau et de ses cheveux, sans rien envoyer : tout se passe dans la page.
// images/tenue-N.webp : le personnage détouré. images/masque-N.webp : rouge = peau, vert = cheveux.
import { TEINTS, CHEVEUX } from "./donnees.js";
// images/debout-N.webp : le même sans son socle, pour le poser dans un décor (mêmes coordonnées, donc mêmes masques).
export const L = 640, H = 960, H_DEBOUT = 870;
// Couleur et clarté de départ, mesurées sur chaque image : [clarté, rouge, vert, bleu]
const DEPART = { 1: [[121, 159, 91, 42], [57, 64, 38, 19]], 2: [[127, 167, 96, 43], [58, 68, 39, 17]], 3: [[129, 175, 96, 39], [55, 68, 35, 11]] };
const clarte = (r, v, b) => .3 * r + .59 * v + .11 * b, prets = new Map(), images = new Map();

const charger = src => { if (!images.has(src)) images.set(src, new Promise((oui, non) => { const i = new Image(); i.onload = () => oui(i); i.onerror = () => { images.delete(src); non(new Error(src)); }; i.src = src; })); return images.get(src); };
const toile = () => { const c = document.createElement("canvas"); c.width = L; c.height = H; return c; };

function teindre(p, m, canal, vers, [cl, dr, dv, db]) {
  if (!vers.c) return;
  const [cr, cv, cb] = vers.c, ref = clarte(dr, dv, db), doux = x => (x > 225 ? 225 + (x - 225) * .35 : x);
  for (let i = 0; i < p.length; i += 4) {
    const k = m[i + canal] / 255; if (!k || !p[i + 3]) continue;
    const r = p[i], v = p[i + 1], b = p[i + 2], c = clarte(r, v, b), x = Math.min(2.4, Math.max(.02, c / cl)), n = x < 1 ? x ** vers.f : 1 + (x - 1) * .45;
    const er = r - c * dr / ref, ev = Math.min(v - c * dv / ref, Math.max(er, 0) + 6), eb = b - c * db / ref; // la lumière dorée du décor
    p[i] = r + (doux(cr * n) + er * vers.g - r) * k; p[i + 1] = v + (doux(cv * n) + ev * vers.g - v) * k; p[i + 2] = b + (doux(cb * n) + eb * vers.g - b) * k;
  }
}
async function preparer(tenue, teint, cheveux, debout) {
  const c = toile(), x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(await charger(`images/${debout ? "debout" : "tenue"}-${tenue}.webp`), 0, 0, L, debout ? H_DEBOUT : H);
  if (TEINTS[teint].c || CHEVEUX[cheveux].c) {
    const y = toile().getContext("2d", { willReadFrequently: true }); y.drawImage(await charger(`images/masque-${tenue}.webp`), 0, 0, L, H);
    const d = x.getImageData(0, 0, L, H), m = y.getImageData(0, 0, L, H).data;
    teindre(d.data, m, 0, TEINTS[teint], DEPART[tenue][0]); teindre(d.data, m, 1, CHEVEUX[cheveux], DEPART[tenue][1]); x.putImageData(d, 0, 0);
  }
  return c;
}
// L'ombre au sol, sous chaque pied : sans elle, le personnage flotte.
function ombre(x) { for (const [cx, cy, rx, ry, a] of [[310, 850, 250, 18, .3], [222, 845, 105, 13, .55], [398, 855, 105, 12, .55]]) { x.save(); x.translate(cx, cy); x.scale(rx, ry); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgb(40 22 6 / ${a})`); g.addColorStop(.5, `rgb(40 22 6 / ${a * .55})`); g.addColorStop(1, "rgb(40 22 6 / 0)"); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); } }
export async function peindre(cible, tenue, teint, cheveux, debout = false) {
  const cle = [tenue, teint, cheveux, ...(debout ? ["debout"] : [])].join(); cible.dataset.voulu = cle;
  if (!prets.has(cle)) { if (prets.size > 5) prets.delete(prets.keys().next().value); prets.set(cle, preparer(tenue, teint, cheveux, debout)); }
  try { const c = await prets.get(cle); if (cible.dataset.voulu !== cle) return; cible.width = L; cible.height = debout ? H_DEBOUT : H; const x = cible.getContext("2d"); if (debout) ombre(x); x.drawImage(c, 0, 0); cible.dataset.peint = cle; } catch { prets.delete(cle); }
}
