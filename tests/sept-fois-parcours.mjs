// Test de bout en bout de Sept Fois, au format iPhone.   python3 -m http.server 8123   puis   node tests/sept-fois-parcours.mjs
import { createRequire } from "node:module"; import { mkdtempSync, writeFileSync, readFileSync } from "node:fs"; import { tmpdir } from "node:os"; import assert from "node:assert/strict";
import { cleJour, decaler, seuil } from "../sept-fois/regles.js";
const { chromium, devices } = createRequire(import.meta.url)("playwright"), { defaultBrowserType, ...iphone } = devices["iPhone 13"];
const U = (process.env.ADRESSE || "http://localhost:8123/") + "sept-fois/", CLE = "sept-fois:v1", nav = await chromium.launch(), auj = cleJour(new Date()); let ko = 0;
const lire = p => p.evaluate(c => JSON.parse(localStorage.getItem(c)), CLE), clic = (p, t) => p.locator("#page, dialog").getByText(t, { exact: true }).first().click();
const tous = { genre: "jours", jours: [0, 1, 2, 3, 4, 5, 6] }, Q = (id, plus = {}) => ({ id, nom: "Quête " + id, courte: "Petit " + id, domaine: "corps", taille: 2, rythme: tous, ...plus });
const partir = async (p, e = {}, h = "") => { await p.goto(U); await p.evaluate(([c, e]) => localStorage.setItem(c, JSON.stringify(e)), [CLE, { version: 1, quetes: [Q("a"), Q("b")], ...e }]); await p.goto(U + "?x" + h); await p.waitForSelector("h1"); };
const passe = xp => { const f = {}; for (let i = 0; xp > 0; i++, xp -= 20) (f[decaler(auj, -40 - Math.floor(i / 5))] ??= {})["v" + i] = { xp: Math.min(20, xp), nom: "Avant" }; return f; };
const essais = {
  async "tableau de bord stable : choisir, revenir, retirer, annuler, sans saut de page"(p) {
    const forme = () => p.evaluate(() => [...document.querySelectorAll("#page > section, #page > div")].map(e => e.className).concat(document.querySelectorAll(".onglets a").length)); await p.goto(U); const vide = await forme(); assert.equal(await p.isVisible(".onglets"), true); assert.match(await p.innerText("#page"), /Bienvenue dans Sept Fois/);
    await clic(p, "Choisir mes quêtes"); await p.waitForSelector(".idees"); const haut = i => p.locator(".idees label").nth(i).evaluate(e => e.getBoundingClientRect().top);
    for (const i of [0, 3, 10]) { await p.locator(".idees label").nth(i).scrollIntoViewIfNeeded(); const a = await haut(i); await p.locator(".idees label").nth(i).click(); assert(Math.abs(await haut(i) - a) < 2, "saut " + i); } assert.equal((await lire(p)).quetes.length, 3); assert.match(await p.innerText("#message"), /ajoutée/);
    await p.click('a[href="#accueil"]'); await p.waitForSelector(".quetes"); assert.deepEqual(await forme(), vide); await p.click('.cocher >> nth=0'); await clic(p, "Ajouter ou retirer des quêtes"); await p.waitForSelector(".idees"); assert.equal(await p.locator('[name="idee"]:checked').count(), 3);
    await p.locator(".idees label").nth(0).click(); let d = await lire(p); assert.equal(d.quetes.length, 2); assert.equal(Object.values(d.faits[auj])[0].xp, 10); await p.locator("#message button").click(); d = await lire(p); assert.equal(d.quetes[0].nom, "Marcher 20 minutes"); assert(d.faits[auj][d.quetes[0].id]); assert.equal(await p.locator('[name="idee"]:checked').count(), 3);
    await clic(p, "Écrire une quête"); await p.fill('[name="nom"]', '<img src=x onerror=alert(1)> & "moi"'); await p.locator(".choix label", { hasText: "Grand" }).click(); await clic(p, "Enregistrer");
    await p.waitForSelector(".bilan li >> nth=3"); d = await lire(p); assert.equal(d.quetes[3].taille, 3); assert.equal(await p.locator("#page img:not(.visuel)").count(), 0); assert.match(await p.innerText(".bilan li >> nth=3"), /<img src=x/); await p.click('a[href="#accueil"]'); await p.waitForSelector(".quetes"); assert.equal(await p.locator(".quete").count() , 4); await p.reload(); assert.equal(await p.locator(".quete").count(), 4);
  },
  async "plusieurs quêtes : liste collée, visuel changé, une décochée, doublons, texte dangereux"(p) {
    await p.goto(U + "#quetes"); await clic(p, "Coller une liste ou un groupe"); await p.fill('[name="liste"]', "…"); await clic(p, "Voir l’aperçu"); await p.waitForSelector("text=aucune habitude");
    await p.fill('[name="liste"]', 'Boire de l’eau\nCourir 3 fois par semaine\n<img src=x onerror=alert(1)>\nLire la Bible\nboire de l\'eau'); await clic(p, "Voir l’aperçu"); await p.waitForSelector(".lot"); assert.equal(await p.locator(".lot li").count(), 4); assert.match(await p.innerText("dialog"), /1 doublon de côté/); assert.match(await p.innerText(".conseil"), /Trois/); assert.equal(await p.locator(".lot img:not(.visuel)").count(), 0);
    await p.locator(".changer").nth(1).click(); await p.locator('.grille label[title="Vélo"]').click(); assert.equal(await p.locator(".grille").count(), 0); await p.locator(".lot label").nth(2).click(); await clic(p, "Ajouter 3 quêtes"); await p.waitForSelector("text=3 quêtes ajoutées."); await p.locator("#message button").click(); assert.equal((await lire(p)).quetes.length, 0); await clic(p, "Coller une liste ou un groupe"); await p.fill('[name="liste"]', "Boire de l’eau\nCourir 3 fois par semaine\nLire la Bible"); await clic(p, "Voir l’aperçu"); await p.locator(".changer").nth(1).click(); await p.locator('.grille label[title="Vélo"]').click(); await clic(p, "Ajouter 3 quêtes"); await p.click('a[href="#accueil"]'); await p.waitForSelector(".quete");
    let d = await lire(p); assert.deepEqual(d.quetes.map(q => [q.nom, q.visuel, q.points]), [["Boire de l’eau", "", true], ["Courir", "velo", true], ["Lire la Bible", "", false]]); assert.deepEqual(d.quetes[1].rythme, { genre: "semaine", fois: 3 }); assert.deepEqual(await p.locator(".cocher .visuel").evaluateAll(L => L.map(i => [i.src.split("/").pop(), i.naturalWidth])), [["bouteille-eau.webp", 168], ["velo.webp", 168], ["bible.webp", 168]]); await p.click('a[href="#quetes"]');
    await clic(p, "Coller une liste ou un groupe"); await p.locator(".groupes button", { hasText: "Matin" }).click(); await clic(p, "Revenir à la liste"); await p.locator(".groupes button", { hasText: "Avec Dieu" }).click(); await p.waitForSelector("text=1 doublon"); await clic(p, "Ajouter 2 quêtes"); await p.waitForSelector("text=2 quêtes ajoutées."); assert.equal((await lire(p)).quetes.length, 5);
    await clic(p, "Coller une liste ou un groupe"); await p.fill('[name="liste"]', "Courir"); await clic(p, "Voir l’aperçu"); await p.waitForSelector("text=déjà dans ta liste"); await clic(p, "Annuler"); assert.equal((await lire(p)).quetes.length, 5);
  },
  async "visuel : il suit le nom, puis garde le choix fait à la main"(p) {
    await partir(p); const vu = () => p.getAttribute("dialog summary .visuel", "src"); await p.click('.menu[data-id="a"]'); assert.match(await vu(), /haltere/); await p.fill('[name="nom"]', "Boire de l’eau"); assert.match(await vu(), /bouteille/); await clic(p, "Changer le visuel"); await p.locator('.grille label[title="Tasse"]').click(); assert.match(await vu(), /tasse/); await p.fill('[name="nom"]', "Lire"); assert.match(await vu(), /tasse/);
    await clic(p, "Enregistrer"); await p.waitForSelector('.cocher[data-id="a"] [src*="tasse"]'); await p.click('.cocher[data-id="a"]'); await p.click('a[href="#parcours"]'); await p.waitForSelector('.bilan [src*="tasse"]');
  },
  async "cocher, version courte, annuler, hier, prière sans points"(p) {
    await partir(p, { quetes: [Q("a"), Q("b", { taille: 3 }), Q("c", { domaine: "dieu", points: true })] });
    await p.click('.cocher[data-id="a"]'); await p.click('.courte[data-id="b"]'); await p.click('.cocher[data-id="c"]'); let d = await lire(p);
    assert.deepEqual(["a", "b", "c"].map(i => d.faits[auj][i].xp), [10, 10, 0]); assert.match(await p.innerText("#page"), /Tout est fait/); assert.equal(await p.locator(".sept .posee").count(), 1); assert.match(await p.innerText(".reste"), /Encore 20 points/);
    await p.click('.cocher[data-id="a"]'); d = await lire(p); assert(!d.faits[auj].a);
    await clic(p, "Cocher pour hier"); await p.click('.cocher[data-id="a"]'); d = await lire(p); assert.equal(d.faits[decaler(auj, -1)].a.xp, 10); await clic(p, "Revenir à aujourd’hui"); assert.equal(await p.locator(".sept .posee").count(), 2);
  },
  async "cinq quêtes à points par jour, au-delà zéro"(p) {
    await partir(p, { quetes: "abcdefg".split("").map(x => Q(x, { taille: 1 })), niveauVu: 9 }); for (const x of "abcdefg") await p.click(`.cocher[data-id="${x}"]`);
    const f = (await lire(p)).faits[auj]; assert.equal(Object.values(f).reduce((t, x) => t + x.xp, 0), 25); assert.equal(Object.keys(f).length, 7);
  },
  async "passage de niveau : tenue, titre et récompense, une seule fois"(p) {
    await partir(p, { faits: passe(seuil(5) - 10), niveauVu: 4, recompenses: [{ id: "r1", nom: "Un café", niveau: 5, prise: false }] }); assert.equal(await p.getAttribute("canvas.perso", "data-tenue"), "4");
    await p.click('.cocher[data-id="a"]'); await p.waitForSelector(".fete"); const t = await p.innerText("dialog"); for (const m of [/Niveau 5/, /Bonne foulée/, /Sac et bâton/, /Un café/]) assert.match(t, m); await clic(p, "Continuer");
    assert.equal(await p.getAttribute("canvas.perso", "data-tenue"), "2"); await p.click('.cocher[data-id="a"]'); await p.click('.cocher[data-id="a"]'); await p.waitForTimeout(300); assert.equal(await p.locator(".fete:visible").count(), 0);
    await p.goto(U + "?y#personnage"); await clic(p, "C’est fait"); assert.equal((await lire(p)).recompenses[0].prise, true); await p.click('.vitrine [data-faire="tenue"][data-id="1"]'); assert.equal((await lire(p)).perso.tenue, 1); assert(await p.isDisabled('.vitrine [data-faire="tenue"][data-id="3"]'));
  },
  async "personnage : le teint et les cheveux changent, le vêtement non"(p) {
    await partir(p, {}, "#personnage"); const pixel = (x, y) => p.evaluate(([x, y]) => [...document.querySelector("canvas.perso").getContext("2d").getImageData(x, y, 9, 9).data].reduce((t, v, i) => (t[i % 4] += v / 81, t), [0, 0, 0, 0]), [x, y]);
    await p.waitForSelector('.seul canvas[data-peint="1,hale,brun"]'); const points = [[290, 100], [290, 30], [300, 230], [5, 5]], avant = await Promise.all(points.map(a => pixel(...a)));
    await p.locator('.nuancier label', { hasText: "Ébène" }).click(); await p.locator('.nuancier label', { hasText: "Blonds" }).click(); await p.waitForSelector('.seul canvas[data-peint="1,ebene,blond"]'); const apres = await Promise.all(points.map(a => pixel(...a)));
    assert(apres[0][0] < avant[0][0] - 30, "peau " + avant[0] + " / " + apres[0]); assert(apres[1][0] > avant[1][0] + 25, "cheveux " + avant[1] + " / " + apres[1]); assert.deepEqual(apres[2], avant[2]); assert.equal(apres[3][3], 0); await p.reload(); await p.waitForSelector('.seul canvas[data-peint="1,ebene,blond"]');
  },
  async "tenues : chacune se porte et se teint, un choix ancien est gardé"(p) {
    await partir(p, { faits: passe(seuil(30)), niveauVu: 30, perso: { teint: "ebene", cheveux: "blond", decor: "matin", tenue: 3 } }, "#personnage"); await p.waitForSelector('.seul canvas[data-peint="3,ebene,blond"]');
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9]) { await p.click(`[data-faire="tenue"][data-id="${n}"]`); await p.waitForSelector(`.seul canvas[data-peint="${n},ebene,blond"]`); assert.equal((await lire(p)).perso.tenue, n); } await p.reload(); await p.waitForSelector('.seul canvas[data-peint="9,ebene,blond"]');
  },
  async "semaine type : attente, puis un conseil doux"(p) {
    const jour = k => { const d = new Date(); d.setDate(d.getDate() - k); return d; }, cle = d => d.toLocaleDateString("sv"); await partir(p, {}, "#parcours"); await p.waitForSelector("text=encore 21 jours");
    const F = {}; for (let k = 1; k <= 60; k++) if (jour(k).getDay() !== 3 || k > 45) F[cle(jour(k))] = { a: { xp: 5, nom: "x" } }; await partir(p, { faits: F, niveauVu: 9 }, "#parcours"); await p.waitForSelector(".colonnes"); assert.equal(await p.locator(".colonnes li").count(), 7); assert.match(await p.innerText("#page"), /Le mercredi te résiste un peu plus/);
  },
  async "modifier, pause, supprimer : l'historique reste"(p) {
    await partir(p); await p.click('.cocher[data-id="a"]'); await p.click('.menu[data-id="a"]'); await p.fill('[name="nom"]', "Courir"); await p.locator(".choix label", { hasText: "Fois par semaine" }).click(); await clic(p, "Enregistrer"); await p.waitForSelector("text=1 sur 2 cette semaine");
    await p.click('.menu[data-id="a"]'); await clic(p, "Mettre en pause"); await p.waitForFunction(() => !document.querySelector('.cocher[data-id="a"]')); await p.click('a[href="#quetes"]'); await clic(p, "Reprendre"); await p.click('a[href="#accueil"]'); await p.waitForSelector('.cocher[data-id="a"]');
    await p.click('.menu[data-id="a"]'); await clic(p, "Retirer"); await p.waitForSelector("text=Quête retirée"); await p.waitForFunction(() => !document.querySelector('.cocher[data-id="a"]'));
    const d = await lire(p); assert.equal(d.quetes.length, 1); assert.equal(d.faits[auj].a.xp, 10); await p.click('a[href="#parcours"]'); await p.click(".auj"); assert.match(await p.innerText("dialog"), /Quête a/);
  },
  async "retour après une absence, sans perte ni reproche"(p) {
    await partir(p, { faits: { [decaler(auj, -9)]: { a: { xp: 10, nom: "a" } } } }); assert.match(await p.innerText(".retrouvailles"), /Tu n’as rien perdu/); await clic(p, "D’accord"); assert.equal(await p.locator(".retrouvailles").count(), 0); assert.match(await p.innerText(".reste"), /30 points/);
  },
  async "copie, effacement, restauration, fichier invalide, sauvegarde abîmée"(p) {
    await partir(p, { faits: passe(100) }, "#reperes"); await p.evaluate(() => Object.defineProperty(navigator, "canShare", { value: undefined })); const [t] = await Promise.all([p.waitForEvent("download"), clic(p, "Garder une copie")]), f = await t.path(), avant = await lire(p); assert.equal(JSON.parse(readFileSync(f)).application, "sept-fois");
    await clic(p, "Tout effacer"); await p.locator("dialog .danger").click(); await p.waitForSelector(".debut"); const poser = async x => { await p.goto(U + "?z" + Math.random() + "#reperes"); const [c] = await Promise.all([p.waitForEvent("filechooser"), clic(p, "Restaurer une copie")]); await c.setFiles(x); };
    const mauvais = mkdtempSync(tmpdir() + "/sept-") + "/x.json"; writeFileSync(mauvais, '{"application":"parabole"}'); await poser(mauvais); await p.waitForSelector("text=n’est pas une copie"); await poser(f); await p.waitForSelector("text=Copie restaurée"); assert.deepEqual((await lire(p)).faits, Object.fromEntries(Object.entries(avant.faits).map(([j, x]) => [j, Object.fromEntries(Object.entries(x).map(([k, e]) => [k, { xp: e.xp, courte: false, nom: e.nom }]))])));
    for (const x of ["{", "[]", '{"quetes":[null,{"id":"<b>","nom":"x"},{"id":"ok","nom":"Bon","rythme":3}],"faits":{"hier":{"a":1},"2026-02-30":{},"2026-01-05":{"a":{"xp":99999}}},"perso":"x","recompenses":7}']) { await p.evaluate(([c, x]) => localStorage.setItem(c, x), [CLE, x]); await p.goto(U + "?w" + Math.random()); await p.waitForSelector("h1"); }
    assert.equal(await p.locator(".quete").count(), 1); assert.match(await p.innerText(".niveau"), /Niveau 1/);
  },
  async "aucun débordement, zones tactiles, rien d'extérieur"(p) {
    const dehors = []; p.on("request", r => { if (!r.url().startsWith(U.replace("sept-fois/", "")) && !/^(data|blob):/.test(r.url())) dehors.push(r.url()); }); const long = { quetes: [Q("a", { nom: "M".repeat(60), courte: "W".repeat(60) }), Q("b")], faits: passe(3000), niveauVu: 40, recompenses: [{ id: "r", nom: "W".repeat(80), niveau: 30 }] };
    for (const l of [320, 390, 1200]) for (const h of ["", "#quetes", "#parcours", "#personnage", "#reperes", "form", "liste", "lot"]) {
      await p.setViewportSize({ width: l, height: 700 }); await partir(p, long, /^#/.test(h) ? h : h[0] === "l" ? "#quetes" : ""); if (h === "form") { await p.click(".menu"); await clic(p, "Changer le visuel"); } if (h === "liste" || h === "lot") { await clic(p, "Coller une liste ou un groupe"); await clic(p, "Faire ma liste avec une IA"); } if (h === "lot") { await p.fill('[name="liste"]', "W".repeat(60) + "\nLire"); await clic(p, "Voir l’aperçu"); await p.locator(".changer").first().click(); } await p.waitForTimeout(120);
      const r = await p.evaluate(l => [document.documentElement.scrollWidth - l, [...document.querySelectorAll("#page button, #page a, #page label, dialog[open] button, dialog[open] select, dialog[open] input:not([type]), dialog[open] summary, .grille label, .onglets a")].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.height < 43.5 || b.width < 36) && !(l < 350 && e.closest(".mois")); }).map(e => e.outerHTML.slice(0, 90)), document.querySelector("dialog").scrollWidth - document.querySelector("dialog").clientWidth], l);
      assert.deepEqual([Math.max(0, r[0]), r[1], Math.max(0, r[2])], [0, [], 0], l + h);
    } assert.deepEqual(dehors, []);
  },
  async "stockage refusé : l'application prévient"(p) { await partir(p); await p.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error("non"); }; }); await p.reload(); await p.click(".cocher"); await p.waitForSelector("text=refuse la sauvegarde"); },
  async "minuit : la journée change sans relancer l'application"(p) {
    await p.clock.install({ time: new Date(2027, 0, 5, 23, 58) }); await partir(p); await p.click('.cocher[data-id="a"]'); assert.equal(await p.locator(".faite").count(), 1); await p.clock.setFixedTime(new Date(2027, 0, 6, 0, 3)); await p.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); assert.equal(await p.locator(".faite").count(), 0); assert.match(await p.innerText(".date"), /6 janvier/i);
    await p.click('.cocher[data-id="b"]'); assert.deepEqual(Object.keys((await lire(p)).faits), ["2027-01-05", "2027-01-06"]);
  },
  async "fonctionne hors ligne"(p, ctx) { await p.goto(U); for (let i = 0; !(await p.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).some(r => r.active) && (await (await caches.open("sept-fois")).keys()).length > 84)); i++) { assert(i < 60); await p.waitForTimeout(250); } await ctx.setOffline(true); await p.goto(U + "#personnage"); await p.reload(); await p.waitForSelector(".seul canvas[data-peint]"); await p.evaluate(() => (location.hash = "quetes")); await p.waitForSelector(".idees"); await p.waitForFunction(() => [...document.querySelectorAll(".visuel")].every(i => i.naturalWidth)); }
};
const noms = Object.entries(essais); // quatre à la fois, pour ne pas surcharger la machine
await Promise.all([0, 1, 2, 3].map(async () => { while (noms.length) { const [nom, f] = noms.shift(), ctx = await nav.newContext(iphone), p = await ctx.newPage(), err = []; ctx.on("weberror", e => err.push(e.error().message)); p.setDefaultTimeout(9000);
  try { await f(p, ctx); assert.deepEqual(err, []); console.log("ok   ", nom); } catch (e) { ko++; console.log("ÉCHEC", nom, e.message.slice(0, 500), err); } await ctx.close(); } }));
await nav.close(); process.exit(ko ? 1 : 0);
