// Dossiers des applications, préparées d'avance pour fonctionner hors ligne dès la première ouverture.
const APPLIS = ["fruit-de-l-esprit", "parabole", "sept-fois"];

// Retient que l'on vient de Semence : les applications affichent alors un bouton de retour.
try { sessionStorage.setItem("semence", "1"); } catch { /* sans gravité */ }

const zone = document.getElementById("installation"), installee = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const iPhone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const note = `<p class="petit">Installe Semence avant d’écrire des notes, de créer des packs ou de cocher des habitudes. Sur iPhone, chaque icône garde ses propres données : ce que tu as fait dans Safari, ou dans une application installée seule, n’y apparaîtra pas.</p>`;
function proposer(h) { zone.innerHTML = h + note; zone.hidden = false; }
if (!installee) proposer(iPhone
  ? `<details><summary>Mettre Semence sur l’écran d’accueil</summary><ol><li>Ouvre cette page dans Safari.</li><li>Touche le bouton Partager (un carré avec une flèche vers le haut). Si tu ne le vois pas, touche d’abord « … ».</li><li>Choisis « Sur l’écran d’accueil », puis « Ajouter ».</li></ol></details>`
  : `<p>Pour l’installer, ouvre le menu de ton navigateur, puis choisis « Ajouter à l’écran d’accueil » ou « Installer ».</p>`);
addEventListener("beforeinstallprompt", e => { e.preventDefault(); proposer(`<button class="bouton second">Installer Semence</button>`); zone.querySelector("button").onclick = async () => { await e.prompt(); zone.hidden = true; }; });

if ("serviceWorker" in navigator) for (const f of ["sw.js", ...APPLIS.map(a => `${a}/sw.js`)]) navigator.serviceWorker.register(f).catch(() => {});
