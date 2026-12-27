// Vérifie les règles de Sept Fois sans navigateur : node tests/sept-fois-regles.mjs [French.xml]
import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { VISUELS, trouve, visuel } from "../sept-fois/visuels.js"; import { lireListe, lireRythme } from "../sept-fois/liste.js"; import { readdirSync } from "node:fs";
import * as R from "../sept-fois/regles.js"; import { GROUPES, CONSIGNE, IDEES, DOMAINES, TITRES, TENUES, DECORS, DU_JOUR, VERSETS } from "../sept-fois/donnees.js";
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
// Semaine type : trois semaines au moins, aujourd'hui à part, un jour sans quête prévue n'est jamais « creux »
{ const F = {}, auj = "2026-12-28"; assert.equal(R.semaineType({}, auj).attente, 21); assert.equal(R.semaineType({ "2026-12-18": f(1) }, auj).attente, 11);
  for (let i = 0; i <= 70; i++) { const d = R.decaler(auj, -i); if (R.jourSemaine(d) !== 2 || i > 50) F[d] = f(1); } const t = R.semaineType(F, auj); assert.deepEqual(t.jours.map(x => x.passes), [8, 8, 8, 8, 8, 8, 8]); assert.deepEqual([t.creux, t.forts, t.jours[2].actifs], [[2], [], 1]);
  assert.deepEqual(R.semaineType(F, auj, i => i === 2).creux, []); const u = {}; for (let i = 1; i < 57; i += 7) u[R.decaler(auj, -i)] = f(1); assert.deepEqual([R.semaineType(u, auj).creux, R.semaineType(u, auj).forts], [[], [6]]); }
// Tenues : numéros et niveaux uniques, images présentes, étapes d'origine intactes
assert.equal(new Set(TENUES.map(t => t.n)).size, TENUES.length); assert.deepEqual(TENUES.map(t => t.niveau), [...new Set(TENUES.map(t => t.niveau))].sort((a, b) => a - b)); assert.deepEqual([1, 2, 3].map(n => TENUES.find(t => t.n === n).niveau), [1, 5, 10]);
for (const t of TENUES) for (const i of [`tenue-${t.n}`, `masque-${t.masque}`]) assert(readFileSync(new URL(`../sept-fois/images/${i}.webp`, import.meta.url)).length > 5000);
assert.equal(DU_JOUR.length, 7); assert.equal(TENUES[0].niveau, 1); assert.equal(DECORS[0].niveau, 1); assert.equal(TITRES[0][0], 1);
assert.doesNotMatch(readFileSync(new URL("../sept-fois/donnees.js", import.meta.url), "utf8") + readFileSync(new URL("../sept-fois/app.js", import.meta.url), "utf8"), /[\u2013\u2014]/, "pas de tiret long");
// Visuels : chaque nom a son image, et la copie hors ligne les connaît toutes
const ids = Object.keys(VISUELS).sort(), lireF = f => readFileSync(new URL("../sept-fois/" + f, import.meta.url), "utf8"); assert.equal(ids.length, 48);
assert.deepEqual(readdirSync(new URL("../sept-fois/images/visuels/", import.meta.url)).map(f => f.replace(".webp", "")).sort(), ids); assert.deepEqual(lireF("sw.js").match(/VISUELS = "([^"]+)"/)[1].split(" ").sort(), ids);
for (const i of ids) assert(DOMAINES[VISUELS[i].domaine], i); for (const i of IDEES) assert(trouve(i.nom), i.nom);
for (const [n, v] of Object.entries({ "Boire de l’eau": "bouteille-eau", "Boire un café": "tasse-fumante", "BOIRE DU THÉ": "tasse-fumante", "Aller au lit à 22 h": "lune", "Faire mon lit": "lit", "Lire un psaume": "bible", "Lire 10 pages": "livre-ouvert", "Faire les courses": "sac-courses", "Faire une course": "chronometre", "Faire 10 000 pas": "basket-marche", "Écrire un livre": "crayon", "Groupe de jeunes": "relations", "Noter 3 gratitudes": "coeur", "Petit-déjeuner sans sucre": "repas", "Prier": "priere", "Xyz": "" })) assert.equal(trouve(n), v, n);
assert.equal(visuel({ nom: "Xyz", domaine: "repos" }), "lune"); assert.equal(visuel({ nom: "Xyz" }), "etoile"); assert.equal(visuel({ nom: "Lire", visuel: "velo" }), "velo"); assert.equal(visuel({ nom: "Lire", visuel: "constructor" }), "livre-ouvert");
// Listes collées
const J7 = [0, 1, 2, 3, 4, 5, 6]; for (const [t, r] of [["tous les jours", J7], ["en semaine", [0, 1, 2, 3, 4]], ["le week-end", [5, 6]], ["du vendredi au lundi", [0, 4, 5, 6]], ["Lundi, mercredi et vendredi", [0, 2, 4]], ["les dimanches", [6]], ["7 fois par semaine", J7], ["3 fois par semaine", 3], ["deux fois/semaine", 2], ["3x par semaine", 3], ["0 fois par semaine", null], ["demain", null], ["", null]]) { const x = lireRythme(t); assert.deepEqual(x && (x.fois || x.jours), r, t); }
const lot = lireListe("Matin :\n\n- Courir 3 fois par semaine\r\n2. Lire 10 pages ; Lire une page ; moyen ; en semaine\n[ ] appeler maman (le dimanche)\n* **Sport** | 5 minutes | grand | lundi, jeudi\n10 pompes\ncourir\n FAIRE mon lit\n---\nPrier", ["Faire mon lit"]);
assert.deepEqual(lot.quetes.map(x => [x.nom, x.courte, x.taille, x.rythme.fois || x.rythme.jours.join(""), x.domaine]), [["Courir", "", 1, 3, "corps"], ["Lire 10 pages", "Lire une page", 2, "01234", "travail"], ["Appeler maman", "", 1, "6", "relations"], ["Sport", "5 minutes", 3, "03", "corps"], ["10 pompes", "", 1, "0123456", "corps"], ["Prier", "", 1, "0123456", "dieu"]]); assert.equal(lot.doublons, 2);
assert.equal(lireListe(Array.from({ length: 40 }, (_, i) => "Quête " + i).join("\n")).trop, 10); assert(lireListe("mot ".repeat(40)).quetes[0].nom.length <= 60); assert.equal(lireListe("😀\n;;;\n…").quetes.length, 0);
for (const g of GROUPES) { const l = lireListe(g.quetes).quetes; assert.equal(l.length, 3, g.nom); for (const x of l) assert(trouve(x.nom) && x.courte && VISUELS[g.visuel], x.nom); } assert(lireListe(GROUPES[4].quetes).quetes.every(x => x.domaine === "dieu")); assert.equal(lireListe(CONSIGNE.split("\n").pop()).quetes[0].rythme.fois, 3);
for (const a of ["sept-fois", "parabole", "fruit-de-l-esprit", "semence"]) assert.doesNotMatch(lireF("../" + a + "/style.css").replace(/(min|max)-height: \d+dvh/g, ""), /dvh/, a + " : une taille en dvh change pendant le défilement, utiliser svh");
assert.doesNotMatch(lireF("visuels.js"), /[\u2013\u2014]/);
console.log("ok    règles, visuels et listes");
if (process.argv[2]) {
  const xml = readFileSync(process.argv[2], "utf8"), L = { Proverbes: "PRO", Psaume: "PSA", "Éphésiens": "EPH", Luc: "LUK", Galates: "GAL", Lamentations: "LAM", "1 Corinthiens": "1CO" };
  const mots = t => t.toLowerCase().replace("épuisés", "épuisées").replace(/œ/g, "oe").replace(/[^\p{L}]+/gu, " ").trim(); // « épuisés » : coquille connue de ce fichier
  for (const v of [...DU_JOUR, ...Object.values(VERSETS)]) { const [, l, c, a, z, partie] = v.ref.match(/^(.+) (\d+)\.(\d+)(?:-(\d+))?(a)?$/); let t = ""; for (let n = +a; n <= +(z || a); n++) t += " " + xml.match(new RegExp(`id="b\\.${L[l]}\\.${c}\\.${n}"[^>]*>([^<]*)<`))[1]; partie ? assert(mots(t).startsWith(mots(v.texte)), v.ref) : assert.equal(mots(v.texte), mots(t), v.ref); }
  console.log("ok    versets");
}
