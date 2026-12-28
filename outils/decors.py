# Peint les décors de Sept Fois à partir de photos libres (licence Unsplash) : cadrage 2:3, grandes touches de pinceau, palette ivoire et or.
# usage : python outils/decors.py dossier_des_photos sept-fois/images     (photos : voir sept-fois/images/credits.txt)
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as flou
SRC, D = sys.argv[1:3]; L, H = 720, 1080
# nom : (haut, bas) gardés, centre horizontal, éclaircissement général, éclaircissement du sol, chaleur
R = {'matin': (.0, .92, .52, 1.5, 1.3, 1.09), 'ciel': (.0, 1, .5, 1.05, 1.1, 1.02), 'olivier': (.04, 1, .5, 1.0, 1.05, 1.03), 'soir': (.1, 1, .5, 1.3, 1.25, 1.0), 'nuit': (.06, .97, .5, 1.3, 2.1, 1.0)}
def pinceau(p, r): # chaque point prend la couleur du voisinage le plus uni, cherché dans huit directions : des touches rondes, des contours nets
    g = r*.62; m = np.stack([flou(p[..., c], g) for c in range(3)], -1); l = p@(.3, .59, .11); v = np.maximum(flou(l*l, g)-flou(l, g)**2, 0); T = 0; W = 0
    for a in np.arange(8)*np.pi/4: d = (round(r*np.sin(a)), round(r*np.cos(a))); w = (1/(np.roll(v, d, (0, 1))+2e-5)**4)[..., None]; T = T+np.roll(m, d, (0, 1))*w; W = W+w
    return T/W
def peindre(p, n):
    p = np.pad(p, ((24, 24), (24, 24), (0, 0)), 'reflect'); q = p
    for r in (4, 4, 3, 3, 2): q = pinceau(q, r)
    l = (q@(.3, .59, .11))[..., None]; nuit = n == 'nuit'
    q = l+(q-l)*1.18; ombre, clair = np.array((.16, .17, .33) if nuit else (.45, .3, .17)), np.array((1, .95, .84)) # ombres brunes, jamais noires ; lumières ivoire
    matin = n == 'matin'; c = .8 if matin else .24; ombre = np.array((.6, .4, .16)) if matin else ombre; clair = np.array((1, .93, .72)) if matin else clair; q = q*(1-c)+(ombre+(clair-ombre)*l)*c if not nuit else q*.6+(ombre+(clair-ombre)*l)*.4
    if n == 'matin': q = q**.72
    q = q+(1-q)*(.04 if nuit else .1); f = flou(q, (14, 14, 0)); q = 1-(1-q)*(1-f*.12) # une lueur douce
    if nuit: # le pinceau efface les étoiles : on les repose à la main
        h = np.random.default_rng(3); H2, L2 = q.shape[:2]; e = np.zeros((H2, L2))
        for _ in range(150): e[int(h.random()**1.3*H2*.62), int(h.random()*L2)] = h.uniform(.4, 1)
        q = q+(1-q)*np.clip(flou(e, 1.5)*13+flou(e, 5)*22, 0, .95)[..., None]
    return q[24:-24, 24:-24]
for n, (a, b, cx, g, sol, ch) in R.items():
    i = Image.open(f'{SRC}/src-{n}.jpg').convert('RGB'); w, h = i.size; hh = (b-a)*h; ww = min(w, hh*L/H); hh = ww*H/L; x = min(max(0, cx*w-ww/2), w-ww); y = b*h-hh
    p = np.asarray(i.crop((round(x), round(y), round(x+ww), round(y+hh))).resize((L, H), Image.LANCZOS)).astype(float)/255
    t = np.clip((np.linspace(0, 1, H)-.55)/.3, 0, 1)[:, None, None]; p = p**(1/(g*(1+(sol-1)*t))); p[..., 0] *= ch; p[..., 2] /= ch
    p = peindre(np.clip(p, 0, 1), n)
    Image.fromarray((np.clip(p, 0, 1)*255).round().astype('uint8')).save(f'{D}/decor-{n}.webp', quality=84, method=6)
