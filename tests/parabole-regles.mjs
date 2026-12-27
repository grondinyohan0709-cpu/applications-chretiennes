// Joue des milliers de parties sans écran pour vérifier les règles. usage : node tests/parabole-regles.mjs
import assert from "node:assert/strict";
import * as J from "../parabole/jeu.js";
const paire = { a: "Moïse", b: "Aaron", pack: "personnages" }, noms = n => Array.from({ length: n }, (_, i) => "J" + i), au = n => Math.floor(Math.random() * n);
const fins = {}; let egalites = 0, premiers = 0;
for (let k = 0; k < 6000; k++) {
  const n = 3 + k % 18, p = J.creerPartie(noms(n), { intrus: au(8), sansmot: au(4) }, paire);
  assert(J.combien(p, "civil") > J.combien(p, "intrus") + J.combien(p, "sansmot") && J.combien(p, "intrus") + J.combien(p, "sansmot") > 0);
  for (let i = 0; i < n; i++) J.motVu(p);
  let tours = 0;
  while (p.phase !== "fin") {
    assert(++tours < 5000, "partie sans fin");
    if (p.phase === "indices") { assert.equal(J.vainqueur(p), null); assert.notEqual(p.joueurs[p.premier].role, "sansmot"); premiers++; const o = J.ordre(p); assert.deepEqual([...o].sort((a, b) => a - b), J.vivants(p)); J.ouvrirVote(p); }
    else if (p.phase === "vote") { const c = J.choixPossibles(p); assert(c.length && !c.includes(J.votant(p)) && c.every(i => p.joueurs[i].vivant)); J.voter(p, c[au(c.length)]); }
    else if (p.phase === "depouillement") J.depouiller(p);
    else if (p.phase === "egalite") { egalites++; J.ouvrirVote(p, p.egalite); }
    else if (p.phase === "sortie") J.apresSortie(p);
    else if (p.phase === "devine") J.deviner(p, au(4) ? "Pharaon" : p.mots.civil.toLowerCase());
    else J.continuer(p);
  }
  const c = J.combien(p, "civil"), i = J.combien(p, "intrus"), s = J.combien(p, "sansmot");
  if (p.gagnant === "civil") assert(!i && !s); if (p.gagnant === "intrus") assert(i && i + s >= c); if (p.gagnant === "sansmot") assert(p.devine?.juste || (!i && c <= 1));
  assert(J.gains(p).some(g => g.points)); fins[p.gagnant] = (fins[p.gagnant] || 0) + 1;
}
assert(egalites > 100 && fins.civil && fins.intrus && fins.sansmot);
for (const [a, b, r] of [["moise", "Moïse", 1], ["l'arche de noe", "Arche de Noé", 1], ["Jerusalen", "Jérusalem", 1], ["Aaron", "Moïse", 0], ["", "Moïse", 0], ["Jean", "Jeanne", 0], ["Léa", "Lot", 0]]) assert.equal(J.ressemble(a, b), !!r, `${a} / ${b}`);
const l = J.lireListe('\uFEFFmot1;mot2\r\nMoïse ; Aaron\r\naaron;MOÏSE\r\nSeul\r\n\r\nPaul ; paul\r\n1. Lion, Ours\r\n"Marie ; mère";Marthe;Une desc.;"Elle dit ""oui"""\r\na;b;c;d;e\r\n' + "x".repeat(41) + ";y");
assert.deepEqual(l.paires.map(p => [p.a, p.b]), [["Moïse", "Aaron"], ["Lion", "Ours"], ["Marie ; mère", "Marthe"]]);
assert.deepEqual(l.erreurs.map(e => e.ligne), [3, 4, 6, 9, 10]); assert.match(l.erreurs[0].raison, /doublon de la ligne 2/);
assert.deepEqual(J.lireListe(J.ecrireListe(l.paires)).paires, l.paires); // aller-retour sans perte
const t = [{ a: "A", b: "B" }, { a: "B", b: "A" }, { a: "C", b: "D" }]; assert.equal(J.clePaire(J.tirerPaire(t, ["a|b"]).paire.a, "D"), "c|d"); assert(J.tirerPaire(t, ["a|b", "c|d"]).recommence); assert.equal(J.tirerPaire([], []), null);
console.log("6000 parties jouées", fins, egalites, "égalités");
