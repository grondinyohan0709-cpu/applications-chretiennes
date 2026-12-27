// Fonctionnement hors ligne : on sert la copie locale tout de suite,
// et on va chercher la nouvelle version en arrière-plan pour la prochaine ouverture.
// Seuls les fichiers de l'application passent ici, jamais les habitudes de la personne.
const CACHE = "sept-fois";
const VISUELS = "bouteille-eau basket-marche chronometre haltere velo pomme carotte repas brosse-a-dents douche gelule respiration lit commode balai tee-shirt-plie sac-courses marmite plante-en-pot marteau portefeuille empreinte-animal maison tasse-fumante ordinateur-portable dossier-documents livre-ouvert crayon calendrier cible globe-terrestre telephone camera note-musique masque-theatre de-a-jouer bible priere eglise coeur message relations cadeau lune soleil reveil olivier etoile".split(" ");
const FICHIERS = ["./", "style.css", "app.js", "regles.js", "donnees.js", "visuels.js", "liste.js", "stockage.js", "personnage.js", "manifest.webmanifest", ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `images/tenue-${n}.webp`), ...[1, 2, 3].map(n => `images/masque-${n}.webp`), "images/creux.webp", ...[1, 2, 3, 4, 5, 6, 7].map(n => `images/pierre-${n}.webp`), ...VISUELS.map(v => `images/visuels/${v}.webp`), "icones/icone-32.png", "icones/icone-192.png", "icones/icone-512.png", "icones/apple-touch-icon.png",
  "../commun/tokens.css", "../commun/composants.css", "../commun/polices/eb-garamond-latin-wght-normal.woff2", "../commun/polices/eb-garamond-latin-wght-italic.woff2", "../commun/polices/figtree-latin-wght-normal.woff2"];

self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: "reload" }))))); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  const cle = r.mode === "navigate" ? new Request("./") : r;
  const reseau = fetch(r.mode === "navigate" ? r.url : r, { cache: "no-cache" }).then(async rep => { if (rep.ok && !rep.redirected) await (await caches.open(CACHE)).put(cle, rep.clone()); return rep; });
  e.waitUntil(reseau.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(cle, { ignoreVary: true })).then(copie => copie || reseau));
});
