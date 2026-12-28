// Le petit choc ressenti sous le doigt, sur les téléphones qui le permettent (Android).
// Safari sur iPhone ne le permet pas aux pages. L'astuce de l'interrupteur système, essayée sur un vrai iPhone, ne donne rien :
// là, le réglage n'est donc pas proposé.
export const possible = () => !!navigator.vibrate;
// delai : secondes avant l'impact. cycle : sept petits chocs suivent, un par pierre qui se dore.
export function toucher(cycle, delai) {
  if (!possible()) return;
  const temps = [delai, ...(cycle ? [1, 2, 3, 4, 5, 6, 7].map(i => delai + .3 + i * .08) : [])].map(t => t * 1000), suite = [1]; let t = 1;
  temps.forEach((x, i) => { const duree = i ? 12 : 24; suite.push(Math.max(1, Math.round(x - t)), duree); t = x + duree; }); navigator.vibrate(suite);
}
