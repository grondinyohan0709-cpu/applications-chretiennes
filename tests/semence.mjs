// Teste la page Semence : installation, passage d'une application à l'autre, retour, hors ligne.
//   python3 -m http.server 8123   puis   node tests/semence.mjs [capture.png]
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const U = process.env.ADRESSE || "http://localhost:8123/", { defaultBrowserType, ...iphone } = devices["iPhone 13"], nav = await chromium.launch(); let ko = 0;
const RETOUR = ".vers-semence, a.semence[href='../']"; // Sept Fois a son propre style de bouton
const essais = {
  async "aller, retour et bouton visible seulement en venant de Semence"(ctx, p) {
    for (const a of ["parabole/", "fruit-de-l-esprit/", "sept-fois/"]) { await p.goto(U + a); await p.waitForSelector("h1"); assert.equal(await p.locator(RETOUR).count(), 0, a); }
    await p.goto(U); assert.match(await p.innerText("#installation"), /écran d’accueil/); if (process.argv[2]) { await p.waitForTimeout(600); await p.screenshot({ path: process.argv[2], fullPage: true }); }
    for (const a of ["parabole/", "fruit-de-l-esprit/", "sept-fois/"]) {
      await p.click(`.applis a[href="${a}"]`); await p.waitForSelector(RETOUR);
      if (process.argv[2]) { await p.waitForTimeout(1200); await p.screenshot({ path: process.argv[2].replace(".png", "-" + a.slice(0, 5) + ".png") }); }
      await p.click(RETOUR); await p.waitForSelector(".applis"); assert.equal(p.url(), U);
    }
  },
  async "hors ligne : les applications s'ouvrent même sans y être déjà allé"(ctx, p) {
    await p.goto(U);
    // Attend vraiment la fin de la préparation : waitForFunction n'attend pas le résultat d'une fonction async.
    const pret = () => p.evaluate(async () => { const c = await caches.keys(); if (c.length < 4) return false; for (const k of c) if ((await (await caches.open(k)).keys()).length < 12) return false; return (await navigator.serviceWorker.getRegistrations()).every(r => r.active); });
    for (let i = 0; !(await pret()); i++) { assert(i < 60, "préparation hors ligne trop longue"); await p.waitForTimeout(250); }
    await ctx.setOffline(true); await p.goto(U); await p.waitForSelector(".applis");
    await p.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth > 0));
    await p.click('.applis a[href="parabole/"]'); await p.waitForSelector("text=Nouvelle partie"); await p.click(".vers-semence"); await p.click('.applis a[href="fruit-de-l-esprit/"]'); await p.waitForSelector(".arbre"); assert.equal(await p.title(), "Fruit de l’Esprit"); await p.click(".vers-semence"); await p.click('.applis a[href="sept-fois/"]'); await p.waitForSelector("text=Créer ma première"); await p.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth > 0)); assert.equal(await p.locator(RETOUR).count(), 1);
  },
  async "installée : plus de consigne d'installation, manifeste correct"(ctx, p) {
    await p.addInitScript(() => Object.defineProperty(navigator, "standalone", { value: true })); await p.goto(U); assert(await p.locator("#installation").isHidden());
    const m = await (await ctx.request.get(U + "manifest.webmanifest")).json(); assert.equal(m.name, "Semence"); for (const i of m.icons) assert.equal((await ctx.request.get(U + i.src)).status(), 200);
  },
  async "aucun débordement, rien d'extérieur"(ctx, p) {
    const dehors = []; p.on("request", r => { if (!r.url().startsWith(U) && !r.url().startsWith("data:")) dehors.push(r.url()); });
    for (const l of [320, 390, 1200]) { await p.setViewportSize({ width: l, height: 640 }); for (const a of ["", "parabole/", "fruit-de-l-esprit/", "sept-fois/"]) { await p.goto(U + a); await p.waitForSelector("h1"); assert.deepEqual(await p.evaluate(l => [Math.max(0, document.documentElement.scrollWidth - l, innerWidth - l), [...document.querySelectorAll(".vers-semence,.semence,.applis a,summary")].filter(e => e.getBoundingClientRect().height < 44).length], l), [0, 0], `${a} à ${l}px`); } }
    assert.deepEqual(dehors, []);
  }
};
await Promise.all(Object.entries(essais).map(async ([nom, f]) => { const ctx = await nav.newContext(iphone), p = await ctx.newPage(), err = []; ctx.on("weberror", e => err.push(e.error().message)); p.setDefaultTimeout(9000);
  try { await f(ctx, p); assert.deepEqual(err, []); console.log("ok   ", nom); } catch (e) { ko++; console.log("ÉCHEC", nom, e.message.slice(0, 600), err); } await ctx.close(); }));
await nav.close(); process.exit(ko ? 1 : 0);
