# Sculpte les visuels d'habitudes en médailles miniatures : cerclage d'or, émail ivoire, emblème d'or aux arêtes nettes.
# usage : python outils/visuels-or.py assets_phosphor sortie taille echantillons [nom ...]   (pip install bpy svgelements ; npm pack @phosphor-icons/core)
# Dessins : Phosphor Icons (licence MIT), variante duotone : un aplat (opacité .2) et des traits. La pomme est dessinée ici.
import bpy, sys, math, re
import numpy as np
from svgelements import Path, Close, Line, Move
from mathutils import Vector
SRC, D, T, N, NOMS = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5:]
# nom du visuel : dessin Phosphor (deux dessins : le second posé sur le premier, avec sa taille et son décalage)
DESSINS = dict(x.split('=') for x in """balai=broom basket-marche=sneaker bible=book bouteille-eau=drop brosse-a-dents=tooth cadeau=gift calendrier=calendar-check camera=video-camera carotte=carrot chronometre=timer cible=target coeur=heart commode=dresser crayon=pencil-simple de-a-jouer=dice-five dossier-documents=folder-open douche=shower eglise=church empreinte-animal=paw-print etoile=star gelule=pill globe-terrestre=globe-stand haltere=barbell lit=bed livre-ouvert=book-open lune=moon maison=house-line marmite=cooking-pot marteau=hammer masque-theatre=mask-happy message=chat-teardrop-dots note-musique=music-notes olivier=tree ordinateur-portable=laptop plante-en-pot=potted-plant pomme=pomme portefeuille=wallet priere=hands-praying relations=users repas=fork-knife respiration=wind reveil=alarm sac-courses=tote soleil=sun tasse-fumante=coffee tee-shirt-plie=t-shirt telephone=device-mobile velo=bicycle""".split())
POMME = "M128 84C112 70 84 66 64 82C38 103 40 150 60 184C74 208 92 220 108 214C120 209 136 209 148 214C164 220 182 208 196 184C216 150 218 103 192 82C172 66 144 70 128 84Z"; QUEUE = "M124 72C122 52 134 34 160 28C164 50 150 68 124 72Z"
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection
srgb = lambda h: tuple((c/12.92) if c <= .04045 else ((c+.055)/1.055)**2.4 for c in [int(h[i:i+2], 16)/255 for i in (1, 3, 5)])+(1,)
def mat(h, rough, metal=0, coat=0, grain=0, clair='#FFF0C0'):
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; p = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); s = lambda k, v: setattr(p.inputs[k], 'default_value', v)
    s('Base Color', srgb(h)); s('Roughness', rough); s('Metallic', metal); s('Coat Weight', coat); s('Coat Roughness', .05)
    if metal: # l'or n'est jamais uniforme : champagne en haut à gauche, miel en bas à droite
        g, d, a, q = nt.nodes.new('ShaderNodeNewGeometry'), nt.nodes.new('ShaderNodeVectorMath'), nt.nodes.new('ShaderNodeMapRange'), nt.nodes.new('ShaderNodeValToRGB'); d.operation = 'DOT_PRODUCT'; d.inputs[1].default_value = (.55, -.83, 0); a.inputs[1].default_value, a.inputs[2].default_value = -.75, .75
        nt.links.new(g.outputs['Position'], d.inputs[0]); nt.links.new(d.outputs['Value'], a.inputs[0]); nt.links.new(a.outputs[0], q.inputs[0]); nt.links.new(q.outputs[0], p.inputs['Base Color']); q.color_ramp.elements[0].color, q.color_ramp.elements[1].color = srgb(clair), srgb(h)
    if grain: t = nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 40; b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = grain; b.inputs['Distance'].default_value = .02; nt.links.new(t.outputs[0], b.inputs['Height']); nt.links.new(b.outputs[0], p.inputs['Normal'])
    return m
POLI, SATIN, IVOIRE = mat('#EDB552', .15, 1), mat('#A8661A', .3, 1, grain=.1, clair='#E2AC56'), mat('#FFFBF2', .22, 0, .7)
K = .0061
def contours(d, k=1, dx=0, dy=0):
    for sp in Path(d).as_subpaths():
        P = []
        for g in Path(sp):
            if isinstance(g, Move): P.append((g.end.x, g.end.y)); continue
            for t in ([1] if isinstance(g, (Line, Close)) else np.linspace(0, 1, 41)[1:]): q = g.point(t); P.append((q.x, q.y))
        Q = [p for i, p in enumerate(P) if math.dist(p, P[i-1]) > .05]
        if len(Q) > 2: yield [((x-128)*K*k+dx, (128-y)*K*k+dy) for x, y in Q]
def plaque(L, z, ep, b, m, res=3):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = max(0, ep/2-b); c.bevel_depth = b; c.bevel_resolution = res; c.offset = -b
    for P in L: s = c.splines.new('POLY'); s.points.add(len(P)-1); s.use_cyclic_u = True; [setattr(a, 'co', (x, y, 0, 1)) for a, (x, y) in zip(s.points, P)]
    c.materials.append(m); o = bpy.data.objects.new('c', c); o.location = (0, 0, z); col.objects.link(o)
def tourne(P, m, n=256):
    a = np.arange(n)*2*math.pi/n; V = [(q*math.cos(t), q*math.sin(t), z) for q, z in P for t in a]; me = bpy.data.meshes.new('o'); me.from_pydata(V, [], [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(len(P)-1) for i in range(n)]); me.update(); me.materials.append(m)
    for f in me.polygons: f.use_smooth = True
    col.objects.link(bpy.data.objects.new('o', me))
def ecrin(): # le support : bord poli, gorge, second filet, émail bombé
    t = lambda c, e, z: [(c+e*math.cos(a), z+e*math.sin(a)) for a in np.linspace(0, math.pi, 20)]
    tourne([(1, -.1), (1, 0)]+t(.96, .04, .03)+[(.92, .0)], POLI); tourne([(.92, .0), (.885, .0)], SATIN); tourne(t(.873, .012, .0), POLI); tourne([(.865, -.005), (.6, .02), (.3, .035), (0, .04)], IVOIRE)
sc.render.engine = 'CYCLES'; sc.cycles.samples = N; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'; sc.cycles.max_bounces = 5; sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = T; sc.view_settings.view_transform = 'Standard'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']; bg.inputs[1].default_value = .85
co, sep, ma, ra = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeSeparateXYZ'), nt.nodes.new('ShaderNodeMapRange'), nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(co.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Y'], ma.inputs[0]); ma.inputs[1].default_value = -1; nt.links.new(ma.outputs[0], ra.inputs[0]); nt.links.new(ra.outputs[0], bg.inputs[0])
e = ra.color_ramp.elements; e[0].position, e[0].color = 0, srgb('#4A2C10'); e[1].position, e[1].color = 1, srgb('#FFF4DC')
for q, h in ((.3, '#7A5020'), (.46, '#E0BC82'), (.54, '#FFF6E2'), (.62, '#B98A48'), (.74, '#FFF2D6')): x = e.new(q); x.color = srgb(h)
fixes = []
for p, en, t, h in (((-3.4, 4.4, 4.2), 330, 1.4, '#FFF8EA'), ((4.2, .5, 3.4), 80, 2.4, '#FFE2AE')):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = en; l.size = t; l.color = srgb(h)[:3]; o = bpy.data.objects.new('l', l); o.location = p; o.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); col.objects.link(o); fixes.append(o)
c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 2.08; cam = bpy.data.objects.new('c', c); cam.location = (0, 0, 8); col.objects.link(cam); sc.camera = cam; fixes.append(cam)
def poser(src): # centré, à la même distance du cercle pour tous
    B = re.findall(r'<path[^>]*>', open(f'{SRC}/duotone/{src}-duotone.svg').read()); P = [p for bal in B for L in contours(re.search(r' d="([^"]+)"', bal)[1]) for p in L]
    X, Y = [(min(p[i] for p in P)+max(p[i] for p in P))/2 for i in (0, 1)]; k = min(1.12, .745/max(math.hypot(x-X, y-Y) for x, y in P)); dx, dy, z = -X*k, -Y*k, 0
    for bal in B:
        L = list(contours(re.search(r' d="([^"]+)"', bal)[1], k, dx, dy)); plaque(L, *((.07+z, .08, .012, SATIN) if 'opacity' in bal else (.11+z, .13, .02, POLI)))
for nom in NOMS or DESSINS:
    src = DESSINS[nom]; [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o not in fixes]; ecrin()
    if src == 'pomme':
        for d, c in ((POMME, (128, 146)), (QUEUE, (144, 50))):
            [P] = contours(d); X, Y = (c[0]-128)*K, (128-c[1])*K; q = .885 if d is POMME else .6; plaque([P], .07, .08, .012, SATIN); plaque([P, [(X+(x-X)*q, Y+(y-Y)*q) for x, y in P]], .11, .13, .02, POLI)
    else: poser(src)
    if nom == 'bible': [plaque([[(.06+a*w, .1+b*h) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]], .13, .1, .015, POLI) for w, h in ((.032, .21),)]; plaque([[(.06+a*.13, .17+b*.032) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]], .13, .098, .015, POLI)
    g = bpy.data.objects.new('g', None); col.objects.link(g)
    for o in bpy.data.objects:
        if o not in fixes and o is not g: o.parent = g
    g.rotation_euler = (math.radians(-8), math.radians(10), 0); sc.render.filepath = f'{D}/{nom}.png'; bpy.ops.render.render(write_still=True)
