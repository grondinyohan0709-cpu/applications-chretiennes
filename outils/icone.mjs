// Dessine l'icône : la silhouette blanche de l'olivier sur fond doré.
// usage : node outils/icone.mjs   (demande Playwright)
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const D = new URL("../fruit-de-l-esprit/", import.meta.url).pathname;
const arbre = "data:image/webp;base64," + readFileSync(D + "images/arbre.webp").toString("base64");
const nav = await chromium.launch();
for (const [nom, t] of [["icone-512", 512], ["icone-192", 192], ["apple-touch-icon", 180]]) {
  const p = await nav.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: t / 512 });
  await p.setContent(`<style>body{margin:0;width:512px;height:512px;overflow:hidden;background:radial-gradient(circle at 52% 38%,rgb(255 246 214/.75),transparent 58%),linear-gradient(150deg,#F3D995,#CB9A45 60%,#A87A2E)}
  div{position:absolute;left:83px;top:42px;width:350px;height:437px;filter:drop-shadow(0 8px 9px rgb(90 60 14/.45))}i{display:block;width:100%;height:100%;background:#FFFEFA;-webkit-mask:url(${arbre}) center/100% 100%}</style><div><i></i></div>`);
  await p.waitForTimeout(400);
  await p.screenshot({ path: `${D}icones/${nom}.png` });
}
await nav.close();
