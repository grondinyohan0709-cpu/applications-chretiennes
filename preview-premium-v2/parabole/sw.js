// Fonctionnement hors ligne : on sert la copie locale tout de suite,
// et on va chercher la nouvelle version en arrière-plan pour la prochaine ouverture.
// Seuls les fichiers de l'application passent ici, jamais les données des joueurs.
const CACHE = "semence-demo-premium-v2-parabole-v1";
const FICHIERS = ["./", "style.css", "app.js", "jeu.js", "mots.js", "stockage.js", "manifest.webmanifest", "images/sceau.webp", "images/rouleau.webp", "images/ouvert.webp", "images/epis.webp", "icones/icone-32.png", "icones/icone-192.png", "icones/icone-512.png", "icones/apple-touch-icon.png",
  "../commun/tokens.css", "../commun/composants.css", "../commun/polices/eb-garamond-latin-wght-normal.woff2", "../commun/polices/eb-garamond-latin-wght-italic.woff2", "../commun/polices/figtree-latin-wght-normal.woff2"];

self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: "reload" }))))); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin || !new URL(r.url).pathname.startsWith(new URL("../", self.registration.scope).pathname)) return;
  const cle = r.mode === "navigate" ? new Request("./") : r;
  const reseau = fetch(r.mode === "navigate" ? r.url : r, { cache: "no-cache" }).then(async rep => { if (rep.ok && !rep.redirected) await (await caches.open(CACHE)).put(cle, rep.clone()); return rep; });
  e.waitUntil(reseau.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(cle, { ignoreVary: true })).then(copie => copie || reseau));
});
