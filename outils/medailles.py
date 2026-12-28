# Sculpte les six distinctions de Sept Fois en vraies médailles : or, émail, laurier, emblème en relief, ruban.
# usage : python outils/medailles.py dossier taille echantillons [nom ...]   (Blender en module : pip install bpy)
import bpy, sys, math
import numpy as np
D, T, N, VOULUS = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection; pi = math.pi
srgb = lambda h: tuple((c/12.92) if c <= .04045 else ((c+.055)/1.055)**2.4 for c in [int(h[i:i+2], 16)/255 for i in (1, 3, 5)])+(1,)
def mat(h, rough=.3, metal=0, coat=0, sss=0, grain=0):
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; p = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); s = lambda k, v: setattr(p.inputs[k], 'default_value', v)
    s('Base Color', srgb(h)); s('Roughness', rough); s('Metallic', metal); s('Coat Weight', coat); s('Coat Roughness', .06); s('Subsurface Weight', sss); s('Subsurface Scale', .05)
    if grain: # métal martelé très finement
        t = nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 34; b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = grain; b.inputs['Distance'].default_value = .02; nt.links.new(t.outputs[0], b.inputs['Height']); nt.links.new(b.outputs[0], p.inputs['Normal'])
    return m
OR, MAT, VIEIL, IVOIRE = mat('#F6C766', .15, 1), mat('#EBB650', .32, 1, grain=.12), mat('#A8701E', .36, 1, grain=.15), mat('#FBF2E0', .22, 0, .7, .1)
lisse = lambda o: ([setattr(f, 'use_smooth', True) for f in o.data.polygons], o)[1]
def pose(o, m, p=(0, 0, 0), r=(0, 0, 0), e=(1, 1, 1)): o.data.materials.append(m); o.location = p; o.rotation_euler = [math.radians(a) for a in r]; o.scale = e; col.objects.link(o) if o.name not in col.objects else None; return o
def tourne(P, m, feston=0, n=288): # profil (rayon, hauteur) tourné face à nous ; feston : bord ondulé
    V = [(r*(1+feston*abs(math.sin(9*t))*(r > .93))*math.cos(t), r*(1+feston*abs(math.sin(9*t))*(r > .93))*math.sin(t), z) for r, z in P for t in np.arange(n)*2*pi/n]
    me = bpy.data.meshes.new('o'); me.from_pydata(V, [], [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(len(P)-1) for i in range(n)]); me.update(); return lisse(pose(bpy.data.objects.new('o', me), m))
def anneau(r, e, z, m): return tourne([(r+e*math.cos(a), z+e*math.sin(a)) for a in np.linspace(-pi*.1, pi*1.1, 16)], m)
def plaque(P, ep, m, b=.03, **k):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = max(0, ep/2-b); c.bevel_depth = b; c.bevel_resolution = 6; c.offset = -b
    s = c.splines.new('POLY'); s.points.add(len(P)-1); s.use_cyclic_u = True; s.use_smooth = True; [setattr(a, 'co', (x, y, 0, 1)) for a, (x, y) in zip(s.points, P)]
    return pose(bpy.data.objects.new('c', c), m, **k)
def tube(P, r, m, r2=None):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = 6; c.use_fill_caps = True; s = c.splines.new('POLY'); s.points.add(len(P)-1); s.use_smooth = True
    for i, (q, p) in enumerate(zip(s.points, P)): q.co = (*(tuple(p)+(0,))[:3], 1); q.radius = r+((r if r2 is None else r2)-r)*i/(len(P)-1)
    boule(r, m, P[0]); boule(r if r2 is None else r2, m, P[-1]); return pose(bpy.data.objects.new('c', c), m)
def boule(r, m, p=(0, 0, 0), e=(1, 1, 1), rot=(0, 0, 0)): bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=r); return lisse(pose(bpy.context.object, m, (tuple(p)+(0,))[:3], rot, e))
arc = lambda r, a, b, n=40, c=(0, 0): [(c[0]+r*math.cos(math.radians(t)), c[1]+r*math.sin(math.radians(t))) for t in np.linspace(a, b, n)]
def douce(P, n=10): P = [np.array(p, float) for p in P]; L = len(P); return [tuple(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)) for i in range(L) for a, b, c, d in [(P[i-1], P[i], P[(i+1) % L], P[(i+2) % L])] for t in np.linspace(0, 1, n, endpoint=False)]
def tourner(P, a, c=(0, 0), k=1): a = math.radians(a); return [(c[0]+k*(x*math.cos(a)-y*math.sin(a)), c[1]+k*(x*math.sin(a)+y*math.cos(a))) for x, y in P]
FEUILLE = douce([(0, 0), (.045, .012+.035), (0, .0)], 2) and douce([(0, 0), (.036, .06), (.022, .125), (0, .165), (-.022, .125), (-.036, .06)], 6)
Z = .13 # hauteur du fond ivoire

def medaille(email, ruban):
    E, R = mat(email, .16, 0, 1), mat(ruban, .75)
    tourne([(0, -.1), (.98, -.1), (1.0, -.06), (1.0, .06), (.985, .1), (.95, .125), (.915, .11), (.9, .07)], OR, .035)
    tourne([(.9, .07), (.9, .085), (.69, .085)], E); tourne([(.7, Z), (.55, Z+.005), (.3, Z+.02), (0, Z+.025)], IVOIRE)
    anneau(.9, .02, .09, OR); anneau(.7, .03, .11, OR); anneau(.655, .009, Z+.002, OR); [boule(.0165, OR, (.955*math.cos(t), .955*math.sin(t), .125)) for t in np.arange(72)*2*pi/72]
    for s in (-1, 1): # laurier sur l'émail
        tube([(s*x, y, .1) for x, y in arc(.8, -84, 66, 50)], .008, OR, .004)
        for i, a in enumerate(np.linspace(-78, 66, 15)):
            for c in (-1, 1): plaque([(s*x, y) for x, y in tourner(FEUILLE, a+c*28, (.8*math.cos(math.radians(a)), .8*math.sin(math.radians(a))), .92-.02*i)], .03, OR, .012, p=(0, 0, .108))
    plaque(tourner([(-.03, -.06), (.03, -.06), (.07, 0), (.03, .06), (-.03, .06), (-.07, 0)], 0, (0, -.8)), .05, OR, .015, p=(0, 0, .115)); boule(.045, OR, (0, .8, .1), (1, 1, .6))
    # bélière et ruban plissé
    tube([(.1*math.cos(t), 1.1+.1*math.sin(t), .02) for t in np.linspace(0, 2*pi, 40)], .024, OR)
    L = .36
    for x, l, m in ((0, 2*L, R), (-L+.05, .04, OR), (L-.05, .04, OR), (0, .1, IVOIRE)):
        b = [(x-l/2, 1.86), (x+l/2, 1.86), (x+l/2, 1.38), (x-l/2, 1.38)]; t = lambda X: 1.14+.24*abs(X)/L*.95
        plaque([(x-l/2, 1.84), (x+l/2, 1.84), (x+l/2, t(x+l/2)), *([(0, 1.14)] if l > .3 or x == 0 else []), (x-l/2, t(x-l/2))], .03 if m is R else .036, m, .006, p=(0, 0, -.01))
    plaque([(-.41, 1.8), (.41, 1.8), (.41, 1.9), (-.41, 1.9)], .09, OR, .02)

MEDAILLES = {}
def emblem(email, ruban): return lambda f: MEDAILLES.__setitem__(f.__name__, (f, email, ruban)) or f
@emblem('#7A3B22', '#8A4A2C')
def premier_pas(): # deux sandales, l'une devant l'autre
    S = [(0, -.38), (.1, -.35), (.125, -.2), (.09, -.02), (.135, .16), (.13, .31), (.03, .39), (-.08, .36), (-.125, .22), (-.1, .04), (-.09, -.15), (-.105, -.3)]
    for s, dx, dy in ((1, .19, .12), (-1, -.19, -.12)):
        f = lambda P: tourner([(s*x, y) for x, y in P], -s*7, (dx, dy)); plaque(f(douce(S)), .09, MAT, .035, p=(0, 0, Z+.05)); k = lambda P, r=.024: tube([(x, y, Z+.115+.035*math.sin(pi*i/(len(P)-1))) for i, (x, y) in enumerate(f(P))], r, OR)
        k([(-.12, .2), (-.04, .215), (.05, .2), (.13, .15)]); k([(-.09, .02), (-.02, .06), (.05, .05), (.1, .0)]); k([(-.1, -.2), (-.03, -.165), (.04, -.165), (.115, -.2)]); k([(.0, .21), (.0, .12), (.0, .05)], .017)
@emblem('#8C1620', '#8C1620')
def sept_fois(): # sept pierres empilées, la dernière brille
    y = -.5
    for i, (w, h, dx, a) in enumerate(((.37, .1, 0, 1), (.31, .088, .03, -3), (.265, .08, -.03, 3), (.215, .073, .025, -2), (.17, .066, -.02, 4), (.125, .058, .015, -3), (.085, .062, 0, 0))): y += h; boule(1, OR if i == 6 else MAT, (dx, y, Z+.05), (w, h*1.06, .11), (0, 0, a)); y += h*.93
    [tube([(.13*math.sin(t), y-.055+.13*math.cos(t), Z+.04), (.2*math.sin(t), y-.055+.2*math.cos(t), Z+.04)], .009, OR) for t in np.radians([-90, -54, -18, 18, 54, 90])]
@emblem('#B5601E', '#C27A2E')
def relevement(): # le soleil se lève derrière les collines
    plaque(arc(.25, 0, 180, 40, (0, -.1)), .12, OR, .05, p=(0, 0, Z+.05))
    [plaque(tourner([(-.026, .31), (.026, .31), (.008, .31+l), (-.008, .31+l)], a, (0, -.1)), .06, OR, .008, p=(0, 0, Z+.04)) for a, l in zip(range(-75, 90, 15), [.18, .25]*6)]
    c = lambda y, r: [(x, y+.05*math.sin(x*5+r)) for x in np.linspace(-1, 1, 40)]
    for y, r, z, m in ((-.13, .4, .07, MAT), (-.28, 2.6, .1, VIEIL), (-.4, 4.4, .13, MAT)): H = [(x, h) for x, h in c(y, r) if x*x+h*h < .6**2]; a, b = math.degrees(math.atan2(H[-1][1], H[-1][0])), math.degrees(math.atan2(H[0][1], H[0][0])); plaque(H+arc(.61, a, b-360 if b > 0 else b, 40), .06, m, .018, p=(0, 0, Z+z-.02))
@emblem('#4E5B24', '#66752F')
def perseverance(): # un olivier bien enraciné
    plaque(douce([(-.07, -.3), (-.05, -.12), (-.1, .04), (-.02, .0), (.0, .08), (.05, -.01), (.12, .05), (.06, -.14), (.08, -.3)]), .12, VIEIL, .045, p=(0, 0, Z+.05))
    for a, b, c in ((-.42, -.4, -.36), (-.24, -.52, -.42), (.02, -.56, -.44), (.26, -.5, -.42), (.43, -.38, -.36)): tube([((1-t)**2*.0+2*t*(1-t)*a*.4+t*t*a, (1-t)**2*-.27+2*t*(1-t)*c+t*t*b, Z+.05-.03*t) for t in np.linspace(0, 1, 14)], .036, VIEIL, .008)
    h = np.random.default_rng(7)
    for x, y, r in ((-.24, .16, .2), (.26, .17, .2), (0, .3, .24), (-.1, .12, .15), (.14, .12, .15)): boule(1, MAT, (x, y, Z+.02), (r, r*.86, .08))
    for x, y, r in ((-.24, .16, .23), (.26, .17, .23), (0, .31, .27), (0, .12, .2)):
        for i in range(30): t, q = i*2.4, r*math.sqrt((i+.5)/30); plaque(tourner(FEUILLE, math.degrees(t)-90+h.uniform(-30, 30), (x+q*math.cos(t), y+q*.88*math.sin(t)), .62), .03, OR, .01, p=(0, 0, Z+.1+.04*(1-q/r)), r=(h.uniform(-22, 22), h.uniform(-22, 22), 0))
    [boule(.026, VIEIL, (x, y, Z+.16)) for x, y in ((-.3, .06), (-.12, .24), (.1, .4), (.3, .22), (.2, .04), (-.05, .08))]
@emblem('#1F4A5C', '#2D6076')
def autonomie(): # la clé : ce geste t'appartient
    k = lambda P: tourner(P, -38); f = lambda P: [(x, y, Z+.07) for x, y in k(P)]
    [tube(f(arc(.13, 0, 360, 40, (x, y))), .036, OR) for x, y in ((0, .42), (-.13, .25), (.13, .25))]; x, y = k([(0, .29)])[0]; boule(.07, MAT, (x, y, Z+.08), (1, 1, .7))
    tube(f([(0, .2), (0, -.5)]), .042, OR); [tube(f([(0, y), (.001, y)]), .062, MAT) for y in (.13, .06, -.5)]
    plaque(k([(.02, -.26), (.24, -.26), (.24, -.33), (.17, -.33), (.17, -.37), (.24, -.37), (.24, -.45), (.02, -.45)]), .08, OR, .018, p=(0, 0, Z+.06))
@emblem('#3B2A55', '#4C3A6B')
def memoire(): # le rouleau où tout reste écrit
    n = 24; P = [(x, .03*math.sin(pi*(x+.36)/.72*2)) for x in np.linspace(-.36, .36, n)]
    me = bpy.data.meshes.new('o'); me.from_pydata([(x, y, Z+.085+q) for y in (-.36, .36) for x, q in P], [], [(i, i+1, n+i+1, n+i) for i in range(n-1)]); lisse(pose(bpy.data.objects.new('o', me), MAT))
    for s in (-1, 1): tube([(s*.38, -.39, Z+.09), (s*.38, .39, Z+.09)], .075, MAT); tube([(s*.38, -.5, Z+.09), (s*.38, .5, Z+.09)], .032, VIEIL); [boule(.055, OR, (s*.38, y, Z+.09)) for y in (-.5, .5)]
    for i, y in enumerate((.25, .15, .05, -.05, -.15, -.25)): tube([(x, y, Z+.093+.03*math.sin(pi*(x+.36)/.72*2)) for x in np.linspace(-.24, .24 if i != 5 else .02, 16)], .013, VIEIL)

sc.render.engine = 'CYCLES'; sc.cycles.samples = N; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'; sc.cycles.max_bounces = 6; sc.render.film_transparent = True; sc.render.resolution_x = T; sc.render.resolution_y = round(T*1.42)
sc.view_settings.view_transform = 'Standard'; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']
# le métal a besoin de quelque chose à refléter : un studio à bandes claires et sombres
co, sep, ma, ra = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeSeparateXYZ'), nt.nodes.new('ShaderNodeMapRange'), nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(co.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Y'], ma.inputs[0]); ma.inputs[1].default_value = -1; nt.links.new(ma.outputs[0], ra.inputs[0]); nt.links.new(ra.outputs[0], bg.inputs[0])
e = ra.color_ramp.elements; e[0].position, e[0].color = 0, srgb('#5B3A18'); e[1].position, e[1].color = 1, srgb('#FFF4DC')
for q, h in ((.3, '#8A5F2C'), (.46, '#E8C68E'), (.54, '#FFF6E2'), (.62, '#C79A5A'), (.74, '#FFF2D6')): x = e.new(q); x.color = srgb(h)
bg.inputs[1].default_value = .85
from mathutils import Vector
fixes = []
for p, en, t, h in (((-3.4, 4.4, 4.2), 300, 1.6, '#FFF8EA'), ((4.2, .5, 3.4), 80, 2.4, '#FFE2AE'), ((0, -4, 3), 40, 3, '#FFD995')):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = en; l.size = t; l.color = srgb(h)[:3]; o = bpy.data.objects.new('l', l); o.location = p; o.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); col.objects.link(o); fixes.append(o)
c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.sensor_fit = 'HORIZONTAL'; c.ortho_scale = 2.14; cam = bpy.data.objects.new('c', c); cam.location = (0, .43, 8); col.objects.link(cam); sc.camera = cam; fixes.append(cam)
for nom in VOULUS or MEDAILLES:
    f, email, ruban = MEDAILLES[nom.replace('-', '_')]
    for o in list(bpy.data.objects):
        if o not in fixes: bpy.data.objects.remove(o)
    medaille(email, ruban); f(); g = bpy.data.objects.new('g', None); col.objects.link(g)
    for o in bpy.data.objects:
        if o not in fixes and o is not g: o.parent = g
    g.rotation_euler = (math.radians(-6), math.radians(9), 0); sc.render.filepath = f'{D}/{nom.replace("_", "-")}.png'; bpy.ops.render.render(write_still=True)
