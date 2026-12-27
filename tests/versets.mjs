// Compare chaque verset de l'application à un texte de référence Louis Segond 1910.
//   node tests/versets.mjs chemin/vers/French.xml
// Fichier : https://raw.githubusercontent.com/christos-c/bible-corpus/master/bibles/French.xml
import { readFileSync } from "node:fs";
import { QUALITES, GALATES, CEP } from "../fruit-de-l-esprit/donnees.js";
const xml = readFileSync(process.argv[2], "utf8");
const L = { "1 Jean": "1JO", Jean: "JOH", Jacques: "JAM", "Éphésiens": "EPH", Galates: "GAL", Lamentations: "LAM", Matthieu: "MAT", Tite: "TIT", Habacuc: "HAB", Romains: "ROM", Philippiens: "PHI", Psaume: "PSA", Colossiens: "COL", Luc: "LUK", "2 Timothée": "2TI", "Ésaïe": "ISA", "1 Corinthiens": "1CO", Proverbes: "PRO" };
// Coquille connue de ce fichier (« épuisés ») : bible.com, biblia.com et studylight.org donnent « épuisées ».
const corrige = t => t.replace("ne sont pas épuisés", "ne sont pas épuisées");
const lire = ref => { const [, l, c, a, z] = ref.match(/^(.+) (\d+)\.(\d+)(?:-(\d+))?$/); let t = ""; for (let v = +a; v <= +(z || a); v++) { const m = xml.match(new RegExp(`id="b\\.${L[l]}\\.${c}\\.${v}"[^>]*>([^<]*)<`)); if (!m) return null; t += " " + m[1].trim(); } return corrige(t); };
const mots = t => t.toLowerCase().replace(/œ/g, "oe").replace(/[’`']/g, " ").replace(/[^\p{L}\s]/gu, " ").split(/\s+/).filter(Boolean).join(" ");
let ko = 0;
for (const { ref, verset, texte } of [GALATES, CEP, ...QUALITES]) { const s = lire(ref), ok = s && mots(s) === mots(verset || texte); if (!ok) ko++; console.log(ok ? "ok " : "ÉCART", ref, ok ? "" : `\n  app: ${mots(verset || texte)}\n  ref: ${s && mots(s)}`); }
for (const q of QUALITES) for (const [ref, theme] of q.aussi) { const s = lire(ref); if (!s) ko++; console.log(s ? "ok " : "INTROUVABLE", `${ref} (${theme})${process.argv[3] ? s : ""}`); }
process.exit(ko ? 1 : 0);
