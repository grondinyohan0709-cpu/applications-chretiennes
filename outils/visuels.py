"""Prépare les visuels des quêtes de Sept Fois. usage : python3 outils/visuels.py   (demande Pillow)
Chaque PNG de ressources/sept-fois/visuels (256 px, fond transparent) perd sa marge vide et devient un WebP de 168 px."""
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parent.parent; O = R / 'sept-fois/images/visuels'; O.mkdir(parents=True, exist_ok=True); F = sorted((R / 'ressources/sept-fois/visuels').glob('*.png'))
for f in F: Image.open(f).convert('RGBA').crop((38, 38, 218, 218)).resize((168, 168), Image.LANCZOS).save(O / f'{f.stem}.webp', quality=88, method=6)
print(len(F), 'visuels,', sum(f.stat().st_size for f in O.glob('*.webp')) // 1024, 'Ko')
