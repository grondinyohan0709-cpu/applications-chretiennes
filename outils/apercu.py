"""Fabrique un aperçu en une page (sans installation ni hors ligne). usage : python3 outils/apercu.py dossier_de_sortie"""
import re, base64, os, sys, shutil
A = 'fruit-de-l-esprit/'; rd = lambda p: open(p, encoding='utf-8').read(); D = sys.argv[1]
css = rd('commun/tokens.css') + rd('commun/composants.css') + rd(A + 'style.css')
css = re.sub(r'url\("(polices/[^"]+)"\)', lambda m: 'url(data:font/woff2;base64,' + base64.b64encode(open('commun/' + m[1], 'rb').read()).decode() + ')', css)
strip = lambda s: re.sub(r'^import .*$', '', re.sub(r'^export ', '', s, flags=re.M), flags=re.M)
st = rd(A + 'stockage.js'); noms = re.findall(r'^export (?:const|function|let) (\w+)', st, flags=re.M)
st = 'const S=(()=>{' + strip(st) + '\nreturn {' + ','.join(f'get {n}(){{return {n}}}' if n == 'sauvegardeActive' else n for n in noms) + '}})();\n'
js = strip(rd(A + 'donnees.js')) + '\n' + st + re.sub(r'^if \("serviceWorker".*$', '', strip(rd(A + 'app.js')), flags=re.M)
h = re.sub(r'<!-- Garantie.*?-->\n<meta http-equiv.*?>\n', '', rd(A + 'index.html'), flags=re.S)
h = re.sub(r'<link rel="(manifest|icon|apple-touch-icon|stylesheet)".*?>\n', '', h)
h = h.replace('</title>', '</title>\n<meta name="claude:search" content="Application chrétienne en neuf étapes sur le fruit de l’Esprit (Galates 5.22-23). Un arbre porte neuf fruits qui passe de la nuit au jour, on touche un fruit pour lire un verset, une explication et une prière, choisir une action et écrire dans un carnet.">', 1)
h = h.replace('</head>', '<style>' + css + '</style>\n</head>').replace('<script type="module" src="app.js"></script>', '<script type="module">\n' + js + '\n</script>')
os.makedirs(D, exist_ok=True); open(D + '/index.html', 'w', encoding='utf-8').write(h)
shutil.copytree(A + 'images', D + '/images', dirs_exist_ok=True)
