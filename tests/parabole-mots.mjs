// Contrôle la bibliothèque de Parabole. usage : node tests/parabole-mots.mjs [French.xml]
// Avec une Bible Louis Segond en XML, vérifie aussi que chaque mot se trouve dans le chapitre indiqué.
import { readFileSync } from "node:fs";
import { PACKS, NIVEAUX } from "../parabole/mots.js";
const plat = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
let ko = 0; const dire = t => { ko++; console.log("KO", t); };
const vues = new Set(), n = { 1: 0, 2: 0, 3: 0 };
for (const p of PACKS) {
  const utiles = new Set();
  for (const { a, b, niveau } of p.paires) {
    const k = [plat(a), plat(b)].sort().join("|");
    if (vues.has(k)) dire(`doublon ${a} ; ${b}`); vues.add(k);
    if (plat(a) === plat(b)) dire(`mots identiques ${a}`);
    if (!NIVEAUX[niveau]) dire(`niveau ${a} ; ${b}`); else n[niveau]++;
    // Une description ne doit jamais nommer l'autre mot : elle trahirait la paire.
    for (const [m, autre] of [[a, b], [b, a]]) {
      const t = ` ${plat(p.mots[m]?.texte || "")} `, mots = plat(autre).split(" ").filter(x => x.length > 3 && !["livre", "lettre", "evangile", "jesus"].includes(x));
      if (mots.some(x => t.includes(` ${x} `) || t.includes(` ${x}s `))) dire(`${m} : la description nomme ${autre} (${p.mots[m].texte})`);
    }
    for (const m of [a, b]) { utiles.add(m); if (!p.mots[m]) dire(`${p.nom} : pas de description pour ${m}`); }
  }
  for (const [m, d] of Object.entries(p.mots)) {
    if (!utiles.has(m)) dire(`${p.nom} : ${m} n'est dans aucune paire`);
    if (!d.texte || !d.ref || d.texte.length > 80) dire(`${m} : description absente ou trop longue (${d.texte?.length})`);
    if (/[\u2013\u2014]/.test(d.texte)) dire(`${m} : tiret long`);
  }
}
if (vues.size < 150) dire("moins de 150 paires");
console.log(`${vues.size} paires, ${n[1]} faciles, ${n[2]} intermédiaires, ${n[3]} expertes`);
if (process.argv[2]) {
  const LIVRES = "Genèse,Exode,Lévitique,Nombres,Deutéronome,Josué,Juges,Ruth,1 Samuel,2 Samuel,1 Rois,2 Rois,1 Chroniques,2 Chroniques,Esdras,Néhémie,Esther,Job,Psaumes,Proverbes,Ecclésiaste,Cantique,Ésaïe,Jérémie,Lamentations,Ézéchiel,Daniel,Osée,Joël,Amos,Abdias,Jonas,Michée,Nahum,Habacuc,Sophonie,Aggée,Zacharie,Malachie,Matthieu,Marc,Luc,Jean,Actes,Romains,1 Corinthiens,2 Corinthiens,Galates,Éphésiens,Philippiens,Colossiens,1 Thessaloniciens,2 Thessaloniciens,1 Timothée,2 Timothée,Tite,Philémon,Hébreux,Jacques,1 Pierre,2 Pierre,1 Jean,2 Jean,3 Jean,Jude,Apocalypse".split(",");
  const xml = readFileSync(process.argv[2], "utf8"), livres = xml.split(/<div [^>]*type="book"[^>]*>/).slice(1);
  const chapitre = ref => { const [, l, c] = ref.match(/^(.+) (\d+)$/) || [], i = LIVRES.indexOf(l); if (i < 0) return null; const ch = livres[i].split(/<div [^>]*type="chapter"[^>]*>/).slice(1)[c - 1]; return ch && plat(ch.replace(/<[^>]+>/g, " ")); };
  // Mots que la Louis Segond exprime autrement, relus à la main.
  const AUTREMENT = { Adam: "l homme", Dalila: "delila", "Néhémie": "muraille", "Ézéchiel": "os", Tombeau: "sepulcre", Mathusalem: "metuschelah", Miriam: "marie", "Ésaïe": "envoie", Nil: "fleuve", "Mont des Oliviers": "oliviers", "Bâton": "verge", "Sainte Cène": "memoire", "Grain de moutarde": "seneve", "Transfiguration": "transfigure", "Crucifixion": "crucifie", "Résurrection": "ressuscite", "Ascension": "eleve", "Création": "crea", "Naissance de Jésus": "bergers", "Traversée de la mer Rouge": "muraille", "Chute de Jéricho": "jericho", "Sacrifice d’Isaac": "belier", "Dix plaies": "plaies", "Tentation au désert": "tente", "Tempête apaisée": "vent", "Multiplication des pains": "pains", "Marche sur l’eau": "marcha", "Dernier repas": "coupe", "Lavement des pieds": "laver", "Entrée à Jérusalem": "anon", "Fils prodigue": "fils", "Brebis perdue": "perdue", "Baptême de Jésus": "baptise", "Fosse aux lions": "fosse", "Festin de Belschatsar": "belschatsar", "Dix vierges": "vierges", "Bon Samaritain": "samaritain", "Buisson ardent": "buisson", "Fournaise ardente": "fournaise", "Noces de Cana": "cana", "Pâque": "paque", "Semeur": "semeur", "Pièces d’argent": "argent", "Jean-Baptiste": "jean" };
  for (const p of PACKS) for (const [m, d] of Object.entries(p.mots)) if (!/Testament/.test(d.ref)) {
    const t = chapitre(d.ref); if (!t) { dire(`${m} : référence introuvable ${d.ref}`); continue; }
    const c = AUTREMENT[m] || plat(m).split(" ")[0].replace(/s$/, "");
    if (!t.includes(c)) dire(`${m} : « ${c} » absent de ${d.ref}`);
  }
  console.log("références contrôlées");
}
process.exit(ko ? 1 : 0);
