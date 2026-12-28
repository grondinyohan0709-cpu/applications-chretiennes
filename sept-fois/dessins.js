// Les deux dessins de Mon profil, calculés : le médaillon du niveau et l'hexagone des domaines. Aucun texte d'utilisateur ici.
const rond = x => Math.round(x * 100) / 100;
const OR = id => `<linearGradient id="${id}" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#F6D98E"/><stop offset=".45" stop-color="#C08F2E"/><stop offset="1" stop-color="#7E540E"/></linearGradient>`;
export function medaille(n) {
  let feuilles = "";
  for (let i = 0; i < 8; i++) for (const cote of [-1, 1]) { const a = (112 + i * 14.5) * Math.PI / 180, r = 34 + cote * 3.4, x = 50 + r * Math.cos(a), y = 50 + r * Math.sin(a); feuilles += `<path d="M0 0C2.6-2.8 6.6-2.6 9 0 6.4 2.3 2.6 2.4 0 0Z" transform="translate(${rond(x)} ${rond(y)}) rotate(${rond(112 + i * 14.5 + 90 + cote * -30)}) scale(${rond(1 - i * .035)})"/>`; }
  const tige = `<path d="M${rond(50 + 34 * Math.cos(1.8))} ${rond(50 + 34 * Math.sin(1.8))}A34 34 0 0 1 ${rond(50 + 34 * Math.cos(3.85))} ${rond(50 + 34 * Math.sin(3.85))}" fill="none" stroke="url(#or-m)" stroke-width="1"/>`, branche = `<g fill="url(#or-m)">${tige}${feuilles}</g>`;
  const rayons = Array.from({ length: 24 }, (_, i) => `<path d="M50 50L49.2 12 50.8 12Z" transform="rotate(${i * 15} 50 50)"/>`).join("");
  return `<svg class="medaille" viewBox="0 0 100 100" aria-hidden="true"><defs>${OR("or-m")}<radialGradient id="ivoire" cx=".36" cy=".26" r=".9"><stop offset="0" stop-color="#FFF"/><stop offset=".55" stop-color="#FBF1E2"/><stop offset="1" stop-color="#E3CFAF"/></radialGradient></defs><circle cx="50" cy="50" r="48" fill="url(#or-m)"/><circle cx="50" cy="50" r="45.6" fill="#8A5E16"/><circle cx="50" cy="50" r="45" fill="url(#ivoire)"/><g fill="#EBD5A8" opacity=".45">${rayons}</g><g class="relief">${branche}<g transform="matrix(-1 0 0 1 100 0)">${branche}</g></g>${n ? `<text class="relief" x="50" y="65" text-anchor="middle" fill="url(#or-m)">${n}</text>` : `<path class="relief" d="M50 66V46M50 52C41 52 36 47 35 38 45 38 50 43 50 52ZM50 47C50 39 55 34 64 33 64 42 59 47 50 47Z" fill="url(#or-m)" stroke="url(#or-m)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`}</svg>`;
}
const CX = 100, CY = 112, RAYON = 102;
// Le point d'un axe : axe 0 en haut, puis dans le sens des aiguilles d'une montre. Échelle fixe, 7 au bord.
export function pointRadar(axe, niveau) { const a = (axe * 60 - 90) * Math.PI / 180, r = RAYON * niveau / 7; return [rond(CX + r * Math.cos(a)), rond(CY + r * Math.sin(a))]; }
const tracer = L => L.map(p => p.join()).join(" ");
export function radar(niveaux) {
  const P = niveaux.map((n, i) => pointRadar(i, n));
  return `<svg class="radar" viewBox="0 0 200 224" aria-hidden="true"><defs>${OR("or-r")}<linearGradient id="voile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7D67F"/><stop offset="1" stop-color="#D9A33C"/></linearGradient></defs>${[7, 6, 5, 4, 3, 2, 1].map(n => `<polygon class="anneau" points="${tracer(niveaux.map((_, i) => pointRadar(i, n)))}"/>`).join("")}${niveaux.map((_, i) => { const [x, y] = pointRadar(i, 7); return `<path class="axe" d="M${CX} ${CY}L${x} ${y}"/>`; }).join("")}<g class="forme"><polygon points="${tracer(P)}"/>${P.map(([x, y], i) => (niveaux[i] ? `<circle cx="${x}" cy="${y}" r="4.2"/>` : "")).join("")}</g><circle class="centre" cx="${CX}" cy="${CY}" r="2.4"/></svg>`;
}
