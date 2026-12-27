// Dessine l'icône : le sceau de cire sur fond doré. usage : node outils/icone-parabole.mjs   (demande Playwright)
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const D = new URL("../", import.meta.url).pathname, nav = await chromium.launch();
const sceau = "data:image/png;base64," + readFileSync(D + "ressources/parabole/sceau.png").toString("base64");
for (const [nom, t] of [["icone-512", 512], ["icone-192", 192], ["apple-touch-icon", 180]]) {
  const p = await nav.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: t / 512 });
  await p.setContent(`<style>body{margin:0;width:512px;height:512px;overflow:hidden;background:radial-gradient(circle at 50% 42%,rgb(255 246 214/.85),transparent 62%),linear-gradient(150deg,#F3D995,#CB9A45 60%,#A87A2E)}
  img{position:absolute;width:500px;left:6px;top:4px;filter:drop-shadow(0 12px 12px rgb(70 40 6/.5))}</style><img src="${sceau}">`);
  await p.waitForTimeout(400); await p.screenshot({ path: `${D}parabole/icones/${nom}.png` });
}
await nav.close();
