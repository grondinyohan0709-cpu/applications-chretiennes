// Les deux collections officielles, écrites par outils/tenues-et-decors.py depuis les catalogues de Yohan. L'ordre et les identifiants ne changent jamais.
// Les seuils (nombre total de cycles terminés) se règlent ici, et seulement ici : les baisser donne plus tôt, les monter ne reprend jamais rien.
// [nom, seuil, pièce qui change, puis où la regarder : x, y, rayon, dans un cadre de 1000 sur 1400]
const T = [
  ["Premier pas", 0, "", 497, 209, 198],
  ["Bâton de marche", 1, "Bâton", 790, 243, 149],
  ["Ceinture de cuir", 2, "Ceinture", 501, 551, 124],
  ["Sacoche de voyage", 3, "Sacoche", 630, 696, 138],
  ["Sandales de voyage", 4, "Sandales", 506, 1298, 230],
  ["Tunique sauge", 5, "Tunique", 523, 800, 323],
  ["Bâton poli", 7, "Bâton", 788, 248, 147],
  ["Sacoche cousue", 10, "Sacoche", 629, 690, 137],
  ["Cape du marcheur", 12, "Cape", 511, 405, 324],
  ["Lampe du chemin", 14, "Lanterne", 271, 879, 132],
  ["Ceinture à boucle", 16, "Ceinture", 506, 547, 122],
  ["Tunique indigo", 19, "Tunique", 523, 795, 321],
  ["Bâton à anneau", 21, "Bâton", 788, 246, 146],
  ["Sandales renforcées", 23, "Sandales", 509, 1294, 230],
  ["Cape bordeaux", 25, "Cape", 514, 386, 306],
  ["Sacoche gravée", 28, "Sacoche", 630, 689, 137],
  ["Lanterne de cuivre", 30, "Lanterne", 271, 879, 132],
  ["Écharpe de lin", 32, "Écharpe", 500, 323, 126],
  ["Bracelet de cuir", 34, "Bracelet", 718, 526, 99],
  ["Bâton sculpté", 37, "Bâton", 773, 234, 137],
  ["Tunique ivoire", 39, "Tunique", 521, 796, 323],
  ["Cape longue", 41, "Cape", 523, 700, 468],
  ["Fermoir de bronze", 43, "Fermoir", 400, 303, 91],
  ["Sacoche de rouleaux", 46, "Étui", 382, 670, 123],
  ["Ceinture tressée", 48, "Ceinture", 500, 545, 123],
  ["Lanterne ouvragée", 50, "Lanterne", 272, 879, 132],
  ["Sandales claires", 52, "Sandales", 506, 1296, 231],
  ["Écharpe ocre", 55, "Écharpe", 487, 351, 137],
  ["Tunique à liseré", 57, "Tunique", 521, 797, 323],
  ["Cape bleu nuit", 59, "Cape", 530, 695, 468],
  ["Bâton cerclé", 61, "Bâton", 780, 237, 143],
  ["Bracelet de bronze", 64, "Bracelet", 715, 528, 100],
  ["Sacoche miel", 66, "Sacoche", 626, 672, 134],
  ["Étui ivoire", 68, "Étui", 387, 671, 115],
  ["Ceinture dorée", 70, "Ceinture", 502, 531, 119],
  ["Fermoir soleil", 73, "Fermoir", 415, 303, 91],
  ["Tunique brodée", 75, "Tunique", 520, 776, 314],
  ["Lanterne d’or", 77, "Lanterne", 268, 885, 138],
  ["Cape vert olive", 79, "Cape", 530, 680, 458],
  ["Bâton doré", 82, "Bâton", 780, 236, 143],
  ["Écharpe de soie", 84, "Écharpe", 487, 340, 133],
  ["Sandales finement ouvragées", 86, "Sandales", 505, 1263, 224],
  ["Bracelet d’ivoire", 88, "Bracelet", 715, 528, 100],
  ["Sacoche de maître artisan", 91, "Sacoche", 626, 672, 134],
  ["Étui de parchemin doré", 93, "Étui", 392, 672, 114],
  ["Ceinture ivoire et or", 95, "Ceinture", 502, 534, 119],
  ["Cape ivoire", 97, "Cape", 529, 681, 458],
  ["Fermoir d’ivoire", 100, "Fermoir", 574, 290, 91],
  ["Manteau de lumière", 102, "Cape", 530, 681, 458],
  ["Bâton du grand voyageur", 104, "Bâton", 780, 236, 143]
];
// [identifiant, nom, seuil]
const D = [
  ["decor-01-premier-pas", "Premier pas", 0],
  ["decor-02-matin-d-or", "Matin d’or", 1],
  ["decor-03-ciel-clair", "Ciel clair", 2],
  ["decor-04-prairie-paisible", "Prairie paisible", 3],
  ["decor-05-oliveraie", "Oliveraie", 5],
  ["decor-06-eau-vive", "L’Eau vive", 7],
  ["decor-07-moissons", "Les Moissons", 10],
  ["decor-08-soir", "Soir", 14],
  ["decor-09-vigne", "La Vigne", 18],
  ["decor-10-lac-de-galilee", "Le Lac de Galilée", 22],
  ["decor-11-cascade-secrete", "La Cascade secrète", 28],
  ["decor-12-nuit-etoilee", "Nuit étoilée", 34],
  ["decor-13-desert-d-or", "Le Désert d’or", 40],
  ["decor-14-hautes-collines", "Les Hautes collines", 47],
  ["decor-15-jardin-des-cedres", "Le Jardin des cèdres", 52],
  ["decor-16-mer-des-etoiles", "La Mer des étoiles", 62],
  ["decor-17-rivage-de-lumiere", "Le Rivage de lumière", 72],
  ["decor-18-sources-cachees", "Les Sources cachées", 82],
  ["decor-19-vallee-promise", "La Vallée promise", 92],
  ["decor-20-sommet-de-lumiere", "Le Sommet de lumière", 104]
];
const deux = n => String(n).padStart(2, "0"), adresses = (dossier, n) => ({ image: `images/${dossier}/${deux(n)}.webp`, petite: `images/${dossier}/petit/${deux(n)}.webp` });
// premiere : la pièce arrive pour la première fois. Ceinture, sandales et tunique sont déjà là au départ, donc toujours améliorées.
export const EQUIPEMENTS = T.map(([nom, seuil, piece, x, y, r], i) => ({ genre: "tenues", id: `tenue-${deux(i + 1)}`, n: i + 1, nom, seuil, piece, premiere: !["", "Ceinture", "Sandales", "Tunique"].includes(piece) && T.findIndex(t => t[2] === piece) === i, vue: [x, y, r], ...adresses("equipements", i + 1) }));
export const LIEUX = D.map(([id, nom, seuil], i) => ({ genre: "decors", id, n: i + 1, nom, seuil, ...adresses("decors", i + 1) }));
export const COLLECTION = { tenues: EQUIPEMENTS, decors: LIEUX };
export const PAR_ID = Object.fromEntries([...EQUIPEMENTS, ...LIEUX].map(x => [x.id, x]));
