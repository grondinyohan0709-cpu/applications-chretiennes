// Fonctionnement hors ligne : on sert la copie locale tout de suite,
// et on va chercher la nouvelle version en arrière-plan pour la prochaine ouverture.
// Ne s'occupe que de la page Semence : chaque application a son propre fichier sw.js.
const CACHE = "semence";
const FICHIERS = ["./", "semence/style.css", "semence/accueil.js", "semence/sujet.webp", "semence/icone-32.png", "semence/icone-192.png", "semence/icone-512.png", "semence/apple-touch-icon.png", "manifest.webmanifest", "fruit-de-l-esprit/icones/icone-192.png", "parabole/icones/icone-192.png", "sept-fois/icones/icone-192.png",
  "commun/tokens.css", "commun/composants.css", "commun/polices/eb-garamond-latin-wght-normal.woff2", "commun/polices/eb-garamond-latin-wght-italic.woff2", "commun/polices/figtree-latin-wght-normal.woff2"];
const ICI = new Set([...FICHIERS, "index.html"].map(f => new URL(f, self.registration.scope).pathname));

self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: "reload" }))))); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin || !ICI.has(new URL(r.url).pathname)) return;
  const cle = r.mode === "navigate" ? new Request("./") : r;
  const reseau = fetch(r.mode === "navigate" ? r.url : r, { cache: "no-cache" }).then(async rep => { if (rep.ok && !rep.redirected) await (await caches.open(CACHE)).put(cle, rep.clone()); return rep; });
  e.waitUntil(reseau.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(cle, { ignoreVary: true })).then(copie => copie || reseau));
});
