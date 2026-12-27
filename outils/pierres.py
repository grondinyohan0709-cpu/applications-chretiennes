"""Découpe le 7 de l'icône en sept pierres, et dessine le 7 vide gravé dans l'or.
usage : python3 outils/pierres.py   (demande Pillow, numpy et scipy)
Les joints ci-dessous sont relevés à la main sur ressources/icones/sept-fois.png (repère de 1000)."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
R = Path(__file__).resolve().parent.parent; O = R / 'sept-fois/images'; im = Image.open(R / 'ressources/icones/sept-fois.png').convert('RGB'); T = im.width; k = T / 1000; a = np.asarray(im).astype(np.float32)
# De bas en haut puis de droite à gauche : l'ordre de pose.
J1, J2, J3 = [(330, 711), (540, 712), (551, 726), (640, 726)], [(400, 572), (604, 576), (613, 597), (700, 597)], [(470, 431), (675, 437), (681, 457), (780, 457)]
P = [J1 + [(640, 900), (250, 900)], J2 + J1[::-1], J3 + J2[::-1], [(540, 301), (751, 301), (800, 248), (820, 300)] + J3[::-1], [(613, 110), (820, 110), (820, 226), (751, 301), (577, 301), (577, 166), (611, 131)],
     [(426, 110), (613, 110), (611, 131), (577, 166), (577, 299), (568, 306), (560, 320), (390, 320), (390, 166), (424, 131)], [(180, 110), (426, 110), (424, 131), (390, 166), (390, 320), (180, 320)]]
m = (a[..., 2] / (a[..., 0] + 1) > .5); m = nd.binary_opening(nd.binary_closing(m, iterations=4), iterations=3); l, n = nd.label(m); m = nd.binary_fill_holes(l == 1 + np.argmax(nd.sum(m, l, range(1, n + 1))))
def region(p):
    g = Image.new('L', (T * 2, T * 2)); ImageDraw.Draw(g).polygon([(u * k * 2, v * k * 2) for u, v in p], fill=255); return np.asarray(g.resize((T, T), Image.BOX)).astype(np.float32) / 255
# Le flanc droit est dans l'ombre, sa couleur se confond avec l'or : son contour est tracé à la main.
DROITE = [(769, 284), (683, 456), (614, 596), (552, 725), (497, 856), (486, 868)]
m |= region([(745, 296)] + DROITE + [(460, 868), (535, 712)]) > .5; m &= ~(region(DROITE + [(700, 900), (900, 600), (900, 284)]) > .5)
m = nd.gaussian_filter(m.astype(np.float32), 3) > .5; m = nd.binary_erosion(m, iterations=1); alpha = nd.gaussian_filter(m.astype(np.float32), .9)
dedans = nd.binary_erosion(m, iterations=3); i = nd.distance_transform_edt(~dedans, return_distances=False, return_indices=True); c = np.where(dedans[..., None], a, a[i[0], i[1]]) # le bord ne garde pas l'or du fond
y, x = np.where(alpha > .02); B = (x.min() - 14, y.min() - 14, x.max() + 26, y.max() + 26); L = 440; H = round(L * (B[3] - B[1]) / (B[2] - B[0]))
def garder(rgba, nom): Image.fromarray(np.clip(rgba, 0, 255).astype('uint8'), 'RGBA').crop(B).resize((L, H), Image.LANCZOS).save(O / nom, quality=90, method=6)
zones = [region(p) for p in P]
for n, z in enumerate(zones): garder(np.dstack([c, alpha * z * 255]), f'pierre-{n + 1}.webp')
# Le creux : fond assombri, ombre en haut à gauche, lumière en bas à droite, joints plus marqués.
creux = sum(nd.binary_erosion((z * alpha) > .5, iterations=4).astype(np.float32) for z in zones); creux = nd.gaussian_filter(creux, 1.6); dec = lambda v, d, s: nd.gaussian_filter(nd.shift(v, (d, d), order=1), s)
ombre = np.clip(creux - dec(creux, 9, 6), 0, 1); clair = np.clip(dec(creux, 3, 1.2) - creux, 0, 1); al = np.clip(creux * .20 + ombre * .5, 0, 1); tout = al + clair * .75 * (1 - al)
couleur = (np.array([92, 56, 6]) * al[..., None] + np.array([255, 240, 196]) * (clair * .75 * (1 - al))[..., None]) / np.maximum(tout, 1e-3)[..., None]
garder(np.dstack([couleur, tout * 255]), 'creux.webp'); print('taille', L, H, 'couverture des pierres', round(float((sum(zones) * alpha).sum() / alpha.sum()), 3))
