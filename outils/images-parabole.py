"""Prépare les images de Parabole. usage : python3 outils/images-parabole.py   (demande Pillow)"""
from PIL import Image
for nom, t in dict(sceau=760, rouleau=860, ouvert=900, epis=420).items():
    im = Image.open(f"ressources/parabole/{nom}.png").convert("RGBA")
    im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()); im.thumbnail((t, t), Image.LANCZOS)
    im.save(f"parabole/images/{nom}.webp", quality=86, method=6); print(nom, im.size)
