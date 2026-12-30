// Vérifie le socle de Sept Fois 2 sans navigateur : node tests/sept-fois-v2.mjs [--bilan]
// Toutes les données sont inventées. Les valeurs attendues sont écrites à la main, pas recalculées avec le code testé.
import assert from "node:assert/strict";
import * as C from "../sept-fois/cycles.js"; import * as A from "../sept-fois/acquis.js"; import { EQUIPEMENTS, LIEUX } from "../sept-fois/collections.js"; import * as G from "../sept-fois/dessins.js";
import * as M from "../sept-fois/migration.js"; import * as S from "../sept-fois/stockage-v2.js";
import * as R from "../sept-fois/regles.js"; import { TITRES, TENUES, DECORS, DOMAINES } from "../sept-fois/donnees.js";

const jour = n => R.decaler("2026-11-02", n), suite = (n, debut = 0, pas = 1) => Array.from({ length: n }, (_, i) => jour(debut + i * pas));
const Q = (id, nom, domaine, plus = {}) => ({ id, nom, courte: "", domaine, visuel: "", taille: 2, points: domaine !== "dieu", rythme: { genre: "jours", jours: [0, 1, 2, 3, 4, 5, 6] }, pause: false, ...plus });
const poser = (faits, id, nom, jours, xp, courtes = []) => { jours.forEach((j, i) => { (faits[j] ??= {})[id] = { xp, courte: courtes.includes(i), nom }; }); return faits; };

/* Une personne inventée : sept quêtes, dont une en pause et une retirée. */
export function exemple() {
  const faits = {};
  poser(faits, "marche", "Marcher 20 minutes", suite(24), 10, [2, 5, 11]);          // 24 = 3 cycles et 3 pierres
  poser(faits, "priere", "Prendre un temps de prière", suite(21), 0);               // 21 = 3 cycles
  poser(faits, "lit", "Faire mon lit", suite(13, 0, 2), 5);                         // 13 = 1 cycle et 6 pierres
  poser(faits, "tel", "Poser le téléphone", suite(9, 3), 10);                       // 9 = 1 cycle et 2 pierres
  poser(faits, "guitare", "Jouer de la guitare", suite(8, 30, 3), 10);              // 8 = 1 cycle et 1 pierre, quête retirée
  poser(faits, "ami", "Prendre des nouvelles", suite(4, 1, 7), 5);                  // 4 = 0 cycle et 4 pierres
  faits[jour(40)] = { ...faits[jour(40)], lit: { xp: 0, courte: false, nom: "Faire mon lit" } }; // au-delà de l'ancien plafond : lit = 14 = 2 cycles
  return { version: 1, faits, niveauVu: 8, retourVu: "2026-12-01", installationVue: true, perso: { teint: "miel", cheveux: "roux", decor: "olivier", tenue: 2 },
    quetes: [Q("marche", "Marcher 20 minutes", "corps", { courte: "Marcher 5 minutes", visuel: "basket-marche" }), Q("priere", "Prendre un temps de prière", "dieu"), Q("lit", "Faire mon lit", "maison", { taille: 1 }), Q("tel", "Poser le téléphone", "repos", { pause: true }), Q("ami", "Prendre des nouvelles", "relations", { taille: 1, rythme: { genre: "semaine", fois: 1 } }), Q("neuf", "Lire 10 pages", "travail")],
    recompenses: [{ id: "r1", nom: "Un café", niveau: 3, prise: true }, { id: "r2", nom: "Un livre", niveau: 6, prise: false }, { id: "r3", nom: "Un week-end", niveau: 20, prise: false }] };
}
const compte = f => Object.values(f).reduce((t, j) => t + Object.keys(j).length, 0);
class Stock { constructor(x = {}) { this.m = new Map(Object.entries(x)); this.refus = () => false; } getItem(k) { return this.m.has(k) ? this.m.get(k) : null; } setItem(k, v) { if (this.refus(k)) throw new Error("plein"); this.m.set(k, String(v)); } removeItem(k) { this.m.delete(k); } }
const avec = x => new Stock({ [S.V1]: JSON.stringify(x) }), midi = j => new Date(`${j}T12:00:00`), H = (id, domaine = "physique") => ({ id, nom: id, domaine });
const V2 = (...h) => { const d = M.vide(); for (const x of h) S.ecrireHabitude(d, x); return d; };

const cyclesFaux = n => { const d = V2(H("a")); for (let i = 0; i < n * 7; i++) (d.faits[R.decaler("2020-01-01", i)] ??= {}).a = { type: "normale", domaine: "physique", saisie: null, nom: "a" }; return d; };
const essais = {
  "restauration : l'ancien parcours est mis de côté, l'échange va et revient, et un manque de place ne change rien"() {
    const s = (x => ({ m: x, plein: false, getItem: k => x.get(k) ?? null, setItem(k, v) { if (this.plein) throw new Error("plein"); x.set(k, v); }, removeItem: k => x.delete(k) }))(new Map()), a = cyclesFaux(1), b = cyclesFaux(3); a.copie = "2026-12-01"; S.garder(s, a); const brut = s.getItem(S.V2); assert.equal(M.lireV2(a).donnees.copie, "2026-12-01"); assert.equal(M.lireV2({ ...a, copie: "hier" }).donnees.copie, null);
    s.plein = true; assert.equal(S.remplacer(s, b), false); assert.equal(s.getItem(S.V2), brut); s.plein = false; assert.equal(S.revenir(s), false);
    assert(S.remplacer(s, b)); assert.equal(C.profil(S.ouvrir(s).donnees).general.cycles, 3); assert.equal(C.profil(S.avantRestauration(s)).general.cycles, 1); assert(S.revenir(s)); assert.equal(s.getItem(S.V2), brut); assert(S.revenir(s)); assert.equal(C.profil(S.ouvrir(s).donnees).general.cycles, 3); S.toutEffacer(s); assert.equal(s.m.size, 0);
  },
  "pierres de mémoire et réflexions : une par fin de cycle, annulables, gardées à l'export et à la relecture"() {
    const d = cyclesFaux(1), j = "2020-01-07"; assert.equal(S.memoriser(d, "a", "hier", "x"), null); assert.equal(S.memoriser(d, "zz", j, "x"), null); S.memoriser(d, "a", j, "  Merci  "); S.memoriser(d, "a", j, "Merci encore"); assert.deepEqual(d.memoires.map(m => [m.habitude, m.jour, m.nom, m.texte]), [["a", j, d.habitudes[0].nom, "Merci encore"]]);
    const defaire = S.memoriser(d, "a", j, ""); assert.equal(d.memoires.length, 0); defaire(); d.reflexions.push({ id: "r1", jour: j, texte: "", fait: null, action: "Appeler", domaine: "relations" }); const x = S.preparerImport(S.exporter(d)).donnees; assert.deepEqual([x.memoires, x.reflexions], [d.memoires, d.reflexions]); assert.equal(C.profil(x).general.cycles, 1);
    assert.equal(S.ressentir(d, "a", "hier", { effort: 1 }), null); assert.equal(S.ressentir(d, "zz", j, { effort: 1 }), null); S.ressentir(d, "a", j, { effort: 9, texte: " Oui " }); S.ressentir(d, "a", j, { effort: 3, texte: "Oui" }); assert.deepEqual(d.ressentis.map(r => [r.habitude, r.jour, r.effort, r.texte]), [["a", j, 3, "Oui"]]);
    assert.equal(S.noterJournee(d, "hier", { humeur: 1 }), null); S.noterJournee(d, j, { energie: 2, humeur: NaN }); S.noterJournee(d, j, { energie: 1, humeur: 3, texte: " Bien " }); assert.deepEqual(d.journees, [{ jour: j, energie: 1, humeur: 3, sommeil: null, bas: false, haut: false, texte: "Bien" }]);
    const lu = S.preparerImport(S.exporter(d)); assert.deepEqual([lu.donnees.ressentis, lu.donnees.journees], [d.ressentis, d.journees]); S.annuler(lu.donnees, "a", j); assert.equal(M.lireV2(lu.donnees).donnees.ressentis.length, 1); const rendre = S.ressentir(d, "a", j, {}), rendreJ = S.noterJournee(d, j, {}); assert.deepEqual([d.ressentis, d.journees], [[], []]); rendre(); rendreJ(); assert.deepEqual([d.ressentis.length, d.journees.length], [1, 1]);
    const vieux = (id, habitude, x) => ({ id, habitude, jour: j, nom: "x", effort: null, energie: null, humeur: null, texte: "", ...x }), enLigne = { ...d, journees: undefined, ressentis: [vieux("r1", "a", { effort: 2, energie: 1, humeur: 3, texte: "Mot" }), vieux("r2", "b", { energie: 2, humeur: 3 })] }, repris = M.lireV2(enLigne);
    assert.deepEqual([repris.rejets, repris.donnees.journees, repris.donnees.ressentis.map(r => [r.id, r.effort, r.texte])], [0, [{ jour: j, energie: 2, humeur: 3, sommeil: null, bas: false, haut: false, texte: "" }], [["r1", 2, "Mot"]]]); assert.deepEqual(M.lireV2(repris.donnees).donnees, repris.donnees); assert.deepEqual(M.lireV2({ ...enLigne, journees: d.journees }).donnees.journees, d.journees);
    const cj = n => `2026-03-${String(n + 1).padStart(2, "0")}`, cx = { faits: {}, journees: [], ressentis: [] }; for (let n = 0; n < 14; n++) { cx.faits[cj(n)] = { q: {} }; cx.journees.push({ jour: cj(n), energie: n < 6 ? 3 : n < 10 ? 1 : 2, humeur: null }); cx.ressentis.push({ habitude: "q", jour: cj(n), effort: n < 5 ? 3 : n < 10 ? 1 : 1 + n % 3 }); }
    let cr = S.croiser(cx, "q", "energie"); assert.deepEqual([cr.total, cr.grille[2], cr.grille[0], cr.tendances], [14, [1, 0, 5], [4, 0, 0], [0, null, 2]]); assert.equal(S.croiser(cx, "q", "humeur").total, 0); assert.equal(S.croiser(cx, "autre", "energie").total, 0);
    delete cx.faits[cj(0)]; assert.equal(S.croiser(cx, "q", "energie").total, 13); cx.ressentis.length = 9; assert.deepEqual(S.croiser(cx, "q", "energie").tendances, [null, null, null]);
    const dur = M.lireV2({ ...d, proche: { nom: " Marie ", tel: "+262 692 00 00 00" }, journees: [{ jour: j, bas: true }, { jour: "2026-01-02", haut: "oui" }, { jour: "2026-01-03", sommeil: 3 }] }); assert.deepEqual([dur.rejets, dur.donnees.proche, dur.donnees.journees.map(x => [x.bas, x.haut, x.sommeil])], [1, { nom: "Marie", tel: "+262 692 00 00 00" }, [[true, false, null], [false, false, 3]]]); assert.deepEqual(S.preparerImport(S.exporter(dur.donnees)).donnees.proche, dur.donnees.proche); assert.deepEqual(M.lireV2(dur.donnees).donnees, dur.donnees);
    for (const p of [null, "x", { nom: "Marie" }, { nom: "", tel: "0692" }, { nom: "Marie", tel: "javascript:alert(1)" }, { nom: "Marie", tel: "12;34" }]) assert.equal(M.proche(p), null);
    const sans = M.lireV2({ ...d, ressentis: undefined, journees: undefined }); assert.deepEqual([sans.donnees.ressentis, sans.donnees.journees, sans.rejets], [[], [], 0]); assert.equal(M.lireV2({ ...d, ressentis: [null, { id: "q" }], journees: [null, { jour: j }] }).rejets, 4);
    S.annuler(x, "a", j); assert.equal(M.lireV2(x).donnees.memoires.length, 1); const v = M.lireV2({ ...x, memoires: undefined }); assert.deepEqual([v.donnees.memoires, v.rejets], [[], 0]);
  },
  "collections : 50 équipements et 20 décors, dans l'ordre, un seul élément changé, seuils du catalogue"() {
    assert.deepEqual([EQUIPEMENTS.length, LIEUX.length, new Set([...EQUIPEMENTS, ...LIEUX].map(x => x.id)).size], [50, 20, 70]);
    assert.deepEqual(LIEUX.map(x => x.seuil), [0, 1, 2, 3, 5, 7, 10, 14, 18, 22, 28, 34, 40, 47, 52, 62, 72, 82, 92, 104]); for (const L of [EQUIPEMENTS, LIEUX]) L.forEach((x, i) => assert(!i || x.seuil > L[i - 1].seuil));
    assert.deepEqual([EQUIPEMENTS[0].seuil, EQUIPEMENTS[9].seuil, EQUIPEMENTS[26].seuil, EQUIPEMENTS[49].seuil], [0, 14, 52, 104]); assert(EQUIPEMENTS.slice(1).every(x => x.piece)); assert.equal(EQUIPEMENTS.filter(x => x.premiere).length, 8);
  },
  "collections : ce que donnent 0, 1, 52, 103 et 104 cycles, d'un coup ou en plusieurs fois"() {
    for (const [n, t, l] of [[0, 1, 1], [1, 2, 2], [52, 27, 15], [103, 49, 19], [104, 50, 20], [130, 50, 20]]) { const d = cyclesFaux(n); A.accorder(d, "2027-01-01"); const K = Object.keys(d.droits.collection); assert.deepEqual([K.filter(k => k.startsWith("tenue")).length, K.filter(k => k.startsWith("decor")).length], [t, l], n); assert.equal(d.droits.aVoir.length, t + l - 2); const avant = JSON.stringify(d); assert.equal(A.accorder(d, "2027-06-01"), 0); assert.equal(JSON.stringify(d), avant); }
  },
  "collections : rien ne se perd (faits retirés, année nouvelle, seuils changés, export, import, double lecture)"() {
    const d = cyclesFaux(14); A.accorder(d, "2027-01-01"); d.perso.apparence = "tenue-09"; d.perso.lieu = "decor-08-soir"; const droits = JSON.stringify(d.droits); d.faits = {}; assert.equal(A.accorder(d, "2031-01-01"), 0); assert.equal(JSON.stringify(d.droits), droits);
    const { donnees: x } = S.preparerImport(S.exporter(d)); assert.equal(JSON.stringify(x.droits), droits); assert.deepEqual([A.tenuePortee(x).nom, A.lieuChoisi(x).nom], ["Cape du marcheur", "Soir"]); assert.equal(JSON.stringify(M.lireV2(x).donnees), JSON.stringify(x));
    x.droits.collection["tenue-77"] = "2027-02-02"; assert.equal(M.lireV2(x).donnees.droits.collection["tenue-77"], "2027-02-02"); // un droit d'une version future est gardé
    x.perso.apparence = "tenue-50"; assert.equal(A.tenuePortee(x).id, "tenue-01"); // jamais gagné : jamais porté
    const y = M.lireV2({ ...x, droits: { collection: { "<b>": 1, "tenue-03": "hier" }, aVoir: ["tenue-04", "tenue-03", "tenue-03"] }, perso: { apparence: "../x" } }).donnees; assert.deepEqual([y.droits.collection, y.droits.aVoir, y.perso.apparence], [{ "tenue-03": null }, ["tenue-03"], ""]);
  },
  "collections : une personne de la version 1 garde sa tenue, son teint et ses décors sous leur nouvelle image"() {
    const { donnees: d } = M.migrer(exemple()); A.accorder(d, "2027-01-01"); assert.deepEqual(d.droits.tenues, [1, 2]); assert.deepEqual(d.droits.decors, ["matin", "ciel", "olivier"]); assert.deepEqual([d.perso.apparence, d.perso.teint, A.tenuePortee(d), A.lieuChoisi(d).nom], ["origine", "miel", null, "Oliveraie"]);
    const p = exemple(); p.faits = {}; p.perso = { decor: "nuit" }; const n = M.migrer(p).donnees; A.accorder(n, "2027-01-01"); assert.equal(A.lieuChoisi(n).nom, "Nuit étoilée"); assert.equal(n.droits.collection["decor-12-nuit-etoilee"], null); assert.equal(n.perso.apparence, "tenue-01"); assert.deepEqual(n.droits.aVoir, []);
    const avant = JSON.stringify({ version: 2, habitudes: [], faits: {}, droits: { tenues: [1, 3], decors: ["matin"] } }), k = new Stock({ [S.V2]: avant }); const o = S.ouvrir(k); assert.equal(k.getItem(S.V2_COPIE), avant); assert.deepEqual(o.donnees.droits.tenues, [1, 3]);
  },
  "la version 1 figée est bien celle qui est en ligne"() {
    for (let xp = 0; xp < 12000; xp += 5) assert.equal(M.niveauV1(xp), R.niveau(xp).n);
    for (const d of Object.keys(DOMAINES)) assert(d in M.VERS_DOMAINE || ["repos", "autre"].includes(d), d);
    for (const [xp, titre] of [[0, "Premier pas"], [280, "Bonne foulée"], [1080, "Souffle long"], [2380, "Main ferme"], [4180, "Route tracée"]]) assert.equal(TITRES.filter(t => t[0] <= R.niveau(xp).n).pop()[1], titre);
    const d = M.migrer({ version: 1, quetes: [], faits: {}, niveauVu: 99 }).donnees; assert.deepEqual([...d.droits.tenues].sort(), TENUES.map(t => t.n).sort()); assert.deepEqual(d.droits.decors, DECORS.map(t => t.id)); assert.deepEqual(d.droits.titres, TITRES.map(t => t[1]));
  },
  "migration : cycles et reliquats de l'exemple, comptés à la main"() {
    const { bilan: b } = M.migrer(exemple()), v = Object.fromEntries(b.detail.map(x => [x.id, [x.actions, x.cycles, x.pierres, x.statut]]));
    assert.deepEqual(v, { marche: [24, 3, 3, "active"], priere: [21, 3, 0, "active"], lit: [14, 2, 0, "active"], tel: [9, 1, 2, "pause"], ami: [4, 0, 4, "active"], neuf: [0, 0, 0, "active"], guitare: [8, 1, 1, "archivee"] });
    assert.equal(b.faits, 80); assert.equal(b.nouveau.cycles, 10); assert.equal(b.nouveau.n, 3); assert.equal(b.nouveau.titre, "Explorateur"); assert.deepEqual([b.nouveau.suivant, b.nouveau.reste], [14, 4]);
    assert.deepEqual(b.habitudes, { actives: 5, pause: 1, archivees: 1 }); assert.equal(b.cyclesAClasser, 2); assert.equal(b.habitudesAClasser, 2); assert.equal(b.habitudesAConfirmer, 4);
    assert.deepEqual(b.domaines.map(x => [x.id, x.cycles, x.n]), [["spirituel", 3, 2], ["physique", 3, 2], ["relations", 0, 0], ["travail", 0, 0], ["quotidien", 2, 1], ["mental", 0, 0]]); assert.deepEqual(b.rejets, []);
  },
  "migration : ancien score archivé, jamais converti"() {
    const { donnees: d } = M.migrer(exemple()); // 24×10 + 13×5 + 9×10 + 8×10 + 4×5 = 495 ; jours : 0 à 24, huit de guitare, le 40 = 34
    assert.deepEqual(d.ancien, { xp: 495, niveau: 6, niveauVu: 8, titre: "Bonne foulée", joursActifs: 34, sept: 4 }); assert.equal(R.xpTotal(exemple().faits), 495);
    const cher = exemple(); for (const F of Object.values(cher.faits)) for (const f of Object.values(F)) f.xp = 20; assert.equal(M.migrer(cher).bilan.nouveau.cycles, 10);
  },
  "migration : aucun fait perdu ni inventé, aucune heure inventée"() {
    const x = exemple(), { donnees: d } = M.migrer(x); assert.equal(compte(d.faits), compte(x.faits));
    for (const [j, F] of Object.entries(x.faits)) for (const [h, f] of Object.entries(F)) { const n = d.faits[j][h]; assert.equal(n.type, f.courte ? "courte" : "normale"); assert.equal(n.xpV1, f.xp); assert.equal(n.nom, f.nom); assert.equal(n.saisie, null); }
    assert.equal(d.faits[jour(4)].priere.xpV1, 0); assert.equal(d.faits[jour(3)].tel.domaine, null); assert.equal(C.faitsDe(d.faits, "marche")[0].id, "marche.2026-11-02");
    assert.equal(C.cyclesDe(d.faits, "lit").cycles[0].cloture, jour(12)); assert.equal(C.cyclesDe(d.faits, "lit").cycles[1].cloture, jour(40));
  },
  "migration : quêtes, personnage, droits et récompenses conservés"() {
    const x = exemple(), { donnees: d } = M.migrer(x), h = id => d.habitudes.find(q => q.id === id);
    for (const q of x.quetes) { assert.equal(h(q.id).nom, q.nom); assert.equal(h(q.id).courte, q.courte); assert.equal(h(q.id).visuel, q.visuel); assert.deepEqual(h(q.id).rythme, q.rythme); assert.deepEqual(h(q.id).v1, { domaine: q.domaine, taille: q.taille }); }
    assert.equal(h("tel").statut, "pause"); assert.equal(h("guitare").nom, "Jouer de la guitare"); assert.equal(h("guitare").domaine, null); assert.deepEqual(d.perso, { ...x.perso, apparence: "", lieu: "" });
    assert.deepEqual(d.droits, { tenues: [1, 2], decors: ["matin", "ciel", "olivier"], titres: ["Premier pas", "Bonne foulée"], collection: {}, aVoir: [] });
    assert.deepEqual(d.recompenses.map(r => [r.id, r.niveauV1, r.etat]), [["r1", 3, "vecue"], ["r2", 6, "acquise"], ["r3", 20, "prevue"]]);
  },
  "migration : l'exemple du cahier, deux habitudes de 21 = six cycles, pas trois"() {
    const f = {}; poser(f, "a", "A", suite(21), 10); poser(f, "b", "B", suite(21), 10); const { donnees: d, bilan: b } = M.migrer({ version: 1, quetes: [Q("a", "A", "corps"), Q("b", "B", "maison")], faits: f }); assert.equal(d.ancien.sept, 3); assert.equal(b.nouveau.cycles, 6);
  },
  "migration : même résultat deux fois, et dans un autre ordre"() {
    const x = exemple(), avant = JSON.stringify(x), a = M.migrer(x); assert.deepEqual(M.migrer(x), a); assert.equal(JSON.stringify(x), avant);
    const y = exemple(); y.faits = Object.fromEntries(Object.entries(y.faits).reverse().map(([j, F]) => [j, Object.fromEntries(Object.entries(F).reverse())])); assert.equal(JSON.stringify(M.migrer(y).donnees.faits), JSON.stringify(a.donnees.faits)); assert.deepEqual(M.migrer(y).bilan.nouveau, a.bilan.nouveau);
  },
  "migration : ce qui est illisible est signalé, le reste passe"() {
    const x = exemple(); x.faits["2026-02-30"] = { marche: { xp: 10 } }; x.faits[jour(0)]["PAS VALIDE"] = { xp: 5 }; x.quetes.push(null, { id: "z" }, Q("marche", "Copie", "corps"));
    const { bilan: b } = M.migrer(x); assert.equal(b.rejets.length, 5); assert.equal(b.faits, 80);
    for (const mauvais of [null, [], 3, {}, { version: 2, quetes: [], faits: {} }, { version: 1, faits: {} }, { version: 1, quetes: [], faits: [] }]) assert.throws(() => M.migrer(mauvais), M.DonneesInvalides);
    const m = M.migrer({ version: 1, quetes: [Q("a", "Lire", "travail"), Q("b", "lire", "travail")], faits: {} }).bilan; assert.deepEqual(m.memeNom, [["a", "b"]]); // jamais fusionnées, seulement montrées
  },
  "stockage : passage, réouverture, clé d'origine intacte"() {
    const s = avec(exemple()), brut = s.getItem(S.V1), a = S.ouvrir(s); assert.equal(a.etat, "migre"); assert.equal(s.getItem(S.V1), brut); assert.equal(s.getItem(S.V1_COPIE), brut);
    const b = S.ouvrir(s); assert.equal(b.etat, "v2"); assert.equal(b.rejets, 0); assert.equal(b.nouveauxEnV1, false); assert.deepEqual(b.donnees, a.donnees);
    assert.equal(S.ouvrir(new Stock()).etat, "neuf");
  },
  "stockage : une version 2 déjà utilisée n'est jamais écrasée"() {
    const s = avec(exemple()), { donnees: d } = S.ouvrir(s); S.poser(d, "ami", jour(60), "normale", midi(jour(60))); assert(S.garder(s, d)); assert.deepEqual(S.ouvrir(s).donnees.faits[jour(60)].ami.type, "normale");
  },
  "stockage : place pleine à chaque étape, rien d'abîmé, puis nouvel essai réussi"() {
    for (const cle of [S.V1_COPIE, S.V2]) { const s = avec(exemple()), brut = s.getItem(S.V1); s.refus = k => k === cle; const r = S.ouvrir(s); assert.equal(r.code, "place"); assert.equal(r.donnees, null); assert.deepEqual([...s.m.keys()], [S.V1]); assert.equal(s.getItem(S.V1), brut); s.refus = () => false; assert.equal(S.ouvrir(s).etat, "migre"); }
    const s = avec(exemple()), { donnees: d } = S.ouvrir(s), avant = s.getItem(S.V2); s.refus = () => true; S.poser(d, "ami", jour(60), "normale", midi(jour(60))); assert.equal(S.garder(s, d), false); assert.equal(s.getItem(S.V2), avant);
  },
  "stockage : données abîmées = une erreur, jamais une base vide"() {
    for (const [k, v, code] of [[S.V1, "{oups", "v1-illisible"], [S.V1, "null", "v1-illisible"], [S.V2, "{oups", "v2-illisible"], [S.V2, '{"version":3}', "v2-illisible"], [S.V2, "null", "v2-illisible"]]) { const s = new Stock({ [k]: v }), r = S.ouvrir(s); assert.equal(r.code, code); assert.equal(r.donnees, null); assert.equal(s.m.size, 1); assert.equal(s.getItem(k), v); }
    assert.equal(S.ouvrir({ getItem() { throw new Error("interdit"); } }).code, "indisponible");
    const s = avec(exemple()), { donnees: d } = S.ouvrir(s); d.faits[jour(1)].fantome = { type: "normale" }; const abime = JSON.stringify(d); s.setItem(S.V2, abime); assert.equal(S.ouvrir(s).rejets, 1); assert.equal(s.getItem(S.V2_COPIE), abime);
  },
  "retour à la version 1 puis à la 2 : les ajouts sont repris une fois, les annulations respectées"() {
    const s = avec(exemple()), { donnees: d } = S.ouvrir(s); S.annuler(d, "marche", jour(0)); S.poser(d, "ami", jour(60), "normale", midi(jour(60))); S.garder(s, d);
    const x = JSON.parse(s.getItem(S.V1)); x.quetes.push(Q("velo", "Vélo", "corps"), Q("vide", "Pas commencée", "travail")); x.faits[jour(61)] = { velo: { xp: 10, courte: true, nom: "Vélo" } }; x.recompenses.push({ id: "r9", nom: "Un cinéma", niveau: 9, prise: false }); s.setItem(S.V1, JSON.stringify(x));
    const o = S.ouvrir(s); assert.equal(o.nouveauxEnV1, true); assert.equal(S.rattraper(s, o.donnees), 4); const f = S.ouvrir(s).donnees;
    assert.equal(f.faits[jour(61)].velo.type, "courte"); assert(f.faits[jour(60)].ami); assert(!f.faits[jour(0)].marche); assert(S.trouver(f, "vide")); assert(f.recompenses.some(r => r.id === "r9")); assert.equal(S.rattraper(s, f), 0); assert.equal(S.ouvrir(s).nouveauxEnV1, false);
    s.setItem(S.V1, "abîmé"); assert.equal(S.restaurerV1(s), true); assert.deepEqual(JSON.parse(s.getItem(S.V1)), x);
    S.toutEffacer(s); assert.equal(s.m.size, 0);
  },
  "copie de sécurité : version 1 et version 2, aller et retour"() {
    const v1 = JSON.stringify({ application: "sept-fois", ...exemple() }), i1 = S.preparerImport(v1); assert.equal(i1.version, 1); assert.deepEqual(i1.donnees, M.migrer(exemple()).donnees);
    const d = i1.donnees; S.poser(d, "lit", jour(60), "courte", midi(jour(60))); d.reflexions.push({ id: "x1", jour: null, texte: "Écouter vraiment", fait: "priere.2026-11-02", action: null, domaine: null }); d.distinctions.push({ id: "premier-pas", jour: jour(0), preuves: ["marche.c1"] }); d.domaines.quotidien = "Maison"; d.reglages.sons = false;
    const i2 = S.preparerImport(S.exporter(d)); assert.equal(i2.version, 2); assert.deepEqual(i2.donnees, d);
    for (const mauvais of ["{", "null", "[]", "{}", '{"application":"parabole"}', '{"application":"sept-fois"}', '{"application":"sept-fois-2","version":2,"habitudes":[],"faits":{"2026-01-01":{"a":{}}}}', '{"application":"sept-fois-2","version":9}', " ".repeat(S.TAILLE_MAX + 1)]) assert.throws(() => S.preparerImport(mauvais), M.DonneesInvalides);
  },
  "deux habitudes à 6 sur 7 : deux pierres, deux cycles, chacun dans son domaine"() {
    const d = V2(H("a"), H("b", "mental")); for (const j of suite(6)) for (const h of ["a", "b"]) S.poser(d, h, j, "normale", midi(j)); assert.equal(C.profil(d).general.cycles, 0);
    for (const h of ["a", "b"]) assert.equal(S.poser(d, h, jour(6), "courte", midi(jour(6))).cycleClos, true); const p = C.profil(d); assert.equal(p.general.cycles, 2); assert.deepEqual(p.domaines.filter(x => x.cycles).map(x => [x.id, x.cycles]), [["physique", 1], ["mental", 1]]);
  },
  "4 sur 7 et 3 sur 7 : aucun cycle"() { const d = V2(H("a"), H("b")); for (const [h, n] of [["a", 4], ["b", 3]]) for (const j of suite(n)) S.poser(d, h, j, "normale", midi(j)); assert.equal(C.profil(d).general.cycles, 0); },
  "double appui, version courte puis normale, hier, avant-hier"() {
    const d = V2(H("a")); for (const j of suite(6)) S.poser(d, "a", j, "normale", midi(j)); const t = midi(jour(6)); assert.equal(S.poser(d, "a", jour(6), "courte", t).cycleClos, true);
    for (const type of ["courte", "normale"]) assert.deepEqual(S.poser(d, "a", jour(6), type, t), { nouveau: false, cycleClos: false, cycles: 1, pierres: 0 }); assert.equal(d.faits[jour(6)].a.type, "courte");
    const e = V2(H("a")); assert(S.poser(e, "a", jour(5), "normale", t)); assert.equal(e.faits[jour(5)].a.saisie.slice(0, 10), jour(6)); assert.equal(S.poser(e, "a", jour(4), "normale", t), null); assert.equal(S.poser(e, "a", jour(7), "normale", t), null); assert.equal(S.poser(e, "inconnue", jour(6), "normale", t), null);
  },
  "un jour saisi en retard reprend sa place dans l'ordre des dates"() {
    const d = V2(H("a")); for (const j of [...suite(5), jour(6)]) S.poser(d, "a", j, "normale", midi(j)); S.poser(d, "a", jour(5), "normale", midi(jour(6)));
    const [c] = C.cyclesDe(d.faits, "a").cycles; assert.equal(c.cloture, jour(6)); assert.deepEqual(c.faits, suite(7).map(j => "a." + j));
  },
  "ce qui a été coché avant d'être classé se classe aussi, le reste garde son domaine"() {
    const d = V2({ id: "a", nom: "a" }); S.poser(d, "a", jour(0), "normale", midi(jour(0))); S.ecrireHabitude(d, { id: "a", nom: "a", domaine: "travail" }); S.poser(d, "a", jour(1), "normale", midi(jour(1)));
    S.classerHistorique(d, "a", "mental"); assert.deepEqual([d.faits[jour(0)].a.domaine, d.faits[jour(1)].a.domaine], ["mental", "travail"]);
  },
  "des données plus récentes que l'application sont annoncées comme telles"() { assert.match(S.ouvrir(new Stock({ [S.V2]: '{"version":3}' })).message, /plus récente/); },
  "annuler une erreur : le compte se recalcule, sans double gain ensuite"() {
    const d = V2(H("a")); for (const j of suite(7)) S.poser(d, "a", j, "normale", midi(j)); assert.equal(S.annulationDefaitUnCycle(d, "a"), true); S.annuler(d, "a", jour(6)); assert.equal(C.profil(d).general.cycles, 0); S.poser(d, "a", jour(6), "normale", midi(jour(6))); assert.equal(C.profil(d).general.cycles, 1); assert.equal(S.annuler(d, "a", jour(9)), false);
  },
  "changer de domaine ne vaut que pour le cycle suivant ; classer le passé ne change pas le total"() {
    const d = V2(H("a")); for (const j of suite(9)) S.poser(d, "a", j, "normale", midi(j)); S.ecrireHabitude(d, { id: "a", nom: "a", domaine: "mental" }); for (const j of suite(12, 9)) S.poser(d, "a", j, "normale", midi(j)); assert.deepEqual(C.cyclesDe(d.faits, "a").cycles.map(c => c.domaine), ["physique", "physique", "mental"]);
    const m = M.migrer(exemple()).donnees, avant = C.profil(m).general; S.classerHistorique(m, "tel", "mental"); S.classerHistorique(m, "guitare", "mental"); const p = C.profil(m); assert.deepEqual(p.general, avant); assert.equal(p.aClasser, 0); assert.equal(p.domaines.find(x => x.id === "mental").cycles, 2);
  },
  "pause, archive, retour, longue absence : rien ne bouge"() {
    const d = M.migrer(exemple()).donnees, avant = C.profil(d).general; for (const s of ["pause", "archivee", "acquise", "active"]) { S.changerStatut(d, "guitare", s); assert.deepEqual(C.profil(d).general, avant); } assert(S.trouver(d, "guitare").rythme); assert.equal(S.changerStatut(d, "guitare", "?"), false);
    S.poser(d, "lit", "2028-03-01", "normale", midi("2028-03-01")); assert.deepEqual(C.profil(d).general, avant);
  },
  "niveaux : les sept seuils, et on compte encore après le dernier"() {
    assert.deepEqual([0, 1, 2, 3, 6, 7, 13, 14, 27, 28, 51, 52, 103, 104, 500].map(c => C.niveauRpg(c).n), [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7]); assert.deepEqual(C.niveauRpg(500), { n: 7, titre: "Pionnier", cycles: 500, suivant: null, reste: 0 }); assert.equal(C.DOMAINES_RPG.length, 6);
  },
  "ce qui se débloque reste, même si une pierre est retirée ; refaire l'appel n'ajoute rien"() {
    const d = V2(H("a")); for (let i = 0; i < 21; i++) { const j = R.decaler("2027-01-01", i); S.poser(d, "a", j, "normale", midi(j)); } assert(A.accorder(d, "2027-01-21") > 0); assert.deepEqual(d.droits.collection, { "tenue-01": null, "tenue-02": "2027-01-07", "tenue-03": "2027-01-14", "tenue-04": "2027-01-21", "decor-01-premier-pas": null, "decor-02-matin-d-or": "2027-01-07", "decor-03-ciel-clair": "2027-01-14", "decor-04-prairie-paisible": "2027-01-21" }); assert.deepEqual(d.distinctions.map(x => [x.id, x.jour]), [["premier-pas", "2027-01-01"], ["sept-fois", "2027-01-07"]]);
    const avant = JSON.stringify([d.droits, d.distinctions]); assert.equal(A.accorder(d, "2027-01-22"), 0); S.annuler(d, "a", "2027-01-21"); assert.equal(A.accorder(d, "2027-01-22"), 0); assert.equal(JSON.stringify([d.droits, d.distinctions]), avant); const relu = M.lireV2(JSON.parse(JSON.stringify(d))); assert.equal(relu.rejets, 0); assert.equal(JSON.stringify([relu.donnees.droits, relu.donnees.distinctions]), avant);
  },
  "le relèvement : après plus d'une semaine, une seule fois"() {
    const d = V2(H("a")), le = j => { S.poser(d, "a", j, "normale", midi(j)); A.accorder(d, j); return d.distinctions.filter(x => x.id === "relevement").map(x => x.jour); }; assert.deepEqual(le("2027-01-01"), []); assert.deepEqual(le("2027-01-08"), []); assert.deepEqual(le("2027-01-16"), ["2027-01-16"]); assert.deepEqual(le("2027-03-01"), ["2027-01-16"]);
  },
  "hexagone : échelle fixe, le bord vaut sept, un domaine ne bouge pas les autres"() { assert.deepEqual([G.pointRadar(0, 7), G.pointRadar(3, 7), G.pointRadar(2, 0)], [[100, 10], [100, 214], [100, 112]]); const x = n => /<g class="forme"><polygon points="([^"]+)/.exec(G.radar(n))[1].split(" "); assert.deepEqual(x([1, 2, 3, 4, 5, 6]).slice(1), x([7, 2, 3, 4, 5, 6]).slice(1)); },
  "changement d'année : le cycle continue, le bilan se répartit"() {
    const d = V2(H("a")); for (let i = 0; i < 9; i++) { const j = R.decaler("2026-12-28", i); S.poser(d, "a", j, "normale", midi(j)); } const [x, y] = [2026, 2027].map(a => C.bilanAnnuel(d, a)); assert.deepEqual([x.actions, x.cycles], [4, 0]); assert.deepEqual([y.actions, y.cycles], [5, 1]); assert.equal(C.cyclesDe(d.faits, "a").pierres, 2);
    const an = V2(H("a")); for (let i = 0; i < 365; i++) { const j = R.decaler("2027-01-01", i); S.poser(an, "a", j, "normale", midi(j)); } assert.deepEqual([C.bilanAnnuel(an, 2027).cycles, C.cyclesDe(an.faits, "a").pierres], [52, 1]);
  },
  "le hasard : 300 historiques inventés, tout se retrouve"() {
    let g = 7; const h = n => (g = (g * 48271) % 2147483647) % n;
    for (let k = 0; k < 300; k++) {
      const f = {}, noms = "abcdef".split(""), total = {}; for (let i = 0; i < 120; i++) for (const n of noms) if (h(3) === 0) { (f[jour(i)] ??= {})[n] = { xp: h(5) * 5, courte: h(2) === 0, nom: n }; total[n] = (total[n] || 0) + 1; }
      const { donnees: d, bilan: b } = M.migrer({ version: 1, quetes: noms.filter(() => h(2)).map(n => Q(n, n, ["corps", "repos", "dieu"][h(3)])), faits: f });
      assert.equal(compte(d.faits), compte(f)); for (const x of b.detail) assert.equal(x.cycles * 7 + x.pierres, total[x.id] || 0); assert.equal(b.nouveau.cycles, Object.values(total).reduce((t, n) => t + Math.floor(n / 7), 0)); assert.equal(b.domaines.reduce((t, x) => t + x.cycles, 0) + b.cyclesAClasser, b.nouveau.cycles); assert.deepEqual(S.preparerImport(S.exporter(d)).donnees, d);
    }
  }
};
if (process.argv[1]?.endsWith("sept-fois-v2.mjs")) lancer();
function lancer() {
let rates = 0; for (const [nom, f] of Object.entries(essais)) try { f(); console.log("ok   " + nom); } catch (e) { rates++; console.log("ÉCHEC " + nom + "\n" + e.stack.split("\n").slice(0, 12).join("\n")); }
console.log(`${Object.keys(essais).length - rates} sur ${Object.keys(essais).length}`);
if (process.argv.includes("--bilan")) console.log(JSON.stringify(M.migrer(exemple()).bilan, null, 1));
process.exitCode = rates ? 1 : 0;
}
