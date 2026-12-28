// La mise en ligne, rejouée en vrai : la version 1 telle qu'elle était publiée, installée avec des données, puis remplacée.   node tests/sept-fois-v2-maj.mjs
import { createRequire } from "node:module"; import assert from "node:assert/strict"; import { createServer } from "node:http"; import { execSync } from "node:child_process"; import { mkdtempSync, readFileSync, statSync, rmSync } from "node:fs"; import { tmpdir } from "node:os"; import { extname, join } from "node:path"; import { fileURLToPath } from "node:url"; import { exemple } from "./sept-fois-v2.mjs";
const { chromium } = createRequire(import.meta.url)("playwright"), NEUF = fileURLToPath(new URL("..", import.meta.url)), VIEUX = mkdtempSync(join(tmpdir(), "v1-")), COMMIT = "e4d646c"; // la dernière version 1 en ligne
execSync(`git archive ${COMMIT} sept-fois commun | tar -x -C "${VIEUX}"`, { cwd: NEUF, shell: "/bin/bash" });
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };
// Un site par essai : on choisit ce qui est publié, et on peut couper des fichiers ou tout le réseau.
function site() {
  const x = { racine: VIEUX, coupe: () => false }, s = createServer((q, r) => { let c = decodeURIComponent(new URL(q.url, "http://a").pathname); if (c.endsWith("/")) c += "index.html"; const f = join(x.racine, c); if (x.coupe(c)) return void q.socket.destroy(); try { if (!statSync(f).isFile()) throw 0; r.writeHead(200, { "Content-Type": TYPES[extname(f)] || "text/plain", "Cache-Control": "max-age=600" }).end(readFileSync(f)); } catch { r.writeHead(404).end(); } });
  return new Promise(ok => s.listen(0, () => ok(Object.assign(x, { U: `http://localhost:${s.address().port}/sept-fois/`, fermer: () => { s.closeAllConnections(); s.close(); } }))));
}
const nav = await chromium.launch(), attendre = async (p, f, x, quoi) => { for (let i = 0; !(await p.evaluate(f, x)); i++) { assert(i < 80, quoi); await p.waitForTimeout(200); } };
const enCache = async c => !!(await (await caches.open("sept-fois")).match(c)), faits = (p, k) => p.evaluate(k => { const x = JSON.parse(localStorage.getItem(k)); return x && Object.values(x.faits).reduce((n, j) => n + Object.keys(j).length, 0); }, k);
async function v1Installee(ctx, s) { const p = await ctx.newPage(); p.setDefaultTimeout(9000); await p.goto(s.U); await p.evaluate(x => localStorage.setItem("sept-fois:v1", JSON.stringify(x)), exemple()); await attendre(p, enCache, "app.js", "la version 1 ne s'installe pas"); await p.waitForTimeout(300); await p.reload(); await p.waitForSelector(".cocher"); return p; }
const essais = {
  async "mise à jour : la version 2 arrive à la deuxième ouverture, avec tout, et marche hors ligne"(ctx, s) {
    const p = await v1Installee(ctx, s); s.racine = NEUF; await p.goto(s.U); await p.waitForSelector(".cocher"); await attendre(p, enCache, "app-v2.js", "la version 2 ne se prépare pas"); const v1 = await p.evaluate(() => localStorage.getItem("sept-fois:v1"));
    await p.goto(s.U); await p.waitForSelector("text=Tout est là"); assert.equal(await faits(p, "sept-fois:v2"), 80); assert.equal(await p.evaluate(() => localStorage.getItem("sept-fois:v1")), v1);
    s.coupe = () => true; await p.reload(); await p.waitForSelector(".hab"); for (const h of ["profil", "apparence", "recompenses", "source", "progression", "bilan", "donnees", "reperes", "habitudes", "accueil"]) { await p.evaluate(h => { location.hash = h; }, h); await p.waitForSelector(`.page-${h}`); await p.waitForFunction(() => [...document.images].filter(i => { const r = i.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }).every(i => i.naturalWidth), null, { timeout: 5000 }).catch(() => { throw new Error("image absente hors ligne : " + h); }); }
    const n = await faits(p, "sept-fois:v2"); await p.click('.valider[aria-pressed="false"]'); await p.waitForTimeout(200); assert.equal(await faits(p, "sept-fois:v2"), n + 1); await p.reload(); await p.waitForSelector(".hab"); assert.equal(await faits(p, "sept-fois:v2"), n + 1);
  },
  async "mise à jour coupée au milieu : un message clair, rien de perdu, et tout repart avec internet"(ctx, s) {
    const p = await v1Installee(ctx, s); s.racine = NEUF; s.coupe = c => /v2|sw\.js/.test(c); await p.goto(s.U); await p.waitForSelector(".cocher"); await p.waitForTimeout(800); await p.goto(s.U); await p.waitForSelector(".attente"); assert.match(await p.innerText("#page"), /tes habitudes sont intactes/); assert.equal(await faits(p, "sept-fois:v1"), 80);
    s.coupe = () => false; await p.goto(s.U); await p.waitForSelector("text=Tout est là"); assert.equal(await faits(p, "sept-fois:v2"), 80);
  },
  async "retour en arrière : la version 1 remise en ligne retrouve ses données"(ctx, s) {
    const p = await v1Installee(ctx, s); s.racine = NEUF; await p.goto(s.U); await attendre(p, enCache, "app-v2.js", "pas de version 2"); await p.goto(s.U); await p.waitForSelector("text=Tout est là"); await p.waitForTimeout(500);
    s.racine = VIEUX; await p.goto(s.U); await p.waitForTimeout(1500); await p.goto(s.U); await p.waitForSelector(".cocher"); assert.equal(await faits(p, "sept-fois:v1"), 80); assert.equal(await faits(p, "sept-fois:v2"), 80);
  },
  async "première visite directe : rien ne manque, aucune adresse introuvable"(ctx, s) { s.racine = NEUF; const p = await ctx.newPage(), rates = []; ctx.on("response", r => r.status() >= 400 && rates.push(r.url())); await p.goto(s.U); await p.waitForSelector("text=Créer ma première"); await attendre(p, enCache, "images/equipements/petit/50.webp", "préparation hors ligne trop longue"); assert.deepEqual(rates, []); assert.equal(await p.locator(".attente").count(), 0); }
};
let ko = 0; await Promise.all(Object.entries(essais).map(async ([nom, f]) => { const s = await site(), ctx = await nav.newContext({ viewport: { width: 390, height: 844 } }), err = []; ctx.on("weberror", e => err.push(e.error().message)); try { await f(ctx, s); assert.deepEqual(err, []); console.log("ok   " + nom); } catch (e) { ko++; console.log("ÉCHEC " + nom + "\n" + e.stack.slice(0, 900) + "\n" + err); } await ctx.close(); s.fermer(); }));
await nav.close(); rmSync(VIEUX, { recursive: true }); process.exitCode = ko ? 1 : 0;
