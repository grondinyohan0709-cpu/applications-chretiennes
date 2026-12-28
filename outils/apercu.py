"""Fabrique un aperçu en une page (sans installation ni hors ligne).
usage : python3 outils/apercu.py dossier_de_sortie [fruit-de-l-esprit | parabole | sept-fois | sept-fois-2]"""
import re, base64, os, sys, shutil
D = sys.argv[1]; NOM = sys.argv[2] if len(sys.argv) > 2 else 'fruit-de-l-esprit'; A = NOM.removesuffix('-2') + '/'; V2 = NOM == 'sept-fois-2'; rd = lambda p: open(p, encoding='utf-8').read()
MODULES = {'fruit-de-l-esprit': ['donnees', 'stockage'], 'parabole': ['mots', 'jeu', 'stockage'], 'sept-fois': ['regles', 'donnees', 'visuels', 'liste', 'stockage', 'personnage'],
  'sept-fois-2': ['regles', 'donnees', 'visuels', 'liste', 'cycles', 'migration', 'stockage-v2', 'donnees-v2', 'personnage', 'son', 'tact', 'collections', 'acquis', 'dessins']}[NOM]
RESUME = {'fruit-de-l-esprit': 'Application chrétienne en neuf étapes sur le fruit de l’Esprit (Galates 5.22-23). Un arbre porte neuf fruits qui passe de la nuit au jour, on touche un fruit pour lire un verset, une explication et une prière, choisir une action et écrire dans un carnet.',
  'parabole': 'Jeu de déduction biblique à jouer entre amis avec un seul téléphone, de 3 à 20 joueurs. Chacun ouvre un sceau pour lire son mot secret et sa description, donne un indice, puis vote. Catégories, niveaux, packs personnels et classement.',
  'sept-fois': 'Suivi de petites habitudes : quêtes du jour et de la semaine, points, niveaux et personnage dont la tenue, le teint et les cheveux changent. Un 7 de sept pierres se construit, sans série à tenir.',
  'sept-fois-2': 'Sept Fois 2 en chantier : suivi de petites habitudes, sept pierres par habitude, cycles sans série à tenir. Écrans Aujourd’hui et Mon profil, avec exemples fictifs.'}[NOM]
css = rd('commun/tokens.css') + rd('commun/composants.css') + rd(A + 'style.css') + (rd(A + 'style-v2.css') if V2 else '')
css = re.sub(r'url\("(polices/[^"]+)"\)', lambda m: 'url(data:font/woff2;base64,' + base64.b64encode(open('commun/' + m[1], 'rb').read()).decode() + ')', css)
# Chaque module devient une fonction, pour que ses noms internes ne se mélangent pas aux autres.
imports = lambda s: re.sub(r'^import (?:\* as (\w+)|(\{.*?\})) from "\./([\w-]+)\.js";', lambda m: f'const {re.sub(r" as ", ": ", m[1] or m[2])} = M_{m[3].replace("-", "_")};', s, flags=re.M)
def module(n):
    s = rd(A + n + '.js'); noms = re.findall(r'^export (?:const|(?:async )?function|let|class) (\w+)', s, flags=re.M)
    return f'const M_{n.replace("-", "_")} = (() => {{\n' + re.sub(r'^export ', '', imports(s), flags=re.M) + '\nreturn {' + ', '.join(f'get {x}() {{ return {x}; }}' for x in noms) + '};\n})();\n'
js = ''.join(map(module, MODULES)) + re.sub(r'^if \("serviceWorker".*$', '', imports(rd(A + ('app-v2.js' if V2 else 'app.js'))), flags=re.M) + (rd('outils/apercu-exemples.js') if V2 else '')
h = re.sub(r'<!-- Garantie.*?-->\n<meta http-equiv.*?>\n', '', rd(A + ('v2.html' if V2 else 'index.html')), flags=re.S)
h = re.sub(r'<link rel="(manifest|icon|apple-touch-icon|stylesheet)".*?>\n', '', h)
h = h.replace('</title>', f'</title>\n<meta name="claude:search" content="{RESUME}">', 1)
h = h.replace('</head>', '<style>' + css + '</style>\n</head>').replace(f'<script type="module" src="app{"-v2" if V2 else ""}.js"></script>', '<script type="module">\n' + js + '\n</script>')
os.makedirs(D, exist_ok=True); open(D + '/index.html', 'w', encoding='utf-8').write(h)
shutil.copytree(A + 'images', D + '/images', dirs_exist_ok=True)
