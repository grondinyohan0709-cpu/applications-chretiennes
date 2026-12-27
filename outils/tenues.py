"""Crée les tenues 4 à 9 de Sept Fois en teignant les tissus des trois figurines d'origine.
Le visage, la pose et les objets ne bougent pas : chaque tenue garde donc le masque (peau, cheveux) de sa figurine.
Les contours sont tracés à la main pour ces trois images. Repère : agrandissement 2 fois à partir du point (200, 190).
usage : python3 outils/tenues.py   (demande Pillow, numpy et scipy)"""
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from personnage import O, P, tout, pol, BD, BG, JG, JD, CO
# tenue : (figurine d'origine, teinture de la tunique, teinture du manteau). Une teinture : couleur moyenne, contraste des plis,
# et au besoin la couleur des ombres (un or qui fonce sans elle tourne au kaki).
TEINTURES = {
    4: (0, ((142, 146, 108), 1.1), None),
    5: (1, ((54, 68, 96), 1.35), None),
    6: (2, None, ((27, 38, 66), .95)),
    7: (2, ((198, 164, 110), 1.1), ((50, 58, 38), .95)),
    8: (2, ((54, 68, 96), 1.35), ((122, 60, 34), .95)),
    9: (2, None, ((200, 130, 40), .95, (112, 50, 6))),
}
f = lambda x, u, v: np.clip((x - u) / (v - u), 0, 1)
g2 = lambda *L: pol(*[[(200 + x / 2, 190 + y / 2) for x, y in p] for p in L])
doux = lambda m, s=.8: nd.gaussian_filter(m.astype(np.float32), s)
gros = lambda m, n: nd.binary_dilation(m > .5, iterations=n)
CORDE = [[(314, 670), (400, 667), (500, 670), (600, 682), (625, 672), (660, 670), (685, 685), (744, 688), (747, 745), (705, 750), (722, 880), (737, 1000), (746, 1180), (766, 1318), (740, 1326), (688, 1318), (694, 1180), (690, 1000), (684, 900), (666, 750), (650, 752), (655, 900), (657, 1010), (683, 1142), (650, 1152), (614, 1138), (610, 1010), (607, 900), (603, 745), (500, 737), (400, 733), (314, 738)]]
CUIR = [[(322, 681), (400, 682), (497, 688), (504, 680), (595, 680), (604, 684), (738, 694), (742, 752), (604, 754), (592, 762), (506, 760), (496, 744), (360, 738), (315, 735)],
        [(712, 100), (690, 120), (650, 180), (600, 245), (560, 308), (522, 340), (520, 376), (480, 455), (440, 535), (402, 610), (375, 690), (340, 760), (322, 790), (318, 815), (368, 815), (366, 790), (385, 745), (412, 690), (452, 590), (502, 480), (542, 400), (562, 380), (590, 345), (592, 325), (640, 260), (700, 185), (745, 140), (792, 125), (750, 100)],
        [(300, 688), (326, 688), (292, 780), (272, 810), (240, 810), (262, 760)], [(205, 811), (330, 806), (368, 800), (367, 850), (352, 1010), (336, 1042), (290, 1056), (200, 1040), (171, 1010), (190, 930), (184, 880)]]
TUNIQUE3 = [[(530, 180), (460, 150), (405, 160), (398, 205), (350, 262), (318, 330), (285, 385), (240, 430), (203, 465), (170, 540), (145, 582), (116, 645), (80, 692), (76, 725), (85, 762), (100, 786), (120, 700), (250, 800), (330, 900), (245, 1052), (235, 1150), (212, 1330), (194, 1420), (187, 1500), (195, 1560), (180, 1640), (164, 1705), (228, 1742), (240, 1753), (330, 1756), (440, 1766), (520, 1776), (626, 1748), (640, 1650), (800, 1612), (838, 1622), (890, 1592), (903, 1576), (880, 1520), (855, 1440), (830, 1250), (792, 960), (762, 800), (738, 752), (756, 680), (762, 600), (780, 652), (830, 745), (870, 786), (905, 791), (972, 752), (1000, 640), (1042, 612), (1042, 570), (1020, 545), (985, 490), (940, 440), (880, 380), (820, 332), (760, 272), (690, 216), (636, 196), (660, 138)]]
LAMPE = [[(62, 1188), (106, 1188), (125, 1240), (155, 1268), (169, 1284), (166, 1312), (158, 1460), (173, 1488), (169, 1509), (-1, 1509), (-6, 1488), (10, 1460), (2, 1312), (-1, 1284), (14, 1268), (44, 1240)]]
ANNEAU = [[(20, 1120), (146, 1120), (146, 1225), (20, 1225)]]; FERMOIR = [[(630, 142), (778, 142), (778, 212), (630, 212)]]; BATON = [[(1030, 250), (1135, 250), (1115, 900), (1080, 1400), (1050, 1890), (965, 1890), (990, 1400), (1010, 900)]]
OURLET = [[(170, 1650), (240, 1685), (370, 1692), (400, 1648), (540, 1632), (590, 1562), (690, 1534), (885, 1508), (910, 1585), (800, 1620), (620, 1645), (520, 1715), (390, 1740), (230, 1760), (155, 1715)]]
def tissus(k, a, al, ch):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; V = a.max(2); Sa = (V - a.min(2)) / (V + 1e-3); q = nd.gaussian_filter(g / (r + 1), .7); y = np.arange(1536)[:, None]
    peau = pol(BD[k], BG[k], CO[k], JG[k], JD[k]); bord = gros(peau, 7) & ~nd.binary_erosion(peau > .5, iterations=7); peau = np.where(bord, peau * f(Sa, .40, .52), peau); peau = np.where((y > 1040) & (y < 1085) & (np.arange(1024)[None] < 500), peau * f(Sa, .52, .62), peau) # les franges claires sont du tissu
    objet = g2(*CORDE) if k == 0 else np.maximum(g2(*CUIR), gros(g2(*CUIR), 5) * f(120 - V, 0, 25))
    vide = np.zeros_like(V); libre = (1 - peau) * (1 - objet) * (1 - f(ch, .1, .5)) * (y > 230) * (y < 1085)
    if k == 2: objet = objet * np.where(y < 340, f(q, .34, .46), 1); libre = (1 - peau) * (1 - objet) * (1 - f(ch, .1, .5)) * (y > 230) * (y < 1085)
    if k == 1: libre = libre * ~((np.arange(1024)[None] > 662) & (y > 612)) * (1 - gros(g2(*BATON), 1) * (np.arange(1024)[None] > 700) * (np.arange(1024)[None] > 721 - (y > 520) * 60))
    if k < 2: return libre, vide, vide
    trace = g2(*TUNIQUE3); dans, hors = nd.binary_erosion(trace > .5, iterations=7), ~gros(trace, 7); t = np.where(dans, 1, np.where(hors, 0, f(q, .44, .58) * f(V, 45, 80))); t = np.where((np.arange(1024)[None] < 400) & (y < 480) & ~dans & ~hors, np.where(q < .5, 0, trace), t)
    m = (1 - t) * (1 - g2(*LAMPE)); dore = f(q, .40, .54); m = m * (1 - np.maximum(np.maximum(g2(*ANNEAU), g2(*FERMOIR)), gros(g2(*BATON), 6)) * dore)
    pres = np.maximum.reduce([gros(pol(CO[k]), 26) * (y < 380), gros(pol(BD[k]), 36), gros(pol(BG[k]), 36), g2(*OURLET)]); brode = pres * f(Sa - nd.gaussian_filter(Sa, 9), .03, .10) * t
    return t * libre, m * libre, brode
def teindre(a, m, teinture, garder=0):
    c, contraste, *sombre = teinture; c = np.array(c, np.float32); L = a @ P; ref = np.median(L[m > .9]); x = np.clip(L / ref, .02, 2.6); x = np.where(x < 1, x ** contraste, 1 + (x - 1) * .6)
    moy = np.median(a[m > .9], 0); lueur = np.clip((a - L[..., None] * moy / ref)[..., 0], 0, 60)[..., None] * np.array([1, .66, .22]) * .55 # le liseré doré de la lumière
    base = c * x[..., None]
    if sombre: z = f(x, .15, 1)[..., None]; base = np.where(x[..., None] < 1, np.array(sombre[0]) * (.35 + .65 * z) * (1 - z) + c * z, c + (np.array([252, 226, 160]) - c) * f(x, 1, 2)[..., None])
    n = base + lueur; n = np.where(n > 228, 228 + (n - 228) * .3, n); return a + (np.clip(n, 0, 255) - a) * (doux(m, .7) * (1 - garder))[..., None]
def faire(k):
    a, al, _, ch = tout(k); t, m, br = [x * (al > .02) for x in tissus(k, a, al, ch)] # le fond ne doit pas compter dans la clarté moyenne
    masque = '--masque' in sys.argv; vers = Path(sys.argv[-1]) if masque else O
    for n, (de, tu, ma) in TEINTURES.items():
        if de != k: continue
        b = a
        if masque: b = a * .4; b[..., 0] += t * 150; b[..., 2] += m * 150; b[..., 1] += br * 150
        else:
            if tu: b = teindre(b, t, tu, br)
            if ma: b = teindre(b, m, ma)
        Image.fromarray(np.dstack([b, al * 255]).clip(0, 255).astype('uint8'), 'RGBA').resize((640, 960), Image.LANCZOS).save(vers / f'tenue-{n}.webp', quality=86, method=6)
if __name__ == '__main__':
    with ProcessPoolExecutor(3) as ex: list(ex.map(faire, range(3)))
