// Le petit choc ressenti sous le doigt. Android : vibration normale. iPhone : Safari n'en donne pas aux pages,
// mais un interrupteur système (iOS 17.4 et suivants) donne un léger « toc » quand il bascule. On en bascule un, caché.
// Depuis iOS 26.5, Apple ne le permet plus que si le doigt touche lui-même l'interrupteur : on en pose un vrai, transparent, sur le rond à cocher.
// Il garde son apparence d'origine (sinon il se tait). Ce n'est qu'un plus, jamais une information.
export const interrupteur = () => (!navigator.vibrate && "switch" in HTMLInputElement.prototype ? '<span class="tact" aria-hidden="true"><input type="checkbox" switch tabindex="-1"></span>' : "");
let bouton = null;
function toc() {
  if (!bouton) { bouton = document.createElement("label"); bouton.style.display = "none"; bouton.ariaHidden = "true"; bouton.innerHTML = '<input type="checkbox" switch tabindex="-1">'; for (const e of ["click", "input", "change"]) bouton.addEventListener(e, x => x.stopPropagation()); document.head.append(bouton); }
  bouton.click();
}
// delai : secondes avant l'impact. cycle : sept petits chocs suivent, un par pierre qui se dore.
export function toucher(cycle, delai) {
  const temps = [delai, ...(cycle ? [1, 2, 3, 4, 5, 6, 7].map(i => delai + .3 + i * .08) : [])].map(t => t * 1000);
  if (navigator.vibrate) { const suite = [1]; let t = 1; temps.forEach((x, i) => { const duree = i ? 12 : 24; suite.push(Math.max(1, Math.round(x - t)), duree); t = x + duree; }); navigator.vibrate(suite); }
  else for (const x of temps) x ? setTimeout(toc, x) : toc();
}
