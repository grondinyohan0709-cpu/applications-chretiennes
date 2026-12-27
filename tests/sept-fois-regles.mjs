// Vérifie les règles de Sept Fois sans navigateur : node tests/sept-fois-regles.mjs [French.xml]
import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import * as R from "../sept-fois/regles.js"; import { IDEES, DOMAINES, TITRES, TENUES, DECORS, DU_JOUR, VERSETS } from "../sept-fois/donnees.js";
assert.deepEqual([5, 10, 15, 20].map(R.seuil), [280, 1080, 2380, 4180]);
for (let x = 0, avant = 1; x < 9000; x++) { const v = R.niveau(x); assert(v.n >= avant && v.part >= 0 && v.part < 1 && R.niveau(x + v.reste).n === v.n + 1 && R.niveau(x + v.reste - 1).n === v.n); avant = v.n; }
assert.equal(R.niveau(1e9).n, 99);
// Jours : changements d'heure, fin de mois, année bissextile
for (const [a, n, b] of [["2026-02-28", 1, "2026-03-01"], ["2028-02-28", 1, "2028-02-29"], ["2026-12-31", 1, "2027-01-01"], ["2026-03-29", -1, "2026-03-28"], ["2026-10-25", 1, "2026-10-26"]]) { assert.equal(R.decaler(a, n), b); assert.equal(R.ecart(a, b), n); }
assert.equal(R.jourSemaine("2026-12-28"), 0); assert(!R.joursValides("2026-02-30") && !R.joursValides("__proto__") && R.joursValides("2026-02-28"));
const f = (n, xp = 5) => Object.fromEntries(Array.from({ length: n }, (_, i) => ["a" + i, { xp }])), q = (t, points = true) => ({ id: "z", taille: t, points });
assert.deepEqual([1, 2, 3].map(t => [R.gain(q(t)), R.gain(q(t), {}, true)]), [[5, 5], [10, 5], [20, 10]]); assert.equal(R.gain(q(3, false)), 0);
assert.equal(R.gain(q(1), f(4)), 5); assert.equal(R.gain(q(1), f(5)), 0); assert.equal(R.gain(q(1), f(9, 0)), 5, "les quêtes sans points ne prennent pas de place");
// Le 7 : jours espacés, jamais de retour à zéro
const faits = {}; let j = "2026-01-01"; for (let i = 1; i <= 15; i++) { faits[j] = f(1); const p = R.pierres(faits, j); assert.equal(p.posees, i % 7 || 7); assert.equal(p.finis, Math.floor(i / 7)); j = R.decaler(j, 1 + (i * 5) % 9); }
assert.equal(R.pierres(faits, "2027-01-01").posees, 1); assert.equal(R.absence({}, j), 0); assert.equal(R.absence({ "2026-01-01": f(1) }, "2026-01-04"), 3); assert.equal(R.actifsSur({ "2026-01-01": f(1), "2026-01-28": f(1), "2026-01-29": f(1) }, "2026-01-28"), 2);
// Quête de la semaine
const s = { id: "z", rythme: { genre: "semaine", fois: 2 } }, w = { "2026-12-28": { z: {} }, "2026-12-29": { z: {} }, "2026-12-27": { z: {} } };
assert.equal(R.foisCetteSemaine(w, "z", "2026-12-30"), 2); assert(!R.aFaire(s, w, "2026-12-30") && R.aFaire(s, w, "2026-12-29") && R.aFaire(s, w, "2027-01-04"));
assert(R.prevue({ rythme: { genre: "jours", jours: [0] } }, "2026-12-28") && !R.prevue({ rythme: { genre: "jours", jours: [0] } }, "2026-12-29"));
for (const i of IDEES) assert(DOMAINES[i.domaine] && i.nom.length <= 60 && i.courte && i.courte.length <= 60, i.nom);
assert.equal(DU_JOUR.length, 7); assert.equal(TENUES[0].niveau, 1); assert.equal(DECORS[0].niveau, 1); assert.equal(TITRES[0][0], 1);
assert.doesNotMatch(readFileSync(new URL("../sept-fois/donnees.js", import.meta.url), "utf8") + readFileSync(new URL("../sept-fois/app.js", import.meta.url), "utf8"), /[\u2013\u2014]/, "pas de tiret long");
console.log("ok    règles");
if (process.argv[2]) {
  const xml = readFileSync(process.argv[2], "utf8"), L = { Proverbes: "PRO", Psaume: "PSA", "Éphésiens": "EPH", Luc: "LUK", Galates: "GAL", Lamentations: "LAM", "1 Corinthiens": "1CO" };
  const mots = t => t.toLowerCase().replace("épuisés", "épuisées").replace(/œ/g, "oe").replace(/[^\p{L}]+/gu, " ").trim(); // « épuisés » : coquille connue de ce fichier
  for (const v of [...DU_JOUR, ...Object.values(VERSETS)]) { const [, l, c, a, z, partie] = v.ref.match(/^(.+) (\d+)\.(\d+)(?:-(\d+))?(a)?$/); let t = ""; for (let n = +a; n <= +(z || a); n++) t += " " + xml.match(new RegExp(`id="b\\.${L[l]}\\.${c}\\.${n}"[^>]*>([^<]*)<`))[1]; partie ? assert(mots(t).startsWith(mots(v.texte)), v.ref) : assert.equal(mots(v.texte), mots(t), v.ref); }
  console.log("ok    versets");
}
