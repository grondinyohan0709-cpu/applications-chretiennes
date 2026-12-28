"""Prépare les deux collections pour l'iPhone, sans redessiner : mêmes images, même taille de personnage, même ligne de sol.
usage : python outils/tenues-et-decors.py dossier_tenues dossier_decors   (pip install pillow numpy scipy)
Les PNG d'origine restent dans les archives de Yohan ; ici, seulement des copies WebP et sept-fois/collections.js, écrit depuis les deux catalogues."""
import sys, os, json, hashlib, re
import numpy as np
from PIL import Image
from scipy import ndimage
from concurrent.futures import ProcessPoolExecutor
TT, DD = sys.argv[1:3]; OUT = 'sept-fois/images'
L, H, HAUT, SOL, CORPS = 1000, 1400, 32, 1372, 1340  # le cadre commun : sommet de la tête, semelles, taille du personnage
# Où regarder pour voir la pièce qui change, dans l'image d'origine : x, y, rayon. Une exception par numéro si la pièce a bougé.
PIECES = {'staff': ('Bâton', 762, 235, 150), 'belt': ('Ceinture', 470, 545, 125), 'bag': ('Sacoche', 600, 690, 140), 'sandals': ('Sandales', 475, 1310, 235), 'tunic': ('Tunique', 490, 800, 330), 'cape': ('Cape', 480, 400, 330),
  'lantern': ('Lanterne', 235, 885, 135), 'scarf': ('Écharpe', 455, 345, 140), 'bracer': ('Bracelet', 695, 540, 105), 'clasp': ('Fermoir', 365, 300, 95), 'scroll': ('Étui', 350, 670, 125)}
AILLEURS = {22: (490, 700, 480), 30: (500, 700, 480), 39: (500, 700, 480), 47: (500, 700, 480), 49: (500, 700, 480), 38: (225, 915, 145), 48: (545, 290, 95), 36: (380, 305, 95), 34: (352, 690, 120), 45: (352, 690, 120)}
lire = lambda p: (lambda c: c if isinstance(c, list) else c['items'])(json.load(open(p, encoding='utf-8')))
def ouvrir(d, x):
    b = open(f"{d}/{x['file']}", 'rb').read(); assert hashlib.sha256(b).hexdigest() == x['sha256'], x['file']; return Image.open(f"{d}/{x['file']}")
def tenue(x):
    n, i = x['n'], np.asarray(ouvrir(TT, x).convert('RGBA')).astype(float); a = i[..., 3]; plein = a > 128
    haut = np.where(plein.any(1))[0][0]; cheveux = np.where(plein[haut:haut+70].any(0))[0]; cheveux = cheveux[cheveux < 640]; axe = (cheveux[0]+cheveux[-1])/2; sol = 1200+np.where(plein[1200:, 480:660].any(1))[0][-1]; k = CORPS/(sol-haut)
    # Le voile presque invisible autour du détourage, et les poussières détachées du personnage
    lab, _ = ndimage.label(a > 40); corps = ndimage.binary_dilation(lab == np.bincount(lab[lab > 0]).argmax(), iterations=4); a = np.where(corps, np.clip((a-14)*255/236, 0, 255), 0)
    m = a[..., None]/255; prem = np.dstack([i[..., :3]*m, a]); T = (1/k, 0, axe-L/2/k, 0, 1/k, haut-HAUT/k); ech = .8; W, h = round(L*ech), round(H*ech)
    def rendre(w, h):  # réduction en alpha prémultiplié : pas de liseré clair sur les décors sombres
        z = L/w; g = [np.asarray(Image.fromarray(prem[..., c].astype(np.float32)).transform((L, H), Image.AFFINE, T, Image.BICUBIC).resize((w, h), Image.LANCZOS)) for c in range(4)]; al = np.clip(g[3], 0, 255); d = np.maximum(al, 1)/255
        return Image.fromarray(np.dstack([np.clip(g[c]/d, 0, 255) for c in range(3)]+[al]).round().astype(np.uint8), 'RGBA')
    rendre(W, h).save(f'{OUT}/equipements/{n:02}.webp', quality=88, alpha_quality=95, method=6); rendre(220, 308).save(f'{OUT}/equipements/petit/{n:02}.webp', quality=82, alpha_quality=90, method=6)
    piece, px, py, r = PIECES[x['slot']] if x['slot'] else ('', 466, 200, 200)
    if n in AILLEURS: px, py, r = AILLEURS[n]
    return [x['name'].replace("'", '’'), x['thresholdCycles'], piece, *(round(v) for v in ((px-axe)*k+L/2, (py-haut)*k+HAUT, r*k))], (n, round(k, 3), int(haut), int(sol))
def decor(x):
    i = ouvrir(DD, x).convert('RGB'); n = x['stage']; assert i.size == (1024, 1536)
    i.save(f'{OUT}/decors/{n:02}.webp', quality=84, method=6); i.resize((300, 450), Image.LANCZOS).save(f'{OUT}/decors/petit/{n:02}.webp', quality=80, method=6)
    return [x['id'], x['title'], x['thresholdCycles']]
if __name__ == '__main__':
    for d in ('equipements/petit', 'decors/petit'): os.makedirs(f'{OUT}/{d}', exist_ok=True)
    with ProcessPoolExecutor(4) as p: t = list(p.map(tenue, lire(f'{TT}/catalogue.json'))); d = list(p.map(decor, lire(f'{DD}/catalogue-decors.json')))
    print(*(x[1] for x in t)); js = lambda x: json.dumps(x, ensure_ascii=False)
    open('sept-fois/collections.js', 'w', encoding='utf-8').write(f"""// Les deux collections officielles, écrites par outils/tenues-et-decors.py depuis les catalogues de Yohan. L'ordre et les identifiants ne changent jamais.
// Les seuils (nombre total de cycles terminés) se règlent ici, et seulement ici : les baisser donne plus tôt, les monter ne reprend jamais rien.
// [nom, seuil, pièce qui change, puis où la regarder : x, y, rayon, dans un cadre de 1000 sur 1400]
const T = [
{chr(10).join('  ' + js(x[0]) + ',' for x in t)[:-1]}
];
// [identifiant, nom, seuil]
const D = [
{chr(10).join('  ' + js(x) + ',' for x in d)[:-1]}
];
const deux = n => String(n).padStart(2, "0"), adresses = (dossier, n) => ({{ image: `images/${{dossier}}/${{deux(n)}}.webp`, petite: `images/${{dossier}}/petit/${{deux(n)}}.webp` }});
// premiere : la pièce arrive pour la première fois. Ceinture, sandales et tunique sont déjà là au départ, donc toujours améliorées.
export const EQUIPEMENTS = T.map(([nom, seuil, piece, x, y, r], i) => ({{ genre: "tenues", id: `tenue-${{deux(i + 1)}}`, n: i + 1, nom, seuil, piece, premiere: !["", "Ceinture", "Sandales", "Tunique"].includes(piece) && T.findIndex(t => t[2] === piece) === i, vue: [x, y, r], ...adresses("equipements", i + 1) }}));
export const LIEUX = D.map(([id, nom, seuil], i) => ({{ genre: "decors", id, n: i + 1, nom, seuil, ...adresses("decors", i + 1) }}));
export const COLLECTION = {{ tenues: EQUIPEMENTS, decors: LIEUX }};
export const PAR_ID = Object.fromEntries([...EQUIPEMENTS, ...LIEUX].map(x => [x.id, x]));
""")
