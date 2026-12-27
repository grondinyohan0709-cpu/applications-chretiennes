// Test de bout en bout dans un vrai navigateur, au format iPhone.
//   python3 -m http.server 8123   puis   node tests/parcours.mjs
import { createRequire } from "node:module";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
import { QUALITES } from "../fruit-de-l-esprit/donnees.js";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const URL_APP = (process.env.ADRESSE || "http://localhost:8123/") + "fruit-de-l-esprit/", dossier = mkdtempSync(tmpdir() + "/fruit-");
const { defaultBrowserType, ...iphone } = devices["iPhone 13"];
const nav = await chromium.launch();
let ko = 0;
// Attend que le nombre d'éléments soit le bon, car l'affichage suit le changement d'adresse.
const compter = async (p, sel, n) => { for (let i = 0; i < 40 && (await p.locator(sel).count()) !== n; i++) await p.waitForTimeout(50); assert.equal(await p.locator(sel).count(), n, sel); };
const essais = {
  async "parcours complet, note, action et persistance"(ctx, p) {
    await p.goto(URL_APP);
    await compter(p, ".fruit", 9);
    await p.click('.fruit[href="#amour"]'); await p.click("text=Commencer l’étape");
    for (let i = 0; i < 3; i++) await p.click(".pied >> text=Continuer");
    await p.locator(".choix label").nth(1).click();
    await p.click(".pied >> text=Continuer");
    await p.fill("#reflexion", "Ma note <img src=x onerror=alert(1)> & « test »");
    await p.reload();
    assert.equal(await p.inputValue("#reflexion"), "Ma note <img src=x onerror=alert(1)> & « test »");
    await p.click("text=Terminer l’étape");
    assert.match(await p.innerText(".action"), /Écouter quelqu’un/);
    await p.close(); p = await ctx.newPage(); await p.goto(URL_APP); // l'application est fermée puis rouverte
    await compter(p, '[aria-label="Amour, parcouru"]', 1);
    await p.click("text=Raconter ce que j’ai vécu"); await p.fill("#redaction", "J’ai écouté."); await p.click("dialog >> text=Enregistrer");
    await p.click(".onglets >> text=Carnet");
    await compter(p, ".note", 2);
    await compter(p, ".note .texte *, .note img:not([src^=\"images/\"])", 0);
  },
  async "chaque fruit de l'arbre ouvre sa fiche"(ctx, p) {
    await p.goto(URL_APP);
    for (const l of [320, 390]) { await p.setViewportSize({ width: l, height: 664 });
      for (const q of QUALITES) { const f = p.locator(`.fruit[href="#${q.id}"]`), b = await f.boundingBox();
        assert.ok(b.width >= 44 && b.height >= 44 && b.x >= 0 && b.x + b.width <= l, `${q.id} : zone tactile`);
        await f.tap(); await p.waitForFunction(n => document.querySelector(".fiche h1")?.textContent === n, q.nom);
        await p.click('[aria-label="Retour au parcours"]'); await compter(p, ".fruit", 9); } }
  },
  async "l'arbre passe de la nuit au jour, et revient en arrière si l'on recommence"(ctx, p) {
    const vie = async v => { await p.waitForFunction(v => Math.abs(getComputedStyle(document.querySelector("#page")).getPropertyValue("--clarte") - v) < .001, v, { timeout: 6000 }); };
    await p.goto(URL_APP); await vie(0); await compter(p, ".tronc.eclaire", 0);
    for (const [i, q] of QUALITES.entries()) { await p.goto(`${URL_APP}#${q.id}-5`); await p.click("text=Terminer l’étape"); await p.waitForSelector(".fin");
      if (i === 0 || i === 8) { await p.click("text=Revenir au parcours"); await vie((i + 1) / 9); await compter(p, ".tronc.neuf", 1); } }
    await p.reload(); await vie(1); await compter(p, ".tronc.neuf", 0); assert.equal(await p.$eval(".tronc.eclaire", e => getComputedStyle(e).maskImage), "none");
    await p.click("text=Recommencer le parcours"); await p.click("dialog >> .bouton:first-of-type"); await vie(0); await compter(p, ".tronc.eclaire", 0);
  },
  async "aucun décor ne recouvre un bouton ou un lien"(ctx, p) {
    await p.goto(URL_APP + "#amour-5"); await p.click("text=Terminer l’étape"); // affiche aussi la carte de retour sur l'accueil
    for (const h of ["accueil", "carnet", "reperes", "paix", "paix-1", "paix-2", "paix-4", "amour-fin"]) {
      await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(1700);
      const couverts = await p.evaluate(() => [...document.querySelectorAll("#page :is(a,button,summary)")].filter(e => {
        e.scrollIntoView({ block: "center", inline: "center" }); const b = e.getBoundingClientRect(), x = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
        return !x || (!e.contains(x) && !x.closest(".onglets,.pied")); }).map(e => e.textContent || e.getAttribute("aria-label")));
      assert.deepEqual(couverts, [], h);
    }
  },
  async "un fruit remis à zéro perd sa lumière et garde ses notes"(ctx, p) {
    await p.goto(URL_APP + "#paix-2"); await p.click('[aria-label="Quitter l’étape"]'); await p.click('[aria-label="Retour au parcours"]');
    await compter(p, ".fruit", 9); await compter(p, ".fruit.dore", 0); // une étape commencée n'a pas de lumière
    for (const q of ["paix", "joie"]) { await p.goto(`${URL_APP}#${q}-5`); await p.fill("#reflexion", "Note " + q); await p.click("text=Terminer l’étape"); await p.waitForSelector(".fin"); }
    await p.goto(URL_APP + "#paix"); await p.click("text=Remettre ce fruit à zéro"); await p.click("dialog >> text=Annuler"); await p.waitForSelector(".fiche");
    await p.click("text=Remettre ce fruit à zéro"); await p.click("dialog >> .bouton:first-of-type");
    await compter(p, ".fruit", 9); await compter(p, ".fruit.dore", 1); await p.reload(); await compter(p, '[aria-label="Paix, à découvrir"]', 1); await compter(p, '[aria-label="Joie, parcouru"]', 1);
    await p.click(".onglets >> text=Carnet"); await compter(p, ".note", 2);
    await p.goto(URL_APP + "#paix"); await p.click("text=Commencer l’étape"); await p.click("nav >> text=Écrire"); assert.equal(await p.inputValue("#reflexion"), "");
  },
  async "refaire, recommencer, supprimer"(ctx, p) {
    await p.goto(URL_APP + "#joie-5"); await p.fill("#reflexion", "Première fois"); await p.click("text=Terminer l’étape");
    await p.click("text=Revenir au parcours"); await p.click('[aria-label="Joie, parcouru"]'); await p.click("text=Refaire cette étape");
    await p.click("nav >> text=Écrire"); assert.equal(await p.inputValue("#reflexion"), ""); await p.fill("#reflexion", "Deuxième fois");
    await p.goto(URL_APP + "#reperes"); await p.click("text=Recommencer le parcours"); await p.click("dialog >> text=Annuler");
    await p.click("text=Recommencer le parcours"); await p.click("dialog >> .bouton:first-of-type");
    await compter(p, '[aria-label$="à découvrir"]', 9);
    await p.click(".onglets >> text=Carnet"); await compter(p, ".note", 2);
    await p.locator(".note >> text=Supprimer").first().click(); await p.click("dialog >> .danger");
    await compter(p, ".note", 1);
  },
  async "toutes les étapes se terminent"(ctx, p) {
    await p.goto(URL_APP);
    for (const q of QUALITES) { await p.goto(`${URL_APP}#${q.id}-5`); await p.click("text=Terminer l’étape"); await p.waitForSelector(".fin"); }
    await p.click("text=Revenir au parcours");
    await compter(p, '[aria-label$=", parcouru"]', 9);
    await p.click("text=Recommencer le parcours"); await p.click("dialog >> .bouton:first-of-type");
    await compter(p, '[aria-label$="à découvrir"]', 9);
  },
  async "copie, effacement, restauration, fichier invalide"(ctx, p) {
    await p.addInitScript(() => { navigator.canShare = () => false; });
    await p.goto(URL_APP + "#paix-5"); await p.fill("#reflexion", "À garder"); await p.click("text=Terminer l’étape");
    await p.goto(URL_APP + "#reperes");
    const [t] = await Promise.all([p.waitForEvent("download"), p.click("text=Garder une copie")]);
    const f = dossier + "/copie.json"; await t.saveAs(f); assert.match(readFileSync(f, "utf8"), /À garder/);
    await p.click("text=Effacer toutes mes données"); await p.click("dialog >> .danger"); await p.waitForSelector(".fruit");
    assert.equal(await p.evaluate(() => localStorage.length), 0);
    const mauvais = dossier + "/mauvais.json"; writeFileSync(mauvais, "{oups");
    for (const [fichier, attendu] of [[mauvais, /pas une copie/], [f, /1 note ajoutée/], [f, /Aucune nouvelle/]]) {
      await p.goto(URL_APP + "#reperes");
      const [c] = await Promise.all([p.waitForEvent("filechooser"), p.click("text=Restaurer une copie")]);
      await c.setFiles(fichier); await p.waitForFunction(r => new RegExp(r).test(document.getElementById("message").textContent), attendu.source);
    }
    await p.click(".onglets >> text=Parcours"); await compter(p, '[aria-label="Paix, parcouru"]', 1);
  },
  async "fonctionne hors ligne"(ctx, p) {
    await p.goto(URL_APP); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload();
    await ctx.setOffline(true); await p.reload();
    assert.ok(await p.evaluate(async () => { const r = await Promise.all(["amour", "maitrise", "arbre"].map(q => fetch(`images/${q}.webp`))); return r.every(x => x.ok); }), "images hors ligne");
    await compter(p, ".fruit", 9);
    await p.evaluate(() => document.fonts.load('20px "EB Garamond"')); assert.ok(await p.evaluate(() => document.fonts.check('20px "EB Garamond"')));
    await p.goto(URL_APP + "#douceur-5"); await p.fill("#reflexion", "Hors ligne"); await p.reload(); assert.equal(await p.inputValue("#reflexion"), "Hors ligne");
  },
  async "aucun débordement, zones tactiles assez grandes, aucune requête externe"(ctx, p) {
    const dehors = []; p.on("request", r => { if (!r.url().startsWith(new URL(URL_APP).origin) && !r.url().startsWith("data:")) dehors.push(r.url()); });
    await p.goto(URL_APP);
    for (const l of [320, 375, 430, 1200]) { await p.setViewportSize({ width: l, height: 700 });
      for (const h of ["accueil", "carnet", "reperes", ...QUALITES.flatMap(q => [q.id, ...[1, 2, 3, 4, 5].map(m => `${q.id}-${m}`)])]) {
        await p.evaluate(x => { location.hash = x; }, h); await p.waitForFunction(x => { const c = document.querySelector("#page h1"); return !!c; }, h);
        await p.evaluate(() => new Promise(requestAnimationFrame));
        const r = await p.evaluate(() => ({ large: document.documentElement.scrollWidth - innerWidth, sort: [...document.querySelectorAll("#page :is(p,a,button,h1,h2,li,span,blockquote)")].filter(e => !e.closest("svg,.lecteur,.vignettes") && e.getBoundingClientRect().right > innerWidth + 1).length, petits: [...document.querySelectorAll("a,button,summary")].filter(e => { const b = e.getBoundingClientRect(); return b.width && !e.closest("svg") && b.height < 43.5; }).length }));
        assert.deepEqual(r, { large: r.large > 0 ? 0 : r.large, sort: 0, petits: 0 }, `${h} à ${l}px`);
      } }
    assert.deepEqual(dehors, []);
  },
  async "stockage refusé : l'application prévient au lieu de se taire"(ctx, p) {
    await p.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error("refus"); }; });
    await p.goto(URL_APP + "#amour-5"); await p.fill("#reflexion", "x"); assert.match(await p.innerText("#etat-note"), /refuse la sauvegarde/);
  }
};
await Promise.all(Object.entries(essais).map(async ([nom, f]) => {
  const ctx = await nav.newContext({ ...iphone, acceptDownloads: true }), p = await ctx.newPage(), erreurs = [];
  ctx.on("weberror", e => erreurs.push(e.error().message)); p.setDefaultTimeout(8000);
  try { await f(ctx, p); assert.deepEqual(erreurs, []); console.log("ok   ", nom); } catch (e) { ko++; console.log("ÉCHEC", nom, "\n", e.message.slice(0, 700)); }
  await ctx.close();
}));
await nav.close(); process.exit(ko ? 1 : 0);
