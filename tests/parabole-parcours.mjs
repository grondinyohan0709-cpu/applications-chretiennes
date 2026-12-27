// Test de bout en bout de Parabole, au format iPhone.
//   python3 -m http.server 8123   puis   node tests/parabole-parcours.mjs [dossier_de_captures]
import { createRequire } from "node:module";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const URL_APP = (process.env.ADRESSE || "http://localhost:8123/") + "parabole/", dossier = mkdtempSync(tmpdir() + "/parabole-"), captures = process.argv[2];
const { defaultBrowserType, ...iphone } = devices["iPhone 13"];
const nav = await chromium.launch(); let ko = 0;
const lire = p => p.evaluate(() => JSON.parse(localStorage.getItem("parabole:v1")));
const photo = async (p, nom) => { if (captures) { await p.waitForTimeout(950); await p.screenshot({ path: `${captures}/${nom}.png` }); } };
const clic = (p, t) => p.locator("#page, dialog").getByText(t, { exact: true }).first().click();
async function installer(p, noms, reglage = null, plus = {}) {
  await p.goto(URL_APP);
  await p.evaluate(([joueurs, reglage, plus]) => localStorage.setItem("parabole:v1", JSON.stringify({ version: 1, joueurs, reglage, ...plus })), [noms, reglage, plus]);
  await p.goto(URL_APP + "?x#partie"); await clic(p, "Distribuer les mots"); await p.waitForSelector(".sceau");
}
async function distribuer(p) { // ouvre chaque sceau au clavier et vérifie ce que chacun voit
  const g = (await lire(p)).partie;
  for (const j of g.joueurs) {
    assert.equal(await p.innerText("h1"), j.nom.toUpperCase()); assert.equal(await p.locator(".parchemin").count(), 0);
    await p.locator(".sceau").press("Enter"); await p.waitForSelector(".parchemin");
    assert.equal(await p.innerText(".mot"), j.role === "sansmot" ? "Tu es Sans-mot" : g.mots[j.role]);
    if (j.role !== "sansmot") { assert(await p.locator(".aide").count(), "description"); assert.doesNotMatch(await p.innerText("#page"), /intrus|civil/i); }
    await p.locator(".pied .bouton").click();
  }
  await p.waitForSelector("text=Passer au vote"); return g;
}
// choix(votant) renvoie l'indice de la cible
async function voter(p, choix) {
  if (await p.locator("text=Passer au vote").count()) await clic(p, "Passer au vote");
  const g = (await lire(p)).partie, v = g.joueurs.map((j, i) => i).filter(i => g.joueurs[i].vivant);
  for (const i of v) {
    await p.waitForFunction(n => document.querySelector("h1").textContent.startsWith(n), g.joueurs[i].nom);
    assert(await p.locator("#sceller").isDisabled()); assert.equal(await p.locator(`[name=cible][value="${i}"]`).count(), 0, "on ne vote pas contre soi");
    await p.locator(`[name=cible][value="${choix(i)}"]`).check(); await clic(p, "Sceller mon vote");
  }
  await clic(p, "Ouvrir les votes");
}
const contre = (g, i) => v => v === i ? g.joueurs.findIndex((j, k) => j.vivant && k !== i) : i;
const essais = {
  async "ajout des joueurs, réglage des rôles, partie gagnée par les civils"(ctx, p) {
    await p.goto(URL_APP); await photo(p, "1-accueil"); await clic(p, "Nouvelle partie");
    for (const n of ["Esther", "Samuel", "esther", "Lydia", "Noé", "Ruth", "<b>Zoé</b>"]) { await p.fill("#prenom", n); await p.press("#prenom", "Enter"); }
    assert.equal(await p.locator(".joueurs li").count(), 6, "doublon refusé"); assert.equal(await p.locator(".joueurs b").count(), 0);
    await p.click('[aria-label="Retirer <b>Zoé</b>"]'); await p.fill("#prenom", "Daniel"); await clic(p, "Ajouter");
    await p.click('[data-id="sansmot:-1"]'); assert.match(await p.innerText("#page"), /6 joueurs\s?: 5 civils, 1 intrus\./);
    await photo(p, "2-joueurs"); await clic(p, "Distribuer les mots"); await photo(p, "3-sceau");
    // vrai geste : un appui court n'ouvre rien, un appui long ouvre
    const b = await p.locator(".sceau").boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
    await p.mouse.click(x, y); assert.equal(await p.locator(".parchemin").count(), 0); await p.waitForSelector("text=Ouvrir sans maintenir le doigt");
    await p.mouse.move(x, y); await p.mouse.down(); await p.waitForSelector(".parchemin"); await p.mouse.up(); await photo(p, "4-mot");
    await p.reload(); await p.waitForSelector(".sceau"); assert.equal(await p.locator(".parchemin").count(), 0, "le mot est refermé après un rechargement");
    const g = await distribuer(p); await photo(p, "5-indices");
    await clic(p, "Revoir un mot"); await p.click("dialog >> text=Lydia"); await p.locator(".sceau").press("Enter"); assert.equal(await p.innerText(".mot"), g.mots[g.joueurs[2].role]); await clic(p, "Refermer");
    await clic(p, "Passer au vote"); await p.locator("[name=cible]").nth(1).check(); await photo(p, "6-vote"); await p.reload();
    const k = g.joueurs.findIndex(j => j.role === "intrus"); await voter(p, contre(g, k)); await photo(p, "7-sortie");
    await clic(p, "Continuer"); assert.equal(await p.innerText("h1"), "LES CIVILS GAGNENT"); await photo(p, "8-fin");
    await p.reload(); await p.waitForSelector(".duo"); const d = await lire(p); assert.deepEqual(Object.values(d.scores).map(s => s.points).sort(), [0, 2, 2, 2, 2, 2], "points comptés une seule fois");
    await clic(p, "Classement"); await photo(p, "9-classement"); await p.goBack(); await clic(p, "Rejouer avec les mêmes joueurs"); await distribuer(p);
    const e = await lire(p); assert.equal(new Set(e.jouees).size, 2, "deux paires différentes");
    await p.close(); p = await ctx.newPage(); await p.goto(URL_APP); await clic(p, "Reprendre la partie"); await p.waitForSelector("text=Passer au vote");
  },
  async "égalité, second vote, puis personne ne sort ; victoire de l'intrus"(ctx, p) {
    await installer(p, ["A", "B", "C", "D"], { intrus: 1, sansmot: 0 }); let g = await distribuer(p);
    await voter(p, i => [1, 0, 0, 1][i]); assert.equal(await p.innerText("h1"), "ÉGALITÉ"); await clic(p, "Revoter");
    await voter(p, i => { return [1, 0, 0, 1][i]; }); assert.equal(await p.innerText("h1"), "ENCORE ÉGALITÉ"); await clic(p, "Manche suivante");
    assert.match(await p.innerText(".haut"), /Manche 2/);
    for (let t = 0; t < 2; t++) { g = (await lire(p)).partie; const c = g.joueurs.findIndex(j => j.vivant && j.role === "civil"); await voter(p, contre(g, c)); await clic(p, "Continuer"); }
    assert.equal(await p.innerText("h1"), "L’INTRUS GAGNE"); assert.deepEqual(Object.values((await lire(p)).scores).map(s => s.points).sort(), [0, 0, 0, 2]);
  },
  async "le Sans-mot se trompe, puis un autre devine et gagne"(ctx, p) {
    await installer(p, ["A", "B", "C", "D", "E", "F", "G"], { intrus: 0, sansmot: 2 }); let g = await distribuer(p);
    let k = g.joueurs.findIndex(j => j.role === "sansmot"); await voter(p, contre(g, k)); await clic(p, "Une dernière chance"); await photo(p, "10-deviner");
    await p.fill("#essai", "Pharaon"); await clic(p, "Valider ma réponse"); assert.equal(await p.innerText("h1"), "CE N’EST PAS LE MOT"); assert(!(await p.innerText("#page")).includes(g.mots.civil)); await clic(p, "Continuer");
    g = (await lire(p)).partie; k = g.joueurs.findIndex(j => j.vivant && j.role === "sansmot"); await voter(p, contre(g, k)); await clic(p, "Une dernière chance");
    await p.fill("#essai", g.mots.civil.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")); await p.press("#essai", "Enter");
    assert.equal(await p.innerText("h1"), "LES SANS-MOT GAGNENT"); assert.deepEqual(Object.values((await lire(p)).scores).map(s => s.points).sort(), [0, 0, 0, 0, 0, 3, 3]);
  },
  async "catégories, niveaux et parties à 20 joueurs"(ctx, p) {
    await p.goto(URL_APP + "#mots"); await photo(p, "11-mots");
    for (const c of ["personnages", "objets", "recits", "nature", "foi", "livres"]) await p.locator(`[data-regle="pack:${c}"]`).uncheck();
    await p.locator('[data-regle="niveau:2"]').uncheck(); const d = await lire(p); assert.deepEqual([d.packs, d.niveaux], [["lieux"], [1]]);
    await installer(p, Array.from({ length: 20 }, (_, i) => "Joueur " + (i + 1)), null, { packs: ["lieux"], niveaux: [1] }); const g = await distribuer(p); assert.equal(g.pack, "lieux"); assert.equal(g.joueurs.filter(j => j.role === "civil").length, 14);
    await p.goto(URL_APP + "?y#mots"); await p.locator('[data-regle="pack:lieux"]').uncheck(); await p.goto(URL_APP + "?z#partie"); await p.waitForSelector("text=Choisir au moins une catégorie");
  },
  async "pack personnel : collage, contrôle, import CSV, jeu, modification, suppression, prompt"(ctx, p) {
    await ctx.grantPermissions(["clipboard-read", "clipboard-write"]); await p.goto(URL_APP + "#mots"); await clic(p, "Créer un pack");
    assert(await p.locator("#valider").isDisabled()); await p.fill("#nom-pack", "Actes"); await clic(p, "Copier le prompt pour une IA"); const t = await p.evaluate(() => navigator.clipboard.readText()); assert.match(t, /Thème : Actes/); assert.doesNotMatch(t, /[\u2013\u2014]/);
    await p.fill("#liste", "Moïse ; Aaron\naaron ; moise\nseul\nPaul ; Paul\nSaphira ; Ananias ; Elle ment avec son mari. ; Il ment avec sa femme.\n<img src=x onerror=alert(1)> ;");
    const b = await p.innerText("#bilan"); assert.match(b, /2 paires prêtes/); assert.match(b, /1 existe déjà/); assert.match(b, /4 lignes à corriger/); assert.match(b, /Ligne 2\s?: doublon de la ligne 1/); assert.equal(await p.locator("#bilan img").count(), 0); await photo(p, "12-pack");
    writeFileSync(dossier + "/excel.csv", Buffer.from("mot1;mot2\r\n\xc9lie;\xc9lis\xe9e\r\nEutychus;Tabitha\r\n", "latin1"));
    const [c] = await Promise.all([p.waitForEvent("filechooser"), clic(p, "Importer un fichier CSV ou TXT")]); await c.setFiles(dossier + "/excel.csv"); await p.waitForFunction(() => document.getElementById("bilan").innerText.includes("4 paires"));
    await clic(p, "Enregistrer 4 paires"); await p.waitForSelector("[data-regle^='perso:']"); let d = await lire(p); assert.deepEqual(d.perso[0].paires.map(q => q.a), ["Moïse", "Saphira", "Élie", "Eutychus"]);
    await p.locator("[data-regle^='perso:']").uncheck(); assert.equal((await lire(p)).perso[0].actif, false); await p.locator("[data-regle^='perso:']").check();
    await p.locator(".ligne a >> text=Modifier").click(); await p.fill("#liste", "Saphira ; Ananias ; Elle ment avec son mari. ; Il ment avec sa femme."); await clic(p, "Enregistrer 1 paire");
    await p.waitForSelector("[data-regle^='perso:']"); d = await lire(p); d.packs = []; d.joueurs = ["A", "B", "C"]; await installer(p, d.joueurs, null, d); const g = await distribuer(p); assert.deepEqual(Object.values(g.mots).sort(), ["Ananias", "Saphira"]);
    await p.goto(URL_APP + "?s#mots"); await p.locator(".ligne a >> text=Modifier").click(); await clic(p, "Supprimer ce pack"); await clic(p, "Supprimer"); await p.waitForSelector("text=Créer un pack"); assert.equal((await lire(p)).perso.length, 0);
  },
  async "aucun débordement, zones tactiles, aucune requête externe"(ctx, p) {
    const dehors = []; p.on("request", r => { if (!r.url().startsWith(new URL(URL_APP).origin) && !/^(data|blob):/.test(r.url())) dehors.push(r.url()); });
    const long = "Marie-Emmanuelle-Eli", joueurs = [long, "Samuel", "Lydia", "Noé", "Ruth"], js = joueurs.map((nom, i) => ({ nom, role: i ? i === 1 ? "sansmot" : i === 2 ? "intrus" : "civil" : "civil", vivant: true }));
    const mots = { civil: "Traversée de la mer Rouge", intrus: "Multiplication des pains" }, x = { genre: "Récit", texte: "Elle paie pour avoir l’information qu’elle cherche depuis si longtemps à trouver.", ref: "Matthieu 14" };
    const base = { joueurs: js, mots, descriptions: [[mots.civil, x], [mots.intrus, x]], rang: 0, manche: 1, premier: 0, votes: {}, candidats: null, sorti: 1, compte: { 0: 3, 1: 2 }, egalite: [0, 1], gagnant: "sansmot", devine: { nom: long, essai: "x", juste: false } };
    await p.goto(URL_APP);
    for (const [l, h] of [[320, 568], [375, 667], [430, 932], [1200, 800]]) { await p.setViewportSize({ width: l, height: h });
      const voir = async nom => { await p.evaluate(() => new Promise(requestAnimationFrame));
        const r = await p.evaluate(l => ({ large: Math.max(0, document.documentElement.scrollWidth - l, innerWidth - l), sort: [...document.querySelectorAll("#page :is(p,a,button,h1,h2,li,span,label)")].filter(e => !e.closest(".lecteur,.sceau") && !e.matches(".lecteur") && (e.getBoundingClientRect().right > l + 1 || e.scrollWidth > e.clientWidth + 2 && e.clientWidth && getComputedStyle(e).display !== "inline")).map(e => e.outerHTML.slice(0, 90)), petits: [...document.querySelectorAll("#page :is(a,button,summary)")].filter(e => { const b = e.getBoundingClientRect(); return b.width && b.height < 43.5; }).map(e => e.outerHTML.slice(0, 80)) }), l);
        assert.deepEqual(r, { large: 0, sort: [], petits: [] }, `${nom} à ${l}px`); };
      const d = { version: 1, joueurs, perso: [{ id: "p1", nom: "Un pack au nom vraiment très long pour voir", actif: true, paires: [{ a: "a", b: "b" }] }], scores: Object.fromEntries(joueurs.map(n => [n, { nom: n, points: 12, parties: 9, victoires: 5 }])) };
      for (const r of ["accueil", "partie", "mots", "pack-nouveau", "pack-p1", "classement", "regles"]) { await p.evaluate(([d]) => localStorage.setItem("parabole:v1", JSON.stringify(d)), [d]); await p.goto(`${URL_APP}?${l}${r}#${r}`); await voir(r); }
      for (const phase of ["mots", "indices", "vote", "depouillement", "egalite", "personne", "sortie", "devine", "rate", "fin"]) { await p.evaluate(([d]) => localStorage.setItem("parabole:v1", JSON.stringify(d)), [{ ...d, partie: { ...base, phase } }]); await p.goto(`${URL_APP}?${l}${phase}#jeu`); await voir(phase);
        if (phase === "mots") { await p.locator(".sceau").press("Enter"); await p.waitForTimeout(720); await voir("mot ouvert");
          const f = await p.evaluate(() => { const a = document.querySelector(".parchemin").getBoundingClientRect(), t = [...document.querySelectorAll(".parchemin > *")].map(e => e.getBoundingClientRect()); return Math.min(...t.map(b => b.top)) - a.top > a.height * .1 && a.bottom - Math.max(...t.map(b => b.bottom)) > a.height * .1; }); assert(f, "texte dans le parchemin"); if (l === 320) await photo(p, "13-mot-long-petit-ecran"); } }
    }
    assert.deepEqual(dehors, []);
  },
  async "sauvegarde abîmée ou refusée, puis hors ligne"(ctx, p) {
    await p.goto(URL_APP); for (const v of ["{", "[]", '{"joueurs":5,"perso":[null,{"id":"x"}],"scores":{"a":1},"partie":{"phase":"vote","joueurs":[{"nom":"A","role":"civil"},{"nom":"B","role":"civil"},{"nom":"C","role":"civil"}],"mots":{},"votes":{},"rang":99}}']) { await p.evaluate(v => localStorage.setItem("parabole:v1", v), v); await p.goto(URL_APP + "?" + v.length + "#jeu"); await p.waitForSelector("text=Nouvelle partie"); }
    await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForTimeout(300); await ctx.setOffline(true); await p.goto(URL_APP); await p.waitForSelector("text=Nouvelle partie"); assert(await p.evaluate(() => document.querySelector(".net").naturalWidth > 0));
    await p.evaluate(() => { Storage.prototype.setItem = () => { throw new Error("refus"); }; }); await clic(p, "Nouvelle partie"); await p.fill("#prenom", "A"); await p.press("#prenom", "Enter"); assert.match(await p.innerText("#message"), /refuse la sauvegarde/);
  }
};
await Promise.all(Object.entries(essais).map(async ([nom, f]) => {
  const ctx = await nav.newContext(iphone), p = await ctx.newPage(), erreurs = [];
  ctx.on("weberror", e => erreurs.push(e.error().message)); p.setDefaultTimeout(8000); if (!nom.startsWith("sauvegarde")) ctx.on("console", m => { if (m.type() === "error") erreurs.push(m.text()); });
  try { await f(ctx, p); assert.deepEqual(erreurs, []); console.log("ok   ", nom); } catch (e) { ko++; console.log("ÉCHEC", nom, "\n", e.message.replace(/\x1b\[\d+m/g, '').slice(0, 1800), erreurs, (e.stack.match(/parcours\.mjs:\d+/g) || []).join(" ")); }
  await ctx.close();
}));
await nav.close(); process.exit(ko ? 1 : 0);
