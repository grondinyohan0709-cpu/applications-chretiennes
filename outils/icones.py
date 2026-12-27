# Prépare toutes les tailles d'icônes à partir des originaux de ressources/icones (1024 px, sans coins arrondis).
# usage : python3 outils/icones.py   (demande Pillow et numpy)
from pathlib import Path
import numpy as np
from PIL import Image
R = Path(__file__).resolve().parent.parent
DOSSIERS = {"semence": "semence", "fruit-de-l-esprit": "fruit-de-l-esprit/icones", "parabole": "parabole/icones", "sept-fois": "sept-fois/icones"}
for nom, dossier in DOSSIERS.items():
    original = Image.open(R / f"ressources/icones/{nom}.png").convert("RGB")
    for fichier, t in (("icone-512", 512), ("icone-192", 192), ("apple-touch-icon", 180), ("icone-32", 32)):
        original.resize((t, t), Image.LANCZOS).save(R / dossier / f"{fichier}.png", optimize=True)
    # Android peut découper en rond : on prolonge le fond doré pour garder le sujet entier.
    marge = 100
    large = Image.fromarray(np.pad(np.asarray(original), ((marge, marge), (marge, marge), (0, 0)), mode="reflect"))
    large.resize((512, 512), Image.LANCZOS).save(R / dossier / "icone-masque-512.png", optimize=True)
