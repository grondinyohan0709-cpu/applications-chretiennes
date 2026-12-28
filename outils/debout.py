# Retire le socle de marbre : images/tenue-N.webp (640 x 960) devient images/debout-N.webp (640 x 870), prêt à poser dans un décor.
# usage : python outils/debout.py sept-fois/images     (les masques peau et cheveux restent valables : mêmes coordonnées)
import sys, numpy as np
from PIL import Image
from scipy import ndimage as N
R = sys.argv[1]; HAUT, BAS = 760, 870
for n in (1, 2, 3):
    a = np.array(Image.open(f'{R}/tenue-{n}.webp').convert('RGBA')).astype(float)[:BAS]
    mx = a[..., :3].max(-1); sat = (mx-a[..., :3].min(-1))/np.maximum(mx, 1); lum = a[..., :3]@(.3, .59, .11)
    g = (((sat > .42) | (lum < 88)) & (a[..., 3] > 40)); g[:HAUT] = a[:HAUT, :, 3] > 40
    e, _ = N.label(g); g = np.isin(e, np.unique(e[HAUT-6:HAUT][g[HAUT-6:HAUT]]))
    g = N.binary_fill_holes(N.binary_closing(g, iterations=2)); g = N.binary_opening(g, iterations=1)
    d = N.binary_erosion(g, iterations=1); doux = np.clip(N.gaussian_filter(d.astype(float), .8)*1.15, 0, 1)
    # le bord garde la couleur du dedans, pour ne pas laisser un filet de marbre
    i = N.distance_transform_edt(~N.binary_erosion(g, iterations=2), return_indices=True)[1]; c = a[..., :3][i[0], i[1]]
    m = np.zeros(a.shape[:2]); m[HAUT:] = 1; m[HAUT-20:HAUT] = np.linspace(0, 1, 20)[:, None]; m = m[..., None]
    a[..., :3] = a[..., :3]*(1-m)+c*m; a[..., 3:] = a[..., 3:]*(1-m)+np.minimum(a[..., 3:], doux[..., None]*255)*m
    Image.fromarray(a.round().astype('uint8')).save(f'{R}/debout-{n}.webp', quality=88, method=6, alpha_quality=92)
    y, x = np.where(a[..., 3] > 60); print(n, 'personnage', x.min(), x.max(), y.min(), y.max())
