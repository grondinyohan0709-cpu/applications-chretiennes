"""Prépare l'arbre et les neuf fruits pour l'application, sans les déformer : seul le vide autour est réduit,
pour que tous aient la même présence à l'écran.
usage : python3 outils/images.py dossier_des_png   (demande Pillow)"""
import sys
from PIL import Image
NOMS = {"amour": "amour-grenade", "joie": "joie-raisin-noir", "paix": "paix-olivier", "patience": "patience-ble", "bienveillance": "bienveillance-pomme-doree",
        "bonte": "bonte-dattes", "fidelite": "fidelite-amandes", "douceur": "douceur-figue", "maitrise": "maitrise-de-soi-raisin-blanc"}
for id, nom in NOMS.items():
    im = Image.open(f"{sys.argv[1]}/{nom}.png").convert("RGBA")
    a = im.getchannel("A").point(lambda v: max(0, round((v - 14) * 255 / 241)))   # voile presque invisible autour du sujet
    im.putalpha(a)
    x1, y1, x2, y2 = a.point(lambda v: 255 * (v > 50)).getbbox()
    c = round(max(x2 - x1, y2 - y1) * 1.05); x, y = (x1 + x2 - c) // 2, (y1 + y2 - c) // 2
    print(id, "sujet", x2 - x1, "x", y2 - y1)
    im = im.crop((x, y, x + c, y + c))
    im.save(f"fruit-de-l-esprit/images/{id}.webp", quality=90, method=6)
    im.resize((384, 384), Image.LANCZOS).save(f"fruit-de-l-esprit/images/{id}-petit.webp", quality=88, method=6)
arbre = Image.open(f"{sys.argv[1]}/arbre-premium.png").convert("RGBA")
arbre.putalpha(arbre.getchannel("A").point(lambda v: max(0, round((v - 14) * 255 / 241))))
arbre.save("fruit-de-l-esprit/images/arbre.webp", quality=88, method=6)
